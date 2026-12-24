// Whole drawings only. Distances and air time belong to the room, not the artwork.
for(const outfit of ['basic','hoodie'])for(const dir of [-1,1]){
 const clips=registry.lookup(identity(outfit,dir))
 const star=outfit==='hoodie',z=star?.644:.681
 const baseline=star?[313,313,313,313,308,313,290,230,288,318,317,322]:[311,311,311,311,308,312,287,229,285,317,315,321]
 function key(i,ms,extra={}){
  return {cell:i,file:outfit+'-play.png',src:[i%4*362,Math.floor(i/4)*362,362,362],ms,anchor:[(star?183:203)*z,baseline[i]*z],w:362*z,h:362*z,dx:0,contact:'静止',...extra}
 }
 function add(name,frames){clips[name]={name,start:'stand',end:'stand',frames}}
 add('Glance',[key(0,75),key(1,108),key(2,356),key(1,98),key(0,82)])
 add('Look',[key(0,90),key(1,145),key(2,820),key(1,180),key(0,130)])
 add('Meow',[key(0,100),key(1,122),key(2,224,{call:true}),key(3,678),key(2,397),key(1,135),key(0,90)])
 add('Stretch',[key(0,120),key(4,180),key(10,153),key(11,1070),key(10,234),key(4,161),key(0,170)])
 const jump=[key(0,115),key(4,215,{contact:'後ろ足'}),key(5,94,{contact:'後ろ足'})]
 // Thirty-six positions on a ballistic arc. The selected drawings change with the flight phase.
 for(let n=0;n<36;n++){
  const u=n/36,cell=u<.23?6:u<.61?7:u<.84?8:9
  jump.push(key(cell,1000/60,{lift:4*98*u*(1-u),dx:spacing/36,contact:'空中',air:n}))
 }
 jump.push(key(9,68,{contact:'前足'}),key(10,145),key(4,119),key(0,174))
 add('Leap',jump)
}
// White-cat grooming candidate. Existing poses remain untouched; basic outfit only.
for(const dir of [-1,1]){
 const clips=registry.lookup(identity('basic',dir));
 const start={...clips.Sit.frames[0],ms:110,dx:0,contact:'後足と奥の前足'};
 const times=[100,100,110,150,120,170,110,180,130,110,120,100];
 const frames=times.map((ms,i)=>({file:'groom-basic.png',src:[i%4*265,Math.floor(i/4)*193,265,193],ms,anchor:[145.75*350/265,170.2941176470588*255/193],w:350,h:255,dx:0,contact:'後足と奥の前足',cell:i}));
 clips.Groom={name:'Groom',start:'side',end:'side',frames:[start,...frames,{...start}]};
}
class Curiosity{
 constructor(){this.enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;this.rest=3000;this.last='';this.waitVoice=0;this.choices=[]}
 defer(){this.rest=4600+Math.random()*5600}
 tick(dt,s){
  if(!s||s.p.paused||s.p.wait||!this.enabled||clothes.preview||document.hidden)return
  this.waitVoice-=dt
  if(s.p.active.name!=='FrontIdle'||s.m.pending||s.m.queue.length)return
  this.rest-=dt;if(this.rest>0)return
  const bag=this.choices
  if(!bag.length)bag.push('roam','roam','jump','stretch','meow','ball','bed','desk','look',...(clothes.selected==='basic'?['groom']:[]))
  let candidates=bag.filter(k=>k!==this.last&&(k!=='meow'||this.waitVoice<=0)&&(k!=='groom'||clothes.selected==='basic'))
  let k=this.last===''?'roam':candidates[Math.floor(Math.random()*candidates.length)]||'roam'
  if(bag.includes(k))bag.splice(bag.indexOf(k),1);else bag.length=0
  this.last=k;this.defer();s.m.request(k)
 }
}
