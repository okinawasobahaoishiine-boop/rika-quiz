// Production evolution logic. All points derive from existing awarded quiz identifiers.
const BUDDY_EVO_VERSION=1;
const BUDDY_EVO_LEVELS=[[0,"赤ちゃん",0],[1,"幼児期",0],[2,"子ども",1],[4,"思春期",1],[6,"大人",2]];
const BUDDY_EVO_GATES=[2,4,6], BUDDY_EVO_ADULT=6;
const buddySpecies=id=>id==="real"?"deforme":id;
const buddyIsOku=s=>buddySpecies(s.starter)==="deforme";
const BUDDY_EVO_ROUTES={
 handsome:{name:"イケメン系",trait:"スマート・自信",desc:"清潔感と自信。落ち着いた応援をしてくれる。",bg:"#e1ecec",say:["一問ずつ、スマートにいこう。","君ならできる。焦る必要はないよ。","いいね。根拠まで説明できたら完璧だ。"],act:["お、ありがとう。","君の頑張りも素敵だね。","静かに集中しよう。"]},
 yankee:{name:"ヤンキー系",trait:"熱血・仲間思い",desc:"勢いがあり、実は面倒見がいい熱血タイプ。",bg:"#e2e0d8",say:["おら、苦手な問題から攻めっぞ！","間違えたっていい。次で勝てばいいだろ！","図を描け！　情報を整理せよ！"],act:["お、おう……照れるじゃねえか。","よっしゃ！ 次もいくぞ！","さあ、気合い入れて一問！"]},
 gyaru:{name:"ギャル系",trait:"明るい・おしゃれ",desc:"ポジティブで華やか。学習の小さな成功も盛り上げる。",bg:"#f8e0e7",say:["え、できてるじゃん！ マジ最高！","一問できたら優勝！ 今日もいこ！","その理由まで言えたら天才じゃん！"],act:["え、うれしすぎ！","やったー！ 自分も褒めちゃお！","テンポよく一問いこ〜！"]},
 home:{name:"おうち派（引きこもり系）",trait:"マイペース・集中",desc:"本やゲームが好き。静かな空間でじっくり考える。",bg:"#e8edd9",say:["ふふ、今日は静かに一問やろう。","無理しないで。考える時間も大事。","答えを隠してもう一回、試してみない？"],act:["……ありがとう。ちょっと嬉しい。","えへへ、また一緒にやろう。","ノート開いた？ じゃあ一問だけ。"]},
 scholar:{name:"研究者系",trait:"知的・探究心",desc:"実験や理由を考えることが大好き。",bg:"#e1efe6",say:["なぜそうなる？ 仮説を立てよう。","原因、変化、結果。この順で整理せよ。","覚えるだけではない。仕組みを理解しよう。"],act:["ありがとう。好奇心が増したぞ。","素晴らしい。次は検証しよう。","まずは条件を整理しよう。"]},
 sportsman:{name:"スポーツマン系",trait:"運動・挑戦",desc:"努力と挑戦が大好き。",bg:"#d8e6e8",say:["練習は裏切らない！ 一問ずつ積み重ねよう。","よし、次の自己ベストへ！","焦らずフォームを確認して進もう。"],act:["励みになるよ！","ナイスファイト！","準備運動に一問！"]},
 artist:{name:"アーティスト系",trait:"創造・観察",desc:"絵や表現が好きで、物事を細かく観察する。",bg:"#f1e2cb",say:["図にしてみると、新しい発見があるよ。","色を塗るみたいに知識を重ねよう。","細かい違いを見つけよう！"],act:["ありがとう、いい色が浮かんだ！","やった！ 次の作品も頑張ろう。","図を描いてみよう！"]},
 explorer:{name:"冒険家系",trait:"冒険・行動力",desc:"新しい知識を探す冒険家。",bg:"#e1e8ce",say:["未知の単元へ冒険だ！","ヒントを一つ見つけたぞ。","次の問題は新しい発見への道だ！"],act:["旅の仲間だね。","新しい地図を広げよう！","今日のミッションを始めよう！"]},
 musician:{name:"音楽家系",trait:"表現・リズム",desc:"音とリズムが大好き。",bg:"#e9dce8",say:["自分のテンポでいこう。","大切なことはリズムよく声に出してみよう。","小さな積み重ねが名曲になる！"],act:["ありがとう、いいメロディーだ。","アンコールだね！","声に出して答えてみよう。"]},
 comedian:{name:"お笑い系",trait:"ユーモア・社交",desc:"周りを笑顔にするムードメーカー。",bg:"#ffe8d5",say:["間違い？ それは次の正解へのフリだ！","正解したら拍手！ 自分にも拍手！","まじめに一問、楽しく一問！"],act:["なんでそんな褒め上手なの！","拍手喝采！ 次いくよ〜！","本日のネタは理科！"]}

};
const BUDDY_EVO_SPORTS=[["surf","サーフィン"],["track","陸上（短距離）"],["swim","水泳"],["soccer","サッカー"],["basket","バスケットボール"],["judo","柔道"]];
const BUDDY_EVO_YOUTH=[1,2,3,4,5];
const BUDDY_EVO_PROMPTS=[
 ["休日は何をして過ごす？",["身だしなみを整えてお出かけ","友達を誘って外で思いきり遊ぶ","好きな服を着てショッピング","家でゲームや本を楽しむ","気になることを調べて実験する","スポーツの練習をする","絵を描いたり作品を作る","知らない場所へ探検する","音楽を演奏する","友達を笑わせる"]],
 ["友達が困っていたら？",["落ち着いて話を聞く","真っ先に助けに行く","明るい言葉で元気づける","静かに隣に座ってあげる","原因を整理して一緒に考える","一緒に練習して励ます","気持ちを絵や作品にする","解決法を一緒に探しに行く","好きな曲で励ます","冗談で笑顔にする"]],
 ["自分の部屋はどんな感じ？",["シンプルでかっこよく","仲間と遊べる元気な部屋","明るくておしゃれな部屋","居心地のいい読書・ゲーム部屋","本や観察道具のある研究室","運動道具やメダルのある部屋","画材がたくさんあるアトリエ","地図や旅の道具がある部屋","楽器やレコードのある部屋","みんなが集まれる面白い部屋"]],
 ["難しい問題に出会った！",["冷静に解ける手順を考える","負けずに何度も挑戦する","気持ちを切り替えて楽しく解く","自分のペースでじっくり考える","なぜそうなるかを探究する","反復練習して記録を伸ばす","図やイラストにして考える","未知の問題にワクワクして挑む","声に出してリズムで覚える","友達とクイズにして楽しむ"]],
 ["大切にしたい自分らしさは？",["自信とスマートさ","熱血と仲間思い","明るさとファッション","マイペースで落ち着いた生活","好奇心と論理的な考え","努力とスポーツ精神","創造力と表現","冒険心と行動力","音楽と感性","ユーモアと笑顔"]]
];

