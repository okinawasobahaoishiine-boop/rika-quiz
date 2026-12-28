/* Teacher notices only. Register with scope /rika-quiz/class-notice/; no fetch handler. */
self.addEventListener("install",e=>e.waitUntil(self.skipWaiting()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
const readConsent=()=>new Promise((resolve,reject)=>{
 const req=indexedDB.open("rikaClassPushConsentV1",1);
 req.onupgradeneeded=()=>req.result.createObjectStore("consent");
 req.onerror=()=>reject(req.error);
 req.onsuccess=()=>{const db=req.result,tx=db.transaction("consent"),q=tx.objectStore("consent").get("current");q.onerror=()=>{db.close();reject(q.error)};q.onsuccess=()=>{const data=q.result;db.close();resolve(data||null)}};
});
self.addEventListener("push",e=>{
 let p;try{p=e.data?.json();}catch{return;}
 if(!p||p.kind!=="rika-class-notice"||typeof p.id!=="string"||!/^[a-f0-9-]{36}$/i.test(p.id)||typeof p.body!=="string")return;
 if(!Number.isFinite(Date.parse(p.expires))||Date.parse(p.expires)<=Date.now())return;
 const root=new URL("../",self.registration.scope);
 // A previous account/device subscription must never show a notice to a new local account.
 e.waitUntil(readConsent().then(c=>c?.token&&c.token===p.binding?self.registration.showNotification("先生からのお知らせ",{body:p.body.slice(0,140),icon:new URL("rika-reminder-icon.png",root).href,tag:"rika-class-"+p.id,renotify:false,data:{id:p.id,kind:p.kind}}):undefined).catch(()=>{}));
});
self.addEventListener("notificationclick",e=>{
 if(!e.notification.tag.startsWith("rika-class-"))return;e.notification.close();
 const target=new URL("../",self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
  const pathname=new URL(target).pathname;
  const tab=cs.find(c=>{const p=new URL(c.url).pathname;return p===pathname||p===pathname+"index.html";});
  return tab?tab.focus():self.clients.openWindow(target);
 }));
});
