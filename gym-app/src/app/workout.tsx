import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExercisePicker } from '../components/ExercisePicker';
import { Mascot } from '../components/Mascot';
import { Btn, Card, H1, Muted } from '../components/ui';
import { C, R } from '../constants/theme';
import { byId, TEMPLATES } from '../data/exercises';
import { Mood } from '../lib/mascot';
import { est1rm, fmtDuration, fmtKg, records, setCount, volume } from '../lib/stats';
import { useStore } from '../store/store';
import { Workout } from '../store/types';

function NumInput({ value, onChange, placeholder }: { value: number; onChange: (n: number) => void; placeholder: string }) {
  // Anfangswert nur beim Mounten; Zeilen werden per key neu aufgebaut, wenn sich die Satzliste ändert.
  const [t, setT] = useState(value ? String(value).replace('.', ',') : '');
  return (
    <TextInput
      value={t}
      onChangeText={(x) => { setT(x); const n = parseFloat(x.replace(',', '.')); onChange(Number.isFinite(n) && n >= 0 ? n : 0); }}
      keyboardType="decimal-pad"
      placeholder={placeholder}
      placeholderTextColor={C.muted}
      selectTextOnFocus
      style={s.input}
    />
  );
}

type Summary = { w: Workout; xp: number; prs: string[] };

