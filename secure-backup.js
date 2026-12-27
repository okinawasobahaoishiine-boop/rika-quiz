const RikaSecureBackup=(()=>{
/** No network access or persistence. Passwords used only in WebCrypto. */
const te=new TextEncoder(),td=new TextDecoder("utf-8",{fatal:true});
const ITERATIONS=600000,MAX_CLEAR=8*1024*1024,MAX_FILE=12*1024*1024;
const ALLOWED={science:new Set(["scienceQuizRecords","scienceQuizUserName","scienceQuizUserGrade","scienceQuizProfileSaved","scienceQuizStreak","scienceQuizBestPerfectTimes","buddyHome:v1"])};
const RECORDS="scienceQuizRecords",NAME="scienceQuizUserName",GRADE="scienceQuizUserGrade",PROFILE="scienceQuizProfileSaved",STREAK="scienceQuizStreak",BEST="scienceQuizBestPerfectTimes",PET="buddyHome:v1";
const foreignKey=/^(?:sb[-_].*|.*(?:token|password|credential|secret|deviceid|studentcode|owner|sessionid|auth).*)$/i;
const failure=msg=>{throw new Error(msg)};
function checkNested(v,depth=0){
 if(depth>25)failure("保存データの階層が不正です。");
 if(v===null||typeof v==="boolean"||typeof v==="string"||typeof v==="number"&&Number.isFinite(v))return;
 if(Array.isArray(v)){for(const item of v)checkNested(item,depth+1);return}
 if(!plain(v))failure("不正な保存データです。");
 for(const [k,x] of Object.entries(v)){if(foreignKey.test(k))failure("認証・識別情報に該当するキーを含むため保存できません。");checkNested(x,depth+1)}
}
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const validDate=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x));
const nonempty=x=>typeof x==="string"&&x.trim().length>0&&x.length<=200;
function recordId(id){if(integer(id)&&id>0)return String(id);if(typeof id==="string"&&/^[1-9]\d{0,15}$/.test(id)&&Number.isSafeInteger(Number(id)))return id;failure("学習履歴IDを確認できません。")}
function checkRecords(rows){
 if(!Array.isArray(rows)||rows.length>100000)failure("学習履歴の形式が不正です。");
 const ids=new Set();for(const r of rows){if(!plain(r)||!integer(r.score)||!integer(r.total)||r.total<1||r.score>r.total||r.date!==undefined&&!validDate(r.date)||r.userName!==undefined&&!nonempty(r.userName))failure("学習履歴の内容が不正です。");
 const id=recordId(r.id);if(ids.has(id))failure("重複した学習履歴IDがあります。");ids.add(id);
 if(r.unitScores!==undefined&&(!Array.isArray(r.unitScores)||r.unitScores.some(u=>!plain(u)||!nonempty(u.unit)||!integer(u.score)||!integer(u.total)||u.total<1||u.score>u.total)))failure("単元別履歴が不正です。");
 }return rows
}
function checkPet(p,scope){
 const strings=a=>Array.isArray(a)&&a.every(nonempty)&&new Set(a).size===a.length;
 if(!plain(p)||![null,"dragon","deforme","cat","dog","shisa","robot","real"].includes(p.starter)||![p.earned,p.friends,p.clothes,p.props].every(strings)||!integer(p.spent)||!Array.isArray(p.diary)||p.diary.some(d=>!plain(d)||!nonempty(d.info)||typeof d.at!=="string"||!Number.isFinite(Date.parse(d.at))))failure("ペットの保存形式が不正です。");
 if(scope==="production"&&p.spent>p.earned.length)failure("チケット残数が不正です。先生に相談してください。");
 for(const k of ["partOwned","evoYouthBook","evoBook","evoSports","masteryBook"])if(p[k]!==undefined&&!Array.isArray(p[k]))failure("ペットの進化データが不正です。");
 for(const k of ["partWear","evoChoices","evoYouth"])if(p[k]!==undefined&&!plain(p[k]))failure("ペットの進化データが不正です。");
 if(scope==="production"&&["testExtra","testAge"].some(k=>own(p,k)))failure("テスト用のペットデータは本番用として保存できません。");
}

