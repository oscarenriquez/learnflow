# LearnFlow

An 18-month, 78-week software, security, and data science learning track for NeuraFlow Studio. Built with Next.js App Router, Supabase Auth, Postgres, and private Supabase Storage. Each account has its own progress and evidence.

## Run locally

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/lesson_pause_migration.sql`](supabase/lesson_pause_migration.sql) and [`supabase/profile_backfill_migration.sql`](supabase/profile_backfill_migration.sql). The backfill creates profile rows for Auth accounts that existed before the signup trigger; it is safe to rerun. For the elite curriculum, use the SQL Editor sequence below. For an existing LearnFlow project, check that the base and lesson pause migrations are already present before running the backfill and elite sequence. It retains previous learner progress as revision 1; the new track starts at revision 2 with its own optional start date.
2. Copy `.env.example` to `.env.local` and set the project URL and publishable key from Supabase. These are public client credentials; never put a service-role key in `NEXT_PUBLIC_*`. Keep `ALLOW_SIGNUPS=false` unless registration is intentionally opened.
3. Run `npm install` and `npm run dev`.
4. Open `http://localhost:3000` and sign in with an existing account. For a new project, provision the first account using the temporary registration procedure below.

The app can build without environment variables and shows a setup screen until configured. The dashboard requires the elite curriculum migration; it shows a curriculum error until the seed is present. No learner data is stored locally. Supabase Auth handles password storage and confirmation. Supabase Row Level Security restricts profile, progress, and evidence access to the account owner.

## Vercel

Import this repository as a Next.js project. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel project settings. Set Supabase Auth Site URL to the production domain (or `http://localhost:3000` locally). In Authentication > Emails > Confirm signup, replace `{{ .ConfirmationURL }}` with `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Add the production URL in Supabase Auth URL configuration. Configure `learn.neuraflowtstudio.com` as the custom domain in Vercel after pointing its DNS record to Vercel.

The app does not provision Vercel, Supabase, DNS, or email credentials. Configure Supabase Auth email rate limits and SMTP before public launch. Set a Supabase Storage project quota and usage alert before opening registration; the bucket enforces a 10 MB per-file limit but does not cap the number of uploads per account. Supabase's hosted Auth endpoint provides sign-in and sign-up; no application API route accepts passwords.

## Registration control

New account creation is blocked by default in two places: the app hides its sign-up form unless `ALLOW_SIGNUPS=true`, and the elite migration installs a database trigger that rejects new `auth.users` rows unless `public.registration_settings.allow_signups` is true. Changing the app flag alone does not open registration. To create the first account in a new project, run `update public.registration_settings set allow_signups = true where id = true;` as the project owner in the Supabase SQL editor, set `ALLOW_SIGNUPS=true` and redeploy, create and confirm the account, then set both switches back to false and redeploy. Existing accounts are unaffected. Disabling sign-up in Supabase Auth settings provides an additional platform control when available.

## Curriculum updates

### Supabase SQL Editor migration

The full [`elite_curriculum_migration.sql`](supabase/elite_curriculum_migration.sql) exceeds the SQL Editor's 1 MB request limit. The editor also rejects queries longer than 100,000 characters or containing multiple top-level commands in a prepared statement. In the **same Supabase project**, run the latest files in [`supabase/elite_sql_editor/`](supabase/elite_sql_editor/) in numeric order, **01.sql through 33.sql**, waiting for a success result after each file. Each file is one `DO` statement under 76,000 characters. Parts 01–32 stage the new content in a private schema; part 33 checks the complete seed and replaces the public curriculum in one transaction. If part 33 fails, the previous public curriculum remains. If part 01 is rerun, it resets staging, so rerun parts 02–33 afterward. Do not run the full file in the SQL Editor; it is retained for tools that can send a larger query body.

After part 33 succeeds, verify the counts in the SQL Editor:

```sql
select (select count(*) from public.curriculum_weeks) as weeks,
       (select count(*) from public.curriculum_lessons) as lessons,
       (select count(*) from public.curriculum_resources) as resources,
       (select count(*) from public.curriculum_week_resources) as links,
       (select allow_signups from public.registration_settings where id = true) as allow_signups;
```

The expected counts are 78 weeks, 546 lessons, 162 resources, and 192 links. `allow_signups` is false unless the project owner previously opened registration.

[`content/curriculum.json`](content/curriculum.json) is the source for the elite seed: 78 weeks, 546 daily sessions, and the revised manual's linked resources. The app reads the four `curriculum_*` tables at runtime. Edit those tables in Supabase to update shared lessons without redeploying. Rerunning the elite migration replaces curriculum edits, so regenerate the SQL from the intended source first. Week and day numbers remain stable, while `curriculum_version=2` keeps the new track separate from prior progress and notes.

To regenerate from a revised manual, run:

```bash
python3 generate_curriculum.py /path/to/Manual_Ingenieria_Elite_18_meses.docx
python3 generate_curriculum_sql.py
```

The revised manual is the lesson source: six phases, specific weekly study and workshop instructions, project deliverables, continuing tracks, and a worked daily plan for week 36. Each generated day contains eight checkable steps totaling three hours, including two ten-minute breaks. The app displays in-app reminders based on the learner's chosen start date; it does not send email or push notifications. Learners can save lesson notes, pause, stop, resume, and complete a lesson. Pausing or stopping tracking freezes reminder dates until they resume. Scheduling uses UTC calendar days. The language toggle changes app navigation and translated lesson fields; source resource names and links retain their original names.

## Quality checks

```bash
npm test
npm run lint
npm run build
```

Database migrations, tracking transitions, and storage policies must be verified against an actual Supabase project before production use. No local Supabase project or Docker Compose workflow exists in this repository.
