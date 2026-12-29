"""Generate the additive schema and replacement curriculum seed from content/curriculum.json."""

import json
from pathlib import Path


ROOT = Path(__file__).parent
SOURCE = ROOT / "content" / "curriculum.json"
TARGET = ROOT / "supabase" / "elite_curriculum_migration.sql"
EDITOR_DIR = ROOT / "supabase" / "elite_sql_editor"
STAGING = "learnflow_elite_seed"


def literal(value):
    return "'" + str(value).replace("'", "''") + "'"


def text_array(values):
    return "ARRAY[" + ",".join(literal(value) for value in values) + "]::text[]"


def jsonb(value):
    return literal(json.dumps(value, ensure_ascii=False, separators=(",", ":"))) + "::jsonb"


content = json.loads(SOURCE.read_text())
weeks = content["weeks"]
resources = content["resources"]
assert [week["number"] for week in weeks] == list(range(1, 79))
assert all(len(week["days"]) == 7 for week in weeks)
assert all(
    len(day["steps"]) == 8 and sum(step["minutes"] for step in day["steps"]) == 180
    for week in weeks
    for day in week["days"]
)
assert all(
    resource["code"] in resources
    for week in weeks
    for resource in week["reading"]
)

lines = [
    "-- Generated from the revised elite manual. Run after schema.sql and lesson_pause_migration.sql.",
    "-- Replaces shared curriculum. Existing learner progress is retained as revision 1; the new track uses revision 2.",
    "begin;",
    "set local standard_conforming_strings = on;",
    "create table if not exists public.curriculum_weeks (number smallint primary key check (number between 1 and 78), title text not null, project text not null, question text not null, lab text[] not null default '{}', reference_codes text[] not null default '{}');",
    "create table if not exists public.curriculum_lessons (week_number smallint not null references public.curriculum_weeks(number) on delete cascade, day_number smallint not null check (day_number between 1 and 7), day text not null, plan text not null, evidence text not null, primary key (week_number, day_number));",
    "create table if not exists public.curriculum_resources (code text primary key, title text not null, description text not null, url text not null);",
    "create table if not exists public.curriculum_week_resources (week_number smallint not null references public.curriculum_weeks(number) on delete cascade, code text not null references public.curriculum_resources(code) on delete restrict, position smallint not null check (position between 1 and 30), primary key (week_number, code), unique (week_number, position));",
    "alter table public.curriculum_weeks add column if not exists phase smallint not null default 1, add column if not exists phase_title text not null default '', add column if not exists phase_title_en text not null default '', add column if not exists project_en text not null default '', add column if not exists study text not null default '', add column if not exists workshop text not null default '', add column if not exists deliverable text not null default '', add column if not exists title_en text not null default '', add column if not exists study_en text not null default '', add column if not exists workshop_en text not null default '', add column if not exists deliverable_en text not null default '';",
    "alter table public.curriculum_lessons add column if not exists steps jsonb not null default '[]'::jsonb, add column if not exists evidence_en text not null default '';",
    "alter table public.curriculum_resources add column if not exists kind text not null default '', add column if not exists cost text not null default '';",
    "alter table public.curriculum_resources drop constraint if exists curriculum_resources_url_check;",
    "alter table public.curriculum_resources add constraint curriculum_resources_url_check check (url ~ '^https?://');",
    "alter table public.lesson_progress add column if not exists completed_steps smallint[] not null default '{}'::smallint[];",
    "alter table public.profiles add column if not exists elite_start_date date;",
    "grant update (elite_start_date) on public.profiles to authenticated;",
    "alter table public.lesson_progress add column if not exists curriculum_version smallint not null default 1;",
    "alter table public.lesson_progress alter column curriculum_version set default 2;",
    "alter table public.lesson_progress drop constraint if exists lesson_progress_curriculum_version_check;",
    "alter table public.lesson_progress add constraint lesson_progress_curriculum_version_check check (curriculum_version in (1, 2));",
    "alter table public.lesson_progress drop constraint if exists lesson_progress_pkey;",
    "alter table public.lesson_progress add constraint lesson_progress_pkey primary key (user_id, curriculum_version, week_number, day_number);",
    "alter table public.lesson_progress drop constraint if exists lesson_progress_completed_steps_check;",
    "alter table public.lesson_progress add constraint lesson_progress_completed_steps_check check (cardinality(completed_steps) <= 8 and completed_steps <@ array[1,2,3,4,5,6,7,8]::smallint[] and array_position(completed_steps, null) is null and (curriculum_version <> 2 or not completed or (cardinality(completed_steps) = 8 and completed_steps @> array[1,2,3,4,5,6,7,8]::smallint[])));",
    "drop policy if exists \"Users insert their progress\" on public.lesson_progress;",
    "drop policy if exists \"Users update their progress\" on public.lesson_progress;",
    "create policy \"Users insert their progress\" on public.lesson_progress for insert to authenticated with check ((select auth.uid()) = user_id and curriculum_version = 2 and exists (select 1 from public.profiles where id = (select auth.uid()) and tracking_status = 'active'));",
    "create policy \"Users update their progress\" on public.lesson_progress for update to authenticated using ((select auth.uid()) = user_id and curriculum_version = 2 and exists (select 1 from public.profiles where id = (select auth.uid()) and tracking_status = 'active')) with check ((select auth.uid()) = user_id and curriculum_version = 2 and exists (select 1 from public.profiles where id = (select auth.uid()) and tracking_status = 'active'));",
    "alter table public.curriculum_weeks enable row level security;",
    "alter table public.curriculum_lessons enable row level security;",
    "alter table public.curriculum_resources enable row level security;",
    "alter table public.curriculum_week_resources enable row level security;",
    "drop policy if exists \"Read curriculum weeks\" on public.curriculum_weeks;",
    "drop policy if exists \"Read curriculum lessons\" on public.curriculum_lessons;",
    "drop policy if exists \"Read curriculum resources\" on public.curriculum_resources;",
    "drop policy if exists \"Read curriculum week resources\" on public.curriculum_week_resources;",
    "create policy \"Read curriculum weeks\" on public.curriculum_weeks for select to authenticated using (true);",
    "create policy \"Read curriculum lessons\" on public.curriculum_lessons for select to authenticated using (true);",
    "create policy \"Read curriculum resources\" on public.curriculum_resources for select to authenticated using (true);",
    "create policy \"Read curriculum week resources\" on public.curriculum_week_resources for select to authenticated using (true);",
    "grant select on public.curriculum_weeks, public.curriculum_lessons, public.curriculum_resources, public.curriculum_week_resources to authenticated;",
    "revoke select, insert, update, delete on public.curriculum_weeks, public.curriculum_lessons, public.curriculum_resources, public.curriculum_week_resources from public, anon;",
    "revoke insert, update, delete on public.curriculum_weeks, public.curriculum_lessons, public.curriculum_resources, public.curriculum_week_resources from authenticated;",
    "-- Disallow new accounts until the owner explicitly enables them in both the database and app.",
    "create table if not exists public.registration_settings (id boolean primary key default true check (id), allow_signups boolean not null default false);",
    "insert into public.registration_settings(id, allow_signups) values (true, false) on conflict (id) do nothing;",
    "alter table public.registration_settings enable row level security;",
    "revoke all on public.registration_settings from public, anon, authenticated;",
    "create or replace function public.enforce_registration_setting() returns trigger language plpgsql security definer set search_path = '' as $$ begin if not coalesce((select allow_signups from public.registration_settings where id = true), false) then raise exception 'Registration is closed'; end if; return new; end; $$;",
    "revoke all on function public.enforce_registration_setting() from public, anon, authenticated;",
    "drop trigger if exists enforce_registration_setting on auth.users;",
    "create trigger enforce_registration_setting before insert on auth.users for each row execute function public.enforce_registration_setting();",
    "-- Delete only shared curriculum rows. Foreign keys to learner progress use week/day numbers, not these rows.",
    "delete from public.curriculum_week_resources;",
    "delete from public.curriculum_lessons;",
    "delete from public.curriculum_weeks;",
    "delete from public.curriculum_resources;",
]

