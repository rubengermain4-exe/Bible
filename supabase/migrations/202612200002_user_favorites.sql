-- Synchronisation des favoris Bible entre les appareils d'un utilisateur connecté.
create table if not exists public.user_favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  verse_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, verse_id)
);

alter table public.user_favorites enable row level security;
revoke all on table public.user_favorites from anon, authenticated;
grant select, insert, delete on table public.user_favorites to authenticated;

drop policy if exists "favorites_select_own" on public.user_favorites;
create policy "favorites_select_own" on public.user_favorites
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "favorites_insert_own" on public.user_favorites;
create policy "favorites_insert_own" on public.user_favorites
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "favorites_delete_own" on public.user_favorites;
create policy "favorites_delete_own" on public.user_favorites
  for delete to authenticated using ((select auth.uid()) = user_id);


-- Dernier passage consulté : reprise de lecture entre appareils.
create table if not exists public.user_reading_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  book_id text not null,
  chapter_number integer not null check (chapter_number > 0),
  updated_at timestamptz not null default now()
);

alter table public.user_reading_progress enable row level security;
revoke all on table public.user_reading_progress from anon, authenticated;
grant select, insert, update on table public.user_reading_progress to authenticated;

drop policy if exists "reading_progress_select_own" on public.user_reading_progress;
create policy "reading_progress_select_own" on public.user_reading_progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "reading_progress_insert_own" on public.user_reading_progress;
create policy "reading_progress_insert_own" on public.user_reading_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "reading_progress_update_own" on public.user_reading_progress;
create policy "reading_progress_update_own" on public.user_reading_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
