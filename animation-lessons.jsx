const ANIMATION_LESSONS={
  "moon-phase-explanation":{
    title:"月の満ち欠け：なぜ形が変わる？",eyebrow:"中3・地学",file:"moon-phase.gif",
    alt:"太陽光は一方向から当たり月の半分が明るい。月が地球のまわりを回るにつれ、新月、上弦、満月、下弦と見え方が変わる。",
    lead:"月の形そのものが変わるのではなく、太陽に照らされた半分の見え方が変わります。",
    steps:["太陽の光は、月の太陽側の半分を照らします。","月が地球のまわりを回ると、地球から明るい半分をどれだけ見られるかが変わります。","太陽の方向に月があると新月、太陽とほぼ反対の方向に月があると満月になります。"],
    note:"ふだんの満ち欠けは地球の影が原因ではありません。満月のころ、地球の影に月が入ると月食になります。"
  },
  "blood-circulation-explanation":{
    title:"血液の循環：なぜ肺を通る？",eyebrow:"中2・生物",file:"blood-circulation.gif",
    alt:"心臓の右側から肺に向かった血液が酸素を取り込み、心臓の左側に戻り、そこから全身に送られる。",
    lead:"全身で使った酸素を肺で取り込み直すため、血液は肺を通ります。",
    steps:["全身で酸素を渡した血液は、心臓の右側から肺へ送られます。","肺の毛細血管で血液は二酸化炭素を渡し、酸素を取り込みます。","酸素を多く含む血液は心臓の左側に戻り、そこから全身へ送られます。"],
    note:"動脈・静脈は酸素の量ではなく、心臓を出るか戻るかで分けます。肺動脈は心臓から肺へ、肺静脈は肺から心臓へ向かいます。"
  },
  "water-balance-explanation":{
    title:"水の分解：なぜ係数が必要？",eyebrow:"中2・化学",file:"water-conservation.gif",
    alt:"水分子と水素・酸素分子の模型。酸素分子には酸素原子が2個いるので、水分子を2個にして酸素原子をそろえ、残った水素原子4個を水素分子2個に分ける。",
    lead:"化学変化では、原子の組み合わせは変わりますが、原子の種類と数は変わりません。",
    steps:["酸素は O₂ としてでき、酸素原子が2個必要です。水分子1個に酸素原子は1個なので、水分子を2個にします。","水分子2個に含まれる水素原子は4個。H₂ 1個に水素原子が2個ずつ入るので、水素分子は2個できます。","左も右も、水素原子4個、酸素原子2個です。式は 2H₂O → 2H₂ + O₂。O₂の前の1は省いています。"],
    note:"前の数字（係数）は分子の個数を表します。右下の小さい数字は分子1個をつくる原子の個数です。小さい数字を変えると別の物質になるので、数合わせで変えるのは係数だけです。"
  },
  "refraction-explanation":{
    title:"光の屈折：なぜ曲がる？",eyebrow:"中1・物理",file:"refraction.gif",
    alt:"空気からガラスへ斜めに入る光は垂線に近づき、ガラスから空気へ出るとき垂線から離れる。空気では55度、ガラス内では約33度の例。",
    lead:"光は空気とガラスで進む速さが違います。境目に斜めに入ると、進む向きが変わります。",
    steps:["空気からガラスへ入ると、光は遅くなり、境界面に垂直な線（法線）に近づきます。","ガラスから空気へ出ると、光は速くなり、法線から離れます。","角度はガラスの表面ではなく、法線から測ります。境目に垂直に入ると、速さは変わっても向きは変わりません。"],
    note:"車は、左右の車輪が速さの変わる場所に入るときのたとえです。光そのものが車のような形をしているわけではありません。"
  }
};

function ScienceClip({file,title,summary}) {
 const [opened,setOpened]=React.useState(false);
 return <section aria-label={title} style={{margin:"16px 0",padding:"13px",border:"1px solid #b9cdd3",borderRadius:12,background:"#f6fafb"}}>
   <h2 style={{margin:"0 0 4px",fontWeight:800}}>{title}</h2>
   <p style={{margin:"0 0 10px"}}>{summary}</p>
   {opened ? <>
      <video aria-label={title} src={"assets/animations/"+file} controls playsInline preload="metadata" style={{width:"100%",maxWidth:360,maxHeight:"65vh",margin:"0 auto 10px",display:"block",borderRadius:9,background:"#111"}}/>
      <Btn onClick={()=>setOpened(false)}>動画を閉じる</Btn>
   </> : <Btn kind="main" onClick={()=>setOpened(true)}>字幕付き動画を開く</Btn>}
 </section>;
}

