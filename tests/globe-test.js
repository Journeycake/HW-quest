// Homework help > Science: write-ups (claim, evidence, reasoning), process maps, science words.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8840;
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
 const A=await dev(BASE);await geo(A);
 check('Geography opens on Globe with three sections',(await A.$$eval('.eSec button',x=>x.map(e=>e.textContent))).join('|')==='Globe|Map quizzes|Words'&&await has(A,'#gbOver'));
 check('starts on Today with today\'s countries',/Today/.test(await A.textContent('#gbYear'))&&await G(A,()=>__geo.GB.snap==='today'&&__geo.GB.data.today.length>200));
 check('slider runs 3000 BC to today, stretched toward recent times',await G(A,()=>{const {gYear}=__geo;return gYear(0)===-3000&&gYear(250)===-500&&gYear(500)===1000&&gYear(750)===1800&&gYear(1000)===9999&&gYear(990)>2010-10}));
 check('every slider stop is a whole decade',await G(A,()=>{for(let t=0;t<1000;t++){const y=__geo.gYear(t);if(y%10)return false}return true}));
 check('shows the latest map at or before the decade',await G(A,()=>{const {snapFor}=__geo;return snapFor(1950)===1945&&snapFor(1940)===1938&&snapFor(-2600)===-3000&&snapFor(2010)===2010&&snapFor(2020)==='today'&&snapFor(1490)===1400}));
 await A.evaluate(()=>{const s=document.querySelector('#gbSlider');s.value=String(__geo.gT(1950));s.dispatchEvent(new Event('input',{bubbles:true}))});await w(A,1500);
 check('label reads "1950s · showing borders from 1945"',/1950s/.test(await A.textContent('#gbYear'))&&/showing borders from 1945/.test(await A.textContent('#gbYear'))&&await G(A,()=>__geo.GB.snap===1945));
 await A.click('[data-gbera="1914"]');await w(A,1500);
 check('era button jumps to World War I borders',await G(A,()=>__geo.GB.snap===1914)&&/borders from 1914/.test(await A.textContent('#gbYear')));
 check('no border shape covers the whole globe',await G(A,()=>Object.values(__geo.GB.data).every(fs=>fs.every(f=>d3.geoArea(f)<2*Math.PI))));
 const tapAt=async(p,ll)=>{const xy=await G(p,ll=>{const P=__geo.gbProj(),q=P(ll),r=document.querySelector('#gbOver').getBoundingClientRect();return [r.left+q[0],r.top+q[1]]},ll);await p.mouse.click(xy[0],xy[1]);await w(p,600)};
 await G(A,()=>{__geo.GB.rot=[-2,-47];});await w(A,200);
 await tapAt(A,[2.35,46.5]);
 const card=await A.textContent('#gbInfo');
 check('tapping France in 1914 shows its Overview card',/France/.test(card)&&/Map from 1914/.test(card)&&/Borders/.test(card),card);
 check('the card says what country the spot is in today',/Today this spot is in France/.test(card),card);
 await A.click('[data-gbera="-500"]');await w(A,1500);await G(A,()=>{__geo.GB.rot=[-53,-32]});await tapAt(A,[53,32]);
 const c2=await A.textContent('#gbInfo');check('ancient Persia shows up in 500 BC',/Achaemenid|Persia/i.test(c2),c2);
 await A.click('[data-gbera="9999"]');await w(A,1500);await G(A,()=>{__geo.GB.rot=[51,12]});await tapAt(A,[-51,-12]);
 const c3=await A.textContent('#gbInfo');check('Today card for Brazil shows the capital',/Brazil/.test(c3)&&/Brasília/.test(c3),c3);
 check('disputed areas get stripes',await G(A,()=>!!__geo.GB.hatch&&__geo.GB.data.today.some(f=>window.GEO.world.shapes.find(s=>s.id===f.properties.id)?.dz)));
 /* gestures */
 const r0=await G(A,()=>[...__geo.GB.rot]);const box=await A.$eval('#gbOver',e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 await A.mouse.move(box.x,box.y);await A.mouse.down();await A.mouse.move(box.x+120,box.y+40,{steps:6});await A.mouse.up();await w(A,300);
 const r1=await G(A,()=>[...__geo.GB.rot]);check('dragging turns the globe',r1[0]>r0[0]+5,[r0,r1]);
 check('a drag does not pick a place',/Brazil/.test(await A.textContent('#gbInfo')));
 await A.click('[data-gbx=in]');await w(A,200);check('+ zooms in',await G(A,()=>__geo.GB.k>1.4));
 const pk=await G(A,()=>{const c=document.querySelector('#gbOver'),r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;const ev=(t,id,x,y)=>(t==='pointerdown'?c:document).dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true,pointerType:'touch'}));
   const k0=__geo.GB.k;ev('pointerdown',1,cx-30,cy);ev('pointerdown',2,cx+30,cy);for(let i=1;i<=5;i++){ev('pointermove',1,cx-30-i*15,cy);ev('pointermove',2,cx+30+i*15,cy)}ev('pointerup',1,cx,cy);ev('pointerup',2,cx,cy);return [k0,__geo.GB.k]});
 check('pinch zooms the globe',pk[1]>pk[0]*2,pk);
 await A.click('[data-gbx=reset]');await w(A,200);check('reset view',await G(A,()=>__geo.GB.k===1));
 await A.click('[data-gbx=flat]');await w(A,400);check('flat map toggle',await G(A,()=>__geo.GB.flat)&&(await A.textContent('[data-gbx=flat]'))==='Globe');
 await G(A,()=>{__geo.GB.k=1;__geo.GB.tx=0;__geo.GB.ty=0});await tapAt(A,[-100,40]);check('tap works on the flat map too',/United States/.test(await A.textContent('#gbInfo')));
 await A.click('[data-gbx=flat]');await w(A,300);
 /* play */
 await A.evaluate(()=>{const s=document.querySelector('#gbSlider');s.value=String(__geo.gT(1900));s.dispatchEvent(new Event('input',{bubbles:true}))});await w(A,1200);await A.click('[data-gbx=play]');await w(A,400);
 check('play steps to the next map',await G(A,()=>__geo.GB.snap===1914||__geo.GB.year===1914));
 await w(A,1700);check('and keeps going',await G(A,()=>__geo.GB.year===1920));
 await A.click('[data-gbx=play]');await w(A,1800);check('pause stops it',await G(A,()=>__geo.GB.year===1920));
 await A.click('[data-pk=get]');for(let i=0;i<40&&!/saved on this device/.test(await A.textContent('#pkG'));i++)await w(A,250);check('save every era for offline (offline maps pack)',/saved on this device/.test(await A.textContent('#pkG')));
 const P=await dev(BASE);await unlock(P);await P.click('.sub button[data-p=kids]');await w(P,200);
 check('parent can hide the Globe',await has(P,'input[name=hs][value=gglobe]'));
 await A.waitForTimeout(3300);
 const u=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.feat||{}))o[k]=(o[k]||0)+v;return o});
 check('usage counts globe features',u.gbtap>=1&&u.gbera>=1&&u.gbplay>=1&&u.gbsave>=1,u);
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
