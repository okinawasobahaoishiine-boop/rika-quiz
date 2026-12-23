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
// オクポン先生の専用口調。通常ペットのセリフとは独立。
const BUDDY_OKU={
 home:["図を描け。見えないものを見えるようにしろ！","情報を整理せよ！　知っていることと求めることを分けろ。","座標を制するものはグラフを制する","迷ったら5問。まず手を動かせ！","昨日の自分より、今日ひとつ賢くなれ。","数学は美しい。理科はその美しさを自然の中に見つける学問だ。","『わかった』と『解ける』は違うぞ。","答えを覚えるな。理由を理解せよ！","できない問題こそ、今日やるべき問題だ。","最初から完璧を目指すな。まず1問だ。","昨日の問題、何も見ずに説明できるか？","勉強は量だけではない。頭を使え。"],
 questions:["苦手は放置するな。まずは見つけろ！","情報を整理せよ！ どの単元でつまずいている？","得意な問題だけ解いて満足するなよ。","自力で解ける問題を一つ増やせ。","迷ったら基礎に戻れ。基礎は応用の土台だ。","昨日の間違いから攻めてみろ。"],
 ready:["最初に条件を読め。それから解き始めろ。","深呼吸。焦らず正確に！","知っていることを一つずつ引き出せ。","よし、勝負だ。根拠を大切に！","問題文を読むところからが勉強だ。"],
 quiz:["図を描け！","情報を整理せよ！","座標を制するものはグラフを制する","グラフは縦軸と横軸から読め。","単位を見落とすな！","答えの前に、根拠を確認せよ。","何が変化し、何が一定なのか？","条件を一つずつ確認しろ。","計算は頭だけで済ませるな。途中式を書け。","選択肢を見て決めるな。まず自分で考えろ。","なぜそうなるのか。説明できるか？","間違えても構わん。考えることをやめるな。"],
 result:["点数よりも、次に自力で解けるかだ。","間違えた問題は宝の山。解き直せ！","正解していても根拠がなければ、もう一度だ。","何を間違えた？　原因を特定せよ。","解説を閉じて、もう一度自力で解け。","よく頑張った。できるようになった問題を確認しよう。"],
 room:["おう、来たか。休憩も勉強のうちだ。","よし、今日は何を理解した？","ここで一息ついたら、また挑戦だ！","衣装は好きにしろ。勉強は忘れるなよ！","間違いを恐れるな。恐れるべきは、間違いを放置することだ。"],
 explanations:["『なぜ』を理解せよ。結果だけ覚えるな。","図を描け。矢印が何を表すか説明せよ！","座標を制するものはグラフを制する","現象を一つずつ分解して考えろ。","原因、変化、結果。この順で整理せよ。","分かったつもりになるな。自分の言葉で説明しろ。","実験は操作の順番にも理由があるぞ。"],
 profile:["よし、ここから始めよう。自分の力で解けるようにしていくぞ。","今日から一緒に勉強だ。まず基礎を固めろ！"],
 records:["記録は自分の成長を見るためにある。","前回より何ができるようになった？","点数だけでなく、間違いの傾向を見ろ。","覚えているか、もう一度確かめろ。"],
 other:["分からないなら、まず情報を整理せよ！","一歩ずつで構わん。手を動かせ。","何を求めるのか、そこから考えろ。"],
 tap:["図を描け！","情報を整理せよ！","座標を制するものはグラフを制する","考えろ。答えを出す手順が大事だ。","ヒントは問題文の中にある。","根拠を言え！　なぜそうなるんだ？","ちゃんと復習しているか？","数学は美しい。","単位と記号を雑にするな。","知識をつなげろ。別々に覚えるな。","一日にひとつ、できることを増やせ。"]
};
const BUDDY_IS_OKU=id=>id==="deforme"||id==="real";
const BUDDY_OKU_ACTION={
 pat:["おいおい、そこまで甘やかすなよ。","ほら、次の1問に行こうか。","なかなかやるじゃないか。"],
 praise:["よし！ 次は自力で説明できるようにしろ。","褒められたら伸びるタイプなんだよ。","ありがとう。次の目標を決めよう！"],
 study:["図を描け！ 情報を整理せよ！ まずはノートを開け。","答えは思い出してから見ろ。よし、今日の5問だ。","手を動かせ。考えを紙の上に出せ！"],
 ball:["ボールの動きも理科だぞ。力がどう働くか考えてみろ。","何が動きを変えた？ よく観察しろ。"],
 cushion:["休むときはしっかり休め。次に集中するためだ。","休憩も戦略の一つだぞ。"],
 mat:["一息つくか。頭の整理も大切だぞ。"],
 walk:["少し歩いて、頭を切り替えよう。","さて、次は何を理解する？"],
 going:["よし、準備するぞ！"],
 grow:["成長したか。次は何ができるようになる？"],
 reset:["よし、いつもの姿に戻ったぞ。"]
};
function buddyActionSay(id,kind,fallback){
 const current=buddyCurrent(),style=current.starter===id?buddyEvoVisibleStyle(current):null;
 const idx=["pat","praise","study"].indexOf(kind);
 if(style&&idx>=0)return BUDDY_EVO_ROUTES[style].act[idx];
 const lines=BUDDY_IS_OKU(id)?BUDDY_OKU_ACTION[kind]:null;
 if(!lines)return fallback;
 const key=scienceStorageKey("buddyTeacherAction:")+id+":"+kind;
 let n=0;try{n=Number(localStorage.getItem(key)||0);if(!Number.isFinite(n))n=0;localStorage.setItem(key,String(n+1));}catch{}
 return lines[((n%lines.length)+lines.length)%lines.length];
}
const BUDDY_DIAL_KEY=scienceStorageKey("buddyDialogue:v2:");
const buddySide=(raw)=>raw==="buddy-room"?"room":raw in BUDDY_DIALOGUE?raw:raw?.endsWith("-explanation")?"explanations":"other";
function buddySay(id,scene,channel){
 const key=buddySide(scene), staff=BUDDY_IS_OKU(id), current=buddyCurrent(),style=staff&&current.starter===id?buddyEvoVisibleStyle(current):null;
 const bank=style?[...BUDDY_EVO_ROUTES[style].say,...(BUDDY_OKU[key]||BUDDY_DIALOGUE[key])]:((staff&&BUDDY_OKU[key])||BUDDY_DIALOGUE[key]);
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
const buddyInfo=id=>BUDDY_IMAGES.find(o=>o.id===buddySpecies(id))||BUDDY_IMAGES[0];
const BUDDY_SELECTABLE=BUDDY_IMAGES.filter(o=>o.id!=="real");
// Each row measures three portrait cells, at the head, shoulder, hips and neck.
// Entries [x,y,width,height] are in percent of the native square, not page pixels.
// Item geometry is expressed against the original 160px painted portrait.
// Every rig describes its own torso and legs (or animal/egg covers), actual
// eye centres, and neckline. No scaled generic shirt/trouser silhouette.

const BUDDY_FACE_RIGS={
 deforme:[
  [[[45,45,7.0,6.4,-5],[63,44.7,6.2,6.3,4]],"M35 65Q48 70 64 65 Q57 74 48 73 Q41 72 35 65Z",[50,68,3.8]],
  [[[46.7,33,6.1,6.0,-4],[63.2,33,5.6,5.8,4]],"M43 53Q50 55 58 52 L61 55 Q50 61 40 55Z",[50,56,3.2]],
  [[[44.4,25.3,6.3,4.3,-5],[62.6,25.3,5.8,4.2,4]],"M42 51Q51 54 61 51 L64 54 Q51 60 39 54Z",[51,56,3.5]]],
 real:[
  [[[47.9,41.4,4.6,3.1,-7],[58.1,40.3,3.8,3.0,-4]],"M42 56Q50 60 59 55 L61 58 Q51 64 39 59Z",[50,60,2.9]],
  [[[47.2,17.3,3.6,2.4,-4],[55.5,16.6,3.1,2.3,-4]],"M44 31Q50 33 55 30 L57 33 Q50 37 42 33Z",[50,34,2.3]],
  [[[46.8,10.7,2.5,1.7,0],[53.2,10.8,2.5,1.7,0]],"M44 21Q50 24 56 21 L58 23 Q50 27 42 23Z",[50,25,1.8]]],
 dragon:[
  [[[50.3,46.1,5.6,6.4,-13],[68.2,43.1,3.0,4.9,-9]],"M45 59Q56 65 65 58 L65 63 Q56 69 44 63Z",[56,63,3.2]],
  [[[67.4,40.8,5.9,5.5,-13],[82.3,38,2.7,4.2,-8]],"M57 53Q66 59 73 52 L76 55 Q69 63 56 58Z",[68,58,3.0]],
  [[[67,22.6,4.5,3.0,-9]],"M61 36Q66 40 75 34 L78 37 Q73 44 63 40Z",[72,39,2.8]]],
 cat:[
  [[[57.1,63.2,5.3,3.6,-10],[69.6,61.0,3.7,3.3,-10]],"M42 77Q56 83 70 76 L69 81 Q55 86 43 81Z",[52,82,3.1]],
  [[[62.3,42.6,5.4,5.1,-10],[75.5,39.5,3.2,4.2,-9]],"M49 55Q64 61 73 57 L71 62 Q62 65 50 60Z",[55,62,3.5]],
  [[[62.4,25.0,5.2,5.1,-6],[74.6,23.0,3.5,4.5,-7]],"M46 42Q61 47 78 43 L77 48 Q61 51 46 46Z",[52,49,3.8]]],
 dog:[
  [[[52.6,76.1,5.0,3.0,-8],[67.5,73.7,4.0,3.0,-8]],"M46 86Q53 89 62 87 L62 90 Q53 93 45 90Z",[57,90,2.5]],
  [[[56.9,39.8,5.0,4.4,-8],[67.9,35.8,3.7,3.4,-8]],"M49 57Q59 62 68 59 L69 63 Q59 67 49 61Z",[63,63,3.0]],
  [[[55.1,19.0,5.3,4.5,-5],[65.6,17.2,3.9,3.6,-3]],"M48 41Q60 47 74 43 L74 47 Q59 51 49 46Z",[66,47,3.1]]],
 shisa:[
  [[[47.3,62,5.1,5.2,-5],[60.7,60.3,4.5,5.1,-3]],"M44 69Q51 74 61 69 L63 72 Q53 78 42 73Z",[53,73,2.8]],
  [[[56.7,35.3,5.2,4.4,-6],[70.5,35.3,4.0,4.4,4]],"M53 48Q65 54 75 46 L77 50 Q65 58 51 52Z",[65,53,3.1]],
  [[[62.1,25.1,5.2,4.5,-4],[74.8,23.8,4.2,4.3,0]],"M54 41Q66 47 78 41 L80 45 Q67 51 54 45Z",[68,47,3.5]]],
 robot:[
  [[[51.5,78.3,5.4,5.9,-5],[61.7,77.0,4.8,5.5,-4]],"M43 87Q54 91 66 85 L67 89 Q54 94 43 90Z",[55,91,2.5]],
  [[[47.2,53.2,5.2,5.6,-16],[58.8,49.5,4.5,5.3,-12]],"M44 65Q55 68 65 62 L67 65 Q55 72 44 68Z",[56,69,2.6]],
  [[[48,28.9,5.5,6.6,9],[62.6,31.7,5.0,6.0,9]],"M42 47Q54 51 64 47 L66 50 Q54 55 42 50Z",[54,54,3.0]]]
};
function BuddyAccessories({id,age,parts,layer}){
 const [baseLenses,collar,pendant]=(BUDDY_FACE_RIGS[id]||BUDDY_FACE_RIGS.deforme)[age];
 const offsets={deforme:[[0,-2],[0,-1],[0,-1]],cat:[[0,0],[0,0],[0,-1]],robot:[[0,-3],[0,0],[0,0]],dog:[[0,-1],[0,-1],[0,-1]],dragon:[[0,-1],[0,0],[0,-1]]};const [dx,dy]=parts.top?(offsets[id]?.[age]||[0,0]):[0,0];const lenses=baseLenses.map(([x,y,...v])=>[x+dx,y+dy,...v]);
 const [px,py,sz]=pendant;
 const uid=React.useId().replace(/[^a-zA-Z0-9_-]/g,"_");
 if(layer==="neck"){
  if(!parts.accessory)return null;
  const neckColor=uid+"n",metalColor=uid+"m";
  return <g strokeLinejoin="round" strokeLinecap="round">
    <defs><linearGradient id={neckColor} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#eba594"/><stop offset=".55" stopColor="#b96150"/><stop offset="1" stopColor="#773c36"/></linearGradient><radialGradient id={metalColor} cx=".35" cy=".25" r=".85"><stop stopColor="#fff1bd"/><stop offset=".45" stopColor="#dbb46c"/><stop offset="1" stopColor="#98692f"/></radialGradient></defs>
    {parts.accessory==="medal"?<><path d={collar} fill="none" stroke="#8e612b" strokeWidth=".65" opacity=".85"/><path d={`M${px} ${py-sz*.75}v${sz*.5}`} stroke="#a67a3c" strokeWidth=".7"/><circle cx={px} cy={py+sz*.25} r={sz*.62} fill={"url(#"+metalColor+")"} stroke="#8c642c" strokeWidth=".5"/><circle cx={px} cy={py+sz*.25} r={sz*.42} fill="none" stroke="#f9e1a4" strokeWidth=".35"/></>:<>
     <path d={collar} fill={"url(#"+neckColor+")"} stroke="#82483c" strokeWidth=".45"/>
     <path d={`M${px} ${py}q${sz*.95} ${-sz*.7} ${sz*.8} ${sz*.15}l${-sz*.38} ${sz*.44}L${px} ${py+sz*.3}q${-sz*.85} ${sz*.5} ${-sz*.85} ${-sz*.1}q0 ${-sz*.55} ${sz*.85} ${-.2*sz}Z`} fill={"url(#"+neckColor+")"} stroke="#82483c" strokeWidth=".35"/>
    </>}
  </g>;
 }
 if(!parts.glasses)return null;
 const dark=parts.glasses==="sun",rim=dark?"#65452b":"#47534d",lens=uid+"l";
 const [a,b]=lenses;
 const width=Math.max(.46,Math.min(.95,a[2]*.14));
 const angle=(q)=>q[4]||0;
 const left=[a[0]-a[2],a[1]],right=b?[b[0]+b[2],b[1]]:[a[0]+a[2],a[1]];
 return <g fill="none" stroke={rim} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
  <defs><linearGradient id={lens} x1="0" y1="0" x2="1" y2="1"><stop stopColor={dark?"#a68a65":"#e7f9ec"}/><stop offset="1" stopColor={dark?"#56433a":"#91c4c6"}/></linearGradient></defs>
  {b?<path d={`M${a[0]+a[2]} ${a[1]} Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2-1} ${b[0]-b[2]} ${b[1]}`}/>:<path d={`M${left[0]} ${left[1]}Q${left[0]-3} ${left[1]+1} ${left[0]-7} ${left[1]+.5}`}/>}
  {lenses.map(([x,y,rx,ry,tilt],i)=><g key={i} transform={`rotate(${tilt||0} ${x} ${y})`}>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={"url(#"+lens+")"} fillOpacity={dark?".76":".18"}/>
    <path d={`M${x-rx*.56} ${y-ry*.4} l${rx*.51} ${-ry*.3}`} stroke="#fff6df" strokeWidth=".42" strokeOpacity=".85"/>
  </g>)}
  {b&&<path d={`M${left[0]} ${left[1]}l${-Math.min(3,a[2]*.5)} -1.1 M${right[0]} ${right[1]}l${Math.min(2,b[2]*.4)} -1`}/>}
 </g>;
}
// Each jacket uses the painted folds, sleeves and paws from the matching pose.
// On people, crop the jacket above the hips so the bottoms remain independent.
function BuddyParts({id,age,parts}){
 const uid="fabric"+React.useId().replace(/[^a-z0-9]/gi,"");
 const person=id==="deforme"||id==="real",rose=parts.top==="rose",row=parts.top?(rose?1:2):0;
 const low=person?[81,74,74][age]:100;
 const src="pet-assets/"+id+".webp?v=20261222-closet1"
 const drawing=(r,props={})=><image href={src} width="300" height="600" x={-age*100} y={-r*100} {...props}/>
 const denim=parts.pants==="denim",cloth=denim?["#192c4f","#4d799f","#94c3d7","#304e76"]:["#8a5226","#d3a063","#f8daa4","#a3693b"];
 const boots={
 cat:[[[41,91,5,2,7],[56,91,5,2,-4],[67,91,4,2,-7]],[[27,87,4,5,10],[57,87,5,5,-13],[79,74,4,5,-64]],[[60,83,5,7,-5],[73,82,4,7,-5]]],
 dog:[[[48,91,6,3,0],[66,91,4,2,-9]],[[29,86,5,5,8],[54,86,5,5,-12],[74,74,4,4,-55]],[[61,83,6,7,-6],[75,83,5,7,-10]]],
 dragon:[[],[[36,85,5,6,12],[64,85,5,6,-12]],[[33,83,5,7,13],[63,83,5,7,-4],[77,82,4,7,-8]]],
 shisa:[[[44,74,5,3,4],[62,74,5,3,-2]],[[32,71,5,4,12],[51,70,5,5,-3],[68,70,4,4,-8]],[[30,65,5,4,9],[57,64,5,5,-4],[77,64,4,5,-7]]],
 robot:[[[42,89,5,3,0],[64,89,5,3,-5]],[[39,87,7,4,36],[63,86,6,4,-25]],[[43,78,6,7,10],[62,79,6,7,-10]]]
 }
 const cuffs=boots[id]?.[age]||[];
 const pants=age===0?"M35 80Q50 83 65 80L68 85 61 90Q50 85 39 90L32 85Z":age===1?"M38 73Q52 76 63 73L62 86 54 86 51 80 48 86 39 86Z":"M36 73Q51 77 65 73L65 87 55 87 51 80 47 87 36 87Z"
 return <svg className="buddy-part-layers" viewBox="0 0 100 100" aria-hidden="true" data-parts={Object.keys(parts).join(" ")}>
 <defs>
 <clipPath id={uid+"hem"}><rect width="100" height={low}/></clipPath>
 <mask id={uid+"cut"} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100" style={{maskType:"alpha"}}>{drawing(0)}</mask>
 <linearGradient id={uid+"dye"}>{cloth.map((c,i)=><stop key={c} offset={[0,.26,.48,1][i]} stopColor={c}/>)}</linearGradient>
 <filter id={uid+"berry"} colorInterpolationFilters="sRGB">
 <feColorMatrix values="0 -7 7 0 -.07  0 0 0 0 0  0 0 0 0 0  0 -8 8 0 -.05" result="blue"/>
 <feColorMatrix in="SourceGraphic" values="0 0 1.45 0 0  0 .9 0 0 0  0 0 .79 0 0  0 0 0 1 0"/>
 <feComposite in2="blue" operator="in"/><feComposite in2="SourceGraphic" operator="over"/>
 </filter>
 </defs>
 {parts.top&&<g clipPath={"url(#"+uid+"hem)"}>{drawing(row,rose?{filter:"url(#"+uid+"berry)"}:{})}</g>}
 {parts.pants&&<g mask={"url(#"+uid+"cut)"} stroke={cloth[0]} strokeWidth=".45" fill={"url(#"+uid+"dye)"} strokeLinejoin="round">
 {person?<><path d={pants}/><path d={pants} fill="none" stroke="#fff0bc" strokeWidth=".32" strokeDasharray="1 .6"/>
 <path d={age?"M36 75Q50 79 65 75M43 76Q43 80 38 81M58 76Q59 80 64 81":"M34 82Q50 85 66 82"} fill="none" strokeWidth=".77"/>
 <circle cx="51" cy={age?76:83} r=".8" fill="#ffdc84"/></>:id==="dragon"&&!age?<><path d="M23 72Q50 82 77 70Q68 92 46 92Q27 91 23 72Z" opacity=".86"/><path d="M24 75Q50 84 76 73" fill="none" stroke="#ffeac0" strokeWidth="1.4"/><path d="M27 78Q50 86 73 76" fill="none" stroke="#ffeac0" strokeDasharray="1.1 1"/></>:
 cuffs.map(([x,y,w,h,t],i)=><g key={i} transform={"translate("+x+" "+y+") rotate("+t+") scale("+w/5+" "+h/6+")"}>
 <path d="M-5 -5Q0 -3 5 -5L5 5Q1 7 -5 5Z" opacity=".92"/>
 <path d="M-6 -6Q0 -4 6 -6L6 -3Q0 -1 -6 -3Z" fill={cloth[3]}/>
 <path d="M-5 -4Q0 -2 5 -4M-4 4Q0 5 4 4" fill="none" stroke="#fff2bf" strokeDasharray="1 .5"/>
 <circle cx="2" cy="0" r="1.1" fill="#ffda83"/></g>)}
 </g>}
 <BuddyAccessories id={id} age={age} parts={parts} layer="neck"/>
 <BuddyAccessories id={id} age={age} parts={parts} layer="glasses"/>
 </svg>
}

function BuddyWardrobeParts({s,id,age,balance}){
 const [slot,setSlot]=useState("top"),[preview,setPreview]=useState(undefined);
 const active=s.partsMode?s.partWear||{}:{};
 const shown=preview===undefined?active:{...active,[slot]:preview};
 const current=active[slot]||null;
 const group=BUDDY_PARTS[slot];
 const models=id==="robot"&&["top","pants"].includes(slot)?group.items.map(([k,label,price],i)=>[k,slot==="top"?(i?"夕焼けパーカー":"海色のジャケット"):(i?"青いブーツ":"砂色のブーツ"),price]):slot==="top"&&!["deforme","real"].includes(id)?group.items.map(([k,label,price])=>[k,k==="sea"?"海色のジャケット":"夕焼けパーカー",price]):slot==="pants"&&!["deforme","real"].includes(id) ? group.items.map(([k,label,price])=>[k,id==="dragon"&&age===0?(k==="sand"?"砂色のたまごカバー":"青のたまごカバー"):(k==="sand"?"砂色の足カバー":"青の足カバー"),price]):group.items;
 const cost=preview&&!(s.partOwned||[]).includes(slot+":"+preview)?group.items.find(i=>i[0]===preview)?.[2]||0:0;
 return <section className="buddy-part-shop">
 <div className="buddy-wardrobe-portrait"><BuddyPortrait id={id} outfit="basic" parts={shown} age={age}/><p role="status">{preview===undefined?"部位を選んで、下のアイテムを試着しよう。":"試着中。チケットはまだ使いません。"}</p></div>
 <div className="buddy-part-tabs" role="group" aria-label="着せ替える部位">{Object.keys(BUDDY_PARTS).map(k=><button type="button" key={k} aria-pressed={slot===k} onClick={()=>{setSlot(k);setPreview(undefined)}}>{k==="pants"&&id!=="deforme"?(id==="dragon"&&!age?"たまご":"足もと"):BUDDY_PARTS[k].name}</button>)}</div>
 <div className="buddy-part-options" role="group" aria-label={group.name+"の試着"}>{[[null,"外す",0],...models].map(([k,label,price])=><button type="button" key={k||"off"} aria-pressed={(preview===undefined?current:preview)===k} onClick={()=>setPreview(k)}><b>{label}</b><small>{current===k?(k?"着用中":"つけていない"):!k||!price?"無料":(s.partOwned||[]).includes(slot+":"+k)?"持っている":"チケット"+price+"枚"}</small></button>)}</div>
 {preview!==undefined&&<div className="buddy-confirm"><button type="button" disabled={cost>balance} onClick={()=>{buddyDispatch({type:"wear-part",target:id,slot,id:preview});setPreview(undefined)}}>{!preview?"外す":cost>balance?"あと"+(cost-balance)+"枚必要":cost?"チケット1枚で手に入れて着る":"この部位を着替える"}</button><button type="button" onClick={()=>setPreview(undefined)}>試着をやめる</button></div>}
 </section>;
}

function BuddyEvoCutoutPortrait({src}){
 const [readySrc,setReadySrc]=React.useState(null),imgRef=React.useRef(null);
 React.useEffect(()=>{const img=imgRef.current;if(img?.complete&&img.naturalWidth>0)setReadySrc(src)},[src]);
 return <span className="buddy-dressed-art buddy-evo-art" data-evo-cutout={src} data-ready={readySrc===src?"1":"0"} aria-hidden="true" style={{background:"transparent",mixBlendMode:"normal",filter:"none"}}>
  <img key={src} ref={imgRef} src={src} alt="" onLoad={()=>setReadySrc(src)} onError={e=>{e.currentTarget.style.visibility="hidden"}} style={{width:"100%",height:"100%",objectFit:"contain",borderRadius:0,background:"transparent",filter:"drop-shadow(0 2px 2px #372e3333)"}}/>
 </span>;
}

function BuddyPortrait({id,outfit=null,parts=null,age=0,animate=false,appearance=null}) {
 if(!id)return <span className="buddy-egg" aria-hidden="true">🥚</span>;
 const pet=buddyInfo(id);
 if(appearance)return <BuddyEvoCutoutPortrait src={appearance}/>;
 if(!outfit)return <img className="buddy-mini-art" src={pet.src} width="128" height="128" alt="" decoding="async" />;
 id=buddySpecies(id); const row=parts?0:Math.max(0,BUDDY_CLOTHES.findIndex(o=>o[0]===outfit));
 return <span aria-hidden="true" className={"buddy-dressed-art"+(animate?" buddy-room-react":"")} data-pet-look={id+":"+outfit+":"+age} style={{
   backgroundImage:parts?.top&&id!=="deforme"?"none":"url(pet-assets/"+pet.id+".webp?v=20261222-closet1)",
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
      <BuddyPortrait id={id} outfit={state.outfit} parts={state.partsMode?(state.partWear||{}):null} age={buddyShownAge(state)} appearance={buddyEvoAppearance(state)} />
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
      <BuddyPortrait id={id} outfit={s.outfit} parts={s.partsMode?(s.partWear||{}):null} age={buddyShownAge(s)} appearance={buddyEvoAppearance(s)} />
    </button>
    <div className="buddy-welcome-bubble">
      <span className="buddy-eyebrow">{id?buddyInfo(id).name+"からのひとこと":"相棒と理科を始めよう"}</span>

      <p>{line}</p>
    </div>
    <div className="buddy-welcome-actions">
      <button type="button" onClick={onDaily}>今日の5問 <span aria-hidden="true"> →</span></button>
      <button type="button" onClick={onRoom}>{id?"相棒のすみか":"相棒を迎える"}</button>
    </div>
  </div>;
}
function DailyTrack({s,won=false}){
 const n=(s.dailyWins||[]).length%6;
 return <section className="seaside-track"><div><strong>今日の5問</strong><b>{won?"6 / 6　達成！":n+" / 6 回満点"}</b></div>
 <div aria-hidden="true">{Array.from({length:6},(_,i)=><i key={i} className={won||i<n?"filled":""}>{won||i<n?"★":i+1}</i>)}</div>
 <p>{won?"一問一答の満点1回分！ 成長＋1・チケット＋1枚": "あと"+(6-n)+"回の満点で、成長＋1・チケット＋1枚"}</p></section>
}
function BuddyRules({s}){
 return <details className="seaside-rules"><summary>成長のしかた・チケットの使い方</summary>
 <h3>満点を集めよう</h3><p>一問一答は練習でもテストでも、全問正解で成長＋1、満点チケット＋1枚。「今日の5問」は5問すべてに正解した回を6回集めると同じ報酬だよ。連続でなくてOK。間違いの復習は対象外だよ。</p>
 <div className="seaside-steps">{BUDDY_EVO_LEVELS.map(([n,label],i)=><span key={n} className={buddyEvoCount(s)>=n?"done":""}>{label}<b>{n}回</b></span>)}</div>
 <p>オクポンは2・4・6回で行動を選んでね。チケットを使っても成長は戻らないよ。</p>
 <h3>アイテムを手に入れよう</h3><p>「着せ替え」で相棒と部位を選び、試着してから購入を確定。「家具」は気になる品を選んで、必要な枚数を確認してから置こう。持っているものは無料で何度でも使えるよ。「仲間」は1人3枚だよ。</p></details>
}
function OutfitStudio({s,age,balance,leave,visit}){
 const [who,pick]=useState(s.starter),[mode,switchMode]=useState("parts"),[fit,tryOn]=useState(null)
 const main=who===s.starter,look=companionLook(s,who),size=main?age:0;
 const row=BUDDY_CLOTHES.find(r=>r[0]===fit),cost=fit&&!s.clothes.includes(fit)?row[2]:0;
 return <div className="studio">
 <h2>だれを着替えさせる？</h2>
 <div className="studio-cast">{buddyLineup(s).map(id=>{
 const worn=companionLook(s,id);
 return <button type="button" key={id} aria-pressed={id===who} onClick={()=>{pick(id);tryOn(null)}}><BuddyPortrait id={id} outfit={worn.outfit} parts={worn.partsMode?worn.partWear:null} age={id===s.starter?age:0} appearance={id===s.starter?buddyEvoAppearance(s):null}/>{buddyInfo(id).name}</button>})}</div>
 {main&&buddyEvoAppearance(s)?<div className="buddy-wardrobe-portrait"><BuddyPortrait id={who} appearance={buddyEvoAppearance(s)} age={size}/><p>進化した姿は固定です。専用衣装ができるまでは購入済み衣装を保存しておきます。</p></div>:<>
 <div className="buddy-part-tabs" role="group" aria-label="衣装の選び方">{["parts","set"].map((m,i)=><button key={m} aria-pressed={mode===m} onClick={()=>{switchMode(m);tryOn(null)}}>{i?"全身コーデ":"部位ごとに選ぶ"}</button>)}</div>
 {mode==="parts"?<BuddyWardrobeParts key={who} s={{...s,...look}} id={who} age={size} balance={balance}/>:<>
 <div className="buddy-wardrobe-portrait"><BuddyPortrait id={who} outfit={fit||look.outfit} parts={!fit&&look.partsMode?look.partWear:null} age={size}/><p>{fit?"試着中　"+row[1]:"全身コーデを選んでね"}</p></div>
 <div className="buddy-wardrobe-grid">{BUDDY_CLOTHES.map(([key,name,price])=><button key={key} aria-pressed={fit===key} onClick={()=>tryOn(key)}><BuddyPortrait id={who} outfit={key} age={size}/><b>{name}</b><small>{!look.partsMode&&look.outfit===key?"着用中":s.clothes.includes(key)?"持っている":price+"枚"}</small></button>)}</div>
 {fit&&<div className="buddy-confirm"><button disabled={cost>balance} onClick={()=>{buddyDispatch({type:"wear",target:who,id:fit});tryOn(null)}}>{cost>balance?"あと"+(cost-balance)+"枚必要":cost?cost+"枚で購入して着る":"このコーデを着る"}</button><button onClick={()=>tryOn(null)}>やめる</button></div>}</>}
 </>}
 <button onClick={()=>visit(who)}>すみかで見る</button><p>服はみんなで共有できるよ。着る組み合わせは一人ずつ保存します。</p>
 </div>
}
function BuddyFurnitureArt({id}){
 const i=["mat","cushion","ball","bench","desk","sofa"].indexOf(id);
 return <span aria-hidden="true" className={"buddy-prop piece piece-"+id} style={{backgroundPosition:(i%2*100)+"% "+([0,50,100][Math.floor(i/2)])+"%"}}/>
}
function FurnitureStore({s,balance,leave}){
 const [pick,choose]=useState(null)
 const row=BUDDY_PROPS.find(([key])=>key===pick),price=row&&!s.props.includes(pick)?row[2]:0
 return <section><h2>海辺の家具店</h2><p>好きな家具を選んでね。砂浜には1点ずつ置けるよ。</p>
 <div className="seaside-shop">{BUDDY_PROPS.map(([key,label,cost])=><button key={key} aria-pressed={pick===key} onClick={()=>choose(key)}><BuddyFurnitureArt id={key}/><b>{label}</b><small>{s.prop===key?"配置中":s.props.includes(key)?"持っている":cost+"枚"}</small></button>)}</div>
 {row&&<div className="buddy-confirm"><b>{row[1]}</b><button disabled={balance<price} onClick={()=>{buddyDispatch({type:"place",id:s.prop===pick?null:pick});leave()}}>{s.prop===pick?"片づける":balance<price?"あと"+(price-balance)+"枚必要":price?price+"枚で購入して置く":"置く"}</button><button onClick={()=>choose(null)}>やめる</button></div>}
 </section>
}

// Each anchor describes a joint or a soft region in the original 100-unit artwork.
// A displacement field is shared by the illustration and every piece of clothing.
const beachJoints={
 deforme:[[30,80,67,80,37,89,62,89],[39,61,65,61,41,91,61,91],[33,72,70,72,41,91,62,91]],
 real:[[37,79,61,79,40,90,60,90],[36,53,62,53,42,91,58,91],[34,55,66,55,42,91,58,91]],
 robot:[[30,84,69,84,43,91,62,91],[35,82,74,65,34,89,68,89],[35,57,70,59,37,90,68,90]],
 dog:[[30,84,75,83,43,92,63,92],[59,76,77,73,28,88,56,91],[56,69,70,68,39,91,72,91]],
 cat:[[41,80,66,80,42,92,65,92],[54,68,80,76,29,88,59,90],[57,67,72,68,44,89,73,91]],
 dragon:[[43,58,62,58,34,86,66,86],[32,50,80,76,37,89,66,91],[21,36,87,35,34,89,72,89]],
 shisa:[[30,64,68,62,43,75,61,75],[40,53,70,52,32,74,66,74],[28,45,75,48,32,69,74,69]]
};
function JointFilter({filterId}){
 return <svg width="0" height="0" style={{position:"absolute"}} aria-hidden="true"><defs>
 <filter id={filterId} x="0" y="0" width="100%" height="100%" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
 <feImage preserveAspectRatio="none" x="0" y="0" width="1" height="1" result="joints"/>
 <feDisplacementMap in="SourceGraphic" in2="joints" scale=".32" xChannelSelector="R" yChannelSelector="G"/>
 </filter></defs></svg>
}
function beachMotion(actor,id,age,filterId){
 const [lx,ly,rx,ry,fx,fy,gx,gy]=beachJoints[id][age],eyes=BUDDY_FACE_RIGS[id][age][0];
 const human=id==="deforme"||id==="real",machine=id==="robot",dragon=id==="dragon",wing=dragon&&age>0;
 const modes=human?["wave","look","bow","stretch","jump"]:machine?["scan","wave","jump","look"]:wing?["flap","look","bow","jump"]:["look","ears","bow","stretch","jump"];
 const N=52,canvas=document.createElement("canvas");canvas.width=canvas.height=N;
 const ctx=canvas.getContext("2d"),frame=ctx.createImageData(N,N),rgba=frame.data;
 const target=document.getElementById(filterId).querySelector("feImage")
 const cortex=(cx,cy,w,h)=>{const a=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){
 const d=(((x+.5)*100/N-cx)/w)**2+(((y+.5)*100/N-cy)/h)**2;
 if(d<1)a.push([4*(y*N+x),(1-d)**2*8])}return a}
 const [ex,ey]=eyes[0],head=cortex(ex,ey,40,34),chest=cortex(51,(ey+fy)/2,34,29),
 left=cortex(lx,ly,wing?27:17,wing?30:21),right=cortex(rx,ry,18,21),foot=cortex(fx,fy,16,18),paw=cortex(gx,gy,15,19),
 tail=cortex(...(machine?[49,ey-20,13,17]:id==="cat"?[19,age?46:81,20,32]:id==="dog"?[20,age===1?58:70,18,24]:[21,69,21,23])),
 ear=cortex(ex-12,ey-12,13,17),ear2=cortex(ex+10,ey-15,12,18)
 const bend=(a,dx,dy)=>{for(const [i,v] of a){rgba[i]-=dx*v;rgba[i+1]-=dy*v}}
 const wingTip=cortex(age===2?12:23,age===2?28:48,20,26),wingEdge=cortex(88,age===2?26:40,17,23)
 const wristL=cortex(lx,ly+3,12,14),wristR=cortex(rx,ry+3,12,14)
 let last=0,until=0,mode="",start=0,prev="",node,blink=0,nonce=-1;
 return function(now,air,phase,action,moving,reduced,reaction=0){
 const art=actor.querySelector(".buddy-dressed-art");if(!art)return 0;
 if(reduced){art.style.filter="none";node=null;return 0}
 if(action!==prev||nonce!==reaction){prev=action;nonce=reaction;until=0}
 if(now>=until){mode=action||modes[Math.floor(Math.random()*modes.length)];start=now;until=now+1750+Math.random()*2000}
 const t=(now-start)/1000,pi=Math.PI,s=Math.sin,cycle=s(Math.min(1,t/1.55)*pi),osc=s(t*9)*cycle
 const jumping=(mode==="jump"||mode==="praise")&&!moving,flight=jumping?Math.max(0,1-((t-.52)/.31)**2):0
 const lift=flight*(machine?22:32)
 if(now-last<42&&node===art)return lift
 last=now;actor.dataset.motion=moving?"stride":mode;
 for(let i=0;i<rgba.length;i+=4){rgba[i]=rgba[i+1]=128;rgba[i+3]=255}
 const impact=jumping?Math.max(0,1-Math.abs(t-.15)*7)+Math.max(0,1-Math.abs(t-.88)*6)*.68:0;
 const gait=moving?s(phase*pi*2):0,up=flight+.28*air,look=mode==="look"||mode==="scan"?osc:0,
 nod=["bow","study","desk","pat","sofa","bench","cushion"].includes(mode)?cycle:0,reach=mode==="stretch"?cycle:0;
 bend(head,look*3+nod*1.8,impact*5-up*2+nod*4-reach*1.5)
 bend(chest,look,impact*3.5+nod*1.8-up*1.4+1.1*s(now*.0035))
 const flap=wing?(s(now*.012)*(2+air*2)+(mode==="flap"?osc*4:0)):0
 if(wing){bend(wingTip,-2*up,flap*1.6-up*6);bend(wingEdge,up,flap*1.8-up*5)}
 if(human||machine){
   bend(wristR,up*3+gait*2+osc*2,-up*4-(mode==="wave"?cycle*4:0))
   bend(wristL,-up*3-gait*2,-up*4)
 }
 bend(left,-2*up-gait*2-2*reach,-up*4-flap+impact*2+reach*(human?-6:2))
 bend(right,2*up+gait*2+(mode==="wave"?osc*4:0)+reach*2,-up*5-flap+impact*2-(mode==="wave"?cycle*7:0)-reach*5)
 bend(foot,-up*2+gait*4,-up*5-3*Math.max(0,gait)+impact*.6)
 bend(paw,up*2-gait*4,-up*4+3*Math.min(0,gait)+(mode==="ball"?-4*osc:0))
 if(!human)bend(tail,s(now*.008)*2,(machine?1:3)*s(now*.006)+air*2)
 if(!human&&!machine){bend(ear,-up*2,(mode==="ears"?osc*3:0)+up*2);bend(ear2,up,up*3+osc*1.6)}
 if(now>blink+175)blink=now+1800+Math.random()*3000
 if(now>=blink&&!machine&&!nod&&!up)for(const [x,y,w,h] of eyes){
 const amount=s(pi*(now-blink)/175)
 bend(cortex(x,y-h*.7,w*1.8,h*1.45),0,h*.58*amount)
 bend(cortex(x,y+h*.7,w*1.8,h*1.45),0,-h*.58*amount)}
 ctx.putImageData(frame,0,0);target.setAttribute("href",canvas.toDataURL())
 if(node!==art){art.style.filter='url("#'+filterId+'")';node=art}
 return lift
 }
}

const BUDDY_BEACH_ROUTES=[
 [[.47,.79],[.25,.75],[.35,.87],[.64,.88],[.76,.80],[.58,.75]],
 [[.80,.58],[.86,.62],[.75,.65],[.71,.58]],
 [[.21,.57],[.12,.63],[.26,.65],[.19,.59]],
];
const BUDDY_BEACH_SPOTS={bench:[.47,.69],sofa:[.47,.72],desk:[.44,.70],ball:[.74,.72],cushion:[.47,.74],mat:[.47,.75],study:[.36,.73]};
const BUDDY_BEACH_LINES={bench:"海風が気持ちいいね。",desk:"机に向かって、今日の復習！",sofa:"ここで少しひと休み。",
 ball:"ボール、ころころ！",cushion:"ふかふか。少しひと休み。",mat:"マットの上は気持ちいいな。",study:"ノートを開いたよ。いっしょに理科をやろう。"
};
function BuddyBeachBook(){
 return <svg viewBox="0 0 80 48" aria-hidden="true"><ellipse cx="39" cy="37" rx="35" ry="6" fill="#927551" opacity=".24"/><path d="M5 10Q22 4 40 13Q59 4 75 10L72 35Q55 31 40 39Q23 30 8 35Z" fill="#709f98" stroke="#49675f" strokeWidth="2"/><path d="M8 9Q23 4 40 12Q57 4 72 9L69 31Q54 28 40 35Q24 28 11 31Z" fill="#fff2d5" stroke="#8b7c5e" strokeWidth="1.6"/><path d="M40 12V35M15 14q12-1 19 3m-18 2q12-1 18 3m-17 2q10-1 17 3m12-9q10-4 19-3m-19 8q10-4 18-3m-18 8q9-4 17-3" fill="none" stroke="#a79b81" strokeWidth="1.4"/></svg>;
}
function BuddyActionArt({action,nonce}){
  if(!action)return null;
  const x=action==="pat"?<><path d="M49 9c-1-6-7-7-9-1l-2 12-5-3c-4-2-7 2-4 6l8 11c10 8 20-1 20-9l1-10c0-5-6-5-7 0l-1 4Z" fill="#f7cda4" stroke="#845849" strokeWidth="2"/><path d="M20 16q-6 3-8 9m13 0q-6 3-8 9" fill="none" stroke="#a8786e" strokeWidth="2" strokeLinecap="round"/></>:action==="praise"?<>{[[23,16],[50,8],[77,18]].map(([cx,cy],i)=><path key={i} className="buddy-award-star" style={{animationDelay:(i*90)+"ms"}} d={`M${cx} ${cy-7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z`} fill="#ffdf83" stroke="#9c672f" strokeWidth="1.2"/>)}</>:action==="cushion"?<text x="39" y="25" fill="#345e65" fontWeight="bold" fontSize="16">Z z</text>:null;
  return x&&<svg className={"buddy-action-art action-"+action} key={nonce} viewBox="0 0 100 45" aria-hidden="true">{x}</svg>;
}
function BuddyStudyTools(){
 return <div className="buddy-study-props" aria-hidden="true"><BuddyBeachBook/><svg className="buddy-study-writing" viewBox="0 0 100 62">
 <path className="buddy-study-marks" d="M37 23h14m-13 5h11m4 5h12" fill="none" stroke="#397c73" strokeWidth="2" strokeLinecap="round"/>
 <path className="buddy-study-page" d="M53 15 72 21 67 40 53 34Z" fill="#fff0c7" stroke="#b69765"/>
 <g className="buddy-study-pencil"><path d="M62 20 77 3" stroke="#b67b37" strokeWidth="5" strokeLinecap="round"/><path d="M62 20 59 23" stroke="#514037" strokeWidth="2" strokeLinecap="round"/></g>
 </svg></div>;
}
function BuddyBeachActor({id,outfit,parts=null,appearance=null,age,lane=0,task,onArrive,onPat,reaction=0,action=null}){
 const filterId="moves"+React.useId().replace(/[^a-z0-9]/gi,"");
 const ref=React.useRef(null),lift=React.useRef(null),shadow=React.useRef(null);
 const input=React.useRef({}),pauseUntil=React.useRef(0);
 input.current={task,onArrive,action,reaction};
 React.useEffect(()=>{if(reaction)pauseUntil.current=performance.now()+2100;},[reaction]);
 React.useEffect(()=>{
  const actor=ref.current, scene=actor.parentElement, route=BUDDY_BEACH_ROUTES[lane];
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  let [x,y]=route[0], next=1, seenTask=0, waiting=1700+lane*580, hold=0, move=null, pending=null;
  let t0=null, raf=0, visible=true, w=scene.clientWidth, h=scene.clientHeight;
  const pose=beachMotion(actor,id,age,filterId);
  const draw=(hop=0,lean=0,phase=0)=>{
    const jump=appearance?0:pose(performance.now(),hop/8,phase,input.current.action,!!move,media.matches,input.current.reaction);
    hop=jump+hop*(id==="dragon"||!age ? .68 : .28);
    shadow.current.style.scale=String(1-Math.min(.45,hop*.014));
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
   if(appearance||media.matches){
    if(pending){const spot=BUDDY_BEACH_SPOTS[pending.kind];if(spot&&!appearance)[x,y]=spot;input.current.onArrive?.(pending);pending=null;}
    move=null;actor.dataset.travel="planted";draw();start();return;
   }
   if(input.current.action==="jump"&&move&&!pending){move=null;actor.dataset.travel="planted";waiting=1600;}
   if(!move && (pending||now>=pauseUntil.current)){
    if(pending||((hold=Math.max(0,hold-dt))===0&&(waiting=Math.max(0,waiting-dt))===0)){
      const target=pending, [tx,ty]=target?BUDDY_BEACH_SPOTS[target.kind]:route[next=(next+1+Math.floor(Math.random()*(route.length-1)))%route.length];
      const dist=Math.hypot((tx-x)*w,(ty-y)*h);
      const hops=Math.max(1,Math.ceil(dist/(lane?16:18)));
      move={x,y,tx,ty,target,ms:0,duration:hops*(lane?380:415),hops};actor.dataset.travel="moving";pending=null;
    }
   }
   if(move){
    move.ms=Math.min(move.duration,move.ms+dt);const p=move.ms/move.duration;
    const piece=p*move.hops, completed=Math.floor(piece), phase=piece-completed, air=Math.min(1,Math.max(0,(phase-.09)/.82));
    const smooth=id==="dragon"&&!age?air*air*(3-2*air):phase, pos=Math.min(1,(completed+smooth)/move.hops);
    x=move.x+(move.tx-move.x)*pos;y=move.y+(move.ty-move.y)*pos;
    const hop=Math.sin(Math.PI*air);draw(hop*(lane?5:8),Math.sign(move.tx-move.x)*hop*2.4,phase);
    if(!move.target&&now<pauseUntil.current&&(air===1||p===1)){move=null;actor.dataset.travel="planted";waiting=980;draw();start();return;}
    if(p===1){
     if(move.target&&!pending){input.current.onArrive?.(move.target);hold=move.target.kind==="study"?6800:4700;}
     move=null;actor.dataset.travel="planted";waiting=1700+Math.random()*3000;
    }
   }else draw();
   start();
  }
  actor.style.opacity="1";actor.dataset.travel="planted";draw();resize.observe(scene);observer.observe(scene);
  document.addEventListener("visibilitychange",start);start();
  return()=>{stop();resize.disconnect();observer.disconnect();document.removeEventListener("visibilitychange",start);};
 },[id,lane,age,appearance]);
 return <div className={"buddy-beach-actor lane-"+lane} ref={ref} data-roam-actor={id}>
   <JointFilter filterId={filterId}/><span className="buddy-beach-shadow" ref={shadow} aria-hidden="true"/>
   <div className="buddy-beach-lift" ref={lift}>
    {lane===0?<button type="button" className="buddy-room-pet" aria-label={buddyInfo(id).name+"をなでる"} onClick={onPat} data-action={action||"idle"}>
      <BuddyPortrait key={age} id={id} outfit={outfit} parts={parts} age={age} appearance={appearance}/>
      <BuddyActionArt action={action} nonce={reaction}/>
    </button>:<BuddyPortrait id={id} outfit={outfit} parts={parts} age={age}/>}
   </div>
 </div>;
}
function PetSandbox({s,onChange,showMotion=false,onMotion,onArt}){
 const current=s.testSelection||(s.masteryActive?"mastery:"+s.masteryActive:s.starter?"species:"+buddySpecies(s.starter):"");
 const count=buddyEvoCount(s),stage=buddyEvoLevel(s),next=BUDDY_EVO_LEVELS[stage+1];
 const pick=(selection,n,direct=false)=>{if(!selection)return;buddyDispatch({type:"test-preview",selection,count:n});onChange?.(selection,direct);};
 const direct=(selection)=>{if(!selection)return;pick(selection,selection.startsWith("species:")?0:selection.startsWith("youth:")?undefined:6,true);};
 const isYouth=current.startsWith("youth:");
 return <section className="buddy-evo-progress" aria-label="テスト専用の自由育成" data-free-inspection="1" style={{marginTop:10,padding:12}}>
  <div className="buddy-evo-heading"><b>テスト専用：自由育成</b><span>チケット 無制限</span></div>
  <p>本番とは別保存。基本モデルの動作と、各進化イラストの見た目を確認できます。</p>
  {s.starter&&<div className="buddy-room-care" role="group" aria-label="確認モード"><button type="button" aria-pressed={showMotion} onClick={onMotion}>以前の動作モデルを見る</button><button type="button" aria-pressed={!showMotion} onClick={onArt}>進化イラストを見る</button></div>}
  <p style={{fontSize:12,marginTop:4}}>動作モデル：6種類・散歩・休憩・勉強・喜ぶ。進化イラスト：専用アニメーションは未制作。</p>
  <label style={{display:"grid",gap:4,marginBottom:8,fontWeight:700}}>キャラクター・進化先
   <select aria-label="確認したいキャラクター" value={current} onChange={e=>direct(e.target.value)} style={{width:"100%",padding:10,border:"1px solid #b4cbd0",borderRadius:10,background:"white",fontSize:15}}>
    <option value="">選択してください</option>
    <optgroup label="基本キャラクター">{BUDDY_IDS.map(id=><option key={id} value={"species:"+id}>{buddyInfo(id).name}</option>)}</optgroup>
    <optgroup label="オクポン：大人の10系統">{Object.entries(BUDDY_EVO_ROUTES).map(([id,o])=><option key={id} value={"route:"+id}>{o.name}</option>)}</optgroup>
    <optgroup label="オクポン：スポーツ6種">{BUDDY_EVO_SPORTS.map(([id,name])=><option key={id} value={"sport:"+id}>{name}</option>)}</optgroup>
    <optgroup label="オクポン：途中姿20種">{Array.from({length:20},(_,i)=><option key={i} value={"youth:"+i}>途中姿 No.{i+1}</option>)}</optgroup>
    <optgroup label="学年マスター限定">{BUDDY_GRADE_RARES.map(r=><option key={r.id} value={"mastery:"+r.id}>{r.grade}：{r.name}</option>)}</optgroup>
   </select>
  </label>
  {s.starter&&<><label style={{display:"grid",gap:4,fontWeight:700}}>成長段階
   <select aria-label="確認したい成長段階" disabled={isYouth} value={BUDDY_EVO_LEVELS[stage][0]} onChange={e=>pick(current,Number(e.target.value))} style={{width:"100%",padding:10,border:"1px solid #b4cbd0",borderRadius:10,background:"white",fontSize:15}}>{BUDDY_EVO_LEVELS.map(([n,label],i)=><option key={n} value={n}>{i+1} / 5　{label}</option>)}</select>
  </label>
  <div className="buddy-room-care" style={{marginTop:8}}><button type="button" disabled={!next||isYouth} onClick={()=>pick(current,next[0])}>1段階進める</button><button type="button" disabled={isYouth} onClick={()=>pick(current,6)}>すぐ大人にする</button><button type="button" disabled={isYouth} onClick={()=>pick(current,0)}>赤ちゃんに戻す</button></div>
  {isYouth&&<p>途中姿は個別に確認できます。段階を変える場合は基本キャラクターか進化先を選び直してください。</p>}</>}
 </section>;
}
function ScienceBuddyRoom({onDaily}){
  const {goBack}=React.useContext(ScienceNavigation);
  React.useLayoutEffect(()=>{window.scrollTo(0,0);},[]);
  const s=useBuddyState(),id=s.starter,pet=buddyInfo(id),age=buddyShownAge(s),realAge=buddyAge(s),balance=buddyBalance(s);
  const [guest,invite]=useState(null);
  const [tab,setTab]=useState("すみか"),[pending,setPending]=useState(null);
  const [showMotion,setShowMotion]=useState(()=>BUDDY_TEST_MODE&&(!buddyEvoAppearance(s)||(s.testSelection||"").startsWith("species:")));

  const [status,setStatus]=useState({n:0,line:"来てくれてうれしい！"});
  const [beachTask,setBeachTask]=useState(null),[behavior,setBehavior]=useState(null),[hasStudy,setHasStudy]=useState(false);
  const requestNo=React.useRef(0), behaviorTimer=React.useRef(null), careTimer=React.useRef(null), beachScene=React.useRef(null);
  React.useEffect(()=>()=>{clearTimeout(behaviorTimer.current);clearTimeout(careTimer.current)},[]);
  const [starterLine]=useBuddySpeech(id||"none","buddy-room","room");
  const react=(line,action=null)=>{
 clearTimeout(careTimer.current);clearTimeout(behaviorTimer.current);
 if(action){requestNo.current++;setBeachTask(null);}
 setBehavior(null);
 setStatus(v=>({n:v.n+1,line,action,override:true}));
 careTimer.current=setTimeout(()=>setStatus(v=>({...v,action:null,override:false})),2100);
 };
  const changeTab=t=>{setPending(null);setBeachTask(null);setBehavior(null);setHasStudy(false);clearTimeout(behaviorTimer.current);clearTimeout(careTimer.current);setStatus(v=>({...v,action:null,override:false}));setTab(t);};
  const beachAction=kind=>{
    if(["desk","study"].includes(kind))setHasStudy(true);
    if(kind===behavior)return;
    clearTimeout(behaviorTimer.current);clearTimeout(careTimer.current);setBehavior(null);
    setBeachTask({kind,seq:++requestNo.current});
    const scene=beachScene.current;
    if(scene&&scene.getBoundingClientRect().bottom<innerHeight*.38)
      scene.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    setStatus(v=>({...v,action:null,override:true,line:buddyActionSay(id,"going",kind==="study"?"勉強する場所に行くね。":"あっちに行ってみるね。")}));
  };
  const arrived=task=>{
    if(task.seq!==requestNo.current)return;
    setBehavior(task.kind);
    setStatus(v=>({...v,action:task.kind,override:true,line:buddyActionSay(id,task.kind,BUDDY_BEACH_LINES[task.kind])}));
    behaviorTimer.current=setTimeout(()=>{
      setBehavior(null);setBeachTask(null);
      setStatus(v=>({...v,action:null,override:false,line:buddyActionSay(id,"walk","もう少し、すみかを散歩しようかな。")}));
    },task.kind==="study"?6500:4350);
  };
  const announce=()=>id&&react(buddySay(id,"tap","room-tap"));
  const showScene=motion=>{setShowMotion(motion);changeTab("すみか");setTimeout(()=>beachScene.current?.scrollIntoView({block:"center",behavior:"smooth"}),500);};
  const testChange=(selection,direct)=>{if(direct)setShowMotion(selection.startsWith("species:"));changeTab("すみか");};
  const testControls=<PetSandbox s={s} onChange={testChange} showMotion={showMotion} onMotion={()=>showScene(true)} onArt={()=>showScene(false)}/>;
  if(!id) return <section className="buddy-room">
    <header className="buddy-room-header"><div><span className="buddy-eyebrow">最初の相棒</span><h1>どの子を迎える？</h1></div><button type="button" onClick={goBack}>← 戻る</button></header>
    {BUDDY_TEST_MODE&&testControls}
    <p>大人になるまでは選んだ相棒を育てます。今までの満点回数・チケット・購入品はそのまま引き継ぎます。</p>
    <div className="buddy-pet-grid" role="group" aria-label="最初の相棒の候補">
      {BUDDY_SELECTABLE.map(o=><button key={o.id} type="button" aria-pressed={pending===o.id} onClick={()=>setPending(o.id)}><BuddyPortrait id={o.id} />{o.name}</button>)}
      {BUDDY_GRADE_RARES.filter(r=>buddyMasteryBook(s).includes(r.id)).map(r=><button key={"mastery:"+r.id} type="button" aria-pressed={pending==="mastery:"+r.id} data-mastery-option={r.id} onClick={()=>setPending("mastery:"+r.id)}><BuddyEvoCutoutPortrait src={buddyEvoAsset(r.stages[0]||r.art)}/>{r.name}</button>)}
    </div>
    {pending&&<div className="buddy-confirm"><p><b>{pending.startsWith("mastery:")?buddyMasteryInfo(pending.slice(8))?.name:buddyInfo(pending).name}</b>を迎えますか？　大人になると図鑑に残して次の相棒を迎えられます。</p><div>
      <button type="button" onClick={()=>{buddyDispatch(pending.startsWith("mastery:")?{type:"start-mastery",id:pending.slice(8)}:{type:"start",id:pending});changeTab("すみか");react("今日からよろしくね！");}}>この子に決める</button>
      <button type="button" onClick={()=>setPending(null)}>まだ選ぶ</button>
    </div></div>}
  </section>;
  return <section className="buddy-room">
    <header className="buddy-room-header"><div><span className="buddy-eyebrow">{buddyMasteryInfo(s.masteryActive)?.name||pet.name}・{buddyEvoLabel(s)}</span><h1>相棒のすみか</h1></div><button type="button" onClick={goBack}>← 戻る</button></header>
    <div className="buddy-ticketbar"><b>満点チケット　{BUDDY_TEST_MODE?"無制限":balance+"枚"}</b><span>{BUDDY_TEST_MODE?"確認用・購入自由":"一問一答の満点1回で＋1枚"}</span></div>
    {BUDDY_TEST_MODE&&testControls}
    <BuddyRules s={s}/>
    <div className="buddy-room-tabs" role="group" aria-label="相棒のメニュー">
      {["すみか","着せ替え","家具","仲間","図鑑","日記","通知"].map(t=><button key={t} aria-pressed={tab===t} type="button" onClick={()=>changeTab(t)}>{t}</button>)}
    </div>
    {tab==="すみか"&&<>
      <ScienceBuddyEvolutionProgress s={s} onChanged={react}/>
      <DotPetRoomScene s={s} id={id} forceMotionPreview={BUDDY_TEST_MODE&&showMotion} beachScene={beachScene} beachTask={beachTask} arrived={arrived} status={status} react={react} beachAction={beachAction}><div className="buddy-room-scene" ref={beachScene}>
        <img className="buddy-room-bg" src="pet-habitat.jpg?v=20261222-guide" alt="" width="650" height="433" />
        {s.prop&&<button type="button" className={"buddy-beach-prop prop-"+s.prop+(behavior===s.prop?" is-playing":"")} aria-label={BUDDY_PROPS.find(o=>o[0]===s.prop)[1]+"で遊ぶ"} onClick={()=>beachAction(s.prop)}><BuddyFurnitureArt id={s.prop}/></button>}
        {behavior==="study"&&<div className="buddy-beach-book"><BuddyStudyTools/></div>}

        {[...new Set([guest,...s.friends].filter(Boolean).map(buddySpecies))].filter(f=>f!==id).slice(0,2).map((f,i)=><BuddyBeachActor id={f} outfit={companionLook(s,f).outfit} parts={companionLook(s,f).partsMode?companionLook(s,f).partWear:null} age={0} lane={i+1} key={f}/>)}
        <BuddyBeachActor id={id} appearance={buddyEvoAppearance(s)} outfit={s.outfit} parts={s.partsMode?(s.partWear||{}):null} age={age} task={beachTask} onArrive={arrived} onPat={()=>react(buddyActionSay(id,"pat","なでてくれてありがとう！"),"pat")} reaction={status.n} action={status.action}/>
      </div></DotPetRoomScene>
      <p role="status" className="buddy-room-message"><b>{pet.name}</b>「{status.override||beachTask?status.line:starterLine||status.line}」</p>
      <div className="buddy-room-care" role="group" aria-label="相棒とふれあう">
        <button type="button" onClick={()=>react(buddyActionSay(id,"pat","もう一回なでてくれる？"),"pat")}>なでる</button>
        <button type="button" onClick={()=>react(buddyActionSay(id,"praise","えへへ。いっしょにがんばろうね！"),"praise")}>ほめる</button><button type="button" onClick={()=>react("いくよ、せーの！","jump")}>ジャンプ</button>
      </div>
      <div className="buddy-room-care" role="group" aria-label="すみかでの行動">
        <button type="button" onClick={()=>s.prop?beachAction(s.prop):changeTab("家具")}>{s.prop?({desk:"机で勉強",bench:"ベンチで休む",sofa:"ソファで休む"}[s.prop]||"家具で遊ぶ"):"家具を置く"}</button>
        <button type="button" onClick={()=>beachAction("study")}>いっしょに勉強</button>
      </div>
      {hasStudy&&<button type="button" onClick={onDaily}>今日の5問に進む</button>}
      <DailyTrack s={s}/><p className="text-xs text-slate-600">成長6回で5段階目の大人に成長。オクポンの完成姿はひみつです。相棒とチケットはこの端末のブラウザに保存されます。</p>
    </>}
    {tab==="図鑑"&&<ScienceBuddyCollection s={s}/>}
    {tab==="通知"&&<ScienceBuddyReminder starter={id}/> }
    {tab==="着せ替え"&&<OutfitStudio key={id} visit={who=>{invite(who);changeTab("すみか")}} s={s} age={age} balance={balance} leave={()=>changeTab("すみか")}/>}
    {tab==="家具"&&<FurnitureStore s={s} balance={balance} leave={()=>changeTab("すみか")}/>}
    {tab==="仲間"&&<>
      <p>最初の相棒は <b>{pet.name}</b> のまま。満点チケット{BUDDY_FRIEND_PRICE}枚で、新しい子を仲間として迎えられます。</p>
      <div className="buddy-pet-grid" role="group" aria-label="仲間コレクション">{BUDDY_SELECTABLE.map(o=>{
        const main=o.id===id,owned=s.friends.map(buddySpecies).includes(o.id);
        return <button type="button" key={o.id} disabled={main||owned} aria-pressed={pending===o.id} onClick={()=>setPending(o.id)}><BuddyPortrait id={o.id} outfit={companionLook(s,o.id).outfit} parts={companionLook(s,o.id).partsMode?companionLook(s,o.id).partWear:null} age={main?age:0}/><b>{o.name}</b><small>{main?"最初の相棒":owned?"仲間":"まだ出会っていない"}</small></button>;
      })}</div>
      {pending&&<div className="buddy-confirm"><p>{buddyInfo(pending).name}を仲間にしますか？</p><button type="button" disabled={balance<BUDDY_FRIEND_PRICE} onClick={()=>{buddyDispatch({type:"friend",id:pending,label:buddyInfo(pending).name});setPending(null);}}>{balance<BUDDY_FRIEND_PRICE?"あと"+(BUDDY_FRIEND_PRICE-balance)+"枚必要":BUDDY_FRIEND_PRICE+"枚で仲間に迎える"}</button><button type="button" onClick={()=>setPending(null)}>やめる</button></div>}
    </>}
    {tab==="日記"&&<>
      <h2>{buddyEvoLabel(s)}の{pet.name}</h2>
      <p>累計の成長回数：{s.earned.length}回。服や家具にチケットを使っても、成長はそのままです。</p>
      <div className="buddy-wardrobe-portrait"><BuddyPortrait id={id} outfit={s.outfit} parts={s.partsMode?(s.partWear||{}):null} age={realAge} appearance={buddyEvoAppearance(s)}/><p>{buddyEvoAdult(s)?"大人になりました。":"育成 "+buddyEvoCount(s)+" 回。満点6回で大人に成長します。"}</p></div>
      <ul className="buddy-diary-list">{s.diary.map((v,i)=><li key={v.at+":"+i}><time>{new Date(v.at).toLocaleDateString("ja-JP",{timeZone:"Asia/Tokyo"})}</time> {v.info}</li>)}</ul>
    </>}
  </section>;
}

function BuddyAdvicePortrait({state}){
 return <div className="buddy-advice-portrait"><BuddyPortrait id={state.starter} outfit={state.outfit} parts={state.partsMode?(state.partWear||{}):null} age={buddyShownAge(state)} appearance={buddyEvoAppearance(state)}/></div>;
}
function buddyAdviceName(v){return v.topic?buddyUnitLabel(v.unit)+"｜"+v.topic:buddyUnitLabel(v.unit);}
function BuddyAdviceEvidence({item,label,tone}){
 return <div className={"buddy-advice-evidence "+tone}><span>{label}</span><b>{buddyAdviceName(item)}</b><strong>{item.score}/{item.total}問正解（{Math.round(item.score/item.total*100)}%）</strong></div>;
}
function ScienceBuddyLearningCard({advice,onReview}){
 const s=useBuddyState(),teacher=BUDDY_IS_OKU(s.starter),{strong,weak,review,gain,checked}=advice;
 const plan=review?buddyReviewPlan(review,data):null;
 return <section className="buddy-learning-card" aria-label="相棒の学習アドバイス">
  <div className="buddy-advice-head"><BuddyAdvicePortrait state={s}/><div><span className="buddy-eyebrow">{s.starter?buddyInfo(s.starter).name:"相棒"}の学習アドバイス</span><h3>{checked?(teacher?"次にやるべきこと":"いっしょに作戦を考えよう"):"まずは1単元から"}</h3></div></div>
  {!checked?<p>{teacher?"まだ成績がないぞ。まず1単元を解いて、できることと苦手を見つけよう。":"答えた記録がたまると、得意なところと次の復習を教えるね。"}</p>:<>
    {strong&&<><p>{teacher?`よくやった！ ${strong.topic||buddyUnitLabel(strong.unit)}は${strong.score}問正解だ。この調子で、理由も説明できるようにしろ！`:`すごい！ ${strong.topic||buddyUnitLabel(strong.unit)}が${strong.score}問も正解だったよ。この調子でいこう！`}</p><BuddyAdviceEvidence item={strong} label="得意候補" tone="strong"/></>}
    {weak&&<><p>{teacher?"情報を整理せよ！ 次はここだ。答えだけでなく、なぜ間違えたかを確認しろ。":"次はここを復習しよう。間違えた理由も見つけられると、もっと得意になるよ。"}</p><BuddyAdviceEvidence item={weak} label="優先して復習" tone="weak"/></>}
    {!weak&&review&&<><p>{teacher?"あと少しで得意になるぞ。ここをもう一度、何も見ずに解け。":"あと少しで得意になりそう。ここをもう一度やってみよう。"}</p><BuddyAdviceEvidence item={review} label="もうひと押し" tone="next"/></>}
    {!review&&<p>{teacher?"今の記録に大きな苦手はないぞ。未学習の単元にも挑戦せよ。":"今の記録では大きな苦手は見つからないよ。まだ解いていない単元にも挑戦しよう。"}</p>}
    {gain&&<p className="buddy-advice-growth">📈 同じ問題・同じモード：{buddyUnitLabel(gain.unit)}：{gain.prior}/{gain.total}問 → {gain.score}/{gain.total}問！ {teacher?"成長しているぞ！":"前よりできるようになったね！"}</p>}
    {review&&<p className="buddy-advice-step"><b>今日の一手：</b>{buddyNextStep(review,teacher)}</p>}
    {review&&plan?.kind!=="none"&&<><button type="button" className="buddy-advice-btn" onClick={()=>onReview(review)}>{plan.kind==="topic"?review.topic+"を集中復習（"+plan.questions.length+"問）":review.unit.slice(-1)+"問題全体を練習（"+plan.questions.length+"問）"} →</button>{plan.kind==="unit"&&review.topic&&<small>この小単元だけの問題セットは未分離のため、A・B問題全体の練習に進みます。</small>}</>}
    <small>完了した一問一答の各A・B最新記録から判定（練習・テスト、やり直しは除外）。小単元は3問以上。未学習は苦手と判定しません。</small>
  </>}
 </section>;
}
function ScienceBuddyResultCard({summary,onReview}){
 const s=useBuddyState(),teacher=BUDDY_IS_OKU(s.starter),{weak,strong,correct,total}=summary;
 return <section className="buddy-learning-card buddy-result-advice" aria-label="相棒から今回の結果">
  <div className="buddy-advice-head"><BuddyAdvicePortrait state={s}/><div><span className="buddy-eyebrow">{s.starter?buddyInfo(s.starter).name:"相棒"}から今回の結果</span><h3>{correct===total?"満点！ よくできた！":teacher?"ここから伸ばすぞ！":"今日もよく頑張ったね！"}</h3></div></div>
  {strong&&<><p>{teacher?"よくやった！ 今回はここがよくできているぞ。": "ここがよくできていたね！"}</p><BuddyAdviceEvidence item={strong} label="今回よくできた" tone="strong"/></>}
  {correct<total&&<><p>{teacher?`間違いは${total-correct}問。解説を閉じてもう一度、根拠を考えて解け！`:`${total-correct}問を復習して、次は自力で解けるようにしよう！`}</p>{weak&&<BuddyAdviceEvidence item={weak} label="今回の復習ポイント" tone="weak"/>}</>}
  {correct===total&&<p>{teacher?"完璧だ！ 時間をおいても自力で解けるか確認しろ。":"満点だね！ また別の日に思い出してみよう。"}</p>}
  {onReview&&correct<total&&<button type="button" className="buddy-advice-btn" onClick={onReview}>今回の間違いを復習する →</button>}
 </section>
}
