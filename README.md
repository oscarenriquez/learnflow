# LearnFlow

An 18-month, 78-week software engineering learning track for NeuraFlow Studio. Built with Next.js App Router, Supabase Auth, Postgres, and private Supabase Storage. Each account has its own progress and evidence.

## Run locally

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL editor.
2. Copy `.env.example` to `.env.local` and set the project URL and publishable key from Supabase. These are public client credentials; never put a service-role key in `NEXT_PUBLIC_*`.
3. Run `npm install` and `npm run dev`.
4. Open `http://localhost:3000`, create an account, and confirm the email if email confirmation is enabled in Supabase.

The app can build without environment variables and shows a setup screen until configured. No learner data is stored locally. Supabase Auth handles password storage and confirmation. Supabase Row Level Security restricts profile, progress, and evidence access to the account owner.

## Vercel

Import this repository as a Next.js project. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel project settings. Set Supabase Auth Site URL to the production domain (or `http://localhost:3000` locally). In Authentication > Emails > Confirm signup, replace `{{ .ConfirmationURL }}` with `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Add the production URL in Supabase Auth URL configuration. Configure the custom domain in Vercel after DNS is pointed to Vercel. The requested `learn.neuraflowtstudio.com` spelling differs from the existing brand domain `neuraflow.studio`; confirm the domain you control before setting DNS.

The app does not provision Vercel, Supabase, DNS, or email credentials. Configure Supabase Auth email rate limits and SMTP before public launch. Set a Supabase Storage project quota and usage alert before opening registration; the bucket enforces a 10 MB per-file limit but does not cap the number of uploads per account. Supabase's hosted Auth endpoint provides sign-in and sign-up; no application API route accepts passwords.

## Curriculum updates

[`content/curriculum.json`](content/curriculum.json) contains all 78 weeks, 546 daily sessions, and 46 linked resources extracted from the supplied operational manual. Edit that file and redeploy to update shared content without changing user progress. Day identity is its week number plus day number, so keep those stable when revising text.

To regenerate from a revised manual, run:

```bash
python3 generate_curriculum.py /path/to/Manual_18_meses.docx
```

The operational manual is the lesson source because it provides daily plans, expected evidence, and resource links. The separate master program has different week titles for weeks 1–52 and was used only to cross-check the 78-week scope. The manual's three-hour session includes two ten-minute breaks. The app displays in-app reminders based on the learner's chosen start date; it does not send email or push notifications.

## Quality checks

```bash
npm test
npm run lint
npm run build
```

Database and storage policies must be verified against an actual Supabase project before production use. No local Supabase project or Docker Compose workflow exists in this repository.
