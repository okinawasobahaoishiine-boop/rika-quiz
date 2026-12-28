from pathlib import Path
import os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parent.parent
orig=root
school=root
deps=Path(os.environ.get("ENTRY_NODE_MODULES",str(root/"node_modules")))
origin="https://school.invalid"
fixture=r"""
(function(){
const role=sessionStorage.getItem("entryRole")||new URL(location.href).searchParams.get("fixture")||"student";
sessionStorage.setItem("entryRole",role);
const user={id:role==="teacher"?"33333333-3333-4333-8333-333333333333":"11111111-1111-4111-8111-111111111111",email:role==="teacher"?"fictional@example.invalid":undefined};
let session=role==="teacher"&&!sessionStorage.getItem("entryLogged")?null:{user};
const result=data=>({data,error:null});
const query={select(){return this},eq(){return this},order(){return this},range(){return this},upsert(){return this},insert(){return this},update(){return this},delete(){return this},limit(){return this},single(){return this},maybeSingle(){return this},then(resolve){resolve(result([]))}};
const db={auth:{async getSession(){return result({session})},async getUser(){return result({user:session?.user||null})},async signInAnonymously(){session={user};return result({session})},async signInWithPassword(){sessionStorage.setItem("entryLogged","1");session={user};return result({session})},async signOut(){session=null;return result(null)},onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return Object.create(query)},async rpc(name,args={}){
 if(name==="is_science_teacher")return result(role==="teacher");
 if(name==="school_okupon_status")return result(role==="teacher"?{role:"teacher",best:0,mode:"teacher",prompt_seen:true}:{role:"student",grade:"中3",best:0,mode:"anonymous",registered_alias:"架空生徒",prompt_seen:false});
 if(name==="school_okupon_rank")return result({top:[],players:0,own:null,teacher_best:null});
 if(name==="school_okupon_teacher_list")return result({people:[],teacher_best:null});
 if(name==="school_okupon_submit_score")return result({best:args.p_score});
 if(name.startsWith("rika_")||name.startsWith("teacher_"))return result([]);
 return result(true);
}};
window.supabase={createClient(){return db}};
})();
"""
checks=[]
def check(b,label):
 assert b,label
 checks.append(label)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
 def setup(role,width):
  c=browser.new_context(viewport={"width":width,"height":740},service_workers="block",reduced_motion="reduce")
  files={"unpkg.com/react@18/umd/react.production.min.js":deps/"react/umd/react.production.min.js","unpkg.com/react-dom@18/umd/react-dom.production.min.js":deps/"react-dom/umd/react-dom.production.min.js","unpkg.com/@babel/standalone@7.24.7/babel.min.js":deps/"@babel/standalone/babel.min.js"}
  def route(rt):
   u=rt.request.url
   if u.startswith(origin+"/"):
    p=urlparse(u).path.lstrip("/") or "index.html"
    for base in (root,school,orig):
     file=base/p
     if file.is_file():
      kind="application/javascript" if file.suffix in [".js",".jsx"] else None
      rt.fulfill(path=str(file),content_type=kind)
      return
    return rt.abort()
   if "supabase-js@2" in u:return rt.fulfill(body=fixture,content_type="application/javascript")
   for token,file in files.items():
    if token in u:return rt.fulfill(path=str(file),content_type="application/javascript")
   if "cdn.tailwindcss.com" in u:return rt.fulfill(body="",content_type="application/javascript")
   if rt.request.resource_type=="image":return rt.fulfill(body='<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>',content_type="image/svg+xml")
   return rt.abort()
  c.route("**/*",route)
  if role!="teacher":c.add_init_script("localStorage.setItem('scienceQuizUserName','架空生徒');localStorage.setItem('scienceQuizUserGrade','中3');localStorage.setItem('scienceQuizProfileSaved','1');")
  p=c.new_page();p.on("pageerror",lambda e:print("PAGE ERROR",str(e)[:250]))
  return c,p
 c,p=setup("student",320);p.goto(origin+"/?fixture=student",wait_until="domcontentloaded");p.get_by_role("heading",name="理科ホーム").wait_for(timeout=30000)
 link=p.get_by_role("link",name="オクポンツクール",exact=True);check(link.get_attribute("href")=="./school-okupon.html","real science home has same-origin game link")
 link.click();p.locator("#board .cell").first.wait_for(timeout=15000);check(p.locator("#board .cell").count()==16,"real science home click -> school board")
 check(p.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"320px school page no horizontal overflow")
 check(p.get_by_role("link",name="理科アプリ",exact=True).get_attribute("href").endswith("/rika-quiz/"),"science return preserved")
 p.locator("#enterPlay").click();p.wait_for_function("document.body.classList.contains('play-fixed')")
 check(p.evaluate("(()=>{const r=document.querySelector('#board').getBoundingClientRect();return r.top>=0&&r.left>=0&&r.bottom<=innerHeight+2&&r.right<=innerWidth+2})()"),"fixed mobile board in viewport")
 p.locator("#openRank").click();p.locator("#rankDialog").wait_for();check(p.get_by_role("heading",name="塾生ランキング").is_visible(),"rank opens in fixed play")
 check(p.get_by_role("link",name="公開ランキング（別集計）").get_attribute("href").endswith("/#ranking"),"guest ranking separate link")
 c.close()
 c,p=setup("teacher",390);p.goto(origin+"/teacher.html?fixture=teacher");p.locator("#email").fill("fictional@example.invalid");p.locator("#password").fill("fictional");p.get_by_role("button",name="先生用ページに入る").click()
 section=p.locator("section[aria-label='オクポンツクール順位']");section.wait_for(timeout=15000);check(section.get_by_role("link",name="開く").get_attribute("href")=="teacher-okupon.html","actual teacher dashboard link")
 section.get_by_role("link",name="開く").click();p.locator("#panel").wait_for(timeout=15000);check(p.get_by_role("heading",name="オクポンツクール・塾生順位（先生専用）").is_visible(),"teacher dashboard click -> school rank")
 c.close();browser.close()
print("ENTRY_FIXTURE_PASS",len(checks))
for x in checks:print(x)
