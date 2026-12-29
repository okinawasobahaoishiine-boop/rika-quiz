(function(root){
"use strict";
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
  status.textContent=info?("スマホ通知："+(info.requested?"予約済":"未予約")+"／通知ON "+info.consented_count+"人・送信受付 "+info.sent_count+"人・失敗 "+info.failed_count+"人"):"スマホ通知はまだ利用できません。";
 }
 async function refresh(){
  try{const data=await rpc("rika_teacher_class_push_info",{p_notice:noticeId});info=Array.isArray(data)&&data.length===1?data[0]:null;}
  catch{info=null;}render();
 }
 request.onclick=async()=>{
  if(!active||busy||!info||revoked||Date.parse(popupUntil)<=Date.now())return;
  if(!window.confirm("このお知らせのスマホ通知を予約しますか？ 現在通知ON "+info.consented_count+"人。配信時にも学習・先生通知がONの端末のみ通知されます。アプリ内のお知らせは変わりません。"))return;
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
root.RikaClassPush={guard:()=>{},teacherControls};
})(window);
