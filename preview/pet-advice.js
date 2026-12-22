// Learning advice only: never changes assessment scores or official radar.
const BUDDY_UNIT=/^(中[123])(生物|化学|物理|地学)([AB])$/;
const buddyUnitLabel=u=>{const m=BUDDY_UNIT.exec(u||"");return m?[m[1],m[2],m[3]+"問題"].join("・"):String(u||"");};
const buddyScoreValid=(s,min=1)=>s&&Number.isInteger(s.total)&&s.total>=min&&Number.isInteger(s.score)&&s.score>=0&&s.score<=s.total;
// Finer labels for the reviewed middle-2 electricity bank; no changes to question IDs.
const BUDDY_ELECTRIC_TOPICS={
 A:[[1,6,"回路と電流・電圧"],[7,9,"オームの法則と抵抗"],[10,13,"電力と電力量"],[14,18,"静電気と電子"],[19,21,"放射線"],[22,25,"磁界"],[26,27,"電磁誘導"],[28,30,"直流と交流"]],
 B:[[1,3,"電流と計測"],[4,5,"直列・並列回路"],[6,8,"オームの法則と抵抗"],[9,10,"直列・並列回路"],[11,11,"オームの法則と抵抗"],[12,15,"電力と電力量"],[16,20,"静電気と電子"],[21,24,"磁界"],[25,27,"電磁誘導"],[28,28,"直流と交流"]]
};
function buddyTopicOf(q){
 if(q?.grade==="中2"&&q.field==="物理"&&q.unit==="電流とその利用"+q.level){
  const t=BUDDY_ELECTRIC_TOPICS[q.level]?.find(([a,b])=>q.no>=a&&q.no<=b);
  if(t)return t[2];
 }
 return String(q?.unit||"").trim();
}
function buddyReviewPlan(entry,pool){
 const m=BUDDY_UNIT.exec(entry?.unit||"");
 if(!m)return {kind:"none",questions:[]};
 const all=pool.filter(q=>q.grade===m[1]&&q.field===m[2]&&q.level===m[3]);
 const exact=entry.topic?all.filter(q=>buddyTopicOf(q)===entry.topic):[];
 return exact.length&&exact.length<all.length?{kind:"topic",questions:exact,topic:entry.topic}:{kind:all.length?"unit":"none",questions:all};
}
function buddyComparable(a,b){
 if(!a||!b||a.quizMode!==b.quizMode||typeof a.assessmentVersion!=="string"||!a.assessmentVersion||a.assessmentVersion!==b.assessmentVersion)return false;
 const x=a.questionKeys,y=b.questionKeys;
 if(!Array.isArray(x)||!Array.isArray(y)||!x.length||x.length!==a.total||y.length!==b.total||x.length!==y.length||x.some(v=>typeof v!=="string"||!v)||y.some(v=>typeof v!=="string"||!v))return false;
 const set=new Set(x);
 return set.size===x.length&&new Set(y).size===y.length&&y.every(v=>set.has(v));
}
function buddyNextStep(entry,teacher){
 const t=entry?.topic||"",u=entry?.unit||"";
 let step;
 if(/回路|電流|電圧|オーム|抵抗/.test(t))step=teacher?"回路を描け。電流・電圧・抵抗のうち、分かる値と求める値を分けろ。":"回路を描いて、分かる値と求める値を分けてみよう。";
 else if(/電力|電力量/.test(t))step=teacher?"V・A・W・Jの単位を確認し、使う式を先に書け。":"単位を確かめてから、使う式を書いてみよう。";
 else if(/磁界|電磁誘導/.test(t))step=teacher?"磁石やコイルを図に描き、向きを矢印で整理せよ。":"磁石とコイルを描いて、向きを矢印で整理しよう。";
 else if(/化学反応式|酸化|還元/.test(t))step=teacher?"原子の種類と数を左右で整理せよ。":"反応の前後で原子の種類と数を比べよう。";
 else if(/遺伝/.test(t))step=teacher?"親の遺伝子と生殖細胞を表に整理せよ。":"親の遺伝子と生殖細胞を表にしてみよう。";
 else if(/天体|季節|太陽|金星|月/.test(t))step=teacher?"太陽・地球・観察する天体の位置を図に描け。":"太陽・地球・観察する天体の位置を図にしよう。";
 else if(/物理/.test(u))step=teacher?"図を描け。条件と求めたいものを整理せよ。":"図を描いて、条件と求めたいものを整理しよう。";
 else step=teacher?"答えを隠せ。自力で答えを出し、その理由を一言で説明せよ。":"答えを隠して思い出し、理由を一言で説明してみよう。";
 return step;
}
function buddyTopicScores(hist){
 const map=new Map();
 for(const h of Array.isArray(hist)?hist:[]){
  const unit=h.grade+h.field+h.level,topic=buddyTopicOf(h);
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
   else if(!previous.has(s.unit)&&buddyComparable(r,units.get(s.unit).r)&&s.total===units.get(s.unit).total)previous.set(s.unit,{...s,r});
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
if(typeof module!=="undefined")module.exports={buddyLearningAdvice,buddyTopicScores,buddyResultAdvice,buddyUnitLabel,buddyReviewPlan,buddyComparable,buddyTopicOf,buddyNextStep};