const buddyEvoFields=()=>({evoVersion:BUDDY_EVO_VERSION,evoCycle:1,evoBase:0,evoChoices:{},evoYouth:{},evoYouthBook:[],evoBook:[],evoSports:[],evoSport:null,masteryBook:[],masteryActive:null});
function buddyUpgrade(raw){
 if(!raw)return raw;
 if(raw.evoVersion===BUDDY_EVO_VERSION)return raw.starter==="real"?{...raw,starter:"deforme"}:raw;
 // Keep every awarded identifier, purchase and all existing data. Only reset the active character.
 return {...raw,...buddyEvoFields(),starter:null,previousStarter:raw.starter||null};
}
const buddyHasMastery=s=>typeof buddyMasteryInfo==="function"&&!!buddyMasteryInfo(s?.masteryActive);
const buddyEvoCount=s=>Math.max(0,s.earned.length-(Number.isSafeInteger(s.evoBase)?s.evoBase:0));
const buddyEvoLevel=s=>Math.max(0,BUDDY_EVO_LEVELS.findLastIndex(l=>l[0]<=buddyEvoCount(s)));
const buddyEvoPending=s=>buddyIsOku(s)&&!buddyHasMastery(s)?(BUDDY_EVO_GATES.find(g=>g<=buddyEvoCount(s)&&!BUDDY_EVO_ROUTES[s.evoChoices?.[g]])||null):null;
function buddyEvoStyle(s){
 if(!buddyIsOku(s)||buddyHasMastery(s))return null;
 const choices=s.evoChoices||{},history=BUDDY_EVO_GATES.map(g=>choices[g]).filter(id=>Object.hasOwn(BUDDY_EVO_ROUTES,id));
 if(!history.length)return null;
 const counts=Object.fromEntries(Object.keys(BUDDY_EVO_ROUTES).map(id=>[id,history.filter(x=>x===id).length]));
 return [...history].reverse().sort((a,b)=>counts[b]-counts[a])[0];
}
const buddyEvoAdult=s=>!!s.starter&&buddyEvoCount(s)>=BUDDY_EVO_ADULT&&!buddyEvoPending(s);
const buddyEvoVisibleStyle=s=>buddyEvoAdult(s)?buddyEvoStyle(s):null;
const buddyEvoLabel=s=>buddyEvoCount(s)>=BUDDY_EVO_ADULT&&!buddyEvoAdult(s)?"成長の瞬間":BUDDY_EVO_LEVELS[buddyEvoLevel(s)][1];
const buddyEvoPortraitAge=s=>buddyEvoCount(s)>=BUDDY_EVO_ADULT&&!buddyEvoAdult(s)?1:BUDDY_EVO_LEVELS[buddyEvoLevel(s)][2];
const buddyEvoAsset=file=>"preview/growth-lab/cutout/"+file;
function buddyEvoAppearance(s){
 if(!buddyIsOku(s))return null;
 const rare=buddyHasMastery(s)?buddyMasteryAppearance(s,buddyEvoLevel(s)):null;if(rare)return rare;
 if(buddyHasMastery(s))return null;
 if(buddyEvoAdult(s)&&BUDDY_EVO_SPORTS.some(([id])=>id===s.evoSport))return buddyEvoAsset("sport-"+s.evoSport+".webp");
 // Evolved identity is independent of costume selection.
 const style=buddyEvoVisibleStyle(s);
 if(style)return buddyEvoAsset("style-"+style+".webp");
 const row=BUDDY_EVO_YOUTH.findLastIndex(g=>g<=buddyEvoCount(s)),n=s.evoYouth?.[row];
 return Number.isInteger(n)?buddyEvoAsset("youth-"+String(n+1).padStart(2,"0")+".webp"):null;
}
function buddyEvoRandom(s,row){
 const at=(s.evoBase||0)+BUDDY_EVO_YOUTH[row]-1;
 const value=(s.earned[at]||"pending")+":"+s.evoCycle+":"+row;
 let n=2166136261;for(let i=0;i<value.length;i++)n=Math.imul(n^value.charCodeAt(i),16777619)>>>0;
 return n/4294967296;
}
function buddyEvoAdvance(s,random=null){
 if(!s.starter)return s;
 let n=s;
 if(buddyIsOku(s)&&!buddyHasMastery(s)){
  for(let row=0;row<BUDDY_EVO_YOUTH.length;row++){
   if(BUDDY_EVO_YOUTH[row]>buddyEvoCount(n)||Number.isInteger(n.evoYouth?.[row]))continue;
   const all=Array.from({length:4},(_,i)=>row*4+i),book=n.evoYouthBook||[],missing=all.filter(id=>!book.includes(id)),pool=missing.length?missing:all;
   const pick=pool[Math.min(pool.length-1,Math.max(0,Math.floor((random?random():buddyEvoRandom(n,row))*pool.length)))];
   n={...n,evoYouth:{...n.evoYouth,[row]:pick},evoYouthBook:[...new Set([...book,pick])]};
  }
 }
 if(buddyEvoAdult(n)&&!buddyHasMastery(n)){
  const species=buddySpecies(n.starter),route=buddyIsOku(n)?buddyEvoStyle(n):"normal",key=species+":"+route;
  if(route&&!(n.evoBook||[]).some(f=>f.key===key))n={...n,evoBook:[...(n.evoBook||[]),{key,species,route,at:buddyEvoCount(n)}]};
  // A sports personality discovers a single hidden event, chosen once per life.
  // Preserve a previously purchased active sport; never reroll after reload or dressing.
  if(buddyIsOku(n)&&route==="sportsman"&&!BUDDY_EVO_SPORTS.some(([id])=>id===n.evoSport)){
   const all=BUDDY_EVO_SPORTS.map(([id])=>id),book=n.evoSports||[],missing=all.filter(id=>!book.includes(id)),pool=missing.length?missing:all;
   const value=(n.earned[(n.evoBase||0)+BUDDY_EVO_ADULT-1]||"adult")+":"+n.evoCycle+":sport";let hash=2166136261;for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619)>>>0;
   const chosen=pool[hash%pool.length];n={...n,evoSport:chosen,evoSports:[...new Set([...book,chosen])]};
  }
 }
 return n;
}
function buddyEvoReduce(s,a,balance){
 if(!s.starter)return s;
 if(a.type==="evo-choice"&&buddyEvoPending(s)===a.gate&&Object.hasOwn(BUDDY_EVO_ROUTES,a.id)){
  return buddyEvoAdvance({...s,evoChoices:{...s.evoChoices,[a.gate]:a.id}});
 }
 if(a.type==="evo-next"&&buddyEvoAdult(s)){
  s=buddyEvoAdvance(s);
  return {...s,starter:null,evoCycle:(s.evoCycle||1)+1,evoBase:s.earned.length,evoChoices:{},evoYouth:{},evoSport:null,masteryActive:null};
 }
 // Sports are discovered by evolution, never chosen manually.
 if(a.type==="evo-sport")return s;
 if(a.type==="evo-basic"&&buddyIsOku(s))return s;
 return s;
}
function buddyEvoOrder(gate,cycle){
 let ids=Object.keys(BUDDY_EVO_ROUTES),seed=(gate*2437+cycle*8123)|0;
 for(let i=ids.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
 return ids;
}
