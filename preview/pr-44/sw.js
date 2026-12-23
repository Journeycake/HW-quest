const C='pr44-hq-v44';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','math/engine.js','math/library.js','math/library2.js','math/glossary.js','math/uses.js','math/examples.js','math/semantic.js','math/embeddings.json','geo/maps.js','geo/flags.js','geo/today.json','geo/cards.js','history/lessons.js','ef/bank.js','geo/earth-4096.jpg','geo/lib/d3-array.min.js','geo/lib/d3-geo.min.js','geo/lib/topojson-client.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('pr44-')).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
