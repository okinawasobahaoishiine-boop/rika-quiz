// Exact current youth-05 look; original face, backpack, feet and clothes retained.
// Presentation only. No room, reward, or learning state writes.
(function(root){
 "use strict";
 const LOOK="preview/growth-lab/cutout/youth-05.webp",SIZE=280;
 const SPEC=Object.freeze({look:LOOK,frames:8,width:SIZE,height:SIZE});
 const sequence=[0,1,2,3,4,5,4,3,4,5,6,7];
 const ms=[120,110,110,130,100,100,100,100,100,105,140,125];
 const duration=ms.reduce((a,b)=>a+b,0);
 function select(look){return look?.id==="deforme"&&look.age===1&&look.appearance===LOOK?SPEC:null}
 function frameAt(elapsed){if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=duration)return 0;for(let i=0;i<ms.length;i++){if(elapsed<ms[i])return sequence[i];elapsed-=ms[i]}return 0}
 let cached=null;
 function load(){if(cached)return cached;cached=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>img.naturalWidth===4*SIZE&&img.naturalHeight===2*SIZE?resolve(img):reject(Error("atlas dimensions"));img.onerror=reject;img.src="pet-assets/okupon-youth05-wave.webp?v=20261229-youthwave1"}).catch(e=>{cached=null;throw e});return cached}
 function preload(look){if(select(look)&&!matchMedia("(prefers-reduced-motion: reduce)").matches)load().catch(()=>{})}
 function mount(canvas,look){
  if(!canvas||!select(look))return ()=>{};
  const media=matchMedia("(prefers-reduced-motion: reduce)");let canceled=false,raf=0,elapsed=0,last=null,visible=true,done=false,ready=false,lastFrame=-1;
  const stop=()=>{cancelAnimationFrame(raf);raf=0;last=null};
  const reveal=()=>{canvas.dataset.ready="0"};
  const finish=()=>{done=true;stop();reveal()};
  const change=()=>{if(media.matches)finish()};
  let resume=()=>{};
  const visibility=()=>{if(document.hidden)stop();else resume()};
  const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting;if(visible)resume();else stop()}):null;
  observer?.observe(canvas);document.addEventListener("visibilitychange",visibility);media.addEventListener?.("change",change);
  if(!media.matches)load().then(img=>{
   if(canceled||done||media.matches)return;
   const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)throw Error("canvas");
   const draw=n=>{if(n===lastFrame)return;ctx.clearRect(0,0,SIZE,SIZE);ctx.drawImage(img,(n%4)*SIZE,Math.floor(n/4)*SIZE,SIZE,SIZE,0,0,SIZE,SIZE);canvas.dataset.frame=String(n);lastFrame=n};
   const tick=now=>{raf=0;if(canceled||done||!visible||document.hidden)return;if(last!==null)elapsed+=Math.max(0,Math.min(now-last,100));last=now;if(elapsed>=duration){draw(0);finish();return}draw(frameAt(elapsed));resume()};
   resume=()=>{if(ready&&!canceled&&!done&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick)};
   draw(0);ready=true;canvas.dataset.ready="1";resume();
  }).catch(finish);
  return ()=>{canceled=true;stop();reveal();observer?.disconnect();document.removeEventListener("visibilitychange",visibility);media.removeEventListener?.("change",change)};
 }
 root.RikaYouthWave=Object.freeze({select,frameAt,duration,preload,mount});
})(typeof window!=="undefined"?window:globalThis);
