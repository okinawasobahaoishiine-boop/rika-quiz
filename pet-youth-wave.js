// Exact-look, hand-drawn gestures. Original appearance and planted feet retained.
// Presentation only. No room, reward, or learning state writes.
(function(root){
 "use strict";
 const SIZE=280,BASE="preview/growth-lab/cutout/";
 const SPECS=Object.freeze(Object.fromEntries([["youth-05.webp",1,"okupon-youth05-wave.webp"],["youth-03.webp",0,"okupon-youth03-wave.webp"],["youth-15.webp",1,"okupon-youth15-wave.webp"],["youth-01.webp",0,"okupon-youth01-wave.webp"],["youth-11.webp",1,"okupon-youth11-thumb.webp"]].map(([file,age,atlas])=>{
  const look=BASE+file;return [look,Object.freeze({look,age,atlas,frames:8,width:SIZE,height:SIZE})];
 })));
 const sequence=[0,1,2,3,4,5,4,3,4,5,6,7];
 const ms=[120,110,110,130,100,100,100,100,100,105,140,125];
 const duration=ms.reduce((a,b)=>a+b,0);
 const CAT=Object.freeze({look:"cat:basic:1",age:1,atlas:"cat-young-paw.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([160,130,140,180,160,140,170,160]),duration:1240});
 const DOG=Object.freeze({look:"dog:basic:2",age:2,atlas:"dog-adult-tail.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,3,2,1,2,5,6,7]),ms:Object.freeze([120,110,105,110,105,100,100,100,110,120,130,160]),duration:1370});
 const YOUTH_GAME=Object.freeze({look:BASE+"youth-16.webp",age:1,atlas:"okupon-youth16-game.webp",frames:8,width:SIZE,height:SIZE,sequence:Object.freeze([0,1,2,3,0,4,5,6,7]),ms:Object.freeze([170,160,150,180,150,160,160,170,180]),duration:1480});
 const CAT_ADULT=Object.freeze({look:"cat:basic:2",age:2,atlas:"cat-adult-blink.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([210,115,140,150,240,150,140,240]),duration:1385});
 const SHISA=Object.freeze({look:"shisa:basic:2",age:2,atlas:"shisa-adult-blink.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([300,90,85,120,100,85,85,280]),duration:1145});
 const DRAGON=Object.freeze({look:"dragon:basic:2",age:2,atlas:"dragon-adult-wing.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,3,2,1,2,3,5,6,7]),ms:Object.freeze([140,110,100,95,140,100,100,90,100,110,120,140,170]),duration:1515});
 const ROBOT=Object.freeze({look:"robot:science:1",age:1,atlas:"robot-science-young-wave.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,3,2,3,4,5,6,7]),ms:Object.freeze([130,110,100,120,110,110,100,110,100,130,140,150]),duration:1410});
 const CAT_BABY=Object.freeze({look:"cat:basic:0",age:0,atlas:"cat-baby-tail.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([160,100,120,150,120,150,130,240]),duration:1170});
 const DRAGON_BABY=Object.freeze({look:"dragon:basic:0",age:0,atlas:"dragon-baby-fin.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,0,2,3,4,6,7]),ms:Object.freeze([180,75,75,110,80,80,90,200,80,110,85,100,200]),duration:1465});
 const SHISA_BABY=Object.freeze({look:"shisa:basic:0",age:0,atlas:"shisa-baby-blink.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([280,90,90,80,150,90,90,280]),duration:1150});
 const ROBOT_BABY=Object.freeze({look:"robot:science:0",age:0,atlas:"robot-science-baby-antenna.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([200,110,160,100,100,180,110,200]),duration:1160});
 const DOG_ALTS=Object.freeze(Object.fromEntries(["hoodie","suit","science","shisa"].map(outfit=>[outfit,Object.freeze({look:"dog:"+outfit+":2",age:2,atlas:"dog-"+outfit+"-adult-tail.webp",frames:8,width:160,height:160,idleDog:true,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([60,85,95,100,100,95,85,60]),duration:680})])));
 const CAT_YOUNG_ALTS=Object.freeze(Object.fromEntries(["hoodie","suit","shisa"].map(outfit=>[outfit,Object.freeze({look:"cat:"+outfit+":1",age:1,atlas:"cat-"+outfit+"-young-paw.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([170,100,110,170,130,140,120,220]),duration:1160})])));
 const DRAGON_YOUNG_ALTS=Object.freeze(Object.fromEntries(["hoodie","suit","gyaru","science","shisa"].map(outfit=>[outfit,Object.freeze({look:"dragon:"+outfit+":1",age:1,atlas:"dragon-"+outfit+"-young-wing.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,0,1,2,3,5,6,7]),ms:Object.freeze([160,85,90,120,100,90,95,120,85,90,120,95,120,180]),duration:1550})])));
 const SHISA_YOUNG=Object.freeze(Object.fromEntries(["basic","hoodie","suit","gyaru","science","shisa"].map(outfit=>[outfit,Object.freeze({look:"shisa:"+outfit+":1",age:1,atlas:"shisa-"+outfit+"-young-tail.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([180,105,110,120,120,110,110,200]),duration:1055})])));
 const ROBOT_SHISA_BABY=Object.freeze({look:"robot:shisa:0",age:0,atlas:"robot-shisa-baby-antenna.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([200,110,160,100,100,180,110,200]),duration:1160});
 const ROBOT_SHISA_YOUNG=Object.freeze({look:"robot:shisa:1",age:1,atlas:"robot-shisa-young-wave.webp",frames:8,width:160,height:160,sequence:Object.freeze([0,1,2,3,4,5,6,7]),ms:Object.freeze([150,120,160,110,110,160,120,150]),duration:1080});
 function select(look){if(look?.id==="cat"&&look.age===1&&!look.appearance&&look.parts==null&&Object.prototype.hasOwnProperty.call(CAT_YOUNG_ALTS,look.outfit))return CAT_YOUNG_ALTS[look.outfit];if(look?.id==="dragon"&&look.age===1&&!look.appearance&&look.parts==null&&Object.prototype.hasOwnProperty.call(DRAGON_YOUNG_ALTS,look.outfit))return DRAGON_YOUNG_ALTS[look.outfit];if(look?.id==="shisa"&&look.age===1&&!look.appearance&&look.parts==null&&Object.prototype.hasOwnProperty.call(SHISA_YOUNG,look.outfit))return SHISA_YOUNG[look.outfit];if(look?.id==="robot"&&!look.appearance&&look.outfit==="shisa"&&look.parts==null){if(look.age===0)return ROBOT_SHISA_BABY;if(look.age===1)return ROBOT_SHISA_YOUNG}if(look?.id==="cat"&&look.age===0&&!look.appearance&&look.outfit==="basic"&&look.parts==null)return CAT_BABY;if(look?.id==="dragon"&&look.age===0&&!look.appearance&&look.outfit==="basic"&&look.parts==null)return DRAGON_BABY;if(look?.id==="shisa"&&look.age===0&&!look.appearance&&look.outfit==="basic"&&look.parts==null)return SHISA_BABY;if(look?.id==="robot"&&look.age===0&&!look.appearance&&look.outfit==="science"&&look.parts==null)return ROBOT_BABY;if(look?.id==="dog"&&look.age===2&&!look.appearance&&look.parts==null&&Object.prototype.hasOwnProperty.call(DOG_ALTS,look.outfit))return DOG_ALTS[look.outfit];if(look?.id==="dragon"&&look.age===2&&!look.appearance&&look.outfit==="basic"&&look.parts==null)return DRAGON;if(look?.id==="robot"&&look.age===1&&!look.appearance&&look.outfit==="science"&&look.parts==null)return ROBOT;if(look?.id==="deforme"&&look.age===1&&look.appearance===YOUTH_GAME.look)return YOUTH_GAME;if(look?.id==="shisa"&&look.age===2&&!look.appearance&&look.outfit==="basic"&&look.parts==null)return SHISA;if(look?.id==="cat"&&look.age===2&&!look.appearance&&look.outfit==="basic"&&look.parts==null)return CAT_ADULT;if(look?.id==="dog"&&look.age===2&&!look.appearance&&look.outfit==="basic"&&look.parts==null)return DOG;if(look?.id==="cat"&&look.age===1&&!look.appearance&&look.outfit==="basic"&&look.parts==null)return CAT;const spec=SPECS[look?.appearance];return look?.id==="deforme"&&spec&&look.age===spec.age?spec:null}
 function frameAt(elapsed,spec=null){const times=spec?.ms||ms,order=spec?.sequence||sequence,total=spec?.duration||duration;if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=total)return 0;for(let i=0;i<times.length;i++){if(elapsed<times[i])return order[i];elapsed-=times[i]}return 0}
 const cached=new Map();
 function load(spec){if(cached.has(spec.look))return cached.get(spec.look);
 const promise=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>img.naturalWidth===4*spec.width&&img.naturalHeight===2*spec.height?resolve(img):reject(Error("atlas dimensions"));img.onerror=reject;img.src="pet-assets/"+spec.atlas+"?v=20261230-multimotion3"}).catch(e=>{cached.delete(spec.look);throw e});
 cached.set(spec.look,promise);return promise}
 function preload(look){const spec=select(look);if(spec&&!matchMedia("(prefers-reduced-motion: reduce)").matches)load(spec).catch(()=>{})}
 function mount(canvas,look,onFinish){
  const spec=select(look);if(!canvas||!spec)return ()=>{};
  const size=spec.width,total=spec.duration||duration;
  const media=matchMedia("(prefers-reduced-motion: reduce)");let canceled=false,raf=0,elapsed=0,last=null,visible=true,done=false,ready=false,lastFrame=-1;
  const stop=()=>{cancelAnimationFrame(raf);raf=0;last=null};
  const reveal=()=>{canvas.dataset.ready="0"};
  const finish=()=>{if(done||canceled)return;done=true;stop();reveal();onFinish?.()};
  const change=()=>{if(media.matches)finish()};
  let resume=()=>{};
  const visibility=()=>{if(document.hidden)stop();else resume()};
  const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting;if(visible)resume();else stop()}):null;
  observer?.observe(canvas);document.addEventListener("visibilitychange",visibility);media.addEventListener?.("change",change);
  if(media.matches)queueMicrotask(finish);else load(spec).then(img=>{
   if(canceled||done||media.matches)return;
   const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)throw Error("canvas");
   const draw=n=>{if(n===lastFrame)return;ctx.clearRect(0,0,size,size);ctx.drawImage(img,(n%4)*size,Math.floor(n/4)*size,size,size,0,0,size,size);canvas.dataset.frame=String(n);lastFrame=n};
   const tick=now=>{raf=0;if(canceled||done||!visible||document.hidden)return;if(last!==null)elapsed+=Math.max(0,Math.min(now-last,100));last=now;if(elapsed>=total){draw(0);finish();return}draw(frameAt(elapsed,spec));resume()};
   resume=()=>{if(ready&&!canceled&&!done&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick)};
   draw(0);ready=true;canvas.dataset.ready="1";resume();
  }).catch(finish);
  return ()=>{canceled=true;stop();reveal();observer?.disconnect();document.removeEventListener("visibilitychange",visibility);media.removeEventListener?.("change",change)};
 }
 // Repeating idle playback is opt-in to an exact, verified seated dog look.
 // Keep the neutral original visible while hidden, disabled or still loading.
 function mountIdle(canvas,look){
  const spec=select(look);if(!canvas||!(spec===DOG||spec?.idleDog===true))return ()=>{};
  const size=spec.width,total=spec.duration,media=matchMedia("(prefers-reduced-motion: reduce)");
  let canceled=false,visible=typeof IntersectionObserver!=="function",raf=0,elapsed=0,last=null,lastFrame=-1,img=null,loading=false,failed=false;
  const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)return ()=>{};
  const eligible=()=>!canceled&&!failed&&visible&&!document.hidden&&!media.matches;
  function draw(n){if(n===lastFrame)return;ctx.clearRect(0,0,size,size);ctx.drawImage(img,n%4*size,Math.floor(n/4)*size,size,size,0,0,size,size);canvas.dataset.frame=String(n);lastFrame=n}
  function stop(){cancelAnimationFrame(raf);raf=0;last=null;elapsed=0;lastFrame=-1;canvas.dataset.ready="0"}
  function tick(now){raf=0;if(!eligible()){stop();return}if(last!==null)elapsed=(elapsed+Math.max(0,Math.min(now-last,100)))%total;last=now;draw(frameAt(elapsed,spec));raf=requestAnimationFrame(tick)}
  function sync(){
   if(!eligible()){stop();return}
   if(!img){if(!loading){loading=true;load(spec).then(atlas=>{img=atlas;loading=false;sync()}).catch(()=>{failed=true;loading=false;stop()})}return}
   if(!raf){draw(0);canvas.dataset.ready="1";raf=requestAnimationFrame(tick)}
  }
  const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting;sync()}):null;
  observer?.observe(canvas);document.addEventListener("visibilitychange",sync);media.addEventListener?.("change",sync);sync();
  return ()=>{canceled=true;stop();observer?.disconnect();document.removeEventListener("visibilitychange",sync);media.removeEventListener?.("change",sync)}
 }
 root.RikaYouthWave=Object.freeze({select,frameAt,duration,preload,mount,mountIdle});
})(typeof window!=="undefined"?window:globalThis);