function AnimationLesson({topic}) {
 const lesson=ANIMATION_LESSONS[topic],water=topic==="water-balance-explanation";
 const stillText=["左右の物質を書く。","酸素は左1個、右2個。","左に水を1分子。酸素がそろう。","今度は水素が左4個、右2個。","右に水素を1分子。水素もそろう。","酸素は2個ずつ、水素は4個ずつ。"];
 const [pos,setPos]=React.useState(0),[gif,setGif]=React.useState("");
 const [loading,setLoading]=React.useState(false),[err,setErr]=React.useState(false);
 const alive=React.useRef(true),request=React.useRef(0);
 React.useEffect(()=>{alive.current=true;return()=>{alive.current=false;request.current++};},[]);
 React.useEffect(()=>()=>{if(gif)URL.revokeObjectURL(gif);},[gif]);
 const showStill=()=>{request.current++;setGif("");setLoading(false);setErr(false);};
 const play=async()=>{
   const id=++request.current;setLoading(true);setErr(false);
   try{
    const response=await fetch("assets/animations/"+lesson.file+"?v=20261215");
    if(!response.ok)throw new Error("image unavailable");
    const blob=await response.blob();
    if(alive.current&&request.current===id)setGif(URL.createObjectURL(blob));
   }catch(e){if(alive.current&&request.current===id)setErr(true);}
   finally{if(alive.current&&request.current===id)setLoading(false);}
 };
 const controls={display:"flex",flexWrap:"wrap",gap:8,alignItems:"center",margin:"12px 0"};
 const box={aspectRatio:"4 / 3",width:"100%",height:"auto",borderRadius:10,display:"block"};
 const stillActive=water&&!gif;
 return <article className="animation-lesson">
   <header><p className="eyebrow">{lesson.eyebrow}</p><h1 className="text-2xl font-black">{lesson.title}</h1><p>{lesson.lead}</p></header>
   {topic==="blood-circulation-explanation"&&<ScienceClip file="pulmonary-route-20261215.mp4" title="ズーム解説：肺循環" summary="右心室から肺を通って左心房に戻るまで。どこで酸素を受け取るか、血管をたどって確かめよう。（字幕あり・音声なし）"/>}
   <div style={controls} role="group" aria-label="見る方法">
    {water&&<button type="button" className="lesson-topic-entry" style={{width:"auto",padding:"8px 12px",minHeight:44}} onClick={showStill} aria-pressed={stillActive}>静止画で一コマずつ</button>}
    <Btn kind="main" onClick={play}>{gif?"最初から再生":water?"GIFで通して見る":"アニメーションを再生"}</Btn>
    {!water&&(loading||gif)&&<Btn onClick={showStill}>停止</Btn>}
    {loading&&<span role="status">読み込み中…</span>}
    {err&&<span role="alert">読み込めませんでした。もう一度お試しください。</span>}
   </div>
   {(gif||water)&&<figure style={{margin:0}}><img key={gif||pos} src={gif||("assets/animations/water-step-"+(pos+1)+".webp")} style={box} alt={gif?lesson.alt:stillText[pos]}/>
     {stillActive&&<figcaption aria-live="polite" style={{padding:"8px 0"}}>{stillText[pos]}</figcaption>}</figure>}
   {stillActive&&<div style={controls} aria-label="コマ送り">
    <Btn disabled={pos===0} onClick={()=>setPos(i=>Math.max(0,i-1))}>← 前へ</Btn>
    <output aria-live="polite">{pos+1} / 6 コマ</output>
    <Btn kind="main" disabled={pos===5} onClick={()=>setPos(i=>Math.min(5,i+1))}>次へ →</Btn>
   </div>}
   {!water&&<><h2 className="font-bold">起きることを順番に確認</h2><ol>{lesson.steps.map(step=><li key={step}>{step}</li>)}</ol></>}
   <aside style={{marginTop:14}}>{lesson.note}</aside>
 </article>;
}
