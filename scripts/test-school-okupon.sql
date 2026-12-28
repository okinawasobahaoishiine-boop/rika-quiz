\set ON_ERROR_STOP on
-- Run ONLY on a newly created, disposable database named school_okupon_test_*.
-- psql -d school_okupon_test_local -f scripts/test-school-okupon.sql
do $$ begin
  if current_database() !~ '^school_okupon_test_' then raise exception 'disposable database required'; end if;
  if to_regclass('public.student_profiles') is not null or to_regclass('public.school_okupon_members') is not null then raise exception 'empty database required'; end if;
end $$;
do $$ begin
  if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
end $$;
create schema auth;
create table auth.users(id uuid primary key,is_anonymous boolean not null default true);
create table public.teacher_accounts(id uuid primary key references auth.users(id));
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
grant usage on schema auth to anon,authenticated;
grant execute on function auth.uid() to anon,authenticated;
create table public.student_profiles(id uuid primary key references auth.users(id),display_name text not null,school_grade text not null);
create function public.is_science_teacher() returns boolean language sql stable as $$ select auth.uid()='33333333-3333-4333-8333-333333333333'::uuid $$;
insert into auth.users(id,is_anonymous) values
 ('11111111-1111-4111-8111-111111111111',true),('22222222-2222-4222-8222-222222222222',true),
 ('33333333-3333-4333-8333-333333333333',false),('44444444-4444-4444-8444-444444444444',true),
 ('55555555-5555-4555-8555-555555555555',false),('66666666-6666-4666-8666-666666666666',true),
 ('77777777-7777-4777-8777-777777777777',true),('88888888-8888-4888-8888-888888888888',true);
insert into public.teacher_accounts(id) values ('33333333-3333-4333-8333-333333333333'),('77777777-7777-4777-8777-777777777777');
insert into public.student_profiles values
 ('11111111-1111-4111-8111-111111111111','そら','中3'),('22222222-2222-4222-8222-222222222222','非公開登録ニック','中2'),
 ('33333333-3333-4333-8333-333333333333','教員プロフィール','中1'),('55555555-5555-4555-8555-555555555555','非匿名アカウント','中3'),
 ('66666666-6666-4666-8666-666666666666','   ','中3'),('77777777-7777-4777-8777-777777777777','匿名教師プロフィール','中2'),
 ('88888888-8888-4888-8888-888888888888','学年未登録','高校');
\ir ../supabase/migrations/20261229_school_okupon_ranking.sql
do $$ begin
 if (select count(*) from public.school_okupon_members)<>2 then raise exception 'initial roster must have exactly both eligible students'; end if;
 if exists(select 1 from public.school_okupon_members where student_id not in('11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222')) then raise exception 'teacher/non-anonymous/blank nickname/invalid grade auto-enrolled';end if;
end $$;
-- New registration does not self-enroll after migration.
insert into public.student_profiles values ('44444444-4444-4444-8444-444444444444','新規','中1');

set role anon;
do $$ begin
 begin perform public.school_okupon_rank(null,'all');raise exception 'anon RPC permitted';
 exception when insufficient_privilege then null;end;
end $$;
reset role;
set role authenticated;
set test.uid='11111111-1111-4111-8111-111111111111';
do $$ declare u uuid:=auth.uid();s jsonb; begin
 s:=public.school_okupon_status(u);
 if s->>'mode'<>'anonymous' or s->>'grade'<>'中3' or s->>'registered_alias'<>'そら' then raise exception 'bad status';end if;
 s:=public.school_okupon_submit_score(u,100);
 if (s->>'best')::bigint<>100 then raise exception 'bad score';end if;
 s:=public.school_okupon_submit_score(u,4);
 if (s->>'best')::bigint<>100 then raise exception 'non-monotone score';end if;
 begin perform public.school_okupon_submit_score('22222222-2222-4222-8222-222222222222',200);raise exception 'cross-account write permitted';
 exception when insufficient_privilege then null;end;
 begin perform public.school_okupon_submit_score(u,3);raise exception 'invalid score permitted';
 exception when invalid_parameter_value then null;end;
 begin perform public.school_okupon_profile_is_student('22222222-2222-4222-8222-222222222222');raise exception 'private eligibility oracle exposed';
 exception when insufficient_privilege then null;end;
 begin perform public.school_okupon_teacher_list(u,'all');raise exception 'teacher info leaked';
 exception when insufficient_privilege then null;end;
 begin perform public.school_okupon_teacher_add(u,'44444444-4444-4444-8444-444444444444');raise exception 'student can add roster';
 exception when insufficient_privilege then null;end;
 begin perform * from public.school_okupon_members;raise exception 'direct SELECT permitted';
 exception when insufficient_privilege then null;end;
 begin update public.school_okupon_members set best_score=400;raise exception 'direct UPDATE permitted';
 exception when insufficient_privilege then null;end;
 perform public.school_okupon_set_display(u,'registered','fake');
 s:=public.school_okupon_status(u);
 if s->>'alias'<>'そら' or s->>'prompt_seen'<>'true' then raise exception 'registered alias not server derived';end if;
 perform public.school_okupon_set_display(u,'custom','ねこ');
 s:=public.school_okupon_status(u);
 if s->>'alias'<>'ねこ' then raise exception 'custom alias failed';end if;
 begin perform public.school_okupon_set_display(u,'custom','user@example.com');raise exception 'contact allowed';
 exception when invalid_parameter_value then null;end;
 perform public.school_okupon_set_display(u,'anonymous',null);
 s:=public.school_okupon_status(u);
 if s->>'alias' is not null or s->>'mode'<>'anonymous' then raise exception 'anonymous failed';end if;