export default function WorkoutScreen() {
  const st = useStore();
  const { active, history } = st.state;
  const [picker, setPicker] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);

  const confirm = (title: string, msg: string, ok: string, fn: () => void) => {
    if (Platform.OS === 'web') { if (window.confirm(`${title}\n${msg}`)) fn(); return; }
    Alert.alert(title, msg, [{ text: 'Abbrechen', style: 'cancel' }, { text: ok, style: 'destructive', onPress: fn }]);
  };

  const finish = () => {
    if (!active) return;
    const prior = records(history);
    const w = st.finish();
    if (!w || !w.exercises.length) return;
    const prs: string[] = [];
    for (const ex of w.exercises) {
      const p = prior[ex.exerciseId];
      if (!p) continue;
      const best = Math.max(...ex.sets.map((x) => (x.kg > 0 || p.kg > 0 ? est1rm(x.kg, x.reps) : x.reps)));
      const pv = p.kg > 0 ? p.e1rm : p.reps;
      if (best > pv) prs.push(byId(ex.exerciseId)?.name ?? ex.exerciseId);
    }
    setSummary({ w, xp: 50 + setCount(w) * 5, prs });
  };

  if (summary) {
    const mood: Mood = summary.prs.length ? 'trophy' : 'celebrate';
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 16, alignItems: 'stretch' }}>
          <H1 style={{ textAlign: 'center' }}>Workout geschafft!</H1>
          <View style={{ marginTop: 12 }}>
            <Mascot mood={mood} size={260} line={summary.prs.length ? 'Neuer Bestwert! Der Pokal gehört dir. Ich halte ihn nur kurz.' : undefined} />
          </View>
          <View style={s.sumRow}>
            <Card style={s.sum}><Text style={s.sumBig}>{fmtDuration((summary.w.endedAt ?? 0) - summary.w.startedAt)}</Text><Muted>Dauer</Muted></Card>
            <Card style={s.sum}><Text style={s.sumBig}>{setCount(summary.w)}</Text><Muted>Sätze</Muted></Card>
            <Card style={s.sum}><Text style={s.sumBig}>{fmtKg(volume(summary.w))}</Text><Muted>Volumen</Muted></Card>
          </View>
          <Card style={{ marginTop: 12 }}>
            <Text style={{ color: C.accent, fontWeight: '900', fontSize: 18 }}>+{summary.xp} XP</Text>
            {summary.prs.length > 0 && <Text style={{ color: C.gold, fontWeight: '800', marginTop: 6 }}>🏆 Neuer Rekord: {summary.prs.join(', ')}</Text>}
          </Card>
          <Btn label="Fertig" onPress={() => setSummary(null)} style={{ marginTop: 16 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (!active) {
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
          <H1>Training</H1>
          <Muted>Such dir eine Vorlage aus oder starte leer.</Muted>
          <View style={{ gap: 10, marginTop: 16 }}>
            {TEMPLATES.map((t) => (
              <Pressable key={t.id} onPress={() => st.start(t.name, t.exercises)} style={({ pressed }) => [s.tpl, pressed && { opacity: 0.8 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.tplName}>{t.name}</Text>
                  <Text style={s.tplSub}>{t.sub}</Text>
                  <Text style={[s.tplSub, { marginTop: 4 }]}>{t.exercises.length} Übungen</Text>
                </View>
                <Text style={{ color: C.accent, fontWeight: '900', fontSize: 15 }}>Start ›</Text>
              </Pressable>
            ))}
          </View>
          <Btn label="Leeres Training" kind="ghost" onPress={() => st.start('Training', [])} style={{ marginTop: 14 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <View style={s.top}>
        <View style={{ flex: 1 }}>
          <Text style={s.topName}>{active.name}</Text>
          <Text style={s.timer}>⏱ {fmtDuration(now - active.startedAt)}</Text>
        </View>
        <Btn label="Beenden" small onPress={finish} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 12 }} keyboardShouldPersistTaps="handled">
        {active.exercises.length === 0 && <Muted style={{ textAlign: 'center', marginVertical: 20 }}>Noch keine Übung. Füg unten eine hinzu.</Muted>}
        {active.exercises.map((ex, i) => {
          const def = byId(ex.exerciseId);
          const timed = def?.timed;
          return (
            <Card key={i + ex.exerciseId}>
              <View style={s.exHead}>
                <View style={{ flex: 1 }}>
                  <Text style={s.exName}>{def?.name ?? ex.exerciseId}</Text>
                  <Text style={s.exSub}>{def?.group} · {def?.kind}</Text>
                </View>
                <Pressable onPress={() => confirm('Übung entfernen?', def?.name ?? '', 'Entfernen', () => st.removeExercise(i))} hitSlop={10}>
                  <Text style={{ color: C.muted, fontSize: 20 }}>✕</Text>
                </Pressable>
              </View>
              <View style={s.setHead}>
                <Text style={[s.th, { width: 28 }]}>#</Text>
                <Text style={[s.th, { flex: 1 }]}>{def?.kind === 'Calisthenics' ? '+ kg' : 'kg'}</Text>
                <Text style={[s.th, { flex: 1 }]}>{timed ? 'Sek.' : 'Wdh.'}</Text>
                <View style={{ width: 84 }} />
              </View>
              {ex.sets.map((x, j) => (
                <View key={`${i}-${j}-${ex.sets.length}`} style={[s.setRow, x.done && { backgroundColor: 'rgba(184,245,60,.12)' }]}>
                  <Text style={[s.setNo, { width: 28 }]}>{j + 1}</Text>
                  <View style={{ flex: 1 }}><NumInput value={x.kg} placeholder="0" onChange={(n) => st.updateSet(i, j, { kg: n })} /></View>
                  <View style={{ flex: 1 }}><NumInput value={x.reps} placeholder="0" onChange={(n) => st.updateSet(i, j, { reps: n })} /></View>
                  <Pressable onPress={() => st.updateSet(i, j, { done: !x.done })} style={[s.check, x.done && { backgroundColor: C.accent, borderColor: C.accent }]} accessibilityLabel="Satz abhaken">
                    <Text style={{ color: x.done ? C.accentText : C.muted, fontWeight: '900' }}>✓</Text>
                  </Pressable>
                  <Pressable onPress={() => st.removeSet(i, j)} hitSlop={8} style={{ width: 36, alignItems: 'center' }}>
                    <Text style={{ color: C.muted, fontSize: 16 }}>−</Text>
                  </Pressable>
                </View>
              ))}
              <Btn label="+ Satz" kind="ghost" small onPress={() => st.addSet(i)} style={{ marginTop: 8 }} />
            </Card>
          );
        })}
        <Btn label="+ Übung hinzufügen" kind="ghost" onPress={() => setPicker(true)} />
        <Btn label="Training verwerfen" kind="danger" small onPress={() => confirm('Training verwerfen?', 'Alle Sätze dieses Trainings gehen verloren.', 'Verwerfen', st.discard)} style={{ marginTop: 8 }} />
      </ScrollView>
      <ExercisePicker visible={picker} onClose={() => setPicker(false)} onPick={(e) => st.addExercise(e.id)} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  tpl: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: R.lg, padding: 16 },
  tplName: { color: C.text, fontSize: 20, fontWeight: '900' },
  tplSub: { color: C.muted, fontSize: 13, fontWeight: '600', marginTop: 2 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: C.line },
  topName: { color: C.text, fontSize: 20, fontWeight: '900' },
  timer: { color: C.accent, fontWeight: '800', fontSize: 14, marginTop: 2 },
  exHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  exName: { color: C.text, fontSize: 17, fontWeight: '900' },
  exSub: { color: C.muted, fontSize: 12, fontWeight: '600', marginTop: 1 },
  setHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  th: { color: C.muted, fontSize: 11, fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, borderRadius: R.sm },
  setNo: { color: C.muted, fontWeight: '900', textAlign: 'center' },
  input: { backgroundColor: C.card2, borderRadius: R.sm, color: C.text, fontSize: 17, fontWeight: '800', textAlign: 'center', paddingVertical: 9 },
  check: { width: 40, height: 40, borderRadius: 12, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  sumRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  sum: { flex: 1, alignItems: 'center', paddingHorizontal: 6 },
  sumBig: { color: C.text, fontSize: 20, fontWeight: '900' },
});
