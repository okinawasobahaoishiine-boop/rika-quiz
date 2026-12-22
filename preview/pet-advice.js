// Learning advice only: never changes assessment scores or official radar.
const BUDDY_UNIT=/^(中[123])(生物|化学|物理|地学)([AB])$/;
const buddyUnitLabel=u=>{const m=BUDDY_UNIT.exec(u||"");return m?[m[1],m[2],m[3]+"問題"].join("・"):String(u||"");};
const buddyScoreValid=(s,min=1)=>s&&Number.isInteger(s.total)&&s.total>=min&&Number.isInteger(s.score)&&s.score>=0&&s.score<=s.total;
function buddyTopicScores(hist){
 const map=new Map();
 for(const h of Array.isArray(hist)?hist:[]){
  const unit=h.grade+h.field+h.level,topic=String(h.unit||"").trim();
  if(!BUDDY_UNIT.test(unit)||!topic||typeof h.correct!=="boolean")continue;
  const key=JSON.stringify([unit,topic]),v=map.get(key)||{unit,topic,score:0,total:0};
  v.total++;if(h.correct)v.score++;map.set(key,v);
 }
 return [...map.values()];
}
const buddyIsAdviceRecord=(r,name)=>!!r&&r.userName===name&&r.completed===true&&!r.isRetry&&["一問一答","one_answer"].includes(r.activityType)&&["テストモード","練習モード","test","practice"].includes(r.quizMode)&&Number.isFinite(Number(r.id));
function buddyLearningAdvice(records,name,grade){
 name=String(name||"").trim();const rows=(Array.isArray(records)&&name?records:[]).filter(r=>buddyIsAdviceRecord(r,name)).sort((a,b)=>Number(b.id)-Number(a.id));
 const units=new Map(), previous=new Map();
 for(const r of rows){
  for(const s of Array.isArray(r.unitScores)?r.unitScores:[]){
   if(!BUDDY_UNIT.test(s?.unit||"")||!buddyScoreValid(s,5))continue;
   if(!units.has(s.unit))units.set(s.unit,{...s,r});
   else if(!previous.has(s.unit)&&r.quizMode===units.get(s.unit).r.quizMode&&s.total===units.get(s.unit).total)previous.set(s.unit,{...s,r});
  }
 }
 const asEntry=(v,topic)=>({...v,topic,percent:v.score/v.total*100,grade:v.unit.slice(0,2)});
 const candidates=[];
 for(const u of units.values()){
  const valid=(Array.isArray(u.r.topicScores)?u.r.topicScores:[]).filter(v=>v?.unit===u.unit&&typeof v.topic==="string"&&v.topic.trim()&&buddyScoreValid(v,3)&&v.total<=u.total);
  if(valid.length&&valid.reduce((n,v)=>n+v.total,0)<=u.total)for(const v of valid)candidates.push(asEntry(v,v.topic));
  else candidates.push(asEntry(u,null));
  // A mixed result in small topics can still guide a full A/B review.
  if(valid.length&&Math.min(...valid.map(v=>v.score/v.total))>=.7&&u.score/u.total<.7)candidates.push(asEntry(u,null));
 }
 const tie=(a,b)=>(Number(b.grade===grade)-Number(a.grade===grade))||b.total-a.total||a.unit.localeCompare(b.unit);
 const weak=candidates.filter(v=>v.percent<70).sort((a,b)=>a.percent-b.percent||tie(a,b))[0]||null;
 const strong=candidates.filter(v=>v.percent>=80).sort((a,b)=>b.percent-a.percent||tie(a,b))[0]||null;
 const review=weak||candidates.filter(v=>v.percent<80).sort((a,b)=>a.percent-b.percent||tie(a,b))[0]||null;
 let gain=null;
 for(const v of units.values()){
  const prior=previous.get(v.unit);
  if(prior&&v.score>prior.score){
   const points=Math.round((v.score-prior.score)/v.total*100);
   if(!gain||points>gain.points)gain={unit:v.unit,score:v.score,total:v.total,prior:prior.score,points};
  }
 }
 return {checked:units.size,weak,strong,review,gain};
}
function buddyResultAdvice(hist){
 const rows=buddyTopicScores(hist),rank=rows.filter(s=>s.total>=3);
 const weak=rank.filter(s=>s.score<s.total).sort((a,b)=>a.score/a.total-b.score/b.total||b.total-a.total)[0]||null;
 const strong=rank.filter(s=>s.score/s.total>=.8).sort((a,b)=>b.score/b.total-a.score/a.total||b.total-a.total)[0]||null;
 return {weak,strong,total:hist.length,correct:hist.filter(h=>h.correct).length};
}
if(typeof module!=="undefined")module.exports={buddyLearningAdvice,buddyTopicScores,buddyResultAdvice,buddyUnitLabel};
