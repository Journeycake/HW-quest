const C='pr68-hq-v59';
const PACK=C.replace(/hq-v\d+$/,'')+'hq1packc',DPACK=C.replace(/hq-v\d+$/,'')+'hq1dictc'; // the offline maps pack (geo/pack.json) and the full dictionary (dict/pack.json): kept across app updates, filled and removed by the app (test copies get their own prefix)
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','math/engine.js','math/library.js','math/library2.js','math/glossary.js','math/uses.js','math/examples.js','math/semantic.js','math/embeddings.json','geo/maps.js','geo/flags.js','geo/today.json','geo/cards.js','history/lessons.js','dict/school.js','ef/bank.js','fling/limits.js?v=3','fling/shop.js?v=1','fling/cover.jpg?v=1','geo/earth-4096.jpg','geo/lib/d3-array.min.js','geo/lib/d3-geo.min.js','geo/lib/topojson-client.min.js'];
const OWN=new Set(FILES.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('pr68-')).filter(k=>k!==PACK&&k!==DPACK&&k.startsWith(C.replace(/\d+$/,''))).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.searchParams.has('pk'))return; // the app downloading the pack: straight to the network, not into the app cache
  const pk=/\/geo\/(hist\/[^/]+|today)\.json$/.test(u.pathname)?PACK:/\/dict\/full\/[^/]+\.json$/.test(u.pathname)?DPACK:null;
  if(pk){
    e.respondWith(caches.open(pk).then(c=>c.match(e.request,{ignoreSearch:true})).then(hit=>hit||caches.match(e.request).then(h2=>{
      const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>h2);
      return h2||net})));
    return}
  // the app's own files change only as a set, when a new version has downloaded completely (install above)
  const own=OWN.has(u.href);
  e.respondWith(caches.open(C).then(c=>c.match(e.request).then(hit=>{
    if(hit&&own)return hit;
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();c.put(e.request,cp).catch(()=>{})}return r});
    if(!hit)return net;net.catch(()=>{});return hit})));
});
