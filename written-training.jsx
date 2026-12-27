function WrittenTraining({name,userGrade,cloudUser,onHome,onRated}){
 const W=window.RikaWritten,questions=window.RIKA_WRITTEN_BANK;
 const [mode,setMode]=React.useState("registered"),[hasTemporaryHistory,setHasTemporaryHistory]=React.useState(false),[practice,setPractice]=React.useState(false),[reviewOffset,setReviewOffset]=React.useState(-1);
 const exerciseBody=React.useRef(null),answerEl=React.useRef(null);
 const [finishSummary,setFinishSummary]=React.useState(null);
 const [model,setModel]=React.useState(null),[error,setError]=React.useState(""),[busy,setBusy]=React.useState(false),[draft,setDraft]=React.useState(""),[historyLimit,setHistoryLimit]=React.useState(20),[problemLimit,setProblemLimit]=React.useState(30);
 const service=React.useRef(null),binding=React.useRef(""),verifiedAccount=React.useRef(""),working=React.useRef(false),alive=React.useRef(true),generation=React.useRef(0);
 const verify=async()=>{
   const storedName=localStorage.getItem(N)||"",storedGrade=localStorage.getItem(G)||"",registered=localStorage.getItem(P)==="1";
   const scope=SCIENCE_IS_PREVIEW?"preview":"production";
   if(mode==="guest"){
     if(registered&&storedName&&["中1","中2","中3"].includes(storedGrade)){
       if(storedName!==name||storedGrade!==userGrade)throw Error("登録情報が変わりました。理科ホームで再確認してください。");
       return W.guestKey({scope,device:persistedId(DID),code:studentCode(),name:storedName,grade:storedGrade,registered:true});
     }
     // No profile: only this tab/session, never shared with registered or other tabs.
     const slot=scope+":rikaWrittenGuestSessionV1";let id=sessionStorage.getItem(slot);if(!id){id=crypto.randomUUID();sessionStorage.setItem(slot,id);}
     return W.guestKey({scope,session:id,registered:false});
   }
   if(!registered||storedName!==name||storedGrade!==userGrade)throw Error("理科ホームの設定で名前と学年を登録してください。");
   let account;
   if(SCIENCE_IS_PREVIEW)account="preview-local-fixture";
   else{
     if(!sb)throw Error("学習記録を読み込めませんでした。");
     // The app sets cloudUser only after syncing profiles and records; an existing local auth
     // session can safely identify the same account without waiting for that unrelated sync.
     let session;
     try{session=await W.withTimeout(sb.auth.getSession(),2200);}
     catch{throw Error("学習記録を読み込めませんでした。");}
     if(session?.error||!session?.data?.session?.user?.id||(cloudUser?.id&&session.data.session.user.id!==cloudUser.id))throw Error("学習記録を読み込めませんでした。");
     account=session.data.session.user.id;
   }
   verifiedAccount.current=account;
   return W.identityKey({scope,account,device:persistedId(DID),code:studentCode(),name:storedName,grade:storedGrade,registered});
 };
 const invalidate=()=>{generation.current++;working.current=false;const old=service.current;service.current=null;binding.current="";verifiedAccount.current="";if(old)void old.close();};
 const initialize=async()=>{
   const start=++generation.current;working.current=true;setBusy(true);setError("");setModel(null);setDraft("");setFinishSummary(null);
   try{
     const key=await verify();
     if(!alive.current||generation.current!==start)return;
     const old=service.current;service.current=null;if(old)void old.close();
     const db=W.connect(indexedDB,key,questions,userGrade);service.current=db;binding.current=key;
     const m=await db.read();
     if(alive.current&&generation.current===start)setModel(m);
     if(mode==="registered"){
       // Earlier temporary practice is not merged. Offer access only when it exists,
       // and only inside the collapsed record explanation.
       setHasTemporaryHistory(false);
       void (async()=>{let other;try{
         const key2=await W.guestKey({scope:SCIENCE_IS_PREVIEW?"preview":"production",device:persistedId(DID),code:studentCode(),name:localStorage.getItem(N)||"",grade:localStorage.getItem(G)||"",registered:true});
         if(!alive.current||generation.current!==start)return;
         other=W.connect(indexedDB,key2,questions,userGrade);const temp=await other.read();
         if(alive.current&&generation.current===start)setHasTemporaryHistory(!!(temp.events.length||temp.active));
       }catch{}finally{if(other)void other.close();}})();
     }
   }catch(e){if(alive.current&&generation.current===start)setError(e.message||"記述記録を読み込めませんでした。");}
   finally{if(alive.current&&generation.current===start){working.current=false;setBusy(false);}}
 };
 React.useEffect(()=>{
   alive.current=true;void initialize();
   const conceal=()=>{
     if(!alive.current)return;
     invalidate();setModel(null);setDraft("");setBusy(false);setError("登録情報が変わりました。前の記録は表示・変更しません。理科ホームで確認してください。");
   };
   const storageChanged=e=>{if(e.key===null||[N,G,P,DID,SCODE].includes(e.key))conceal();};
   const checkFocus=async()=>{const key=binding.current;if(!key)return;try{if(await verify()!==key)conceal();}catch{conceal();}};
   window.addEventListener("storage",storageChanged);window.addEventListener("focus",checkFocus);
   const subscription=mode==="registered"&&!SCIENCE_IS_PREVIEW&&sb?.auth?.onAuthStateChange?.((event,session)=>{if(binding.current&&(event==="SIGNED_OUT"||(verifiedAccount.current&&session?.user?.id!==verifiedAccount.current)))conceal();});
   return()=>{alive.current=false;invalidate();window.removeEventListener("storage",storageChanged);window.removeEventListener("focus",checkFocus);subscription?.data?.subscription?.unsubscribe();};
 },[name,userGrade,mode,mode==="registered"?cloudUser?.id:null]);
 const act=async(action)=>{
   if(working.current||!service.current)return;working.current=true;setBusy(true);setError("");
   const start=generation.current,db=service.current;
   try{
     const key=await verify();if(!alive.current||generation.current!==start)return;
     if(key!==binding.current)throw Error("登録情報が変わりました。前の記録は表示・変更しません。再読み込みしてください。");
     const previous=model,at=Date.now(),m=await db.apply(action,at);
     if(alive.current&&generation.current===start){
       setModel(m);
       const recorded=action.type==="rateNext"&&m.events.some(e=>e.token===action.token&&e.rating===action.rating&&e.at===at);
       if(recorded&&mode==="registered")onRated?.();
       const advance=action.type==="start"||action.type==="startAll"||action.type==="next"||action.type==="rateNext";
       if(advance||action.type==="select"){setDraft("");setFinishSummary(null);}
       if(advance){
         setPractice(!!m.active);setReviewOffset(-1);
         if(previous?.fullRun&&!m.active&&(recorded||(action.type==="next"&&previous.active?.phase==="rated"))){
           const counts={understood:0,uncertain:0,unknown:0,total:0};
           const latest=new Map(m.events.map(e=>[e.qid,e]));
           for(const id of previous.seen){const e=latest.get(id);if(e&&Object.hasOwn(W.Ratings,e.rating)){counts[e.rating]++;counts.total++;}}
           setFinishSummary(counts);
         }
       }
     }
   }catch(e){if(alive.current&&generation.current===start){setError(e.message||"記録できませんでした。端末の設定を確認してください。");if(/登録|学習者|アカウント|識別/.test(e.message||"")){setModel(null);setDraft("");}}}
   finally{if(alive.current&&generation.current===start){working.current=false;setBusy(false);}}
 };
 const exerciseOpen=!!(practice&&model?.active);
 React.useEffect(()=>{
   if(!exerciseOpen)return;
   document.body.classList.add("wt-exercise-open");
   return()=>document.body.classList.remove("wt-exercise-open");
 },[exerciseOpen]);
 React.useLayoutEffect(()=>{
   if(!exerciseOpen||!exerciseBody.current)return;
   exerciseBody.current.scrollTop=0;
 },[exerciseOpen,model?.active?.token,reviewOffset]);
 React.useLayoutEffect(()=>{
   if(!exerciseOpen||!answerEl.current||!exerciseBody.current)return;
   const elem=answerEl.current,box=exerciseBody.current;
   if(elem.getBoundingClientRect().bottom>box.getBoundingClientRect().bottom)box.scrollTop=Math.max(0,box.scrollTop+elem.getBoundingClientRect().top-box.getBoundingClientRect().top-8);
 },[exerciseOpen,model?.active?.phase,reviewOffset]);
 const token=()=>{if(!globalThis.crypto?.randomUUID)throw Error("このブラウザでは新しい学習を開始できません。");return crypto.randomUUID();};
 const safelyStart=(type)=>{
   try{void act({type,newToken:token(),token:model?.active?.token});}catch(e){setError(e.message);}
 };
 const safelyRate=rating=>{
   if(working.current||!model?.active)return;
   try{void act({type:"rateNext",rating,token:model.active.token,newToken:token()});}catch(e){setError(e.message);}
 };
 if(!model){const temporaryAllowed=mode==="registered"&&!busy&&/学習記録を読み込めませんでした。|確認に時間|登録確認に時間|登録アカウント/.test(error);
  return <section className="wt-card" aria-labelledby="wt-title"><h1 id="wt-title">記述問題</h1><p role="status">{busy?"読み込み中…":error||"学習記録を読み込めませんでした。"}</p>{temporaryAllowed&&<><button className="wt-button wt-primary" onClick={()=>{invalidate();setModel(null);setPractice(false);setMode("guest");}}>一時練習（通常記録とは別）</button></>}{!busy&&<button className="wt-button" onClick={initialize}>もう一度読み込む</button>}<button className="wt-button" onClick={onHome}>理科ホームへ</button></section>;
 }
 const {active,selection,events}=model;
 const available=W.filtered(questions,selection),units=W.catalogUnits(questions,selection),stat=W.stats(events),overview=W.summary(available,events),q=questions.find(x=>x.id===active?.qid);
 const revealed=active?.phase==="revealed"||active?.phase==="rated",rated=active?.phase==="rated",ratedEvent=rated?events.find(e=>e.token===active.token):null;
 const grouped=new Map();for(const question of available){const key=question.field+"｜"+question.unit;if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(question);}
 const filteredEvents=events.filter(e=>available.some(q=>q.id===e.qid));
 const fullDone=!!(model.fullRun&&rated&&available.every(x=>model.seen.includes(x.id)));
 const prior=filteredEvents.filter(e=>e.token!==active?.token).slice().reverse();
 const review=reviewOffset>=0?prior[reviewOffset]:null;
 const shown=review?questions.find(x=>x.id===review.qid):q;
 const showAnswer=!!review||revealed;
 const leavePractice=()=>{setPractice(false);setReviewOffset(-1);setDraft("");};
 if(exerciseOpen&&shown)return ReactDOM.createPortal(
  <main className="wt-exercise" aria-label="記述演習">
   <div className="wt-exercise-inner">
    <header className="wt-exercise-header"><div className="wt-exercise-label"><small>{review?"評価済みの問題":(mode==="guest"?"一時練習":"記述演習")}・テスト版</small><b>問{shown.id}　{shown.field}｜{shown.unit}</b>{model.fullRun&&!review&&<small>{model.seen.length} / {available.length} 題</small>}</div><button className="wt-button wt-exercise-exit" onClick={leavePractice}>練習を終了</button></header>
    <div className="wt-exercise-body" ref={exerciseBody} tabIndex={0} aria-label="問題と解答・必要な場合だけスクロール">
      <section className="wt-exercise-question" aria-label="問題"><p>{shown.question}</p>
      {shown.table?.length>0&&<div className="wt-table-wrap"><table className="wt-table"><thead><tr>{shown.table[0].map((v,i)=><th key={i} scope="col">{v}</th>)}</tr></thead><tbody>{shown.table.slice(1).map((row,i)=><tr key={i}>{row.map((v,j)=>j===0?<th key={j} scope="row">{v}</th>:<td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}</section>
      {showAnswer&&<section className="wt-exercise-answer" aria-label="模範解答" ref={answerEl}><h2>模範解答</h2><p>{shown.answer}</p>{shown.points&&<p className="wt-exercise-points"><b>ポイント：</b>{shown.points}</p>}<details><summary>出典・補足</summary><p>出典：{shown.source}</p><p>由来：{shown.origin}</p>{shown.verified&&<p>照合：{shown.verified}</p>}{shown.note&&<p>補足：{shown.note}</p>}</details></section>}
    </div>
    <footer className="wt-exercise-controls">
      {error&&<p role="alert" className="wt-error">{error}</p>}
      {review?<><p className="wt-exercise-saved" role="status">評価済み：{W.Ratings[review.rating]}</p><div className="wt-exercise-nav"><button className="wt-button" disabled={reviewOffset+1>=prior.length} onClick={()=>setReviewOffset(x=>x+1)}>← 前の問題</button><button className="wt-button wt-primary" onClick={()=>setReviewOffset(x=>x-1)}>{reviewOffset===0?"演習に戻る":"次の問題 →"}</button></div></>:!revealed?<><button className="wt-button wt-primary" disabled={busy} onClick={()=>act({type:"reveal",token:active.token})}>回答を見る</button>{prior.length>0&&<button className="wt-exercise-back" onClick={()=>setReviewOffset(0)}>← 前の評価済み問題</button>}</>:rated?<><p className="wt-exercise-saved" role="status">評価済み：{W.Ratings[ratedEvent?.rating]}</p><div className="wt-exercise-nav">{prior.length>0&&<button className="wt-button" onClick={()=>setReviewOffset(0)}>← 前の問題</button>}<button className="wt-button wt-primary" disabled={busy} onClick={()=>safelyStart("next")}>{fullDone?"全問演習を終了":"次の問題へ →"}</button></div></>:<><div className="wt-ratings">{["understood","uncertain","unknown"].map(r=><button key={r} className={"wt-button wt-"+r} disabled={busy} onClick={()=>safelyRate(r)}>{W.Ratings[r]}</button>)}</div></>}
    </footer>
   </div>
  </main>,document.body);
 return <main className="wt-wrap" aria-label="記述トレーニング">
  <section className="wt-card">
   <div className="wt-head"><span>理科・記述の練習 ※テスト版・調整中</span><span>全{questions.length}題</span></div>
   <h1 id="wt-title">記述トレーニング</h1>
   <p>まず自分の言葉で考え、模範解答と照らし合わせて自己評価します。</p>
   {finishSummary&&<section className="wt-unit" role="status" aria-label="全問演習の結果"><h2>全問演習 完了！</h2><p>{finishSummary.total}題の評価を保存しました。</p><div className="wt-metrics">{[["理解できていた",finishSummary.understood,"understood"],["曖昧",finishSummary.uncertain,"uncertain"],["全くわからなかった",finishSummary.unknown,"unknown"]].map(([label,n,style])=><div key={label} className={"wt-metric wt-"+style}><span>{label}</span><strong>{n}</strong></div>)}</div></section>}
   {mode==="guest"&&<p className="wt-muted"><b>一時練習中</b><button className="wt-button" onClick={()=>{invalidate();setModel(null);setPractice(false);setMode("registered");}}>通常の練習に戻る</button></p>}
   <section aria-label="学年・分野別の全問演習" className="wt-groups"><h2>学年・分野別 全問演習</h2><p className="wt-muted">番号順に1題ずつ、選んだ分野の最後まで進みます。</p>{["中1","中2","中3"].map(g=><div key={g}><b className="wt-group-grade">{g}</b><div className="wt-group-grid">{["生物","化学","物理","地学"].map(f=>{const n=W.filtered(questions,{grade:g,field:f,unit:"全小単元"}).length;return <button key={f} className="wt-button" disabled={busy||!n} aria-label={g+f+" 全"+n+"題を練習"} onClick={()=>{try{void act({type:"startAll",grade:g,field:f,newToken:token()});}catch(e){setError(e.message);}}}><strong>{f}</strong><small>{n}題</small></button>})}</div></div>)}</section>
   <h2>小単元・復習を選ぶ</h2>
   <div className="wt-selects">
    <label>学年<select aria-label="学年" value={selection.grade} disabled={busy} onChange={e=>act({type:"select",change:{grade:e.target.value,unit:"全小単元"}})}>{W.grades.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>分野<select aria-label="分野" value={selection.field} disabled={busy} onChange={e=>act({type:"select",change:{field:e.target.value,unit:"全小単元"}})}>{W.fields.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>小単元<select aria-label="小単元" value={selection.unit} disabled={busy} onChange={e=>act({type:"select",change:{unit:e.target.value}})}><option>全小単元</option>{units.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>出題順<select aria-label="出題順" value={selection.mode} disabled={busy} onChange={e=>act({type:"select",change:{mode:e.target.value}})}><option value="priority">苦手優先</option><option value="number">番号順</option></select></label>
   </div>
   <div className="wt-count"><b>{available.length}題</b> <span>この範囲が出題されます。範囲変更時は途中の問題を終了します。</span></div>
   {active?<button className="wt-button wt-primary" disabled={busy} onClick={()=>{setPractice(true);setReviewOffset(-1);}}>前回の練習を続ける</button>:<button className="wt-button wt-primary" disabled={busy||!available.length} onClick={()=>safelyStart("start")}>{selection.mode==="priority"?"苦手から練習を始める":"番号順に練習を始める"}</button>}
   {error&&<p className="wt-error" role="alert">{error}</p>}
  </section>
  <section className="wt-card" aria-labelledby="wt-summary">
   <h2 id="wt-summary">理解度マップ（選んだ範囲）</h2>
   <p className="wt-muted">自己評価をもとにした学習の目安です。正答率・テスト成績ではありません。</p>
   <div className="wt-metrics">{[["理解",overview.understood,"understood"],["曖昧",overview.uncertain,"uncertain"],["わからない",overview.unknown,"unknown"],["未着手",overview.unseen,"unseen"]].map(([label,n,style])=><div key={label} className={"wt-metric wt-"+style}><span>{label}</span><strong>{n}</strong></div>)}</div>
   <div className="wt-progress-grid"><div><b>{overview.mastered}題</b><span>習得目安</span></div><div><b>{overview.due}題</b><span>復習対象</span></div><div><b>{overview.improved}題</b><span>曖昧・不明から理解へ</span></div><div><b>{overview.attempts}回</b><span>評価した回数</span></div></div>
   <p className="wt-muted">習得：異なる3日以上で連続して「理解できていた」（同日だけでは増えません）。理解した問題は翌日、習得した問題は7日後を復習の目安にします。</p>
   <details open><summary>小単元別の最新評価</summary><div className="wt-units">{[...grouped].map(([label,items])=>{const s=W.summary(items,events);return <article key={label} className="wt-unit"><b>{label}</b><div className="wt-bar" aria-label={"理解"+s.understood+"、曖昧"+s.uncertain+"、わからない"+s.unknown+"、未着手"+s.unseen}>{["understood","uncertain","unknown","unseen"].map(x=><span key={x} className={"wt-bg-"+x} style={{width:(s[x]/s.total*100)+"%"}}/>)}</div><small>理解 {s.understood}・曖昧 {s.uncertain}・不明 {s.unknown}・未着手 {s.unseen} ／ 習得 {s.mastered}題</small></article>;})}</div></details>
   <details><summary>問題別・最新評価（{available.length}題）</summary>
    {available.length===0?<p className="wt-muted">この条件に該当する問題はありません。</p>:<><ul className="wt-history">{available.slice(0,problemLimit).map(item=>{const a=stat.get(item.id);return <li key={item.id}><div><b>問{item.id}　{item.unit}</b><small>{a?("評価 "+a.count+"回・連続理解 "+a.streak+"日分"+(a.mastered?"・習得":"")+"｜次の復習 "+a.due):"まだ評価していません。"}</small></div><span className={"wt-badge wt-"+(a?.latest||"unseen")}>{a?W.Ratings[a.latest]:"未着手"}</span></li>;})}</ul>{available.length>problemLimit&&<button className="wt-button" onClick={()=>setProblemLimit(x=>x+30)}>さらに30題表示</button>}</>}
   </details>
   <details><summary>評価履歴（{filteredEvents.length}件）</summary>{filteredEvents.length===0?<p className="wt-muted">まだ評価がありません。</p>:<><ul className="wt-history">{filteredEvents.slice().reverse().slice(0,historyLimit).map(e=>{const item=questions.find(q=>q.id===e.qid);return <li key={e.token}><div><b>問{e.qid}　{item?.unit}</b><small>{e.day}</small></div><span className={"wt-badge wt-"+e.rating}>{W.Ratings[e.rating]}</span></li>;})}</ul>{filteredEvents.length>historyLimit&&<button className="wt-button" onClick={()=>setHistoryLimit(x=>x+20)}>さらに20件表示</button>}</>}{mode==="registered"&&hasTemporaryHistory&&<button className="wt-button" onClick={()=>{invalidate();setModel(null);setPractice(false);setMode("guest");}}>以前の一時練習の記録を見る</button>}</details>
  </section>
  <button className="wt-button" onClick={onHome}>理科ホームへ</button>
 </main>;
}
