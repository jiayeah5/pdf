/* 先把頁面存起來，旁白在背景慢慢存，存完沒網路也能聽 */
const PAGE='journey-page-da933d12f0',SOUND='journey-sound-cb75c48e36',CORE=['./','manifest.webmanifest','icon-192.png','apple-touch-icon.png'],AUDIO=["audio/1-1.mp3", "audio/1-2.mp3", "audio/1-3.mp3", "audio/1-4.mp3", "audio/1-5.mp3", "audio/1-6.mp3", "audio/1-7.mp3", "audio/1-8.mp3", "audio/2-1.mp3", "audio/2-2.mp3", "audio/2-3.mp3", "audio/2-4.mp3", "audio/2-5.mp3", "audio/2-6.mp3", "audio/2-7.mp3", "audio/2-8.mp3", "audio/3-1.mp3", "audio/3-2.mp3", "audio/3-3.mp3", "audio/3-4.mp3", "audio/3-5.mp3", "audio/3-6.mp3", "audio/3-7.mp3", "audio/3-8.mp3", "audio/4-1.mp3", "audio/4-2.mp3", "audio/4-3.mp3", "audio/4-4.mp3", "audio/4-5.mp3", "audio/4-6.mp3", "audio/4-7.mp3", "audio/4-8.mp3", "audio/5-1.mp3", "audio/5-2.mp3", "audio/5-3.mp3", "audio/5-4.mp3", "audio/5-5.mp3", "audio/5-6.mp3", "audio/5-7.mp3", "audio/5-8.mp3", "audio/6-1.mp3", "audio/6-2.mp3", "audio/6-3.mp3", "audio/6-4.mp3", "audio/6-5.mp3", "audio/6-6.mp3", "audio/6-7.mp3", "audio/6-8.mp3", "audio/7-1.mp3", "audio/7-2.mp3", "audio/7-3.mp3", "audio/7-4.mp3", "audio/7-5.mp3", "audio/7-6.mp3", "audio/7-7.mp3", "audio/7-8.mp3", "audio/x.mp3"];
addEventListener('install',e=>e.waitUntil(caches.open(PAGE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=PAGE&&x!=SOUND&&/^journey-/.test(x)).map(x=>caches.delete(x)))).then(()=>clients.claim())));
let busy=false;
addEventListener('message',e=>{if(e.data!='audio'||busy)return;busy=true;e.waitUntil((async()=>{const c=await caches.open(SOUND);for(const u of AUDIO){try{if(!await c.match(u))await c.add(u)}catch{}}busy=false})())});
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  if(e.request.mode=='navigate')return e.respondWith(caches.match('./').then(r=>r||fetch(e.request)));
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{if(x.status==200&&u.pathname.endsWith('.mp3')){const y=x.clone();caches.open(SOUND).then(c=>c.put(e.request,y))}return x})));
});
