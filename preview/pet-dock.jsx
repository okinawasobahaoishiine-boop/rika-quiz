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
// Item geometry is expressed against the original 160px painted portrait.
// Every rig describes its own torso and legs (or animal/egg covers), actual
// eye centres, and neckline. No scaled generic shirt/trouser silhouette.
const BUDDY_RIGS={
deforme:[
["M33 66Q49 62 62 66L69 75 63 79 58 74 58 83 42 83 41 74 34 77 30 74Z","M38 80Q48 84 61 80L64 87 57 90 49 86 43 90 36 87Z",[44,45,62,45,6,5],[49,66,15]],
["M40 53Q50 57 59 53L63 60 60 70 64 73Q51 79 39 73L41 65 37 61Z","M40 75Q51 78 63 75L61 88 54 89 51 82 48 89 40 88Z",[46,33,62,33,6,5],[51,55,13]],
["M39 53Q51 57 62 53Q69 57 72 67L67 70 64 64 65 73Q51 78 37 73L38 64 33 69 29 65Q32 57 39 53Z","M36 75Q51 79 65 75L64 90 55 91 51 81 47 90 36 90Z",[43,29,60,29,6,4],[50,54,16]]],
real:[
["M36 58Q49 61 61 57Q64 62 67 72L61 75 56 67 58 78 43 79 43 68 37 75 33 73Q32 65 36 58Z","M37 80Q48 82 63 79Q67 82 65 87L58 89 49 85 42 88 34 85Q32 83 37 80Z",[46,43,57,43,4,3],[50,58,13]],
["M43 34Q50 36 56 34L61 40 59 55 39 55 39 40Z","M39 57Q50 61 59 57L58 89 53 89 50 66 47 89 40 89Z",[47,20,55,20,3,2.4],[50,34,10]],
["M42 21Q50 23 57 21Q65 24 68 36L69 48 64 50 61 36 61 47 39 47 39 36 36 50 31 48 32 36Q35 24 42 21Z","M39 49Q50 53 61 49L62 88 54 88 50 60 47 88 38 88Z",[46,14,53,14,2.7,2],[50,22,9]]],
dragon:[
["M35 59Q48 65 67 57L68 68Q48 74 31 68Z","M30 74Q48 83 69 73L65 88Q47 96 34 87Z",[51,42,67,44,5,4],[58,58,19]],
["M36 58Q47 49 59 56L66 63 62 73Q45 78 32 69Z","M32 76Q39 78 45 74L45 86Q41 89 37 87Z M58 77Q62 74 66 75L68 87Q65 91 61 89Z",[64,40,77,42,5,4],[66,57,17]],
["M39 58Q52 47 66 53L69 64Q56 76 33 69Z","M31 73Q42 75 47 70L46 88 38 89Z M66 69L74 66 77 88 68 89Z",[66,24,72,24,4,3],[69,48,15]]],
cat:[
["M37 76Q51 73 62 77L64 86Q49 90 36 85Z","M38 88Q49 87 54 91L49 95 40 93Z M58 88L66 88 67 94 59 94Z",[53,62,65,63,4,3],[58,76,20]],
["M24 63Q38 57 52 65L57 74Q46 80 28 75Z","M25 78Q29 77 34 79L32 90Q28 92 25 89Z M47 79Q51 78 55 80L58 90Q54 93 51 92Z",[66,40,78,41,4.5,3.5],[63,57,18]],
["M38 57Q50 47 64 53L69 67Q59 77 35 73Z","M37 77Q45 73 52 78L53 90Q42 91 34 86Z M60 76L67 76 69 91 62 91Z",[63,21,74,22,4,3],[68,40,18]]],
dog:[
["M30 83Q44 80 53 84L57 90Q43 95 28 90Z","M35 90Q44 87 49 92L45 95 34 95Z M56 90L65 90 67 95 58 95Z",[52,75,65,74,4.3,3],[57,84,15]],
["M25 65Q36 53 52 57L62 66 56 76Q40 79 28 73Z","M27 79Q31 77 35 79L32 90Q28 92 25 90Z M49 79Q53 77 57 78L58 90Q54 93 50 92Z",[57,39,69,38,4.4,3.5],[57,60,16]],
["M42 53Q52 46 67 51L73 66Q65 76 41 70Z","M33 75Q41 67 51 79L51 93 39 93Z M58 74L65 74 65 91 58 92Z M71 73L77 71 78 91 72 92Z",[55,19,66,18,4.5,3.5],[62,44,18]]],
shisa:[
["M37 70Q50 65 63 69L66 77Q50 81 36 76Z","M34 76L44 76 45 81 35 81Z M57 76L67 76 67 81 57 81Z",[48,63,62,63,4,3],[54,70,15]],
["M35 58Q47 50 56 56L65 65Q50 74 34 70Z","M35 72Q40 69 44 72L44 76Q40 79 36 76Z M61 71Q64 69 68 72L67 76Q63 78 61 76Z",[62,40,76,40,4.5,3.5],[63,56,17]],
["M36 50Q50 45 64 50L70 60Q60 71 36 66Z","M34 67Q39 66 44 68L43 73Q38 76 34 73Z M57 67Q62 66 67 68L66 73Q61 75 57 73Z M74 67Q78 66 82 68L81 73Q77 75 74 73Z",[62,26,76,26,4.7,3.7],[65,48,19]]],
robot:[
["M34 86Q46 89 64 85L65 91Q48 95 33 91Z","M35 91L46 91 46 96 36 96Z M54 91L65 89 66 95 55 96Z",[51,80,60,80,4,4],[54,86,13]],
["M44 70Q52 66 62 66Q66 74 64 80Q54 85 43 80Q42 76 44 70Z","M42 83L50 82 49 89 43 94 36 90Z M58 82L66 82 73 88 66 94 59 90Z",[47,52,62,48,4,4],[53,65,14]],
["M39 48Q50 53 64 48L68 62 61 69 42 67 36 56Z","M41 72L48 72 49 86 44 89 38 85Z M59 72L65 71 70 86 62 90 58 85Z",[47,31,62,33,4.6,4],[52,48,14]]]
};
const BUDDY_TEXTILES={
 sea:["#9bc5ad","#4b897e","#315b58"],rose:["#d8ac94","#ad655c","#753c36"],
 sand:["#ddc79c","#b49669","#755838"],denim:["#92a9be","#4d6b8a","#293f58"]
};
function BuddyParts({id,age,parts}){
 const [top,pants,eyes,neck]=(BUDDY_RIGS[id]||BUDDY_RIGS.deforme)[age];
 const uid=React.useId().replace(/[^a-zA-Z0-9_-]/g,"_");
 const alpha=uid+"_alpha";
 const isPerson=["deforme","real"].includes(id);
 const [ex1,ey1,ex2,ey2,ew,eh]=eyes,[nx,ny,nw]=neck;
 const textile=(slot,path,colors)=>{
  if(!colors)return null;
  const key=uid+"_"+slot;
  return <g>
   <defs><linearGradient id={key} x1="0" x2=".7" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor={colors[0]}/><stop offset=".42" stopColor={colors[1]}/><stop offset=".82" stopColor={colors[2]}/><stop offset="1" stopColor={colors[1]}/></linearGradient></defs>
   <path d={path} fill={"url(#"+key+")"} fillOpacity={isPerson?".69":".60"} stroke={colors[2]} strokeWidth=".50" strokeLinejoin="round"/>
   <path d={path} fill="none" stroke={colors[0]} strokeOpacity=".64" strokeWidth=".38" strokeDasharray="1.3 .9" strokeLinejoin="round"/>
  </g>;
 };
 const isDark=parts.glasses==="sun";
 const slots=["glasses","top","pants","accessory"];
 return <svg className="buddy-part-layers" viewBox="0 0 100 100" aria-hidden="true" data-parts={slots.filter(k=>parts[k]).join(" ")}>
  <defs><mask id={alpha} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100" style={{maskType:"alpha"}}><image href={"pet-assets/"+id+".webp?v=20261222-closet1"} width="300" height="600" x={-age*100} y="0"/></mask></defs>
  <g mask={"url(#"+alpha+")"}>
  {textile("pants",pants,BUDDY_TEXTILES[parts.pants])}
  {textile("top",top,BUDDY_TEXTILES[parts.top])}
  {parts.accessory&&<g strokeLinejoin="round" strokeLinecap="round">
   {parts.accessory==="medal"?<><path d={`M${nx-nw/2} ${ny-1}Q${nx} ${ny+nw*.6} ${nx+nw/2} ${ny-1}`} fill="none" stroke="#9a682b" strokeWidth=".9"/><circle cx={nx} cy={ny+nw*.35} r={nw*.18} fill="#d8ad5d" stroke="#795529" strokeWidth=".7"/><circle cx={nx-.4} cy={ny+nw*.34} r={nw*.10} fill="none" stroke="#f5dc9d" strokeWidth=".5"/></>:<>
    <path d={`M${nx-nw/2} ${ny-1}Q${nx} ${ny+nw*.24} ${nx+nw/2} ${ny-1}L${nx+nw*.36} ${ny+nw*.19}Q${nx} ${ny+nw*.4} ${nx-nw*.36} ${ny+nw*.16}Z`} fill="#b76e60" stroke="#82453d" strokeWidth=".6"/>
    <path d={`M${nx+nw*.08} ${ny+nw*.18}l${nw*.16} ${nw*.20} ${-nw*.12} ${nw*.09} ${-nw*.12} ${-nw*.22}Z`} fill="#cd8b76" stroke="#82453d" strokeWidth=".45"/>
   </>}
  </g>}
  </g>
  {parts.glasses&&<g fill="none" stroke={isDark?"#63452c":"#555952"} strokeWidth={Math.max(.65,ew*.16)} strokeLinecap="round">
   <path d={`M${ex1+ew} ${ey1}Q${(ex1+ex2)/2} ${Math.min(ey1,ey2)-1.4} ${ex2-ew} ${ey2}`}/>
   {[[ex1,ey1],[ex2,ey2]].map(([x,y],i)=><g key={i}><ellipse cx={x} cy={y} rx={ew} ry={eh} fill={isDark?"#735340":"#c6e5dc"} fillOpacity={isDark?".61":".12"}/><path d={`M${x-ew*.55} ${y-eh*.48}l${ew*.58} ${-eh*.28}`} stroke="#fff2df" strokeWidth=".5" strokeOpacity=".85"/></g>)}
   <path d={`M${ex1-ew} ${ey1}l-1.5 -1 M${ex2+ew} ${ey2}l1.5 -1`}/>
  </g>}
 </svg>;
}
function BuddyWardrobeParts({s,id,age,balance}){
 const [slot,setSlot]=useState("top"),[preview,setPreview]=useState(undefined);
 const active=s.partsMode?s.partWear||{}:{};
 const shown=preview===undefined?active:{...active,[slot]:preview};
 const current=active[slot]||null;
 const group=BUDDY_PARTS[slot];
 const models=slot==="top"&&!["deforme","real"].includes(id)?group.items.map(([k,label,price])=>[k,k==="sea"?"海色のケープ":"夕焼けのケープ",price]):slot==="pants"&&!["deforme","real"].includes(id) ? group.items.map(([k,label,price])=>[k,id==="dragon"&&age===0?(k==="sand"?"砂色のたまごカバー":"青のたまごカバー"):(k==="sand"?"砂色の足カバー":"青の足カバー"),price]):group.items;
 const cost=preview&&!(s.partOwned||[]).includes(slot+":"+preview)?group.items.find(i=>i[0]===preview)?.[2]||0:0;
 return <section className="buddy-part-shop">
 <div className="buddy-wardrobe-portrait"><BuddyPortrait id={id} outfit="basic" parts={shown} age={age}/><p role="status">{preview===undefined?"体型に合わせたアイテムを組み合わせられます。":"試着中。チケットはまだ使いません。"}</p></div>
 <div className="buddy-part-tabs" role="group" aria-label="着せ替える部位">{Object.keys(BUDDY_PARTS).map(k=><button type="button" key={k} aria-pressed={slot===k} onClick={()=>{setSlot(k);setPreview(undefined)}}>{BUDDY_PARTS[k].name}</button>)}</div>
 <div className="buddy-part-options" role="group" aria-label={group.name+"の試着"}>{[[null,"外す",0],...models].map(([k,label,price])=><button type="button" key={k||"off"} aria-pressed={(preview===undefined?current:preview)===k} onClick={()=>setPreview(k)}><b>{label}</b><small>{current===k?(k?"着用中":"つけていない"):!k||!price?"無料":(s.partOwned||[]).includes(slot+":"+k)?"持っている":"チケット"+price+"枚"}</small></button>)}</div>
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
