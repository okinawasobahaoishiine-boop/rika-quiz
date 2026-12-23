// DOT motion enhancement: no changes to learning or pet state keys.
let dotPetMotionPromise=null;
function dotPetMotionLoad(){
 if(typeof window.startWhite==="function"&&typeof window.startFamily==="function")return Promise.resolve();
 if(!dotPetMotionPromise){
  const add=src=>new Promise((resolve,reject)=>{const el=document.createElement("script");el.src=src;el.onload=resolve;el.onerror=reject;document.head.appendChild(el)});
  dotPetMotionPromise=add("preview/family/skeleton.js?v=20261223-dot1").then(()=>add("preview/reef-cat-motion-engine.js?v=20261223-cat-precision1")).catch(e=>{dotPetMotionPromise=null;throw e});
 }
 return dotPetMotionPromise;
}
function DotPetRoomScene({s,id,beachScene,beachTask,arrived,status,react,beachAction,forceMotionPreview=false,children}){
 const [loaded,setLoaded]=React.useState(false),[failed,setFailed]=React.useState(false);
 const species=buddySpecies(id),appearance=buddyEvoAppearance(s),ref=React.useRef(null);
 const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 const inspection=forceMotionPreview&&BUDDY_TEST_MODE;
 const supported=["cat","dog","dragon","shisa","robot","deforme"].includes(species)&&(!appearance||inspection)&&(!reduced||inspection);
 const enabled=supported&&loaded&&!failed;
 const parts=s.partsMode?(s.partWear||{}):null;
 React.useEffect(()=>{if(!supported)return;let canceled=false;setFailed(false);dotPetMotionLoad().then(()=>{if(!canceled)setLoaded(true)}).catch(()=>{if(!canceled)setFailed(true)});return()=>{canceled=true}},[supported,species]);
 React.useEffect(()=>{
  if(!enabled||!ref.current)return;
  const canvas=ref.current;delete canvas.dataset.ready;delete canvas.dataset.motion;delete canvas.dataset.action;
  let stop=null,timeout=null;
  try{stop=(species==="cat"?window.startWhite:window.startFamily)(canvas,{id:species,stage:buddyEvoLevel(s),parts,outfit:s.outfit,prop:s.prop});timeout=setTimeout(()=>{if(canvas.dataset.ready!=="1")setFailed(true)},12000)}
  catch(e){setFailed(true)}
  return()=>{clearTimeout(timeout);if(typeof stop==="function")stop()}
 },[enabled,species,buddyEvoLevel(s),JSON.stringify(parts),s.outfit,s.prop,inspection]);
 const ask=k=>{if(ref.current?.player)ref.current.player.request(k)};
 React.useEffect(()=>{
  if(!enabled||!beachTask||!ref.current)return;
  const kind=({ball:"play",desk:"study",study:"study",cushion:species==="cat"?"sleep":"rest",mat:species==="cat"?"curl":"rest",sofa:species==="cat"?"sleep":"rest",bench:"rest"})[beachTask.kind]||"rest";
  let started=false,elapsed=0,requested=false;
  const t=setInterval(()=>{
   const c=ref.current;if(!c){clearInterval(t);return}elapsed+=100;
   if(c.dataset.ready==="1"&&!requested){ask(kind);requested=true}
   if(requested){
    const mode=c.dataset.action||c.dataset.mode,pose=c.dataset.motion;
    if(mode===kind)started=true;
    if(started&&["front","FrontIdle","Sit","Curl","Sleep","Swipe"].includes(pose)&&elapsed>1200){clearInterval(t);arrived(beachTask)}
   }
   if(elapsed>18000){clearInterval(t);if(started)arrived(beachTask)}
  },100);
  return()=>clearInterval(t)
 },[enabled,beachTask?.seq]);
 React.useEffect(()=>{if(enabled&&["praise","pat"].includes(status.action))ask("praise")},[enabled,status.n]);
 if(!enabled)return children;
 const friends=[...new Set((s.friends||[]).map(buddySpecies))].filter(f=>f!==species).slice(0,2);
 return <div ref={beachScene} className="buddy-motion-upgrade" style={{position:"relative",maxWidth:650,margin:"auto"}}>
  {inspection&&appearance&&<p className="text-sm" role="status" style={{padding:"6px 10px",borderRadius:8,background:"#e5eff1",fontWeight:700}}>以前の動作モデルを表示中（進化イラストとは別の姿）</p>}
  <div style={{position:"relative",overflow:"hidden",borderRadius:20}}>
   <button type="button" aria-label={buddyInfo(id).name+"をなでる"} onClick={e=>{
    const rect=ref.current?.getBoundingClientRect();if(rect&&s.prop&&e.detail>0){
     const x=(e.clientX-rect.left)*650/rect.width,y=(e.clientY-rect.top)*433/rect.height;
     const boxes={mat:[215,310,435,433],cushion:[68,288,246,411],ball:[102,330,158,386],desk:[462,222,613,414],bench:[455,180,620,405],sofa:[20,175,228,410]};
     const a=boxes[s.prop];if(a&&x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]){beachAction(s.prop);return}
    }
    react(buddyActionSay(id,"pat","なでてくれてありがとう！"),"pat")
   }} style={{display:"block",padding:0,width:"100%",overflow:"hidden",border:0,borderRadius:20,background:"#f4e6c6"}}>
    <canvas ref={ref} className="dot-pet-canvas" width="650" height="433" style={{display:"block",width:"100%",height:"auto"}}/>
   </button>
   {friends.length>0&&<div aria-label="遊びに来た仲間" style={{position:"absolute",inset:0,pointerEvents:"none"}}>{friends.map((f,i)=><BuddyBeachActor id={f} outfit="basic" age={0} lane={i+1} key={f}/>)}</div>}
  </div>
  <div className="buddy-room-care" role="group" aria-label="相棒の動き">
   <button type="button" onClick={()=>ask("walk")}>散歩</button>
   <button type="button" onClick={()=>ask(species==="cat"?"curl":"rest")}>{species==="cat"?"丸まる":"休む"}</button>
   <button type="button" onClick={()=>ask("study")}>勉強する</button>
   <button type="button" onClick={()=>ask("praise")}>喜ぶ</button>
   {species==="cat"&&<><button type="button" onClick={()=>ask("look")}>見回す</button><button type="button" onClick={()=>ask("meow")}>鳴く</button><button type="button" onClick={()=>ask("trot")}>小走り</button><button type="button" onClick={()=>ask("run")}>走る</button><button type="button" onClick={()=>ask("sleep")}>寝る</button></>}
   {s.prop==="ball"&&<button type="button" onClick={()=>ask("play")}>ボール</button>}
  </div>
 </div>;
}
