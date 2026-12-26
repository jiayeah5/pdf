// 心中有數：第一次打開就把全部檔案存下來，之後沒網路也能用；有網路時一定先問有沒有新版。
const CACHE="xinzhong-93d490e54c",FILES=["./", "index.html", "iansui.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable.png", "apple-touch-icon.png", "favicon.png", "img/land.webp?v=2073661f", "img/port.webp?v=129d1ea2", "img/u6.webp?v=2363474b", "img/u7.webp?v=a48558e5", "img/u8.webp?v=8c1846e6", "img/u9.webp?v=17b2b407", "img/u10.webp?v=6246de50", "img/u11.webp?v=70b31720", "img/u12.webp?v=78091ca4", "img/u13.webp?v=3309ba9a", "img/u14.webp?v=27c80ece", "img/bird.webp?v=e0395bf8", "img/strip.webp?v=8342528f", "img/cl.webp?v=92efd507", "img/cr.webp?v=1052fbb2"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("xinzhong-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  const saved=()=>caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?c.match("./"):null))).then(m=>m||Response.error());
  const net=()=>fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(s=>{if(s.ok&&!s.redirected){const c=s.clone();e.waitUntil(caches.open(CACHE).then(x=>x.put(r.url,c)).catch(()=>{}))}return s.redirected&&r.mode==="navigate"?saved():s}).catch(saved);
  // 圖片直接用存好的，畫面不會先空一下；換新版時快取名字會變，圖也會一起換新
  e.respondWith(r.url.includes("/img/")?caches.open(CACHE).then(c=>c.match(r)).then(m=>m||net()):net())});
