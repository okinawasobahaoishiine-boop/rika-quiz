class MotionController{
 constructor(player,room,wardrobe){
  this.p=player;this.room=room;this.w=wardrobe;this.queue=[];this.pending=null;this.hist=[];this.goal='idle'
 }
 clip(name,dir,goal,extra={}){
  const outfit=this.w.selected
  const clip=registry.lookup(identity(outfit,dir))?.[name]
  if(!clip)throw Error('未登録 '+outfit+'/'+name)
  return {...clip,...extra,dir,outfit,goal}
 }
 frame(clip,idx){return {...clip,idx,frame:clip.frames[idx]}}
 async init(){
  const first=this.clip('FrontIdle',1,'idle')
  await this.p.preload([...this.p.pinned,first.frames[0].file])
  if(this.p.dead)return
  this.p.commit(this.frame(first,0));this.prefetch()
 }
 prefetch(){
  const a=this.p.active,next=a.frames[a.idx+12]||this.queue[0]?.frames[0]||a.frames[0]
  this.p.preload([next.file,this.queue[0]?.frames[0].file||next.file]).catch(()=>{})
 }
 request(goal){
  if(!['walk','bed','desk','ball','idle','change','jump','look','meow','stretch','roam','groom'].includes(goal)||this.p.dead||(goal==='groom'&&this.w.selected!=='basic'))return
  this.pending=goal
  const a=this.p.active
  if(!a)return
  // Finish the current stride to a docking point. Then use the authored return keys.
  if(a.name!=='FrontIdle'){
   if(a.name==='Leap'){this.queue=this.queue.slice(0,1);this.queue.push(this.clip('idleSit',a.dir,a.goal),this.clip('sideFront',a.dir,a.goal));return}
   const end=a.landed!==undefined||a.end==='stand'&&a.name!=='walkIdle'?-1:this.queue.findIndex(v=>v.landed!==undefined)
   if(end>=0)this.queue=this.queue.slice(0,end+1)
   else this.queue=[]
   let tail=this.queue.at(-1)||a
   if(tail.end==='sleep')this.queue.push(this.clip('sleepSit',tail.dir,a.goal))
   if(tail.end==='stand')this.queue.push(this.clip('idleSit',tail.dir,a.goal))
   if(tail.end!=='front')this.queue.push(this.clip('sideFront',tail.dir,a.goal))
  }
  this.prefetch()
 }
 build(goal){
  let r=this.room,dir=r.dir,slot=r.slot,out=[]
  const add=(name,extra)=>out.push(this.clip(name,dir,goal,extra))
  const orient=face=>{if(face!==dir){add('frontFlip');dir=face}}
  if(goal==='groom'){add('frontSide');add('Groom');add('sideFront');add('FrontIdle');return out}
  if(['jump','look','meow','stretch','roam'].includes(goal)){
   const toward=slot===0?(goal==='jump'?-1:dir):-Math.sign(slot)
   orient(toward);add('frontSide');add('sitIdle')
   const travel=(to)=>{
    add('idleWalk')
    for(let i=0;i<(this.w.selected==='basic'?3:2);i++)add('Walk')
    add('walkIdle');add('Glance',{landed:to})
   }
   if(goal==='roam'){
    travel(slot+toward)
    if(slot!==0){add('idleWalk');for(let i=0;i<(this.w.selected==='basic'?3:2);i++)add('Walk');add('walkIdle');add('Idle',{landed:toward})}
    else if(Math.random()<.45)add('Stretch')
   }else if(goal==='jump'){
    add('Leap');add('Glance',{landed:slot+toward})
   }else add(({meow:'Meow',look:'Look',stretch:'Stretch'})[goal])
   add('idleSit');add('sideFront');add('FrontIdle');return out
  }
  let path=r.route(slot,goal)
  if(path.length){
   orient(Math.sign(path[0]-slot));add('frontSide');add('sitIdle')
   for(let stop of path){
    add('idleWalk')
    for(let i=0;i<(this.w.selected==='basic'?3:2);i++)add('Walk')
    add('walkIdle');add('Idle',{landed:stop})
   }
   if(goal==='ball'&&dir!==1){add('idleSit');add('sideFront');orient(1);add('frontSide');add('sitIdle')}
  }else if(r.items[goal]){
   orient(r.items[goal].dir);add('frontSide');if(goal==='ball')add('sitIdle')
  }
  if(goal==='ball')add('Swipe')
  if(path.length||goal==='ball')add('idleSit')
  if(goal==='bed'){add('sitSleep');add('Sleep');add('sleepSit')}
  if(goal==='desk')add('Sit')
  if(out.length)add('sideFront')
  add('FrontIdle')
  return out
 }
 step(){
  const a=this.p.active
  const interrupt=a.name==='FrontIdle'&&this.pending
  if(interrupt){this.queue=this.build(this.pending);this.pending=null}
  const change=interrupt||a.name==='FrontIdle'&&this.queue.length>0||a.idx===a.frames.length-1
  if(change&&!this.queue.length)this.queue=[this.clip('FrontIdle',this.room.dir,'idle')]
  const clip=change?this.queue[0]:a
  if(change&&a.end!==clip.start)throw Error('姿勢がつながりません '+a.name+' / '+clip.name)
  const b=this.frame(clip,change?0:a.idx+1)
  if(!this.p.commit(b))return false
  if(change)this.queue.shift()
  this.room.advance(a.frame,change?b:{dir:b.dir})
  this.hist.push(a);if(this.hist.length>120)this.hist.shift()
  this.prefetch();return true
 }
 tick(ms,force=false){
  if(this.p.active.name==='FrontIdle'&&this.pending&&!this.p.paused)this.p.elapsed=this.p.active.frame.ms
  return this.p.tick(ms,()=>this.step(),force)
 }
}
