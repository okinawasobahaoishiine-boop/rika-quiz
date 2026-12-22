/* No fetch handling or caching: existing learning records and pages remain untouched. */
self.addEventListener("install",e=>e.waitUntil(self.skipWaiting()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
 let p={};try{p=e.data?.json()||{}}catch{}
 const title=typeof p.title==="string"?p.title.slice(0,80):"理科の相棒";
 const body=typeof p.body==="string"?p.body.slice(0,180):"今日も一緒に理科を勉強しよう！";
 e.waitUntil(self.registration.showNotification(title,{body,icon:new URL("rika-reminder-icon.png",self.registration.scope).href,tag:"rika-daily-study",renotify:false,data:{kind:"rika-study"}}));
});
self.addEventListener("notificationclick",e=>{
 if(e.notification.tag!=="rika-daily-study")return;e.notification.close();
 const target=new URL("./",self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
   const pathname=new URL(target).pathname;
   const tab=cs.find(c=>{const p=new URL(c.url).pathname;return p===pathname||p===pathname+"index.html";});
   return tab?tab.focus():self.clients.openWindow(target);
 }));
});
