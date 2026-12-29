// Family data that must come out right: the same change on two devices, two windows, a restore, and a large family.
process.env.TZ='America/Chicago';
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(a.p_blob.length>3000000)throw 'data too large';if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const dk=(n=0)=>{const d=new Date(Date.now()+n*864e5);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const base=(x={})=>({settings:{name:'Alex',pin:'1234',updatedAt:1,...x.settings},rewards:x.rewards||[],days:x.days||{},gone:[],usage:{},kids:x.kids||[],decks:[],ef:[]});
(async()=>{const b=await chromium.launch(),errs=[];
 async function dev(seed,o={}){const c=await b.newContext({...devices['iPad Pro 11'],timezoneId:'America/Chicago'});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:'{}'})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(([s,k])=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(!localStorage.getItem('seeded')){localStorage.setItem('hq1',JSON.stringify(s));if(k)localStorage.setItem('hq1kid',k);localStorage.setItem('hq1tour','1');localStorage.setItem('seeded','1')}},[seed,o.kid||null]);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));if(o.time)await p.clock.install({time:o.time});await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(700);
  p.S=()=>p.evaluate(()=>JSON.parse(localStorage.hq1));p.tab=t=>p.click(`#tabs button[data-t=${t}]`);
  p.unlock=async()=>{await p.tab('parent');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn',(await p.S()).settings.pin);await p.click('#pinOk');await p.waitForTimeout(200)}};
  p.sub=async k=>{await p.unlock();await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(120)};return p}
 const join=async(A,B)=>{await A.sub('family');await A.click('[data-a=syncNew]');await A.waitForTimeout(700);if(!B)return;const code=JSON.parse(await A.evaluate(()=>localStorage.hq1sync)).code;
  await B.sub('family');await B.fill('#joinIn',code);await B.click('#joinF button:not([type=button])');await B.waitForTimeout(900)};
 const off=(v,...ps)=>Promise.all(ps.map(p=>p.context().setOffline(v)));
 const sync=async(...ps)=>{for(let i=0;i<2;i++)for(const p of ps){await p.sub('family');await p.click('[data-a=syncNow]');await p.waitForTimeout(600)}};
 const Q=(id,x={})=>({id,c:1,subject:'Math',task:'w',chunks:1,kid:'k0',done:1,sprints:[],...x}),day=(k,quests,events=[])=>({[k]:{key:k,quests,events}});
 const rc={on:true,goals:[{id:'g1',t:'Raised hand',p:5}]},young=()=>base({settings:{updatedAt:0}});
 const parts={
 // ---- the same thing done on two devices while offline ----
 async devices(){const A=await dev(base({settings:{rc,goal:20},days:day(dk(-1),[Q('q1')])})),B=await dev(young());await join(A,B);await off(true,A,B);
  for(const p of [A,B]){await p.sub('today');await p.click('[data-a=tin]');await p.waitForTimeout(150);await p.click('[data-a=rc][data-m=y]');await p.waitForTimeout(150)}
  await A.sub('settings');await A.fill('#sPin','7777');await A.click('.saveBar button');await A.waitForTimeout(300);await A.click('[data-rc=close]');await B.sub('settings');await B.fill('#sGoal','35');await B.click('.saveBar button');await B.waitForTimeout(300);
  await off(false,A,B);await sync(A,B);const ev=k=>async p=>Object.values((await p.S()).days).flatMap(d=>d.events).filter(e=>e.kind===k).reduce((n,e)=>n+e.pts,0);
  for(const [p,n] of [[A,'first'],[B,'second']]){const s=(await p.S()).settings;check(`${n} device: turned-in points count once`,await ev('turnin')(p)===3,await ev('turnin')(p));check(`${n} device: school goal points count once`,await ev('rc')(p)===5,await ev('rc')(p));
   check(`${n} device: both settings changes are kept`,s.pin==='7777'&&s.goal===35,s)}},
 // ---- Far Flung's credits: the same quest confirmed, and the same thing bought, on two devices while offline ----
 async credits(){const A=await dev(base({days:day(dk(-1),[Q('q1')])})),B=await dev(young()),shop=p=>p.evaluate(()=>HQGAME.shop());await join(A,B);await off(true,A,B);for(const p of [A,B]){await p.sub('today');await p.click('[data-a=qok]');await p.waitForTimeout(150)}await off(false,A,B);await sync(A,B);
  for(const [p,n] of [[A,'first'],[B,'second']])check(`${n} device: a quest confirmed twice earns credits once`,(await shop(p)).credits===3,await shop(p));
  await off(true,A,B);for(const p of [A,B])await p.evaluate(()=>HQGAME.buy('power'));await off(false,A,B);await sync(A,B);
  for(const [p,n] of [[A,'first'],[B,'second']]){const w=await shop(p);check(`${n} device: the same step bought twice is charged once`,w.credits===1&&w.own.power===1,w)}},
 // ---- the app open in two windows ----
 async windows(){const A=await dev(base()),B=await A.context().newPage();await B.goto(A.url());await B.waitForTimeout(700);
  for(const [p,s] of [[A,'Math'],[B,'Science']]){await p.click(`.subPick button[data-s=${s}]`);await p.click('#addF button.go');await p.waitForTimeout(300)}
  await B.reload();await B.waitForTimeout(600);const n=await B.evaluate(()=>Object.values(JSON.parse(localStorage.hq1).days).flatMap(d=>d.quests).length);check('quests added in two windows are both kept',n===2,n)},
 // ---- restore ----
 async restore(){const rw=(id,name)=>({id,name,cost:5,tier:'Small',updatedAt:1});const A=await dev(base({settings:{goal:20},rewards:[rw('old','Old one')]}));await join(A);
  const bk={v:1,...base({settings:{goal:44},rewards:[rw('new','From backup')]})},go=async(o,...v)=>{await A.sub('family');await A.fill('#restIn',JSON.stringify(o));await A.click('#restF button');for(const x of v){await A.waitForSelector(`#askDlg [data-v=${x}]`);await A.click(`#askDlg [data-v=${x}]`)}await A.waitForTimeout(2500)};
  const names=async()=>(await A.S()).rewards.map(r=>r.name).sort().join();await go(bk,'merge');check('restore can add to the family data',await names()==='From backup,Old one',await names());
  await go(bk,'replace');check('or replace it, also after a sync',await names()==='From backup'&&(await A.S()).settings.goal===44,await names());
  await A.click('[data-a=undoRest]');await A.waitForTimeout(2500);check('and Undo brings the family data back',await names()==='From backup,Old one',await names());
  const own=await A.evaluate(()=>localStorage.hq1sync);const other=await dev(base());await join(other);const code=JSON.parse(await other.evaluate(()=>localStorage.hq1sync)).code;
  await go({...bk,sync:{code}},'keep','replace');check('a different family code is not used unless chosen',JSON.parse(await A.evaluate(()=>localStorage.hq1sync)).code===JSON.parse(own).code)},
 // ---- a big family ----
 async big(){const o={};let n=0;const id=()=>crypto.randomBytes(5).toString('hex');for(let i=1;i<=250;i++){const q=[],e=[];for(let k=0;k<3;k++)for(let j=0;j<4;j++){const i1=id(),kid=k?'k'+k:'k0';q.push(Q(i1,{kid,task:'page 42, odd problems',turned:'yes',packed:true,sprints:[{at:i*1e7+j,rate:2,checked:true}]}));for(let z=0;z<7;z++)e.push({id:id(),at:i*1e7+z,kind:'sprint',label:'Math: sprint 1 done',pts:3,qid:i1,kid})}Object.assign(o,day(dk(-i),q,e));n+=q.length}
  const kids=['k0','k1','k2'].map((id,c)=>({id,name:'Kid'+c,c,updatedAt:1})),A=await dev(base({kids,settings:{kids},days:o})),B=await dev(young());await join(A,B);await B.waitForTimeout(1500);
  check('a large family still syncs',/Synced/.test(await A.textContent('#sync')),await A.textContent('#sync'));const m=Object.values((await B.S()).days).flatMap(d=>d.quests).length;check('and arrives complete on the second device',m===n,[m,n])},
 // ---- smaller ones ----
 async small(){const A=await dev(base({days:day(dk(-1),[Q('q1',{sprints:[{at:Date.now()-864e5,rate:2}]})])}));await A.sub('today');check('a self-check from yesterday can still be reviewed',!!(await A.$('[data-a=chk]'))||/self-check/i.test(await A.textContent('#main')));
  for(const [v,ok] of [['12',false],['abcd',false],['1234',true],['5678',true]]){await A.sub('settings');await A.fill('#sPin',v);await A.click('.saveBar button');await A.waitForTimeout(250);const pin=(await A.S()).settings.pin;check(`PIN ${v}: ${ok?'saved':'not saved'}`,(pin===v)===ok,pin);if(await A.isVisible('[data-rc=close]'))await A.click('[data-rc=close]')}
  await A.tab('help');await A.click('.hSub [data-h=math]');await A.fill('#mSearch','2 1/4 / 3/8');await A.waitForTimeout(500);check('a spaced slash finds dividing fractions',/divid.*frac/i.test(await A.textContent('#mRes .mItem b')))}};
 const res=await Promise.allSettled(Object.values(parts).map(f=>f()));res.forEach((r,i)=>{if(r.status==='rejected')check(Object.keys(parts)[i]+' finished',false,String(r.reason).slice(0,300))});
 check('no page errors',!errs.length,errs);
 console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R.join('\n'));console.log('CRASH',e);process.exit(1)});
