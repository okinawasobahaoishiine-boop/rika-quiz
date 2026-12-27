(function(g){
"use strict";
const expected={"中1生物A":30,"中1生物B":30,"中1化学A":30,"中1化学B":30,"中1物理A":30,"中1物理B":30,"中1地学A":30,"中1地学B":30,"中2生物A":30,"中2生物B":30,"中2化学A":30,"中2化学B":28,"中2物理A":30,"中2物理B":28,"中2地学A":29,"中2地学B":29,"中3化学A":28,"中3化学B":29,"中3生物A":26,"中3生物B":26,"中3物理A":23,"中3物理B":20,"中3地学A":29,"中3地学B":28};
const gradeList=["中1","中2","中3"],fieldList=["生物","化学","物理","地学"];
const unitList=gradeList.flatMap(g=>fieldList.flatMap(f=>["A","B"].map(l=>g+f+l)));
const valid=(s,t)=>Number.isInteger(s)&&Number.isInteger(t)&&t>0&&s>=0&&s<=t;
const jstDay=d=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo"}).format(new Date(d));
const time=r=>{let n=Number(String(r.client_record_id||"").split("-").at(-1));return Number.isFinite(n)&&n>1e12?n:Date.parse(r.completed_at)||0};
function rowsFor(records,id){return records.filter(r=>r.student_id===id)}
function evaluate(profile,records,unit,{complete=true}={}){
 const own=rowsFor(records,profile.id),slots=[],practice=[],unknown=[];
 for(const r of own){if(!["one_answer","practice","descriptive","daily"].includes(r.activity_type))continue;
    if(r.activity_type!=="one_answer")continue;
    if(!Array.isArray(r.unit_scores)||r.unit_scores.some(x=>!x||typeof x.unit!=="string"||!valid(x.score,x.total))){if(r.unit===unit||r.grade===unit.slice(0,2)&&r.field===unit.slice(2,-1)||!r.grade||!r.field)unknown.push(r);continue;}
    const u=r.unit_scores.filter(x=>x.unit===unit);if(u.length!==1){if(u.length>1)unknown.push(r);continue;}
    const s={row:r,score:u[0].score,total:u[0].total};if(r.quiz_mode==="test"&&!r.is_retry)slots.push(s);else practice.push(s);
 }
 const sorted=slots.sort((a,b)=>time(b.row)-time(a.row)||String(b.row.id).localeCompare(String(a.row.id)));
 const recent=sorted.slice(0,5),n=recent.reduce((a,x)=>a+x.total,0),correct=recent.reduce((a,x)=>a+x.score,0),rate=n?100*correct/n:null;
 const full=sorted.find(x=>x.total===expected[unit]),latestFull=full?100*full.score/full.total:null;
 const practiced=practice.reduce((a,x)=>a+x.total,0),allQuestions=sorted.reduce((a,x)=>a+x.total,0)+practiced;
 const status=unknown.length?"unknown":!complete?"partial":!n&&!practiced?"unseen":!full||n<10?"small":latestFull<70?"weak":"assessed";
 return {unit,status,rate,n,attempts:recent.length,latestFull,fullTotal:full?.total||0,allQuestions,practiced,unknownCount:unknown.length};
}
function frequency(profile,records,now=new Date()){
 const own=rowsFor(records,profile.id),days=new Set(own.filter(r=>["one_answer","practice","descriptive","daily"].includes(r.activity_type)&&Date.parse(r.completed_at)).map(r=>jstDay(r.completed_at)));
 const today=jstDay(now),end=new Date(today+"T00:00:00+09:00").getTime(),within=n=>[...days].filter(d=>{let t=Date.parse(d+"T00:00:00+09:00");return t<=end&&t>=end-(n-1)*864e5}).length;
 return {week:within(7),month:within(30),last:[...days].sort().at(-1)||null};
}
function aggregate(profiles,records,unit,opts){
 // Only enrollees of the unit's grade are denominator, so future units and other grades are never penalized.
 const group=profiles.filter(p=>p.school_grade===unit.slice(0,2)),stats=group.map(p=>evaluate(p,records,unit,opts));
 const count=k=>stats.filter(s=>s.status===k).length, assessed=count("weak")+count("assessed");
 const n=stats.reduce((a,s)=>a+s.n,0),correct=stats.reduce((a,s)=>a+(s.rate===null?0:s.rate*s.n/100),0);
 return {unit,students:group.length,assessed,weak:count("weak"),unseen:count("unseen"),small:count("small"),unknown:count("unknown")+count("partial"),weakRate:assessed?100*count("weak")/assessed:null,rate:n?100*correct/n:null,n,allQuestions:stats.reduce((a,s)=>a+s.allQuestions,0)};
}
function recommend(stats){const known=stats.filter(s=>s.status==="weak").sort((a,b)=>a.latestFull-b.latestFull||b.n-a.n);if(known.length)return {unit:known[0].unit,reason:"直近の全問相当テスト "+Math.round(known[0].latestFull)+"%（"+known[0].fullTotal+"問）→復習・再テスト"};const unseen=stats.find(s=>s.status==="unseen");if(unseen)return{unit:unseen.unit,reason:"取得範囲内の学習履歴なし→授業進度を確認して着手"};const small=stats.find(s=>s.status==="small");if(small)return{unit:small.unit,reason:"全問相当テスト不足→まず1回確認"};return {unit:"—",reason:"要確認データまたは全問相当の評価済み。新規学習・定期復習を検討"};}
function alerts(profile,records,{complete=true,now=new Date()}={}){
 const own=rowsFor(records,profile.id),f=frequency(profile,records,now);
 const today=jstDay(now),end=Date.parse(today+"T00:00:00+09:00");
 const offset=r=>Math.round((end-Date.parse(jstDay(r.completed_at)+"T00:00:00+09:00"))/864e5);
 const recent=own.filter(r=>["one_answer","practice","descriptive","daily"].includes(r.activity_type)&&valid(r.correct_count,r.total_count)&&Number.isFinite(Date.parse(r.completed_at))&&offset(r)>=0&&offset(r)<7);
 const questions=recent.reduce((a,r)=>a+r.total_count,0),out=[];
 if(complete&&(f.week<2||questions<20))out.push({kind:"学習記録少",reason:"直近7日："+f.week+"日・"+questions+"問（アプリ取得記録のみ）"});
 if(f.week>=4||questions>=80)out.push({kind:"学習継続",reason:"直近7日："+f.week+"日・"+questions+"問"});
 for(const u of unitList.filter(x=>x.startsWith(profile.school_grade))){
  const periods=[[],[]];
  for(const r of own){if(r.activity_type!=="one_answer"||r.quiz_mode!=="test"||r.is_retry||!Number.isFinite(Date.parse(r.completed_at))||!Array.isArray(r.unit_scores))continue;const d=offset(r);if(d<0||d>=14)continue;
   const rows=r.unit_scores.filter(x=>x?.unit===u&&valid(x.score,x.total)&&x.total===expected[u]);if(rows.length===1)periods[d<7?0:1].push({score:rows[0].score,total:rows[0].total,row:r});
  }
  const rates=periods.map(items=>{const one=items.sort((a,b)=>time(b.row)-time(a.row))[0];return one&&one.total>=20?100*one.score/one.total:null});
  if(complete&&rates.every(x=>x!==null)){const delta=rates[0]-rates[1],reason=u+" 同一学年・A/Bの各期間最新全問相当："+Math.round(rates[1])+"% → "+Math.round(rates[0])+"%（各"+expected[u]+"問）";
   if(delta>=15)out.push({kind:"正答率急伸",reason});
   if((f.week>=4||questions>=80)&&delta<=0&&rates[0]<100)out.push({kind:"学習量あり・伸び悩み",reason});
  }
 }
 return {out,questions,frequency:f,complete};
}
function rankings(profiles,records,grade,unit,{complete=true,now=new Date()}={}){
 if(!complete||!unitList.includes(unit)||!unit.startsWith(grade))return [];
 const group=profiles.filter(p=>p.school_grade===grade),end=Date.parse(jstDay(now)+"T00:00:00+09:00"),metric=[];
 for(const p of group){
  const own=rowsFor(records,p.id),offset=r=>Math.round((end-Date.parse(jstDay(r.completed_at)+"T00:00:00+09:00"))/864e5);
  const recent=own.filter(r=>["one_answer","practice","descriptive","daily"].includes(r.activity_type)&&valid(r.correct_count,r.total_count)&&Number.isFinite(Date.parse(r.completed_at))&&offset(r)>=0&&offset(r)<7);
  const periods=[[],[]];
  for(const r of own){if(r.activity_type!=="one_answer"||r.quiz_mode!=="test"||r.is_retry||!Array.isArray(r.unit_scores)||!Number.isFinite(Date.parse(r.completed_at)))continue;const d=offset(r);if(d<0||d>=14)continue;
   const m=r.unit_scores.filter(x=>x?.unit===unit&&valid(x.score,x.total)&&x.total===expected[unit]&&x.total>=20);if(m.length===1)periods[d<7?0:1].push({score:m[0].score,total:m[0].total,row:r});
  }
  const rate=periods.map(a=>{const v=a.sort((a,b)=>time(b.row)-time(a.row))[0];return v?100*v.score/v.total:null});
  const speed=recent.filter(r=>r.activity_type==="one_answer"&&r.quiz_mode==="test"&&!r.is_retry&&r.total_count===expected[unit]&&r.correct_count===r.total_count&&Array.isArray(r.unit_scores)&&r.unit_scores.length===1&&r.unit_scores[0]?.unit===unit&&r.unit_scores[0]?.total===expected[unit]&&r.unit_scores[0]?.score===expected[unit]&&Number.isFinite(r.elapsed_seconds)&&r.elapsed_seconds>0).map(r=>r.elapsed_seconds);
  const mastery=unitList.filter(u=>u.startsWith(grade)&&evaluate(p,own,u,{complete}).latestFull===100).length;
  metric.push({id:p.id,name:p.display_name,accuracy:rate[0],questions:recent.reduce((a,r)=>a+r.total_count,0),growth:rate.every(x=>x!==null)?rate[0]-rate[1]:null,speed:speed.length?Math.min(...speed):null,days:frequency(p,own,now).week,mastery});
 }
 const output={};
 for(const k of ["accuracy","questions","growth","days","mastery","speed"]){
  const sorted=metric.filter(x=>x[k]!==null).sort((a,b)=>(k==="speed"?a[k]-b[k]:b[k]-a[k])||String(a.id).localeCompare(String(b.id)));
  let previous=null,rank=0;output[k]=sorted.map((x,i)=>{const v=x[k];if(previous===null||Math.abs(v-previous)>1e-9)rank=i+1;previous=v;return {id:x.id,name:x.name,rank,value:v,eligible:sorted.length,cohort:group.length}})
 }return output
}
const api={expected,unitList,evaluate,aggregate,frequency,recommend,alerts,rankings};if(typeof module!=="undefined")module.exports=api;else g.TeacherAnalytics=api;
})(globalThis);
