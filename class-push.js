(function(root){
"use strict";
const scope=()=>new URL("./class-notice/",location.href).href;
const consent=(mode,value)=>new Promise((resolve,reject)=>{
 const req=indexedDB.open("rikaClassPushConsentV1",1);
 req.onupgradeneeded=()=>req.result.createObjectStore("consent");
 req.onerror=()=>reject(req.error);
 req.onsuccess=()=>{
  const db=req.result,tx=db.transaction("consent",mode==="read"?"readonly":"readwrite"),store=tx.objectStore("consent");
  const q=mode==="read"?store.get("current"):value?store.put(value,"current"):store.delete("current");
  tx.onabort=()=>{db.close();reject(tx.error)};tx.onerror=()=>{db.close();reject(tx.error)};
  tx.oncomplete=()=>{const data=q.result;db.close();resolve(mode==="read"?data||null:true)};
 };
});
const supported=()=>window.isSecureContext&&window.indexedDB&&navigator.serviceWorker&&"PushManager"in window&&"Notification"in window&&!/\/preview(?:\/|$)/.test(location.pathname);
const ownReg=async()=>{const reg=await navigator.serviceWorker.getRegistration(scope());return reg?.scope===scope()?reg:null;};
const clearLocal=async()=>{await consent("write",null);const reg=await ownReg(),sub=await reg?.pushManager.getSubscription();if(sub)await sub.unsubscribe();};
let guarded=false;
async function reconcile(uid){
 if(!supported())return;
 try{const c=await consent("read");if(c&&c.uid!==uid)await clearLocal();}catch{/* fail closed: SW refuses if binding unavailable */}
}
// Call once as early as app config has initialized. Never requests permission.
function guard(db){
 if(guarded||!supported()||!db)return;
 guarded=true;
 void db.auth.getSession().then(({data,error})=>{if(!error)void reconcile(data?.session?.user?.id||null);});
 db.auth.onAuthStateChange((_event,session)=>{window.setTimeout(()=>void reconcile(session?.user?.id||null),0)});
}
const toKey=s=>{const b=s.replace(/-/g,"+").replace(/_/g,"/"),raw=atob(b+"=".repeat((4-b.length%4)%4));return Uint8Array.from(raw,c=>c.charCodeAt(0));};
const waitActive=async reg=>{
 if(reg.active)return;
 const sw=reg.installing||reg.waiting;if(!sw)throw Error("no worker");
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error("worker timeout")),15000);const changed=()=>{if(sw.state==="activated"){clearTimeout(timer);sw.removeEventListener("statechange",changed);resolve();}else if(sw.state==="redundant"){clearTimeout(timer);sw.removeEventListener("statechange",changed);reject(Error("worker redundant"));}};sw.addEventListener("statechange",changed);changed();});
};
function mount(host,{db,userId,keyUrl}){
 let active=true,info=null,busy=false;
 const h=document.createElement("h3"),copy=document.createElement("p"),status=document.createElement("p"),on=document.createElement("button"),off=document.createElement("button");
 h.textContent="先生からのお知らせのスマホ通知";copy.textContent="先生の連絡だけをスマホに通知する設定です。毎日の学習通知とは別です。許可しなくてもアプリ内の連絡は読めます。";
 status.setAttribute("role","status");on.type=off.type="button";on.className=off.className="ga-btn";on.textContent="先生の通知を許可する";off.textContent="先生の通知を停止する";host.append(h,copy,on,off,status);
 const say=x=>{if(active)status.textContent=x;}; const buttons=(enabled,prepared)=>{if(active){on.disabled=busy||enabled||!prepared;off.disabled=busy||(!enabled&&!info?.local);}};
 async function ensureUser(){const r=await db.auth.getSession();if(r.error||r.data?.session?.user?.id!==userId)throw Error("account changed");}
 async function init(){
  buttons(false,false);if(!supported()||!db||!userId){say("この端末ではスマホ通知を設定できません。アプリ内で確認できます。");return;}
  try{
   await ensureUser();await reconcile(userId);
   // Register only the distinct child scope. Do not prompt or subscribe here.
   const reg=await navigator.serviceWorker.register("./class-notice/sw.js",{scope:"./class-notice/"});
   if(reg.scope!==scope())throw Error("wrong scope");await waitActive(reg);
   const response=await fetch(keyUrl,{cache:"no-store"});if(!response.ok)throw Error("key");
   const {publicKey}=await response.json(),key=toKey(publicKey);if(key.length!==65||key[0]!==4)throw Error("invalid key");
   const local=await reg.pushManager.getSubscription(),binding=await consent("read");
   let enabled=false;
   if(local&&binding?.uid===userId){const r=await db.rpc("rika_class_push_status",{p_endpoint:local.endpoint,p_token:binding.token});enabled=!r.error&&r.data===true&&Notification.permission==="granted";}
   info={reg,key,local};say(Notification.permission==="denied"?"端末の通知許可がオフです。設定を変えない限りアプリ内表示だけです。":enabled?"先生からの通知を許可済みです。":"先生からのスマホ通知はオフです。");
   buttons(enabled,Notification.permission!=="denied");
  }catch{say("スマホ通知の準備ができません。アプリ内の連絡は引き続き読めます。");buttons(false,false);}
 }
 on.onclick=async()=>{
  if(busy||!info||!active)return;busy=true;buttons(false,false);let created=null;
  try{
   if(Notification.permission==="denied")throw Error("permission denied");
   // This direct button tap is the only path which invokes the subscription prompt.
   const sub=await info.reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:info.key});if(!info.local)created=sub;
   await ensureUser();const o=sub.toJSON();if(!o.endpoint||!o.keys?.p256dh||!o.keys?.auth)throw Error("invalid subscription");
   const token=crypto.randomUUID();await consent("write",{uid:userId,token});
   const r=await db.rpc("rika_class_push_enable",{p_endpoint:o.endpoint,p_p256dh:o.keys.p256dh,p_auth:o.keys.auth,p_token:token});
   if(r.error||r.data!==true)throw Error("not saved");
   info.local=sub;say("先生のスマホ通知を許可しました。毎日の学習通知設定は変わりません。");
  }catch{
   await consent("write",null).catch(()=>{});if(created)await created.unsubscribe().catch(()=>{});
   say("先生の通知を設定できませんでした。アプリ内で確認できます。");
  }finally{busy=false;if(active)void init();}
 };
 off.onclick=async()=>{
  if(busy||!info||!active)return;busy=true;buttons(false,false);let server=false;
  try{const local=await info.reg.pushManager.getSubscription();await consent("write",null);if(local){try{await ensureUser();const r=await db.rpc("rika_class_push_disable",{p_endpoint:local.endpoint});server=!r.error&&r.data===true;}catch{}await local.unsubscribe();}say(server?"先生の通知を停止しました。毎日の学習通知設定は変わりません。":"この端末での先生通知は停止しました。サーバー保存は未確認です。");}
  catch{say("停止結果を確認できません。端末の通知設定を確認してください。");}
  finally{busy=false;if(active)void init();}
 };
 guard(db);void init();return()=>{active=false;host.replaceChildren();};
}
function teacherControls(host,{db,userId,noticeId,popupUntil,revoked=false}){
 let active=true,busy=false,info=null;
 const status=document.createElement("p"),request=document.createElement("button"),stop=document.createElement("button");
 status.className="ga-status";status.setAttribute("role","status");
 request.className=stop.className="ga-btn";request.type=stop.type="button";request.textContent="スマホ通知も予約";stop.textContent="スマホ通知を停止";
 host.append(status,request,stop);
 async function rpc(name,args){
  if(!active)throw Error("closed");
  const v=await db.auth.getSession();if(!active||v.error||v.data?.session?.user?.id!==userId)throw Error("account changed");
  const r=await db.rpc(name,args);if(!active||r.error)throw Error(r.error?.message||"RPC unavailable");return r.data;
 }
 function render(){
  if(!active)return;const available=!revoked&&Date.parse(popupUntil)>Date.now();
  request.hidden=!available||!!info?.requested;stop.hidden=!info?.requested;
  request.disabled=busy||!info;stop.disabled=busy||!info;
  status.textContent=info?("スマホ通知："+(info.requested?"予約済":"未予約")+"／許可中 "+info.consented_count+"人・送信受付 "+info.sent_count+"人・失敗 "+info.failed_count+"人"):"スマホ通知はまだ利用できません。";
 }
 async function refresh(){
  try{const data=await rpc("rika_teacher_class_push_info",{p_notice:noticeId});info=Array.isArray(data)&&data.length===1?data[0]:null;}
  catch{info=null;}render();
 }
 request.onclick=async()=>{
  if(!active||busy||!info||revoked||Date.parse(popupUntil)<=Date.now())return;
  if(!window.confirm("このお知らせのスマホ通知を予約しますか？ 現在許可中 "+info.consented_count+"人。配信時にも本人が許可している端末のみ通知されます。アプリ内のお知らせは変わりません。"))return;
  busy=true;render();try{const n=info.consented_count,r=await rpc("rika_teacher_class_push_request",{p_notice:noticeId,p_expected_count:n});if(r!==true)throw Error("not saved");await refresh();}
  catch{await refresh();if(active)status.textContent="スマホ通知の予約結果を確認できません。許可人数と履歴を確認してください。";}
  finally{busy=false;if(active){request.disabled=!info;stop.disabled=!info;}}
 };
 stop.onclick=async()=>{
  if(!active||busy||!info?.requested||!window.confirm("今後のスマホ通知を停止しますか？ アプリ内のお知らせは残ります。送信済みの通知は取り消せません。"))return;
  busy=true;render();try{const r=await rpc("rika_teacher_class_push_cancel",{p_notice:noticeId});if(r!==true)throw Error("not saved");await refresh();}
  catch{await refresh();if(active)status.textContent="停止結果を確認できません。履歴を更新してください。";}
  finally{busy=false;if(active){request.disabled=!info;stop.disabled=!info;}}
 };
 render();void refresh();return()=>{active=false;host.replaceChildren();};
}
root.RikaClassPush={guard,mount,teacherControls};
if(typeof sb!=="undefined"&&sb)guard(sb);
})(window);
