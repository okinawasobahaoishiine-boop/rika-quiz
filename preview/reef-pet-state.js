// Daily progress and awards share the same write as the normal ticket ledger.
function buddyDailyCredit(s,a){
 if(!a.eligible||!a.id||typeof a.id!=="string"||a.total!==5||a.score!==5||a.retry)return s;
 const ids=s.dailyWins||[];
 if(ids.includes(a.id))return s;
 const dailyWins=[...ids,a.id],state={...s,dailyWins};
 if(dailyWins.length%6)return state;
 return buddyReduce(state,{type:"perfect",id:"daily:"+a.id,eligible:true});
}
const buddyLook=s=>({partsMode:!!s.partsMode,partWear:s.partWear||{},outfit:s.outfit||"basic"});
const companionLook=(s,id)=>id===s.starter?buddyLook(s):buddyLook(s.companionLooks?.[id]||{});
function dressCompanion(s,a){
 if(!s.starter||!buddyLineup(s).includes(a.target))return s;
 const clone={...s,...companionLook(s,a.target),evoSport:null};
 const changed=buddyReduce(clone,{...a,target:null},true);
 if(changed===clone)return s;
 return {...s,spent:changed.spent,clothes:changed.clothes,partOwned:changed.partOwned,diary:changed.diary,
  companionLooks:{...s.companionLooks,[a.target]:buddyLook(changed)}};
}

