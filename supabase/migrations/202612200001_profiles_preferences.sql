-- Clover Bible: profils et préférences personnelles.
-- À exécuter dans Supabase (CLI ou SQL Editor) avant d'activer les comptes.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  theme text not null default 'light' check (theme in ('light', 'dark')),
  daily_goal_minutes integer not null default 15 check (daily_goal_minutes in (5, 10, 15, 20, 30)),
  locale text not null default 'fr',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.user_preferences from anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.user_preferences to authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "preferences_select_own" on public.user_preferences;
create policy "preferences_select_own" on public.user_preferences
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "preferences_insert_own" on public.user_preferences;
create policy "preferences_insert_own" on public.user_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "preferences_update_own" on public.user_preferences;
create policy "preferences_update_own" on public.user_preferences
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "preferences_delete_own" on public.user_preferences;
create policy "preferences_delete_own" on public.user_preferences
  for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.create_clover_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), nullif(new.raw_user_meta_data ->> 'full_name', ''), nullif(new.raw_user_meta_data ->> 'name', ''), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_clover_profile_for_new_user() from public, anon, authenticated;
drop trigger if exists clover_create_profile_after_signup on auth.users;
create trigger clover_create_profile_after_signup
after insert on auth.users
for each row execute procedure public.create_clover_profile_for_new_user();

-- Backfill profiles for users created before this migration was applied.
insert into public.profiles (id, display_name)
select
  u.id,
  coalesce(nullif(u.raw_user_meta_data ->> 'display_name', ''), nullif(u.raw_user_meta_data ->> 'full_name', ''), nullif(u.raw_user_meta_data ->> 'name', ''), '')
from auth.users u
on conflict (id) do nothing;

create or replace function public.set_clover_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_clover_updated_at() from public, anon, authenticated;
drop trigger if exists clover_profiles_updated_at on public.profiles;
create trigger clover_profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_clover_updated_at();
drop trigger if exists clover_preferences_updated_at on public.user_preferences;
create trigger clover_preferences_updated_at
before update on public.user_preferences
for each row execute procedure public.set_clover_updated_at();
