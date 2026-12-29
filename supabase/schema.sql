-- Run in the Supabase SQL editor once per project. The app uses no service-role key.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  start_date date,
  created_at timestamptz not null default now()
);
create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  week_number smallint not null check (week_number between 1 and 78),
  day_number smallint not null check (day_number between 1 and 7),
  completed boolean not null default false,
  score smallint check (score between 0 and 4),
  notes text not null default '' check (char_length(notes) <= 5000),
  evidence_path text check (evidence_path is null or (char_length(evidence_path) <= 350 and evidence_path ~ ('^' || user_id::text || '/[0-9]+/[0-9]+/[a-zA-Z0-9._-]+$'))),
  updated_at timestamptz not null default now(),
  primary key (user_id, week_number, day_number)
);
create index if not exists lesson_progress_user_updated_idx on public.lesson_progress(user_id, updated_at desc);
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
create policy "Users read their profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users update their profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Users insert their profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users read their progress" on public.lesson_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert their progress" on public.lesson_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their progress" on public.lesson_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, display_name, start_date)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80), current_date);
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('evidence', 'evidence', false, 10485760, array['application/pdf','image/png','image/jpeg','text/plain'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "Users upload evidence" on storage.objects for insert to authenticated
with check (bucket_id = 'evidence' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users view evidence" on storage.objects for select to authenticated
using (bucket_id = 'evidence' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users remove evidence" on storage.objects for delete to authenticated
using (bucket_id = 'evidence' and (storage.foldername(name))[1] = (select auth.uid())::text);
