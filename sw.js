// 迦的小工具：離線也能打開。有網路時一律拿最新版，沒網路才用上次存下的。
const CACHE='jx-tools-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url);
  if(u.origin!==location.origin||!u.pathname.startsWith('/pdf/'))return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok&&res.type==='basic'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp)).catch(()=>{});}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||Response.error())));
});
