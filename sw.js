const C='hq-v81';
const PACK=C.replace(/hq-v\d+$/,'')+'hq1packc',DPACK=C.replace(/hq-v\d+$/,'')+'hq1dictc'; // the offline maps pack (geo/pack.json) and the full dictionary (dict/pack.json): kept across app updates, filled and removed by the app (test copies get their own prefix)
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','math/engine.js','math/library.js','math/library2.js','math/glossary.js','math/uses.js','math/examples.js','math/harder.js','math/semantic.js','math/embeddings.json','geo/maps.js','geo/flags.js','geo/today.json','geo/cards.js','geo/more.js','history/lessons.js','dict/school.js','ef/bank.js','fling/limits.js?v=7','fling/shop.js?v=8','fling/cover.jpg?v=1','dolphin/cover.jpg?v=2','geo/earth-4096.jpg','geo/lib/d3-array.min.js','geo/lib/d3-geo.min.js','geo/lib/topojson-client.min.js'];
const HOME=self.registration.scope,OWN=new Set(FILES.map(f=>new URL(f,HOME).href));
const bare=u=>u.origin+u.pathname;
// what may be saved: the app's own folder, as it is or with a version number (?v=8), and the fonts. Any other words after a ? are never saved
const keep=u=>u.href.startsWith(HOME)?!u.search||/^\?v=\d+$/.test(u.search):/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
// one version of a file at a time
const put=(c,u,r)=>c.put(u.href,r).then(()=>u.search&&u.href.startsWith(HOME)?c.keys().then(ks=>Promise.all(ks.filter(k=>{const x=new URL(k.url);return bare(x)===bare(u)&&x.search!==u.search&&!OWN.has(x.href)}).map(k=>c.delete(k)))):0).catch(()=>{});
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).filter(k=>k!==PACK&&k!==DPACK&&k.startsWith(C.replace(/\d+$/,''))).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.searchParams.has('pk'))return; // the app downloading the pack: straight to the network, not into the app cache
  const pk=/\/geo\/(hist\/[^/]+|today)\.json$/.test(u.pathname)?PACK:/\/dict\/full\/[^/]+\.json$/.test(u.pathname)?DPACK:null;
  if(pk){
    e.respondWith(caches.open(pk).then(c=>c.match(e.request,{ignoreSearch:true})).then(hit=>hit||caches.match(bare(u)).then(h2=>{
      const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(bare(u),cp))}return r}).catch(()=>h2);
      return h2||net})));
    return}
  // the app's own files change only as a set, when a new version has downloaded completely (install above)
  // a link that adds words after the ? opens the same saved file
  const key=OWN.has(u.href)?u.href:OWN.has(bare(u))?(e.request.mode==='navigate'?HOME:bare(u)):'',own=!!key,ok=own||keep(u);
  e.respondWith(caches.open(C).then(c=>c.match(own?key:e.request).then(hit=>{
    if(hit&&own)return hit;
    const net=fetch(e.request).then(r=>{if(ok&&r&&(r.ok||r.type==='opaque'))put(c,own?new URL(key):u,r.clone());return r});
    if(!hit)return ok?net:net.catch(x=>c.match(bare(u),{ignoreSearch:true}).then(o=>{if(o)return o;throw x}));
    net.catch(()=>{});return hit})));
});
