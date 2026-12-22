"use strict";
const KEY="rika-growth-lab:20261222:v1";
const ANIMALS=[["deforme","オクポン"],["real","オクポン（リアル）"],["dragon","ドラゴン"],["cat","猫"],["dog","犬"],["shisa","シーサー"],["robot","ロボ"]];
const LEVELS=[[0,"赤ちゃん",0],[1,"よちよち期",0],[2,"幼児期",0],[3,"ちびっこ",1],[5,"わんぱく期",1],[7,"少年・少女期",1],[10,"思春期",1],[14,"自分探し",1],[19,"青年期",2],[25,"大人",2],[32,"個性派",2],[40,"マスター",2]];
const GATES=[3,7,14,25,40];
const ROUTES={
 handsome:{name:"イケメン系",trait:"スマート・自信",desc:"清潔感と自信。落ち着いた応援をしてくれる。",bg:"#e1ecec",say:["一問ずつ、スマートにいこう。","君ならできる。焦る必要はないよ。","いいね。根拠まで説明できたら完璧だ。"],act:["お、ありがとう。","君の頑張りも素敵だね。","静かに集中しよう。"]},
 yankee:{name:"ヤンキー系",trait:"熱血・仲間思い",desc:"勢いがあり、実は面倒見がいい熱血タイプ。",bg:"#e2e0d8",say:["おら、苦手な問題から攻めっぞ！","間違えたっていい。次で勝てばいいだろ！","図を描け！　情報を整理せよ！"],act:["お、おう……照れるじゃねえか。","よっしゃ！ 次もいくぞ！","さあ、気合い入れて一問！"]},
 gyaru:{name:"ギャル系",trait:"明るい・おしゃれ",desc:"ポジティブで華やか。学習の小さな成功も盛り上げる。",bg:"#f8e0e7",say:["え、できてるじゃん！ マジ最高！","一問できたら優勝！ 今日もいこ！","その理由まで言えたら天才じゃん！"],act:["え、うれしすぎ！","やったー！ 自分も褒めちゃお！","テンポよく一問いこ〜！"]},
 home:{name:"おうち派（引きこもり系）",trait:"マイペース・集中",desc:"本やゲームが好き。静かな空間でじっくり考える。",bg:"#e8edd9",say:["ふふ、今日は静かに一問やろう。","無理しないで。考える時間も大事。","答えを隠してもう一回、試してみない？"],act:["……ありがとう。ちょっと嬉しい。","えへへ、また一緒にやろう。","ノート開いた？ じゃあ一問だけ。"]},
 scholar:{name:"研究者系",trait:"知的・探究心",desc:"実験や理由を考えることが大好き。",bg:"#e1efe6",say:["なぜそうなる？ 仮説を立てよう。","原因、変化、結果。この順で整理せよ。","覚えるだけではない。仕組みを理解しよう。"],act:["ありがとう。好奇心が増したぞ。","素晴らしい。次は検証しよう。","まずは条件を整理しよう。"]}
};
const FRESH=()=>({starter:null,earned:0,choices:{},journey:[],quizRound:0});
const lastStyle=s=>GATES.filter(g=>ROUTES[s.choices[g]]).map(g=>s.choices[g]).at(-1)||null;
const pending=s=>GATES.find(g=>g<=s.earned&&!ROUTES[s.choices[g]])||null;
const level=s=>Math.max(0,LEVELS.findLastIndex(v=>v[0]<=s.earned));
function change(s,a){
 if(a.type==="start"&&s.starter===null&&ANIMALS.some(([id])=>id===a.id))return {...s,starter:a.id,journey:["初めての相棒を迎えた。"]};
 if(!s.starter)return s;
 if(a.type==="earn"){
  if(a.id!==undefined&&a.id!==s.quizRound)return s;
  const n=s.earned+1,t={...s,earned:n,quizRound:a.id!==undefined?s.quizRound+1:s.quizRound};
  const line=level(t)!==level(s)?"Lv."+ (level(t)+1)+" "+LEVELS[level(t)][1]+" に成長！":"満点チケットを1枚獲得";
  return {...t,journey:[line,...s.journey].slice(0,20)};
 }
 if(a.type==="choose"&&pending(s)===a.gate&&ROUTES[a.id]){
  return {...s,choices:{...s.choices,[a.gate]:a.id},journey:[a.gate+"回満点の成長イベント： "+ROUTES[a.id].name,...s.journey].slice(0,20)};
 }
 return s;
}
if(typeof module==="object")module.exports={FRESH,LEVELS,GATES,ROUTES,change,pending,lastStyle,level};
if(typeof window!=="undefined"){
const $=id=>document.getElementById(id);
let s=FRESH();try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(saved&&ANIMALS.some(a=>a[0]===saved.starter)&&Number.isSafeInteger(saved.earned)&&saved.earned>=0&&saved.choices&&Array.isArray(saved.journey))s={...FRESH(),...saved};}catch{}
let selected=null,speechIndex=0,quizPos=0,quizCorrect=0,quizAnswered=false,quizDone=false;
const quizPool=[
 ["光が水から空気へ進むとき、境界面で向きが変わる現象は？",["反射","屈折","分解"],1,"異なる物質の境目で光の進む向きが変わる現象が屈折。"],
 ["血液中で酸素を運ぶ主な成分は？",["赤血球","白血球","血小板"],0,"赤血球のヘモグロビンが酸素を運ぶ。"],
 ["水蒸気が冷えて水滴になる変化は？",["蒸発","凝結","昇華"],1,"気体から液体に変化することを凝結という。"],
 ["植物が光合成で取り入れる気体は？",["窒素","酸素","二酸化炭素"],2,"光合成では二酸化炭素と水を材料にする。"],
 ["力の大きさを表す単位は？",["N（ニュートン）","J（ジュール）","W（ワット）"],0,"力はN（ニュートン）で表す。"],
 ["水に溶けて電流を流す物質は？",["非電解質","電解質","単体"],1,"電解質は水溶液中でイオンに分かれ、電流を流す。"]
];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}};
const dispatch=a=>{s=change(s,a);save();render();};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const spriteUrl=id=>"../../pet-assets/"+id+".webp?v=20261222-closet1";
const personalityArt=id=>["handsome","yankee","gyaru","home"].includes(id)?"style-"+id+".webp":null;
const human=()=>s.starter==="deforme"||s.starter==="real";
function portraitCSS(id,age){return "background-image:url("+spriteUrl(id)+");background-size:300% 600%;background-position:"+(age*50)+"% 0;";}
function renderStart(){
 $("start").innerHTML='<p class="eyebrow">最初の相棒</p><h2>どの子と成長する？</h2><p>最初の相棒はこのテストの間は固定。成長の方向は選べます。</p><div class="starter-grid">'+ANIMALS.map(([id,name])=>'<button class="starter" data-id="'+id+'" data-selected="'+(id===selected)+'"><div class="portrait" style="'+portraitCSS(id,0)+'"></div><strong>'+name+'</strong></button>').join("")+'</div><button class="primary" id="adopt" style="width:100%;margin-top:12px" '+(!selected?"disabled":"")+'>この相棒を迎える</button>';
 $("start").querySelectorAll(".starter").forEach(b=>b.onclick=()=>{selected=b.dataset.id;renderStart()});
 $("adopt").onclick=()=>{dispatch({type:"start",id:selected});say("これから一緒に育っていこう！");};
}
function say(t){$("speech").textContent=t;}
function baseSay(){const st=lastStyle(s);const msgs=st?ROUTES[st].say:["こんにちは！ 一緒に勉強しよう。","今日も一問ずつ、ゆっくりいこう。","成長するのが楽しみ！"];return msgs[speechIndex%msgs.length];}
function animate(text){const a=$("actor"),r=$("reaction");a.classList.remove("reacting");r.classList.remove("pop");void a.offsetWidth;a.classList.add("reacting");r.textContent=text;r.classList.add("pop");}
function render(){
 $("start").hidden=!!s.starter;$("game").hidden=!s.starter;
 if(!s.starter){renderStart();return}
 const i=level(s),lv=LEVELS[i],st=lastStyle(s),gate=pending(s),next=LEVELS[i+1];
 $("species").textContent=ANIMALS.find(a=>a[0]===s.starter)[1];$("age").textContent=lv[1];$("routeLabel").textContent=st?ROUTES[st].name:"性格はまだ発展途上";
 $("tickets").textContent=s.earned;$("scenePill").textContent=st?ROUTES[st].trait:"これから何になる？";
 $("room").dataset.style=st||"neutral";const actor=$("actor");const art=human()&&st&&i>=6?personalityArt(st):null;
 actor.className="actor "+(art?"personality":"sprite");actor.style.backgroundImage="url("+(art||spriteUrl(s.starter))+")";actor.style.backgroundSize=art?"contain":"300% 600%";actor.style.backgroundPosition=art?"center":(lv[2]*50)+"% 0";actor.style.setProperty("--grow",art?String(.84+Math.min(i-6,5)*.032):String(.72+Math.min(i,11)*.025));actor.setAttribute("aria-label",lv[1]+"の"+$("species").textContent+(st?"・"+ROUTES[st].name:""));
 $("level").textContent="Lv."+(i+1)+" / "+LEVELS.length;$("next").textContent=next?"次まで満点あと "+(next[0]-s.earned)+" 回":"マスター到達！ まだチケットは増やせます";
 const pct=next?Math.min(100,Math.max(0,(s.earned-lv[0])/(next[0]-lv[0])*100)):100;$("bar").style.width=pct+"%";$("bar").parentElement.setAttribute("aria-valuenow",Math.round(pct));$("fast").disabled=!!gate||!next;
 $("plus").disabled=!!gate;$("event").innerHTML=gate?'<div class="event">成長イベント発生！ 下から性格を選んで進もう。</div>':"";
 $("choicesCard").hidden=!gate;
 if(gate){
  $("choiceIntro").textContent=gate+"回満点達成！ 次の性格・スタイルを選んでください。";
  $("choices").innerHTML=Object.entries(ROUTES).map(([id,r])=>{const img=human()&&personalityArt(id);return '<button class="route" data-route="'+id+'" data-selected="'+(id===st)+'"><div class="portrait" style="background-color:'+r.bg+";"+(img?'background-image:url('+img+')':portraitCSS(s.starter,2))+'"></div><strong>'+r.name+'</strong><span>'+r.desc+'</span></button>'}).join("");
  $("choices").querySelectorAll(".route").forEach(b=>b.onclick=()=>{const id=b.dataset.route;dispatch({type:"choose",id,gate});say(ROUTES[id].say[0]);animate("進化！")});
 }
 $("timeline").innerHTML=LEVELS.map(([n,title],idx)=>'<div class="milestone '+(idx===i?"current":idx<i?"done":"locked")+'"><span class="leveltag">Lv.'+(idx+1)+'</span><div><b>'+title+'</b><span>満点 '+n+'回'+(GATES.includes(n)?" · 分岐":"")+'</span></div></div>').join("");
 $("traits").innerHTML=Object.entries(ROUTES).map(([id,r])=>{const n=Object.values(s.choices).filter(v=>v===id).length;return '<div class="trait"><b>'+r.trait+'</b><meter min="0" max="5" value="'+n+'"></meter>'+n+' / 5 選択</div>'}).join("");
 $("journal").innerHTML=s.journey.slice(0,5).map(x=>'<div>• '+esc(x)+'</div>').join("");say(baseSay());
}
function earn(){const old=level(s);dispatch({type:"earn"});say(level(s)>old?"やった！ "+LEVELS[level(s)][1]+" に成長したよ！":baseSay());animate("+1枚");if(pending(s))$("choicesCard").scrollIntoView({behavior:"smooth",block:"nearest"});}
$("plus").onclick=earn;
$("fast").onclick=()=>{const target=LEVELS[level(s)+1]?.[0];if(target===undefined)return;while(s.earned<target&&!pending(s))s=change(s,{type:"earn"});save();render();animate("成長！");if(pending(s))$("choicesCard").scrollIntoView({behavior:"smooth",block:"nearest"});};
document.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{const k=["pat","praise","study"].indexOf(b.dataset.act),st=lastStyle(s);speechIndex++;say(st?ROUTES[st].act[k]:["うれしい！ ありがとう。","やったー！","一緒に一問やろう！"][k]);animate(["♥","★","♪"][k]);});
$("actor").onclick=()=>{speechIndex++;say(baseSay());animate("♪");};
$("reset").onclick=()=>{if(confirm("テスト版の育成データだけを初期化しますか？ 本番には影響しません。")){s=FRESH();selected=null;quizPos=quizCorrect=0;quizAnswered=quizDone=false;save();render();renderQuiz();window.scrollTo({top:0,behavior:"smooth"})}};
function renderQuiz(){
 if(quizDone){$("quiz").innerHTML='<div class="qfeedback">'+quizCorrect+' / 3 正解'+(quizCorrect===3?"　満点チケット＋1枚！":"　もう一度挑戦しよう")+'</div><button class="primary" id="again">次の3問に挑戦</button>';$("again").onclick=()=>{quizPos=quizCorrect=0;quizAnswered=quizDone=false;renderQuiz()};return}
 const q=quizPool[(s.quizRound*3+quizPos)%quizPool.length];$("quiz").innerHTML='<p>第'+(quizPos+1)+'問 / 3問</p><strong>'+q[0]+'</strong><div class="quiz-opts">'+q[1].map((x,i)=>'<button data-option="'+i+'">'+x+'</button>').join("")+'</div><div class="qfeedback" id="feedback"></div>';
 $("quiz").querySelectorAll("[data-option]").forEach(b=>b.onclick=()=>{if(quizAnswered)return;quizAnswered=true;if(+b.dataset.option===q[2])quizCorrect++;$("quiz").querySelectorAll("[data-option]").forEach(x=>x.disabled=true);$("feedback").textContent=(+b.dataset.option===q[2]?"正解！ ":"もう一歩！ ")+q[3];const n=document.createElement("button");n.className="primary";n.textContent=quizPos===2?"採点する":"次の問題";$("quiz").append(n);n.onclick=()=>{quizAnswered=false;if(quizPos===2){quizDone=true;if(quizCorrect===3)dispatch({type:"earn",id:s.quizRound});else{s={...s,quizRound:s.quizRound+1};save()}renderQuiz()}else{quizPos++;renderQuiz()}}})
}
render();renderQuiz();
}