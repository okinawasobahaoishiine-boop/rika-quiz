// Original approved Blender basketball animation. The orange source texture is
// RGBA-pixel-identical to preview/growth-lab/cutout/sport-basket.webp (440x440).
// This renderer is deliberately eligible for exactly that visible adult form.
// No save-state writes, no wardrobe substitutions, no external preview URL.
(function(root){
 "use strict";
 const LOOK="preview/growth-lab/cutout/sport-basket.webp";
 const PATH="pet-assets/basket-original/";
 const VERSION="?v=20261229-basket-original1";
 const SPEC=Object.freeze({look:LOOK,frames:252,fps:60,width:480,height:360});
 function select(look){
  return look&&look.id==="deforme"&&look.age===2&&look.appearance===LOOK?SPEC:null;
 }
 function eligible(look,owned,placed){
  return !!select(look)&&placed==="ball"&&Array.isArray(owned)&&owned.includes("ball");
 }
 function asset(name){return PATH+name+VERSION;}
 const loadImage=url=>new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error("image"));img.src=url;
 });
 let cached=null;
 async function load(){
  if(cached)return cached;
  cached=(async()=>{
   const response=await fetch(asset("atlas.json"));
   if(!response.ok)throw Error("metadata");
   const meta=await response.json();
   if(meta.width!==SPEC.width||meta.height!==SPEC.height||meta.fps!==SPEC.fps||
      !Array.isArray(meta.frames)||meta.frames.length!==SPEC.frames||meta.pages!==3)throw Error("metadata");
   const images=await Promise.all(Array.from({length:meta.pages},(_,i)=>loadImage(asset("page-"+i+".webp"))));
   for(const frame of meta.frames){
    if(!Array.isArray(frame)||frame.length!==7||!frame.every(Number.isSafeInteger))throw Error("frame");
    const [p,x,y,w,h,dx,dy]=frame,im=images[p];
    if(!im||Math.min(x,y,dx,dy)<0||w<1||h<1||x+w>im.naturalWidth||y+h>im.naturalHeight||
     dx+w>meta.width||dy+h>meta.height)throw Error("frame bounds");
   }
   return {meta,images};
  })().catch(error=>{cached=null;throw error});
  return cached;
 }
 // The owner's exact 252 baked poses are drawn; no new interpolation, mirroring,
 // scaling of body parts, or synthetic walk. A hidden tab pauses rather than skips.
 function mount(canvas,look,{ready=()=>{},finish=()=>{}}={}){
  if(!select(look))return ()=>{};
  let cancelled=false,raf=0,lastTime=null,elapsed=0,foregroundElapsed=0,lastFrame=-1,done=false,visible=true;
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const stop=()=>{cancelAnimationFrame(raf);raf=0;lastTime=null};
  const complete=result=>{if(cancelled||done)return;done=true;stop();finish(result)};
  const reduce=()=>{if(media.matches)complete("reduced")};
  let resume=()=>{};
  const visibility=()=>{if(document.hidden)stop();else resume()};
  const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{
   visible=!!entries[0]?.isIntersecting;if(visible)resume();else stop();
  }):null;
  observer?.observe(canvas);
  document.addEventListener("visibilitychange",visibility);
  media.addEventListener?.("change",reduce);
  if(media.matches){Promise.resolve().then(()=>complete("reduced"))}
  else load().then(({meta,images})=>{
   if(cancelled||done)return;
   const ctx=canvas.getContext("2d",{alpha:true});
   if(!ctx)throw Error("canvas");
   function draw(n){
    if(n===lastFrame)return;
    const [p,x,y,w,h,dx,dy]=meta.frames[n];
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(images[p],x,y,w,h,dx,dy,w,h);
    lastFrame=n;canvas.dataset.frame=String(n);
   }
   function tick(now){
    raf=0;
    if(cancelled||done||document.hidden||!visible)return;
    if(lastTime!==null){
     const dt=Math.max(0,now-lastTime);
     foregroundElapsed+=dt;
     // Keep the intended duration at normal frame rates. During a stall,
     // briefly slow the animation without trapping the user in a long clip.
     elapsed=Math.max(elapsed+Math.min(100,dt),foregroundElapsed*.6);
    }
    lastTime=now;
    draw(Math.min(SPEC.frames-1,Math.floor(elapsed*SPEC.fps/1000)));
    if(elapsed>=SPEC.frames*1000/SPEC.fps+180){complete("complete");return}
    resume();
   }
   resume=()=>{if(!cancelled&&!done&&!document.hidden&&visible&&!raf)raf=requestAnimationFrame(tick)};
   draw(0);canvas.dataset.ready="1";ready();resume();
  }).catch(()=>complete("error"));
  return ()=>{cancelled=true;stop();observer?.disconnect();document.removeEventListener("visibilitychange",visibility);media.removeEventListener?.("change",reduce)};
 }
 root.RikaBasketMotion=Object.freeze({select,eligible,mount});
 // Registry shared by exact-look actions. Each future renderer supplies its own
 // visual selector and authored animation; unregistered looks get no new action.
 const ACTIONS=Object.freeze({
  wave:{renderer:"baby",furniture:null,select:look=>{
   const pose=root.RikaBabyMotion?.select(look);return pose?.look==="deforme:basic:0"?pose:root.RikaYouthWave?.select(look)||null;
  }},
  ball:{renderer:"basket",furniture:"ball",select}
 });
 function resolve(action,look){
  if(!Object.hasOwn(ACTIONS,action))return null;
  const entry=ACTIONS[action],spec=entry.select(look);
  return spec?{action,renderer:action==="wave"&&spec.look!=="deforme:basic:0"?"youth":entry.renderer,furniture:entry.furniture,spec}:null;
 }
 function available(action,look,owned,placed){
  const spec=resolve(action,look);
  return !!spec&&(!spec.furniture||(placed===spec.furniture&&Array.isArray(owned)&&owned.includes(spec.furniture)));
 }
 root.RikaRoomMotion=Object.freeze({resolve,available});
})(typeof window!=="undefined"?window:globalThis);
