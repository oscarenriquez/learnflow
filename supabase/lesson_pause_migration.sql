-- Run after schema.sql on both new and existing projects.
-- Existing completed sessions retain their completion state and notes.
begin;
alter table public.lesson_progress
  add column if not exists status text not null default 'in_progress';
update public.lesson_progress set status = 'completed'
where completed = true and status <> 'completed';
alter table public.lesson_progress drop constraint if exists lesson_progress_status_check;
alter table public.lesson_progress
  add constraint lesson_progress_status_check
  check (status in ('in_progress', 'paused', 'stopped', 'completed')
    and completed = (status = 'completed'));

alter table public.profiles
  add column if not exists tracking_status text not null default 'active',
  add column if not exists tracking_paused_on date,
  add column if not exists paused_days integer not null default 0;
alter table public.profiles drop constraint if exists profiles_tracking_state_check;
alter table public.profiles
  add constraint profiles_tracking_state_check
  check (tracking_status in ('active', 'paused', 'stopped')
    and paused_days >= 0
    and ((tracking_status = 'active' and tracking_paused_on is null)
      or (tracking_status <> 'active' and tracking_paused_on is not null)));

-- A single row update makes pause/resume accounting atomic and repeat safe.
create or replace function public.set_tracking_status(next_status text)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_profile public.profiles;
  today_utc date := (now() at time zone 'UTC')::date;
begin
  if next_status not in ('active', 'paused', 'stopped') then
    raise exception 'Invalid tracking status';
  end if;
  update public.profiles
  set tracking_status = next_status,
      paused_days = paused_days + case
        when next_status = 'active' and tracking_status <> 'active'
          then greatest(0, today_utc - tracking_paused_on)
        else 0 end,
      tracking_paused_on = case
        when next_status = 'active' then null
        else coalesce(tracking_paused_on, today_utc) end
  where id = (select auth.uid())
  returning * into updated_profile;
  if updated_profile.id is null then
    raise exception 'Profile unavailable';
  end if;
  return updated_profile;
end;
$$;
revoke all on function public.set_tracking_status(text) from public, anon;
grant execute on function public.set_tracking_status(text) to authenticated;

-- Only the transition function may edit pause accounting fields.
revoke update on public.profiles from public, anon, authenticated;
grant update (display_name, start_date) on public.profiles to authenticated;

-- RLS protects the write boundary even if a client skips the UI controls.
drop policy if exists "Users insert their progress" on public.lesson_progress;
drop policy if exists "Users update their progress" on public.lesson_progress;
create policy "Users insert their progress" on public.lesson_progress
for insert to authenticated
with check ((select auth.uid()) = user_id and exists (
  select 1 from public.profiles
  where id = (select auth.uid()) and tracking_status = 'active'
));
create policy "Users update their progress" on public.lesson_progress
for update to authenticated
using ((select auth.uid()) = user_id and exists (
  select 1 from public.profiles
  where id = (select auth.uid()) and tracking_status = 'active'
))
with check ((select auth.uid()) = user_id and exists (
  select 1 from public.profiles
  where id = (select auth.uid()) and tracking_status = 'active'
));
commit;
