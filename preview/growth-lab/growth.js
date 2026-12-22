"use strict";
const KEY="rika-growth-lab:20261222:v3";
const ANIMALS=[["deforme","オクポン"],["real","オクポン（リアル）"],["dragon","ドラゴン"],["cat","猫"],["dog","犬"],["shisa","シーサー"],["robot","ロボ"]];
const LEVELS=[[0,"赤ちゃん",0],[1,"幼児期",0],[2,"子ども",1],[4,"思春期",1],[6,"大人",2]];
const GATES=[2,4,6];
const ADULT_AT=6;
const ROUTES={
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
const SPORTS=[["surf","サーフィン"],["track","陸上（短距離）"],["swim","水泳"],["soccer","サッカー"],["basket","バスケットボール"],["judo","柔道"]];
const YOUTH_GATES=[1,2,3,4,5];
const PROMPTS=[
 ["休日は何をして過ごす？",["身だしなみを整えてお出かけ","友達を誘って外で思いきり遊ぶ","好きな服を着てショッピング","家でゲームや本を楽しむ","気になることを調べて実験する","スポーツの練習をする","絵を描いたり作品を作る","知らない場所へ探検する","音楽を演奏する","友達を笑わせる"]],
 ["友達が困っていたら？",["落ち着いて話を聞く","真っ先に助けに行く","明るい言葉で元気づける","静かに隣に座ってあげる","原因を整理して一緒に考える","一緒に練習して励ます","気持ちを絵や作品にする","解決法を一緒に探しに行く","好きな曲で励ます","冗談で笑顔にする"]],
 ["自分の部屋はどんな感じ？",["シンプルでかっこよく","仲間と遊べる元気な部屋","明るくておしゃれな部屋","居心地のいい読書・ゲーム部屋","本や観察道具のある研究室","運動道具やメダルのある部屋","画材がたくさんあるアトリエ","地図や旅の道具がある部屋","楽器やレコードのある部屋","みんなが集まれる面白い部屋"]],
 ["難しい問題に出会った！",["冷静に解ける手順を考える","負けずに何度も挑戦する","気持ちを切り替えて楽しく解く","自分のペースでじっくり考える","なぜそうなるかを探究する","反復練習して記録を伸ばす","図やイラストにして考える","未知の問題にワクワクして挑む","声に出してリズムで覚える","友達とクイズにして楽しむ"]],
 ["大切にしたい自分らしさは？",["自信とスマートさ","熱血と仲間思い","明るさとファッション","マイペースで落ち着いた生活","好奇心と論理的な考え","努力とスポーツ精神","創造力と表現","冒険心と行動力","音楽と感性","ユーモアと笑顔"]]
];
const FRESH=()=>({starter:null,earned:0,totalEarned:0,spent:0,choices:{},collection:[],youthByStage:{},youthCollection:[],sports:[],activeSport:null,journey:[],quizRound:0,cycle:1});
function lastStyle(s){
 const history=Object.keys(s.choices).map(Number).sort((a,b)=>a-b).filter(g=>ROUTES[s.choices[g]]).map(g=>s.choices[g]);
 if(!history.length)return null;
 const counts=Object.fromEntries(Object.keys(ROUTES).map(id=>[id,history.filter(x=>x===id).length]));
 return [...history].reverse().sort((a,b)=>counts[b]-counts[a])[0];
}
const tickets=s=>Math.max(0,s.totalEarned-s.spent);
const humanSpecies=id=>id==="deforme"||id==="real";
function youthDraw(s,random=Math.random()){
 if(!humanSpecies(s.starter))return s;
 const row=YOUTH_GATES.indexOf(s.earned);
 if(row<0||s.youthByStage[row]!==undefined)return s;
 const all=Array.from({length:4},(_,i)=>row*4+i), missing=all.filter(id=>!s.youthCollection.includes(id)),pool=missing.length?missing:all;
 const u=pool[Math.min(pool.length-1,Math.max(0,Math.floor(random*pool.length)))];
 return {...s,youthByStage:{...s.youthByStage,[row]:u},youthCollection:[...new Set([...s.youthCollection,u])],journey:["途中の姿 No."+(u+1)+" を発見！",...s.journey].slice(0,20)};
}
const pending=s=>GATES.find(g=>g<=s.earned&&!ROUTES[s.choices[g]])||null;
const level=s=>Math.max(0,LEVELS.findLastIndex(v=>v[0]<=s.earned));
const revealed=s=>s.earned>=ADULT_AT&&!pending(s)&&!!lastStyle(s);
function choiceOrder(gate,cycle){let ids=Object.keys(ROUTES),seed=(gate*2437+cycle*8123)|0;for(let i=ids.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}return ids}
function catchUpYouth(s,random=Math.random()){
 const count=s.earned; let next=s;
 for(const gate of YOUTH_GATES.filter(n=>n<=count)){next=youthDraw({...next,earned:gate},random)}
 return {...next,earned:count};
}
function migrateLegacy(old){
 if(!old||!Array.isArray(old.earned)||!Number.isSafeInteger(old.spent)||old.spent<0)throw Error("引き継ぎ可能な本番データがありません");
 const earned=[...new Set(old.earned.filter(x=>typeof x==="string"&&x))], count=earned.length;
 if(old.spent>count)throw Error("チケットの整合性を確認できません");
 const preserved={earnedIds:earned,spent:old.spent,clothes:Array.isArray(old.clothes)?old.clothes.slice():[],props:Array.isArray(old.props)?old.props.slice():[],friends:Array.isArray(old.friends)?old.friends.slice():[],partOwned:Array.isArray(old.partOwned)?old.partOwned.slice():[],previousStarter:old.starter||null};
 return {...FRESH(),earned:count,totalEarned:count,spent:old.spent,migrated:true,legacy:preserved,journey:[count+"回の満点・"+(count-old.spent)+"枚の所持チケット・育成回数を引き継ぎました。"]};
}
function collect(s){
 const route=lastStyle(s);
 if(s.earned<ADULT_AT||!route||pending(s))return s;
 const key=s.starter+":"+route, prior=s.collection.find(x=>x.key===key), master=s.earned>=12;
 if(prior&&(!master||prior.master))return s;
 const entry={key,species:s.starter,route,master,at:s.earned};
 return {...s,collection:prior?s.collection.map(x=>x.key===key?entry:x):[...s.collection,entry],journey:[prior?"図鑑の相棒がマスターに成長！":ROUTES[route].name+"を図鑑に登録！",...s.journey].slice(0,20)};
}
function change(s,a){
 if(a.type==="start"&&s.starter===null&&ANIMALS.some(([id])=>id===a.id))return catchUpYouth({...s,starter:a.id,journey:["新しい相棒を迎えた。",...s.journey].slice(0,20)},a.random);
 if(!s.starter)return s;
 if(a.type==="new-pet"&&s.earned>=ADULT_AT&&!pending(s)&&s.collection.some(x=>x.species===s.starter&&x.route===lastStyle(s))){
  return {...FRESH(),totalEarned:s.totalEarned,spent:s.spent,collection:s.collection,youthCollection:s.youthCollection,sports:s.sports,quizRound:s.quizRound,cycle:s.cycle+1,migrated:s.migrated,legacy:s.legacy,journey:["次の相棒を迎える準備。",...s.journey].slice(0,20)};
 }
 if(a.type==="earn"){
  if(a.id!==undefined&&a.id!==s.quizRound)return s;
  const n=s.earned+1,t={...s,earned:n,totalEarned:s.totalEarned+1,activeSport:LEVELS.some(l=>l[0]===n)?null:s.activeSport,quizRound:a.id!==undefined?s.quizRound+1:s.quizRound};
  const line=level(t)!==level(s)?"Lv."+ (level(t)+1)+" "+LEVELS[level(t)][1]+" に成長！":"満点チケットを1枚獲得";
  return collect(youthDraw({...t,journey:[line,...s.journey].slice(0,20)},a.random));
 }
 if(a.type==="sport"&&SPORTS.some(([id])=>id===a.id)){
  const owned=s.sports.includes(a.id);
  if(!owned&&tickets(s)<1)return s;
  return {...s,sports:owned?s.sports:[...s.sports,a.id],spent:s.spent+(owned?0:1),activeSport:humanSpecies(s.starter)?a.id:null,journey:owned?s.journey:[SPORTS.find(x=>x[0]===a.id)[1]+"の姿を図鑑に登録！",...s.journey].slice(0,20)};
 }
 if(a.type==="clear-sport")return {...s,activeSport:null};
 if(a.type==="choose"&&pending(s)===a.gate&&ROUTES[a.id]){
  return collect({...s,choices:{...s.choices,[a.gate]:a.id},journey:[a.gate+"回満点の成長イベント： 選択を記録した",...s.journey].slice(0,20)});
 }
 return s;
}
if(typeof module==="object")module.exports={FRESH,LEVELS,GATES,ROUTES,change,pending,lastStyle,level,migrateLegacy,tickets,revealed,choiceOrder};
if(typeof window!=="undefined"){
const $=id=>document.getElementById(id);
let s=FRESH();try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(saved&&(saved.starter===null||ANIMALS.some(a=>a[0]===saved.starter))&&Number.isSafeInteger(saved.earned)&&saved.earned>=0&&Number.isSafeInteger(saved.totalEarned)&&saved.choices&&Array.isArray(saved.collection)&&Array.isArray(saved.youthCollection)&&Array.isArray(saved.sports)&&saved.youthByStage&&Array.isArray(saved.journey))s={...FRESH(),...saved};}catch{}
let selected=null,gallerySpecies=null,speechIndex=0,quizPos=0,quizCorrect=0,quizAnswered=false,quizDone=false;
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
const personalityArt=id=>Object.hasOwn(ROUTES,id)?"style-"+id+".webp":null;
const human=()=>humanSpecies(s.starter);
function portraitCSS(id,age){return "background-image:url("+spriteUrl(id)+");background-size:300% 600%;background-position:"+(age*50)+"% 0;";}
const silhouetteCache=new Map();
function silhouette(src,sprite){
 const key=src+":"+sprite;
 if(silhouetteCache.has(key))return silhouetteCache.get(key);
 const job=new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>{
   const cn=document.createElement("canvas");cn.width=160;cn.height=160;const ctx=cn.getContext("2d",{willReadFrequently:true});
   if(sprite){const w=img.naturalWidth/3,h=img.naturalHeight/6;ctx.drawImage(img,2*w,0,w,h,0,0,160,160)}
   else{const k=Math.min(160/img.naturalWidth,160/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k;ctx.drawImage(img,(160-w)/2,(160-h)/2,w,h)}
   const pixels=ctx.getImageData(0,0,160,160),data=pixels.data,w=160,h=160;
   if(sprite){for(let i=0;i<data.length;i+=4){data[i]=data[i+1]=data[i+2]=0;data[i+3]=data[i+3]>32?255:0}}
   else{
    const visited=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
    function add(x,y){if(x<0||x>=w||y<0||y>=h)return;const j=y*w+x;if(visited[j])return;const q=j*4,r=data[q],g=data[q+1],b=data[q+2];const bg=data[q+3]<25||(r>205&&g>190&&b>165&&Math.max(r,g,b)-Math.min(r,g,b)<70);if(!bg)return;visited[j]=1;queue[tail++]=j}
    for(let x=0;x<w;x++){add(x,0);add(x,h-1)}for(let y=0;y<h;y++){add(0,y);add(w-1,y)}
    while(head<tail){const j=queue[head++],x=j%w,y=Math.floor(j/w);add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1)}
    for(let j=0;j<w*h;j++){const q=j*4;data[q]=data[q+1]=data[q+2]=0;data[q+3]=visited[j]?0:255}
   }
   ctx.putImageData(pixels,0,0);resolve(cn.toDataURL("image/png"));
  };img.onerror=reject;img.src=src;
 });silhouetteCache.set(key,job);return job;
}
function renderAdultGallery(){
 if(!gallerySpecies)gallerySpecies=s.starter;
 const picker=$("gallerySpecies");
 picker.innerHTML=ANIMALS.map(([id,name])=>'<option value="'+id+'" '+(id===gallerySpecies?"selected":"")+ '>'+name+'</option>').join("");
 picker.onchange=()=>{gallerySpecies=picker.value;$("collectionDetail").hidden=true;renderAdultGallery()};
 const name=ANIMALS.find(a=>a[0]===gallerySpecies)[1];
 const entries=Object.keys(ROUTES);
 $("collectionGallery").innerHTML=entries.map((route,i)=>{
  const id=gallerySpecies,key=id+":"+route,f=s.collection.findIndex(x=>x.key===key),art=humanSpecies(id)&&personalityArt(route);
  if(f>=0)return '<button class="adult-card owned" data-collection="'+f+'"><div class="adult-portrait" style="'+(art?'background-image:url('+art+');background-size:contain;background-position:center':portraitCSS(id,2))+'"></div><b>'+ROUTES[route].name+'</b><small>No.'+String(i+1).padStart(2,"0")+' ・発見済み</small></button>';
  return '<div class="adult-card unknown"><div class="adult-portrait silhouette" data-sil-src="'+(art||spriteUrl(id))+'" data-sil-sprite="'+(!art)+'" aria-label="未発見のシルエット"></div><b>？？？</b><small>No.'+String(i+1).padStart(2,"0")+' ・未発見</small></div>';
 }).join("");
 $("collectionGallery").querySelectorAll("[data-sil-src]").forEach(d=>{silhouette(d.dataset.silSrc,d.dataset.silSprite==="true").then(url=>{if(d.isConnected)d.style.backgroundImage="url("+url+")"}).catch(()=>{if(d.isConnected)d.textContent="？"})});
 $("collectionGallery").querySelectorAll("[data-collection]").forEach(b=>b.onclick=()=>{const f=s.collection[Number(b.dataset.collection)];$("collectionDetail").hidden=false;$("collectionDetail").textContent=ROUTES[f.route].name+"："+ROUTES[f.route].say[0]});
}
function renderStart(){
 $("start").innerHTML='<p class="eyebrow">最初の相棒</p><h2>どの子と成長する？</h2><p>育成 '+s.cycle+' 周目｜図鑑 '+s.collection.length+'体｜所持 '+tickets(s)+'枚｜育成 '+s.earned+'回</p><p>育て始めた相棒は大人になるまで固定。大人になると図鑑に残して、次の相棒を迎えられます。</p><div class="starter-grid">'+ANIMALS.map(([id,name])=>'<button class="starter" data-id="'+id+'" data-selected="'+(id===selected)+'"><div class="portrait" style="'+portraitCSS(id,0)+'"></div><strong>'+name+'</strong></button>').join("")+'</div><button class="primary" id="adopt" style="width:100%;margin-top:12px" '+(!selected?"disabled":"")+'>この相棒を迎える</button>';
 $("start").querySelectorAll(".starter").forEach(b=>b.onclick=()=>{selected=b.dataset.id;renderStart()});
 $("adopt").onclick=()=>{dispatch({type:"start",id:selected});say("これから一緒に育っていこう！");};
}
function say(t){$("speech").textContent=t;}
function baseSay(){const st=revealed(s)?lastStyle(s):null;const msgs=st?ROUTES[st].say:["こんにちは！ 一緒に勉強しよう。","今日も一問ずつ、ゆっくりいこう。","成長するのが楽しみ！"];return msgs[speechIndex%msgs.length];}
function animate(text){const a=$("actor"),r=$("reaction");a.classList.remove("reacting");r.classList.remove("pop");void a.offsetWidth;a.classList.add("reacting");r.textContent=text;r.classList.add("pop");}
function render(){
 if(s.starter&&revealed(s)) {const n=collect(s);if(n!==s){s=n;save();}}
 if(s.migrated&&s.legacy){$("migrationSummary").hidden=false;$("migrationSummary").textContent="引き継ぎ確認：満点 "+s.totalEarned+" 回／所持 "+tickets(s)+" 枚／育成 "+s.earned+" 回。旧購入品の記録 "+(s.legacy.clothes.length+s.legacy.props.length+s.legacy.partOwned.length)+"点、仲間 "+s.legacy.friends.length+"体をコピーしました。";}
 $("start").hidden=!!s.starter;$("game").hidden=!s.starter;
 if(!s.starter){renderStart();return}
 const i=level(s),lv=LEVELS[i],unlocked=revealed(s),st=unlocked?lastStyle(s):null,gate=pending(s),next=LEVELS[i+1];
 $("species").textContent=ANIMALS.find(a=>a[0]===s.starter)[1];$("age").textContent=(i===4&&!unlocked)?"成長の瞬間":lv[1];$("routeLabel").textContent=st?ROUTES[st].name:"大人になるまでのお楽しみ";
 $("tickets").textContent=tickets(s);$("scenePill").textContent=st?ROUTES[st].trait:"これから何になる？";
 $("room").dataset.style=st||"neutral";const actor=$("actor");const youthRow=YOUTH_GATES.findLastIndex(x=>x<=s.earned), youthId=s.youthByStage[youthRow];const art=human()?(s.activeSport?"sport-"+s.activeSport+".webp":unlocked&&st?personalityArt(st):youthId!==undefined?"youth-"+String(youthId+1).padStart(2,"0")+".webp":null):null;
 actor.className="actor "+(art?"personality":"sprite");actor.style.backgroundImage="url("+(art||spriteUrl(s.starter))+")";actor.style.backgroundSize=art?"contain":"300% 600%";actor.style.backgroundPosition=art?"center":((i===4&&!unlocked?1:lv[2])*50)+"% 0";actor.style.setProperty("--grow",String(.92+i*.025));actor.setAttribute("aria-label",lv[1]+"の"+$("species").textContent+(st?"・"+ROUTES[st].name:""));
 $("level").textContent="Lv."+(i+1)+" / "+LEVELS.length;$("next").textContent=next?"次まで満点あと "+(next[0]-s.earned)+" 回":(unlocked?"大人になった！ チケットはまだ増やせます":"成長イベントで姿が決まるよ");
 const pct=next?Math.min(100,Math.max(0,(s.earned-lv[0])/(next[0]-lv[0])*100)):100;$("bar").style.width=pct+"%";$("bar").parentElement.setAttribute("aria-valuenow",Math.round(pct));$("fast").disabled=!!gate||!next;
 $("plus").disabled=!!gate;$("event").innerHTML=gate?'<div class="event">成長イベント発生！ 下から行動を選んで進もう。</div>':"";
 $("choicesCard").hidden=!gate;
 if(gate){
  $("choiceTitle").textContent=PROMPTS[GATES.indexOf(gate)][0];$("choiceIntro").textContent=gate+"回満点達成！ 相棒にどんな行動をしてほしい？";
  const options=Object.keys(ROUTES);
  $("choices").innerHTML=choiceOrder(gate,s.cycle).map(id=>'<button class="route choice-option" data-route="'+id+'"><strong>'+PROMPTS[GATES.indexOf(gate)][1][options.indexOf(id)]+'</strong></button>').join("");
  $("choices").querySelectorAll(".route").forEach(b=>b.onclick=()=>{const id=b.dataset.route;dispatch({type:"choose",id,gate});if(revealed(s)){say(ROUTES[lastStyle(s)].say[0]);animate("進化！")}else{say("どんな大人になるか楽しみだね！");animate("選択！")}});

 }
 $("timeline").innerHTML=LEVELS.map(([n,title],idx)=>'<div class="milestone '+(idx===i?"current":idx<i?"done":"locked")+'"><span class="leveltag">Lv.'+(idx+1)+'</span><div><b>'+title+'</b><span>満点 '+n+'回'+(GATES.includes(n)?" · 分岐":"")+'</span></div></div>').join("");
 $("traits").innerHTML=unlocked?Object.entries(ROUTES).filter(([id])=>Object.values(s.choices).includes(id)).map(([id,r])=>{const n=Object.values(s.choices).filter(v=>v===id).length;return '<div class="trait"><b>'+r.trait+'</b><meter min="0" max="'+Object.keys(s.choices).length+'" value="'+n+'"></meter>'+n+' 回選択</div>'}).join(""):'<p class="mystery-copy">大人になるまで性格はひみつ。選んだ行動はちゃんと記録されています。</p>';

 $("collectionCount").textContent=s.collection.length+" / "+ANIMALS.length*Object.keys(ROUTES).length;
 const allTotal=ANIMALS.length*Object.keys(ROUTES).length+20+SPORTS.length, allOwned=s.collection.length+s.youthCollection.length+s.sports.length;
 $("allComplete").textContent=allOwned+" / "+allTotal+" 種類コレクション　あと "+(allTotal-allOwned)+" 種類";
 $("youthCount").textContent=s.youthCollection.length+" / 20";
 $("youthGallery").innerHTML=Array.from({length:20},(_,i)=>s.youthCollection.includes(i)?'<div class="mini-card"><img src="youth-'+String(i+1).padStart(2,"0")+'.webp" alt="途中の姿 No.'+(i+1)+'"><small>No.'+(i+1)+'</small></div>':'<div class="mini-card locked"><span>？</span><small>No.'+(i+1)+'</small></div>').join("");
 $("sportsCount").textContent=s.sports.length+" / "+SPORTS.length;
 $("sportsGallery").innerHTML=SPORTS.map(([id,name])=>'<button class="route" data-sport="'+id+'" data-selected="'+(s.activeSport===id)+'" '+(!s.sports.includes(id)&&tickets(s)<1?"disabled":"")+'><div class="portrait" style="background-image:url(sport-'+id+'.webp)"></div><strong>'+name+'</strong><span>'+(s.sports.includes(id)?(s.activeSport===id?"着替え中":"入手済み・選択"):"チケット1枚で入手")+'</span></button>').join("");
 $("sportsGallery").querySelectorAll("[data-sport]").forEach(b=>b.onclick=()=>{dispatch({type:"sport",id:b.dataset.sport});animate("★");say("スポーツの姿もコレクション！");});
 $("clearSport").hidden=!s.activeSport;

 renderAdultGallery();
 $("nextPet").disabled=s.earned<ADULT_AT||!!gate||!s.collection.some(f=>f.species===s.starter&&f.route===st);

 $("journal").innerHTML=s.journey.filter(x=>unlocked||!Object.values(ROUTES).some(r=>x.includes(r.name))).slice(0,5).map(x=>'<div>• '+esc(x)+'</div>').join("");say(baseSay());
}
function importForTest(old){
 try{const next=migrateLegacy(old);if(s.starter&&!confirm("このテスト版の育成だけを引き継ぎ例に置き換えますか？ 本番には影響しません。"))return;s=next;selected=null;gallerySpecies=null;save();render();window.scrollTo({top:0,behavior:"smooth"})}
 catch(e){$("migrationSummary").hidden=false;$("migrationSummary").textContent=e.message;}
}
$("migrationFive").onclick=()=>importForTest({starter:"deforme",earned:["quiz:1","quiz:2","quiz:3","quiz:4","quiz:5"],spent:0,clothes:["basic","hoodie"],props:["mat"],friends:[]});
$("migrationActual").onclick=()=>{try{const raw=localStorage.getItem("buddyHome:v1");if(!raw)throw Error("この端末に本番の育成データがまだありません。満点5回の例で試せます。");importForTest(JSON.parse(raw))}catch(e){$("migrationSummary").hidden=false;$("migrationSummary").textContent=e.message}};
function earn(){const old=level(s);dispatch({type:"earn"});say(level(s)>old?"やった！ "+LEVELS[level(s)][1]+" に成長したよ！":baseSay());animate("+1枚");if(pending(s))$("choicesCard").scrollIntoView({behavior:"smooth",block:"nearest"});}
$("plus").onclick=earn;
$("fast").onclick=()=>{const target=LEVELS[level(s)+1]?.[0];if(target===undefined)return;while(s.earned<target&&!pending(s))s=change(s,{type:"earn"});save();render();animate("成長！");if(pending(s))$("choicesCard").scrollIntoView({behavior:"smooth",block:"nearest"});};
document.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{const k=["pat","praise","study"].indexOf(b.dataset.act),st=revealed(s)?lastStyle(s):null;speechIndex++;say(st?ROUTES[st].act[k]:["うれしい！ ありがとう。","やったー！","一緒に一問やろう！"][k]);animate(["♥","★","♪"][k]);});
$("clearSport").onclick=()=>dispatch({type:"clear-sport"});
$("nextPet").onclick=()=>{if(confirm("今の相棒を図鑑に残して、次の相棒を迎えますか？ 累計チケットと図鑑は残ります。")){selected=null;gallerySpecies=null;dispatch({type:"new-pet"});window.scrollTo({top:0,behavior:"smooth"});}};
$("actor").onclick=()=>{speechIndex++;say(baseSay());animate("♪");};
$("reset").onclick=()=>{if(confirm("テスト版の育成データだけを初期化しますか？ 本番には影響しません。")){s=FRESH();selected=null;gallerySpecies=null;$("migrationSummary").hidden=true;quizPos=quizCorrect=0;quizAnswered=quizDone=false;save();render();renderQuiz();window.scrollTo({top:0,behavior:"smooth"})}};
function renderQuiz(){
 if(quizDone){$("quiz").innerHTML='<div class="qfeedback">'+quizCorrect+' / 3 正解'+(quizCorrect===3?"　満点チケット＋1枚！":"　もう一度挑戦しよう")+'</div><button class="primary" id="again">次の3問に挑戦</button>';$("again").onclick=()=>{quizPos=quizCorrect=0;quizAnswered=quizDone=false;renderQuiz()};return}
 const q=quizPool[(s.quizRound*3+quizPos)%quizPool.length];$("quiz").innerHTML='<p>第'+(quizPos+1)+'問 / 3問</p><strong>'+q[0]+'</strong><div class="quiz-opts">'+q[1].map((x,i)=>'<button data-option="'+i+'">'+x+'</button>').join("")+'</div><div class="qfeedback" id="feedback"></div>';
 $("quiz").querySelectorAll("[data-option]").forEach(b=>b.onclick=()=>{if(quizAnswered)return;quizAnswered=true;if(+b.dataset.option===q[2])quizCorrect++;$("quiz").querySelectorAll("[data-option]").forEach(x=>x.disabled=true);$("feedback").textContent=(+b.dataset.option===q[2]?"正解！ ":"もう一歩！ ")+q[3];const n=document.createElement("button");n.className="primary";n.textContent=quizPos===2?"採点する":"次の問題";$("quiz").append(n);n.onclick=()=>{quizAnswered=false;if(quizPos===2){quizDone=true;if(quizCorrect===3)dispatch({type:"earn",id:s.quizRound});else{s={...s,quizRound:s.quizRound+1};save()}renderQuiz()}else{quizPos++;renderQuiz()}}})
}
render();renderQuiz();
}