# LearnFlow

An 18-month, 78-week software engineering learning track for NeuraFlow Studio. Built with Next.js App Router, Supabase Auth, Postgres, and private Supabase Storage. Each account has its own progress and evidence.

## Run locally

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql), [`supabase/lesson_pause_migration.sql`](supabase/lesson_pause_migration.sql), and [`supabase/curriculum_migration.sql`](supabase/curriculum_migration.sql) in that order in its SQL editor. For an existing LearnFlow project, run only the two migrations. The migrations can be rerun and preserve edited curriculum rows.
2. Copy `.env.example` to `.env.local` and set the project URL and publishable key from Supabase. These are public client credentials; never put a service-role key in `NEXT_PUBLIC_*`.
3. Run `npm install` and `npm run dev`.
4. Open `http://localhost:3000`, create an account, and confirm the email if email confirmation is enabled in Supabase.

The app can build without environment variables and shows a setup screen until configured. The dashboard requires both migrations; it shows a curriculum error until the seed is present. No learner data is stored locally. Supabase Auth handles password storage and confirmation. Supabase Row Level Security restricts profile, progress, and evidence access to the account owner.

## Vercel

Import this repository as a Next.js project. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel project settings. Set Supabase Auth Site URL to the production domain (or `http://localhost:3000` locally). In Authentication > Emails > Confirm signup, replace `{{ .ConfirmationURL }}` with `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Add the production URL in Supabase Auth URL configuration. Configure `learn.neuraflowtstudio.com` as the custom domain in Vercel after pointing its DNS record to Vercel.

The app does not provision Vercel, Supabase, DNS, or email credentials. Configure Supabase Auth email rate limits and SMTP before public launch. Set a Supabase Storage project quota and usage alert before opening registration; the bucket enforces a 10 MB per-file limit but does not cap the number of uploads per account. Supabase's hosted Auth endpoint provides sign-in and sign-up; no application API route accepts passwords.

## Curriculum updates

[`content/curriculum.json`](content/curriculum.json) is the source for the initial seed: 78 weeks, 546 daily sessions, and 46 linked resources. The app reads the four `curriculum_*` tables at runtime. Edit those tables in Supabase to update shared lessons without redeploying. The seed uses `ON CONFLICT DO NOTHING`, so rerunning it does not overwrite later edits. Keep week and day numbers stable to preserve learner progress and evidence.

To regenerate from a revised manual, run:

```bash
python3 generate_curriculum.py /path/to/Manual_18_meses.docx
```

The operational manual is the lesson source because it provides daily plans, expected evidence, and resource links. The separate master program has different week titles for weeks 1–52 and was used only to cross-check the 78-week scope. The manual's three-hour session includes two ten-minute breaks. The app displays in-app reminders based on the learner's chosen start date; it does not send email or push notifications. Learners can save lesson notes, pause, stop, resume, and complete a lesson. Pausing or stopping tracking freezes reminder dates until they resume; completed sessions and notes remain intact. Scheduling uses UTC calendar days.

## Quality checks

```bash
npm test
npm run lint
npm run build
```

Database migrations, tracking transitions, and storage policies must be verified against an actual Supabase project before production use. No local Supabase project or Docker Compose workflow exists in this repository.
