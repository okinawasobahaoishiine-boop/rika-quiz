// Verified motion is presentation-only. Do not write to buddy, profile, history or tickets.
function BuddyHowTo(){
 return <details className="buddy-howto"><summary>？ 相棒の育て方</summary><ol>
  <li><b>満点で成長！</b><p>一問一答を満点で終えるたび、満点チケットが1枚増えます。練習モードでもOKです。今日の5問・小単元集中復習・間違い直しは対象外です。</p><div className="buddy-growth-steps"><span>0回 赤ちゃん</span><span>1回 幼児期</span><span>2回 子ども</span><span>4回 思春期</span><span>6回 大人</span></div><p>オクポンは2・4・6回で成長イベントを選びます。どんな姿になるかはお楽しみ！</p></li>
  <li><b>チケットの使い道</b><p>有料の衣装・部位・家具は各1枚。試着や持っている品の再使用は無料。家具は相棒全員で共通です。一度手に入れた家具は無料で置けます。家具は1つずつ置けます。服や家具に使っても成長回数は減りません。進化した姿によって、専用衣装がまだ使えないことがあります。</p></li>
  <li><b>新しい相棒を迎える</b><p>「仲間」で3枚を使うと別の子が仲間になります。今の相棒は変わりません。大人まで育てたら「図鑑に残して次の相棒を迎える」で新しい育成を開始できます。購入品・チケット・累計満点は引き継ぎ、次の子の成長は0回からです。</p></li>
  <li><b>ひみつのレア相棒</b><p>中2の生物・化学・物理・地学のA・B、全8区分で最新の正式な全問テストがすべて満点になると、図鑑にひみつの相棒が解放されます。現在の相棒を大人まで育て、次の育成で迎えられます。</p></li>
  <li><b>すみかと記録</b><p>対応済みの姿はすみかで自由に動きます。衣装や成長姿によって対応動作が異なります。未対応の姿は今まで通りの表示です。相棒・チケット・購入品は今まで通りこのブラウザ内に保存されます。同じ端末とブラウザで続けましょう。</p></li>
 </ol></details>;
}
function buddyVerifiedEligibility(s,id){
 const species=buddySpecies(id);const basic=s.outfit==="basic"&&!s.partsMode;
 const adult=buddyEvoAdult(s)&&!s.masteryActive;
 const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 return {species,basic,adult,reduced,cat:species==="cat"&&adult&&basic&&!buddyEvoAppearance(s)&&!reduced,okupon:species==="deforme"&&adult&&basic&&!reduced};
}
function VerifiedPetRoomScene({s,id,beachScene,beachTask,arrived,status,react,beachAction,children}){
 const e=buddyVerifiedEligibility(s,id),[want,setWant]=React.useState("base");
 React.useEffect(()=>{if(!e.okupon)setWant("base")},[e.okupon,id]);
 const mode=e.cat?"cat":e.okupon&&want!=="base"?want:null;
 return <>
 {e.okupon&&<div className="buddy-verified-switch">
  <div className="buddy-room-care" role="group" aria-label="動きの表示">
   <button type="button" aria-pressed={want==="base"} onClick={()=>setWant("base")}>進化した姿</button>
   <button type="button" aria-pressed={want==="okupon"} onClick={()=>setWant("okupon")}>今までの動き</button>
   <button type="button" aria-pressed={want==="okupon-v2"} onClick={()=>setWant("okupon-v2")}>新しい動作</button>
  </div>
  <small>※新しい動作はテスト版・調整中。基本の姿で動きを一時表示します。</small>
 </div>}
 {mode?<VerifiedPetCanvasRoom key={mode+":"+(s.prop||"none")} mode={mode} s={s} id={id} beachScene={beachScene} beachTask={beachTask} arrived={arrived} status={status} react={react} beachAction={beachAction} fallback={children}/>:children}
 </>;
}
function VerifiedPetCanvasRoom({mode,s,id,beachScene,beachTask,arrived,status,react,beachAction,fallback}){
 const iframe=React.useRef(null),current=React.useRef(null),sent=React.useRef(null),[ready,setReady]=React.useState(false),[failed,setFailed]=React.useState(false),[auto,setAuto]=React.useState(true);
 const [actions,setActions]=React.useState([]);current.current={beachTask,arrived,react,beachAction,id,prop:s.prop};
 const message=(type,detail={})=>iframe.current?.contentWindow?.postMessage({channel:"rika-pet-verified-v1",type,...detail},location.origin);
 React.useEffect(()=>{
  let alive=true;const listen=ev=>{
   if(!alive||ev.source!==iframe.current?.contentWindow||ev.origin!==location.origin||ev.data?.channel!=="rika-pet-verified-v1")return;
   const d=ev.data,st=current.current;
   if(d.type==="ready"){setReady(true);setActions(Array.isArray(d.actions)?d.actions:[]);setAuto(d.auto===true)}
   if(d.type==="failed")setFailed(true);
   if(d.type==="auto")setAuto(d.enabled===true);
   if((d.type==="arrived"||d.type==="unsupported")&&Number.isSafeInteger(d.seq)&&st.beachTask?.seq===d.seq)st.arrived(st.beachTask);
   if(d.type==="prop"&&st.prop===d.kind)st.beachAction(d.kind);
   if(d.type==="tap")st.react(buddyActionSay(st.id,"pat","なでてくれてありがとう！"),"pat");
  };window.addEventListener("message",listen);const timer=setTimeout(()=>{if(alive&&!iframe.current?.dataset.loadedReady)setFailed(true)},20000);return()=>{alive=false;clearTimeout(timer);window.removeEventListener("message",listen)};
 },[]);
 React.useEffect(()=>{if(ready&&iframe.current)iframe.current.dataset.loadedReady="1"},[ready]);
 React.useEffect(()=>{
  if(!ready||!beachTask||sent.current===beachTask.seq)return;
  sent.current=beachTask.seq;let goal=beachTask.kind;
  if(goal==="mat"||goal==="cushion")goal=mode==="cat"?"bed":"rest";
  // Cat has no verified writing animation; still allow the existing study navigation.
  if(!actions.includes(goal)){arrived(beachTask);return;}
  message("act",{goal,seq:beachTask.seq});
 },[ready,beachTask?.seq,actions]);
 if(failed)return <><p className="buddy-verified-note" role="status">専用原画を読み込めなかったので、今までの姿で表示しています。</p>{mode==="okupon-v2"?<VerifiedPetCanvasRoom key="fallback-v1" mode="okupon" s={s} id={id} beachScene={beachScene} beachTask={beachTask} arrived={arrived} status={status} react={react} beachAction={beachAction} fallback={fallback}/>:fallback}</>;
 const prop=["mat","cushion","ball"].includes(s.prop)?s.prop:"";
 const src=(typeof SCIENCE_IS_PREVIEW!=="undefined"&&SCIENCE_IS_PREVIEW?"../":"")+(mode==="okupon-v2"?"pet-motion-v2/okupon/index.html?prop="+encodeURIComponent(prop)+"&v=20261228-3":"pet-motion-v1/"+mode+"/index.html?prop="+encodeURIComponent(prop)+"&v=20261228-furniture1");
 const friends=[...new Set((s.friends||[]).map(buddySpecies))].filter(f=>f!==buddySpecies(id)).slice(0,2);
 const names=mode==="cat"?{walk:"散歩",bed:"寝る",groom:"毛づくろい",stretch:"伸び",ball:"ボール遊び"}:mode==="okupon-v2"?{walk:"散歩",run:"走る",sit:"地面に座る",wave:"正面で手を振る",cheer:"正面で喜ぶ",rest:"置いた家具で休む",ball:"ボール遊び"}:{walk:"散歩",rest:"休む",study:"机で勉強",ball:"ボール遊び"};
 return <div ref={beachScene} className="buddy-verified-motion" data-motion-mode={mode}>
  <div className="buddy-verified-canvas" style={{aspectRatio:mode==="cat"||mode==="okupon-v2"?"820/480":"650/433"}}>
   <iframe title={mode==="cat"?"白猫の連続原画":"基本オクポンの連続原画"} ref={iframe} src={src} onLoad={()=>message("hello")} loading="eager"/>
   {!ready&&<span className="buddy-verified-loading" role="status">原画を読み込んでいます</span>}
  </div>
  {friends.length>0&&<div className="buddy-verified-visitors" aria-label="遊びに来た仲間"><span>遊びに来た仲間</span>{friends.map(f=><div key={f}><BuddyPortrait id={f} outfit="basic" age={0}/><small>{buddyInfo(f).name}</small></div>)}</div>}
  <div className="buddy-room-care" role="group" aria-label="確認済みの動き">
   <button type="button" disabled={!ready} aria-pressed={auto} onClick={()=>{const on=!auto;setAuto(on);message("auto",{enabled:on})}}>{auto?"自由行動 ON":"自由行動 OFF"}</button>
   <button type="button" disabled={!ready} onClick={()=>{setAuto(false);message("auto",{enabled:false})}}>停止</button>
   {Object.entries(names).filter(([g])=>actions.includes(g)).map(([g,label])=><button key={g} type="button" onClick={()=>message("act",{goal:g})}>{label}</button>)}
  </div>
  {mode==="cat"&&<small className="buddy-verified-note">「いっしょに勉強」から今日の5問へ進めます。</small>}
  {mode==="okupon-v2"&&<small className="buddy-verified-note">置いてある家具に対応した動きだけが表示されます。</small>}
 </div>;
}
