-- Run after schema.sql for Auth accounts created before the profile trigger existed.
-- Existing profile rows, learner progress, and chosen elite start dates are unchanged.
insert into public.profiles (id, display_name, start_date)
select u.id,
       left(coalesce(u.raw_user_meta_data ->> 'display_name', ''), 80),
       current_date
from auth.users as u
where not exists (select 1 from public.profiles as p where p.id = u.id)
on conflict (id) do nothing;
