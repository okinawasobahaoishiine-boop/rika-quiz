-- Private school ranking; migration must be applied once, after teacher review.
-- Existing public (device-token) leaderboard, learning_records and student_profiles
-- are never modified. Existing school-grade profiles form the initial roster.
begin;

create table public.school_okupon_members (
  student_id uuid primary key references public.student_profiles(id) on delete cascade,
  school_grade text not null check (school_grade in ('中1','中2','中3')),
  joined_at timestamptz not null default now(),
  best_score bigint not null default 0 check (best_score between 0 and 1000000000 and best_score % 4 = 0),
  best_at timestamptz,
  display_mode text not null default 'anonymous' check (display_mode in ('anonymous','registered','custom')),
  alias text,
  prompt_seen boolean not null default false,
  constraint school_okupon_alias_check check (
    (display_mode = 'anonymous' and alias is null) or
    (display_mode <> 'anonymous' and alias is not null and char_length(alias) between 1 and 24)
  )
);
create index school_okupon_score_idx on public.school_okupon_members(best_score desc) where best_score>0;
create index school_okupon_grade_score_idx on public.school_okupon_members(school_grade,best_score desc) where best_score>0;

create table public.school_okupon_teacher_scores (
  teacher_id uuid primary key references auth.users(id) on delete cascade,
  best_score bigint not null check (best_score between 4 and 1000000000 and best_score % 4 = 0),
  best_at timestamptz not null default now()
);

alter table public.school_okupon_members enable row level security;
alter table public.school_okupon_teacher_scores enable row level security;
-- No direct table policies/grants: all access goes through checked RPCs.
revoke all on public.school_okupon_members from public, anon, authenticated;
revoke all on public.school_okupon_teacher_scores from public, anon, authenticated;

-- Shared private eligibility predicate, identical to the existing grade
-- announcement enrollment: anonymous-auth registered pupil, not teacher.
-- It is never executable directly by student clients (no membership oracle).
create function public.school_okupon_profile_is_student(p_student_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.student_profiles p
    join auth.users a on a.id=p.id
    where p.id=p_student_id
      and a.is_anonymous is true
      and p.school_grade::text in ('中1','中2','中3')
      and nullif(btrim(p.display_name::text),'') is not null
      and not exists (select 1 from public.teacher_accounts t where t.id=p.id)
  );
$$;
revoke all on function public.school_okupon_profile_is_student(uuid) from public, anon, authenticated;

insert into public.school_okupon_members(student_id,school_grade)
select p.id,p.school_grade::text
from public.student_profiles p
where public.school_okupon_profile_is_student(p.id);

-- Own-account status only. No user identifiers are returned.
create function public.school_okupon_status(p_expected_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); r public.school_okupon_members%rowtype;
  own_nickname text; teacher_best bigint;
begin
  if u is null or u is distinct from p_expected_user then raise exception 'authentication required or changed' using errcode='42501'; end if;
  if coalesce(public.is_science_teacher(),false) then
    select t.best_score into teacher_best from public.school_okupon_teacher_scores t where t.teacher_id=u;
    return jsonb_build_object('role','teacher','best',coalesce(teacher_best,0),'mode','teacher','prompt_seen',true);
  end if;
  select * into r from public.school_okupon_members m where m.student_id=u and public.school_okupon_profile_is_student(u);
  if not found then return jsonb_build_object('role','unavailable'); end if;
  select p.display_name::text into own_nickname from public.student_profiles p where p.id=u;
  return jsonb_build_object('role','student','grade',r.school_grade,'registered_alias',coalesce(own_nickname,''),
    'mode',r.display_mode,'alias',r.alias,'best',r.best_score,'prompt_seen',r.prompt_seen);
end;
$$;

