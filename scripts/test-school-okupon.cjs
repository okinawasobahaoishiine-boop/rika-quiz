// Browser fixture only. No production URL, credentials, or services used.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,".."),origin="https://school.invalid";
const ids={a:"11111111-1111-4111-8111-111111111111",b:"22222222-2222-4222-8222-222222222222",t:"33333333-3333-4333-8333-333333333333",u:"44444444-4444-4444-8444-444444444444"};
function fixtureSource(initialRole){return "("+(function(initialRole,ids){
 const read=()=>JSON.parse(sessionStorage.getItem("fixtureDB")||"null");
 const write=x=>sessionStorage.setItem("fixtureDB",JSON.stringify(x));
 if(!read())write({[ids.a]:{nickname:"そら",grade:"中3",enrolled:true,best:0,mode:"anonymous",alias:null,prompt_seen:false},[ids.b]:{nickname:"ひみつの登録ニック",grade:"中2",enrolled:true,best:80,mode:"anonymous",alias:null,prompt_seen:true},[ids.u]:{nickname:"新規",grade:"中1",enrolled:false,best:0,mode:"anonymous",alias:null,prompt_seen:false},teacherBest:200,calls:[]});
 let current=sessionStorage.getItem("fixtureRole")||initialRole;
 let change=()=>{};
 const id=()=>ids[current]||null;
 const key="schoolOkupon:v1:"+ids.a+":game";
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({points:9,unlocked:["life","city"],active:"life",mainLifeV5:true,stages:{life:{board:[1,1,0,0,...Array(12).fill(0)],score:0,best:0,collection:[1]},city:{board:[1,1,0,0,...Array(12).fill(0)],score:0,best:0,collection:[1]}}}));
 // Old public-game-like key is deliberately seeded; candidate must not read or touch it.
 if(!localStorage.getItem("personal-city-life-2048-v1"))localStorage.setItem("personal-city-life-2048-v1","DO_NOT_TOUCH");
 const deny=()=>({error:{code:"42501"}}),success=data=>({data,error:null});
 window.__fixture={snapshot:read,switchUser(role){current=role;sessionStorage.setItem("fixtureRole",role);change("SIGNED_IN",id()?{user:{id:id()}}:null);}};
 window.fixtureClient={auth:{getSession:async()=>success({session:id()?{user:{id:id()}}:null}),getUser:async()=>success({user:id()?{id:id()}:null}),onAuthStateChange:cb=>{change=cb;return {data:{subscription:{unsubscribe(){}}}}}},rpc:async(name,args)=>{
  let db=read(),uid=id(),profile=db[uid],teacher=current==="t";
  db.calls.push({name,args});write(db);
  if(!uid||args.p_expected_user!==uid)return deny();
  if(name==="school_okupon_status")return success(teacher?{role:"teacher",best:db.teacherBest,mode:"teacher",prompt_seen:true}:profile?.enrolled?{role:"student",grade:profile.grade,registered_alias:profile.nickname,mode:profile.mode,alias:profile.alias,best:profile.best,prompt_seen:profile.prompt_seen}:{role:"unavailable"});
  if(!teacher&&!profile?.enrolled)return deny();
  if(name==="school_okupon_submit_score"){
    if(!Number.isSafeInteger(args.p_score)||args.p_score<4||args.p_score>1e9||args.p_score%4)return {error:{code:"22023"}};
    if(teacher)db.teacherBest=Math.max(db.teacherBest,args.p_score);else profile.best=Math.max(profile.best,args.p_score);
    write(db);return success({best:teacher?db.teacherBest:profile.best});
  }
  if(name==="school_okupon_set_display"){
    if(teacher)return deny();
    profile.mode=args.p_mode;profile.alias=profile.mode==="registered"?profile.nickname:profile.mode==="custom"?args.p_alias:null;profile.prompt_seen=true;write(db);return success({mode:profile.mode,alias:profile.alias,prompt_seen:true});
  }
  const all=Object.entries(db).filter(([k,v])=>k.startsWith("111")||k.startsWith("222")||k.startsWith("444"));
  if(name==="school_okupon_rank"){
    if(!teacher&&!["own","all"].includes(args.p_scope))return deny();
    const target=args.p_scope==="own"?profile.grade:args.p_scope==="all"?null:args.p_scope;
    const sorted=all.filter(([k,p])=>p.enrolled&&p.best>0&&(!target||target===p.grade)).concat([[ids.t,{best:db.teacherBest,mode:"teacher",alias:"オクポン（先生）"}]]).sort((a,b)=>b[1].best-a[1].best);
    const top=sorted.map(([k,p],i)=>({rank:sorted.findIndex(x=>x[1].best===p.best)+1,name:p.mode==="anonymous"?"匿名":p.alias,score:p.best,you:k===uid}));
    const own=top.find(p=>p.you)||null;
    return success({players:top.length,top,own:own?{rank:own.rank,score:own.score}:null,teacher_best:db.teacherBest});
  }
  if(name==="school_okupon_teacher_list"&&teacher){
    const list=all.filter(([k,p])=>args.p_grade==="all"||args.p_grade===p.grade).concat([[ids.t,{nickname:"オクポン（先生）",grade:"先生",enrolled:true,best:db.teacherBest,mode:"teacher",alias:"オクポン（先生）"}]]).sort((a,b)=>b[1].best-a[1].best);
    return success({teacher_best:db.teacherBest,people:list.map(([k,p],i)=>({student_id:k,nickname:p.nickname,grade:p.grade,enrolled:p.enrolled,score:p.best||null,rank:p.best?i+1:null,mode:p.mode,alias:p.alias}))});
  }
  if(name==="school_okupon_teacher_add"&&teacher&&db[args.p_student_id]){db[args.p_student_id].enrolled=true;write(db);return success({enrolled:true});}
  return deny();
 }};
}).toString()+")("+JSON.stringify(initialRole)+","+JSON.stringify(ids)+");\nconst sb=window.fixtureClient;";}
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium",args:["--no-sandbox"]});
let checks=0;
const verify=(b,m)=>{assert.ok(b,m);checks++};
const files={"school-okupon.html":"text/html; charset=utf-8","teacher-okupon.html":"text/html; charset=utf-8","school-okupon-rank.js":"text/javascript; charset=utf-8"};
async function setup(role,width=390){
 const context=await browser.newContext({viewport:{width,height:740},reducedMotion:"reduce"});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",async route=>{
  const u=new URL(route.request().url()),fn=u.pathname.split("/").pop();
  if(u.origin===origin&&files[fn])return route.fulfill({status:200,contentType:files[fn],body:fs.readFileSync(path.join(root,fn),"utf8")});
  if(u.origin===origin&&fn==="app-config.js")return route.fulfill({contentType:"text/javascript",body:fixtureSource(role)});
  if(u.hostname==="cdn.jsdelivr.net")return route.fulfill({contentType:"text/javascript",body:"/* local mock; no external requests */"});
  if(route.request().resourceType()==="image")return route.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>'});
  return route.abort();
 });
 return {page,context,errors};
}
const snap=page=>page.evaluate(()=>window.__fixture.snapshot());
try{
 let f=await setup("a"),p=f.page;
 await p.goto(origin+"/rika-quiz/school-okupon.html");await p.locator("#board .cell").first().waitFor({state:"visible"});
 verify(await p.locator("#board .cell").count()===16,"original board");
 verify(!(await p.locator("#schoolRankNotice").isVisible()),"first message before score hidden");
 verify(await p.evaluate(()=>localStorage.getItem("personal-city-life-2048-v1"))==="DO_NOT_TOUCH","guest state unchanged");
 await p.keyboard.press("ArrowLeft");await p.locator("#schoolRankNotice").waitFor({state:"visible"});
 verify((await snap(p))[ids.a].best===4,"actual merge auto-score");
 verify((await snap(p))[ids.a].mode==="anonymous","auto anonymous");
 await p.locator("#rankNoticeAnon").click();await p.locator("#schoolRankNotice").waitFor({state:"hidden"});
 verify((await snap(p))[ids.a].prompt_seen===true,"first prompt accepted");
 await p.locator("#openRank").click();await p.locator("#rankRows tr").first().waitFor({state:"visible"});
 verify((await p.locator("#rankOwn").textContent()).includes("3位"),"own rank");
 verify(!(await p.locator("#rankRows").textContent()).includes("ひみつの登録ニック"),"no other profile nickname");
 verify((await p.locator("#rankRows tr").first().textContent()).includes("オクポン（先生）"),"teacher same ranking");
 await p.locator("#schoolRankScope").selectOption("own");
 await p.waitForFunction(()=>document.querySelector("#rankMessage").textContent.includes("2人"));
 verify((await p.locator("#rankOwn").textContent()).includes("2位"),"own grade ranking");
 await p.locator("#rankEdit").click();await p.locator("#rankRegistered").click();
 await p.waitForFunction(()=>window.__fixture.snapshot()["11111111-1111-4111-8111-111111111111"].mode==="registered");
 await p.waitForFunction(()=>document.querySelector("#rankChoiceStatus").textContent.includes("そら"));
 verify((await p.locator("#rankChoiceStatus").textContent()).includes("そら"),"registered alias");
 await p.locator("#rankEdit").click();await p.locator("#rankNamed").click();await p.locator("#rankNickname").fill("新しいニック");await p.locator("#rankNicknameForm button").click();
 await p.waitForFunction(()=>document.querySelector("#rankChoiceStatus").textContent.includes("新しいニック"));
 verify((await snap(p))[ids.a].alias==="新しいニック","custom alias");
 await p.locator("#rankEdit").click();await p.locator("#rankAnonymous").click();await p.waitForFunction(()=>document.querySelector("#rankChoiceStatus").textContent==="匿名表示中");
 verify((await snap(p))[ids.a].alias===null,"return anonymous");
 await p.locator("#rankClose").click();
 await p.reload();await p.locator("#board .cell").first().waitFor({state:"visible"});verify(!(await p.locator("#schoolRankNotice").isVisible()),"prompt not repeated");
 await p.evaluate(()=>window.__fixture.switchUser("b"));await p.locator("#schoolGate").waitFor({state:"visible"});verify(!(await p.locator("main.app").isVisible()),"session changed hides old board");
 await p.reload();await p.locator("#board .cell").first().waitFor({state:"visible"});verify((await p.locator("#best").textContent())==="0","other UID local score separated");
 verify((await snap(p))[ids.a].best===4,"old user score unchanged");
 await p.goto(origin+"/rika-quiz/teacher-okupon.html");
 await p.waitForFunction(()=>document.querySelector("#status").textContent.includes("先生としてログイン"));
 verify(!(await p.locator("#panel").isVisible())&&(await p.locator("#people tr").count())===0,"student cannot see teacher page");
 verify(!f.errors.length,"student runtime errors: "+f.errors.join(","));
 await f.context.close();

 f=await setup("none",320);p=f.page;await p.goto(origin+"/rika-quiz/school-okupon.html");
 await p.waitForFunction(()=>document.querySelector("#schoolGateMessage").textContent.includes("理科アプリに登録"));
 verify(!(await p.locator("main.app").isVisible()),"no auth gate");
 verify((await snap(p)).calls.length===0,"unauth no RPC");
 await f.context.close();
 f=await setup("u");p=f.page;await p.goto(origin+"/rika-quiz/school-okupon.html");await p.waitForFunction(()=>document.querySelector("#schoolGateMessage").textContent.includes("学校名簿"));
 verify(!(await p.locator("main.app").isVisible()),"unapproved gate");
 verify((await snap(p)).calls.length===1,"unapproved only status RPC");
 await f.context.close();

 f=await setup("t");p=f.page;await p.goto(origin+"/rika-quiz/teacher-okupon.html");await p.locator("#people tr").first().waitFor({state:"visible"});
 verify((await p.locator("#people").textContent()).includes("ひみつの登録ニック"),"teacher registration nickname");
 verify((await p.locator("#people tr").first().textContent()).includes("オクポン（先生）"),"teacher same roster");
 await p.locator("#grade").selectOption("中3");await p.waitForFunction(()=>document.querySelector("#counts").textContent.includes("生徒 1人"));
 verify(!(await p.locator("#people").textContent()).includes("ひみつの登録ニック"),"teacher grade filter");
 await p.locator("#grade").selectOption("中1");await p.getByRole("button",{name:"塾生順位に追加"}).waitFor({state:"visible"});
 p.once("dialog",d=>d.accept());await p.getByRole("button",{name:"塾生順位に追加"}).click();await p.waitForFunction(()=>window.__fixture.snapshot()["44444444-4444-4444-8444-444444444444"].enrolled);
 verify((await snap(p))[ids.u].enrolled,"teacher explicit roster addition");
 verify(!f.errors.length,"teacher runtime errors: "+f.errors.join(","));
 await f.context.close();
 console.log("BROWSER_FIXTURE_PASS",checks);
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
