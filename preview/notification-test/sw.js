self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("notificationclick",event=>{
 if(event.notification.tag!=="rika-notification-test")return;
 event.notification.close();
 const url=new URL("../../",self.registration.scope).href;
 event.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
  const same=cs.find(c=>c.url===url);
  return same?same.focus():self.clients.openWindow(url);
 }));
});
