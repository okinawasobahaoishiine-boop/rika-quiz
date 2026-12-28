import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
const ids={teacher:'00000000-0000-4000-8000-000000000001',a:'00000000-0000-4000-8000-000000000002',b:'00000000-0000-4000-8000-000000000003',c:'00000000-0000-4000-8000-000000000004',d:'00000000-0000-4000-8000-000000000005',unregistered:'00000000-0000-4000-8000-000000000006'};
await db.exec(`
create schema auth;
create role anon;
create role authenticated;
create table auth.users(id uuid primary key,is_anonymous boolean not null);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to anon,authenticated;
create table public.student_profiles(id uuid primary key references auth.users(id),display_name text,school_grade text);
create function public.is_science_teacher() returns boolean language sql stable security definer set search_path='' as $$select auth.uid()='${ids.teacher}'::uuid$$;
`);
for(const [name,id] of Object.entries(ids))await db.query('insert into auth.users values($1,$2)',[id,name!=='teacher']);
for(const [name,grade] of [['teacher','中3'],['a','中3'],['b','中3'],['c','中2'],['d','中1']])await db.query('insert into public.student_profiles values($1,$2,$3)',[ids[name],name,grade]);
await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261229_rika_grade_announcements.sql',import.meta.url),'utf8'));
let pass=0;
async function as(name){await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[ids[name]??'']);await db.exec('set role '+(name==='anon'?'anon':'authenticated'));}
async function q(s,p=[]){return (await db.query(s,p)).rows;}
async function denied(s,p=[]){let failed=false;try{await q(s,p)}catch(e){failed=true;}assert(failed,s);pass++;}
function eq(a,b,label){assert.deepEqual(a,b,label);pass++;}
const event1='10000000-0000-4000-8000-000000000001',event2='10000000-0000-4000-8000-000000000002',event3='10000000-0000-4000-8000-000000000003';
const start=new Date(Date.now()+600000).toISOString(),end=new Date(Date.now()+3600000).toISOString();
const send=(id,n)=>[id,'中3','Fixture','Fixture popup','Fixture details','both',start,end,n];
const sentSql='select * from rika_teacher_announcement_send($1,$2,$3,$4,$5,$6,$7,$8,$9)';
await as('anon');await denied('select * from rika_student_announcement_list()');await denied('select * from rika_grade_announcements');
await as('a');await denied('select * from rika_grade_announcements');await denied('select * from rika_announcement_recipients');await denied('select * from rika_teacher_announcement_list()');await denied("select rika_teacher_announcement_count('中3')");await denied(sentSql,send(event1,2));
await as('teacher');eq(await q("select rika_teacher_announcement_count('中3') as n"),[{n:2}],'teacher count');
await denied(sentSql,send(event3,3));eq((await q('select * from rika_teacher_announcement_list()')).length,0,'wrong count transactional rollback');
eq(await q(sentSql,send(event1,2)),[{announcement_id:event1,recipient_count:2}],'registered once');
eq(await q(sentSql,send(event1,2)),[{announcement_id:event1,recipient_count:2}],'retry idempotent');
eq(await q(sentSql,send(event2,2)),[{announcement_id:event2,recipient_count:2}],'second independent event');
eq((await q('select * from rika_teacher_announcement_list()')).length,2,'two independent events');
await as('a');eq(await q('select * from rika_student_announcement_list()'),[],'future content hidden');eq(await q('select * from rika_student_announcement_claim()'),[],'future popup hidden');eq(await q('select rika_student_announcement_seen($1) as seen',[event1]),[{seen:false}],'pre-start seen blocked');
await db.exec('reset role');await db.query("update rika_grade_announcements set available_from=clock_timestamp()-interval '1 minute' where id=$1",[event1]);
await as('a');const own=await q('select * from rika_student_announcement_list()');eq(own.length,1,'one started');eq(Object.keys(own[0]).sort(),['created_at','detail_text','id','seen_at','study_action','title'],'no PII from list');
eq((await q('select * from rika_student_announcement_claim()')).map(x=>x.id),[event1],'first popup');eq(await q('select * from rika_student_announcement_claim()'),[],'once only');eq((await q('select * from rika_student_announcement_list()'))[0].seen_at,null,'popup does not count as detail read');
eq(await q('select rika_student_announcement_seen($1) as seen',[event1]),[{seen:true}],'recipient can seen');eq(await q('select rika_student_announcement_seen($1) as seen',[event1]),[{seen:true}],'seen idempotent');
await as('c');eq(await q('select * from rika_student_announcement_list()'),[],'middle grade no data');eq(await q('select * from rika_student_announcement_claim()'),[],'middle grade no popup');eq(await q('select rika_student_announcement_seen($1) as seen',[event1]),[{seen:false}],'wrong uid cannot seen');
await db.exec('reset role');await db.query("update student_profiles set school_grade='中3' where id=$1",[ids.c]);
await as('c');eq(await q('select * from rika_student_announcement_list()'),[],'new grade cannot open earlier snapshot');
await as('unregistered');eq(await q('select * from rika_student_announcement_claim()'),[],'unregistered no popup');
await db.exec('reset role');await db.query("update rika_grade_announcements set available_from=clock_timestamp()-interval '2 hours', popup_until=clock_timestamp()-interval '1 minute' where id=$1",[event1]);await db.query("update rika_grade_announcements set available_from=clock_timestamp()-interval '1 minute' where id=$1",[event2]);
await as('b');eq((await q('select * from rika_student_announcement_claim()')).map(x=>x.id),[event2],'skip expired first, deliver second');eq(await q('select * from rika_student_announcement_claim()'),[],'no overdue duplicate');eq((await q('select * from rika_student_announcement_list()')).length,2,'old detail remains accessible');
await as('a');eq((await q('select * from rika_student_announcement_claim()')).map(x=>x.id),[event2],'second event independent for first recipient');
await as('teacher');let rows=await q('select * from rika_teacher_announcement_list()');eq(rows.find(x=>x.id===event1).popup_count,1,'first popups');eq(rows.find(x=>x.id===event1).seen_count,1,'first detail read');eq(rows.find(x=>x.id===event2).popup_count,2,'second popups');eq(await q('select rika_teacher_announcement_revoke($1) as ok',[event2]),[{ok:true}],'teacher revoke');
await as('b');eq((await q('select * from rika_student_announcement_list()')).map(x=>x.id),[event1],'revoked hidden');eq(await q('select rika_student_announcement_seen($1) as seen',[event2]),[{seen:false}],'revoked cannot mark');
await as('teacher');eq((await q('select * from rika_teacher_announcement_list()')).find(x=>x.id===event2).recipient_count,2,'teacher audit retained');
console.log('PASS:',pass,'PostgreSQL/WASM fixture checks, no production database used');
await db.close();