-- Score is client-reported as in the old game, but ownership and monotonicity
-- are server-enforced. It is not an anti-cheat-proof competition.
create function public.school_okupon_submit_score(p_expected_user uuid,p_score bigint) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); saved bigint;
begin
  if u is null or u is distinct from p_expected_user then raise exception 'authentication required or changed' using errcode='42501'; end if;
  if p_score is null or p_score<4 or p_score>1000000000 or p_score%4<>0 then
    raise exception 'invalid score' using errcode='22023';
  end if;
  if coalesce(public.is_science_teacher(),false) then
    insert into public.school_okupon_teacher_scores as t(teacher_id,best_score,best_at)
      values(u,p_score,now())
      on conflict (teacher_id) do update set best_score=greatest(t.best_score,excluded.best_score),
      best_at=case when excluded.best_score>t.best_score then excluded.best_at else t.best_at end
      returning best_score into saved;
  else
    update public.school_okupon_members m
      set best_at=case when p_score>m.best_score then now() else m.best_at end,
      best_score=greatest(m.best_score,p_score)
      where m.student_id=u and public.school_okupon_profile_is_student(u) returning m.best_score into saved;
    if not found then raise exception 'school registration required' using errcode='42501'; end if;
  end if;
  return jsonb_build_object('best',saved);
end;
$$;

-- Alias is an explicit choice. Registered nickname is copied from own profile,
-- never accepted from a client-provided peer ID. Anonymous has no alias.
create function public.school_okupon_set_display(p_expected_user uuid,p_mode text,p_alias text default null) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); n text;
begin
  if u is null or u is distinct from p_expected_user or coalesce(public.is_science_teacher(),false) then raise exception 'student required' using errcode='42501'; end if;
  if not exists(select 1 from public.school_okupon_members m where m.student_id=u and public.school_okupon_profile_is_student(u)) then
    raise exception 'school registration required' using errcode='42501';
  end if;
  if p_mode='anonymous' then n:=null;
  elsif p_mode='registered' then
    select btrim(p.display_name::text) into n from public.student_profiles p where p.id=u;
  elsif p_mode='custom' then n:=btrim(p_alias);
  else raise exception 'invalid display mode' using errcode='22023';
  end if;
  if p_mode<>'anonymous' and (
    n is null or char_length(n) not between 1 and 24 or
    n ~ '[[:cntrl:]]' or n ~ '[0-9]{7,}' or n ~* '(@|https?[:/]|www[.])' or
    n ~ '(先生|教師|管理者|運営)'
  ) then raise exception 'invalid nickname' using errcode='22023'; end if;
  update public.school_okupon_members m set display_mode=p_mode,alias=n,prompt_seen=true where m.student_id=u;
  return jsonb_build_object('mode',p_mode,'alias',n,'prompt_seen',true);
end;
$$;

create function public.school_okupon_rank(p_expected_user uuid,p_scope text default 'all') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); own_grade text; target_grade text; teacher boolean; result jsonb;
begin
  if u is null or u is distinct from p_expected_user then raise exception 'authentication required or changed' using errcode='42501'; end if;
  teacher:=coalesce(public.is_science_teacher(),false);
  if not teacher then
    select m.school_grade into own_grade from public.school_okupon_members m where m.student_id=u and public.school_okupon_profile_is_student(u);
    if not found then raise exception 'school registration required' using errcode='42501'; end if;
  end if;
  if p_scope='all' then target_grade:=null;
  elsif p_scope='own' and not teacher then target_grade:=own_grade;
  elsif teacher and p_scope in ('中1','中2','中3') then target_grade:=p_scope;
  else raise exception 'invalid ranking scope' using errcode='22023'; end if;
  with ranked as (
    select m.student_id,m.best_score,
      case when m.display_mode='anonymous' then '匿名' else m.alias end as visible_name,
      rank() over(order by m.best_score desc) as pos
    from public.school_okupon_members m
    where m.best_score>0 and public.school_okupon_profile_is_student(m.student_id)
      and (target_grade is null or m.school_grade=target_grade)
      and not exists (select 1 from public.school_okupon_teacher_scores t where t.teacher_id=m.student_id)
  ), top_rows as (
    select jsonb_build_object('rank',r.pos,'name',r.visible_name,'score',r.best_score,'you',r.student_id=u) as item,
      r.pos,r.student_id from ranked r order by r.pos,r.student_id limit 50
  )
  select jsonb_build_object(
    'top',coalesce((select jsonb_agg(t.item order by t.pos,t.student_id) from top_rows t),'[]'::jsonb),
    'players',(select count(*) from ranked),
    'own',(select jsonb_build_object('rank',r.pos,'score',r.best_score) from ranked r where r.student_id=u),
    'teacher_best',(select max(t.best_score) from public.school_okupon_teacher_scores t),
    'scope',coalesce(target_grade,'all')
  ) into result;
  return result;
