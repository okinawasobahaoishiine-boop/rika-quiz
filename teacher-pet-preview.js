/* Teacher-only visual QA. All choices are ephemeral synthetic fixture data.
 * No student state, browser storage, score sync or ticket/reward mutation. */
const TeacherPetPreview=(()=>{
 const species=[["deforme","オクポン"],["dragon","ドラゴン"],["cat","ねこ"],["dog","いぬ"],["shisa","シーサー"],["robot","ロボ"],...BUDDY_GRADE_RARES.map(r=>["rare:"+r.id,r.name])];
 const costumes=[["basic","いつもの姿"],["hoodie","星のパーカー"],["suit","おめかしスーツ"],["gyaru","黒ギャルコーデ"],["science","理科コーデ"],["shisa","シーサーコーデ"]];
 const levels=[[0,"赤ちゃん"],[1,"幼児期"],[2,"子ども（前半）"],[3,"子ども（後半）"],[4,"思春期（前半）"],[5,"思春期（後半）"],[6,"大人"]];
 const routes=Object.entries(BUDDY_EVO_ROUTES).map(([id,r])=>[id,r.name]);
 const initial=()=>({species:"deforme",count:0,route:"handsome",variant:0,sport:BUDDY_EVO_SPORTS[0][0],costume:"basic"});
 function build(input){
  const p={...initial(),...input};
  if(!species.some(([id])=>id===p.species)||!Number.isInteger(p.count)||p.count<0||p.count>6||!Object.hasOwn(BUDDY_EVO_ROUTES,p.route)||!Number.isInteger(p.variant)||p.variant<0||p.variant>3||!BUDDY_EVO_SPORTS.some(([id])=>id===p.sport)||!costumes.some(([id])=>id===p.costume))throw Error("Invalid preview configuration");
  const rare=p.species.startsWith("rare:")?p.species.slice(5):null;
  let s={starter:rare?"deforme":p.species,earned:Array.from({length:p.count},(_,i)=>"preview:"+i),...buddyEvoFields()};
  if(rare){s.masteryActive=rare;s.masteryBook=[rare];}
  if(p.species==="deforme"){
   s.evoChoices=Object.fromEntries(BUDDY_EVO_GATES.filter(g=>g<=p.count).map(g=>[g,p.route]));
   s.evoYouth=Object.fromEntries(BUDDY_EVO_YOUTH.map((g,row)=>[g,row]).filter(([g])=>g<=p.count).map(([,row])=>[row,row*4+p.variant]));
   if(p.count===6&&p.route==="sportsman")s.evoSport=p.sport;
  }
  s=buddyEvoAdvance(s);
  const cutout=buddyEvoAppearance(s),age=buddyEvoPortraitAge(s),row=costumes.findIndex(([id])=>id===p.costume),name=species.find(([id])=>id===p.species)[1];
  return {cutout,age,row,species:s.starter,stage:buddyEvoLabel(s),count:buddyEvoCount(s),name,route:buddyEvoVisibleStyle(s),sport:s.evoSport};
 }
 function mount(root){
  root.replaceChildren();
  const node=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
  let p=initial();const controls=node("div",null,"petqa-controls"),portrait=node("div",null,"petqa-art"),desc=node("p",null,"petqa-desc"),hint=node("p",null,"petqa-hint");
  desc.setAttribute("aria-live","polite");hint.setAttribute("aria-live","polite");
  const fields={};
  function field(key,label,choices,numeric=false){
   const wrap=node("label",label,"field"),select=node("select");select.setAttribute("aria-label",label);
   for(const [value,name] of choices){const opt=node("option",name);opt.value=String(value);select.append(opt)}
   select.addEventListener("change",()=>{p[key]=numeric?Number(select.value):select.value;if(key==="species"){p.count=0;p.costume="basic"}render()});
   wrap.append(select);controls.append(wrap);fields[key]={wrap,select};
  }
  field("species","キャラクター",species);field("count","成長段階",levels,true);field("route","大人の進化先",routes);field("variant","成長途中の姿",[[0,"姿1"],[1,"姿2"],[2,"姿3"],[3,"姿4"]],true);field("sport","スポーツの種類",BUDDY_EVO_SPORTS);field("costume","衣装",costumes);
  const buttons=node("div",null,"petqa-actions");
  function button(label,action){const e=node("button",label,"btn");e.type="button";e.addEventListener("click",()=>{action();render()});buttons.append(e);return e}
  const prev=button("前の段階",()=>p.count=Math.max(0,p.count-1)),next=button("次の段階",()=>p.count=Math.min(6,p.count+1));button("最初から",()=>p=initial());
  function render(){
   const look=build(p),oku=p.species==="deforme",adult=oku&&p.count===6;
   for(const [key,{select}] of Object.entries(fields))select.value=String(p[key]);
   fields.route.wrap.hidden=!adult;fields.variant.wrap.hidden=!oku||p.count===0||p.count===6;fields.sport.wrap.hidden=!adult||p.route!=="sportsman";fields.costume.wrap.hidden=!!look.cutout;
   prev.disabled=p.count===0;next.disabled=p.count===6;
   portrait.replaceChildren();const art=node("div",null,"petqa-picture");art.setAttribute("role","img");art.setAttribute("aria-label",look.name+" "+look.stage);
   if(look.cutout){const img=node("img");img.alt=look.name+" "+look.stage;img.addEventListener("error",()=>{hint.textContent="画像を読み込めません。再表示してください。"});img.src=look.cutout;art.append(img)}
   else{art.style.backgroundImage="url(pet-assets/"+look.species+".webp?v=20261222-closet1)";art.style.backgroundSize="300% 600%";art.style.backgroundPosition=(look.age*50)+"% "+(look.row*20)+"%";art.style.backgroundRepeat="no-repeat"}
   portrait.append(art);desc.textContent=look.name+" ／ "+look.stage+"（確認用段階 "+p.count+" / 6）";
   hint.textContent=look.cutout?"固有の進化イラストを表示しています。":p.species==="deforme"?"既存の通常画像を表示しています。":"現在のイラストは赤ちゃん・子ども・大人の3種類です。";
  }
  const visual=node("div",null,"petqa-visual");visual.append(portrait,desc,hint);
  const grid=node("div",null,"petqa-grid");grid.append(visual,controls);root.append(grid,buttons);render();
 }
 return Object.freeze({build,mount});
})();