const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const equalKeys=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
function requireCrypto(){if(!globalThis.crypto?.subtle||!globalThis.crypto?.getRandomValues)throw new Error("暗号化にはHTTPSまたは対応ブラウザが必要です。");return globalThis.crypto;}
function passwordBytes(password,forExport){
  if(typeof password!=="string")throw new Error("パスワードを入力してください。");
  const len=Array.from(password).length;
  if(!password||len>256||forExport&&len<12)throw new Error(forExport?"12文字以上256文字以下のパスワードを入力してください。":"パスワードを確認してください。");
  if(forExport&&password.trim()!==password)throw new Error("先頭と末尾に空白を付けないでください。");
  return te.encode(password);
}
function to64(bytes){
  let out="";for(let i=0;i<bytes.length;i+=16384)out+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(out);
}
function from64(text,limit){
  if(typeof text!=="string"||!text.length||text.length>Math.ceil(limit/3)*4||text.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(text))throw new Error("ファイル形式が正しくありません。");
  const str=atob(text);if(str.length>limit)throw new Error("ファイルのサイズが大きすぎます。");const bytes=Uint8Array.from(str,c=>c.charCodeAt(0));
  if(to64(bytes)!==text)throw new Error("ファイル形式が正しくありません。");return bytes;
}
function safeJSON(raw){
  return JSON.parse(raw,(k,v)=>{if(k==="__proto__"||k==="prototype"||k==="constructor")throw new Error("不正なJSONキーです。");return v});
}
function checkValues(app,values,scope){
 if(app!=="science"||!plain(values)||!equalKeys(values,[...ALLOWED.science]))failure("対象データの形式が異なります。");
 if(!nonempty(values[NAME])||!["中1","中2","中3"].includes(values[GRADE])||values[PROFILE]!=="1")failure("登録済みプロフィールを確認してください。");
 for(const k of [RECORDS,STREAK,BEST,PET]){
   const raw=values[k];if(raw===null)continue;
   if(typeof raw!=="string"||raw.length>MAX_CLEAR)failure("保存データの形式が不正です。");
   const parsed=safeJSON(raw);checkNested(parsed);
   if(k===RECORDS)checkRecords(parsed);
   if(k===STREAK&&(!plain(parsed)||!equalKeys(parsed,["lastDate","current","best"])||!(parsed.lastDate===""||validDate(parsed.lastDate))||!integer(parsed.current)||!integer(parsed.best)||parsed.current>parsed.best))failure("連続学習データの形式が不正です。");
   if(k===BEST&&(!plain(parsed)||Object.entries(parsed).some(([key,v])=>!(/^(?:中[123]|全学年)-(?:生物|化学|物理|地学|全分野)-(?:A|B)$/.test(key))||!Number.isFinite(v)||v<0)))failure("ベストタイムの形式が不正です。");
   if(k===PET)checkPet(parsed,scope);
 }
}
function makePayload(app,values,{scope,ownerBinding,createdAt=new Date().toISOString()}={}){
 if(!["preview","production"].includes(scope)||typeof ownerBinding!=="string"||!(/^[0-9a-f]{64}$/.test(ownerBinding)))failure("所有者・保存範囲を確認できません。");
 if(typeof createdAt!=="string"||!Number.isFinite(Date.parse(createdAt)))failure("日付が不正です。");
 checkValues(app,values,scope);
 return {format:"rika-learning-backup",version:2,scope,app,createdAt,ownerBinding,values:structuredClone(values)}
}
function validatePayload(p,scope){
 if(!equalKeys(p,["format","version","scope","app","createdAt","ownerBinding","values"])||p.format!=="rika-learning-backup"||p.version!==2||p.scope!==scope)failure("別の環境のバックアップ、または旧形式は開けません。");
 return makePayload(p.app,p.values,{scope:p.scope,ownerBinding:p.ownerBinding,createdAt:p.createdAt})
}
function aad(salt,iv){return te.encode(JSON.stringify({format:"rika-encrypted-backup",version:1,kdf:"PBKDF2-SHA256",iterations:ITERATIONS,cipher:"AES-256-GCM",salt,iv}))}
async function key(password,salt,usage,forExport){
  const c=requireCrypto();const bytes=passwordBytes(password,forExport);
  try{const material=await c.subtle.importKey("raw",bytes,"PBKDF2",false,["deriveKey"]);
    return c.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations:ITERATIONS},material,{name:"AES-GCM",length:256},false,[usage]);
  }finally{bytes.fill(0)}
}
async function encryptPayload(payload,password,{scope}={}){
  const c=requireCrypto(),p=validatePayload(payload,scope),clear=te.encode(JSON.stringify(p));
  if(clear.length>MAX_CLEAR)throw new Error("バックアップの容量が大きすぎます。");
  const salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12));
  const salt64=to64(salt),iv64=to64(iv);
  try{
    const k=await key(password,salt,"encrypt",true);
    const cipher=new Uint8Array(await c.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(salt64,iv64),tagLength:128},k,clear));
    return JSON.stringify({format:"rika-encrypted-backup",version:1,kdf:"PBKDF2-SHA256",iterations:ITERATIONS,cipher:"AES-256-GCM",salt:salt64,iv:iv64,ciphertext:to64(cipher)});
  }finally{clear.fill(0)}
}
async function decryptPayload(raw,password,{scope,expectedApp}={}){
  if(typeof raw!=="string"||raw.length>MAX_FILE)throw new Error("バックアップの容量・形式を確認してください。");
  let e;
  try{e=safeJSON(raw)}catch{throw new Error("暗号化バックアップ形式ではありません。")}
  if(!equalKeys(e,["format","version","kdf","iterations","cipher","salt","iv","ciphertext"])||e.format!=="rika-encrypted-backup"||e.version!==1||e.kdf!=="PBKDF2-SHA256"||e.iterations!==ITERATIONS||e.cipher!=="AES-256-GCM")throw new Error("対応するバックアップ形式ではありません。");
  const salt=from64(e.salt,16),iv=from64(e.iv,12),cipher=from64(e.ciphertext,MAX_CLEAR+16);
  if(salt.length!==16||iv.length!==12||cipher.length<16)throw new Error("ファイル形式が不正です。");
  let clear;
  try{const k=await key(password,salt,"decrypt",false);
    clear=new Uint8Array(await requireCrypto().subtle.decrypt({name:"AES-GCM",iv,additionalData:aad(e.salt,e.iv),tagLength:128},k,cipher));
  }catch{throw new Error("パスワードが違うか、ファイルが破損しています。")}
  try{const p=validatePayload(safeJSON(td.decode(clear)),scope);if(expectedApp&&p.app!==expectedApp)throw new Error("別科目のバックアップです。");return p}finally{clear.fill(0)}
}

