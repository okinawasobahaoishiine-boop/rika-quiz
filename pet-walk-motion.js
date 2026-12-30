// Exact appearance registry. Gait is drawn by travelled distance, not an independent clock.
(function(root){
 "use strict";
 const specs=Object.freeze([{"key":"cat:hoodie:1","id":"cat","outfit":"hoodie","age":1,"appearance":null,"atlas":"cat-hoodie-young-walk.webp","frames":12,"width":160,"height":160,"cols":4,"sequence":[0,1,2,3,4,5,6,7,8,9,10,11],"ms":[75,75,75,75,75,75,75,75,75,75,75,75],"duration":900,"stridePx":11.088709677419356,"mirror":true},{"key":"cat:suit:1","id":"cat","outfit":"suit","age":1,"appearance":null,"atlas":"cat-suit-young-walk.webp","frames":12,"width":160,"height":160,"cols":4,"sequence":[0,1,2,3,4,5,6,7,8,9,10,11],"ms":[75,75,75,75,75,75,75,75,75,75,75,75],"duration":900,"stridePx":11.088709677419356,"mirror":true},{"key":"deforme:style-handsome:walk","id":"deforme","age":2,"appearance":"preview/growth-lab/cutout/style-handsome.webp","atlas":"okupon-style-handsome-walk.webp","frames":8,"width":480,"height":480,"sequence":[0,1,2,3,4,5,6,7],"ms":[100,100,100,100,100,100,100,100],"duration":800,"stridePx":11.666667,"strideRatio":0.11666666666666667,"mirror":false,"reverseOnLeft":true,"outfit":null,"sha256":"27accaff44366c7259884a283754ca5e51a2cecf8a07b96bb01aae59528192c1"}]); // verified release specs inserted here
 const select=look=>look&&look.parts==null&&specs.find(s=>s.id===look.id&&s.age===look.age&&
  (s.appearance?s.appearance===look.appearance:!look.appearance&&s.outfit===look.outfit))||null;
 const cache=new Map();
 function load(s){if(cache.has(s.key))return cache.get(s.key);
  const promise=new Promise((resolve,reject)=>{const image=new Image(),cols=s.cols||4;
   image.onload=()=>image.naturalWidth===cols*s.width&&image.naturalHeight===Math.ceil(s.frames/cols)*s.height?resolve(image):reject(Error("walk atlas dimensions"));
   image.onerror=reject;image.src="pet-assets/"+s.atlas+"?v=20261230-gait1";
  });cache.set(s.key,promise);return promise;
 }
 function frameAt(distance,s,displayWidth){
  const stride=s.stridePx*displayWidth/100;
  if(!Number.isFinite(distance)||!(stride>0))return s.sequence[0];
  const phase=((distance%stride)+stride)%stride/stride;
  let t=phase*s.duration;
  for(let i=0;i<s.ms.length;i++){if(t<s.ms[i])return s.sequence[i];t-=s.ms[i]}
  return s.sequence[0];
 }
 function mount(canvas,s){
  const media=matchMedia("(prefers-reduced-motion: reduce)"),ctx=canvas.getContext("2d",{alpha:true});
  let image=null,canceled=false,frame=-1,failed=false,dir=1;
  const ready=()=>!canceled&&!failed&&!!image&&!!ctx&&!document.hidden&&!media.matches&&canvas.isConnected;
  function hide(){canvas.dataset.ready="0";frame=-1;canvas.dataset.frame="";canvas.style.transform="";}
  function draw(distance,dx){if(!ready()){hide();return false;}
   const width=canvas.getBoundingClientRect().width||100,n=frameAt(s.reverseOnLeft&&dx<0?-distance:distance,s,width),flip=s.mirror===true&&dx<0?-1:1;
   if(n!==frame){const cols=s.cols||4;ctx.clearRect(0,0,s.width,s.height);
    ctx.drawImage(image,(n%cols)*s.width,Math.floor(n/cols)*s.height,s.width,s.height,0,0,s.width,s.height);
    frame=n;canvas.dataset.frame=String(n);}
   if(dir!==flip||canvas.dataset.ready!=="1"){dir=flip;canvas.style.transform=flip===-1?"scaleX(-1)":""}
   canvas.dataset.ready="1";return true;
  }
  if(!media.matches)load(s).then(i=>{if(!canceled)image=i}).catch(()=>{failed=true;hide()});
  function sync(){if(document.hidden||media.matches)hide();else if(!image&&!failed&&!canceled)load(s).then(i=>{if(!canceled)image=i}).catch(()=>{failed=true;hide()})}
  document.addEventListener("visibilitychange",sync);media.addEventListener?.("change",sync);
  return {ready,draw,hide,cancel(){canceled=true;hide();document.removeEventListener("visibilitychange",sync);media.removeEventListener?.("change",sync)}};
 }
 root.RikaPetWalk=Object.freeze({select,frameAt,mount});
})(typeof window!=="undefined"?window:globalThis);
