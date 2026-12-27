function useRikaReviewAlerts({name,grade,profileSaved,screen}){
 const RA=window.RikaReviewAlerts;
 const [state,setState]=React.useState(null),[popup,setPopup]=React.useState([]),[error,setError]=React.useState("");
 const session=React.useRef(null),version=React.useRef(0),live=React.useRef({name,grade,profileSaved,screen});live.current={name,grade,profileSaved,screen};
 async function identity(){
  const n=localStorage.getItem(N)||"",g=localStorage.getItem(G)||"";
  if(!live.current.profileSaved||localStorage.getItem(P)!=="1"||n!==live.current.name||g!==live.current.grade)throw Error("登録済み学習者を確認できません");
  return RA.identityKey({scope:SCIENCE_IS_PREVIEW?"preview":"production",device:persistedId(DID),code:studentCode(),name:n,grade:g});
 }
 async function doAction(type,arg,days){
  const rev=version.current;
  try{
   const key=await identity();if(rev!==version.current)return null;
   if(!session.current||session.current.key!==key){const old=session.current;session.current={key,db:RA.connect(indexedDB,key)};if(old)void old.db.close();if(rev===version.current){setState(null);setPopup([]);}}
   const db=session.current.db;
   const res=type==="reserve"?await db.reserve(arg,days):type==="cancel"?await db.cancel(arg):type==="settle"?await db.settle(arg):type==="claim"?await db.claim():await db.read();
   if(rev!==version.current||key!==await identity()||session.current?.key!==key)return null;
   setState(res.state);setError("");
   if(type==="claim"&&live.current.screen==="home"&&res.items.length)setPopup(res.items);
   else if(type!=="claim")setPopup(old=>old.filter(x=>res.state.pending[x.key]));
   return res;
  }catch(e){if(rev===version.current)setError("復習予約を読み込み・保存できませんでした。通常の学習記録には影響しません。");return null;}
 }
 const clear=()=>{version.current++;const old=session.current;session.current=null;if(old)void old.db.close();setState(null);setPopup([]);setError("");};
 React.useEffect(()=>{clear();if(profileSaved)void doAction("read");const changed=e=>{if(e.key===null||[N,G,P,DID,SCODE].includes(e.key)){clear();if(live.current.profileSaved)void doAction("read");}};window.addEventListener("storage",changed);return()=>{window.removeEventListener("storage",changed);version.current++;const old=session.current;session.current=null;if(old)void old.db.close();};},[name,grade,profileSaved]);
 React.useEffect(()=>{
  if(!profileSaved)return;
  const check=()=>{if(live.current.screen==="home"&&document.visibilityState!=="hidden")void doAction("claim");};
  if(screen==="home"){check();const interval=setInterval(check,60000);window.addEventListener("focus",check);document.addEventListener("visibilitychange",check);return()=>{clearInterval(interval);window.removeEventListener("focus",check);document.removeEventListener("visibilitychange",check);};}
  setPopup([]);
 },[screen,name,grade,profileSaved]);
 return {state,popup,error,close:()=>setPopup([]),settle:snap=>doAction("settle",snap),reserve:(snap,days)=>doAction("reserve",snap,days),cancel:key=>doAction("cancel",key)};
}
function RikaReviewBooking({snapshot,alerts}){
 const existing=snapshot?alerts.state?.pending?.[snapshot.key]:null;
 const [days,setDays]=React.useState(existing?.days??2),[message,setMessage]=React.useState(""),[busy,setBusy]=React.useState(false);
 React.useEffect(()=>{setDays(existing?.days??2);setMessage("");},[snapshot?.key,snapshot?.id,existing?.due]);
 if(!snapshot)return <aside className="review-alert-card"><b>復習予約 ※テスト版・調整中</b><p>この結果では元の問題を正確に特定できないため予約できません。新しく問題を解くと予約できます。</p></aside>;
 const book=async()=>{if(busy)return;setBusy(true);const res=await alerts.reserve(snapshot,days);setBusy(false);if(res)setMessage(days===0?"このセットの予約を解除しました。":"予約しました："+res.state.pending[snapshot.key].due);};
 return <section className="review-alert-card" aria-label="復習予約"><h2>復習予約 <small>※テスト版・調整中</small></h2><p>記憶の定着には約2日後の再確認がおすすめです。いつ同じ問題を解き直しますか？</p><p>最初は2日後がおすすめ。覚えていたら、次は1週間後を目安に復習しよう。</p><strong>{snapshot.label}・{snapshot.total}問</strong>{existing&&<p className="review-alert-confirm">現在の予約：{existing.due}</p>}<div className="review-alert-days" role="group" aria-label="復習する日">{[[2,"2日後（おすすめ）"],[3,"3日後"],[7,"7日後"],[14,"14日後"],[0,"通知しない"]].map(([n,label])=><button key={n} aria-pressed={days===n} onClick={()=>setDays(n)}>{label}</button>)}</div><button className="review-alert-primary" onClick={book} disabled={busy}>{days===0?"予約しない・解除":"この日で予約する"}</button>{message&&<p role="status" className="review-alert-confirm">{message}</p>}{alerts.error&&<p role="alert">{alerts.error}</p>}<p className="review-alert-small">通知はこのブラウザ内のみで表示します。満点でも予約は任意です。別の日に同じ全問題を満点で解くと予約は終了します。</p><details><summary>先生向け参考</summary><p>間隔を空けた学習の研究を参考にした実用設定です。最適間隔は保持したい期間や課題で変わり、2日・7日は一律に実証された定数ではありません。</p><a href="https://pubmed.ncbi.nlm.nih.gov/19076480/" target="_blank" rel="noopener noreferrer">Cepeda et al. (2008)</a> ・ <a href="https://pubmed.ncbi.nlm.nih.gov/21707204/" target="_blank" rel="noopener noreferrer">Rawson &amp; Dunlosky (2011)</a></details></section>;
}
function RikaReviewHome({alerts,onStart}){
 const [warning,setWarning]=React.useState("");const [cancelKey,setCancelKey]=React.useState("");const RA=window.RikaReviewAlerts;
 const plans=Object.values(alerts.state?.pending||{}).sort((a,b)=>a.due.localeCompare(b.due));const today=RA.date(Date.now());
 const cancel=async key=>{const res=await alerts.cancel(key);if(res)setCancelKey("");};
 const start=p=>{setWarning("");if(!onStart(p)){setWarning("元の問題を確認できません。予約を解除して新しい問題で予約し直してください。");return;}alerts.close();};
 const row=p=><li key={p.key}><div><b>{p.label}・{p.total}問</b><small>{p.due} {p.due<=today?"復習時期です":""}</small></div><div className="review-alert-row-buttons"><button onClick={()=>start(p)}>今すぐ復習</button>{cancelKey===p.key?<><button onClick={()=>cancel(p.key)}>取消を確定</button><button onClick={()=>setCancelKey("")}>戻る</button></>:<button onClick={()=>setCancelKey(p.key)}>予約取消</button>}</div></li>;
 const modal=alerts.popup.length>0;
 return <><section className="review-alert-card" aria-label="復習予定"><h2>復習予定 <small>※テスト版・調整中</small></h2>{plans.length?<ul>{plans.map(row)}</ul>:<p>復習の予約はまだありません。解き終えた結果画面から設定できます。</p>}{warning&&<p role="alert">{warning}</p>}{alerts.error&&<p role="alert">{alerts.error}</p>}<p className="review-alert-small">この端末・登録情報だけに保存。同じ登録情報を別の生徒と共有しないでください。機種変更、ブラウザ初期化、クラウド同期・バックアップ移行には未対応です。</p></section>
 {modal&&ReactDOM.createPortal(<div className="review-alert-overlay"><section className="review-alert-card review-alert-modal" role="dialog" aria-modal="true" aria-label="今日の復習予定"><h2>復習のおすすめ日です</h2><p>予約した問題が{alerts.popup.length}セットあります。</p><ul>{alerts.popup.filter(p=>alerts.state?.pending?.[p.key]).map(row)}</ul>{warning&&<p role="alert">{warning}</p>}<div className="review-alert-row-buttons"><button onClick={alerts.close}>後で</button><button onClick={alerts.close}>閉じる</button></div></section></div>,document.body)}</>;
}
