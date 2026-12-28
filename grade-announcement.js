/* Grade notices: all audience decisions and delivery receipts are server-side.
 * This module never reads/writes the application's learning/history storage. */
(function(root){
"use strict";
const validId=x=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const grades=["中1","中2","中3"];
const stamp=x=>Number.isFinite(Date.parse(x))?new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(x)):"—";
const jstValue=x=>new Date(x+9*3600000).toISOString().slice(0,16);
const parseJst=x=>{if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(x))return null;const d=new Date(x+":00+09:00");return Number.isFinite(+d)&&jstValue(+d)===x?d.toISOString():null;};
const el=(tag,text,attrs={})=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;for(const [k,v] of Object.entries(attrs)){if(k==="class")e.className=v;else e.setAttribute(k,v);}return e;};
const button=(text,action,attrs={})=>{const b=el("button",text,{type:"button",class:"ga-btn",...attrs});b.addEventListener("click",action);return b;};
function student(host,{db,userId,preview=false,allowPopup=true,onStudy=()=>{},onWritten=()=>{}}={}){
 let active=true,busy=false,rows=[],expanded=null,dialog=el("dialog",null,{class:"ga-popup","aria-label":"先生からのお知らせ"}),maxRows=6;
 host.replaceChildren();host.classList.add("ga-panel");
 const heading=el("h2","先生からのお知らせ"),msg=el("p",preview?"テスト版：本番のお知らせは取得しません。":"お知らせを確認中…",{class:"ga-status",role:"status"}),list=el("div",null,{class:"ga-list"}),content=el("div",null,{class:"ga-popup-body"});
 dialog.append(content);host.append(heading,msg,list,dialog);
 let pushCleanup=null;
 // Optional settings, entirely independent of the daily study reminder switch.
 // Expanding this panel prepares a child-scope registration; only the explicit
 // consent button requests permission/subscribes.
 if(!preview&&db&&userId&&window.RikaClassPush&&typeof SB_URL!=="undefined"){
  const options=el("details",null,{class:"ga-notice"}),settings=el("div");
  options.append(el("summary","スマホ通知（任意）"),settings);host.append(options);
  options.addEventListener("toggle",()=>{if(active&&options.open&&!pushCleanup)pushCleanup=window.RikaClassPush.mount(settings,{db,userId,keyUrl:SB_URL+"/functions/v1/rika-reminders?action=public_key"});});
 }
 if(preview)return()=>{active=false;host.replaceChildren();};
 async function call(name,args={}){
  if(!active||!db||!userId)throw Error("not ready");
  const s=await db.auth.getSession();if(!active||s.error||s.data?.session?.user?.id!==userId)throw Error("session changed");
  const res=await db.rpc(name,args);if(!active||res.error)throw Error("rpc failed");return res.data;
 }
 function render(){
  if(!active)return;
  list.replaceChildren();
  msg.textContent=rows.length?((rows.filter(r=>!r.seen_at).length)+"件 未確認"):"現在、お知らせはありません。";
  for(const row of rows.slice(0,maxRows)){
   const item=el("article",null,{class:"ga-notice"});
   const toggle=button(row.title,()=>{if(expanded===row.id){expanded=null;render();}else void openDetail(row.id);},{"aria-expanded":String(expanded===row.id),class:"ga-notice-title"});
   item.append(toggle,el("small",stamp(row.created_at)+(row.seen_at?"":"　未確認")));
   if(expanded===row.id){
    const detail=el("div",row.detail_text,{class:"ga-detail"});
    item.append(detail);
    const actions=el("div",null,{class:"ga-actions"});
    if(["one_answer","both"].includes(row.study_action))actions.append(button("一問一答で復習",onStudy));
    if(["written","both"].includes(row.study_action))actions.append(button("記述問題で復習",onWritten));
    if(actions.childElementCount)item.append(actions);
    if(!row.seen_at&&row.markFailed)item.append(el("small","確認記録を保存できませんでした。再確認してください。"));
   }
   list.append(item);
  }
  if(rows.length>maxRows)list.append(button("もっと見る",()=>{maxRows+=10;render();}));
 }
 async function openDetail(id){
  if(!active||!validId(id))return;
  const row=rows.find(x=>x.id===id);if(!row){await refresh(false);return;}
  const at=rows.findIndex(x=>x.id===id);if(at>=maxRows)maxRows=at+1;
  expanded=id;render();
  if(row.seen_at)return;
  try{const ok=await call("rika_student_announcement_seen",{p_id:id});if(ok!==true)throw Error("not confirmed");const latest=rows.find(x=>x.id===id);if(latest)latest.seen_at=new Date().toISOString();render();}
  catch{if(active){const latest=rows.find(x=>x.id===id);if(latest)latest.markFailed=true;render();}}
 }
 function closePopup(){if(dialog.open)dialog.close();}
 function showPopup(row){
  if(!active||dialog.open||!validId(row.id))return;
  content.replaceChildren(el("h3","先生からのお知らせ"),el("p",row.popup_text,{class:"ga-popup-copy"}));
  const actions=el("div",null,{class:"ga-actions"});
  actions.append(button("詳細を見る",()=>{closePopup();void openDetail(row.id);host.scrollIntoView({block:"center",behavior:"auto"});}),button("あとで見る",closePopup));
  content.append(actions);
  try{dialog.showModal();}catch{/* The notice list remains the recovery path. */}
 }
 async function refresh(claim=allowPopup){
  if(!active||busy||!db||!userId||document.visibilityState==="hidden")return;
  busy=true;
  try{
   const data=await call("rika_student_announcement_list");if(!Array.isArray(data))throw Error("invalid result");
   rows=data.filter(r=>validId(r?.id)&&typeof r.title==="string"&&typeof r.detail_text==="string");
   if(!rows.some(x=>x.id===expanded))expanded=null;render();
   if(claim&&active&&!dialog.open&&document.visibilityState!=="hidden"){
    const claimed=await call("rika_student_announcement_claim");
    if(Array.isArray(claimed)&&claimed.length===1&&typeof claimed[0].popup_text==="string"){
      const item=claimed[0];
      if(!rows.some(x=>x.id===item.id)){
        const next=await call("rika_student_announcement_list");
        if(Array.isArray(next))rows=next.filter(r=>validId(r?.id)&&typeof r.title==="string"&&typeof r.detail_text==="string");
        render();
      }
      if(rows.some(x=>x.id===item.id))showPopup(item);
    }
   }
  }catch{if(active){rows=[];expanded=null;closePopup();list.replaceChildren(button("再読み込み",()=>void refresh()));msg.textContent="お知らせを取得できません。学習はそのまま続けられます。";}}
  finally{busy=false;}
 }
 const retry=()=>void refresh();
 document.addEventListener("visibilitychange",retry);window.addEventListener("online",retry);window.addEventListener("focus",retry);
 if(db&&userId)void refresh();else msg.textContent="登録・接続が完了すると表示されます。";
 const timer=setInterval(retry,20000);
 return()=>{active=false;pushCleanup?.();clearInterval(timer);document.removeEventListener("visibilitychange",retry);window.removeEventListener("online",retry);window.removeEventListener("focus",retry);closePopup();host.replaceChildren();};
}

