// Exact-look baby animation, derived from the existing approved portrait art.
// The only source pixels are the currently selected sprite cell. The body and
// garment are never redrawn or mirrored. Each local body part moves by a
// rigid rotation around a manually chosen pivot; unaffected pixels are copied byte
// for byte including faces and feet. Only supported basic baby poses enabled.
(function(root){
 "use strict";
 const SIZE=160;
 const OUTFITS=["basic","hoodie","suit","gyaru","science","shisa"];
 // screen coordinates from the original 160×160 cells. Two arms stay independent.
 // Each entry is [x,y,widthRadius,heightRadius]. The lower boundary of every
 // support is kept above the ground/shadow unless the clip explicitly uses a paw.
 const RIGS={
  deforme:{left:[63,124,16,11],right:[96,124,16,11],upperLeft:[57,111,15,13],upperRight:[100,111,15,13],eyeLeft:[71,73,12,10],eyeRight:[98,73,12,10]},
  cat:{tail:[39,132,18,17],earLeft:[59,93,15,21],earRight:[100,81,13,18],pawLeft:[85,143,14,7],pawRight:[105,142,13,7]},
  dog:{earLeft:[61,121,20,23],earRight:[113,117,15,22],pawLeft:[55,143,12,7],pawRight:[106,143,13,7]},
  dragon:{wing:[57,77,16,16],hornLeft:[62,51,18,13],hornRight:[96,46,15,17],pawLeft:[82,97,13,10],pawRight:[105,100,13,10],eyeLeft:[80,73,10,10],eyeRight:[110,66,8,9]},
  shisa:{earLeft:[52,79,13,17],earRight:[96,76,12,14],pawLeft:[71,119,13,12],pawRight:[100,120,12,11],eyeLeft:[73,94,11,9],eyeRight:[96,93,10,9]},
  robot:{antenna:[83,85,12,19],wheelLeft:[56,130,12,15],wheelRight:[103,144,12,6],eyeLeft:[83,124,10,10],eyeRight:[100,121,10,9]}
 };
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
 const wave=(time,period)=>Math.sin(2*Math.PI*time/period);
 const swing=(time,period)=>(1-Math.cos(2*Math.PI*time/period))*.5;
 function select(look) {
  if(!look||look.age!==0||look.appearance||look.parts!==null&&look.parts!==undefined||!Object.hasOwn(RIGS,look.id))return null;
  const row=OUTFITS.indexOf(look.outfit||"basic");
  if(row!==0)return null; // Other outfits need individually authored cloth masks.
  return {id:look.id,row,src:"pet-assets/"+look.id+".webp?v=20261222-closet1",look:look.id+":"+OUTFITS[row]+":0"};
 }
 // Face-safe v2: no inverse warp, scaling, or rubber deformation.
 const PARTS={
  cat:{pivot:[49,137],points:[[30,116],[43,116],[48,121],[51,130],[52,137],[52,143],[44,145],[35,142],[29,133]],angle:.26,guard:(x,y)=>x<54&&y<146},
  dog:{pivot:[118,114],points:[[117,113],[122,113],[127,117],[128,125],[126,131],[124,134],[120,135],[115,132],[116,129],[118,126],[118,120]],angle:.18,guard:(x,y)=>y>=114&&y<137&&x>=(y<=120?117:y<=127?118:y<=130?116:114)},
  dragon:{pivot:[62,79],points:[[39,66],[49,69],[58,71],[64,76],[64,82],[58,87],[48,83],[44,78],[39,77]],angle:.19,guard:(x,y)=>x<65&&y<89},
  shisa:{pivot:[59,83],points:[[43,71],[50,73],[58,76],[63,79],[60,85],[52,88],[45,84],[42,77]],angle:-.18,guard:(x,y)=>x<62&&y<89},
  robot:{pivot:[78,98],points:[[74,98],[74,93],[79,87],[77,84],[78,78],[83,77],[90,78],[94,83],[92,90],[85,93],[82,99]],angle:.20,guard:(x,y)=>y<100}
 };
 function targets(id,action,t){
  const e=swing(t,action==="idle"?2300:950);
  if(id==="deforme")return {angle:action==="wave"?smooth(t/240)*Math.max(0,1-smooth((t-1600)/450))*(1.16+.20*wave(t,440)):action==="praise"?.35*e:action==="pat"?.16*e:0};
  return {angle:(PARTS[id]?.angle||0)*e*(action==="idle"?.58:1)};
 }
 function blend(a,b,t){return {angle:(a?.angle||0)+((b?.angle||0)-(a?.angle||0))*t}}
 function deform(source,output){output.set(source);return output}
 function articulate(ctx,sourceCanvas,id,angle){
  if(id==="deforme"){
   articulateBasicArm(ctx,sourceCanvas,angle);
   const orig=sourceCanvas.getContext("2d").getImageData(0,0,SIZE,SIZE),out=ctx.getImageData(0,0,SIZE,SIZE);
   for(let y=0;y<=103;y++)for(let x=0;x<SIZE;x++){const j=(y*SIZE+x)*4;if(orig.data[j+3]>0)for(let k=0;k<4;k++)out.data[j+k]=orig.data[j+k]}
   ctx.putImageData(out,0,0);return;
  }
  const p=PARTS[id];if(!p||Math.abs(angle)<.006)return;
  const original=sourceCanvas.getContext("2d").getImageData(0,0,SIZE,SIZE);
  ctx.save();ctx.globalCompositeOperation="destination-out";polygon(ctx,p.points);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(...p.pivot);ctx.rotate(angle);ctx.translate(-p.pivot[0],-p.pivot[1]);polygon(ctx,p.points);ctx.clip();ctx.drawImage(sourceCanvas,0,0);ctx.restore();
  const out=ctx.getImageData(0,0,SIZE,SIZE);
  for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(!p.guard(x,y)){
   const j=(y*SIZE+x)*4;for(let k=0;k<4;k++)out.data[j+k]=original.data[j+k];
  }
  ctx.putImageData(out,0,0);
 }
 // Front-facing basic Okupon baby: the painted left arm is an articulated
 // shoulder joint. Its pixels are cut once using a manually reviewed contour.
 // The small occluded torso patch is filled from the SAME green fabric cell.
 // At neutral angle the original pixels are restored, not reconstructed.
 const ARM=[[60,105],[65,106],[68,110],[70,117],[70,120],[73,123],[75,128],[73,132],[68,135],[63,134],[58,132],[55,128],[52,125],[51,120],[52,114],[55,109]];
 function polygon(ctx,points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
 // Continuous sleeve surface skinning: shoulder and elbow govern the same
 // original painted sleeve mesh. The wrist and hand follow the distal bone.
 // A continuous bend weight across the elbow keeps the original creases joined
 // rather than sliding two independent rectangular parts past each other.
 const armCache=new WeakMap();
 function insideArm(x,y){
  let yes=false;for(let i=0,j=ARM.length-1;i<ARM.length;j=i++){
   const a=ARM[i],b=ARM[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;
  }return yes;
 }
 function armSurface(ctx,sourceCanvas,angle){
  let original=armCache.get(sourceCanvas);
  if(!original){
   const raw=sourceCanvas.getContext("2d").getImageData(0,0,SIZE,SIZE).data;
   original=new Uint8ClampedArray(raw);
   for(let y=102;y<138;y++)for(let x=49;x<78;x++){
    const j=(y*SIZE+x)*4;
    const c=(insideArm(x+.25,y+.25)+insideArm(x+.75,y+.25)+insideArm(x+.25,y+.75)+insideArm(x+.75,y+.75))/4;
    original[j+3]*=c;
   }
   armCache.set(sourceCanvas,original);
  }
  const result=ctx.getImageData(0,0,SIZE,SIZE),d=result.data;
  const shoulder=[63,108],elbow=[57,119],r1=angle*.74,r2=angle*.28;
  const rot=(x,y,p,r)=>[p[0]+(x-p[0])*Math.cos(r)-(y-p[1])*Math.sin(r),p[1]+(x-p[0])*Math.sin(r)+(y-p[1])*Math.cos(r)];
  const f=(x,y)=>{
   const w=smooth((y-113)/11);
   // Elbow weighting reaches 1 before the hand, preserving hand proportions.
   const a=rot(x,y,elbow,r2*w);
   return rot(a[0],a[1],shoulder,r1);
  };
  const hit=new Uint8Array(SIZE*SIZE);
  function tri(A,B,C){
   const q=A[0],r=B[0],s=C[0],den=(r[1]-s[1])*(q[0]-s[0])+(s[0]-r[0])*(q[1]-s[1]);if(Math.abs(den)<.0001)return;
   for(let y=Math.max(0,Math.floor(Math.min(q[1],r[1],s[1])));y<=Math.min(SIZE-1,Math.ceil(Math.max(q[1],r[1],s[1])));y++)
   for(let x=Math.max(0,Math.floor(Math.min(q[0],r[0],s[0])));x<=Math.min(SIZE-1,Math.ceil(Math.max(q[0],r[0],s[0])));x++){
    const i=y*SIZE+x;if(hit[i])continue;
    const u=((r[1]-s[1])*(x+.5-s[0])+(s[0]-r[0])*(y+.5-s[1]))/den;
    const v=((s[1]-q[1])*(x+.5-s[0])+(q[0]-s[0])*(y+.5-s[1]))/den,w=1-u-v;
    if(u<-.0001||v<-.0001||w<-.0001)continue;hit[i]=1;
    const sx=u*A[1][0]+v*B[1][0]+w*C[1][0]-.5,sy=u*A[1][1]+v*B[1][1]+w*C[1][1]-.5;
    const ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
    let alpha=0,rgb=[0,0,0];
    for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++){
     const gx=ix+dx,gy=iy+dy;if(gx<49||gx>=78||gy<102||gy>=138)continue;
     const j=(gy*SIZE+gx)*4,b=(dx?fx:1-fx)*(dy?fy:1-fy)*original[j+3]/255;alpha+=b;for(let k=0;k<3;k++)rgb[k]+=b*original[j+k];
    }
    if(alpha<.002)continue;
    const j=i*4,ba=d[j+3]/255*(1-alpha),oa=alpha+ba;
    for(let k=0;k<3;k++)d[j+k]=(rgb[k]+ba*d[j+k])/oa;d[j+3]=oa*255;
   }
  }
  const p=(x,y)=>[f(x,y),[x,y]];
  for(let y=102;y<138;y+=2)for(let x=48;x<78;x+=2){const a=p(x,y),b=p(x+2,y),c=p(x+2,y+2),e=p(x,y+2);tri(a,b,c);tri(a,c,e)}
  ctx.putImageData(result,0,0);
 }
 function articulateBasicArm(ctx,sourceCanvas,angle){
  if(Math.abs(angle)<.015)return;
  // Only the original anatomy's shoulder area is occluded; eyes, hair, body
  // centre, right arm and both feet remain unchanged.
  ctx.save();ctx.globalCompositeOperation="destination-out";polygon(ctx,ARM);ctx.fill();ctx.restore();
  // Paint the hidden side of the romper, not transparent background.
  // The curved torso silhouette meets the original shirt and lap;
  // green tonal interpolation mirrors the original fabric.
  ctx.save();polygon(ctx,ARM);ctx.clip();
  ctx.beginPath();ctx.moveTo(62,105);ctx.bezierCurveTo(58,107,57,112,61,118);
  ctx.bezierCurveTo(63,124,62,131,66,137);ctx.lineTo(76,137);ctx.lineTo(76,107);ctx.closePath();
  const fabric=ctx.createLinearGradient(59,115,76,115);
  fabric.addColorStop(0,"#789677");fabric.addColorStop(.34,"#a3c49b");fabric.addColorStop(.66,"#b6d2a6");fabric.addColorStop(1,"#a4bd9b");
  ctx.fillStyle=fabric;ctx.fill();
  // Reuse the original cloth surface from the left chest (not alpha space).
  // Retain shading; the small patch is not a featureless flat fill.
  ctx.save();ctx.clip();ctx.globalAlpha=.43;
  ctx.drawImage(sourceCanvas,73,111,5,9,60,108,16,29);ctx.restore();
  ctx.strokeStyle="#384b3c";ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(62,106);ctx.bezierCurveTo(58,109,58,113,61,118);ctx.bezierCurveTo(63,124,62,130,65,135);ctx.stroke();
  ctx.strokeStyle="#789579";ctx.lineWidth=1.0;ctx.beginPath();
  ctx.moveTo(62,114);ctx.quadraticCurveTo(65+2*angle,117,68,121+angle);
  ctx.moveTo(64,125);ctx.quadraticCurveTo(68,127+angle,70,132);ctx.stroke();ctx.restore();
  armSurface(ctx,sourceCanvas,angle);
 }
 // v4: key-pose sheet, 16 original-aligned frames. The image includes
 // separately authored open palm and hidden torso art. No in-page rubber warp.
 const WAVE_MS=[160,100,80,80,80,90,100,110,100,110,100,90,80,80,100,180];
 const WAVE_TOTAL=WAVE_MS.reduce((sum,ms)=>sum+ms,0);
 function waveFrameIndex(elapsed){
  if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=WAVE_TOTAL)return 0;
  for(let i=0;i<WAVE_MS.length;i++){if(elapsed<WAVE_MS[i])return i;elapsed-=WAVE_MS[i]}
  return 0;
 }
 let waveAtlasPromise=null;
 function waveAtlas(){
  if(waveAtlasPromise)return waveAtlasPromise;
  waveAtlasPromise=new Promise((resolve,reject)=>{
   const img=new Image();img.onload=()=>img.naturalWidth===SIZE*WAVE_MS.length&&img.naturalHeight===SIZE?resolve(img):reject(Error("unexpected wave atlas"));
   img.onerror=reject;img.src="pet-assets/pet-baby-wave-v4.png?v=20261229-baby4";
  });
  waveAtlasPromise.catch(()=>waveAtlasPromise=null);
  return waveAtlasPromise;
 }
 const cache=new Map();
 function pixels(spec){
  if(cache.has(spec.look))return cache.get(spec.look);
  const p=new Promise((resolve,reject)=>{
   const img=new Image();img.onload=()=>{
    try{
     if(img.naturalWidth!==480||img.naturalHeight!==960)throw Error("unexpected portrait atlas");
     const c=document.createElement("canvas");c.width=SIZE;c.height=SIZE;
     const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,spec.row*SIZE,SIZE,SIZE,0,0,SIZE,SIZE);
     resolve(ctx.getImageData(0,0,SIZE,SIZE).data);
    }catch(e){reject(e)}
   };img.onerror=reject;img.src=spec.src;
  });cache.set(spec.look,p);p.catch(()=>cache.delete(spec.look));return p;
 }
 function mount(canvas,spec){
  let alive=true,id=0,observer=null,ready=false,shown=false,source=null,previous={},from={},action="",nonce="",start=0,last=0;
  const actor=canvas.closest(".buddy-beach-actor"),btn=canvas.closest(".buddy-room-pet"),ctx=canvas.getContext("2d",{alpha:true});
  if(!actor||!ctx)return ()=>{};
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  let image=null,originalCanvas=null,atlas=null;
  const stop=()=>{cancelAnimationFrame(id);id=0};
  function request(){if(alive&&ready&&shown&&!document.hidden&&!id)id=requestAnimationFrame(frame)}
  function frame(now){
   id=0;if(!alive||!source||!shown||document.hidden)return;
   if(media.matches){if(canvas.dataset.motionState!=="reduced"){image.data.set(source);ctx.putImageData(image,0,0);canvas.dataset.motionState="reduced"}return}
   if(now-last<40){request();return}last=now;
   const next=btn?.dataset.action==="wave"?"wave":actor.dataset.travel==="moving"?"travel":btn?.dataset.action||"idle",n=btn?.dataset.motionNonce||"";
   if(action!==next||nonce!==n||canvas.dataset.motionState==="reduced"){from=previous;action=next;nonce=n;start=now;}
   const elapsed=now-start,p=blend(from,targets(spec.id,action,elapsed),smooth(elapsed/180));
   image.data.set(source);ctx.putImageData(image,0,0);previous=p;
   if(spec.id==="deforme"){
    // Only the specifically authored animation can move this baby.
    // Unimplemented care poses remain exact original artwork.
    if(action==="wave"&&atlas){const index=waveFrameIndex(elapsed);ctx.clearRect(0,0,SIZE,SIZE);ctx.drawImage(atlas,index*SIZE,0,SIZE,SIZE,0,0,SIZE,SIZE);canvas.dataset.keyPose=String(index)}
    else canvas.dataset.keyPose="0";
   }else articulate(ctx,originalCanvas,spec.id,p.angle);
   canvas.dataset.motionState=action;request();
  }
  const visibility=()=>{if(document.hidden){stop();return}request()};
  const onReduced=()=>{if(!ready)return;if(media.matches){stop();image.data.set(source);ctx.putImageData(image,0,0);canvas.dataset.motionState="reduced"}else{start=performance.now();request()}};
  if(typeof IntersectionObserver==="function"){observer=new IntersectionObserver(e=>{shown=e[0].isIntersecting;if(shown)request();else stop()});observer.observe(canvas)}else shown=true;
  document.addEventListener("visibilitychange",visibility);
  if(media.addEventListener)media.addEventListener("change",onReduced);else media.addListener?.(onReduced);
  Promise.all([pixels(spec),spec.id==="deforme"?waveAtlas().catch(()=>null):Promise.resolve(null)]).then(([data,loadedAtlas])=>{
   if(!alive)return;source=data;atlas=loadedAtlas;canvas.dataset.waveAtlas=atlas?"ready":"none";image=ctx.createImageData(SIZE,SIZE);image.data.set(source);ctx.putImageData(image,0,0);
   originalCanvas=document.createElement("canvas");originalCanvas.width=SIZE;originalCanvas.height=SIZE;originalCanvas.getContext("2d").putImageData(image,0,0);ready=true;
   canvas.dataset.ready="1";actor.dataset.localMotion="ready";canvas.dataset.motionState=media.matches?"reduced":"idle";
   if(!media.matches)request();
  }).catch(()=>{if(alive){canvas.dataset.ready="0";canvas.dataset.motionState="failed";delete actor.dataset.localMotion}});
  return ()=>{alive=false;stop();observer?.disconnect();document.removeEventListener("visibilitychange",visibility);if(media.removeEventListener)media.removeEventListener("change",onReduced);else media.removeListener?.(onReduced);delete actor.dataset.localMotion};
 }
 const api={size:SIZE,select,targets,blend,deform,articulateBasicArm,articulate,PARTS,mount,waveFrameIndex,WAVE_MS,WAVE_TOTAL};
 root.RikaBabyMotion=api;
 if(typeof module!=="undefined")module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:window);
