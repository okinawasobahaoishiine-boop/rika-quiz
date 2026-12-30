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
 const key="rikaQuizPreview:buddyTeacherAction:"+id+":"+kind;
 let n=0;try{n=Number(localStorage.getItem(key)||0);if(!Number.isFinite(n))n=0;localStorage.setItem(key,String(n+1));}catch{}
 return lines[((n%lines.length)+lines.length)%lines.length];
}
const BUDDY_DIAL_KEY="rikaQuizPreview:buddyDialogue:v2:";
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
// Canonical current companion look. Presentation only: never writes state.
function buddyActiveLook(s){
 return {id:buddySpecies(s.starter),outfit:s.outfit||"basic",parts:s.partsMode?(s.partWear||{}):null,age:buddyShownAge(s),appearance:buddyEvoAppearance(s)};
}
function buddyActiveName(s){
 const rare=buddyMasteryInfo(s.masteryActive);
 if(rare)return rare.name;
 const name=s.starter?buddyInfo(s.starter).name:"たまご";
 const style=buddyEvoVisibleStyle(s);
 if(!style)return name;
 const sport=BUDDY_EVO_SPORTS.find(([id])=>id===s.evoSport);
 return name+"（"+(sport?sport[1]:BUDDY_EVO_ROUTES[style].name)+"）";
}
function buddyLookKey(s){
 const l=buddyActiveLook(s);
 return JSON.stringify([l.id,buddyEvoLevel(s),l.age,l.appearance,l.outfit,l.parts===null?null:Object.keys(BUDDY_PARTS).map(slot=>l.parts[slot]||null)]);
}
// Add a renderer only after the exact species, stage, grown form, and clothes
// have been individually visually verified. Existing white cat / basic adult
// Okupon / family demo artwork is not the current grown character artwork.
const BUDDY_EXACT_MOTION_BY_LOOK=Object.freeze({});
function buddyMotionFor(s){const key=buddyLookKey(s);return Object.hasOwn(BUDDY_EXACT_MOTION_BY_LOOK,key)?BUDDY_EXACT_MOTION_BY_LOOK[key]:null;}
function BuddyIdentityRoomScene({children,...props}){
 const mode=buddyMotionFor(props.s);
 if(mode==="cat"||mode==="okupon"||mode==="okupon-v2")return <VerifiedPetCanvasRoom {...props} mode={mode} fallback={children}/>;
 if(mode==="family")return <DotPetRoomScene {...props}>{children}</DotPetRoomScene>;
 return children;
}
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
// Explicit eye contact points and collar curves for each ORIGINAL pose.
// Lenses have independent width, height and tilt; the turned adult dragon
// has one visible eye and a band to the side of the head, not a floating lens.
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
 const [lenses,collar,pendant]=(BUDDY_FACE_RIGS[id]||BUDDY_FACE_RIGS.deforme)[age];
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
function BuddyParts({id,age,parts}){
 const [top,pants]=(BUDDY_RIGS[id]||BUDDY_RIGS.deforme)[age];
 const uid=React.useId().replace(/[^a-zA-Z0-9_-]/g,"_");
 const alpha=uid+"_alpha";
 const isPerson=["deforme","real"].includes(id);
 const textile=(slot,path,colors)=>{
  if(!colors)return null;
  const key=uid+"_"+slot;
  return <g>
   <defs><linearGradient id={key} x1="0" x2=".7" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor={colors[0]}/><stop offset=".42" stopColor={colors[1]}/><stop offset=".82" stopColor={colors[2]}/><stop offset="1" stopColor={colors[1]}/></linearGradient></defs>
   <path d={path} fill={"url(#"+key+")"} fillOpacity={isPerson?".69":".60"} stroke={colors[2]} strokeWidth=".50" strokeLinejoin="round"/>
   <path d={path} fill="none" stroke={colors[0]} strokeOpacity=".64" strokeWidth=".38" strokeDasharray="1.3 .9" strokeLinejoin="round"/>
  </g>;
 };
 const slots=["glasses","top","pants","accessory"];
 return <svg className="buddy-part-layers" viewBox="0 0 100 100" aria-hidden="true" data-parts={slots.filter(k=>parts[k]).join(" ")}>
  <defs><mask id={alpha} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100" style={{maskType:"alpha"}}><image href={"pet-assets/"+id+".webp?v="+(id==="dog"?"20261230-dogrepair1":id==="robot"?"20261230-robotrepair1":"20261222-closet1")} width="300" height="600" x={-age*100} y="0"/></mask></defs>
  <g mask={"url(#"+alpha+")"}>
  {textile("pants",pants,BUDDY_TEXTILES[parts.pants])}
  {textile("top",top,BUDDY_TEXTILES[parts.top])}
  <BuddyAccessories id={id} age={age} parts={parts} layer="neck"/>
  </g>
  <BuddyAccessories id={id} age={age} parts={parts} layer="glasses"/>
 </svg>;
}
function BuddyWardrobeParts({s,id,age,balance,dispatchGame=buddyDispatch}){
 const [slot,setSlot]=useState("top"),[preview,setPreview]=useState(undefined);
 const active=s.partsMode?s.partWear||{}:{};
 const shown=preview===undefined?active:{...active,[slot]:preview};
 const current=active[slot]||null;
 const group=BUDDY_PARTS[slot];
 const models=slot==="top"&&!["deforme","real"].includes(id)?group.items.map(([k,label,price])=>[k,k==="sea"?"海色のケープ":"夕焼けのケープ",price]):slot==="pants"&&!["deforme","real"].includes(id) ? group.items.map(([k,label,price])=>[k,id==="dragon"&&age===0?(k==="sand"?"砂色のたまごカバー":"青のたまごカバー"):(k==="sand"?"砂色の足カバー":"青の足カバー"),price]):group.items;
 const cost=preview&&!(s.partOwned||[]).includes(slot+":"+preview)?group.items.find(i=>i[0]===preview)?.[2]||0:0;
 return <section className="buddy-part-shop">
 <div className="buddy-wardrobe-portrait">{preview===undefined?<BuddyPortrait {...buddyActiveLook(s)}/>:<BuddyPortrait id={id} outfit="basic" parts={shown} age={age}/>}<p role="status">{preview===undefined?"体型に合わせたアイテムを組み合わせられます。":"試着中。チケットはまだ使いません。"}</p></div>
 <div className="buddy-part-tabs" role="group" aria-label="着せ替える部位">{Object.keys(BUDDY_PARTS).map(k=><button type="button" key={k} aria-pressed={slot===k} onClick={()=>{setSlot(k);setPreview(undefined)}}>{BUDDY_PARTS[k].name}</button>)}</div>
 <div className="buddy-part-options" role="group" aria-label={group.name+"の試着"}>{[[null,"外す",0],...models].map(([k,label,price])=><button type="button" key={k||"off"} aria-pressed={(preview===undefined?current:preview)===k} onClick={()=>setPreview(k)}><b>{label}</b><small>{current===k?(k?"着用中":"つけていない"):!k||!price?"無料":(s.partOwned||[]).includes(slot+":"+k)?"持っている":"チケット"+price+"枚"}</small></button>)}</div>
 {preview!==undefined&&<div className="buddy-confirm"><button type="button" disabled={cost>balance} onClick={()=>{dispatchGame({type:"wear-part",slot,id:preview});setPreview(undefined)}}>{!preview?"外す":cost?"チケット1枚で手に入れて着る":"この部位を着替える"}</button><button type="button" onClick={()=>setPreview(undefined)}>試着をやめる</button></div>}
 </section>;
}

