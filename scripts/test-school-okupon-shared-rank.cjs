const fs=require('fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{const db=new PGlite();try{
  const orig=fs.readFileSync('supabase/migrations/20261229_school_okupon_ranking.sql','utf8');
  const fixture=fs.readFileSync('scripts/test-school-okupon.sql','utf8').replace('\\set ON_ERROR_STOP on','').replace("current_database() !~ '^school_okupon_test_'","current_database() <> 'postgres'").replace('\\ir ../supabase/migrations/20261229_school_okupon_ranking.sql',()=>orig);
  let rr=await db.exec(fixture);
  if(!rr.some(r=>r.rows?.some(x=>x.outcome==='SQL_FIXTURE_PASS')))throw Error('baseline failed');
  await db.exec(fs.readFileSync('supabase/migrations/20261229_school_okupon_teacher_shared_rank.sql','utf8'));
  await db.exec(`
reset role;
update auth.users set is_anonymous=true where id='11111111-1111-4111-8111-111111111111';
set role authenticated;
set test.uid='11111111-1111-4111-8111-111111111111';
do $$ declare r jsonb; begin
 r:=public.school_okupon_rank(auth.uid(),'all');
 if (r->>'players')::int<>3 or (r->'own'->>'rank')::int<>2 or r->'top'->0->>'name'<>'オクポン（先生）' or (r->'top'->0->>'rank')::int<>1 then raise exception 'shared ranking wrong';end if;
 if r::text like '%非公開登録ニック%' or r::text like '%33333333-3333-4333-8333-333333333333%' then raise exception 'private info exposure';end if;
 r:=public.school_okupon_rank(auth.uid(),'own');
 if (r->>'players')::int<>2 or (r->'own'->>'rank')::int<>2 then raise exception 'grade rank wrong';end if;
 begin perform public.school_okupon_teacher_list(auth.uid(),'all');raise exception 'teacher list allowed';exception when insufficient_privilege then null;end;
 perform public.school_okupon_submit_score(auth.uid(),200);
 r:=public.school_okupon_rank(auth.uid(),'all');
 if (r->'own'->>'rank')::int<>1 or (r->'top'->1->>'rank')::int<>1 then raise exception 'teacher tie wrong';end if;
end $$;
set test.uid='33333333-3333-4333-8333-333333333333';
do $$ declare r jsonb; begin
 r:=public.school_okupon_rank(auth.uid(),'all');
 if (r->'own'->>'rank')::int<>1 or (r->>'players')::int<>3 then raise exception 'teacher own rank wrong';end if;
 r:=public.school_okupon_teacher_list(auth.uid(),'all');
 if jsonb_array_length(r->'people')<>4 or not exists(select 1 from jsonb_array_elements(r->'people') x where x->>'grade'='先生' and x->>'nickname'='オクポン（先生）' and (x->>'rank')::int=1) then raise exception 'shared teacher list wrong';end if;
 r:=public.school_okupon_teacher_list(auth.uid(),'中2');
 if jsonb_array_length(r->'people')<>2 or r->'people'->0->>'grade'<>'先生' then raise exception 'teacher grade list wrong';end if;
end $$;
reset role;
set role anon;
do $$ begin begin perform public.school_okupon_rank(null,'all');raise exception 'anon allowed';exception when insufficient_privilege then null;end;end $$;
reset role;
`);
 console.log('PASS: original 38 SQL guards + shared teacher ranking, tie, scope, anonymous name, no teacher/students UID exposed, teacher authorization');
}finally{await db.close()}})().catch(e=>{console.error(e);process.exitCode=1});
