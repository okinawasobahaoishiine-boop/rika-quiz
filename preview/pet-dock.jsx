const BUDDY_PREF="rikaQuizPreview:buddyPreferences:v1";
const BUDDY_LINERS={
  profile:"こんにちは。いっしょに理科をやろう！",
  home:"今日は何をやってみる？",
  "buddy-room":"ここがぼくのすみか。ゆっくりしていってね！",
  questions:"気になる単元からやってみよう。",
  ready:"準備ができたら、始めよう！",
  quiz:"あわてず、自分のペースで。",
  result:"おつかれさま！解き直しも応援するよ。",
  records:"前の自分と比べてみよう。",
  explanations:"今日はどんな「なぜ？」を見に行く？",
  "explanation-updates":"新しい解説を見てみよう。"
};
const BUDDY_MORE={
  home:["きのうの問題、答えを見ずに思い出せる？","1問だけでも、一緒にやってみよう。"],
  questions:["前に間違えた単元を選ぶのもいいね。","迷ったら、今学校で習っている単元から。"],
  quiz:["問題文をもう一度よく見てみよう。","考える時間も、勉強のうちだよ。"],
  result:["間違えた問題を、次は答えを見ずに解いてみよう。","少し間をあけてから、もう一度やってみよう。"]
};
const BUDDY_CHANGE="rika-buddy-selection";
function readBuddyChoice(){
  try {const p=localStorage.getItem(BUDDY_PREF);if(BUDDY_IMAGES.some(o=>o.id===p))return p;}catch{}
  return "dragon";
}
function useBuddyChoice(){
  const [choice,setChoice]=useState(readBuddyChoice);
  React.useEffect(()=>{
    const changed=e=>setChoice(e.detail);
    const storage=e=>{if(e.key===BUDDY_PREF)setChoice(readBuddyChoice());};
    window.addEventListener(BUDDY_CHANGE,changed);
    window.addEventListener("storage",storage);
    return ()=>{window.removeEventListener(BUDDY_CHANGE,changed);window.removeEventListener("storage",storage);};
  },[]);
  const select=id=>{
    if(!BUDDY_IMAGES.some(o=>o.id===id))return;
    setChoice(id);
    try{localStorage.setItem(BUDDY_PREF,id);}catch{}
    window.dispatchEvent(new CustomEvent(BUDDY_CHANGE,{detail:id}));
  };
  return [BUDDY_IMAGES.find(o=>o.id===choice)||BUDDY_IMAGES[0],select];
}
function ScienceBuddy({screen}) {
  const [pet,setChoice]=useBuddyChoice();
  const [line,setLine]=useState("");
  const [opts,setOpts]=useState(false);
  const [noVoice,setNoVoice]=useState(false);
  const note=BUDDY_LINERS[screen]||(screen.endsWith("-explanation")?"図を見ながら、理由も考えてみよう。":"ゆっくり見ていこう。");
  const utter=React.useRef(null), step=React.useRef(0);
  const cancelVoice=()=>{if(utter.current){window.speechSynthesis?.cancel();utter.current=null;}};
  React.useEffect(()=>{
    setLine("");setOpts(false);setNoVoice(false);step.current=0;cancelVoice();
    if(screen==="home"||screen==="questions"){
      const timer=setInterval(()=>{
        if(document.hidden)return;
        const a=BUDDY_MORE[screen];setLine(a[step.current++%a.length]);
      },52000);
      return ()=>clearInterval(timer);
    }
  },[screen]);
  React.useEffect(()=>()=>cancelVoice(),[]);
  const choose=(id)=>{
    setChoice(id);setLine(id==="dragon"?"いっしょにやろう！":"今日からよろしくね。");setOpts(false);
  };
  const tap=()=>{
    const a=BUDDY_MORE[screen]||["見に来てくれて、うれしい！","いつでもそばにいるよ。"];
    setLine(a[step.current++%a.length]);setNoVoice(false);
  };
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
    <button type="button" className="study-buddy-pet" aria-label={pet.name+"に話しかける"} onClick={tap}>
      <img src={pet.src} width="43" height="43" alt="" decoding="async" />
    </button>
    <p className="study-buddy-line" aria-live="polite">{noVoice?"この端末で使える日本語音声が見つかりません。":line||note}</p>
    <button className="study-buddy-icon" type="button" onClick={speak} aria-label="相棒の声を聞く" title="相棒の声を聞く">声</button>
    <button className="study-buddy-icon" type="button" onClick={()=>setOpts(v=>!v)} aria-label="確認版の相棒を選ぶ" aria-controls="study-buddy-options" aria-expanded={opts}>⋯</button>
    {opts&&<div id="study-buddy-options" className="study-buddy-menu" role="group" aria-label="確認版の相棒を選ぶ">
      <p>確認版の相棒を選ぶ</p>
      {BUDDY_IMAGES.map(o=><button type="button" key={o.id} aria-pressed={pet.id===o.id} onClick={()=>choose(o.id)}>{o.name}</button>)}
    </div>}
  </div>;
}

