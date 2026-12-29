const RIKA_REMINDER_TABLE="rika_study_reminders";
const RIKA_REMINDER_PETS=new Set(["dragon","deforme","real","cat","dog","shisa","robot"]);
const RIKA_REMINDER_URL=SB_URL+"/functions/v1/rika-reminders";
function reminderKey(s){
 const str=s.replace(/-/g,"+").replace(/_/g,"/");
 const raw=atob(str+"=".repeat((4-str.length%4)%4));
 return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
function ScienceBuddyReminder({starter}){
 const [status,setStatus]=React.useState("準備中…"),[info,setInfo]=React.useState(null),[enabled,setEnabled]=React.useState(false),[busy,setBusy]=React.useState(false),[prepared,setPrepared]=React.useState(false),[subscribed,setSubscribed]=React.useState(false);
 const [revision,refresh]=React.useState(0);
 const mounted=React.useRef(true),lock=React.useRef(false);
 React.useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 const update=(f,v)=>{if(mounted.current)f(v)};
 React.useEffect(()=>{
  let live=true;
  async function init(){
   setPrepared(false);
   if(SCIENCE_IS_PREVIEW||!window.isSecureContext||!navigator.serviceWorker||!("PushManager"in window)||!("Notification"in window)){setStatus("この端末では通知に対応していません。iPhone/iPadではホーム画面に追加して開いてください。");return;}
   if(!sb){setStatus("学習サーバーへの接続が必要です。");return;}
   try{
    const {data:{session},error}=await sb.auth.getSession();
    if(error||!session?.user){if(live)setStatus("サーバー接続中です。少し待ってから再読み込みしてください。");return;}
    const uid=session.user.id;
    const row=await sb.from(RIKA_REMINDER_TABLE).select("enabled,endpoint").eq("user_id",uid).maybeSingle();
    if(row.error)throw row.error;
    const response=await fetch(RIKA_REMINDER_URL+"?action=public_key",{cache:"no-store"});
    if(!response.ok)throw Error("通知サーバー未接続");
    const {publicKey}=await response.json();if(typeof publicKey!=="string"||!publicKey)throw Error("公開鍵なし");
    const key=reminderKey(publicKey);if(key.length!==65||key[0]!==4)throw Error("公開鍵が不正");
    const reg=await navigator.serviceWorker.register("./rika-reminder-sw.js",{scope:"./"});
    const active=await navigator.serviceWorker.ready;
    if(active.scope!==reg.scope)throw Error("通知の準備ができません");
    const local=await reg.pushManager.getSubscription();
    const match=row.data?.enabled&&local?.endpoint===row.data.endpoint&&Notification.permission==="granted";
    if(!live)return;
    setInfo({uid,reg,key,row:row.data,local});
    setEnabled(Boolean(match));setSubscribed(Boolean(local));setPrepared(true);
    setStatus(match?"毎日18:00・22:00の学習通知と、先生からのお知らせを受け取ります。":row.data?.enabled?"端末の通知設定が変わりました。再設定するか、通知を停止してください。":"通知はオフです。通知開始ボタンから受け取れます。");
   }catch(e){if(live)setStatus("通知の設定を読み込めません。通信環境を確認して再読み込みしてください。");}
  }
  void init();return()=>{live=false;};
 },[revision]);
 async function enable(){
  if(lock.current||!info||!prepared)return;
  lock.current=true;setBusy(true);let created=null;
  try{
   if(Notification.permission==="denied")throw Error("端末の通知設定で許可してください。");
   // A direct tap is required; register and retrieve key beforehand.
   let sub=await info.reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:info.key});
   if(!info.local)created=sub;
   const obj=sub.toJSON();if(!obj.endpoint||!obj.keys?.p256dh||!obj.keys?.auth)throw Error("通知情報を取得できませんでした。");
   const {error}=await sb.from(RIKA_REMINDER_TABLE).upsert({user_id:info.uid,endpoint:obj.endpoint,p256dh:obj.keys.p256dh,auth:obj.keys.auth,pet:RIKA_REMINDER_PETS.has(starter)?starter:"deforme",enabled:true},{onConflict:"user_id"});
   if(error)throw Error("サーバーへの通知設定保存に失敗しました。");
   update(setInfo,{...info,local:sub,row:{enabled:true,endpoint:sub.endpoint}});update(setEnabled,true);update(setSubscribed,true);update(setStatus,"毎日18:00・22:00の学習通知と、先生からのお知らせを受け取ります。");
  }catch(e){
   if(created)try{await created.unsubscribe()}catch{}
   update(setStatus,Notification.permission==="denied"?"端末の通知設定で許可してください。":"通知を開始できません。ネット接続と通知許可を確認してください。");
  }finally{lock.current=false;update(setBusy,false);}
 }
 async function disable(){
  if(lock.current||!info)return;lock.current=true;setBusy(true);
  let ok=false,unsub=false;
  try{const {error}=await sb.from(RIKA_REMINDER_TABLE).update({enabled:false}).eq("user_id",info.uid);ok=!error;}catch{}
  try{const local=await info.reg.pushManager.getSubscription();unsub=!local||await local.unsubscribe();}catch{}
  update(setInfo,{...info,local:unsub?null:info.local,row:{...info.row,enabled:!ok}});update(setEnabled,!(ok||unsub));update(setSubscribed,!unsub);
  update(setStatus,ok&&unsub?"通知を停止しました。":unsub?"この端末の通知を解除しました。サーバー停止の保存は未確認です。":ok?"サーバーの通知は停止しました。":"停止に失敗しました。通信または端末の通知設定をご確認ください。");
  lock.current=false;update(setBusy,false);
 }
 return <section className="buddy-confirm" aria-label="学習・先生からのお知らせ">
  <h2>学習・先生からのお知らせ</h2><p>相棒の学習通知（毎日2回）と、先生からのお知らせを受け取ります。</p><div className="flex gap-3 my-2"><div className="flex-1 rounded-xl border p-3 text-center"><b className="text-xl">18:00</b><p className="text-xs">夕方の勉強</p></div><div className="flex-1 rounded-xl border p-3 text-center"><b className="text-xl">22:00</b><p className="text-xs">寝る前の確認</p></div></div><p className="text-xs">学習通知の時刻は日本時間で固定です。先生からの連絡は必要な時に届きます。</p>
  <button type="button" disabled={!prepared||busy||enabled} onClick={enable}>{busy?"設定中…":enabled?"通知中":"通知を開始する"}</button>
  <button type="button" disabled={!prepared||busy||(!enabled&&!subscribed&&!info?.row?.enabled)} onClick={disable}>通知を停止する</button>
  {!prepared&&<button type="button" onClick={()=>refresh(v=>v+1)}>接続を確認する</button>}
  <p role="status">{status}</p>
  <p className="text-xs">通知を許可した端末だけに届きます。表示時刻の前後に届く場合があります。端末の設定でいつでも停止できます。生徒名・点数・学習記録は通知に使用しません。</p>
 </section>
}
