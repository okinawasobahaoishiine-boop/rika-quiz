// Grade-mastery rare companions. Reuse the existing official full-test assessment.
// No score changes, no ticket cost, no random selection, no retroactive identity changes.
const BUDDY_GRADE_RARES=[
 {id:"grade2",grade:"中2",name:"星の魔導士",art:"grade2-wizard.webp",stages:["wizard-baby.webp","wizard-toddler.webp","wizard-child.webp","wizard-teen.webp","grade2-wizard.webp"]},
];
const buddyMasteryInfo=id=>BUDDY_GRADE_RARES.find(r=>r.id===id)||null;
const buddyMasteryBook=s=>Array.isArray(s?.masteryBook)?s.masteryBook.filter(id=>!!buddyMasteryInfo(id)):[];
function buddyMasteryProgress(records,grade,name){
 const own=(Array.isArray(records)?records:[]).filter(r=>r&&String(r.userName||"").trim()===String(name||"").trim()&&String(name||"").trim());
 const slots=["生物","化学","物理","地学"].flatMap(f=>["A","B"].map(l=>{
  const unit=grade+f+l,assessment=unitAssessment(own,unit);
  return {unit,total:(ASSESSMENT_QUESTIONS.get(unit)||[]).length,perfect:!!assessment.record&&assessment.total>0&&assessment.score===assessment.total};
 }));
 return {grade,slots,passed:slots.filter(s=>s.perfect).length,total:slots.length,complete:slots.length===8&&slots.every(s=>s.perfect)};
}
function buddyMasterySync(s,records,name){
 if(!s)return s;
 const book=buddyMasteryBook(s),earned=BUDDY_GRADE_RARES.filter(r=>!book.includes(r.id)&&buddyMasteryProgress(records,r.grade,name).complete).map(r=>r.id);
 return earned.length?{...s,masteryBook:[...book,...earned]}:s;
}
function buddyMasteryChoose(s,id){
 if(!s||s.starter||!buddyMasteryBook(s).includes(id))return s;
 return {...s,starter:"deforme",masteryActive:id};
}
function buddyMasteryAppearance(s,level){
 const rare=buddyMasteryInfo(s?.masteryActive);
 if(!rare||!buddyMasteryBook(s).includes(rare.id))return null;
 const art=rare.stages[level]||(level===4?rare.art:null);
 return art?"preview/growth-lab/cutout/"+art:null;
}
function buddyMasteryClearCycle(s){return {...s,masteryActive:null};}
