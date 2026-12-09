-- Don't Tell Mom Golf — Supabase Postgres Schema & RLS Migration
-- Run in Supabase Dashboard -> SQL Editor (or via `supabase db push`).
-- Follows Supabase Postgres & Security best practices:
--  - RLS enabled on all exposed public tables
--  - Explicit TO anon / TO authenticated roles (no deprecated auth.role())
--  - (select auth.uid()) caching in RLS predicates
--  - USING + WITH CHECK on UPDATE policies
--  - Private schema for SECURITY DEFINER trigger functions with locked search_path

create schema if not exists private;

-- 1. Player Profiles (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 28),
  ball_color text not null default '#ffffff' check (ball_color ~ '^#[0-9a-fA-F]{6}$'),
  rounds_played integer not null default 0 check (rounds_played >= 0),
  best_score integer check (best_score is null or best_score > 0),
  highest_repair_bill numeric(10, 2) not null default 0 check (highest_repair_bill >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Public leaderboard display names/colors readable; users manage only their own row
drop policy if exists "profiles_select_public" on public.profiles;
create policy "profiles_select_public"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 2. Completed 3-Hole Round Results & Itemized Receipts
create table if not exists public.round_results (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null,
  player_name text not null check (char_length(trim(player_name)) between 1 and 28),
  ball_color text not null default '#ffffff' check (ball_color ~ '^#[0-9a-fA-F]{6}$'),
  mode text not null default 'solo' check (mode in ('solo', 'multiplayer')),
  room_code text check (room_code is null or char_length(room_code) <= 16),
  total_strokes integer not null check (total_strokes between 3 and 300),
  total_par integer not null default 12 check (total_par > 0),
  total_damages numeric(10, 2) not null default 0 check (total_damages >= 0 and total_damages <= 100000),
  rank_grade text not null check (rank_grade in ('S', 'A', 'B', 'F')),
  hole_scores jsonb not null default '[]'::jsonb,
  damages_log jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.round_results enable row level security;

-- Performance indexes for leaderboards and personal history
create index if not exists round_results_user_id_idx on public.round_results (user_id);
create index if not exists round_results_best_golf_idx on public.round_results (total_strokes asc, total_damages asc, created_at desc);
create index if not exists round_results_most_chaos_idx on public.round_results (total_damages desc, total_strokes asc, created_at desc);
create index if not exists round_results_room_code_idx on public.round_results (room_code) where room_code is not null;

-- Everyone can view leaderboards; signed-in users can submit rows bound to their own auth.uid();
-- guests (anon) can submit rows only with user_id IS NULL.
drop policy if exists "round_results_select_public" on public.round_results;
create policy "round_results_select_public"
  on public.round_results
  for select
  to anon, authenticated
  using (true);

drop policy if exists "round_results_insert_authenticated" on public.round_results;
create policy "round_results_insert_authenticated"
  on public.round_results
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "round_results_insert_guest" on public.round_results;
create policy "round_results_insert_guest"
  on public.round_results
  for insert
  to anon
  with check (user_id is null);

-- 3. Private Trigger Functions (locked search_path, no public execute)
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function private.set_updated_at() from public, anon, authenticated;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function private.set_updated_at();

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'House Golfer'
  );
  insert into public.profiles (id, display_name, ball_color)
  values (new.id, left(v_name, 28), '#ffffff')
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function private.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_auth_user();

-- 4. Explicit Data API Grants (safe because RLS is enabled on all tables)
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select, insert on public.round_results to anon, authenticated;
grant usage, select on sequence public.round_results_id_seq to anon, authenticated;
