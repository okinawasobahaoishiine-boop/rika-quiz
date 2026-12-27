function BuzzTraining({initialGrade,initialField,initialLevel,onExit,onAnswer}){
 const BZ=window.RikaBuzz;
 const bank=React.useMemo(()=>BZ.catalog(data),[]);
 const [filter,setFilter]=React.useState({grade:BZ.gradeList.includes(initialGrade)?initialGrade:"中1",field:BZ.fieldList.includes(initialField)?initialField:"全分野",level:BZ.levelList.includes(initialLevel)?initialLevel:"両方"});
 const [state,setState]=React.useState(null),[error,setError]=React.useState("");
 const room=React.useRef(null),count=React.useRef(0),latest=React.useRef(null),reading=React.useRef(null);
 const candidates=BZ.select(bank,filter);
 const publish=s=>{latest.current=s;setState(s);};
 const send=(type,choiceId)=>{
  if(!room.current)return;
  const cmd={type,choiceId,roomId:latest.current?.roomId||room.current.id,roundId:latest.current?.roundId||null,requestId:String(++count.current)};
  const response=room.current.authority.dispatch("solo",cmd);
  if(response.state)publish(response.state);
  if(response.ok&&type==="answer")onAnswer?.();
  if(!response.ok&&!["already-buzzed","bad-phase","stale-round"].includes(response.reason))setError("操作できませんでした。もう一度お試しください。");
 };
 const start=()=>{
  if(!candidates.length||room.current)return;setError("");
  const id="solo-"+crypto.randomUUID(),questions=BZ.shuffle(candidates);
  room.current={id,authority:BZ.createAuthority({roomId:id,players:["solo"],questions,clock:()=>performance.now()})};
  latest.current=room.current.authority.state("solo");
  send("start");
 };
 const stop=()=>{if(room.current)send("stop");room.current=null;latest.current=null;setState(null);};
 React.useEffect(()=>{
  if(state?.phase!=="reading")return;
  let timer=setInterval(()=>{if(room.current){const s=room.current.authority.state("solo");if(s.phase!==latest.current?.phase||s.text!==latest.current?.text)publish(s);}},24);
  return()=>clearInterval(timer);
 },[state?.phase,state?.roundId]);
 React.useEffect(()=>{if(!state||state.phase==="finished")return;document.body.classList.add("buzz-active");return()=>document.body.classList.remove("buzz-active");},[!!state&&state.phase!=="finished"]);
 const phase=state?.phase;
 React.useEffect(()=>{if(reading.current)reading.current.scrollTop=reading.current.scrollHeight;},[state?.text,phase]);
 if(state&&phase!=="finished")return ReactDOM.createPortal(
   <main className="buzz-full" aria-label="早押し一問一答">
    <div className="buzz-inner"><header><div><small>早押し一問一答・テスト版</small><b>問題 {state.round} / {state.total}</b></div><button className="buzz-btn buzz-exit" onClick={stop}>練習を終了</button></header>
    <section className="buzz-reading" aria-label="読み上げ表示" ref={reading}><p>{phase==="answered"?state.feedback.question:state.text}<span className="buzz-caret" aria-hidden="true">{phase==="reading"&&!state.fullyShown?"▍":""}</span></p>{phase==="answered"&&<div role="status" className={"buzz-feedback "+(state.feedback.correct?"is-correct":"is-wrong")}><b>{state.feedback.correct?"正解！":"不正解"}</b><p>正解：{state.feedback.answer}</p>{!state.feedback.correct&&<small>あなたの回答：{state.feedback.selected}</small>}</div>}</section>
    <footer>{error&&<p role="alert">{error}</p>}{phase==="reading"?<button className="buzz-btn buzz-primary buzz-hit" onClick={()=>send("buzz")}>分かった！</button>:phase==="buzzed"?<div className="buzz-choices" aria-label="4つの選択肢">{state.choices.map(c=><button key={c.id} className="buzz-btn" onClick={()=>send("answer",c.id)}>{c.text}</button>)}</div>:<button className="buzz-btn buzz-primary" onClick={()=>send("next")}>{state.round===state.total?"練習終了":"次の問題へ →"}</button>}</footer></div>
   </main>,document.body);
 return <section className="buzz-entry"><h1>早押し一問一答</h1><small>※テスト版・調整中</small><p>問題文が少しずつ表示されます。分かったらボタンを押して、4択から答えを選びます。</p><p className="buzz-muted">ひとり練習・成績やチケットへの加算なし</p>
 {phase==="finished"&&<p role="status">練習が終了しました。</p>}
 <div className="buzz-filters">{[["grade","学年",["全学年",...BZ.gradeList]],["field","分野",["全分野",...BZ.fieldList]],["level","種類",["両方",...BZ.levelList]]].map(([key,label,items])=><label key={key}>{label}<select aria-label={label} value={filter[key]} onChange={e=>{setFilter(x=>({...x,[key]:e.target.value}));room.current=null;}}>{items.map(i=><option key={i} value={i}>{i==="A"||i==="B"?i+"問題":i}</option>)}</select></label>)}</div>
 <p>{candidates.length}問</p><button className="buzz-btn buzz-primary" disabled={!candidates.length} onClick={()=>{room.current=null;start();}}>早押しを始める</button><button className="buzz-btn" onClick={onExit}>一問一答へ戻る</button></section>;
}
