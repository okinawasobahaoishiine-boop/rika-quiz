const BUDDY_DIALOGUE={
  home:["今日は何する？ 迷ったら5問だけ、やってみよう。","先に問題を解く？ それとも解説を見る？","昨日の問題、答えを見ずに思い出せる？","気になる「なぜ？」をひとつ見つけよう。","前に間違えた単元を、今日はひとつだけ。"],
  questions:["気になる単元から選んでね。","迷ったら、学校で今やっているところから。","前に間違えた単元もいいね。","今日はどの分野を得意にする？"],
  ready:["準備ができたら始めよう。","自分のペースでいこう。","まずは最初の1問から。"],
  quiz:["問題文を最後まで読んでみて。","あわてず、一問ずつ。","どこが手がかりになるかな？","図があるときは、何を表しているか見てみよう。"],
  result:["おつかれさま！ 気になる問題をひとつ見直そう。","間違えた問題は、次は答えを隠して解いてみよう。","覚えたことを一つ、言葉にしてみよう。","少し間をあけてから解き直すのもいいね。"],
  room:["ここがぼくのすみかだよ。","遊びに来てくれてうれしい。","今日はのんびりしていく？","どんな服にしようかな？"],
  explanations:["今日はどんな「なぜ？」を見に行く？","図を見てから、理由を自分の言葉で言ってみよう。","答えだけじゃなく、なぜそうなるかも見ていこう。"],
  profile:["こんにちは。いっしょに理科をやろう！","はじめまして。今日はどんな発見があるかな？"],
  records:["前の自分と比べてみよう。","できるようになった問題は何かな？"],
  other:["ひとつずつ確かめていこう。","気になったところから見ていこう。"],
  tap:["見に来てくれてうれしい！","うまくいかない日も、また一緒にやろう。","あわてなくて大丈夫だよ。"]
};
const BUDDY_OKU={
  home:["迷ったら5問。まず1問、解いてみよう。","昨日の理科、答えを閉じて説明できる？","なんでそうなる？ 今日はその『なんで』をひとつ持って帰ろう。","覚えたつもりか、答えを見ないで確かめてみよう。","理科は暗記だけじゃない。今日は理由まで見つけよう。"],
  questions:["何ができて、どこで止まるか。今日はそこを見つけよう。","まず自力で1問。そのあと解説を見よう。","苦手が分かったら、それは次にやることが決まったってこと。"],
  ready:["よし、最初の1問からいこう。","急がなくていい。まず条件を見よう。"],
  quiz:["答えを選ぶ前に、『なぜ？』を一言で。","図を見て、変わったものと変わってないものを分けてみよう。","まず、自分の考えをひとつ持ってみよう。"],
  result:["丸の数だけじゃなく、次に自力で解けるかが大事。","間違えた1問を選んで、解説を閉じてもう一回。","今日の『そういうことか』をひとつ思い出してみよう。"],
  room:["ここでは一息。勉強は逃げないからな。","よく来たね。今日の理科で何が面白かった？","服を変える？ それとも、ちょっと休む？"],
  explanations:["『何が起きたか』だけじゃなく『なぜ』まで見よう。","図の矢印は、何が動いているかを教えてくれるよ。"],
  tap:["あとで1問、何も見ずに思い出そう。","今日は昨日より1つわかれば十分。"]
};
const BUDDY_DIAL_KEY="rikaQuizPreview:buddyDialogue:";
const buddySide=(raw)=>raw==="buddy-room"?"room":raw in BUDDY_DIALOGUE?raw:raw?.endsWith("-explanation")?"explanations":"other";
function buddySay(id,scene,channel){
 const key=buddySide(scene), staff=id==="deforme"||id==="real", bank=(staff&&BUDDY_OKU[key])||BUDDY_DIALOGUE[key];
 const tag=BUDDY_DIAL_KEY+channel+":"+id+":"+key;
 let prev=-1;try{prev=Number(localStorage.getItem(tag)??-1);}catch{}
 const i=Number.isInteger(prev)?(prev+1)%bank.length:0;
 try{localStorage.setItem(tag,String(i));}catch{}
 return bank[i<0?0:i];
}
function useBuddyState(){
  const [state,setState]=useState(buddyCurrent);
  React.useEffect(()=>{
    const changed=e=>setState(e.detail);
    const storage=e=>{if(e.key===BUDDY_SAVE)setState(buddyCurrent());};
    window.addEventListener(BUDDY_UPDATED,changed);window.addEventListener("storage",storage);
    return ()=>{window.removeEventListener(BUDDY_UPDATED,changed);window.removeEventListener("storage",storage);};
  },[]);
  return state;
}
function useBuddySpeech(id,scene,channel){
  const [line,setLine]=useState("");
  React.useEffect(()=>{
    const next=()=>setLine(buddySay(id,scene,channel));
    next();
    if(["home","questions","buddy-room"].includes(scene)){
      const timer=setInterval(()=>{if(!document.hidden)next();},scene==="home"?32000:45000);
      return ()=>clearInterval(timer);
    }
  },[id,scene,channel]);
  return [line,setLine];
}
const buddyInfo=id=>BUDDY_IMAGES.find(o=>o.id===id)||BUDDY_IMAGES[0];
// Each row measures three portrait cells, at the head, shoulder, hips and neck.
// Entries [x,y,width,height] are in percent of the native square, not page pixels.
const BUDDY_PART_FIT={
 dragon:[[[57,49,29,12],[51,65,38,23],[51,80,37,18],[56,57,24,13]],[[64,46,32,13],[59,66,35,27],[46,80,33,18],[67,57,25,16]],[[61,36,29,12],[62,64,36,34],[50,80,34,20],[62,50,24,17]]],
 deforme:[[[49,47,35,14],[50,72,34,23],[50,87,40,16],[50,65,27,11]],[[50,33,34,14],[49,65,26,24],[48,82,29,22],[49,54,22,11]],[[50,25,34,13],[50,60,36,25],[50,82,34,21],[50,49,21,11]]],
 real:[[[49,45,27,10],[49,70,29,24],[49,86,43,16],[49,62,21,11]],[[49,22,17,8],[49,48,24,25],[49,73,23,30],[49,36,17,9]],[[49,15,18,7],[49,45,32,27],[49,76,28,33],[49,29,18,10]]],
 cat:[[[60,64,26,11],[56,81,30,15],[51,89,27,12],[62,72,21,11]],[[59,45,28,12],[51,69,39,24],[46,83,42,16],[61,59,23,13]],[[65,34,26,13],[59,64,32,32],[53,81,43,18],[65,50,26,14]]],
 dog:[[[55,73,25,10],[42,83,31,13],[33,88,28,10],[57,81,19,9]],[[65,46,28,12],[50,68,40,23],[42,83,37,16],[57,59,23,13]],[[59,27,31,12],[56,58,36,29],[52,79,39,17],[59,41,27,14]]],
 shisa:[[[55,62,33,12],[53,76,33,16],[53,86,42,12],[55,70,22,11]],[[60,49,34,12],[55,70,43,20],[52,83,43,16],[58,61,26,12]],[[66,41,36,12],[57,66,41,25],[55,80,42,16],[63,52,27,13]]],
 robot:[[[51,80,34,11],[50,90,31,10],[49,94,36,8],[55,86,18,8]],[[49,54,30,11],[50,73,34,17],[48,86,38,16],[51,64,22,11]],[[46,46,31,12],[49,66,38,19],[50,85,37,19],[49,56,24,11]]]
};
function BuddyPartShape({slot,value}){
 const alternate=["rose","denim","sun","medal"].includes(value);
 if(slot==="top")return <><path d="M25 13 39 8Q50 24 62 8L76 13 89 32 77 43 73 39 75 67Q50 76 25 67L27 40 22 43 10 32Z" fill={alternate?"#ba776b":"#47877c"}/><path d="M39 10Q48 33 62 10 M50 27v41 M31 51h11m17 0h11" fill="none" stroke="#e7d4a6"/></>;
 if(slot==="pants")return <><path d="M14 13Q50 18 86 13L91 58 59 63 50 42 41 63 9 58Z" fill={alternate?"#58708b":"#b49463"}/><path d="M14 22q36 6 72 0M18 32l13-6m51 6-13-6M50 22v19M13 53l22 4m30 0 22-4" fill="none" stroke="#eee0c2"/></>;
 if(slot==="glasses")return <><path d="M2 26 H98M41 37Q50 31 59 37" fill="none" strokeWidth="6"/>{[23,77].map(x=><ellipse key={x} cx={x} cy="40" rx="21" ry="26" fill={alternate?"#6e4934":"#c2e2dc"} fillOpacity={alternate?".8":".34"} strokeWidth="5"/>)}<path d="M15 28l11-7m43 7 11-7" stroke="#fcf1db"/></>;
 return alternate?<><path d="M16 12Q50 72 84 12" fill="none" stroke="#9d713b" strokeWidth="5"/><circle cx="50" cy="55" r="18" fill="#d7ad67"/><path d="M45 55h10m-5-6v13" stroke="#fff0b5"/></>:<><path d="M8 19Q49 33 89 14L83 37Q68 53 54 41L66 67 48 70 35 40Q20 38 10 34Z" fill="#bf7162"/><path d="M16 30Q48 43 81 25" stroke="#f4beaa" fill="none"/></>;
}
function BuddyParts({id,age,parts}){
 const slots=["glasses","top","pants","accessory"];
 return <svg className="buddy-part-layers" viewBox="0 0 100 100" aria-hidden="true" data-parts={slots.filter(k=>parts[k]).join(" ")}>{[2,1,0,3].map(i=>{
 const slot=slots[i],value=parts[slot];if(!value)return null;
 const [x,y,w,h]=(BUDDY_PART_FIT[id]||BUDDY_PART_FIT.dragon)[age][i];
 return <g key={slot} transform={`translate(${x-w/2} ${y-h/2}) scale(${w/100} ${h/80})`} stroke="#4d453a" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"><BuddyPartShape slot={slot} value={value}/></g>;
 })}</svg>;
}
function BuddyWardrobeParts({s,id,age,balance}){
 const [slot,setSlot]=useState("top"),[preview,setPreview]=useState(undefined);
 const active=s.partsMode?s.partWear||{}:{};
 const shown=preview===undefined?active:{...active,[slot]:preview};
 const current=active[slot]||null;
 const group=BUDDY_PARTS[slot];
 const cost=preview&&!(s.partOwned||[]).includes(slot+":"+preview)?group.items.find(i=>i[0]===preview)?.[2]||0:0;
 return <section className="buddy-part-shop">
 <div className="buddy-wardrobe-portrait"><BuddyPortrait id={id} outfit="basic" parts={shown} age={age}/><p role="status">{preview===undefined?"部位ごとに組み合わせられます。":"試着中。チケットはまだ使いません。"}</p></div>
 <div className="buddy-part-tabs" role="group" aria-label="着せ替える部位">{Object.keys(BUDDY_PARTS).map(k=><button type="button" key={k} aria-pressed={slot===k} onClick={()=>{setSlot(k);setPreview(undefined)}}>{BUDDY_PARTS[k].name}</button>)}</div>
 <div className="buddy-part-options" role="group" aria-label={group.name+"の試着"}>{[[null,"外す",0],...group.items].map(([k,label,price])=><button type="button" key={k||"off"} aria-pressed={(preview===undefined?current:preview)===k} onClick={()=>setPreview(k)}><b>{label}</b><small>{current===k?(k?"着用中":"つけていない"):!k||!price?"無料":(s.partOwned||[]).includes(slot+":"+k)?"持っている":"チケット"+price+"枚"}</small></button>)}</div>
 {preview!==undefined&&<div className="buddy-confirm"><button type="button" disabled={cost>balance} onClick={()=>{buddyDispatch({type:"wear-part",slot,id:preview});setPreview(undefined)}}>{!preview?"外す":cost?"チケット1枚で手に入れて着る":"この部位を着替える"}</button><button type="button" onClick={()=>setPreview(undefined)}>試着をやめる</button></div>}
 </section>;
}
function BuddyPortrait({id,outfit=null,parts=null,age=0,animate=false}) {
 if(!id)return <span className="buddy-egg" aria-hidden="true">🥚</span>;
 const pet=buddyInfo(id);
 if(!outfit)return <img className="buddy-mini-art" src={pet.src} width="128" height="128" alt="" decoding="async" />;
 const row=parts?0:Math.max(0,BUDDY_CLOTHES.findIndex(o=>o[0]===outfit));
 return <span aria-hidden="true" className={"buddy-dressed-art"+(animate?" buddy-room-react":"")} data-pet-look={id+":"+outfit+":"+age} style={{
   backgroundImage:"url(pet-assets/"+pet.id+".webp?v=20261222-closet1)",
   backgroundPosition:(age*50)+"% "+(row*20)+"%"
 }}>{parts&&<BuddyParts id={id} age={age} parts={parts}/>}</span>;
}
function ScienceBuddy({screen}) {
  const state=useBuddyState(),id=state.starter;
  const [line,setLine]=useBuddySpeech(id||"none",screen,"dock");
  const [noVoice,setNoVoice]=useState(false);
  const note=line||"いっしょに理科をやろう。";
  const utter=React.useRef(null);
  const cancelVoice=()=>{if(utter.current){window.speechSynthesis?.cancel();utter.current=null;}};
  React.useEffect(()=>{setNoVoice(false);cancelVoice();},[screen,id]);
  React.useEffect(()=>()=>cancelVoice(),[]);
  const tap=()=>{setNoVoice(false);setLine(buddySay(id||"none","tap","tap"));};
  const speak=()=>{
    const s=window.speechSynthesis;
    if(!s||!window.SpeechSynthesisUtterance){setNoVoice(true);return;}
    const voices=s.getVoices();
    const jp=voices.find(v=>v.localService&&/^ja(?:[-_]|$)/i.test(v.lang));
    if(!jp){setNoVoice(true);return;}
    setNoVoice(false);cancelVoice();
    const u=new SpeechSynthesisUtterance(line||note);
    u.lang="ja-JP";u.voice=jp;u.rate=.9;u.pitch=1.04;
    u.onend=()=>{if(utter.current===u)utter.current=null;};
    u.onerror=e=>{if(utter.current===u){utter.current=null;if(!["canceled","interrupted"].includes(e.error))setNoVoice(true);}};
    utter.current=u;s.speak(u);
  };
  return <div className="study-buddy" aria-label="理科の相棒">
    <button type="button" className="study-buddy-pet" aria-label={(id?buddyInfo(id).name:"たまご")+"に話しかける"} onClick={tap}>
      <BuddyPortrait id={id} outfit={state.outfit} parts={state.partsMode?(state.partWear||{}):null} age={buddyShownAge(state)} />
    </button>
    <p className="study-buddy-line" aria-live="polite">{noVoice?"この端末で使える日本語音声が見つかりません。":note}</p>
    <button className="study-buddy-icon" type="button" onClick={speak} aria-label="相棒の声を聞く" title="相棒の声を聞く">声</button>
  </div>;
}
function ScienceBuddyWelcome({onDaily,onRoom}){
  const s=useBuddyState(),id=s.starter;
  const [line]=useBuddySpeech(id||"none","home","guide");
  return <div className="buddy-welcome">
    <button type="button" className="buddy-welcome-portrait" onClick={onRoom} aria-label={id?buddyInfo(id).name+"のすみかへ":"たまごから最初の相棒を迎える"}>
      <BuddyPortrait id={id} outfit={s.outfit} parts={s.partsMode?(s.partWear||{}):null} age={buddyShownAge(s)} />
    </button>
    <div className="buddy-welcome-bubble">
      <span className="buddy-eyebrow">{id?buddyInfo(id).name+"からのひとこと":"相棒と理科を始めよう"}</span>
      <h2>今日は何する？</h2>
      <p>{line}</p>
    </div>
    <div className="buddy-welcome-actions">
      <button type="button" onClick={onDaily}>今日の5問</button>
      <button type="button" onClick={onRoom}>{id?"相棒のすみか":"相棒を迎える"}</button>
    </div>
  </div>;
}
function BuddyFurnitureArt({id}){
 if(id==="mat")return <svg className="buddy-prop" viewBox="0 0 120 55" aria-hidden="true"><ellipse cx="58" cy="44" rx="55" ry="9" fill="#755237" opacity=".23"/><path d="M8 17Q60 7 109 18L115 40Q67 53 5 42Z" fill="#cda671" stroke="#88603d" strokeWidth="2"/><path d="M12 26q52 -12 98 0m-99 9q51 -10 101 -1" fill="none" stroke="#f3d9a7" strokeWidth="4"/></svg>;
 if(id==="cushion")return <svg className="buddy-prop" viewBox="0 0 120 55" aria-hidden="true"><ellipse cx="58" cy="44" rx="55" ry="9" fill="#755237" opacity=".25"/><path d="M12 35Q4 17 21 11Q61 1 101 11Q116 24 108 43Q62 53 12 42Z" fill="#83a99b" stroke="#567b70" strokeWidth="2"/><path d="M17 31q42-16 86-3m-86 8q42-16 86-3" fill="none" stroke="#b4caba" strokeWidth="2"/></svg>;
 return <svg className="buddy-prop buddy-prop-ball" viewBox="0 0 55 55" aria-hidden="true"><ellipse cx="28" cy="46" rx="21" ry="7" fill="#755237" opacity=".23"/><circle cx="28" cy="24" r="19" fill="#c7745a" stroke="#834b3d" strokeWidth="2"/><path d="M11 20q18-12 32 15M24 5q10 18 5 38" fill="none" stroke="#efd8a4" strokeWidth="4"/><ellipse cx="20" cy="12" rx="6" ry="3" fill="#fff3d9" opacity=".55"/></svg>;
}
// The painted portraits stay intact. Moving actors follow small grounded hops;
// the artwork, wardrobe and points are never rewritten by the scene.
const BUDDY_BEACH_ROUTES=[
 [[.47,.79],[.25,.75],[.35,.87],[.64,.88],[.76,.80],[.58,.75]],
 [[.73,.58],[.82,.62],[.68,.65],[.58,.58]],
 [[.24,.57],[.15,.63],[.29,.65],[.42,.59]],
];
const BUDDY_BEACH_SPOTS={ball:[.74,.72],cushion:[.47,.74],mat:[.47,.75],study:[.36,.73]};
const BUDDY_BEACH_LINES={
 ball:"ボール、ころころ！",cushion:"ふかふか。少しひと休み。",mat:"マットの上は気持ちいいな。",study:"ノートを開いたよ。いっしょに理科をやろう。"
};
function BuddyBeachBook(){
 return <svg viewBox="0 0 80 48" aria-hidden="true"><ellipse cx="39" cy="37" rx="35" ry="6" fill="#927551" opacity=".24"/><path d="M5 10Q22 4 40 13Q59 4 75 10L72 35Q55 31 40 39Q23 30 8 35Z" fill="#709f98" stroke="#49675f" strokeWidth="2"/><path d="M8 9Q23 4 40 12Q57 4 72 9L69 31Q54 28 40 35Q24 28 11 31Z" fill="#fff2d5" stroke="#8b7c5e" strokeWidth="1.6"/><path d="M40 12V35M15 14q12-1 19 3m-18 2q12-1 18 3m-17 2q10-1 17 3m12-9q10-4 19-3m-19 8q10-4 18-3m-18 8q9-4 17-3" fill="none" stroke="#a79b81" strokeWidth="1.4"/></svg>;
}
function BuddyBeachActor({id,outfit,parts=null,age,lane=0,task,onArrive,onPat,reaction=0,excited=false}){
 const ref=React.useRef(null),lift=React.useRef(null),shadow=React.useRef(null);
 const input=React.useRef({}),pauseUntil=React.useRef(0);
 input.current={task,onArrive};
 React.useEffect(()=>{if(reaction)pauseUntil.current=performance.now()+1350;},[reaction]);
 React.useEffect(()=>{
  const actor=ref.current, scene=actor.parentElement, route=BUDDY_BEACH_ROUTES[lane];
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  let [x,y]=route[0], next=1, seenTask=0, waiting=950+lane*580, hold=0, move=null, pending=null;
  let t0=null, raf=0, visible=true, w=scene.clientWidth, h=scene.clientHeight;
  const draw=(hop=0,lean=0)=>{
    actor.style.transform="translate3d("+Number((x*w).toFixed(2))+"px,"+Number((y*h).toFixed(2))+"px,0)";
    lift.current.style.transform="translateY("+(-hop).toFixed(2)+"px) rotate("+lean.toFixed(2)+"deg)";
    shadow.current.style.opacity=String(.45-hop*.019);
  };
  const stop=()=>{cancelAnimationFrame(raf);raf=0;t0=null;};
  const start=()=>{if(visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);};
  const resize=new ResizeObserver(()=>{w=scene.clientWidth;h=scene.clientHeight;if(!raf)draw();});
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else stop();});
  function tick(now){
   raf=0;const dt=t0===null?0:Math.min(32,now-t0);t0=now;
   const current=input.current.task;
   if(current?.seq && current.seq!==seenTask){seenTask=current.seq;pending=current;hold=0;waiting=0;}
   if(media.matches){
    if(pending){const spot=BUDDY_BEACH_SPOTS[pending.kind];if(spot)[x,y]=spot;input.current.onArrive?.(pending);pending=null;}
    move=null;draw();start();return;
   }
   if(!move && (pending||now>=pauseUntil.current)){
    if(pending||((hold=Math.max(0,hold-dt))===0&&(waiting=Math.max(0,waiting-dt))===0)){
      const target=pending, [tx,ty]=target?BUDDY_BEACH_SPOTS[target.kind]:route[next++%route.length];
      const dist=Math.hypot((tx-x)*w,(ty-y)*h);
      const hops=Math.max(1,Math.ceil(dist/(lane?16:18)));
      move={x,y,tx,ty,target,ms:0,duration:hops*(lane?380:415),hops};pending=null;
    }
   }
   if(move){
    move.ms=Math.min(move.duration,move.ms+dt);const p=move.ms/move.duration;
    const piece=p*move.hops, completed=Math.floor(piece), phase=piece-completed, air=Math.min(1,Math.max(0,(phase-.09)/.82));
    const smooth=air*air*(3-2*air), pos=Math.min(1,(completed+smooth)/move.hops);
    x=move.x+(move.tx-move.x)*pos;y=move.y+(move.ty-move.y)*pos;
    const hop=Math.sin(Math.PI*air);draw(hop*(lane?5:8),Math.sign(move.tx-move.x)*hop*2.4);
    if(p===1){
     if(move.target&&!pending){input.current.onArrive?.(move.target);hold=move.target.kind==="study"?6800:4700;}
     move=null;waiting=lane?1050:980;
    }
   }else draw();
   start();
  }
  actor.style.opacity="1";draw();resize.observe(scene);observer.observe(scene);
  document.addEventListener("visibilitychange",start);start();
  return()=>{stop();resize.disconnect();observer.disconnect();document.removeEventListener("visibilitychange",start);};
 },[id,lane]);
 return <div className={"buddy-beach-actor lane-"+lane} ref={ref} data-roam-actor={id}>
   <span className="buddy-beach-shadow" ref={shadow} aria-hidden="true"/>
   <div className="buddy-beach-lift" ref={lift}>
    {lane===0?<button type="button" className="buddy-room-pet" aria-label={buddyInfo(id).name+"をなでる"} onClick={onPat}>
      <BuddyPortrait key={age+":"+reaction} id={id} outfit={outfit} parts={parts} age={age} animate={reaction>0}/>
      {excited&&<span key={reaction} className="buddy-room-heart" aria-hidden="true">♥</span>}
    </button>:<BuddyPortrait id={id} outfit={outfit} parts={parts} age={age}/>}
   </div>
 </div>;
}
function ScienceBuddyRoom({onDaily}){
  const {goBack}=React.useContext(ScienceNavigation);
  React.useLayoutEffect(()=>{window.scrollTo(0,0);},[]);
  const s=useBuddyState(),id=s.starter,pet=buddyInfo(id),age=buddyShownAge(s),realAge=buddyAge(s),balance=buddyBalance(s);
  const [tab,setTab]=useState("すみか"),[pending,setPending]=useState(null);
  const [wardrobeMode,setWardrobeMode]=useState("parts");
  const [fitting,setFitting]=useState(null),[status,setStatus]=useState({n:0,line:"来てくれてうれしい！"});
  const [beachTask,setBeachTask]=useState(null),[behavior,setBehavior]=useState(null),[hasStudy,setHasStudy]=useState(false);
  const requestNo=React.useRef(0), behaviorTimer=React.useRef(null), beachScene=React.useRef(null);
  React.useEffect(()=>()=>clearTimeout(behaviorTimer.current),[]);
  const [starterLine]=useBuddySpeech(id||"none","buddy-room","room");
  const react=(line)=>setStatus(v=>({n:v.n+1,line,happy:true}));
  const changeTab=t=>{setPending(null);setFitting(null);setBeachTask(null);setBehavior(null);setHasStudy(false);clearTimeout(behaviorTimer.current);setTab(t);};
  const beachAction=kind=>{
    if(kind==="study")setHasStudy(true);
    if(kind===behavior)return;
    clearTimeout(behaviorTimer.current);setBehavior(null);
    setBeachTask({kind,seq:++requestNo.current});
    const scene=beachScene.current;
    if(scene&&scene.getBoundingClientRect().bottom<innerHeight*.38)
      scene.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    setStatus(v=>({...v,happy:false,line:kind==="study"?"勉強する場所に行くね。":"あっちに行ってみるね。"}));
  };
  const arrived=task=>{
    if(task.seq!==requestNo.current)return;
    setBehavior(task.kind);
    setStatus(v=>({...v,line:BUDDY_BEACH_LINES[task.kind]}));
    behaviorTimer.current=setTimeout(()=>{
      setBehavior(null);
      setStatus(v=>({...v,line:"もう少し、すみかを散歩しようかな。"}));
    },task.kind==="study"?6500:4350);
  };
  const announce=()=>id&&react(buddySay(id,"tap","room-tap"));
  if(!id) return <section className="buddy-room">
    <header className="buddy-room-header"><div><span className="buddy-eyebrow">最初の相棒</span><h1>どの子を迎える？</h1></div><button type="button" onClick={goBack}>← 戻る</button></header>
    <p>最初に決めた子は、ずっとあなたの相棒です。あとで仲間が増えても、交代はしません。</p>
    <div className="buddy-pet-grid" role="group" aria-label="最初の相棒の候補">
      {BUDDY_IMAGES.map(o=><button key={o.id} type="button" aria-pressed={pending===o.id} onClick={()=>setPending(o.id)}><BuddyPortrait id={o.id} />{o.name}</button>)}
    </div>
    {pending&&<div className="buddy-confirm"><p><b>{buddyInfo(pending).name}</b>を迎えますか？　決めたあとで別の子には変更できません。</p><div>
      <button type="button" onClick={()=>{buddyDispatch({type:"start",id:pending});setPending(null);react("今日からよろしくね！");}}>この子に決める</button>
      <button type="button" onClick={()=>setPending(null)}>まだ選ぶ</button>
    </div></div>}
  </section>;
  return <section className="buddy-room">
    <header className="buddy-room-header"><div><span className="buddy-eyebrow">{pet.name}・{BUDDY_AGES[age]}</span><h1>相棒のすみか</h1></div><button type="button" onClick={goBack}>← 戻る</button></header>
    <div className="buddy-ticketbar"><b>満点チケット {balance}枚</b><span>一問一答の練習・テストで満点を取るたび＋1枚</span></div>
    <div className="buddy-room-tabs" role="group" aria-label="相棒のメニュー">
      {["すみか","着せ替え","家具","仲間","日記"].map(t=><button key={t} aria-pressed={tab===t} type="button" onClick={()=>changeTab(t)}>{t}</button>)}
    </div>
    {tab==="すみか"&&<>
      <div className="buddy-room-scene" ref={beachScene}>
        <img className="buddy-room-bg" src="pet-habitat.jpg?v=20261222-guide" alt="" width="650" height="433" />
        {s.prop&&<button type="button" className={"buddy-beach-prop prop-"+s.prop+(behavior===s.prop?" is-playing":"")} aria-label={BUDDY_PROPS.find(o=>o[0]===s.prop)[1]+"で遊ぶ"} onClick={()=>beachAction(s.prop)}><BuddyFurnitureArt id={s.prop}/></button>}
        {behavior==="study"&&<div className="buddy-beach-book"><BuddyBeachBook/></div>}
        {behavior==="cushion"&&<span className="buddy-beach-rest" aria-hidden="true">Z z</span>}
        {s.friends.slice(0,2).map((f,i)=><BuddyBeachActor id={f} outfit="basic" age={0} lane={i+1} key={f}/>)}
        <BuddyBeachActor id={id} outfit={s.outfit} parts={s.partsMode?(s.partWear||{}):null} age={age} task={beachTask} onArrive={arrived} onPat={()=>react("なでてくれてありがとう！")} reaction={status.n} excited={status.happy}/>
      </div>
      <p role="status" className="buddy-room-message"><b>{pet.name}</b>「{status.n||beachTask?status.line:starterLine||status.line}」</p>
      <div className="buddy-room-care" role="group" aria-label="相棒とふれあう">
        <button type="button" onClick={()=>react("もう一回なでてくれる？")}>なでる</button>
        <button type="button" onClick={()=>react(id==="deforme"||id==="real"?"照れるじゃないか。次の1問もいこう。":"えへへ。いっしょにがんばろうね！")}>ほめる</button>
      </div>
      <div className="buddy-room-care" role="group" aria-label="すみかでの行動">
        <button type="button" onClick={()=>s.prop?beachAction(s.prop):changeTab("家具")}>{s.prop?"家具で遊ぶ":"家具を置く"}</button>
        <button type="button" onClick={()=>beachAction("study")}>いっしょに勉強</button>
      </div>
      {hasStudy&&<button type="button" onClick={onDaily}>今日の5問に進む</button>}
      <div className="buddy-confirm">
        <b>成長を試す（テスト版）</b>
        <p role="status">いまの姿：{BUDDY_AGES[age]}{s.testAge!=null?"（おためし）":""}</p>
        <p>問題を解かずに、同じ相棒の成長を試せます。満点回数やチケットは変わりません。</p>
        <button type="button" disabled={age===2} onClick={()=>{buddyDispatch({type:"test-grow"});react("見て、少し大きくなったよ！");}}>{age===2?"大人まで成長しました":BUDDY_AGES[age+1]+"に成長させる"}</button>
        {s.testAge!=null&&<button type="button" onClick={()=>{buddyDispatch({type:"test-grow-reset"});react("いつもの姿に戻ったよ。");}}>実際の成長に戻す</button>}
      </div>
    </>}
    {tab==="着せ替え"&&<>
    <div className="buddy-part-tabs" role="group" aria-label="衣装の選び方"><button type="button" aria-pressed={wardrobeMode==="parts"} onClick={()=>setWardrobeMode("parts")}>部位ごとに選ぶ</button><button type="button" aria-pressed={wardrobeMode==="set"} onClick={()=>setWardrobeMode("set")}>全身コーデ</button></div>
    {wardrobeMode==="parts"?<BuddyWardrobeParts s={s} id={id} age={age} balance={balance}/>:<>
      <div className="buddy-wardrobe-portrait"><BuddyPortrait id={id} outfit={fitting||s.outfit} age={age}/><p>{fitting?"試着中。まだチケットは使いません。":"今の服： "+BUDDY_CLOTHES.find(o=>o[0]===s.outfit)?.[1]}</p></div>
      <div className="buddy-wardrobe-grid" role="group" aria-label="衣装を試着">
        {BUDDY_CLOTHES.map(([key,label,cost])=><button type="button" key={key} aria-pressed={(fitting||s.outfit)===key} onClick={()=>setFitting(key)}><BuddyPortrait id={id} outfit={key} age={age}/><b>{label}</b><small>{s.outfit===key?"着用中":s.clothes.includes(key)?"持っている":cost+"枚"}</small></button>)}
      </div>
      {fitting&&(s.partsMode||fitting!==s.outfit)&&<div className="buddy-confirm"><button type="button" disabled={!s.clothes.includes(fitting)&&balance<1} onClick={()=>{buddyDispatch({type:"wear",id:fitting});setFitting(null);}}>{s.clothes.includes(fitting)?"この服に着替える":"チケット1枚で手に入れて着る"}</button>
      <button type="button" onClick={()=>setFitting(null)}>試着をやめる</button></div>}
    </>}
    </>}
    {tab==="家具"&&<>
      <p>家具を1つ選んで、砂浜に置けます。置いた家具はすみかに表示されます。</p>
      <div className="buddy-items">{BUDDY_PROPS.map(([k,label,cost])=><div key={k}><BuddyFurnitureArt id={k}/><b>{label}</b><button type="button" disabled={s.prop===k||(!s.props.includes(k)&&balance<cost)} onClick={()=>{buddyDispatch({type:"place",id:k});changeTab("すみか");}}>{s.prop===k?"配置中":s.props.includes(k)?"置く":"1枚で手に入れて置く"}</button></div>)}</div>
      {s.prop&&<button type="button" onClick={()=>buddyDispatch({type:"place",id:null})}>置いた家具を片づける</button>}
    </>}
    {tab==="仲間"&&<>
      <p>最初の相棒は <b>{pet.name}</b> のまま。満点チケット{BUDDY_FRIEND_PRICE}枚で、新しい子を仲間として迎えられます（テスト版の条件）。</p>
      <div className="buddy-pet-grid" role="group" aria-label="仲間コレクション">{BUDDY_IMAGES.map(o=>{
        const main=o.id===id,owned=s.friends.includes(o.id);
        return <button type="button" key={o.id} disabled={main||owned} aria-pressed={pending===o.id} onClick={()=>setPending(o.id)}><BuddyPortrait id={o.id}/><b>{o.name}</b><small>{main?"最初の相棒":owned?"仲間":"まだ出会っていない"}</small></button>;
      })}</div>
      {pending&&<div className="buddy-confirm"><p>{buddyInfo(pending).name}を仲間にしますか？</p><button type="button" disabled={balance<BUDDY_FRIEND_PRICE} onClick={()=>{buddyDispatch({type:"friend",id:pending,label:buddyInfo(pending).name});setPending(null);}}>{balance<BUDDY_FRIEND_PRICE?"あと"+(BUDDY_FRIEND_PRICE-balance)+"枚必要":BUDDY_FRIEND_PRICE+"枚で仲間に迎える"}</button><button type="button" onClick={()=>setPending(null)}>やめる</button></div>}
    </>}
    {tab==="日記"&&<>
      <h2>{BUDDY_AGES[realAge]}の{pet.name}</h2>
      <p>満点を取った回数：{s.earned.length}回。服や家具にチケットを使っても、成長はそのままです。</p>
      <div className="buddy-wardrobe-portrait"><BuddyPortrait id={id} outfit={s.outfit} parts={s.partsMode?(s.partWear||{}):null} age={realAge}/><p>{realAge===2?"大人になりました。":realAge===0?"満点を3回取ると子どもに成長します。":"満点を合計8回取ると大人に成長します。"}（テスト版）</p></div>
      <ul className="buddy-diary-list">{s.diary.map((v,i)=><li key={v.at+":"+i}><time>{new Date(v.at).toLocaleDateString("ja-JP",{timeZone:"Asia/Tokyo"})}</time> {v.info}</li>)}</ul>
    </>}
  </section>;
}