for resource in resources.values():
    lines.append(
        "insert into public.curriculum_resources(code,title,description,url,kind,cost) values ("
        + ",".join(
            literal(value)
            for value in (
                resource["code"],
                resource["title"],
                resource.get("description") or resource.get("type", ""),
                resource["url"],
                resource.get("kind") or resource.get("type", ""),
                resource.get("cost", ""),
            )
        )
        + ");"
    )

for week in weeks:
    lines.append(
        "insert into public.curriculum_weeks(number,title,project,question,lab,reference_codes,phase,phase_title,phase_title_en,project_en,study,workshop,deliverable,title_en,study_en,workshop_en,deliverable_en) values ("
        + ",".join(
            (
                str(week["number"]),
                literal(week["title"]),
                literal(week.get("project", "")),
                literal(week.get("question", "")),
                text_array(week.get("lab", [])),
                text_array(week.get("references", [])),
                str(week.get("phase", (week["number"] - 1) // 13 + 1)),
                literal(week.get("phase_title", "")),
                literal(week.get("phase_title_en", "")),
                literal(week.get("project_en", "")),
                literal(week.get("study", "")),
                literal(week.get("workshop", "")),
                literal(week.get("deliverable", "")),
                literal(week.get("title_en", "")),
                literal(week.get("study_en", "")),
                literal(week.get("workshop_en", "")),
                literal(week.get("deliverable_en", "")),
            )
        )
        + ");"
    )
    for number, day in enumerate(week["days"], start=1):
        lines.append(
            "insert into public.curriculum_lessons(week_number,day_number,day,plan,evidence,evidence_en,steps) values ("
            + ",".join(
                (
                    str(week["number"]),
                    str(number),
                    literal(day["day"]),
                    literal(day["plan"]),
                    literal(day["evidence"]),
                    literal(day["evidence_en"]),
                    jsonb(day["steps"]),
                )
            )
            + ");"
        )
    for position, resource in enumerate(week["reading"], start=1):
        lines.append(
            "insert into public.curriculum_week_resources(week_number,code,position) values ("
            + ",".join((str(week["number"]), literal(resource["code"]), str(position)))
            + ");"
        )

lines.extend(
    [
        "do $$ begin",
        "if (select count(*) from public.curriculum_weeks) <> 78 or (select count(*) from public.curriculum_lessons) <> 546 then raise exception 'Incomplete elite curriculum seed'; end if;",
        f"if (select count(*) from public.curriculum_resources) <> {len(resources)} then raise exception 'Incomplete elite resource seed'; end if;",
        "end; $$;",
        "commit;",
    ]
)
TARGET.write_text("\n".join(lines) + "\n")


def write_editor_part(number, statements):
    path = EDITOR_DIR / f"{number:02d}.sql"
    body = ["perform set_config('standard_conforming_strings', 'on', true);"]
    for statement in statements:
        if statement.startswith("--") or statement in ("begin;", "commit;") or statement.startswith("set local "):
            continue
        if not statement.endswith(";"):
            raise ValueError(f"Incomplete SQL statement in {path}: {statement[:80]}")
        if "$learnflow_sql$" in statement or "$learnflow_part$" in statement:
            raise ValueError(f"SQL dollar-quote delimiter collision in {path}")
        body.append(f"execute $learnflow_sql${statement}$learnflow_sql$;")
    query = f"-- Run part {number:02d} in numeric order.\ndo $learnflow_part$\nbegin\n" + "\n".join(body) + "\nend $learnflow_part$;\n"
    # The SQL Editor accepts one statement under 100,000 characters per request.
    if len(query) >= 80_000:
        raise ValueError(f"SQL Editor query exceeds safe size: {path}")
    path.write_text(query)
    return path


EDITOR_DIR.mkdir(exist_ok=True)
for old_part in EDITOR_DIR.glob("[0-9][0-9].sql"):
    old_part.unlink()
seed = [line for line in lines if line.startswith("insert into public.curriculum_")]
schema_end = lines.index("-- Delete only shared curriculum rows. Foreign keys to learner progress use week/day numbers, not these rows.")
schema = lines[4:schema_end]
base = [
    "begin;",
    "set local standard_conforming_strings = on;",
]
staging_tables = (
    "curriculum_resources",
    "curriculum_weeks",
    "curriculum_lessons",
    "curriculum_week_resources",
)
prepare = base + schema + [
    f"drop schema if exists {STAGING} cascade;",
    f"create schema {STAGING};",
    f"revoke all on schema {STAGING} from public, anon, authenticated;",
]
prepare += [
    f"create table {STAGING}.{table} (like public.{table} including all);"
    for table in staging_tables
]
resource_lines = [line for line in seed if line.startswith("insert into public.curriculum_resources(")]
week_lines = [line for line in seed if line.startswith("insert into public.curriculum_weeks(")]
link_lines = [line for line in seed if line.startswith("insert into public.curriculum_week_resources(")]


def staged(statements):
    return [line.replace("insert into public.", f"insert into {STAGING}.", 1) for line in statements]


parts = [write_editor_part(1, [
    "-- Run every numbered part in order in the same Supabase project.",
    *prepare,
    *staged(resource_lines),
    f"do $$ begin if (select count(*) from {STAGING}.curriculum_resources) <> {len(resources)} then raise exception 'Incomplete elite resources'; end if; end $$;",
    "commit;",
])]
for first_week, last_week in ((1, 39), (40, 78)):
    parts.append(write_editor_part(len(parts) + 1, [
        f"-- Stage weeks {first_week}-{last_week}.",
        *base,
        f"delete from {STAGING}.curriculum_weeks where number between {first_week} and {last_week};",
        *staged(week_lines[first_week - 1:last_week]),
        f"do $$ begin if (select count(*) from {STAGING}.curriculum_weeks where number between {first_week} and {last_week}) <> {last_week - first_week + 1} then raise exception 'Incomplete elite weeks {first_week}-{last_week}'; end if; end $$;",
        "commit;",
    ]))
parts.append(write_editor_part(4, [
    "-- Stage all resource links after the week parts.",
    *base,
    f"delete from {STAGING}.curriculum_week_resources;",
    *staged(link_lines),
    f"do $$ begin if (select count(*) from {STAGING}.curriculum_week_resources) <> {sum(len(week['reading']) for week in weeks)} then raise exception 'Incomplete elite links'; end if; end $$;",
    "commit;",
]))

lessons_by_week = {number: [] for number in range(1, 79)}
for line in seed:
    if line.startswith("insert into public.curriculum_lessons("):
        number = int(line.split("values (", 1)[1].split(",", 1)[0])
        lessons_by_week[number].append(line)
assert all(len(group) == 7 for group in lessons_by_week.values())


def lesson_part(first, last):
    lesson_lines = staged(
        line for week_number in range(first, last + 1)
        for line in lessons_by_week[week_number]
    )
    expected = 7 * (last - first + 1)
    return [
        f"-- Stage lessons for weeks {first}-{last}.",
        *base,
        f"delete from {STAGING}.curriculum_lessons where week_number between {first} and {last};",
        *lesson_lines,
        f"do $$ begin if (select count(*) from {STAGING}.curriculum_lessons where week_number between {first} and {last}) <> {expected} then raise exception 'Incomplete elite lessons for weeks {first}-{last}'; end if; end $$;",
        "commit;",
    ]


first = 1
for week_number in range(1, 79):
    if len("\n".join(lesson_part(first, week_number))) >= 75_000:
        assert week_number > first, f"One week exceeds SQL Editor limit: {week_number}"
        parts.append(write_editor_part(len(parts) + 1, lesson_part(first, week_number - 1)))
        first = week_number
parts.append(write_editor_part(len(parts) + 1, lesson_part(first, 78)))

finish = [
    "-- Run only after every preceding part succeeds. This transaction atomically replaces the public curriculum.",
    *base,
    f"lock table {', '.join(f'{STAGING}.{table}' for table in staging_tables)} in share mode;",
    "do $$ begin "
    + f"if (select count(*) from {STAGING}.curriculum_weeks) <> 78 or (select count(*) from {STAGING}.curriculum_lessons) <> 546 or (select count(*) from {STAGING}.curriculum_resources) <> {len(resources)} or (select count(*) from {STAGING}.curriculum_week_resources) <> {sum(len(week['reading']) for week in weeks)} then raise exception 'Incomplete elite seed; public curriculum unchanged'; end if; "
    + f"if exists (select 1 from {STAGING}.curriculum_lessons l left join {STAGING}.curriculum_weeks w on w.number = l.week_number where w.number is null) or exists (select 1 from {STAGING}.curriculum_week_resources wr left join {STAGING}.curriculum_weeks w on w.number = wr.week_number left join {STAGING}.curriculum_resources r on r.code = wr.code where w.number is null or r.code is null) then raise exception 'Invalid elite seed references; public curriculum unchanged'; end if; "
    + "end $$;",
    "delete from public.curriculum_week_resources;",
    "delete from public.curriculum_lessons;",
    "delete from public.curriculum_weeks;",
    "delete from public.curriculum_resources;",
    f"insert into public.curriculum_resources(code,title,description,url,kind,cost) select code,title,description,url,kind,cost from {STAGING}.curriculum_resources;",
    f"insert into public.curriculum_weeks(number,title,project,question,lab,reference_codes,phase,phase_title,phase_title_en,project_en,study,workshop,deliverable,title_en,study_en,workshop_en,deliverable_en) select number,title,project,question,lab,reference_codes,phase,phase_title,phase_title_en,project_en,study,workshop,deliverable,title_en,study_en,workshop_en,deliverable_en from {STAGING}.curriculum_weeks;",
    f"insert into public.curriculum_lessons(week_number,day_number,day,plan,evidence,evidence_en,steps) select week_number,day_number,day,plan,evidence,evidence_en,steps from {STAGING}.curriculum_lessons;",
    f"insert into public.curriculum_week_resources(week_number,code,position) select week_number,code,position from {STAGING}.curriculum_week_resources;",
    f"drop schema {STAGING} cascade;",
    "commit;",
]
parts.append(write_editor_part(len(parts) + 1, finish))
print(f"{len(weeks)} weeks, {len(resources)} resources -> {TARGET} and {len(parts)} SQL Editor parts")
