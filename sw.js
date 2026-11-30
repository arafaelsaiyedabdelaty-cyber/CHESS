/* Service Worker — غيّر رقم VER عند كل تحديث للتطبيق ليصل التحديث للمستخدمين */
const VER='chess-v1',CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png'];
const CDN=['cdn.jsdelivr.net','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VER).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.hostname.endsWith('firebaseio.com'))return; // بيانات المباريات: دائماً من الشبكة، بدون كاش
  if(r.mode==='navigate'){ // الصفحة: الشبكة أولاً ثم النسخة المخزنة عند انقطاع النت
    e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(VER).then(h=>h.put('./index.html',c));return x}).catch(()=>caches.match('./index.html')));return;
  }
  if(u.origin===location.origin||CDN.includes(u.hostname)){ // باقي الملفات: من الكاش فوراً وتتحدث في الخلفية
    e.respondWith(caches.open(VER).then(async c=>{
      const hit=await c.match(r),net=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x}).catch(()=>hit);
      return hit||net;
    }));
  }
});
