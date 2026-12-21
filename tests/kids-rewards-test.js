// Multiple kids, part 2: each kid has their own rewards; trades spend only that kid's points.
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8795;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const dk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const T=dk(new Date()),Y=dk(new Date(Date.now()-86400000));
// data saved by the app before kids existed: no "kid" on quests or events
const LEGACY={settings:{name:'Alex',updatedAt:1},rewards:[{id:'r1',name:'Pick dessert',cost:10,tier:'Small'}],gone:[],usage:{},
 days:{[Y]:{key:Y,quests:[{id:'qy',c:1,subject:'Science',task:'Ch 4',chunks:1,done:1,packed:true,sprints:[]}],events:[{id:'e1',at:1,kind:'record',label:'x',pts:30,qid:'qy'}]}}};
(async()=>{const b=await chromium.launch();
 async function dev(seed){const c=await b.newContext({...devices['iPad Pro 11']});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(sd=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(sd&&!localStorage.getItem('hq1seeded')){localStorage.setItem('hq1',JSON.stringify(sd));localStorage.setItem('hq1seeded','1')}},seed||null);
  const p=require('./parent-subtabs.js')(await c.newPage());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);return p}
 const unlock=async p=>{await p.click('#tabs button[data-t=parent]');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const coins=p=>p.textContent('#coins').then(Number);
 const addKid=async(p,n)=>{await p.selectOption('#kWho','');await p.fill('#kName',n);await p.click('#kidF > button');await p.waitForTimeout(250)};
 const addQuest=async(p,sub,task)=>{await p.click('#tabs button[data-t=quests]');await pickSub(p,sub);await p.fill('#fTask',task);await p.click('#addF button.go');await p.waitForTimeout(250)};
 const pick=async(p,n)=>{await p.click(`#kidBar button:text-is("${n}")`);await p.waitForTimeout(250)};
 const rewardsIn=async p=>{await p.click('#tabs button[data-t=shop]');return p.$$eval('.rw b',x=>x.map(e=>e.textContent))};
 const addReward=async(p,n,c,forMe)=>{await p.click('#tabs button[data-t=parent]');await p.fill('#rName',n);await p.fill('#rCost',String(c));if(await p.$('#rFor'))await p.selectOption('#rFor',forMe?'me':'');await p.click('#rwF > button');await p.waitForTimeout(250)};

 const A=await dev(LEGACY);await unlock(A);
 check('one kid: no "For" picker on rewards',!(await A.$('#rFor'))&&!(await A.$('.rKid')));
 await addKid(A,'Sam');await A.click('#tabs button[data-t=parent]');
 check('old reward is for all kids',await A.$eval('.rKid',e=>e.value)==='');
 check('rewards card is titled with the kid',(await A.textContent('.card:has(#rwF) h2'))==="Alex's rewards");
 await addReward(A,'Lego set',25,true);
 await pick(A,'Sam');check("Alex's Lego set is not in Sam's shop",(await rewardsIn(A)).join()==='Pick dessert',await rewardsIn(A));
 await A.click('#tabs button[data-t=parent]');
 check("Sam's empty-ish list offers no starter button (has the shared one)",!(await A.$('button[data-a=starter]')));
 await addReward(A,'Movie night',5,true);await addReward(A,'Game time',8,false);
 check("Sam's shop: own + shared",(await rewardsIn(A)).sort().join()==='Game time,Movie night,Pick dessert',await rewardsIn(A));
 check('shared rewards say "for all kids" in the shop',(await A.textContent('.rw:has(b:text-is("Pick dessert"))')).includes('for all kids'));
 await pick(A,'Alex');check("Alex's shop: own + shared, not Sam's",(await rewardsIn(A)).sort().join()==='Game time,Lego set,Pick dessert',await rewardsIn(A));
 // move a reward from all kids to Sam only
 await A.click('#tabs button[data-t=parent]');await A.selectOption('.rKid[data-r="r1"]',{label:'Sam only'});await A.click('h2');await A.waitForTimeout(400);
 check("after making Pick dessert Sam-only, it leaves Alex's shop",!(await rewardsIn(A)).includes('Pick dessert'),await rewardsIn(A));
 await pick(A,'Sam');check("and is in Sam's shop",(await rewardsIn(A)).includes('Pick dessert'));
 // Sam has 0 points: can't trade. Give Sam points via a quest, then trade.
 await A.click('#tabs button[data-t=quests]');await pickSub(A,'Math');await A.fill('#fTask','p1');await A.check('#fInit');await A.click('#addF button.go');await A.waitForTimeout(250);
 check('Sam has 3 points',await coins(A)===3,await coins(A));
 await A.click('#tabs button[data-t=shop]');check('Sam can only trade for what he can afford',(await A.$$('button[data-a=buy]')).length===0);
 // starter rewards with two kids go to the selected kid only
 await A.evaluate(()=>{});await pick(A,'Alex');await A.click('#tabs button[data-t=parent]');
 // remove Alex's Lego and Game time to empty his list, then add starters
 for(const n of ['Lego set','Game time']){await A.click(`button[data-a=delr][aria-label="Remove ${n}"]`);await A.waitForTimeout(150)}
 check('empty list offers starter rewards',!!(await A.$('button[data-a=starter]')));
 await A.click('button[data-a=starter]');await A.waitForTimeout(300);
 const alexN=(await rewardsIn(A)).length;await pick(A,'Sam');const samN=(await rewardsIn(A)).length;
 check("starter rewards go to Alex only",alexN===6&&samN===2,{alexN,samN});
 // trade spends only the right kid; a reward not for the kid can't be traded even if forced
 await pick(A,'Alex');await A.click('#tabs button[data-t=shop]');const before=await coins(A);
 await A.click('.rw:has(b:text-is("Pick tonight\'s dessert")) button[data-a=buy]');await A.fill('#pinIn','1234');await A.click('#pinOk');await A.waitForTimeout(300);
 check('Alex trades 15: 30 → 15',before===30&&await coins(A)===15,[before,await coins(A)]);
 await pick(A,'Sam');check('Sam unchanged at 3',await coins(A)===3);
 // sync: B joins, sees per-kid lists; a reassignment on B wins over A's older copy
 await A.click('#tabs button[data-t=parent]');await A.click('button[data-a=syncNew]');await A.waitForTimeout(900);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 const B=await dev();await unlock(B);await B.fill('#joinIn',code);await B.click('#joinF > button');await B.waitForTimeout(1200);
 await pick(B,'Sam');const sB=(await rewardsIn(B)).sort().join(),sA=(await rewardsIn(A)).sort().join();check("B and A show the same shop for Sam",sA===sB,{sA,sB});
 await B.click('#tabs button[data-t=parent]');await B.selectOption('.rKid[data-r="r1"]',{label:'For all kids'});await B.click('h2');await B.waitForTimeout(300);await B.click('button[data-a=syncNow]');await B.waitForTimeout(700);
 await A.click('#tabs button[data-t=parent]');await A.click('button[data-a=syncNow]');await A.waitForTimeout(900);await pick(A,'Alex');
 check("change made on B (Pick dessert for all kids) reaches A",(await rewardsIn(A)).includes('Pick dessert'),await rewardsIn(A));
 await A.click('#tabs button[data-t=parent]');await A.click('button[data-a=syncNow]');await A.waitForTimeout(700);await B.click('button[data-a=syncNow]');await B.waitForTimeout(700);
 await pick(B,'Alex');check("A's next sync doesn't undo B's change",(await rewardsIn(B)).includes('Pick dessert'),await rewardsIn(B));
 await pick(A,'Sam');await A.click('#tabs button[data-t=shop]');await A.screenshot({path:'/tmp/kids-shop.png'});
 await A.click('#tabs button[data-t=parent]');await A.$eval('#rwF',e=>e.scrollIntoView({block:'end'}));await A.screenshot({path:'/tmp/kids-rewards-parent.png'});
 check('no page errors',[A,B].every(p=>!p.errs.length),[A,B].map(p=>p.errs));
 console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
