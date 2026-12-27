'use strict';
function drawActualRest(ctx,id){const path=(d,fill,stroke,w=2)=>{const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}};ctx.save();ctx.globalAlpha=.23;ctx.beginPath();ctx.ellipse(58,44,55,9,0,0,2*Math.PI);ctx.fillStyle='#755237';ctx.fill();ctx.restore();if(id==='mat'){path('M8 17Q60 7 109 18L115 40Q67 53 5 42Z','#cda671','#88603d');path('M12 26q52 -12 98 0m-99 9q51 -10 101 -1',null,'#f3d9a7',4)}else{path('M12 35Q4 17 21 11Q61 1 101 11Q116 24 108 43Q62 53 12 42Z','#83a99b','#567b70');path('M17 31q42-16 86-3m-86 8q42-16 86-3',null,'#b4caba')}}
(async()=>{
 const canvas=document.getElementById('world'),ctx=canvas.getContext('2d'),p=new SpritePlayer(),r=new RoomController(),m=new MotionController(p,r,{selected:'basic'});
 const ball=sceneProp==='ball',mat=sceneProp==='mat'||sceneProp==='cushion',valid=['walk',...(mat?['bed']:[]),'groom','stretch',...(ball?['ball']:[]),'stop'];
 let ready=false,auto=true,rest=2300,recent=[],seq=null,goal=null,started=false,lastSerial=-1,dead=false;
 // Keep route contact on the ground and draw only the actual placed mat or cushion.
 r.items.desk.solid=false;
 // Preserve tested RoomController geometry, draw only selected paid/free prop. No extra desk or ball appears without placement.
 function draw(){
  if(!p.active)return;const {name,idx,frames}=p.active,tex=f=>p.cache.get(f),{bed,ball:toy}=r.items;
  ctx.drawImage(tex('habitat.jpg'),0,0,820,480);
  const furniture=o=>ctx.drawImage(tex(o.file),o.x,o.y,o.w,o.h);
  if(mat){ctx.save();ctx.translate(bed.x,bed.contact[1]-45);ctx.scale(bed.w/120,78/55);drawActualRest(ctx,sceneProp);ctx.restore();}ctx.fillStyle='#572d1a20';ctx.beginPath();ctx.ellipse(r.x,r.y-1,72,8,0,0,Math.PI*2);ctx.fill();p.draw(ctx,r.x,r.y,r.dir);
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
