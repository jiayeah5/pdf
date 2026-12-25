/* 先把頁面存起來，旁白在背景慢慢存，存完沒網路也能聽。
   只讀自己的存檔（journey- 開頭），不碰同網站其他工具的存檔。 */
const V='07956cdc6b',PAGE='journey-page-'+V,SOUND='journey-sound',CORE=['manifest.webmanifest','icon-192.png','apple-touch-icon.png'],AUDIO=["audio/1-1.mp3?v=1390abd1", "audio/1-2.mp3?v=3ae282bf", "audio/1-3.mp3?v=547d98dd", "audio/1-4.mp3?v=6b66d30b", "audio/1-5.mp3?v=0b13dbe4", "audio/1-6.mp3?v=631a689e", "audio/1-7.mp3?v=e73c9153", "audio/1-8.mp3?v=8e073e8f", "audio/2-1.mp3?v=435977c0", "audio/2-2.mp3?v=c8dc739a", "audio/2-3.mp3?v=5235dd65", "audio/2-4.mp3?v=c59b5c0f", "audio/2-5.mp3?v=90c5bc71", "audio/2-6.mp3?v=586792ef", "audio/2-7.mp3?v=b4baf130", "audio/2-8.mp3?v=c1154f80", "audio/3-1.mp3?v=276d5eb6", "audio/3-2.mp3?v=6115f70a", "audio/3-3.mp3?v=97a0a835", "audio/3-4.mp3?v=73d64a5e", "audio/3-5.mp3?v=0f5593f2", "audio/3-6.mp3?v=c1c6bcd0", "audio/3-7.mp3?v=2999175d", "audio/3-8.mp3?v=eaa7d0fc", "audio/4-1.mp3?v=5f8dfd0b", "audio/4-2.mp3?v=9fa744f6", "audio/4-3.mp3?v=c3d33d47", "audio/4-4.mp3?v=94cac373", "audio/4-5.mp3?v=d3803b9a", "audio/4-6.mp3?v=764899fd", "audio/4-7.mp3?v=ea8212e0", "audio/4-8.mp3?v=5f55e887", "audio/5-1.mp3?v=ce10ada7", "audio/5-2.mp3?v=ee98d6bb", "audio/5-3.mp3?v=e45c8d75", "audio/5-4.mp3?v=9af41542", "audio/5-5.mp3?v=bd4fc1e1", "audio/5-6.mp3?v=2b907e59", "audio/5-7.mp3?v=b6f7844c", "audio/5-8.mp3?v=616830da", "audio/6-1.mp3?v=9ae792ef", "audio/6-2.mp3?v=bff14467", "audio/6-3.mp3?v=ecfd5748", "audio/6-4.mp3?v=06014685", "audio/6-5.mp3?v=b853db16", "audio/6-6.mp3?v=c437c939", "audio/6-7.mp3?v=bf0fe407", "audio/6-8.mp3?v=b3fa709d", "audio/7-1.mp3?v=b1182c2f", "audio/7-2.mp3?v=2956c6fe", "audio/7-3.mp3?v=e1fc1b66", "audio/7-4.mp3?v=ebbf9048", "audio/7-5.mp3?v=67f21d84", "audio/7-6.mp3?v=c1cd3d8f", "audio/7-7.mp3?v=d4236133", "audio/7-8.mp3?v=7f22b7ce", "audio/x.mp3?v=8f2d41f4", "audio/bgm-part-1.mp3?v=15df9af4", "audio/bgm-part-2.mp3?v=36581f15", "audio/bgm-all-1.mp3?v=971c2dec", "audio/bgm-all-2.mp3?v=8f147f8a"];
const own=(n,r)=>caches.open(n).then(c=>c.match(r));
addEventListener('install',e=>e.waitUntil(caches.open(PAGE).then(async c=>{
  const r=await fetch('./?v='+V,{cache:'reload'});if(!r.ok)throw 0;await c.put('./',r);
  await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))}).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('journey-')&&x!=PAGE&&x!=SOUND).map(x=>caches.delete(x)))).then(()=>clients.claim())));
let busy=false;
addEventListener('message',e=>{if(e.data!='audio'||busy)return;busy=true;e.waitUntil((async()=>{
  const c=await caches.open(SOUND),want=new Set(AUDIO.map(u=>new URL(u,location).href));
  for(const k of await c.keys())if(!want.has(k.url))await c.delete(k);
  for(const u of AUDIO){try{if(!await c.match(u))await c.add(u)}catch{}}busy=false})())});
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  if(e.request.mode=='navigate')return e.respondWith(own(PAGE,'./').then(r=>r||fetch(e.request)));
  if(u.pathname.endsWith('.mp3'))return e.respondWith(own(SOUND,e.request).then(r=>r||fetch(e.request).then(x=>{if(x.status==200&&u.search){const y=x.clone();caches.open(SOUND).then(c=>c.put(e.request,y))}return x})));
  e.respondWith(own(PAGE,e.request).then(r=>r||fetch(e.request)));
});
