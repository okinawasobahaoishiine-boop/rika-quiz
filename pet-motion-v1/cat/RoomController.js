class RoomController{
 constructor(){
  this.x=410;this.y=392;this.dir=1;this.slot=0;this.layer='floor'
  this.items={
   bed:{file:'bed.png',slot:-1,dir:-1,z:2,x:410-spacing-154,y:302,w:296,h:126,contact:[410-spacing,392],lip:.72},
   desk:{file:'desk.webp',slot:1,dir:1,z:3,x:410+spacing+55,y:270,w:174,h:124,contact:[410+spacing,392],solid:true},
   ball:{file:'ball.webp',slot:0,dir:1,z:4,x:481,y:345,w:54,h:57,contact:[410,392]}
  }
 }
 hit(x,y){return Object.keys(this.items).reverse().find(k=>{const r=this.items[k];return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h})}
 route(slot,goal){
  const dest=goal==='walk'?(slot>=0?-1:1):this.items[goal]?.slot??slot
  let route=[]
  while(slot!==dest){slot+=Math.sign(dest-slot);const x=410+spacing*slot
   if(!this.valid(x))throw Error('進路を確認してください')
   route.push(slot)}
  return route
 }
 valid(x){return x>130&&x<690&&!Object.values(this.items).some(r=>r.solid&&x+44>r.x&&x-44<r.x+r.w)}
 advance(frame,next){
  const x=this.x+frame.dx*this.dir
  if(!this.valid(x))throw Error('collision')
  this.x=x;this.dir=next.dir
  if(next.landed!==undefined){if(Math.abs(410+spacing*next.landed-x)>.001)throw Error('stride drift');this.slot=next.landed}
 }
 draw(c,player){
  const {name,idx,frames,goal}=player.active,foot=this.y,tex=f=>player.cache.get(f)
  c.drawImage(tex('habitat.jpg'),0,0,820,480)
  const {bed,desk,ball}=this.items
  const furniture=r=>c.drawImage(tex(r.file),r.x,r.y,r.w,r.h)
  const air=player.active.frame.lift||0
  furniture(bed);if(goal!=='desk')furniture(desk)
  c.fillStyle='#572d1a20';c.beginPath();c.ellipse(this.x,foot-1,72-air*.29,8-air*.024,0,0,Math.PI*2);c.fill()
  player.draw(c,this.x,foot-air,this.dir)
  if(air<4&&this.slot===-1&&Math.abs(this.x-bed.contact[0])<86){
   c.save();c.beginPath();c.rect(bed.x,bed.y+bed.h*bed.lip,bed.w,bed.h);c.clip();furniture(bed);c.restore()
  }
  if(goal==='desk')furniture(desk)
  const star=player.active.outfit==='hoodie'
  const u=name==='Swipe'?idx/(frames.length-1):0
  // Bring the ball into contact before the hit, then roll out across the ground.
  const bx=ball.x+27,by=ball.y+28,hitX=star?523:475,hitY=star?330:371
  const hit=Math.min(1,u*2),flight=Math.max(0,u*2-1),bounce=Math.sin(Math.PI*flight)
  const x=bx+(hitX-bx)*hit*(1-flight)+bounce*68
  const y=by+(hitY-by)*hit*(1-flight)-bounce*19
  c.save();c.translate(x,y);c.rotate((x-bx)/26)
  c.beginPath();c.arc(0,0,26,0,Math.PI*2);c.clip()
  c.drawImage(tex(ball.file),-27,-27,54,57);c.restore()
 }
}
