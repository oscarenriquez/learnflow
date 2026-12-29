-- Run part 33 in numeric order.
do $learnflow_part$
begin
perform set_config('standard_conforming_strings', 'on', true);
execute $learnflow_sql$lock table learnflow_elite_seed.curriculum_resources, learnflow_elite_seed.curriculum_weeks, learnflow_elite_seed.curriculum_lessons, learnflow_elite_seed.curriculum_week_resources in share mode;$learnflow_sql$;
execute $learnflow_sql$do $$ begin if (select count(*) from learnflow_elite_seed.curriculum_weeks) <> 78 or (select count(*) from learnflow_elite_seed.curriculum_lessons) <> 546 or (select count(*) from learnflow_elite_seed.curriculum_resources) <> 162 or (select count(*) from learnflow_elite_seed.curriculum_week_resources) <> 192 then raise exception 'Incomplete elite seed; public curriculum unchanged'; end if; if exists (select 1 from learnflow_elite_seed.curriculum_lessons l left join learnflow_elite_seed.curriculum_weeks w on w.number = l.week_number where w.number is null) or exists (select 1 from learnflow_elite_seed.curriculum_week_resources wr left join learnflow_elite_seed.curriculum_weeks w on w.number = wr.week_number left join learnflow_elite_seed.curriculum_resources r on r.code = wr.code where w.number is null or r.code is null) then raise exception 'Invalid elite seed references; public curriculum unchanged'; end if; end $$;$learnflow_sql$;
execute $learnflow_sql$delete from public.curriculum_week_resources;$learnflow_sql$;
execute $learnflow_sql$delete from public.curriculum_lessons;$learnflow_sql$;
execute $learnflow_sql$delete from public.curriculum_weeks;$learnflow_sql$;
execute $learnflow_sql$delete from public.curriculum_resources;$learnflow_sql$;
execute $learnflow_sql$insert into public.curriculum_resources(code,title,description,url,kind,cost) select code,title,description,url,kind,cost from learnflow_elite_seed.curriculum_resources;$learnflow_sql$;
execute $learnflow_sql$insert into public.curriculum_weeks(number,title,project,question,lab,reference_codes,phase,phase_title,phase_title_en,project_en,study,workshop,deliverable,title_en,study_en,workshop_en,deliverable_en) select number,title,project,question,lab,reference_codes,phase,phase_title,phase_title_en,project_en,study,workshop,deliverable,title_en,study_en,workshop_en,deliverable_en from learnflow_elite_seed.curriculum_weeks;$learnflow_sql$;
execute $learnflow_sql$insert into public.curriculum_lessons(week_number,day_number,day,plan,evidence,evidence_en,steps) select week_number,day_number,day,plan,evidence,evidence_en,steps from learnflow_elite_seed.curriculum_lessons;$learnflow_sql$;
execute $learnflow_sql$insert into public.curriculum_week_resources(week_number,code,position) select week_number,code,position from learnflow_elite_seed.curriculum_week_resources;$learnflow_sql$;
execute $learnflow_sql$drop schema learnflow_elite_seed cascade;$learnflow_sql$;
end $learnflow_part$;