function BuddyYouthWave({motion}){
 const ref=React.useRef(null),spec=window.RikaYouthWave?.select(motion.look);
 React.useEffect(()=>motion.loop?window.RikaYouthWave.mountIdle(ref.current,motion.look):window.RikaYouthWave.mount(ref.current,motion.look,motion.onDone),[motion.nonce,spec?.look,motion.loop]);
 return <canvas ref={ref} aria-hidden="true" className="buddy-youth-wave" width={spec?.width||280} height={spec?.height||280} data-ready="0" data-gesture-look={spec?.look} data-gesture-mode={motion.loop?"idle":"action"}/>;
}
function BuddyWalkCanvas({motion}){
 const canvas=React.useRef(null);
 React.useEffect(()=>{
  const control=window.RikaPetWalk.mount(canvas.current,motion.spec);
  motion.control.current=control;
  return ()=>{control.cancel();if(motion.control.current===control)motion.control.current=null};
 },[motion.spec.key]);
 return <canvas ref={canvas} aria-hidden="true" className="buddy-walk-canvas" width={motion.spec.width} height={motion.spec.height} data-ready="0" data-walk-look={motion.spec.key}/>;
}
function BuddyEvoCutoutPortrait({src,youthWave=null,walk=null}){
 const [readySrc,setReadySrc]=React.useState(null),imgRef=React.useRef(null);
 React.useEffect(()=>{const img=imgRef.current;if(img?.complete&&img.naturalWidth>0)setReadySrc(src)},[src]);
 return <span className="buddy-dressed-art buddy-evo-art" data-evo-cutout={src} data-ready={readySrc===src?"1":"0"} aria-hidden="true" style={{background:"transparent",mixBlendMode:"normal",filter:"none"}}>
  <img key={src} ref={imgRef} src={src} alt="" onLoad={()=>setReadySrc(src)} onError={e=>{e.currentTarget.style.visibility="hidden"}} style={{width:"100%",height:"100%",objectFit:"contain",borderRadius:0,background:"transparent",filter:"drop-shadow(0 2px 2px #372e3333)"}}/>
 {youthWave&&<BuddyYouthWave key={youthWave.nonce} motion={youthWave}/>}
 {walk&&<BuddyWalkCanvas key={walk.spec.key} motion={walk}/>}
 </span>;
}

