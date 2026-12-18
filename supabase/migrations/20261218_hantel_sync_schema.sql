-- Hantel: Sync-Tabellen (angewendet auf das Supabase-Projekt "hantel", Region eu-central-1).
-- Jede Zeile gehört genau einem Nutzer (user_id), Zugriff nur über Row Level Security.

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.workouts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  data jsonb not null,
  client_updated_at bigint not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  constraint workouts_data_size check (pg_column_size(data) < 200000)
);

create table public.routines (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  data jsonb not null,
  client_updated_at bigint not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  constraint routines_data_size check (pg_column_size(data) < 50000)
);

create table public.user_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  client_updated_at bigint not null,
  updated_at timestamptz not null default now(),
  constraint user_settings_data_size check (pg_column_size(data) < 20000)
);

create index workouts_user_updated_idx on public.workouts (user_id, updated_at);
create index routines_user_updated_idx on public.routines (user_id, updated_at);

create trigger workouts_touch before insert or update on public.workouts
  for each row execute function public.touch_updated_at();
create trigger routines_touch before insert or update on public.routines
  for each row execute function public.touch_updated_at();
create trigger user_settings_touch before insert or update on public.user_settings
  for each row execute function public.touch_updated_at();

alter table public.workouts enable row level security;
alter table public.routines enable row level security;
alter table public.user_settings enable row level security;

create policy "workouts: own rows" on public.workouts
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "routines: own rows" on public.routines
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "user_settings: own row" on public.user_settings
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Konto löschen (Pflicht für App-Store-Apps mit Konten): löscht den Nutzer, Daten folgen per ON DELETE CASCADE.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
revoke all on function public.touch_updated_at() from public, anon, authenticated;