const BUDDY_SAVE=typeof scienceStorageKey==="function"?scienceStorageKey("buddyHome:v1"):"buddyHome:v1";
const BUDDY_UPDATED="rika-buddy-home-change";
const BUDDY_IDS=["dragon","deforme","cat","dog","shisa","robot"];
const BUDDY_CLOTHES=[
  ["basic","いつもの姿",0],["hoodie","星のパーカー",0],["suit","おめかしスーツ",1],
  ["gyaru","黒ギャルコーデ",1],["science","理科コーデ",1],["shisa","シーサーコーデ",1]
];
const BUDDY_PARTS={
 top:{name:"服",items:[["sea","海色のジャケット",0],["rose","夕焼けパーカー",1]]},
 pants:{name:"ズボン",items:[["sand","砂色のショートパンツ",0],["denim","青のデニム",1]]},
 glasses:{name:"メガネ",items:[["round","まるめがね",0],["sun","べっこうサングラス",1]]},
 accessory:{name:"アクセサリー",items:[["scarf","珊瑚色のスカーフ",0],["medal","真ちゅうのペンダント",1]]}
};
const BUDDY_PROPS=[["mat","海辺の手編みラグ",0],["cushion","深緑のクッション",1],["ball","ビーチボール",1],["bench","木のベンチ",1],["desk","ランプ付き学習机",1],["sofa","籐のソファ",1]];
const BUDDY_FRIEND_PRICE=3;
const buddyFresh=()=>({starter:null,friends:[],clothes:["basic","hoodie"],outfit:"basic",props:["mat"],prop:null,earned:[],spent:0,diary:[],...buddyEvoFields()});
const BUDDY_TEST_MODE=typeof SCIENCE_IS_PREVIEW!=="undefined"&&SCIENCE_IS_PREVIEW===true;
const BUDDY_TEST_ALLOWANCE=BUDDY_TEST_MODE?100:0;
const buddyTestCredit=s=>BUDDY_TEST_ALLOWANCE+(BUDDY_TEST_MODE&&Number.isSafeInteger(s.testExtra)&&s.testExtra>=0?s.testExtra:0);
const buddyBalance=s=>BUDDY_TEST_MODE?Infinity:Math.max(0,buddyTestCredit(s)+s.earned.length-s.spent);
const buddyAge=s=>buddyEvoPortraitAge(s);
const buddyShownAge=s=>buddyAge(s);
const BUDDY_AGES=["赤ちゃん","子ども","大人"];
const buddyLineup=s=>s.starter?[...new Set([s.starter,...s.friends].map(buddySpecies))]:[];
function buddyReduce(s,a,companionWardrobe=false){
  if(!s||!a||typeof a.type!=="string")return s;
  s=buddyEvoAdvance(buddyUpgrade(s));
  const diary=(next,info)=>({...next,diary:[{info,at:new Date().toISOString()},...s.diary].slice(0,18)});
  // Free inspection is available only in the isolated preview build.
  if(a.type==="test-preview"&&BUDDY_TEST_MODE){
    const selection=String(a.selection||""),[kind,value]=selection.split(":");
    const validSpecies=BUDDY_IDS.includes(value),validRoute=Object.hasOwn(BUDDY_EVO_ROUTES,value),validSport=BUDDY_EVO_SPORTS.some(([id])=>id===value);
    const youth=kind==="youth"&&/^[0-9]{1,2}$/.test(value)?Number(value):-1,rare=kind==="mastery"?buddyMasteryInfo(value):null;
    if(!((kind==="species"&&validSpecies)||(kind==="route"&&validRoute)||(kind==="sport"&&validSport)||(kind==="youth"&&youth>=0&&youth<20)||rare))return s;
    let count=Number(a.count);
    if(!Number.isSafeInteger(count)||count<0||count>6)count=kind==="species"?0:kind==="youth"?Math.floor(youth/4)+1:6;
    if(kind==="youth")count=Math.floor(youth/4)+1;
    const starter=kind==="species"?value:"deforme",route=kind==="route"?value:kind==="sport"?"sportsman":"handsome";
    let earned=[...s.earned];
    // Synthetic growth credits exist only in the preview PET record, never in quiz history.
    for(let i=0;earned.length<count;i++){const key="preview:inspection:"+i;if(!earned.includes(key))earned.push(key);}
    let n={...s,...(s.companionLooks?.[starter]||{}),starter,earned,evoBase:earned.length-count,
       evoCycle:(s.evoCycle||1)+1,evoChoices:{},evoSport:null,evoYouth:{},masteryActive:rare?rare.id:null,
       testSelection:selection,companionLooks:s.starter?{...s.companionLooks,[s.starter]:buddyLook(s)}:s.companionLooks||{},
       friends:(s.friends||[]).filter(id=>buddySpecies(id)!==starter)};
    if(rare)n.masteryBook=[...new Set([...buddyMasteryBook(s),rare.id])];
    if(starter==="deforme"&&!rare){
      n.evoChoices=Object.fromEntries(BUDDY_EVO_GATES.filter(g=>g<=count).map(g=>[g,route]));
      if(kind==="youth"){n.evoYouth[Math.floor(youth/4)]=youth;n.evoYouthBook=[...new Set([...(n.evoYouthBook||[]),youth])];}
      if(kind==="sport"&&count===6){n.evoSport=value;n.evoSports=[...new Set([...(n.evoSports||[]),value])];}
    }
    return buddyEvoAdvance(n);
  }
  if(a.type==="daily-perfect")return buddyDailyCredit(s,a);
  if(["wear","wear-part"].includes(a.type)&&a.target&&a.target!==s.starter)return dressCompanion(s,a);
  if(a.type==="grade-mastery"){const n=buddyMasterySync(s,a.records,a.name);return n===s?s:diary(n,"学年マスターのレア相棒を図鑑に登録！");}
  if(a.type==="start-mastery"){const n=buddyMasteryChoose(s,a.id);return n===s?s:diary(buddyEvoAdvance(n),"学年マスターの相棒を迎えました");}
  if(a.type==="start"){
    if(s.starter||!BUDDY_IDS.includes(a.id))return s;
    return diary(buddyEvoAdvance({...s,...(s.companionLooks?.[a.id]||{}),starter:a.id}),"相棒を迎えた（満点回数・チケット引き継ぎ）");
  }
  if(a.type==="perfect"){
    if(!a.eligible||typeof a.id!=="string"||!a.id||s.earned.includes(a.id))return s;
    const raw={...s,earned:[...s.earned,a.id]},n=buddyEvoAdvance(raw);
    return diary(n,a.id.startsWith("daily:")?"今日の5問で6回満点！ 成長＋1・チケット＋1枚":buddyEvoLevel(n)!==buddyEvoLevel(s)&&s.starter?"相棒が一歩成長！ 満点チケットも1枚獲得":"一問一答で満点チケットを1枚獲得");
  }
  if(!s.starter)return s;
  if(!companionWardrobe&&["wear","wear-part"].includes(a.type)&&buddyEvoAppearance(s))return s;
  if(a.type.startsWith("evo-")){
    const n=buddyEvoReduce(s,a,buddyBalance(s));
    if(n===s)return s;
    if(a.type==="evo-next")return diary({...n,companionLooks:{...s.companionLooks,[s.starter]:buddyLook(s)},outfit:"basic",partsMode:false,partWear:{}},"新しい相棒を迎える準備");
    return diary(n,a.type==="evo-choice"?(buddyEvoAdult(n)?"大人の姿が図鑑に登録されました！":"成長イベントの選択を記録しました"):a.type==="evo-next"?"新しい相棒を迎える準備":a.type==="evo-sport"?"スポーツの姿を選びました":"進化の姿に戻しました");
  }
  if(a.type==="test-tickets"&&BUDDY_TEST_MODE)return {...s,testExtra:buddyTestCredit(s)};
  if(a.type==="test-grow"&&BUDDY_TEST_MODE){
    const age=buddyShownAge(s);
    return age<2?{...s,testAge:age+1}:s;
  }
  if(a.type==="test-grow-reset"&&BUDDY_TEST_MODE){
    if(!Object.hasOwn(s,"testAge"))return s;
    const {testAge,...rest}=s;
    return rest;
  }
  if(a.type==="friend"){
    if(!BUDDY_IDS.includes(a.id)||buddyLineup(s).includes(a.id)||buddyBalance(s)<BUDDY_FRIEND_PRICE)return s;
    return diary({...s,friends:[...s.friends,a.id],spent:s.spent+BUDDY_FRIEND_PRICE},(a.label||a.id)+"を仲間に迎えた");
  }
  if(a.type==="wear-part"){
    if(!Object.hasOwn(BUDDY_PARTS,a.slot))return s;
    const item=BUDDY_PARTS[a.slot].items.find(([k])=>k===a.id);
    if(a.id!==null&&!item)return s;
    const worn=s.partsMode?s.partWear||{}:{},owned=s.partOwned||[],key=a.slot+":"+a.id;
    const cost=item&&!owned.includes(key)?item[2]:0;
    if(cost>buddyBalance(s))return s;
    if(s.partsMode&&(worn[a.slot]||null)===a.id)return s;
    const partWear={...worn};
    if(item)partWear[a.slot]=a.id;else delete partWear[a.slot];
    const ns={...s,partWear,partsMode:true,evoSport:null,partOwned:item&&!owned.includes(key)?[...owned,key]:owned,spent:s.spent+cost};
    return cost?diary(ns,item[1]+"を手に入れた"):ns;
  }
  if(a.type==="wear"){
    const cloth=BUDDY_CLOTHES.find(o=>o[0]===a.id);
    if(!cloth||(!s.partsMode&&a.id===s.outfit))return s;
    const cost=s.clothes.includes(a.id)?0:cloth[2];
    if(cost>buddyBalance(s))return s;
    const ns={...s,clothes:s.clothes.includes(a.id)?s.clothes:[...s.clothes,a.id],outfit:a.id,partsMode:false,evoSport:null,spent:s.spent+cost};
    return cost?diary(ns,cloth[1]+"を手に入れた"):ns;
  }
  if(a.type==="place"){
    if(a.id===null)return s.prop?{...s,prop:null}:s;
    const prop=BUDDY_PROPS.find(o=>o[0]===a.id);
    if(!prop||a.id===s.prop)return s;
    const cost=s.props.includes(a.id)?0:prop[2];
    if(cost>buddyBalance(s))return s;
    const ns={...s,props:s.props.includes(a.id)?s.props:[...s.props,a.id],prop:a.id,spent:s.spent+cost};
    return cost?diary(ns,prop[1]+"を手に入れた"):ns;
  }
  return s;
}
function buddyRead(){
  try{
    const v=JSON.parse(localStorage.getItem(BUDDY_SAVE)||"null");
    return v&&(v.starter===null||BUDDY_IDS.includes(buddySpecies(v.starter)))&&["friends","clothes","props","earned","diary"].every(k=>Array.isArray(v[k]))&&Number.isInteger(v.spent)?buddyEvoAdvance(buddyUpgrade(v)):buddyFresh();
  }catch{return buddyFresh();}
}
let buddyVolatile=null;
function buddyCurrent(){return buddyVolatile||buddyRead();}
function buddyDispatch(a){
 const old=buddyCurrent(),next=buddyReduce(old,a);
 if(old!==next){
  try {
    // Preserve a single recovery copy before first write; never overwrite student learning history.
    const raw=localStorage.getItem(BUDDY_SAVE);
    if(raw&&!localStorage.getItem(BUDDY_SAVE+":before-evolution")){
      const parsed=JSON.parse(raw);
      if(parsed&&!parsed.evoVersion)localStorage.setItem(BUDDY_SAVE+":before-evolution",raw);
    }
    if(BUDDY_TEST_MODE&&a.type==="test-preview"&&raw&&!localStorage.getItem(BUDDY_SAVE+":before-free-inspection"))localStorage.setItem(BUDDY_SAVE+":before-free-inspection",raw);
    localStorage.setItem(BUDDY_SAVE,JSON.stringify(next));buddyVolatile=null;
  }
  catch {buddyVolatile=next;}
  window.dispatchEvent(new CustomEvent(BUDDY_UPDATED,{detail:next}));
 }
 return next;
}
if(typeof module!=="undefined")module.exports={buddyFresh,buddyReduce,buddyAge,buddyShownAge,buddyBalance,BUDDY_FRIEND_PRICE};
