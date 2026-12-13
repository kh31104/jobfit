create table public.classroom_kcaas_access (
 cohort_id uuid primary key references public.research_cohorts(id),
 access_code text not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),
 enabled boolean not null default true
);
alter table public.classroom_kcaas_access enable row level security;
revoke all on public.classroom_kcaas_access from public,anon,authenticated;
grant select on public.classroom_kcaas_access to authenticated;
grant all on public.classroom_kcaas_access to service_role;
create policy classroom_access_instructor_select on public.classroom_kcaas_access for select to authenticated using (exists(select 1 from public.research_instructors i where i.cohort_id=classroom_kcaas_access.cohort_id and i.user_id=(select auth.uid())));
insert into public.classroom_kcaas_access(cohort_id) select id from public.research_cohorts where cohort_code='INJE2026' and is_active;
create table public.classroom_kcaas_submissions (
 cohort_id uuid not null references public.research_cohorts(id),
 participant_code text not null check(participant_code ~ '^[A-Za-z0-9_-]{1,40}$'),
 device_hash bytea not null,
 pre_measurements jsonb,
 post_measurements jsonb not null,
 submitted_at timestamptz not null default now(),
 primary key(cohort_id,participant_code)
);
alter table public.classroom_kcaas_submissions enable row level security;
revoke all on public.classroom_kcaas_submissions from public,anon,authenticated;
grant select(cohort_id,participant_code,pre_measurements,post_measurements,submitted_at) on public.classroom_kcaas_submissions to authenticated;
grant all on public.classroom_kcaas_submissions to service_role;
create policy classroom_submissions_instructor_select on public.classroom_kcaas_submissions for select to authenticated using (exists(select 1 from public.research_instructors i where i.cohort_id=classroom_kcaas_submissions.cohort_id and i.user_id=(select auth.uid())));
create function public.submit_classroom_kcaas(p_course text,p_access text,p_code text,p_device text,p_pre jsonb,p_post jsonb) returns boolean language plpgsql security invoker set search_path='' as $$
declare cid uuid; result_count integer;
begin
 select c.id into cid from public.research_cohorts c join public.classroom_kcaas_access a on a.cohort_id=c.id where c.cohort_code=p_course and c.is_active and a.enabled and a.access_code=p_access;
 if cid is null or p_code !~ '^[A-Za-z0-9_-]{1,40}$' or p_device !~ '^[0-9a-f]{64}$' or p_post is null then return false; end if;
 insert into public.classroom_kcaas_submissions as s(cohort_id,participant_code,device_hash,pre_measurements,post_measurements) values(cid,p_code,extensions.digest(p_device,'sha256'),p_pre,p_post)
 on conflict(cohort_id,participant_code) do update set pre_measurements=coalesce(s.pre_measurements,excluded.pre_measurements),post_measurements=case when (excluded.post_measurements->>'captured_at')::timestamptz >= (s.post_measurements->>'captured_at')::timestamptz then excluded.post_measurements else s.post_measurements end,submitted_at=now()
 where s.device_hash=excluded.device_hash;
 get diagnostics result_count=row_count; return result_count=1;
end $$;
revoke all on function public.submit_classroom_kcaas(text,text,text,text,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.submit_classroom_kcaas(text,text,text,text,jsonb,jsonb) to service_role;