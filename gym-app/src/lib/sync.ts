import { SupabaseClient } from '@supabase/supabase-js';
import { Routine, Settings, SyncDelta, SyncMeta, Tombstone, Workout } from '../store/types';

type Row = { id: string; data: unknown; client_updated_at: number; deleted: boolean; updated_at: string };
type Snapshot = { history: Workout[]; routines: Routine[]; settings: Settings; tombstones: Tombstone[]; sync: SyncMeta };

const PAGE = 500;
const OVERLAP_MS = 60_000; // Sicherheitsabstand: spät committete Zeilen anderer Geräte nicht verpassen
const BATCH = 100;

async function pull(c: SupabaseClient, table: 'workouts' | 'routines', since: string | null): Promise<Row[]> {
  const byId = new Map<string, Row>();
  let cursor = since;
  for (let guard = 0; guard < 200; guard++) {
    let q = c.from(table).select('id,data,client_updated_at,deleted,updated_at').order('updated_at', { ascending: true }).order('id').limit(PAGE);
    if (cursor) q = guard === 0 ? q.gt('updated_at', cursor) : q.gte('updated_at', cursor);
    const { data, error } = await q;
    if (error) throw error;
    const rows = (data ?? []) as Row[];
    rows.forEach((r) => byId.set(r.id, r));
    if (rows.length < PAGE) break;
    cursor = rows[rows.length - 1].updated_at;
  }
  return [...byId.values()];
}

async function push(c: SupabaseClient, table: 'workouts' | 'routines', userId: string, rows: { id: string; data: unknown; client_updated_at: number; deleted: boolean }[]) {
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH).map((r) => ({ ...r, user_id: userId }));
    const { error } = await c.from(table).upsert(chunk, { onConflict: 'user_id,id' });
    if (error) throw error;
  }
}

/**
 * Gleicht den lokalen Stand mit dem Server ab (letzter Schreibzugriff gewinnt, pro Element).
 * Liefert ein Delta, das der Store auf den dann aktuellen Stand anwendet.
 */
export async function runSync(c: SupabaseClient, userId: string, snap: Snapshot): Promise<SyncDelta> {
  const startedAt = Date.now();
  const otherAccount = snap.sync.userId !== null && snap.sync.userId !== userId;
  // Gehörten die lokalen Daten einem anderen Konto, werden sie verworfen statt vermischt.
  const local: Snapshot = otherAccount
    ? { history: [], routines: [], tombstones: [], settings: { ...snap.settings, updatedAt: 0 }, sync: { userId, lastPull: null, lastPush: 0 } }
    : snap;
  const first = local.sync.userId !== userId; // noch nie mit diesem Konto abgeglichen
  const lastPush = first ? 0 : local.sync.lastPush;
  const since = first || !local.sync.lastPull ? null : new Date(Date.parse(local.sync.lastPull) - OVERLAP_MS).toISOString();

  const [rw, rr, rs] = await Promise.all([
    pull(c, 'workouts', since),
    pull(c, 'routines', since),
    c.from('user_settings').select('data,client_updated_at,updated_at').maybeSingle(),
  ]);
  if (rs.error) throw rs.error;

  const delta: SyncDelta = {
    userId, wipe: otherAccount, upsertWorkouts: [], deleteWorkoutIds: [], upsertRoutines: [], deleteRoutineIds: [],
    settings: null, lastPull: local.sync.lastPull, lastPush: startedAt, pushed: [],
  };

  const seen: string[] = [...rw, ...rr].map((r) => r.updated_at);
  if (rs.data) seen.push(rs.data.updated_at);
  if (seen.length) delta.lastPull = seen.reduce((a, b) => (a > b ? a : b), delta.lastPull ?? '');

  const settle = <T extends { id: string; updatedAt?: number }>(
    kind: 'workout' | 'routine', rows: Row[], items: T[], upsert: T[], drop: string[],
  ) => {
    const remote = new Map(rows.map((r) => [r.id, r]));
    const toPush: { id: string; data: unknown; client_updated_at: number; deleted: boolean }[] = [];
    for (const r of rows) {
      const mine = items.find((x) => x.id === r.id);
      const tomb = local.tombstones.find((t) => t.kind === kind && t.id === r.id);
      if (tomb && tomb.at >= r.client_updated_at) continue;            // lokal später gelöscht: Löschung wird gleich hochgeladen
      if (tomb) delta.pushed.push(tomb);                               // Server ist neuer: Löschung verwerfen
      if (r.deleted) { if (mine) drop.push(r.id); continue; }
      if (!mine || (mine.updatedAt ?? 0) < r.client_updated_at) upsert.push({ ...(r.data as T), id: r.id, updatedAt: r.client_updated_at });
    }
    for (const x of items) {
      const r = remote.get(x.id);
      if ((x.updatedAt ?? 0) <= lastPush) continue;                    // schon hochgeladen
      if (r && r.client_updated_at >= (x.updatedAt ?? 0)) continue;     // Server hat denselben oder einen neueren Stand
      toPush.push({ id: x.id, data: x, client_updated_at: x.updatedAt ?? startedAt, deleted: false });
    }
    for (const t of local.tombstones.filter((t) => t.kind === kind)) {
      const r = remote.get(t.id);
      if (r && r.client_updated_at > t.at) continue;
      toPush.push({ id: t.id, data: {}, client_updated_at: t.at, deleted: true });
      delta.pushed.push(t);
    }
    return toPush;
  };

  const pushW = settle('workout', rw, local.history, delta.upsertWorkouts, delta.deleteWorkoutIds);
  const pushR = settle('routine', rr, local.routines, delta.upsertRoutines, delta.deleteRoutineIds);

  const remoteSettings = rs.data;
  if (remoteSettings && remoteSettings.client_updated_at > (local.settings.updatedAt ?? 0)) {
    delta.settings = { ...(remoteSettings.data as Settings), updatedAt: remoteSettings.client_updated_at };
  }
  const pushSettings = (local.settings.updatedAt ?? 0) > Math.max(lastPush, remoteSettings?.client_updated_at ?? 0);

  await push(c, 'workouts', userId, pushW);
  await push(c, 'routines', userId, pushR);
  if (pushSettings) {
    const { updatedAt, ...data } = local.settings;
    const { error } = await c.from('user_settings').upsert({ user_id: userId, data, client_updated_at: updatedAt ?? startedAt }, { onConflict: 'user_id' });
    if (error) throw error;
  }
  return delta;
}
