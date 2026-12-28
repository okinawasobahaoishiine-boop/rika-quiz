// Actual migration SQL in a fresh in-memory PGlite database only.
const fs=require("node:fs"),path=require("node:path");
const {PGlite}=require("@electric-sql/pglite");
(async()=>{
  const db=new PGlite();
  try{
    const test=fs.readFileSync(path.join(__dirname,"test-school-okupon.sql"),"utf8");
    const migration=fs.readFileSync(path.join(__dirname,"../supabase/migrations/20261229_school_okupon_ranking.sql"),"utf8");
    // psql-specific commands become a direct exec on the fresh memory-only database.
    const sql=test.replace("\\set ON_ERROR_STOP on","").replace("current_database() !~ '^school_okupon_test_'","current_database() <> 'template1'").replace("\\ir ../supabase/migrations/20261229_school_okupon_ranking.sql",()=>migration);
    if(sql.includes("\\ir")||!sql.includes("create table public.school_okupon_members"))throw Error("SQL fixture not assembled");
    const results=await db.exec(sql);
    const passed=results.some(r=>r.rows?.some(x=>x.outcome==="SQL_FIXTURE_PASS"));
    if(!passed)throw Error("SQL_FIXTURE_PASS not returned");
    console.log("SQL_FIXTURE_PASS: actual migration / roles / RLS / anonymous+teacher / account binding / ties / scopes / enrollment");
  }finally{await db.close();}
})().catch(e=>{console.error(e.message,e.code,e.position,e.where);process.exitCode=1});