function teacher(host,{db,userId}={}){
 let active=true,busy=false,reviewed=null,requestId=null;
 let pushControls=[];const clearPushControls=()=>{for(const clean of pushControls)clean();pushControls=[];};
 host.replaceChildren();host.classList.add("ga-panel");
 const h=el("h2","お知らせ配信（学年別）"),status=el("p","配信する内容と対象を入力してください。",{role:"status",class:"ga-status"}),form=el("form"),hist=el("div",null,{class:"ga-list"}),preview=el("div",null,{class:"ga-confirm",hidden:""});
 const grade=el("select",null,{"aria-label":"対象学年"});grades.forEach(x=>grade.append(el("option",x,{value:x})));grade.value="中3";
 const title=el("input",null,{maxlength:"80",required:"","aria-label":"見出し"}),popup=el("textarea",null,{maxlength:"140",rows:"2",required:"","aria-label":"ポップアップ本文"});
 const detail=el("textarea",null,{maxlength:"4000",rows:"8",required:"","aria-label":"詳しい復習案"}),action=el("select",null,{"aria-label":"復習への入口"});
 [["both","一問一答と記述問題"],["one_answer","一問一答"],["written","記述問題"],["none","なし"]].forEach(([v,x])=>action.append(el("option",x,{value:v})));
 const start=el("input",null,{type:"datetime-local",required:"","aria-label":"開始日時 JST"}),end=el("input",null,{type:"datetime-local",required:"","aria-label":"ポップアップ終了日時 JST"});
 start.value=jstValue(Date.now());end.value=jstValue(Date.now()).slice(0,10)+"T23:59";
 const field=(label,input,hint="")=>{const l=el("label",null,{class:"ga-field"});l.append(el("strong",label),input);if(hint)l.append(el("small",hint));return l;};
 form.append(field("対象学年",grade),field("見出し",title),field("短いポップアップ（140文字以内）",popup),field("詳細（改行・箇条書き可）",detail),field("復習ボタン",action),field("開始日時（日本時間）",start),field("ポップアップ終了（日本時間）",end,"終了後はポップアップを表示せず、一覧の詳細は見られます。"));
 const reviewBtn=el("button","対象人数を確認",{class:"ga-btn",type:"submit"});form.append(reviewBtn);
 const sendBtn=button("配信を確定",()=>void send()),cancelBtn=button("修正する",()=>invalidate());
 host.append(h,status,form,preview,el("h3","配信履歴"),button("履歴を更新",()=>void refresh()),hist);
 const controls=[grade,title,popup,detail,action,start,end,reviewBtn,cancelBtn,sendBtn];
 function enable(){controls.forEach(x=>x.disabled=busy);sendBtn.disabled=busy||!reviewed;}
 function invalidate(resetId=true){reviewed=null;if(resetId)requestId=null;preview.replaceChildren();preview.hidden=true;enable();status.textContent="配信内容を確認してから確定してください。";}
 form.addEventListener("input",()=>invalidate());
 async function rpc(name,args={}){
  if(!active||!db||!userId)throw Error("not ready");
  const s=await db.auth.getSession();if(!active||s.error||s.data?.session?.user?.id!==userId)throw Error("session changed");
  const res=await db.rpc(name,args);if(!active||res.error)throw Error(res.error?.message||"rpc failed");return res.data;
 }
 async function review(){
  if(busy||!active)return;
  const a=parseJst(start.value),b=parseJst(end.value);
  if(!a||!b||Date.parse(a)>=Date.parse(b)||Date.parse(b)<=Date.now()||Date.parse(a)<Date.now()-10*60000||Date.parse(a)>Date.now()+7*86400000||Date.parse(b)-Date.parse(a)>86400000){status.textContent="開始と終了の日時を確認してください（7日以内、表示期間24時間以内）。";return;}
  const draft={p_grade:grade.value,p_title:title.value.trim(),p_popup:popup.value.trim(),p_detail:detail.value.trim(),p_action:action.value,p_available_from:a,p_popup_until:b};
  if(!grades.includes(draft.p_grade)||!draft.p_title||!draft.p_popup||!draft.p_detail){status.textContent="空欄を埋めてください。";return;}
  busy=true;enable();
  try{
   const n=await rpc("rika_teacher_announcement_count",{p_grade:draft.p_grade});
   if(!Number.isSafeInteger(n)||n<=0)throw Error("no recipients");
   requestId=requestId||crypto.randomUUID();reviewed={...draft,p_expected_count:n,p_id:requestId};
   preview.replaceChildren(el("h3",draft.p_grade+"・"+n+"人に配信予定"),el("small",stamp(a)+" 〜 "+stamp(b)+"（JST）"),el("b",draft.p_title),el("p",draft.p_popup,{class:"ga-detail"}),el("p",draft.p_detail,{class:"ga-detail"}),sendBtn,cancelBtn);preview.hidden=false;
   status.textContent="対象と文面をご確認ください。まだ送信していません。";
  }catch{status.textContent="対象人数を確認できません（登録者なし、未設定、または通信エラー）。";reviewed=null;preview.hidden=true;}
  finally{busy=false;enable();}
 }
 form.addEventListener("submit",e=>{e.preventDefault();void review();});
 async function send(){
  if(busy||!active||!reviewed)return;
  const draft=reviewed;busy=true;enable();
  try{
   const data=await rpc("rika_teacher_announcement_send",draft);
   const row=Array.isArray(data)&&data.length===1?data[0]:null;
   if(!row||row.announcement_id!==draft.p_id||!Number.isSafeInteger(row.recipient_count))throw Error("send unconfirmed");
   const n=row.recipient_count;invalidate();status.textContent=draft.p_grade+" "+n+"人への配信予約を登録しました。アプリを開いた時に表示されます。";
   await refresh();
  }catch(e){
   if(!active)return;
   if(/recipient_count_changed/.test(e.message)){invalidate();status.textContent="対象人数が変わりました。再度確認してください。";}
   else status.textContent="配信結果を確認できません。内容を変えずに再試行するか、履歴を確認してください。";
  }finally{busy=false;enable();}
 }
 async function refresh(){
  if(!active)return;
  try{
   const data=await rpc("rika_teacher_announcement_list");if(!Array.isArray(data))throw Error("bad result");
   clearPushControls();hist.replaceChildren();
   if(!data.length)hist.append(el("p","配信はまだありません。"));
   for(const r of data){
    if(!validId(r.id))continue;
    const card=el("article",null,{class:"ga-notice"}),details=el("details");
    details.append(el("summary",r.target_grade+"・"+r.title+"　"+stamp(r.available_from)),el("p",r.popup_text,{class:"ga-detail"}),el("p",r.detail_text,{class:"ga-detail"}));
    card.append(details,el("p",(r.revoked_at?"取消済み":Date.parse(r.available_from)>Date.now()?"予約中":"配信済み")+"／対象 "+r.recipient_count+"人・詳細確認 "+r.seen_count+"人・ポップアップ発行 "+r.popup_count+"人",{class:"ga-status"}));
    if(!r.revoked_at)card.append(button("配信を取り消す",async()=>{if(!active||busy||!window.confirm("このお知らせの表示を停止しますか？"))return;try{const ok=await rpc("rika_teacher_announcement_revoke",{p_id:r.id});if(ok!==true)throw Error("revoke");await refresh();}catch{status.textContent="取消結果を確認できません。履歴を更新してください。";}}));
    if(window.RikaClassPush){
      const pushBox=el("div",null,{class:"ga-actions"});card.append(pushBox);
      pushControls.push(window.RikaClassPush.teacherControls(pushBox,{db,userId,noticeId:r.id,popupUntil:r.popup_until,revoked:!!r.revoked_at}));
    }
    hist.append(card);
   }
  }catch{if(active){clearPushControls();hist.replaceChildren(el("p","履歴を取得できません。機能の準備状況を確認してください。"));}}
 }
 void refresh();enable();
 return()=>{active=false;clearPushControls();host.replaceChildren();};
}
root.RikaGradeAnnouncement={student,teacher,parseJst};
})(window);