function BuddyBabyAnimation({spec}){
 const ref=React.useRef(null);
 React.useEffect(()=>{if(!ref.current||!spec)return;return window.RikaBabyMotion.mount(ref.current,spec)},[spec.look]);
 return <canvas ref={ref} aria-hidden="true" className="buddy-baby-animation" width="160" height="160" data-ready="0" data-baby-look={spec.look}/>;
}
function BuddyPortrait({id,outfit=null,parts=null,age=0,animate=false,appearance=null,babyMotion=null,youthWave=null,walk=null}) {
 if(!id)return <span className="buddy-egg" aria-hidden="true">🥚</span>;
 const pet=buddyInfo(id);
 if(appearance)return <BuddyEvoCutoutPortrait src={appearance} youthWave={youthWave} walk={walk}/>;
 if(!outfit)return <img className="buddy-mini-art" src={pet.src} width="128" height="128" alt="" decoding="async" />;
 const row=parts?0:Math.max(0,BUDDY_CLOTHES.findIndex(o=>o[0]===outfit));
 return <span aria-hidden="true" className={"buddy-dressed-art"+(animate?" buddy-room-react":"")} data-pet-look={id+":"+outfit+":"+age} style={{
   backgroundImage:"url(pet-assets/"+pet.id+".webp?v="+(pet.id==="dog"?"20261230-dogrepair1":pet.id==="robot"?"20261230-robotrepair1":"20261222-closet1")+")",
   backgroundPosition:(age*50)+"% "+(row*20)+"%"
 }}>{parts&&<BuddyParts id={id} age={age} parts={parts}/>}
 {babyMotion&&<BuddyBabyAnimation key={babyMotion.look} spec={babyMotion}/>}
 {youthWave&&<BuddyYouthWave key={youthWave.nonce} motion={youthWave}/>}
 {walk&&<BuddyWalkCanvas key={walk.spec.key} motion={walk}/>}</span>;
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
    <button type="button" className="study-buddy-pet" aria-label={buddyActiveName(state)+"に話しかける"} onClick={tap}>
      <BuddyPortrait {...buddyActiveLook(state)} />
    </button>
    <p className="study-buddy-line" aria-live="polite">{noVoice?"この端末で使える日本語音声が見つかりません。":note}</p>
    <button className="study-buddy-icon" type="button" onClick={speak} aria-label="相棒の声を聞く" title="相棒の声を聞く">声</button>
  </div>;
}
function ScienceBuddyWelcome({onDaily,onRoom}){
  const s=useBuddyState(),id=s.starter;
  const [line]=useBuddySpeech(id||"none","home","guide");
  return <div className="buddy-welcome">
    <button type="button" className="buddy-welcome-portrait" onClick={onRoom} aria-label={id?buddyActiveName(s)+"のすみかへ":"たまごから最初の相棒を迎える"}>
      <BuddyPortrait {...buddyActiveLook(s)} />
    </button>
    <div className="buddy-welcome-bubble">
      <span className="buddy-eyebrow">{id?buddyActiveName(s)+"からのひとこと":"相棒と理科を始めよう"}</span>
      <p>{line}</p>
    </div>
    <div className="buddy-welcome-actions">
      <button type="button" onClick={onDaily}>今日の5問 <span aria-hidden="true"> →</span></button>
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
function BuddyBasketPlayback({shot,onFinish}) {
 const ref=React.useRef(null),endRef=React.useRef(onFinish);
 endRef.current=onFinish;
 const [ready,setReady]=useState(false);
 React.useEffect(()=>window.RikaBasketMotion.mount(ref.current,shot.look,{
   ready:()=>setReady(true),finish:result=>endRef.current(shot.seq,result)
 }),[shot.seq]);
 return <div className="buddy-basket-stage" data-basket-playback={ready?"playing":"loading"} aria-label="オクポンのシュート練習">
   <div className="buddy-basket-court">
     <svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid meet" className="buddy-basket-court-art" aria-hidden="true">
       <rect width="480" height="360" fill="#335c6a"/><rect y="187" width="480" height="58" fill="#417382"/>
       <rect y="245" width="480" height="115" fill="#d4aa77"/>
       {Array.from({length:11},(_,i)=><path key={i} d={"M"+(28+i*44)+" 245v115"} stroke="#e1c193" strokeWidth="2"/>)}
       <path d="M0 310h480" stroke="#fff1d5" strokeWidth="2"/><path d="M447 310V40" stroke="#7b7b67" strokeWidth="6"/>
       <rect x="375" y="40" width="75" height="60" fill="#94b3be" stroke="white" strokeWidth="3"/>
       <ellipse cx="404" cy="96.5" rx="28.5" ry="2.5" stroke="#e67b32" strokeWidth="3" fill="none"/>
       <path d="m377 97 13 28h26l16-28M386 110h37" stroke="white" strokeWidth="2" fill="none"/>
     </svg>
     <canvas ref={ref} className="buddy-basket-animation" width="480" height="360" data-ready="0" aria-hidden="true"/>
   </div>
   <span className="buddy-basket-label">{ready?"シュート練習":"シュートの準備中…"}</span>
 </div>;
}
function BuddyBeachActor({id,outfit,parts=null,appearance=null,age,lane=0,task,onArrive,onPat,reaction=0,action=null,pauseRoam=false,stationaryIdle=false,onGestureDone}){
 const ref=React.useRef(null),lift=React.useRef(null),shadow=React.useRef(null);
 const input=React.useRef({}),pauseUntil=React.useRef(0),walkControl=React.useRef(null);
 const gaitSpec=lane===0?window.RikaPetWalk?.select({id,outfit,parts,age,appearance}):null;
 const walk=gaitSpec?{spec:gaitSpec,control:walkControl}:null;
 const babyMotion=window.RikaBabyMotion?.select({id,outfit,parts,age,appearance});
 const isBaby=age===0;
 const youthLook={id,outfit,parts,age,appearance,...(action==="cat-bow"?{motion:"cat-bow"}:{})};
 const youthSpec=lane===0&&window.RikaYouthWave?.select(youthLook);
 const idleDog=youthSpec?.look==="dog:basic:2"||youthSpec?.idleDog===true;
 const youthWave=youthSpec&&(action==="wave"||action==="cat-bow")?{look:youthLook,nonce:reaction,onDone:()=>onGestureDone?.(reaction)}:idleDog&&!action&&!task&&!pauseRoam?{look:youthLook,nonce:"dog-idle",loop:true}:null;
 // The approved tail artwork is a planted sitting pose, not a walking sprite.
 // Furniture/study requests still use the existing movement and care system.
 const keepStationary=stationaryIdle||idleDog;
 React.useEffect(()=>{if(youthSpec)window.RikaYouthWave.preload(youthLook)},[youthSpec?.look]);
 input.current={task,onArrive,pauseRoam:pauseRoam||!!(youthWave&&!youthWave.loop)};
 React.useEffect(()=>{if(reaction)pauseUntil.current=performance.now()+2000;},[reaction]);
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
  const stop=()=>{cancelAnimationFrame(raf);raf=0;t0=null;walkControl.current?.hide()};
  const start=()=>{if(visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);};
  const resize=new ResizeObserver(()=>{w=scene.clientWidth;h=scene.clientHeight;if(!raf)draw();});
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else stop();});
  function tick(now){
   raf=0;const dt=t0===null?0:Math.min(32,now-t0);t0=now;
   if(input.current.pauseRoam){move=null;pending=null;actor.dataset.travel="planted";walkControl.current?.hide();draw();start();return;}
   const current=input.current.task;
   if(current?.seq&&current.seq!==seenTask){
     seenTask=current.seq;pending=current;hold=0;waiting=0;
     // Do not keep moving towards an obsolete furniture request.
     if(move?.target&&move.target.seq!==current.seq){move=null;actor.dataset.travel="planted"}
   }else if(!current?.seq){
     pending=null;
     if(move?.target){move=null;actor.dataset.travel="planted";waiting=980}
   }
   if(media.matches){
    if(pending){const spot=BUDDY_BEACH_SPOTS[pending.kind];if(spot)[x,y]=spot;input.current.onArrive?.(pending);pending=null;}
    move=null;actor.dataset.travel="planted";walkControl.current?.hide();draw();start();return;
   }
   if(!move && (pending||now>=pauseUntil.current)){
    if(pending||((!keepStationary||(!stationaryIdle&&gaitSpec&&walkControl.current?.ready()))&&(!isBaby||actor.dataset.localMotion==="ready")&&(hold=Math.max(0,hold-dt))===0&&(waiting=Math.max(0,waiting-dt))===0)){
      const target=pending, [tx,ty]=target?BUDDY_BEACH_SPOTS[target.kind]:route[next++%route.length];
      const dist=Math.hypot((tx-x)*w,(ty-y)*h);
      const hops=Math.max(1,Math.ceil(dist/(lane?16:18)));
      const gait=!!gaitSpec&&!!walkControl.current?.ready();
      const gaitWidth=actor.querySelector(".buddy-walk-canvas")?.getBoundingClientRect().width||100;
      const speed=gait?gaitSpec.stridePx*gaitWidth/(100*gaitSpec.duration):0;
      move={x,y,tx,ty,target,ms:0,duration:gait?Math.max(380,dist/Math.min(.055,Math.max(.012,speed))):hops*(lane?380:415),hops,gait,distance:dist};actor.dataset.travel="moving";pending=null;
    }
   }
   if(move){
    move.ms=Math.min(move.duration,move.ms+dt);const p=move.ms/move.duration;
    const piece=p*move.hops, completed=Math.floor(piece), phase=piece-completed, air=Math.min(1,Math.max(0,(phase-.09)/.82));
    const smooth=air*air*(3-2*air),pos=move.gait?p:isBaby?p*p*(3-2*p):Math.min(1,(completed+smooth)/move.hops);
    x=move.x+(move.tx-move.x)*pos;y=move.y+(move.ty-move.y)*pos;
    // A baby may shuffle while its limbs move, but never bob the whole illustration.
    const walking=move.gait&&walkControl.current?.draw(move.distance*p,move.tx-move.x);
    const hop=walking||isBaby?0:Math.sin(Math.PI*air);
    if(!walking)walkControl.current?.hide();
    draw(hop*(appearance?2:lane?5:8),isBaby||appearance?0:Math.sign(move.tx-move.x)*hop*2.4);
    if(!move.target&&now<pauseUntil.current&&(air===1||p===1)){move=null;actor.dataset.travel="planted";walkControl.current?.hide();waiting=980;draw();start();return;}
    if(p===1){
     if(move.target&&!pending){input.current.onArrive?.(move.target);hold=move.target.kind==="study"?6800:4700;}
     move=null;actor.dataset.travel="planted";walkControl.current?.hide();waiting=lane?1050:980;
    }
   }else{walkControl.current?.hide();draw()}
   start();
  }
  actor.style.opacity="1";actor.dataset.travel="planted";draw();resize.observe(scene);observer.observe(scene);
  document.addEventListener("visibilitychange",start);start();
  return()=>{stop();resize.disconnect();observer.disconnect();document.removeEventListener("visibilitychange",start);};
 },[id,lane,appearance,isBaby,babyMotion?.look,keepStationary,gaitSpec?.key,stationaryIdle]);
 return <div className={"buddy-beach-actor lane-"+lane} ref={ref} data-roam-actor={id}>
   <span className="buddy-beach-shadow" ref={shadow} aria-hidden="true"/>
   <div className="buddy-beach-lift" ref={lift}>
    {lane===0?<button type="button" className="buddy-room-pet" aria-label={buddyInfo(id).name+"をなでる"} onClick={onPat} data-action={action||"idle"} data-motion-nonce={reaction}>
      <BuddyPortrait key={age} id={id} outfit={outfit} parts={parts} age={age} appearance={appearance} babyMotion={youthWave?null:babyMotion} youthWave={youthWave} walk={walk}/>
      <BuddyActionArt action={action} nonce={reaction}/>
    </button>:<BuddyPortrait id={id} outfit={outfit} parts={parts} age={age} babyMotion={babyMotion}/>}
   </div>
 </div>;
}
function ScienceBuddyRoom({onDaily,onGameAction}){
  const {goBack}=React.useContext(ScienceNavigation);
  React.useLayoutEffect(()=>{window.scrollTo(0,0);},[]);
  const s=useBuddyState(),id=s.starter,pet=buddyInfo(id),age=buddyShownAge(s),realAge=buddyAge(s),balance=buddyBalance(s);
  const placedProp=s.props.includes(s.prop)&&BUDDY_PROPS.some(o=>o[0]===s.prop)?s.prop:null;
  const roomLookKey=buddyLookKey(s);
  const frontWave=window.RikaRoomMotion?.available("wave",buddyActiveLook(s),s.props,placedProp)??(window.RikaBabyMotion?.select(buddyActiveLook(s))?.look==="deforme:basic:0");
  const [tab,setTab]=useState("すみか"),[pending,setPending]=useState(null);
  const [wardrobeMode,setWardrobeMode]=useState(s.partsMode?"parts":"set");
  const [fitting,setFitting]=useState(null),[status,setStatus]=useState({n:0,line:"来てくれてうれしい！"});
  const [beachTask,setBeachTask]=useState(null),[behavior,setBehavior]=useState(null),[hasStudy,setHasStudy]=useState(false);
  const [basketShot,setBasketShot]=useState(null),basketSeq=React.useRef(0);
  const activeLook=buddyActiveLook(s),basketLook=window.RikaRoomMotion?.resolve("ball",activeLook);
  const basketAllowed=window.RikaRoomMotion?.available("ball",activeLook,s.props,placedProp);
  const activeBasketShot=basketAllowed&&basketShot?.lookKey===roomLookKey&&tab==="すみか"?basketShot:null;
  const cancelBasket=()=>{basketSeq.current++;setBasketShot(null)};
  React.useLayoutEffect(()=>{
   if(basketShot&&!activeBasketShot)cancelBasket();
  },[basketAllowed,roomLookKey,tab]);
  const requestNo=React.useRef(0), behaviorTimer=React.useRef(null), careTimer=React.useRef(null), beachScene=React.useRef(null);
  React.useEffect(()=>()=>{clearTimeout(behaviorTimer.current);clearTimeout(careTimer.current)},[]);
  const previousRoomLook=React.useRef(roomLookKey);
  React.useLayoutEffect(()=>{
    if(previousRoomLook.current===roomLookKey)return;
    previousRoomLook.current=roomLookKey;
    // A care gesture belongs to the exact selected look. A change of species,
    // outfit, or growth stage cancels both its timer and any furniture task.
    clearTimeout(behaviorTimer.current);clearTimeout(careTimer.current);
    requestNo.current++;setBeachTask(null);setBehavior(null);setHasStudy(false);cancelBasket();
    setStatus(v=>({...v,action:null,override:false,lookKey:roomLookKey}));
  },[roomLookKey]);
  const dispatchGame=a=>{
    const before=JSON.stringify(buddyCurrent()),next=buddyDispatch(a);
    if(!a.type.startsWith("test-")&&JSON.stringify(next)!==before)onGameAction?.();
    return next;
  };
  const [starterLine]=useBuddySpeech(id||"none","buddy-room","room");
  const react=(line,action=null)=>{
 if(action)onGameAction?.();
 cancelBasket();clearTimeout(careTimer.current);clearTimeout(behaviorTimer.current);
 if(action){requestNo.current++;setBeachTask(null);}
 setBehavior(null);
 setStatus(v=>({n:v.n+1,line,action,override:true,lookKey:roomLookKey}));
 const exactWave=(action==="wave"||action==="cat-bow")&&window.RikaYouthWave?.select({...activeLook,...(action==="cat-bow"?{motion:"cat-bow"}:{})});
 if(exactWave&&beachScene.current){const rect=beachScene.current.getBoundingClientRect();if(rect.top<0||rect.bottom>innerHeight)beachScene.current.scrollIntoView({block:"center",behavior:"instant"});}
 careTimer.current=setTimeout(()=>setStatus(v=>({...v,action:null,override:false})),exactWave?6000:2100);
 };
  const changeTab=t=>{cancelBasket();if(t==="着せ替え")setWardrobeMode(s.partsMode?"parts":"set");setPending(null);setFitting(null);setBeachTask(null);setBehavior(null);setHasStudy(false);clearTimeout(behaviorTimer.current);clearTimeout(careTimer.current);setStatus(v=>({...v,action:null,override:false}));setTab(t);};
  const beachAction=kind=>{
    // Furniture is shared ownership, but it must be both owned and currently placed.
    if(kind!=="study"&&kind!==placedProp)return;
    if(kind==="ball"&&basketAllowed){
      if(activeBasketShot)return;
      clearTimeout(behaviorTimer.current);clearTimeout(careTimer.current);
      requestNo.current++;setBeachTask(null);setBehavior(null);
      const seq=++basketSeq.current;
      setStatus(v=>({n:v.n+1,line:"シュートの練習をしよう！",action:null,override:true,lookKey:roomLookKey}));
      setBasketShot({seq,lookKey:roomLookKey,look:activeLook});
      onGameAction?.();
      // A small phone may have scrolled to the control below the habitat.
      // Bring the actual motion into view before playing the loaded clip.
      const stage=beachScene.current,rect=stage?.getBoundingClientRect();
      if(rect&&(rect.top<0||rect.bottom>innerHeight*.84))stage.scrollIntoView({block:"center",behavior:"instant"});
      return;
    }
    cancelBasket();
    if(kind==="study")setHasStudy(true);
    if(kind===behavior)return;
    onGameAction?.();
    clearTimeout(behaviorTimer.current);clearTimeout(careTimer.current);setBehavior(null);
    setBeachTask({kind,seq:++requestNo.current});
    const scene=beachScene.current;
    if(scene&&scene.getBoundingClientRect().bottom<innerHeight*.38)
      scene.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    setStatus(v=>({...v,action:null,override:true,line:buddyActionSay(id,"going",kind==="study"?"勉強する場所に行くね。":"あっちに行ってみるね。")}));
  };
  const arrived=task=>{
    if(task.seq!==requestNo.current||task.kind!=="study"&&task.kind!==placedProp)return;
    setBehavior(task.kind);
    setStatus(v=>({...v,action:task.kind,override:true,lookKey:roomLookKey,line:buddyActionSay(id,task.kind,BUDDY_BEACH_LINES[task.kind])}));
    behaviorTimer.current=setTimeout(()=>{
      setBehavior(null);setBeachTask(null);
      setStatus(v=>({...v,action:null,override:false,line:buddyActionSay(id,"walk","もう少し、すみかを散歩しようかな。")}));
    },task.kind==="study"?6500:4350);
  };
  const basketFinished=(seq,result)=>{
    if(seq!==basketSeq.current)return;
    setBasketShot(null);
    const line=result==="complete"?"ナイスシュート！":result==="reduced"?"動きを抑える設定が有効です。いつもの姿で待っています。":"動作を読み込めませんでした。もう一度お試しください。";
    setStatus(v=>({...v,line,override:true,action:null,lookKey:roomLookKey}));
    clearTimeout(careTimer.current);careTimer.current=setTimeout(()=>setStatus(v=>({...v,override:false})),2300);
  };
  const announce=()=>{if(id){onGameAction?.();react(buddySay(id,"tap","room-tap"));}};
  if(!id) return <section className="buddy-room">
    <header className="buddy-room-header"><div><span className="buddy-eyebrow">最初の相棒</span><h1>どの子を迎える？</h1></div><button type="button" onClick={goBack}>← 戻る</button></header>
    <p>大人になるまでは選んだ相棒を育てます。今までの満点回数・チケット・購入品はそのまま引き継ぎます。</p>
    <BuddyHowTo/>
    <div className="buddy-pet-grid" role="group" aria-label="最初の相棒の候補">
      {BUDDY_SELECTABLE.map(o=><button key={o.id} type="button" aria-pressed={pending===o.id} onClick={()=>setPending(o.id)}><BuddyPortrait {...buddyActiveLook(buddyEvoAdvance({...s,starter:o.id}))} />{o.name}</button>)}
      {BUDDY_GRADE_RARES.filter(r=>buddyMasteryBook(s).includes(r.id)).map(r=><button key={"mastery:"+r.id} type="button" aria-pressed={pending==="mastery:"+r.id} data-mastery-option={r.id} onClick={()=>setPending("mastery:"+r.id)}><BuddyPortrait {...buddyActiveLook(buddyEvoAdvance(buddyMasteryChoose(s,r.id)))}/>{r.name}</button>)}
    </div>
    {pending&&<div className="buddy-confirm"><p><b>{pending.startsWith("mastery:")?buddyMasteryInfo(pending.slice(8))?.name:buddyInfo(pending).name}</b>を迎えますか？　大人になると図鑑に残して次の相棒を迎えられます。</p><div>
      <button type="button" onClick={()=>{dispatchGame(pending.startsWith("mastery:")?{type:"start-mastery",id:pending.slice(8)}:{type:"start",id:pending});changeTab("すみか");react("今日からよろしくね！");}}>この子に決める</button>
      <button type="button" onClick={()=>setPending(null)}>まだ選ぶ</button>
    </div></div>}
  </section>;
  return <section className="buddy-room">
    <header className="buddy-room-header"><div><span className="buddy-eyebrow">{buddyActiveName(s)}・{buddyEvoLabel(s)}</span><h1>相棒のすみか</h1></div><button type="button" onClick={goBack}>← 戻る</button></header>
    <div className="buddy-ticketbar"><b>所持チケット {balance}枚</b><span>{BUDDY_TEST_MODE?"テスト用100枚付き・満点でも＋1枚":"一問一答で満点を取るたび＋1枚"}</span>{BUDDY_TEST_MODE&&<button type="button" onClick={()=>dispatchGame({type:"test-tickets"})}>テスト用に100枚追加</button>}</div>
    <div className="buddy-room-tabs" role="group" aria-label="相棒のメニュー">
      {["すみか","着せ替え","家具","仲間","図鑑","日記","通知"].map(t=><button key={t} aria-pressed={tab===t} type="button" onClick={()=>changeTab(t)}>{t}</button>)}
    </div>
    <BuddyHowTo/>
    {tab==="すみか"&&<>
      <ScienceBuddyEvolutionProgress s={s} onChanged={react}/>
      <BuddyIdentityRoomScene s={s} id={id} beachScene={beachScene} beachTask={beachTask} arrived={arrived} status={status} react={react} beachAction={beachAction}><div className="buddy-room-scene" ref={beachScene}>
        <img className="buddy-room-bg" src="pet-habitat.jpg?v=20261222-guide" alt="" width="650" height="433" />
        {placedProp&&<button type="button" className={"buddy-beach-prop prop-"+placedProp+(behavior===placedProp?" is-playing":"")} aria-label={BUDDY_PROPS.find(o=>o[0]===placedProp)[1]+"で遊ぶ"} onClick={()=>beachAction(placedProp)}><BuddyFurnitureArt id={placedProp}/></button>}
        {behavior==="study"&&<div className="buddy-beach-book"><BuddyStudyTools/></div>}
        
        {[...new Set(s.friends.map(buddySpecies))].filter(f=>f!==id).slice(0,2).map((f,i)=><BuddyBeachActor id={f} outfit="basic" age={0} lane={i+1} key={f}/>)}
        <BuddyBeachActor {...buddyActiveLook(s)} task={beachTask} onArrive={arrived} onPat={()=>react(buddyActionSay(id,"pat","なでてくれてありがとう！"),"pat")} reaction={status.n} action={status.lookKey===roomLookKey?status.action:null} pauseRoam={!!activeBasketShot} stationaryIdle={!!basketLook} onGestureDone={n=>setStatus(v=>v.n===n&&(v.action==="wave"||v.action==="cat-bow")&&v.lookKey===roomLookKey?{...v,action:null,override:false}:v)}/>
        {activeBasketShot&&<BuddyBasketPlayback key={activeBasketShot.seq} shot={activeBasketShot} onFinish={basketFinished}/>}
      </div></BuddyIdentityRoomScene>
      <p role="status" className="buddy-room-message"><b>{buddyActiveName(s)}</b>「{status.override||beachTask?status.line:starterLine||status.line}」</p>
      <div className="buddy-room-care" role="group" aria-label="相棒とふれあう">
        <button type="button" onClick={()=>react(buddyActionSay(id,"pat","もう一回なでてくれる？"),"pat")}>なでる</button>
        <button type="button" onClick={()=>react(buddyActionSay(id,"praise","えへへ。いっしょにがんばろうね！"),"praise")}>ほめる</button>
        {frontWave&&<button type="button" onClick={()=>react(window.RikaYouthWave?.select(activeLook)?.look==="preview/growth-lab/cutout/youth-16.webp"?"ゲームで遊んでいるよ！":"こんにちは！","wave")}>{window.RikaYouthWave?.select(activeLook)?.label||(window.RikaYouthWave?.select(activeLook)?.look==="preview/growth-lab/cutout/youth-16.webp"?"ゲームで遊ぶ":window.RikaYouthWave?.select(activeLook)?.look==="preview/growth-lab/cutout/youth-11.webp"?"親指で応援":activeLook.id==="robot"&&activeLook.age===0?"アンテナを振る":activeLook.id==="dog"?"しっぽを振る":activeLook.id==="cat"?(activeLook.age===2?"まばたき":activeLook.age===0?"しっぽを振る":"前足であいさつ"):activeLook.id==="shisa"?(activeLook.age===1?"しっぽを振る":"まばたき"):activeLook.id==="dragon"?(activeLook.age===0?"耳をぴくぴく":"羽を動かす"):window.RikaYouthWave?.select(activeLook)?"手を振る":"正面で手を振る")}</button>}
        {window.RikaYouthWave?.select({...activeLook,motion:"cat-bow"})&&<button type="button" onClick={()=>react("こんにちは！","cat-bow")}>おじぎをする</button>}
      </div>
      <div className="buddy-room-care" role="group" aria-label="すみかでの行動">
        <button type="button" disabled={!!activeBasketShot} onClick={()=>placedProp?beachAction(placedProp):changeTab("家具")}>{basketAllowed?"ボールでシュート練習":placedProp?"家具で遊ぶ":"家具を置く"}</button>
        <button type="button" onClick={()=>beachAction("study")}>いっしょに勉強</button>
      </div>
      {hasStudy&&<button type="button" onClick={onDaily}>今日の5問に進む</button>}
      {BUDDY_TEST_MODE&&<div className="buddy-confirm">
        <b>成長を試す（テスト版）</b>
        <p role="status">いまの姿：{BUDDY_AGES[age]}{s.testAge!=null?"（おためし）":""}</p>
        <p>問題を解かずに、同じ相棒の成長を試せます。満点回数やチケットは変わりません。</p>
        <button type="button" disabled={age===2} onClick={()=>{dispatchGame({type:"test-grow"});react(buddyActionSay(id,"grow","見て、少し大きくなったよ！"));}}>{age===2?"大人まで成長しました":BUDDY_AGES[age+1]+"に成長させる"}</button>
        {s.testAge!=null&&<button type="button" onClick={()=>{dispatchGame({type:"test-grow-reset"});react(buddyActionSay(id,"reset","いつもの姿に戻ったよ。"));}}>実際の成長に戻す</button>}
      </div>}
      <p className="text-xs text-slate-600">満点6回で5段階目の大人に成長。オクポンの完成姿はひみつです。相棒とチケットはこの端末のブラウザに保存されます。</p>
    </>}
    {tab==="図鑑"&&<ScienceBuddyCollection s={s}/>}
    {tab==="通知"&&<ScienceBuddyReminder starter={id}/> }
    {tab==="着せ替え"&&buddyEvoAppearance(s)&&<section className="buddy-wardrobe-portrait"><BuddyPortrait {...buddyActiveLook(s)}/><p>この成長姿は固定です。専用衣装ができるまでは、購入済み衣装を保存したまま表示を維持します。</p></section>}
    {tab==="着せ替え"&&!buddyEvoAppearance(s)&&<>
    {buddyIsOku(s)&&<button type="button" onClick={()=>{dispatchGame({type:"evo-basic"});changeTab("すみか")}}>進化の姿に戻る（購入品はそのまま）</button>}
    <div className="buddy-part-tabs" role="group" aria-label="衣装の選び方"><button type="button" aria-pressed={wardrobeMode==="parts"} onClick={()=>setWardrobeMode("parts")}>部位ごとに選ぶ</button><button type="button" aria-pressed={wardrobeMode==="set"} onClick={()=>setWardrobeMode("set")}>全身コーデ</button></div>
    {wardrobeMode==="parts"?<BuddyWardrobeParts s={s} id={id} age={age} balance={balance} dispatchGame={dispatchGame}/>:<>
      <div className="buddy-wardrobe-portrait">{fitting?<BuddyPortrait id={id} outfit={fitting} age={age}/>:<BuddyPortrait {...buddyActiveLook(s)}/>}<p>{fitting?"試着中。まだチケットは使いません。":s.partsMode?"現在は部位ごとの衣装を着用中。":"今の服： "+BUDDY_CLOTHES.find(o=>o[0]===s.outfit)?.[1]}</p></div>
      <div className="buddy-wardrobe-grid" role="group" aria-label="衣装を試着">
        {BUDDY_CLOTHES.map(([key,label,cost])=><button type="button" key={key} aria-pressed={(fitting||(!s.partsMode?s.outfit:null))===key} onClick={()=>setFitting(key)}><BuddyPortrait id={id} outfit={key} age={age}/><b>{label}</b><small>{!s.partsMode&&s.outfit===key?"着用中":s.clothes.includes(key)?"持っている":cost+"枚"}</small></button>)}
      </div>
      {fitting&&(s.partsMode||fitting!==s.outfit)&&<div className="buddy-confirm"><button type="button" disabled={!s.clothes.includes(fitting)&&balance<1} onClick={()=>{dispatchGame({type:"wear",id:fitting});setFitting(null);}}>{s.clothes.includes(fitting)?"この服に着替える":"チケット1枚で手に入れて着る"}</button>
      <button type="button" onClick={()=>setFitting(null)}>試着をやめる</button></div>}
    </>}
    </>}
    {tab==="家具"&&<>
      <p>家具は相棒全員で共通です。一度手に入れれば、どの相棒でも無料で置けます。</p>
      <div className="buddy-items">{BUDDY_PROPS.map(([k,label,cost])=><div key={k}><BuddyFurnitureArt id={k}/><b>{label}</b><button type="button" disabled={s.prop===k||(!s.props.includes(k)&&balance<cost)} onClick={()=>{dispatchGame({type:"place",id:k});changeTab("すみか");}}>{s.prop===k?"配置中":s.props.includes(k)||cost===0?"無料で置く":cost+"枚で手に入れて置く"}</button></div>)}</div>
      {s.prop&&<button type="button" onClick={()=>dispatchGame({type:"place",id:null})}>置いた家具を片づける</button>}
    </>}
    {tab==="仲間"&&<>
      <p>最初の相棒は <b>{buddyActiveName(s)}</b> のまま。満点チケット{BUDDY_FRIEND_PRICE}枚で、新しい子を仲間として迎えられます。</p>
      <div className="buddy-pet-grid" role="group" aria-label="仲間コレクション">{BUDDY_SELECTABLE.map(o=>{
        const main=o.id===id,owned=s.friends.map(buddySpecies).includes(o.id);
        return <button type="button" key={o.id} disabled={main||owned} aria-pressed={pending===o.id} onClick={()=>setPending(o.id)}><BuddyPortrait id={o.id}/><b>{o.name}</b><small>{main?"最初の相棒":owned?"仲間":"まだ出会っていない"}</small></button>;
      })}</div>
      {pending&&<div className="buddy-confirm"><p>{buddyInfo(pending).name}を仲間にしますか？</p><button type="button" disabled={balance<BUDDY_FRIEND_PRICE} onClick={()=>{dispatchGame({type:"friend",id:pending,label:buddyInfo(pending).name});setPending(null);}}>{balance<BUDDY_FRIEND_PRICE?"あと"+(BUDDY_FRIEND_PRICE-balance)+"枚必要":BUDDY_FRIEND_PRICE+"枚で仲間に迎える"}</button><button type="button" onClick={()=>setPending(null)}>やめる</button></div>}
    </>}
    {tab==="日記"&&<>
      <h2>{buddyEvoLabel(s)}の{buddyActiveName(s)}</h2>
      <p>満点を取った回数：{s.earned.length}回。服や家具にチケットを使っても、成長はそのままです。</p>
      <div className="buddy-wardrobe-portrait"><BuddyPortrait {...buddyActiveLook(s)}/><p>{buddyEvoAdult(s)?"大人になりました。":"育成 "+buddyEvoCount(s)+" 回。満点6回で大人に成長します。"}</p></div>
      <ul className="buddy-diary-list">{s.diary.map((v,i)=><li key={v.at+":"+i}><time>{new Date(v.at).toLocaleDateString("ja-JP",{timeZone:"Asia/Tokyo"})}</time> {v.info}</li>)}</ul>
    </>}
  </section>;
}

