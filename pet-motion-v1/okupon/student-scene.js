'use strict';
function drawActualRest(ctx,id){const path=(d,fill,stroke,w=2)=>{const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}};ctx.save();ctx.globalAlpha=.23;ctx.beginPath();ctx.ellipse(58,44,55,9,0,0,2*Math.PI);ctx.fillStyle='#755237';ctx.fill();ctx.restore();if(id==='mat'){path('M8 17Q60 7 109 18L115 40Q67 53 5 42Z','#cda671','#88603d');path('M12 26q52 -12 98 0m-99 9q51 -10 101 -1',null,'#f3d9a7',4)}else{path('M12 35Q4 17 21 11Q61 1 101 11Q116 24 108 43Q62 53 12 42Z','#83a99b','#567b70');path('M17 31q42-16 86-3m-86 8q42-16 86-3',null,'#b4caba')}}
(async()=>{
 const canvas=document.getElementById('world'),ctx=canvas.getContext('2d'),m=new OkuMotion(OkuAssets),director=new OkuAuto(m),img={};
 // Restrict actual visible furniture/automatic actions to what parent says is placed; no purchase or save access.
 const ball=sceneProp==='ball',mat=sceneProp==='mat'||sceneProp==='cushion';
 if(!ball)m.floorY=()=>382;
 const actions=director.actions.bind(director);
 const valid=['walk',...(mat?['rest']:[]),...(ball?['ball']:[]),'stop'];director.actions=()=>actions().filter(g=>valid.includes(g));let ready=false,dead=false,raf=0,last=0,seq=null,arrival=0,auto=true;
 function draw(){
  const p=m.pose(),f=p.frame;
  ctx.clearRect(0,0,650,433);ctx.drawImage(img['habitat.jpg'],0,0,650,433);
  if(mat){ctx.save();ctx.translate(m.matX-80,343);ctx.scale(160/120,61/55);drawActualRest(ctx,sceneProp);ctx.restore();}
  ctx.fillStyle='#502d1c24';ctx.beginPath();ctx.ellipse(p.x,p.floorY+1,31,5,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(img[f.file],...f.src,p.x-f.anchor[0],p.floorY-f.anchor[1],f.w,f.h);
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
