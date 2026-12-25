/* 先把頁面存起來，旁白在背景慢慢存，存完沒網路也能聽。
   只讀自己的存檔（journey- 開頭），不碰同網站其他工具的存檔。 */
const V='5689d7bc53',PAGE='journey-page-'+V,SOUND='journey-sound',CORE=['manifest.webmanifest','icon-192.png','apple-touch-icon.png'],AUDIO=["audio/1-1.mp3?v=c8fc8aa2", "audio/1-2.mp3?v=8b2929d2", "audio/1-3.mp3?v=0cb9b928", "audio/1-4.mp3?v=7d916fc7", "audio/1-5.mp3?v=eee90ec5", "audio/1-6.mp3?v=f75ef3d4", "audio/1-7.mp3?v=b70a4f4e", "audio/1-8.mp3?v=a7c90455", "audio/2-1.mp3?v=084e1680", "audio/2-2.mp3?v=88206cc6", "audio/2-3.mp3?v=de15d42f", "audio/2-4.mp3?v=16654edd", "audio/2-5.mp3?v=f2fa83a9", "audio/2-6.mp3?v=a36de435", "audio/2-7.mp3?v=b045f892", "audio/2-8.mp3?v=2f0c0b2e", "audio/3-1.mp3?v=b00d9e69", "audio/3-2.mp3?v=a2c2fc24", "audio/3-3.mp3?v=0d7f4525", "audio/3-4.mp3?v=9b809f81", "audio/3-5.mp3?v=acd164c8", "audio/3-6.mp3?v=4e2275fc", "audio/3-7.mp3?v=842d9b2e", "audio/3-8.mp3?v=43003d44", "audio/4-1.mp3?v=781b024c", "audio/4-2.mp3?v=aaad0505", "audio/4-3.mp3?v=603d7dc6", "audio/4-4.mp3?v=13f72001", "audio/4-5.mp3?v=fd34466a", "audio/4-6.mp3?v=d60521a4", "audio/4-7.mp3?v=c2994bca", "audio/4-8.mp3?v=154914fe", "audio/5-1.mp3?v=ed719ce0", "audio/5-2.mp3?v=ece8e4ee", "audio/5-3.mp3?v=0d2ea316", "audio/5-4.mp3?v=21318e8b", "audio/5-5.mp3?v=96ceddff", "audio/5-6.mp3?v=286989cb", "audio/5-7.mp3?v=ab9e8b13", "audio/5-8.mp3?v=76e458e6", "audio/6-1.mp3?v=eddcd9f3", "audio/6-2.mp3?v=cd665a48", "audio/6-3.mp3?v=184fc84b", "audio/6-4.mp3?v=7cf3920c", "audio/6-5.mp3?v=f5bc83d9", "audio/6-6.mp3?v=e0e5b750", "audio/6-7.mp3?v=88b55244", "audio/6-8.mp3?v=d4b7ae8c", "audio/7-1.mp3?v=17635d90", "audio/7-2.mp3?v=41b5bedb", "audio/7-3.mp3?v=6d5b36f7", "audio/7-4.mp3?v=aa755adf", "audio/7-5.mp3?v=e8a80d46", "audio/7-6.mp3?v=c5cd6d18", "audio/7-7.mp3?v=9ce97004", "audio/7-8.mp3?v=807331d5", "audio/x.mp3?v=8f2d41f4", "audio/bgm-all-1.mp3?v=62e00f50", "audio/bgm-all-2.mp3?v=10454798"];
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
