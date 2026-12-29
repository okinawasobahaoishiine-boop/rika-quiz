-- Include the named teacher in the same score ranking without exposing teacher identifiers to student clients.
begin;
create or replace function public.school_okupon_rank(p_expected_user uuid,p_scope text default 'all') returns jsonb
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
  with participants as (
    select m.student_id,m.best_score,
      case when m.display_mode='anonymous' then '匿名' else m.alias end as visible_name
    from public.school_okupon_members m
    where m.best_score>0 and public.school_okupon_profile_is_student(m.student_id)
      and (target_grade is null or m.school_grade=target_grade)
      and not exists (select 1 from public.school_okupon_teacher_scores t where t.teacher_id=m.student_id)
    union all
    select t.teacher_id,t.best_score,'オクポン（先生）'::text
    from public.school_okupon_teacher_scores t
    join public.teacher_accounts a on a.id=t.teacher_id
    where t.best_score>0
  ), ranked as (
    select p.*,rank() over(order by p.best_score desc) as pos
    from participants p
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


create or replace function public.school_okupon_teacher_list(p_expected_user uuid,p_grade text default 'all') returns jsonb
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
    union all
    select a.id,'オクポン（先生）'::text,'先生'::text,true,t.best_score,t.best_at,'teacher'::text,'オクポン（先生）'::text
    from public.teacher_accounts a
    left join public.school_okupon_teacher_scores t on t.teacher_id=a.id
    where a.id=auth.uid() or t.teacher_id is not null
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


revoke all on function public.school_okupon_rank(uuid,text) from public, anon;
revoke all on function public.school_okupon_teacher_list(uuid,text) from public, anon;
grant execute on function public.school_okupon_rank(uuid,text) to authenticated;
grant execute on function public.school_okupon_teacher_list(uuid,text) to authenticated;
commit;
