'use strict';
(async()=>{
 const canvas=document.getElementById('world'),ctx=canvas.getContext('2d'),m=new OkuMotion(OkuAssets),director=new OkuAuto(m),img={};
 // Restrict actual visible furniture/automatic actions to what parent says is placed; no purchase or save access.
 const ball=sceneProp==='ball',mat=sceneProp==='mat'||sceneProp==='cushion';
 if(!ball)m.floorY=()=>382;
 const actions=director.actions.bind(director);director.actions=()=>actions().filter(g=>g!=='ball'||ball);
 const valid=['walk','rest','study',...(ball?['ball']:[]),'stop'];let ready=false,dead=false,raf=0,last=0,seq=null,arrival=0,auto=true;
 function draw(){
  const p=m.pose(),f=p.frame,desk=p.mode==='study'||(p.stance==='seat'&&Math.abs(p.x-m.deskX)<.01);
  ctx.clearRect(0,0,650,433);ctx.drawImage(img['habitat.jpg'],0,0,650,433);
  if(mat)ctx.drawImage(img[sceneProp==='mat'?'mat.svg':'bed.png'],m.matX-80,343,160,61);
  if(desk)ctx.drawImage(img['desk.webp'],m.deskX-75,285,150,107);
  ctx.fillStyle='#502d1c24';ctx.beginPath();ctx.ellipse(p.x,p.floorY+1,31,5,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(img[f.file],...f.src,p.x-f.anchor[0],p.floorY-f.anchor[1],f.w,f.h);
  if(desk){ctx.save();ctx.beginPath();ctx.rect(m.deskX-75,327,150,65);ctx.clip();ctx.drawImage(img['desk.webp'],m.deskX-75,285,150,107);ctx.restore();if(Math.abs(p.x-m.deskX)<.01&&f.frontFile)ctx.drawImage(img[f.frontFile],...f.src,p.x-f.anchor[0],p.floorY-f.anchor[1],f.w,f.h)}
  if(ball){const r=m.ballRadius,x=p.ballX,y=382-r;ctx.fillStyle='#362e2328';ctx.beginPath();ctx.ellipse(x,382,r*.9,3,0,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(x,y);ctx.rotate(p.ballAngle);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();ctx.drawImage(img['ball.webp'],0,0,205,205,-r,-r,r*2,r*2);ctx.restore()}
  canvas.dataset.motion=p.clip;canvas.dataset.action=p.mode;canvas.dataset.ready='1';
  if(m.lastArrival&&m.lastArrival.token!==arrival){arrival=m.lastArrival.token;if(m.lastArrival.seq!==null&&m.lastArrival.seq===seq){emit(m.lastArrival.blocked?'unsupported':'arrived',{seq});seq=null}}
 }
 function request(goal,id=null){if(!valid.includes(goal)){if(id!==null)emit('unsupported',{seq:id});return false}seq=id;director.manual(goal);if(goal==='stop')auto=false;return m.request(goal,id)}
 function tick(t){if(dead)return;const dt=last?Math.min(34,t-last):0;last=t;if(!document.hidden){m.step(dt);director.tick(dt);draw()}raf=requestAnimationFrame(tick)}
 listen(d=>{if(d.type==='hello'&&ready)emit('ready',{actions:valid,auto});else if(d.type==='act'&&ready&&typeof d.goal==='string')request(d.goal,Number.isSafeInteger(d.seq)?d.seq:null);else if(d.type==='auto'&&ready){auto=!!d.enabled;director.setEnabled(auto);if(!auto)m.request('stop');emit('auto',{enabled:auto})}});
 canvas.addEventListener('click',e=>{const [x,y]=normEvent(canvas,e);if(ball&&Math.hypot(x-m.ballX,y-(382-m.ballRadius))<=m.ballRadius+16)emit('prop',{kind:'ball'});else if(mat&&Math.abs(x-m.matX)<80&&y>=343)emit('prop',{kind:sceneProp});else emit('tap')});canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();emit('tap')}});
 window.addEventListener('pagehide',()=>{dead=true;cancelAnimationFrame(raf)},{once:true});
 try{const files=new Set(['habitat.jpg','bed.png','mat.svg','desk.webp','ball.webp',...Object.values(OkuAssets).flatMap(c=>c.frames.flatMap(f=>[f.file,f.frontFile].filter(Boolean)))]);await Promise.all([...files].map(async f=>{const im=new Image();im.src='art/'+f;await im.decode();img[f]=im}));if(dead)return;ready=true;director.setEnabled(auto);draw();emit('ready',{actions:valid,auto});raf=requestAnimationFrame(tick)}catch(e){emit('failed')}
})();
