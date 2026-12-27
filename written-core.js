(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RikaWritten=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 "use strict";
 const VERSION=1, DB="rikaWrittenTrainingV1", STORE="studentState";
 const Ratings=Object.freeze({understood:"理解できていた",uncertain:"曖昧",unknown:"全くわからなかった"});
 const grades=["全学年","中1","中2","中3"], fields=["全分野","化学","物理","生物","地学"];
 const ratingOk=(r)=>Object.prototype.hasOwnProperty.call(Ratings,r);
 const day=(time)=>new Date(Number(time)+9*3600000).toISOString().slice(0,10);
 const after=(d,n)=>new Date(Date.parse(d+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
 const initial=(g="全学年")=>({v:VERSION,events:[],selection:{grade:grades.includes(g)?g:"全学年",field:"全分野",unit:"全小単元",mode:"priority"},active:null,seen:[]});
 function filtered(qs,s){return qs.filter(q=>(s.grade==="全学年"||q.grade===s.grade)&&(s.field==="全分野"||q.field===s.field)&&(s.unit==="全小単元"||q.unit===s.unit));}
 function catalogUnits(qs,s){return [...new Set(filtered(qs,{...s,unit:"全小単元"}).map(q=>q.unit))];}
 function select(qs,previous,change){
   const s={...previous,...change};
   if(!grades.includes(s.grade)||!fields.includes(s.field)||!["priority","number"].includes(s.mode))throw Error("学習範囲が正しくありません。");
   if(s.unit!=="全小単元"&&!catalogUnits(qs,s).includes(s.unit))s.unit="全小単元";
   return s;
 }
 function stats(events,now=Date.now()){
   const today=day(now),m=new Map();
   for(const e of events){
     const o=m.get(e.qid)||{count:0,latest:null,lastDay:null,streak:0,dates:[],everWeak:false,improved:false,due:null,mastered:false};
     o.count++;if(e.rating==="understood"){
       if(!o.dates.includes(e.day))o.dates.push(e.day);
       o.improved=o.everWeak;
     }else{o.dates=[];o.everWeak=true;o.improved=false;}
     o.latest=e.rating;o.lastDay=e.day;o.streak=o.dates.length;o.mastered=o.latest==="understood"&&o.streak>=3;
     o.due=after(e.day,o.latest==="understood"?(o.mastered?7:1):0);
     o.dueNow=o.due<=today;m.set(e.qid,o);
   }
   return m;
 }
 function summary(qs,events,now=Date.now()){
   const m=stats(events,now),r={total:qs.length,understood:0,uncertain:0,unknown:0,unseen:0,mastered:0,due:0,improved:0,attempts:0};
   for(const q of qs){const a=m.get(q.id);if(!a){r.unseen++;continue;}r[a.latest]++;r.attempts+=a.count;if(a.mastered)r.mastered++;if(a.dueNow)r.due++;if(a.improved)r.improved++;}
   return r;
 }
 function choose(qs,state,now=Date.now()){
   const list=filtered(qs,state.selection),m=stats(state.events,now);
   if(!list.length)return {q:null,seen:[]};
   let seen=state.seen.filter(x=>list.some(q=>q.id===x)),candidates=list.filter(q=>!seen.includes(q.id));
   if(!candidates.length){seen=[];candidates=list.slice();}
   const rank=q=>{const x=m.get(q.id);return !x?2:x.latest==="unknown"?0:x.latest==="uncertain"?1:x.dueNow?3:4;};
   const stable=(a,b)=>Number(a.id)-Number(b.id);
   if(state.selection.mode==="number"){candidates.sort(stable);}
   else candidates.sort((a,b)=>rank(a)-rank(b)||((m.get(a.id)?.lastDay||"").localeCompare(m.get(b.id)?.lastDay||""))||stable(a,b));
   // Do not immediately retry the same problem when another item is available.
   if(candidates.length>1&&candidates[0].id===state.active?.qid)candidates.push(candidates.shift());
   return {q:candidates[0],seen:[...seen,candidates[0].id]};
 }
 function validState(s,qs){
   if(!s||s.v!==VERSION||!Array.isArray(s.events)||!Array.isArray(s.seen)||!s.selection||typeof s.selection!=="object")throw Error("記述の学習記録を確認できません。上書きせずに停止しました。");
   const ids=new Set(qs.map(q=>q.id)),tokens=new Set();for(const e of s.events){
     if(!e||typeof e.token!=="string"||tokens.has(e.token)||!ids.has(e.qid)||!ratingOk(e.rating)||!Number.isFinite(e.at)||e.day!==day(e.at))throw Error("記述記録の形式に問題があります。上書きせず停止しました。");tokens.add(e.token);
   }
   if(!grades.includes(s.selection.grade)||!fields.includes(s.selection.field)||!["priority","number"].includes(s.selection.mode))throw Error("記述の学習範囲を確認できません。");
   if(s.active){
     const a=s.active;
     if(!ids.has(a.qid)||!["thinking","revealed","rated"].includes(a.phase)||typeof a.token!=="string"||!a.token)throw Error("記述問題の途中記録を確認できません。");
     const e=s.events.find(e=>e.token===a.token);
     if(a.phase==="rated"&&(!e||e.qid!==a.qid))throw Error("記述の評価記録を確認できません。");
     if(a.phase!=="rated"&&e)throw Error("記述記録の状態を確認できません。");
   }
   return s;
 }
 function transition(s,a,qs,now=Date.now()){
   validState(s,qs);
   if(a.type==="select"){const selection=select(qs,s.selection,a.change||{});return {...s,selection,active:null,seen:[],fullRun:false};}
   if(a.type==="startAll"){
     const selection=select(qs,s.selection,{grade:a.grade,field:a.field,unit:"全小単元",mode:"number"});
     const reset={...s,selection,active:null,seen:[],fullRun:true};
     return transition(reset,{type:"start",newToken:a.newToken},qs,now);
   }
   if(a.type==="rateNext"){
     // One IndexedDB transaction: save the rating and advance together.
     const rated=transition(s,{type:"rate",token:a.token,rating:a.rating},qs,now);
     if(rated===s)return s; // duplicate click / stale tab never advances
     return transition(rated,{type:"next",token:a.token,newToken:a.newToken},qs,now);
   }
   if(a.type==="start"||a.type==="next"){
     if(a.type==="start"&&s.active)return s;
     if(a.type==="next"&&(!s.active||s.active.token!==a.token||s.active.phase!=="rated"))return s;
     if(a.type==="next"&&s.fullRun&&filtered(qs,s.selection).every(q=>s.seen.includes(q.id)))return {...s,active:null,seen:[],fullRun:false};
     if(typeof a.newToken!=="string"||!a.newToken||s.events.some(e=>e.token===a.newToken)||s.active?.token===a.newToken)throw Error("新しい問題を開始できません。");
     const {q,seen}=choose(qs,s,now);
     if(!q)return {...s,active:null,seen:[]};
     return {...s,seen,active:{qid:q.id,token:a.newToken,phase:"thinking",startedAt:now}};
   }
   if(!s.active||s.active.token!==a.token)return s; // stale tab and repeated clicks are ignored
   if(a.type==="reveal"){
     if(s.active.phase!=="thinking")return s;
     return {...s,active:{...s.active,phase:"revealed",revealedAt:now}};
   }
   if(a.type==="rate"){
     if(!ratingOk(a.rating))throw Error("評価が正しくありません。");
     if(s.active.phase!=="revealed"||s.events.some(e=>e.token===a.token))return s;
     const event={qid:s.active.qid,token:a.token,rating:a.rating,at:now,day:day(now)};
     return {...s,active:{...s.active,phase:"rated"},events:[...s.events,event]};
   }
   throw Error("操作を確認できません。");
 }
 function identityParts({scope,account,device,code,name,grade,registered}){
   const n=typeof name==="string"?name.trim():"";
   if(!registered||!["preview","production"].includes(scope)||typeof account!=="string"||!account||typeof device!=="string"||!device||typeof code!=="string"||!code||!n||!["中1","中2","中3"].includes(grade))throw Error("登録済みの学習者を確認できません。理科ホームの設定を確認してください。");
   return JSON.stringify([VERSION,scope,account,device,code,n,grade]);
 }
 async function identityKey(parts,cryptoImpl=globalThis.crypto){if(!cryptoImpl?.subtle)throw Error("安全な学習者識別に対応していない端末です。");const h=await cryptoImpl.subtle.digest("SHA-256",new TextEncoder().encode(identityParts(parts)));return Array.from(new Uint8Array(h),n=>n.toString(16).padStart(2,"0")).join("");}
 async function guestKey(parts,cryptoImpl=globalThis.crypto){
   if(!cryptoImpl?.subtle||!["preview","production"].includes(parts.scope))throw Error("安全な学習者識別に対応していない端末です。");
   const values=parts.registered?["guest-profile",parts.scope,parts.device,parts.code,parts.name,parts.grade]:["guest-session",parts.scope,parts.session];
   if(values.some(x=>typeof x!=="string"||!x))throw Error("端末練習の識別に失敗しました。");
   const h=await cryptoImpl.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify([VERSION,...values])));
   return Array.from(new Uint8Array(h),n=>n.toString(16).padStart(2,"0")).join("");
 }
 function withTimeout(promise,ms=2200){
   return new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error("登録確認に時間がかかっています。端末だけで練習できます。")),ms);Promise.resolve(promise).then(v=>{clearTimeout(t);resolve(v);},e=>{clearTimeout(t);reject(e);});});
 }
 function connect(idb,key,qs,grade){
   if(!idb)throw Error("このブラウザでは学習記録を保存できません。");
   if(!/^[a-f0-9]{64}$/.test(key))throw Error("学習者を確認できません。");
   const open=new Promise((resolve,reject)=>{
     const req=idb.open(DB,VERSION);
     req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};
     req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
     req.onblocked=()=>reject(Error("別の画面を閉じて、もう一度お試しください。"));
   });
   async function transact(action,now=Date.now()){
     const db=await open;
     return new Promise((resolve,reject)=>{
       let result,problem;
       const tx=db.transaction(STORE,action?"readwrite":"readonly"),store=tx.objectStore(STORE),req=store.get(key);
       req.onsuccess=()=>{
         try{
           const old=req.result===undefined?initial(grade):validState(req.result,qs);
           result=action?transition(old,action,qs,now):old;
           if(action&&result!==old)store.put(result,key);
         }catch(e){problem=e;tx.abort();}
       };
       req.onerror=()=>{problem=req.error;};
       tx.oncomplete=()=>resolve(result);
       tx.onabort=tx.onerror=()=>reject(problem||tx.error||Error("端末に保存できませんでした。"));
     });
   }
   return {read:()=>transact(null),apply:(a,now)=>transact(a,now),close:()=>open.then(db=>db.close()).catch(()=>{})};
 }
 return {Ratings,grades,fields,day,after,initial,filtered,catalogUnits,select,stats,summary,choose,validState,transition,identityParts,identityKey,guestKey,withTimeout,connect};
});
