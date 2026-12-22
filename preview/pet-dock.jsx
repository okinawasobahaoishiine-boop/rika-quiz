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
function BuddyPortrait({id,outfit=null,age=0,animate=false}) {
 if(!id)return <span className="buddy-egg" aria-hidden="true">🥚</span>;
 const pet=buddyInfo(id);
 if(!outfit)return <img className="buddy-mini-art" src={pet.src} width="128" height="128" alt="" decoding="async" />;
 const row=Math.max(0,BUDDY_CLOTHES.findIndex(o=>o[0]===outfit));
 return <span aria-hidden="true" className={"buddy-dressed-art"+(animate?" buddy-room-react":"")} data-pet-look={id+":"+outfit+":"+age} style={{
   backgroundImage:"url(pet-assets/"+pet.id+".webp?v=20261222-closet1)",
   backgroundPosition:(age*50)+"% "+(row*20)+"%"
 }} />;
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
      <BuddyPortrait id={id} outfit={state.outfit} age={buddyShownAge(state)} />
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
      <BuddyPortrait id={id} outfit={s.outfit} age={buddyShownAge(s)} />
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
function ScienceBuddyRoom(){
  const {goBack}=React.useContext(ScienceNavigation);
  React.useLayoutEffect(()=>{window.scrollTo(0,0);},[]);
  const s=useBuddyState(),id=s.starter,pet=buddyInfo(id),age=buddyShownAge(s),realAge=buddyAge(s),balance=buddyBalance(s);
  const [tab,setTab]=useState("すみか"),[pending,setPending]=useState(null);
  const [fitting,setFitting]=useState(null),[status,setStatus]=useState({n:0,line:"来てくれてうれしい！"});
  const [starterLine]=useBuddySpeech(id||"none","buddy-room","room");
  const react=(line)=>setStatus(v=>({n:v.n+1,line}));
  const changeTab=t=>{setPending(null);setFitting(null);setTab(t);};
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
      <div className="buddy-room-scene">
        <img className="buddy-room-bg" src="pet-habitat.jpg?v=20261222-guide" alt="" width="650" height="433" />
        {s.prop&&<BuddyFurnitureArt id={s.prop}/>}
        {s.friends.slice(0,2).map((f,i)=><span className={"buddy-friend-in-room friend-"+i} title={buddyInfo(f).name} key={f}><BuddyPortrait id={f} outfit="basic" /></span>)}
        <button type="button" className="buddy-room-pet" aria-label={pet.name+"をなでる"} onClick={()=>react("なでてくれてありがとう！")}>
          <BuddyPortrait key={age+":"+status.n} id={id} outfit={s.outfit} age={age} animate={status.n>0} />
          {!!status.n&&<span key={"heart"+status.n} className="buddy-room-heart" aria-hidden="true">♥</span>}
        </button>
      </div>
      <p role="status" className="buddy-room-message"><b>{pet.name}</b>「{status.n?status.line:starterLine||status.line}」</p>
      <div className="buddy-room-care" role="group" aria-label="相棒とふれあう">
        <button type="button" onClick={()=>react("もう一回なでてくれる？")}>なでる</button>
        <button type="button" onClick={()=>react(id==="deforme"||id==="real"?"照れるじゃないか。次の1問もいこう。":"えへへ。いっしょにがんばろうね！")}>ほめる</button>
      </div>
      <div className="buddy-confirm">
        <b>成長を試す（テスト版）</b>
        <p role="status">いまの姿：{BUDDY_AGES[age]}{s.testAge!=null?"（おためし）":""}</p>
        <p>問題を解かずに、同じ相棒の成長を試せます。満点回数やチケットは変わりません。</p>
        <button type="button" disabled={age===2} onClick={()=>{buddyDispatch({type:"test-grow"});react("見て、少し大きくなったよ！");}}>{age===2?"大人まで成長しました":BUDDY_AGES[age+1]+"に成長させる"}</button>
        {s.testAge!=null&&<button type="button" onClick={()=>{buddyDispatch({type:"test-grow-reset"});react("いつもの姿に戻ったよ。");}}>実際の成長に戻す</button>}
      </div>
    </>}
    {tab==="着せ替え"&&<>
      <div className="buddy-wardrobe-portrait"><BuddyPortrait id={id} outfit={fitting||s.outfit} age={age}/><p>{fitting?"試着中。まだチケットは使いません。":"今の服： "+BUDDY_CLOTHES.find(o=>o[0]===s.outfit)?.[1]}</p></div>
      <div className="buddy-wardrobe-grid" role="group" aria-label="衣装を試着">
        {BUDDY_CLOTHES.map(([key,label,cost])=><button type="button" key={key} aria-pressed={(fitting||s.outfit)===key} onClick={()=>setFitting(key)}><BuddyPortrait id={id} outfit={key} age={age}/><b>{label}</b><small>{s.outfit===key?"着用中":s.clothes.includes(key)?"持っている":cost+"枚"}</small></button>)}
      </div>
      {fitting&&fitting!==s.outfit&&<div className="buddy-confirm"><button type="button" disabled={!s.clothes.includes(fitting)&&balance<1} onClick={()=>{buddyDispatch({type:"wear",id:fitting});setFitting(null);}}>{s.clothes.includes(fitting)?"この服に着替える":"チケット1枚で手に入れて着る"}</button>
      <button type="button" onClick={()=>setFitting(null)}>試着をやめる</button></div>}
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
      <div className="buddy-wardrobe-portrait"><BuddyPortrait id={id} outfit={s.outfit} age={realAge}/><p>{realAge===2?"大人になりました。":realAge===0?"満点を3回取ると子どもに成長します。":"満点を合計8回取ると大人に成長します。"}（テスト版）</p></div>
      <ul className="buddy-diary-list">{s.diary.map((v,i)=><li key={v.at+":"+i}><time>{new Date(v.at).toLocaleDateString("ja-JP",{timeZone:"Asia/Tokyo"})}</time> {v.info}</li>)}</ul>
    </>}
  </section>;
}
