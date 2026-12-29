/* No fetch handling or caching: existing learning records and pages remain untouched. */
self.addEventListener("install",e=>e.waitUntil(self.skipWaiting()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
 let p={};try{p=e.data?.json()||{}}catch{}
 if(p.kind==="rika-class-notice"){
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.id)||!Number.isFinite(Date.parse(p.expires))||Date.parse(p.expires)<=Date.now()||typeof p.body!=="string")return;
  e.waitUntil(self.registration.showNotification("先生からのお知らせ",{body:p.body.slice(0,140),icon:new URL("rika-reminder-icon.png",self.registration.scope).href,tag:"rika-class-"+p.id,renotify:false,data:{kind:"rika-class-notice"}}));return;
 }
 const title=typeof p.title==="string"?p.title.slice(0,80):"理科の相棒";
 const body=typeof p.body==="string"?p.body.slice(0,180):"今日も一緒に理科を勉強しよう！";
 e.waitUntil(self.registration.showNotification(title,{body,icon:new URL("rika-reminder-icon.png",self.registration.scope).href,tag:"rika-daily-study",renotify:false,data:{kind:"rika-study"}}));
});
self.addEventListener("notificationclick",e=>{
 if(e.notification.tag!=="rika-daily-study"&&!/^rika-class-[0-9a-f-]{36}$/i.test(e.notification.tag))return;e.notification.close();
 const target=new URL("./",self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
   const pathname=new URL(target).pathname;
   const tab=cs.find(c=>{const p=new URL(c.url).pathname;return p===pathname||p===pathname+"index.html";});
   return tab?tab.focus():self.clients.openWindow(target);
 }));
});