function BuddyAdvicePortrait({state}){
 return <div className="buddy-advice-portrait"><BuddyPortrait {...buddyActiveLook(state)}/></div>;
}
function buddyAdviceName(v){return v.topic?buddyUnitLabel(v.unit)+"｜"+v.topic:buddyUnitLabel(v.unit);}
function BuddyAdviceEvidence({item,label,tone}){
 return <div className={"buddy-advice-evidence "+tone}><span>{label}</span><b>{buddyAdviceName(item)}</b><strong>{item.score}/{item.total}問正解（{Math.round(item.score/item.total*100)}%）</strong></div>;
}
function ScienceBuddyLearningCard({advice,onReview}){
 const s=useBuddyState(),teacher=BUDDY_IS_OKU(s.starter),{strong,weak,review,gain,checked}=advice;
 const plan=review?buddyReviewPlan(review,data):null;
 return <section className="buddy-learning-card" aria-label="相棒の学習アドバイス">
  <div className="buddy-advice-head"><BuddyAdvicePortrait state={s}/><div><span className="buddy-eyebrow">{s.starter?buddyActiveName(s):"相棒"}の学習アドバイス</span><h3>{checked?(teacher?"次にやるべきこと":"いっしょに作戦を考えよう"):"まずは1単元から"}</h3></div></div>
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
  <div className="buddy-advice-head"><BuddyAdvicePortrait state={s}/><div><span className="buddy-eyebrow">{s.starter?buddyActiveName(s):"相棒"}から今回の結果</span><h3>{correct===total?"満点！ よくできた！":teacher?"ここから伸ばすぞ！":"今日もよく頑張ったね！"}</h3></div></div>
  {strong&&<><p>{teacher?"よくやった！ 今回はここがよくできているぞ。": "ここがよくできていたね！"}</p><BuddyAdviceEvidence item={strong} label="今回よくできた" tone="strong"/></>}
  {correct<total&&<><p>{teacher?`間違いは${total-correct}問。解説を閉じてもう一度、根拠を考えて解け！`:`${total-correct}問を復習して、次は自力で解けるようにしよう！`}</p>{weak&&<BuddyAdviceEvidence item={weak} label="今回の復習ポイント" tone="weak"/>}</>}
  {correct===total&&<p>{teacher?"完璧だ！ 時間をおいても自力で解けるか確認しろ。":"満点だね！ また別の日に思い出してみよう。"}</p>}
  {onReview&&correct<total&&<button type="button" className="buddy-advice-btn" onClick={onReview}>今回の間違いを復習する →</button>}
 </section>
}
