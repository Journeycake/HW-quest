// Streaks when the goal or the time zone changes, a full device, backups and the PIN, and the parent panel's locks.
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
 async function dev(seed,o={}){const c=await b.newContext({...devices['iPad Pro 11'],permissions:['clipboard-read','clipboard-write'],timezoneId:o.tz||'America/Chicago'});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:'{}'})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(([s,k])=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(!localStorage.getItem('seeded')){localStorage.setItem('hq1',JSON.stringify(s));if(k)localStorage.setItem('hq1kid',k);localStorage.setItem('hq1tour','1');localStorage.setItem('seeded','1')}},[seed,o.kid||null]);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));if(o.time)await p.clock.install({time:o.time});await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(700);
  p.S=()=>p.evaluate(()=>JSON.parse(localStorage.hq1));p.tab=t=>p.click(`#tabs button[data-t=${t}]`);
  p.unlock=async()=>{await p.tab('parent');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(200)}};
  p.sub=async k=>{await p.unlock();await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(120)};return p}
 const join=async(A,B)=>{await A.sub('family');await A.click('[data-a=syncNew]');await A.waitForTimeout(700);if(!B)return;const code=JSON.parse(await A.evaluate(()=>localStorage.hq1sync)).code;
  await B.sub('family');await B.fill('#joinIn',code);await B.click('#joinF button:not([type=button])');await B.waitForTimeout(900)};
 const off=(v,...ps)=>Promise.all(ps.map(p=>p.context().setOffline(v)));
 const sync=async(...ps)=>{for(let i=0;i<2;i++)for(const p of ps){await p.sub('family');await p.click('[data-a=syncNow]');await p.waitForTimeout(600)}};
 const Q=(id,x={})=>({id,c:1,subject:'Math',task:'w',chunks:1,kid:'k0',done:1,sprints:[],...x}),day=(k,quests,events=[])=>({[k]:{key:k,quests,events}});
 const rc={on:true,goals:[{id:'g1',t:'Raised hand',p:5}]},young=()=>base({settings:{updatedAt:0}});
 const E=(id,pts,kid='k0',at=Date.now()-864e5)=>({id,at,kind:'x',label:'l',pts,kid}),work=(ks,pts=25,kid='k0')=>Object.assign({},...ks.map(k=>day(k,[Q('q'+k+kid,{kid})],[E('e'+k+kid,pts,kid)])));
 const streak=p=>p.textContent('#streak').then(x=>parseInt(x)),goal=async(p,n)=>{await p.sub('settings');await p.fill('#sGoal',String(n));await p.click('.saveBar button');await p.waitForTimeout(250)};
 const four=()=>work([dk(-1),dk(-2),dk(-3),dk(-4)]);
 const parts={
 // ---- a new daily goal counts from today ----
 async goal(){const A=await dev(base({settings:{goal:20},days:four()})),B=await dev(young());await join(A,B);check('4 good days make a streak of 4',await streak(A)===4,await streak(A));
  await goal(A,30);check('a higher goal keeps the streak',await streak(A)===4,await streak(A));await goal(A,40);await goal(A,10);check('and so do two more changes the same day',await streak(A)===4,await streak(A));
  await A.reload();await A.waitForTimeout(600);await sync(A,B);check('also after a reload and on the other device',await streak(A)===4&&await streak(B)===4,[await streak(A),await streak(B)]);
  const C=await dev(base({settings:{goal:30},days:four()}));await goal(C,20);check('a lower goal does not turn missed days into good ones',await streak(C)===0,await streak(C))},
 async kids(){const kids=[{id:'k0',name:'Ann',c:0,updatedAt:1},{id:'k2',name:'Ben',c:2,updatedAt:1}],d={};for(const n of [-1,-2,-3])Object.assign(d,day(dk(n),[Q('a'+n),Q('b'+n,{kid:'k2'})],[E('x'+n,25),E('y'+n,25,'k2')]));
  const A=await dev(base({settings:{goal:20,kids},kids,days:d}),{kid:'k2'});await goal(A,40);check("one kid's new goal keeps that kid's streak",await streak(A)===3,await streak(A));const s=await A.S();check("and leaves the other kid's goal alone",!s.kids.find(k=>k.id==='k0').gh&&!s.settings.gh);
  await A.sub('kids');await A.click('[data-a=delKid][data-k=k0]');await A.fill('#pinIn','1234');await A.click('#pinOk');await A.waitForTimeout(250);check('the last kid left keeps the streak too',await streak(A)===3,await streak(A))},
 // ---- dates ----
 async trip(){const now='2027-01-12T20:00:00-06:00',t=Date.parse(now),ks=['2027-01-11','2027-01-12','2027-01-13'],mk=at=>dev(base({days:Object.assign({},...ks.map((k,i)=>day(k,[Q('q'+k)],[E('e'+k,25,'k0',at(i))])))}),{time:new Date(now),tz:'Pacific/Honolulu'});
  const A=await mk(i=>t-(3-i)*36e5);check('a trip west keeps the streak',await streak(A)===3&&!Object.values((await A.S()).days).some(d=>d.clock),await streak(A));
  const B=await mk(i=>t+(i-1)*864e5);check('a day with times that are still to come is marked',!!(await B.S()).days['2027-01-13'].clock)},
 // ---- the device's main storage is full ----
 async full(){const A=await dev(base()),open=async()=>{await A.tab('help');await A.click('.hSub [data-h=english]');await A.click('[data-e=write]');await A.waitForTimeout(200)};
  await A.context().addInitScript(()=>{if(!sessionStorage.free)Storage.prototype.setItem=(o=>function(k,v){if(this===sessionStorage)return o.call(this,k,v);throw new DOMException('full','QuotaExceededError')})(Storage.prototype.setItem)});await A.reload();await A.waitForTimeout(700);
  await open();await A.click('[data-w=pick]');await A.fill('#wDump','Dogs help people. They guard homes!\nThey play');await A.waitForTimeout(700);await A.reload();await A.waitForTimeout(900);await open();
  check('writing is kept when the main storage is full',/Dogs help/.test(await A.inputValue('#wDump').catch(()=>'')));await A.evaluate(()=>{sessionStorage.free=1});await A.reload();await A.waitForTimeout(900);
  check('and moves back once there is room',await A.evaluate(()=>Object.keys(localStorage).some(k=>/^hq1write/.test(k)&&localStorage[k].includes('Dogs help'))));
  await open();await A.click('[data-w=step][data-t=plan]');const n=await A.$$eval('[data-w=idea]',e=>e.map(x=>x.textContent));check('ideas split at sentences and lines',n.join('|')==='Dogs help people.|They guard homes!|They play',n)},
 // ---- backup and PIN ----
 async backup(){const A=await dev(base({settings:{goal:33,pinAt:5}}));await A.sub('settings');await A.fill('#sPin','8642');await A.click('.saveBar button');await A.waitForTimeout(300);await A.click('[data-rc=close]');await A.sub('family');await A.click('[data-a=backup]');await A.waitForTimeout(200);const c=await A.evaluate(()=>navigator.clipboard.readText());
  check('the backup code leaves out the PIN',!c.includes('8642')&&JSON.parse(c).settings.goal===33);await A.fill('#restIn',c);await A.click('#restF button');await A.waitForTimeout(300);const s=(await A.S()).settings;check('restoring it keeps the PIN and recovery code',s.pin==='8642'&&!!s.rec&&s.goal===33,s);
  const F=await dev(base({settings:{pin:'1234',goal:21,updatedAt:5}}));await join(F);await F.sub('settings');await F.fill('#sPin','9753');await F.click('.saveBar button');await F.waitForTimeout(300);await F.click('[data-rc=close]');await sync(F);await F.sub('family');await F.click('[data-a=backup]');await F.waitForTimeout(200);const c2=await F.evaluate(()=>navigator.clipboard.readText());
  const G=await dev(base());await G.sub('family');await G.fill('#restIn',c2);await G.click('#restF button');await G.waitForSelector('#askDlg [data-v=join]');await G.click('#askDlg [data-v=join]');await G.waitForTimeout(2000);await F.waitForTimeout(200);await sync(F);
  check('a new device that joins from a backup gets the family PIN',String((await G.S()).settings.pin)==='9753'&&(await F.S()).settings.pin==='9753',[(await G.S()).settings.pin,(await F.S()).settings.pin])},
 // ---- the parent panel ----
 async panel(){const A=await dev(base({rewards:[{id:'a',name:'One',cost:5,tier:'Small',updatedAt:1},{id:'b',name:'Two',cost:9,tier:'Small',updatedAt:1}],days:day(dk(-1),[],[E('e',60)])}),{time:new Date()});
  await A.tab('shop');await A.evaluate(()=>{for(const x of document.querySelectorAll('[data-a=buy]'))x.click()});await A.fill('#pinIn','1234');await A.click('#pinOk');await A.waitForTimeout(300);check('one PIN approves one trade',await A.textContent('#coins')==='55',await A.textContent('#coins'));
  await A.unlock();await A.click('[data-a=newPin]');await A.fill('#np1','97');await A.clock.fastForward(60000);await A.waitForTimeout(100);check('choosing a PIN stays open for a minute',await A.isVisible('#npF'));
  await A.clock.fastForward(3*60000);await A.clock.runFor(6000);await A.waitForTimeout(200);check('left alone, it closes and the panel locks',!(await A.isVisible('#npF'))&&!(await A.$('.sub')));
  await A.unlock();await A.click('[data-a=newPin]');await A.fill('#np1','9753');await A.fill('#np2','9753');await A.click('#npF .go');await A.waitForSelector('.recCode');await A.clock.fastForward(5*60000);await A.clock.runFor(6000);check('a recovery code stays up until it is saved',await A.isVisible('.recCode'))}};
 const only=process.argv.slice(2),res=await Promise.allSettled(Object.entries(parts).filter(([k])=>!only.length||only.includes(k)).map(([k,f])=>f().catch(e=>{throw k+' '+e})));for(const r of res)if(r.status==='rejected')check('finished',false,String(r.reason).slice(0,300));
 check('no page errors',!errs.length,errs);
 console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R.join('\n'));console.log('CRASH',e);process.exit(1)});
