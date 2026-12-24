'use strict';
(async()=>{
 const canvas=document.getElementById('world'),ctx=canvas.getContext('2d'),p=new SpritePlayer(),r=new RoomController(),m=new MotionController(p,r,{selected:'basic'});
 const ball=sceneProp==='ball',mat=sceneProp==='mat'||sceneProp==='cushion',valid=['walk','bed','groom','stretch',...(ball?['ball']:[]),'stop'];
 let ready=false,auto=true,rest=2300,recent=[],seq=null,goal=null,started=false,lastSerial=-1,dead=false;
 if(mat&&sceneProp==='mat'){r.items.bed.file='mat.svg';p.pinned.add('mat.svg')}
 // Preserve tested RoomController geometry, draw only selected paid/free prop. No extra desk or ball appears without placement.
 function draw(){
  if(!p.active)return;const {name,idx,frames}=p.active,tex=f=>p.cache.get(f),{bed,ball:toy}=r.items;
  ctx.drawImage(tex('habitat.jpg'),0,0,820,480);
  const furniture=o=>ctx.drawImage(tex(o.file),o.x,o.y,o.w,o.h);
  if(mat)furniture(bed);ctx.fillStyle='#572d1a20';ctx.beginPath();ctx.ellipse(r.x,r.y-1,72,8,0,0,Math.PI*2);ctx.fill();p.draw(ctx,r.x,r.y,r.dir);
  if(mat&&sceneProp==='cushion'&&r.slot===-1&&Math.abs(r.x-bed.contact[0])<86){ctx.save();ctx.beginPath();ctx.rect(bed.x,bed.y+bed.h*bed.lip,bed.w,bed.h);ctx.clip();furniture(bed);ctx.restore()}
  if(ball){const u=name==='Swipe'?idx/(frames.length-1):0,bx=toy.x+27,by=toy.y+28,hit=Math.min(1,u*2),flight=Math.max(0,u*2-1),bounce=Math.sin(Math.PI*flight),x=bx+(475-bx)*hit*(1-flight)+bounce*68,y=by+(371-by)*hit*(1-flight)-bounce*19;ctx.save();ctx.translate(x,y);ctx.rotate((x-bx)/26);ctx.beginPath();ctx.arc(0,0,26,0,Math.PI*2);ctx.clip();ctx.drawImage(tex(toy.file),-27,-27,54,57);ctx.restore()}
  canvas.dataset.motion=name;canvas.dataset.action=p.active.goal;canvas.dataset.ready='1';
  if(seq!==null){if(p.active.goal===goal)started=true;if(started&&p.active.name==='FrontIdle'&&!m.queue.length&&!m.pending){emit('arrived',{seq});seq=null;started=false}}
 }
 function request(g,id=null){if(!valid.includes(g)){if(id!==null)emit('unsupported',{seq:id});return}seq=id;goal=g;started=false;rest=4500+Math.random()*4500;if(g==='stop'){auto=false;m.request('idle');emit('auto',{enabled:false});return}m.request(g);recent=[g,...recent.filter(x=>x!==g)].slice(0,2)}
 function free(dt){if(!auto||p.wait||m.pending||m.queue.length||p.active?.name!=='FrontIdle')return;rest-=dt;if(rest>0)return;const cand=valid.filter(k=>k!=='stop'&&!recent.includes(k));const g=cand[Math.floor(Math.random()*cand.length)]||'walk';request(g)}
 listen(d=>{if(d.type==='hello'&&ready)emit('ready',{actions:valid,auto});else if(d.type==='act'&&ready&&typeof d.goal==='string')request(d.goal,Number.isSafeInteger(d.seq)?d.seq:null);else if(d.type==='auto'&&ready){auto=!!d.enabled;rest=2000;if(!auto){seq=null;m.request('idle')}emit('auto',{enabled:auto})}});
 canvas.addEventListener('click',e=>{const [x,y]=normEvent(canvas,e);const key=r.hit(x,y);if((ball&&key==='ball')||(mat&&key==='bed'))emit('prop',{kind:sceneProp});else emit('tap')});canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();emit('tap')}});
 window.addEventListener('pagehide',()=>{dead=true;p.stop()},{once:true});
 try{await m.init();if(dead)return;draw();ready=true;emit('ready',{actions:valid,auto});p.run(ms=>{try{free(ms);m.tick(ms);if(p.failure)throw Error('image');if(lastSerial!==p.serial){lastSerial=p.serial;draw()}}catch(e){p.stop();console.error('verified cat motion failed',e);emit('failed')}})}catch(e){console.error('verified cat initialization failed',e);emit('failed')}
})();
