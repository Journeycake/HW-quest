// Homework help > Geography: search box finds place and people cards.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8841;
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
 const psub=async(p,k)=>{await p.click(`.sub button[data-p=${k}]`);await w(p,200)};
 const text=p=>p.textContent('#main');
 const geo=async(p,sec)=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=geography]');await w(p,900);await p.click('[data-gt=gmap]');await w(p,900);if(sec&&await p.$(`[data-gt=${sec}]`)){await p.click(`[data-gt=${sec}]`);await w(p)}};
 const cur=p=>p.evaluate(()=>{const {GG}=__geo;const r=GG.rd;return r&&!r.done?{id:r.qs[r.i],i:r.i,n:r.qs.length,mode:r.mode,set:r.set}:null});
 const tapId=async(p,id)=>{await p.evaluate(id=>{const el=[...document.querySelectorAll('.gMap [data-g],.gMap [data-o]')].find(e=>(e.dataset.g||e.dataset.o)===id);el.dispatchEvent(new MouseEvent('click',{bubbles:true}))},id);await w(p,120)};
 const rightNow=async p=>{const c=await cur(p);if(c.mode==='find'){if(c.set==='cont'){const id=await p.evaluate(()=>{const {GG,gItem}=__geo;const ct=gItem(GG.rd.qs[GG.rd.i]).ct;return GEO.world.shapes.find(s=>s.ct.includes(ct)&&s.d).id});await tapId(p,id)}else await tapId(p,c.id);await w(p,1000)}
   else{await p.click(`[data-gc="${c.id}"]`);await w(p,150);await p.click('[data-gq=next]');await w(p,150)}};
 const wrongNow=async p=>{const c=await cur(p);if(c.mode==='find'){const o=await p.evaluate(id=>__geo.gMap(__geo.GG.rd.set).shapes.find(s=>s.q&&s.id!==id&&s.d).id,c.id);await tapId(p,o)}else{const o=await p.evaluate(()=>{const {GG}=__geo;return GG.rd.choices.find(x=>x.id!==GG.rd.qs[GG.rd.i]&&!GG.rd.wrong.includes(x.id)).id});await p.click(`[data-gc="${o}"]`);await w(p,120)}};

 const A=await dev(BASE);await A.click('#tabs button[data-t=help]');await w(A);await A.click('.hSub [data-h=geography]');await w(A,900);
 check('search box shows at the top of Geography',await has(A,'.gSearch [data-gs=q]'));
 const typeQ=async q=>{await A.fill('[data-gs=q]',q);await w(A,1200)};
 await typeQ('tubman');
 check('typing a person name lists that card',(await A.$$eval('.gsCard',x=>x.map(e=>e.textContent))).some(t=>t.includes('Harriet Tubman')));
 check('focus stays in the search box while typing',await A.evaluate(()=>document.activeElement?.dataset?.gs==='q'));
 await typeQ('liliuokalani');
 check('accents and okina are ignored',(await A.$$eval('.gsCard',x=>x.map(e=>e.textContent))).some(t=>t.includes('Liliʻuokalani')));
 await typeQ('mali');
 const ms=await A.$$eval('.gsCard',x=>x.map(e=>e.textContent));
 check('place names are found too, best match first',ms.length>0&&ms[0].toLowerCase().startsWith('mali'),ms.slice(0,3));
 await A.click('.gsCard');await w(A,600);
 check('tapping a result opens its card',await A.evaluate(()=>!!document.querySelector('#gcDlg')?.open));
 await A.keyboard.press('Escape');await w(A,300);
 await typeQ('zzqx');
 check('no match says so',await has(A,'.gsNone'));
 await typeQ('a');
 check('one letter shows no results',!(await has(A,'.gsCard'))&&!(await has(A,'.gsNone')));
 await A.click('[data-gt=gmap]');await w(A,900);
 check('search box stays when switching sections',await has(A,'.gSearch [data-gs=q]'));
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