end;
$$;

-- Teacher page: only the actual registered nickname (already held in profile),
-- locked grade, rank, and score. IDs are returned solely to an authorized
-- teacher for the explicit roster addition action, never to the student RPC.
create function public.school_okupon_teacher_list(p_expected_user uuid,p_grade text default 'all') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if auth.uid() is null or auth.uid() is distinct from p_expected_user or not coalesce(public.is_science_teacher(),false) then
    raise exception 'teacher required' using errcode='42501';
  end if;
  if p_grade is null or p_grade not in ('all','中1','中2','中3') then
    raise exception 'invalid grade' using errcode='22023';
  end if;
  with people as (
    select p.id,p.display_name::text as registered_nickname,
      coalesce(m.school_grade,p.school_grade::text) as school_grade,
      m.student_id is not null as enrolled, m.best_score,m.best_at,m.display_mode,m.alias
    from public.student_profiles p left join public.school_okupon_members m on m.student_id=p.id
    where public.school_okupon_profile_is_student(p.id)
      and coalesce(m.school_grade,p.school_grade::text) in ('中1','中2','中3')
      and p.id<>auth.uid()
      and not exists(select 1 from public.school_okupon_teacher_scores t where t.teacher_id=p.id)
      and (p_grade='all' or coalesce(m.school_grade,p.school_grade::text)=p_grade)
  ), ranked as (
    select id,rank() over(order by best_score desc) as pos
    from people where enrolled and best_score>0
  )
  select jsonb_build_object(
    'people',coalesce((select jsonb_agg(jsonb_build_object(
      'student_id',p.id,'nickname',p.registered_nickname,'grade',p.school_grade,
      'enrolled',p.enrolled,'score',case when p.best_score>0 then p.best_score else null end,
      'best_at',p.best_at,'rank',r.pos,'mode',p.display_mode,'alias',p.alias
    ) order by p.enrolled desc,p.best_score desc nulls last,p.registered_nickname,p.id)
    from people p left join ranked r on r.id=p.id),'[]'::jsonb),
    'teacher_best',(select max(t.best_score) from public.school_okupon_teacher_scores t)
  ) into result;
  return result;
end;
$$;

-- Future registrations remain inactive until the teacher reviews the same
-- existing roster entry. Grade is taken from the stored profile, not request.
create function public.school_okupon_teacher_add(p_expected_user uuid,p_student_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null or auth.uid() is distinct from p_expected_user or not coalesce(public.is_science_teacher(),false) then
    raise exception 'teacher required' using errcode='42501';
  end if;
  if p_student_id is null or p_student_id=auth.uid() then raise exception 'invalid student' using errcode='22023'; end if;
  if not public.school_okupon_profile_is_student(p_student_id) then
    raise exception 'registered profile not found' using errcode='22023';
  end if;
  insert into public.school_okupon_members(student_id,school_grade)
    select p.id,p.school_grade::text from public.student_profiles p where p.id=p_student_id and public.school_okupon_profile_is_student(p.id)
    on conflict(student_id) do nothing;
  if not exists(select 1 from public.school_okupon_members m where m.student_id=p_student_id and public.school_okupon_profile_is_student(p_student_id)) then
    raise exception 'registered profile not found' using errcode='22023';
  end if;
  return jsonb_build_object('enrolled',true);
end;
$$;

revoke all on function public.school_okupon_status(uuid) from public, anon;
revoke all on function public.school_okupon_submit_score(uuid,bigint) from public, anon;
revoke all on function public.school_okupon_set_display(uuid,text,text) from public, anon;
revoke all on function public.school_okupon_rank(uuid,text) from public, anon;
revoke all on function public.school_okupon_teacher_list(uuid,text) from public, anon;
revoke all on function public.school_okupon_teacher_add(uuid,uuid) from public, anon;
grant execute on function public.school_okupon_status(uuid) to authenticated;
grant execute on function public.school_okupon_submit_score(uuid,bigint) to authenticated;
grant execute on function public.school_okupon_set_display(uuid,text,text) to authenticated;
grant execute on function public.school_okupon_rank(uuid,text) to authenticated;
grant execute on function public.school_okupon_teacher_list(uuid,text) to authenticated;
grant execute on function public.school_okupon_teacher_add(uuid,uuid) to authenticated;

commit;
