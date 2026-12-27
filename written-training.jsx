function WrittenTraining({name,userGrade,cloudUser,onHome}){
 const W=window.RikaWritten,questions=window.RIKA_WRITTEN_BANK;
 const [mode,setMode]=React.useState("registered");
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
   if(!registered||storedName!==name||storedGrade!==userGrade)throw Error("登録済みの学習者情報がありません。端末だけで練習できます。");
   let account;
   if(SCIENCE_IS_PREVIEW)account="preview-local-fixture";
   else{
     if(!sb)throw Error("登録アカウントを確認できません。端末だけで練習できます。");
     // The app sets cloudUser only after syncing profiles and records; an existing local auth
     // session can safely identify the same account without waiting for that unrelated sync.
     const {data,error}=await W.withTimeout(sb.auth.getSession(),2200);
     if(error||!data?.session?.user?.id||(cloudUser?.id&&data.session.user.id!==cloudUser.id))throw Error("登録アカウントを確認できません。端末だけで練習できます。");
     account=data.session.user.id;
   }
   verifiedAccount.current=account;
   return W.identityKey({scope,account,device:persistedId(DID),code:studentCode(),name:storedName,grade:storedGrade,registered});
 };
 const invalidate=()=>{generation.current++;working.current=false;const old=service.current;service.current=null;binding.current="";verifiedAccount.current="";if(old)void old.close();};
 const initialize=async()=>{
   const start=++generation.current;working.current=true;setBusy(true);setError("");setModel(null);setDraft("");
   try{
     const key=await verify();
     if(!alive.current||generation.current!==start)return;
     const old=service.current;service.current=null;if(old)void old.close();
     const db=W.connect(indexedDB,key,questions,userGrade);service.current=db;binding.current=key;
     const m=await db.read();
     if(alive.current&&generation.current===start)setModel(m);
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
     const m=await db.apply(action);
     if(alive.current&&generation.current===start){
       setModel(m);
       if(action.type==="start"||action.type==="next"||action.type==="select")setDraft("");
     }
   }catch(e){if(alive.current&&generation.current===start){setError(e.message||"記録できませんでした。端末の設定を確認してください。");if(/登録|学習者|アカウント|識別/.test(e.message||"")){setModel(null);setDraft("");}}}
   finally{if(alive.current&&generation.current===start){working.current=false;setBusy(false);}}
 };
 const token=()=>{if(!globalThis.crypto?.randomUUID)throw Error("このブラウザでは新しい学習を開始できません。");return crypto.randomUUID();};
 const safelyStart=(type)=>{
   try{void act({type,newToken:token(),token:model?.active?.token});}catch(e){setError(e.message);}
 };
 if(!model)return <section className="wt-card" aria-labelledby="wt-title"><h1 id="wt-title">記述トレーニング</h1><p>学習記録は学習者別にこの端末だけに保存します。</p><p role="status">{busy?"登録情報・学習記録を確認中…":error||"学習記録を確認できません。"}</p>{mode==="registered"?<><button className="wt-button wt-primary" onClick={()=>{invalidate();setModel(null);setMode("guest");}}>この端末で練習する（未登録・別履歴）</button><p className="wt-muted">通信なしでも問題を解けます。端末練習の履歴は登録済みの履歴と合算しません。</p></>:<button className="wt-button" onClick={()=>{invalidate();setModel(null);setMode("registered");}}>登録済みの履歴を開く</button>}<button className="wt-button" disabled={busy} onClick={initialize}>もう一度確認する</button><button className="wt-button" onClick={onHome}>理科ホームへ</button></section>;
 const {active,selection,events}=model;
 const available=W.filtered(questions,selection),units=W.catalogUnits(questions,selection),stat=W.stats(events),overview=W.summary(available,events),q=questions.find(x=>x.id===active?.qid);
 const revealed=active?.phase==="revealed"||active?.phase==="rated",rated=active?.phase==="rated",ratedEvent=rated?events.find(e=>e.token===active.token):null;
 const grouped=new Map();for(const question of available){const key=question.field+"｜"+question.unit;if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(question);}
 const filteredEvents=events.filter(e=>available.some(q=>q.id===e.qid));
 return <main className="wt-wrap" aria-label="記述トレーニング">
  <section className="wt-card">
   <div className="wt-head"><span>理科・記述の練習</span><span>全{questions.length}題</span></div>
   <h1 id="wt-title">記述トレーニング</h1>
   <p>まず自分の言葉で考え、模範解答と照らし合わせて自己評価します。</p>
   {mode==="guest"?<><p className="wt-muted" role="status"><b>この端末で練習中（別履歴）</b>：登録済み履歴とは合算しません。未登録の場合はこのタブ内の履歴です。</p><button className="wt-button" onClick={()=>{invalidate();setModel(null);setMode("registered");}}>登録済みの履歴を開く</button></>:<button className="wt-button" onClick={()=>{invalidate();setModel(null);setMode("guest");}}>この端末で練習する（別履歴）</button>}
   <div className="wt-selects">
    <label>学年<select aria-label="学年" value={selection.grade} disabled={busy} onChange={e=>act({type:"select",change:{grade:e.target.value,unit:"全小単元"}})}>{W.grades.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>分野<select aria-label="分野" value={selection.field} disabled={busy} onChange={e=>act({type:"select",change:{field:e.target.value,unit:"全小単元"}})}>{W.fields.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>小単元<select aria-label="小単元" value={selection.unit} disabled={busy} onChange={e=>act({type:"select",change:{unit:e.target.value}})}><option>全小単元</option>{units.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>出題順<select aria-label="出題順" value={selection.mode} disabled={busy} onChange={e=>act({type:"select",change:{mode:e.target.value}})}><option value="priority">苦手優先</option><option value="number">番号順</option></select></label>
   </div>
   <div className="wt-count"><b>{available.length}題</b> <span>この範囲が出題されます。範囲変更時は途中の問題を終了します。</span></div>
   {!active&&<button className="wt-button wt-primary" disabled={busy||!available.length} onClick={()=>safelyStart("start")}>{selection.mode==="priority"?"苦手から練習を始める":"番号順に練習を始める"}</button>}
   {error&&<p className="wt-error" role="alert">{error}</p>}
  </section>
  {q&&<section className="wt-card wt-problem" key={active.token} aria-labelledby="wt-question">
   <div className="wt-problem-tag"><span>{q.field}｜{q.unit}</span><b>問{q.id}</b></div>
   <h2 id="wt-question">自分で考えよう</h2>
   <p className="wt-question-text">{q.question}</p>
   {q.table?.length>0&&<div className="wt-table-wrap"><table className="wt-table"><thead><tr>{q.table[0].map((v,i)=><th key={i} scope="col">{v}</th>)}</tr></thead><tbody>{q.table.slice(1).map((row,i)=><tr key={i}>{row.map((v,j)=>j===0?<th key={j} scope="row">{v}</th>:<td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}
   <label className="wt-draft">自分の答え（任意・記録には保存しません）<textarea aria-label="自分の答え" rows={3} value={draft} disabled={rated||busy} onChange={e=>setDraft(e.target.value)} placeholder="頭の中で考える、またはここ・ノートに書こう" /></label>
   {!revealed?<button className="wt-button wt-primary" disabled={busy} onClick={()=>act({type:"reveal",token:active.token})}>回答を見る</button>:<>
    <section className="wt-answer" aria-label="模範解答"><h3>模範解答</h3><p>{q.answer}</p><h4>採点ポイント</h4><p>{q.points}</p>
      <details><summary>出典・補足を確認</summary><p>出典：{q.source}</p><p>由来：{q.origin}</p>{q.verified&&<p>照合：{q.verified}</p>}{q.note&&<p>補足：{q.note}</p>}</details>
    </section>
    <h3>自分でどのくらい説明できた？</h3>
    {rated?<><p className="wt-saved" role="status">今回の評価を保存しました：<strong>{W.Ratings[ratedEvent?.rating]}</strong>（評価済み）</p><button className="wt-button wt-primary" disabled={busy} onClick={()=>safelyStart("next")}>次の問題へ</button></>:<div className="wt-ratings">{["understood","uncertain","unknown"].map(r=><button key={r} className={"wt-button wt-"+r} disabled={busy} onClick={()=>act({type:"rate",token:active.token,rating:r})}>{W.Ratings[r]}</button>)}</div>}
   </>}
   <p className="wt-muted">{stat.get(q.id)?("累計 "+stat.get(q.id).count+"回｜連続理解 "+stat.get(q.id).streak+"日分"+(stat.get(q.id).mastered?"｜習得目安に到達":"")):"この問題は未評価です。"}</p>
  </section>}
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
   <details><summary>評価履歴（{filteredEvents.length}件）</summary>{filteredEvents.length===0?<p className="wt-muted">まだ評価がありません。</p>:<><ul className="wt-history">{filteredEvents.slice().reverse().slice(0,historyLimit).map(e=>{const item=questions.find(q=>q.id===e.qid);return <li key={e.token}><div><b>問{e.qid}　{item?.unit}</b><small>{e.day}</small></div><span className={"wt-badge wt-"+e.rating}>{W.Ratings[e.rating]}</span></li>;})}</ul>{filteredEvents.length>historyLimit&&<button className="wt-button" onClick={()=>setHistoryLimit(x=>x+20)}>さらに20件表示</button>}</>}</details>
  </section>
  <section className="wt-card wt-note"><h2>記録の扱い</h2><p>記述の自己評価はこのブラウザ内の学習者情報にひも付きます。端末練習の履歴は登録済み履歴から分離し、自動合算しません。未登録ではこのタブ内だけで再開でき、タブを閉じると引き継げません。クラウド成績・通常の一問一答・連続学習・チケット・ペットには反映しません。バックアップ対象外で、機種変更・ブラウザ初期化・名前や学年、アカウント変更時には引き継げません。共有端末では別の生徒と同じ登録情報を共有しないでください。</p><p>苦手優先では、不明 → 曖昧 → 未着手 → 復習時期の順で、同じ練習内はなるべく未出題の問題を出します。</p><button className="wt-button" onClick={onHome}>理科ホームへ</button></section>
 </main>;
}
