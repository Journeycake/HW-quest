// Things that must not get lost: a sprint across midnight or a reload, ticked steps after a sync, one kid's settings, and the data behind a restore.
process.env.TZ='America/Chicago';
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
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
  p.unlock=async()=>{await p.tab('parent');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(200)}};
  p.sub=async k=>{await p.unlock();await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(120)};return p}
 const add=async(p,n)=>{await p.click('.subPick button[data-s=Math]');await p.selectOption('#fCh',String(n));await p.click('#addF button.go');await p.waitForTimeout(150);await p.click('[data-a=sprint]');await p.waitForTimeout(150)};
 const on=p=>p.$eval('#ov',e=>e.classList.contains('on'));

 // ---- a sprint across midnight ----
 const A=await dev(base(),{time:new Date('2027-01-12T23:50:00-06:00')});await add(A,1);
 await A.clock.fastForward(15*60000+1000);await A.waitForTimeout(200);await A.click('#td');await A.click('[data-rate="3"]');await A.waitForTimeout(200);
 const da=(await A.S()).days;check('a sprint past midnight pays on the day it started',da['2027-01-12'].quests[0].done===1&&await A.textContent('#coins')==='8',da);
 // ---- a reload during a sprint ----
 const B=await dev(base(),{time:new Date('2027-01-12T17:00:00-06:00')});await add(B,2);await B.clock.fastForward(5*60000);await B.reload();await B.waitForTimeout(600);
 check('a reload keeps the running sprint',await on(B)&&/^(9:5|10:0)/.test(await B.textContent('#tt')),await B.textContent('#ov'));
 await B.click('#tp');await B.reload();await B.waitForTimeout(600);check('and a paused one stays paused',await B.textContent('#tp')==='Resume');
 await B.click('#tp');await B.clock.fastForward(20*60000);await B.waitForTimeout(200);await B.reload();await B.waitForTimeout(600);
 check('one that ended asks if the chunk is done',/Time's up/.test(await B.textContent('#ov')));
 await B.click('#td');await B.click('[data-rate="3"]');await B.waitForTimeout(200);await B.reload();await B.waitForTimeout(600);
 check('a paid sprint does not come back',!(await on(B))&&(await B.S()).days['2027-01-12'].quests[0].done===1);
 // ---- steps and sync ----
 const q={id:'q1',c:1,subject:'Math',task:'w',chunks:1,kid:'k0',done:0,sprints:[],steps:[{t:'one'},{t:'two'}]};
 const C=await dev(base({days:{[dk()]:{key:dk(),quests:[q],events:[]}}}));await C.sub('family');await C.click('[data-a=syncNew]');await C.waitForTimeout(700);await C.tab('quests');
 const steps=async()=>(await C.S()).days[dk()].quests[0].steps.map(x=>x.d||0).join();
 await C.click('.qstep[data-i="0"]');await C.waitForTimeout(2500);check('a ticked step stays ticked after a sync',await steps()==='1,0',await steps());
 await C.click('.qstep[data-i="0"]');await C.waitForTimeout(2500);check('and an unticked one stays unticked',await steps()==='0,0',await steps());
 // ---- each kid's own settings ----
 const kids=[{id:'k0',name:'Ann',c:0,updatedAt:1},{id:'k2',name:'Ben',c:2,updatedAt:1,set:{sprint:25,brk:6,goal:40},tools:{steps:true}}];
 const D=await dev(base({settings:{goal:20},kids}),{kid:'k2'});await D.sub('family');await D.click('[data-a=uToggle]');await D.waitForTimeout(150);
 check('pausing stats changes no other setting',(await D.S()).settings.goal===20&&(await D.S()).settings.track===false,(await D.S()).settings);
 await D.sub('kids');await D.click('[data-a=delKid][data-k=k0]');await D.fill('#pinIn','1234');await D.click('#pinOk');await D.waitForTimeout(200);await D.tab('quests');
 check('the last kid left keeps their own goal and tools',/\/ 40/.test(await D.textContent('.goal b'))&&!!(await D.$('#fSteps')),await D.textContent('.goal b'));
 // ---- restore ----
 const E=await dev(base({settings:{goal:33},days:{[dk(-1)]:{key:dk(-1),quests:[],events:[{id:'g',at:1,kind:'x',label:'l',pts:9,kid:'k0'}]}}}));
 const rest=async o=>{await E.sub('family');await E.fill('#restIn',JSON.stringify(o));await E.click('#restF button');await E.waitForTimeout(250)};
 await rest({v:1,days:{},rewards:[]});check('an empty code is refused',await E.textContent('#coins')==='9');
 await rest({v:1,...base({days:{[dk(-1)]:{key:dk(-1),quests:[null],events:[null,{id:'h',at:1,kind:'x',label:'l',pts:4,kid:'k0'}]}}})});
 check('damaged entries are left out and counted',/2 damaged entries/.test(await E.textContent('#toast'))&&await E.textContent('#coins')==='4',await E.textContent('#toast'));
 await E.reload();await E.waitForTimeout(700);for(const t of ['quests','shop','progress'])await E.tab(t);await E.sub('family');await E.click('[data-a=undoRest]');await E.waitForTimeout(200);
 check('Undo brings the earlier data back',await E.textContent('#coins')==='9'&&(await E.S()).settings.goal===33);
 check('no page errors',!errs.length,errs);
 console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R.join('\n'));console.log('CRASH',e);process.exit(1)});
