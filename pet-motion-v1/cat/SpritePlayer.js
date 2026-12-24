class SpritePlayer{
 constructor(){this.cache=new Map();this.loading=new Map();this.delay=0;this.raf=0;this.paused=false;this.wait=false;this.elapsed=0;this.fps=0;this.serial=0;this.pinned=new Set(['habitat.jpg','ball.webp','bed.png','desk.webp']);this.dead=false}
 get(file){
  if(this.cache.has(file))return Promise.resolve(this.cache.get(file))
  if(this.loading.has(file))return this.loading.get(file)
  const img=new Image();img.src='art/'+file
  let work=img.decode().then(async()=>{
   if(this.delay)await new Promise(ok=>setTimeout(ok,this.delay))
   if(this.dead)return
   this.cache.set(file,img)
   for(const key of this.cache.keys())if(this.cache.size>13&&!this.pinned.has(key)&&key!==this.active?.frame.file&&key!==file)this.cache.delete(key)
   return img
  }).finally(()=>this.loading.delete(file))
  this.loading.set(file,work);return work
 }
 preload(files){return Promise.all([...new Set(files)].map(f=>this.get(f)))}
 commit(next){
  if(!this.cache.has(next.frame.file)){
   this.wait=true
   this.get(next.frame.file).catch(()=>this.failure=next.frame.file)
   return false
  }
  this.wait=false;this.failure=null;this.active=next;this.serial++
  return true
 }
 tick(ms,step,force=false){
  if(this.dead||this.paused&&!force)return false
  this.elapsed+=ms
  const duration=this.active.frame.ms
  if(!force&&this.elapsed+1e-6<duration)return false
  const stalled=this.wait
  if(!step()){this.elapsed=duration;return false}
  this.elapsed=force||stalled?0:Math.min(Math.max(0,this.elapsed-duration),this.active.frame.ms*.9)
  return true
 }
 run(fn){
  if(this.raf||this.dead)return
  let last=0,count=0,start=0
  const animate=t=>{
   if(this.dead)return
   if(!document.hidden){
    count++;if(!start)start=t
    if(t-start>=800){this.fps=Math.round(count*1000/(t-start));count=0;start=t}
    fn(last?Math.min(80,t-last):0)
   }
   last=t;this.raf=requestAnimationFrame(animate)
  }
  this.raf=requestAnimationFrame(animate)
 }
 draw(c,x,y,dir){
  let f=this.active.frame
  c.save();c.translate(x,y);c.scale(dir,1)
  if(f.file==='hoodie.png')c.filter='url(#matte)'
  c.drawImage(this.cache.get(f.file),...f.src,-f.anchor[0],-f.anchor[1],f.w,f.h)
  c.restore()
 }
 stop(){this.dead=true;cancelAnimationFrame(this.raf);this.raf=0;this.cache.clear();this.active=null}
}