const canonical=v=>Array.isArray(v)?v.map(canonical):plain(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const decode=raw=>raw===null?null:safeJSON(raw);
function currentValues(storage,map){
 const values=Object.fromEntries([...ALLOWED.science].map(k=>[k,storage.getItem(map(k))]));
 return values;
}
async function ownerBinding(storage,map,scope,account){
 if(!nonempty(account))failure("登録済みアカウントを確認できません。先生に相談してください。");
 const code=storage.getItem(map("scienceQuizStudentCode")),device=storage.getItem(map("scienceQuizDeviceId"));
 if(!nonempty(code)||!nonempty(device))failure("この端末の生徒登録を確認できません。先生に相談してください。");
 const bytes=te.encode(JSON.stringify(["rika-backup-owner-v2",scope,account,code,device]));
 try{return Array.from(new Uint8Array(await requireCrypto().subtle.digest("SHA-256",bytes)),n=>n.toString(16).padStart(2,"0")).join("")}finally{bytes.fill(0)}
}
function digestMatches(a,b){let diff=a.length^b.length;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
async function snapshot(storage,map,scope,account){
 const values=currentValues(storage,map);
 const binding=await ownerBinding(storage,map,scope,account);
 // Refuse inconsistent snapshot across asynchronous digest.
 if(!same(values,currentValues(storage,map))||!digestMatches(binding,await ownerBinding(storage,map,scope,account))||!same(values,currentValues(storage,map)))failure("保存中に記録が変化しました。もう一度お試しください。");
 return makePayload("science",values,{scope,ownerBinding:binding})
}
async function backup(storage,map,scope,password,account){return encryptPayload(await snapshot(storage,map,scope,account),password,{scope})}
function compareRecords(current,imported,name){
 const existing=checkRecords(current||[]), incoming=checkRecords(imported||[]);
 if([...existing,...incoming].some(r=>r.userName!==name))failure("自分の履歴か確認できない記録が含まれます。先生に相談してください。");
 const merged=new Map(existing.map(r=>[recordId(r.id),r]));const initialIds=new Set(merged.keys());let added=0,identical=0;
 for(const r of incoming){const id=recordId(r.id);if(merged.has(id)){if(!same(merged.get(id),r))failure("同じIDに異なる学習記録があります。自動復元できません。");identical++}else{merged.set(id,r);added++}}
 return {added,identical,existing:existing.length,incoming:incoming.length,total:merged.size,rows:[...merged.values()].sort((a,b)=>Number(b.id)-Number(a.id)),ids:[...merged.keys()].filter(id=>!initialIds.has(id))}
}
function compareValue(current,incoming){if(incoming===null)return "保存ファイルに記録なし・現状維持";if(current===null)return "未設定・復元候補";return same(decode(current),decode(incoming))?"現在と一致":"内容が異なる・先生確認が必要"}
const plans=new WeakMap();
const LOCAL_ONLY="rikaBackupLocalOnlyRecordsV1";
function localOnly(storage,map){const raw=storage.getItem(map(LOCAL_ONLY));if(raw===null)return [];const a=safeJSON(raw);if(!Array.isArray(a)||a.some(x=>typeof x!=="string"||recordId(x)!==x))failure("復元済み履歴の管理データが不正です。");return [...new Set(a)]}
async function preview(storage,map,scope,raw,password,account){
 if(typeof raw!=="string"||raw.length>MAX_FILE)failure("バックアップの容量・形式を確認してください。");
 let envelope;try{envelope=safeJSON(raw)}catch{failure("暗号化バックアップ形式ではありません。")}
 if(envelope?.format==="rika-quiz-backup")failure("旧形式の平文JSONは取り込めません。ファイルを大切に保管し先生に相談してください。");
 const payload=await decryptPayload(raw,password,{scope,expectedApp:"science"});
 const current=await snapshot(storage,map,scope,account), c=current.values,p=payload.values;
 if(!digestMatches(current.ownerBinding,payload.ownerBinding)||p[NAME]!==c[NAME]||p[GRADE]!==c[GRADE])failure("この端末・生徒のバックアップと確認できません。別端末への移行は先生に相談してください。");
 const {rows,ids,...records}=compareRecords(decode(c[RECORDS]),decode(p[RECORDS]),c[NAME]);
 const changes={};
 if(ids.length)changes[RECORDS]=JSON.stringify(rows);
 for(const k of [PET,STREAK,BEST])if(c[k]===null&&p[k]!==null)changes[k]=p[k];
 const marker=storage.getItem(map(LOCAL_ONLY));if(ids.length){changes[LOCAL_ONLY]=JSON.stringify([...new Set([...localOnly(storage,map),...ids])]);}
 const report=Object.freeze({createdAt:payload.createdAt,records:Object.freeze(records),pet:compareValue(c[PET],p[PET]),streak:compareValue(c[STREAK],p[STREAK]),best:compareValue(c[BEST],p[BEST]),writeAllowed:Object.keys(changes).length>0});
 plans.set(report,{storage,map,scope,account,current,changes,marker});
 return report
}
async function restore(report,storage,map,scope,account){
 const plan=plans.get(report);plans.delete(report);
 if(!plan||plan.storage!==storage||plan.map!==map||plan.scope!==scope||plan.account!==account||!report.writeAllowed)failure("もう一度、復元内容を確認してください。");
 const now=await snapshot(storage,map,scope,account);
 if(!digestMatches(now.ownerBinding,plan.current.ownerBinding)||!same(now.values,plan.current.values)||storage.getItem(map(LOCAL_ONLY))!==plan.marker)failure("確認後に記録が変わりました。もう一度確認してください。");
 const entries=Object.entries(plan.changes).sort(([a],[b])=>a===LOCAL_ONLY?-1:b===LOCAL_ONLY?1:0),done=[];
 try{
  // Local-only marker is saved before any restored learning record, so existing cloud sync never uploads imported records.
  for(const [k,value] of entries){const old=k===LOCAL_ONLY?plan.marker:plan.current.values[k];if(storage.getItem(map(k))!==old)failure("確認後に記録が変わりました。");storage.setItem(map(k),value);done.push([k,old,value]);}
 }catch(error){
  let rollback=true;
  for(const [k,old,value] of done.reverse())try{if(storage.getItem(map(k))!==value){rollback=false;continue}if(old===null)storage.removeItem(map(k));else storage.setItem(map(k),old)}catch{rollback=false}
  failure(rollback?"保存できませんでした。復元前の状態に戻しました。":"一部の保存を戻せませんでした。追加操作をせず先生に相談してください。");
 }
 return true
}
function cancel(report){if(report)plans.delete(report)}
function locallyRestoredIds(storage,map){return new Set(localOnly(storage,map))}
return Object.freeze({backup,preview,restore,cancel,locallyRestoredIds,maxFile:MAX_FILE});
})();
if(typeof module!=="undefined")module.exports=RikaSecureBackup;
