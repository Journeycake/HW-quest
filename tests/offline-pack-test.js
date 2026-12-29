// Geography offline maps pack: download, survives updates, works offline, remove, update notice, free-space check.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8843;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R_=[];function check(name,ok,info){R_.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const dk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const T=dk(new Date()),Y=dk(new Date(Date.now()-86400000)),TM=dk(new Date(Date.now()+86400000));
const BASE={settings:{name:'Alex',updatedAt:1},rewards:[],gone:[],usage:{},days:{}};
(async()=>{const b=await chromium.launch();const pages=[];
 async function dev(seed){const c=await b.newContext({...devices['iPad Pro 11']});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(sd=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(sd&&!localStorage.getItem('hq1seeded')){localStorage.setItem('hq1',JSON.stringify(sd));localStorage.setItem('hq1seeded','1')}},seed||null);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);pages.push(p);return p}
 const w=(p,ms)=>p.waitForTimeout(ms||150);
 const has=async(p,s)=>!!(await p.$(s));
 const L=p=>p.evaluate(()=>JSON.parse(localStorage.hq1));
 const coins=p=>p.textContent('#coins').then(Number);
 const eng=async(p,sec)=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=english]');await w(p);if(sec&&await p.$(`[data-e=${sec}]`)){await p.click(`[data-e=${sec}]`);await w(p)}};
 const unlock=async p=>{await p.click('#tabs button[data-t=parent]');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await w(p,250)}};
 const G=(p,f,a)=>p.evaluate(f,a);
 const geo=async p=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=geography]');await w(p,2500)};
 const pkTxt=(p,id)=>p.textContent('#'+id);
 const until=async(p,f,ms)=>{for(let i=0;i<(ms||15000)/250;i++){if(await f())return true;await w(p,250)}return false};
 const man=JSON.parse(fs.readFileSync(path.join(root,'geo/pack.json'),'utf8'));
 check('pack list matches the map files on disk',man.files.length>=50&&man.files.every(f=>fs.existsSync(path.join(root,f.u))&&fs.statSync(path.join(root,f.u)).size===f.b)&&man.bytes===man.files.reduce((a,f)=>a+f.b,0),{n:man.files.length});
 const A=await dev(BASE);A.on('dialog',d=>d.accept());await geo(A);
 await until(A,async()=>/Download it/.test(await pkTxt(A,'pkG')));
 check('Globe offers the pack with its size',/Download it/.test(await pkTxt(A,'pkG'))&&/5\.\d MB/.test(await pkTxt(A,'pkG')),await pkTxt(A,'pkG'));
 await A.click('[data-pk=get]');
 const sawBar=await until(A,async()=>!!(await A.$('#pkG progress'))||/saved on this device/.test(await pkTxt(A,'pkG')),5000);
 check('shows progress while downloading',sawBar);
 await until(A,async()=>/saved on this device/.test(await pkTxt(A,'pkG')),30000);
 check('says it is saved when done',/saved on this device/.test(await pkTxt(A,'pkG')),await pkTxt(A,'pkG'));
 const ck=await G(A,async n=>{const c=await caches.open('hq1packc');return {k:(await c.keys()).length,ls:JSON.parse(localStorage.hq1pack||'{}')}},null);
 check('every map is in its own pack cache',ck.k===man.files.length&&ck.ls.done&&ck.ls.v===man.v,ck);
 check('pack downloads did not go into the app cache',await G(A,async()=>{const ks=await caches.keys();for(const k of ks){if(k==='hq1packc')continue;const c=await caches.open(k);if((await c.keys()).some(r=>/pk=/.test(r.url)))return false}return true}));
 /* the service worker keeps the pack when the app cache is replaced */
 await G(A,()=>navigator.serviceWorker.ready.then(()=>1));
 await A.reload();await w(A,1200);
 check('service worker is running',await G(A,()=>!!navigator.serviceWorker.controller));
 await G(A,async()=>{for(const k of await caches.keys())if(k!=='hq1packc')await caches.delete(k)});
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 check('app updates keep the pack cache',/ks\.filter\(k=>k!==C\)\.filter\(k=>k!==PACK(&&k!==DPACK)?[)&]/.test(sw)&&/PACK=C\.replace/.test(sw));
 /* offline: an era never opened before still loads, from the pack */
 await A.context().setOffline(true);
 const off=await G(A,async()=>{try{const r=await fetch('geo/hist/1492.json');const j=await r.json();return r.ok&&j.type==='Topology'}catch(e){return 'err '+e.message}});
 check('a map loads with no internet, from the pack',off===true,off);
 await A.context().setOffline(false);
 /* parent view: size + remove */
 const P=A;await unlock(P);await P.click('.sub button[data-p=family]');await w(P,400);
 await until(P,async()=>/saved on this device/.test(await pkTxt(P,'pkP')),5000);
 check('Parent > Family & data shows the pack and its size',/saved on this device \(5\.\d MB\)/.test(await pkTxt(P,'pkP'))&&await has(P,'#pkP [data-pk=rm]'));
 await P.click('#pkP [data-pk=rm]');await until(P,async()=>/Download it/.test(await pkTxt(P,'pkP')),5000);
 check('Remove deletes the pack',/Download it/.test(await pkTxt(P,'pkP'))&&await G(P,async()=>!(await caches.keys()).includes('hq1packc')||(await (await caches.open('hq1packc')).keys()).length===0)&&await G(P,()=>!localStorage.hq1pack));
 /* new maps in an update: the pack says so */
 const B=await dev(BASE);B.on('dialog',d=>d.accept());await geo(B);await until(B,async()=>/Download it/.test(await pkTxt(B,'pkG')));
 await B.click('[data-pk=get]');await until(B,async()=>/saved on this device/.test(await pkTxt(B,'pkG')),30000);
 await G(B,()=>{const o=JSON.parse(localStorage.hq1pack);o.v='older';localStorage.hq1pack=JSON.stringify(o)});
 await B.reload();await w(B,800);await geo(B);await until(B,async()=>/Update it/.test(await pkTxt(B,'pkG')),5000);
 check('offers an update when the maps change',/New maps are ready/.test(await pkTxt(B,'pkG')),await pkTxt(B,'pkG'));
 await B.click('[data-pk=get]');await until(B,async()=>/saved on this device/.test(await pkTxt(B,'pkG')),30000);
 check('updating saves the new version',await G(B,()=>JSON.parse(localStorage.hq1pack).v!=='older'&&JSON.parse(localStorage.hq1pack).done));
 /* not enough space: it says so and saves nothing */
 const C2=await dev(BASE);await geo(C2);await until(C2,async()=>/Download it/.test(await pkTxt(C2,'pkG')));
 await G(C2,()=>{navigator.storage.estimate=()=>Promise.resolve({quota:3e6,usage:1e6})});
 await C2.click('[data-pk=get]');await until(C2,async()=>/Not enough free space/.test(await pkTxt(C2,'pkG')),5000);
 check('free-space check stops the download',/Not enough free space/.test(await pkTxt(C2,'pkG'))&&await G(C2,async()=>(await (await caches.open('hq1packc')).keys()).length===0));
 await w(A,3300);
 const u=await G(B,()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.feat||{}))o[k]=(o[k]||0)+v;return o});
 check('usage counts pack downloads',u.gbsave>=1,u);
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
