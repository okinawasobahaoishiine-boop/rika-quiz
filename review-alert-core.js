(function(root,factory){const r=factory();if(typeof module==='object'&&module.exports)module.exports=r;else root.RikaReviewAlerts=r;})(typeof globalThis!=='undefined'?globalThis:this,function(){
"use strict";
const DB="rikaReviewAlertsV1",STORE="profilePlans",GRADES=["中1","中2","中3"],DAYS=[2,3,7,14,0],KINDS=["one","consideration","practice","daily"];
const date=(ms)=>new Date(Number(ms)+9*3600000).toISOString().slice(0,10);
const add=(d,n)=>new Date(Date.parse(d+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
const qKey=q=>[q.grade,q.field,q.level,q.no].join("-");
const initial=()=>({version:1,pending:{},lastPopup:""});
const setKey=(kind,keys)=>JSON.stringify([kind==="daily"?"one":kind,[...keys].sort()]);
const poolFor=(kind,bank,practice)=>kind==="practice"?practice:kind==="consideration"?bank.filter(q=>!["A","B"].includes(q.level)):bank.filter(q=>["A","B"].includes(q.level));
function resolve(plan,bank,practice){if(!plan||!KINDS.includes(plan.kind)||!Array.isArray(plan.keys)||!plan.keys.length||new Set(plan.keys).size!==plan.keys.length||plan.key!==setKey(plan.kind,plan.keys))return null;
 const pool=poolFor(plan.kind,bank,practice),found=new Map();for(const q of pool){const k=qKey(q);if(found.has(k))found.set(k,null);else found.set(k,q);}
 const qs=plan.keys.map(k=>found.get(k));return qs.every(Boolean)?qs:null;
}
function snapshot({id,kind,h,score,now},bank,practice){
 if(!KINDS.includes(kind)||!Number.isFinite(id)||!Array.isArray(h)||!h.length||!Number.isInteger(score)||score<0||score>h.length||h.some(q=>typeof q.selected!=="string"||!q.selected||q.selected==="未回答"||typeof q.correct!=="boolean")||score!==h.filter(q=>q.correct).length)return null;
 const keys=h.map(qKey),key=setKey(kind,keys),day=date(now);const p={id:String(id),kind,keys,key,day,score,total:h.length,wrongKeys:h.filter(q=>!q.correct).map(qKey)};
 const qs=resolve(p,bank,practice);if(!qs||qs.some((q,i)=>q.question!==h[i].question||q.answer!==h[i].answer))return null;
 const groups=[...new Set(qs.map(q=>q.grade+"・"+q.field+((kind==="one"||kind==="daily")?"・"+q.level:"")))];
 p.label=groups.length===1?groups[0]:groups.length+"つの学年・分野・種類（混合）";
 return p;
}
function validSnapshot(s){return s&&KINDS.includes(s.kind)&&typeof s.key==="string"&&Array.isArray(s.keys)&&s.keys.length&&s.key===setKey(s.kind,s.keys)&&new Set(s.keys).size===s.keys.length&&/^\d{4}-\d{2}-\d{2}$/.test(s.day)&&Number.isInteger(s.score)&&s.score>=0&&s.total===s.keys.length&&s.score<=s.total;}
function reserve(state,snap,days,now){
 if(!validSnapshot(snap)||!DAYS.includes(days))throw Error("復習内容を確認できません");
 const p={...state.pending};
 if(days===0){delete p[snap.key];return {...state,pending:p};}
 const requestedDay=date(now);
 p[snap.key]={key:snap.key,kind:snap.kind,keys:[...snap.keys],label:snap.label,total:snap.total,lastAttemptDay:snap.day,due:add(requestedDay,days),days,requestedDay,snapshotId:snap.id};
 return {...state,pending:p};
}
function settle(state,snap){if(!validSnapshot(snap)||snap.score!==snap.total)return state;const old=state.pending[snap.key];if(!old||snap.day<=old.lastAttemptDay)return state;const p={...state.pending};delete p[snap.key];return {...state,pending:p};}
function cancel(state,key){if(!Object.hasOwn(state.pending,key))return state;const p={...state.pending};delete p[key];return {...state,pending:p};}
function due(state,now){const d=date(now);return Object.values(state?.pending||{}).filter(x=>x.due<=d).sort((a,b)=>a.due.localeCompare(b.due)||a.key.localeCompare(b.key));}
function claim(state,now){const today=date(now),items=due(state,now);if(!items.length||state.lastPopup===today)return {state,items:[]};return {state:{...state,lastPopup:today},items};}
async function identityKey({scope,device,code,name,grade},cryptoImpl=globalThis.crypto){
 if(!["preview","production"].includes(scope)||![device,code,name].every(x=>typeof x==="string"&&x.trim())||!GRADES.includes(grade)||!cryptoImpl?.subtle)throw Error("登録済み学習者を確認できません");
 const digest=await cryptoImpl.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify([1,scope,device,code,name.trim(),grade])));
 return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
function connect(idb,key){if(!idb||!/^[a-f0-9]{64}$/.test(key))throw Error("復習予定を保存できません");
 const open=new Promise((resolve,reject)=>{const req=idb.open(DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error("記録が他の画面で開いています"));});
 async function tx(action,now){const db=await open;return new Promise((resolve,reject)=>{let outcome,problem;const trans=db.transaction(STORE,action?"readwrite":"readonly"),st=trans.objectStore(STORE),req=st.get(key);
 req.onsuccess=()=>{try{const old=req.result||initial();if(old.version!==1||!old.pending)throw Error("復習予定の保存形式不明");let next=old,items=[];
 if(action?.type==="reserve")next=reserve(old,action.snap,action.days,now);
 else if(action?.type==="cancel")next=cancel(old,action.key);
 else if(action?.type==="settle")next=settle(old,action.snap);
 else if(action?.type==="claim"){const r=claim(old,now);next=r.state;items=r.items;}
 if(action&&next!==old)st.put(next,key);outcome={state:next,items};}catch(e){problem=e;trans.abort();}};
 req.onerror=()=>{problem=req.error;};trans.oncomplete=()=>resolve(outcome);trans.onabort=trans.onerror=()=>reject(problem||trans.error||Error("復習予定保存失敗"));});}
 return {read:()=>tx(null,Date.now()),reserve:(snap,days,now=Date.now())=>tx({type:"reserve",snap,days},now),cancel:key=>tx({type:"cancel",key},Date.now()),settle:snap=>tx({type:"settle",snap},Date.now()),claim:(now=Date.now())=>tx({type:"claim"},now),close:()=>open.then(db=>db.close()).catch(()=>{})};
}
return {DAYS,date,add,initial,setKey,qKey,resolve,snapshot,validSnapshot,reserve,settle,cancel,due,claim,identityKey,connect};
});