function ScienceBuddyWelcome({onDaily,onRoom}){
  const [pet]=useBuddyChoice();
  return <div className="buddy-welcome">
    <button type="button" className="buddy-welcome-portrait" onClick={onRoom} aria-label={pet.name+"のすみかへ"}>
      <img src={pet.src} alt="" width="86" height="86" />
    </button>
    <div className="buddy-welcome-bubble">
      <span className="buddy-eyebrow">{pet.name}からのひとこと</span>
      <h2>今日は何する？</h2>
      <p>迷ったら5問だけ。あとで、ぼくのすみかにも遊びにきてね。</p>
    </div>
    <div className="buddy-welcome-actions">
      <button type="button" onClick={onDaily}>今日の5問</button>
      <button type="button" onClick={onRoom}>相棒のすみか</button>
    </div>
  </div>;
}
function ScienceBuddyRoom(){
  const {goBack}=React.useContext(ScienceNavigation);
  React.useLayoutEffect(()=>{window.scrollTo(0,0);},[]);
  const [pet,select]=useBuddyChoice();
  const [react,setReact]=useState({n:0,line:"来てくれてうれしい！"});
  const reply=(line)=>setReact(v=>({n:v.n+1,line}));
  return <section className="buddy-room">
    <header className="buddy-room-header"><div><span className="buddy-eyebrow">相棒に会いに行く</span><h1>相棒のすみか</h1></div><button className="buddy-room-return" type="button" onClick={goBack}>← 戻る</button></header>
    <div className="buddy-room-scene">
      <img className="buddy-room-bg" src="pet-habitat.jpg?v=20261222-guide" alt="" width="650" height="433" />
      <button type="button" className="buddy-room-pet" aria-label={pet.name+"をなでる"} onClick={()=>reply("なでてくれてありがとう！")}>
        <img key={pet.id+":"+react.n} className={react.n?"buddy-room-react":""} src={pet.src} width="111" height="111" alt="" />
        {!!react.n&&<span key={"heart"+react.n} className="buddy-room-heart" aria-hidden="true">♥</span>}
      </button>
    </div>
    <p role="status" className="buddy-room-message"><b>{pet.name}</b>「{react.line}」</p>
    <div className="buddy-room-care" role="group" aria-label="相棒とふれあう">
      <button type="button" onClick={()=>reply("もう一回なでてくれる？")}>なでる</button>
      <button type="button" onClick={()=>reply("えへへ。いっしょにがんばろうね！")}>ほめる</button>
    </div>
    <div className="buddy-room-picker" role="group" aria-label="相棒を選ぶ">
      <h2>相棒を選ぶ</h2>
      {BUDDY_IMAGES.map(o=><button type="button" key={o.id} aria-pressed={pet.id===o.id} onClick={()=>{select(o.id);reply("よろしくね！");}}><img src={o.src} width="34" height="34" alt="" loading="lazy" />{o.name}</button>)}
    </div>
  </section>;
}