end $$;
set test.uid='22222222-2222-4222-8222-222222222222';
select public.school_okupon_submit_score(auth.uid(),100);
set test.uid='33333333-3333-4333-8333-333333333333';
select public.school_okupon_submit_score(auth.uid(),200);
do $$ declare r jsonb; begin
 r:=public.school_okupon_teacher_list(auth.uid(),'中2');
 if jsonb_array_length(r->'people')<>1 or r->'people'->0->>'nickname'<>'非公開登録ニック' then raise exception 'teacher filtered profile failed';end if;
 if (r->>'teacher_best')::bigint<>200 then raise exception 'teacher best unavailable';end if;
 r:=public.school_okupon_teacher_list(auth.uid(),'all');
 if jsonb_array_length(r->'people')<>3 then raise exception 'teacher roster non-students or missing new eligible';end if;
 if r::text like '%教員プロフィール%' or r::text like '%非匿名アカウント%' or r::text like '%匿名教師プロフィール%' or r::text like '%学年未登録%' then raise exception 'teacher or unqualified account included'; end if;
 begin perform public.school_okupon_teacher_add(auth.uid(),'55555555-5555-4555-8555-555555555555');raise exception 'non-anonymous add allowed';exception when invalid_parameter_value then null;end;
 begin perform public.school_okupon_teacher_add(auth.uid(),'66666666-6666-4666-8666-666666666666');raise exception 'blank name add allowed';exception when invalid_parameter_value then null;end;
 begin perform public.school_okupon_teacher_add(auth.uid(),'77777777-7777-4777-8777-777777777777');raise exception 'teacher add allowed';exception when invalid_parameter_value then null;end;
 begin perform public.school_okupon_teacher_add(auth.uid(),'88888888-8888-4888-8888-888888888888');raise exception 'invalid grade add allowed';exception when invalid_parameter_value then null;end;
end $$;
set test.uid='11111111-1111-4111-8111-111111111111';
do $$ declare r jsonb; begin
 r:=public.school_okupon_rank(auth.uid(),'all');
 if (r->>'players')::int<>2 or (r->'own'->>'rank')::int<>1 or (r->>'teacher_best')::int<>200 then raise exception 'ties or teacher separate fail';end if;
 if r::text like '%非公開登録ニック%' or r::text like '%22222222-2222-4222-8222-222222222222%' then raise exception 'private profile leaked';end if;
 r:=public.school_okupon_rank(auth.uid(),'own');
 if (r->>'players')::int<>1 or r->>'scope'<>'中3' then raise exception 'own grade fail';end if;
 begin perform public.school_okupon_rank(auth.uid(),'中2');raise exception 'other grade input allowed';
 exception when invalid_parameter_value then null;end;
end $$;
set test.uid='44444444-4444-4444-8444-444444444444';
do $$ begin
 if public.school_okupon_status(auth.uid())->>'role'<>'unavailable' then raise exception 'new profile self-enrolled';end if;
 begin perform public.school_okupon_rank(auth.uid(),'all');raise exception 'unapproved rank allowed';
 exception when insufficient_privilege then null;end;
end $$;
set test.uid='33333333-3333-4333-8333-333333333333';
select public.school_okupon_teacher_add(auth.uid(),'44444444-4444-4444-8444-444444444444');
set test.uid='44444444-4444-4444-8444-444444444444';
do $$ begin
 if public.school_okupon_status(auth.uid())->>'role'<>'student' then raise exception 'teacher enrollment failed';end if;
end $$;
reset role;
-- Eligibility is rechecked even after enrollment.
update auth.users set is_anonymous=false where id='11111111-1111-4111-8111-111111111111';
set role authenticated;
set test.uid='11111111-1111-4111-8111-111111111111';
do $$ begin
 if public.school_okupon_status(auth.uid())->>'role'<>'unavailable' then raise exception 'changed auth eligibility accepted';end if;
 begin perform public.school_okupon_submit_score(auth.uid(),400);raise exception 'ineligible score accepted';exception when insufficient_privilege then null;end;
 begin perform public.school_okupon_rank(auth.uid(),'all');raise exception 'ineligible access accepted';exception when insufficient_privilege then null;end;
end $$;
set test.uid='22222222-2222-4222-8222-222222222222';
do $$ declare r jsonb;begin
 r:=public.school_okupon_rank(auth.uid(),'all');
 if (r->>'players')::int<>1 then raise exception 'ineligible rank record leaked';end if;
end $$;
reset role;
select 'SQL_FIXTURE_PASS' as outcome;
