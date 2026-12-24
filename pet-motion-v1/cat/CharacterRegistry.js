"use strict"
class CharacterRegistry{
 constructor(){this.list=new Map()}
 key({id,stage,outfit,direction}){return [id,stage,outfit,direction].join('/')}
 register(identity,animations){
  let key=this.key(identity)
  if(this.list.has(key))throw Error('duplicate identity')
  for(let [name,c] of Object.entries(animations)){
   if(!c.frames.length||!c.start||!c.end)throw Error(name)
   c.name=name
   c.frames.forEach((f,i)=>{if(!f.file||!(f.ms>0)||!f.anchor||!f.src||!Number.isFinite(f.dx)||!f.contact)throw Error(name+i)})
  }
  this.list.set(key,animations)
 }
 lookup(identity){return this.list.get(this.key(identity))}
}
const registry=new CharacterRegistry(),identity=(outfit,direction)=>({id:'cat',stage:'adult',outfit,direction})
const links={
 FrontIdle:['front','front'],frontFlip:['front','front'],FrontPraise:['front','front'],
 frontSide:['front','side'],sideFront:['side','front'],sitIdle:['side','stand'],idleSit:['stand','side'],
 idleWalk:['stand','stride'],Walk:['stride','stride'],walkIdle:['stride','stand'],Idle:['stand','stand'],
 Swipe:['stand','stand'],Sit:['side','side'],sitSleep:['side','sleep'],Sleep:['sleep','sleep'],sleepSit:['sleep','side']
}
const footNames=['奥の後足','奥の前足','手前の後足','手前の前足']
function originalSet(){
 const book={}
 for(const [k,m] of Object.entries(Original.clips)){
  let [start,end]=links[k],track=Original.paws[k]
  const frames=Array.from({length:m.frames},(_,i)=>{
   const tile=i%m.per
   let f={file:m.files[Math.floor(i/m.per)],src:[tile%m.cols*m.w,Math.floor(tile/m.cols)*m.h,m.w,m.h],ms:1000*m.duration/m.frames,anchor:[m.anchor[0]*350/m.w,m.anchor[1]*255/m.h],w:350,h:255,dx:0,contact:'静止'}
   if(track){
    const j=k==='Walk'?(i<15?2:i<36?3:i<52?0:1):k==='idleWalk'?0:2
    const next=track[i+1]||(k==='Walk'?track[0]:track[i])
    f.contact=footNames[j];f.feet=track[i];f.support=j;f.dx=track[i][j][0]-next[j][0]
   }
   return f
  })
  book[k]={start,end,frames}
 }
 return book
}
function distance(clip){return clip.frames.reduce((t,f)=>t+f.dx,0)}
const basic=originalSet(),spacing=distance(basic.idleWalk)+3*distance(basic.Walk)+distance(basic.walkIdle)
function starSet(){
 const book={},scale=spacing/248,base=[247,247,246,246,234,234,234,234,232,231,231,233,235,235,227,219]
 const steps=[4,9,5,6,10,11],points=[[161,141],[141,115],[255,230],[181,162],[162,146],[222,204]],leg=[0,0,1,2,2,3]
 function add(k,keys,ms){
  const [start,end]=links[k]
  book[k]={start,end,frames:keys.map((cell,i)=>{
   const f={file:'hoodie.png',src:[cell%4*384,Math.floor(cell/4)*256,384,256],ms:Array.isArray(ms)?ms[i]:ms,anchor:[192*scale,base[cell]*scale],w:384*scale,h:256*scale,contact:'静止',dx:0,cell}
   if(k==='Walk'){
    let prev=(i+steps.length-1)%steps.length
    f.support=leg[i];f.contact=footNames[f.support];f.feet={}
    f.feet[leg[prev]]=[points[prev][1]*scale,base[cell]*scale];f.feet[leg[i]]=[points[i][0]*scale,base[cell]*scale]
    f.dx=(points[i][0]-points[i][1])*scale
   }return f
  })}
 }
 add('FrontIdle',[0],900);add('frontFlip',[0],135);add('frontSide',[0,1,2],[90,160,110]);add('sideFront',[2,1,0],[100,160,110])
 add('sitIdle',[2,3],[150,160]);add('idleSit',[3,2],[160,180]);add('Idle',[3],230)
 add('idleWalk',[3],120);add('Walk',steps,points.map(([x,y])=>(x-y)*scale*1000/52.62));add('walkIdle',[3],170)
 add('Sit',[2,12,2,12,2],[220,1450,400,1200,210]);add('Swipe',[3,2,13,2,3],[120,150,350,220,170])
 add('sitSleep',[2,12,14,15],[140,230,340,150]);add('Sleep',[15],3100);add('sleepSit',[15,14,12,2],[160,470,250,150])
 return book
}
for(let direction of [-1,1]){registry.register(identity('basic',direction),basic);registry.register(identity('hoodie',direction),starSet())}
