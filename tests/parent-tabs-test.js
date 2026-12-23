// Parent panel sub tabs: Today, Kids & rewards, Settings, Family & data.
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8797;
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
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);return p}
 const unlock=async p=>{await p.click('#tabs button[data-t=parent]');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const coins=p=>p.textContent('#coins').then(Number);
 const addKid=async(p,n)=>{await p.selectOption('#kWho','');await p.fill('#kName',n);await p.click('#kidF > button');await p.waitForTimeout(250)};
 const addQuest=async(p,sub,task)=>{await p.click('#tabs button[data-t=quests]');await pickSub(p,sub);await p.fill('#fTask',task);await p.click('#addF button.go');await p.waitForTimeout(250)};
 const pick=async(p,n)=>{await p.click(`#kidBar button:text-is("${n}")`);await p.waitForTimeout(250)};
 const kidOf=(p,t)=>p.evaluate(t=>{const x=JSON.parse(localStorage.hq1);return x},t);
 const sub=async(p,k)=>{await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(200)};
 const has=async(p,sel)=>!!(await p.$(sel));
 const sel=p=>p.$eval('.sub button[aria-selected=true]',e=>e.dataset.p);
 const A=await dev(LEGACY);await unlock(A);
 check('opens on Today',await sel(A)==='today');
 check('five sub tabs with the chosen names',(await A.$$eval('.sub button',x=>x.map(e=>e.childNodes[0].textContent.trim()))).join('|')==='Today|Kids & rewards|Skills check|Settings|Family & data');
 check('badge counts the waiting turn-in and the quest to check from yesterday',(await A.textContent('.sub button[data-p=today] .n'))==='2');
 check('Today has self-checks, turn-ins and point cost only',await has(A,'h2:text-is("Self-checks to review")')&&await has(A,'h2:text-is("Turned in?")')&&await has(A,'h2:text-is("Point cost")')&&!(await has(A,'#setF'))&&!(await has(A,'#kidF'))&&!(await has(A,'#restIn')));
 check('lock button on Today',await has(A,'button[data-a=lock]'));
 await sub(A,'kids');check('Kids & rewards has the Kids and Rewards cards',await has(A,'#kidF')&&await has(A,'#rwF')&&!(await has(A,'#setF'))&&await has(A,'button[data-a=lock]'));
 await sub(A,'settings');
 const heads=await A.$$eval('#setF h2',x=>x.map(e=>e.textContent));
 check('Settings is split into 5 short sections',heads.join('|')==='Sprints and goal|Sprint alarm|PIN and limit|Points for each step|Point-cost behaviors',heads);
 check('one kid: name box in Settings',await has(A,'#sName'));
 check('one Save button, kept on screen',(await A.$$('#setF button.go')).length===1&&await A.$eval('.saveBar',e=>getComputedStyle(e).position)==='sticky');
 // a half-typed setting survives switching sub tabs, then saves
 await A.fill('#sSpr','12');await sub(A,'family');
 check('Family & data has sync, backup and stats',await has(A,'#restIn')&&await has(A,'h2:text-is("How the app is used")')&&await has(A,'h2:text-is("Features used")')&&(await A.textContent('#main')).includes('Family sync'));
 await sub(A,'settings');check('unsaved setting kept after switching sub tabs',await A.inputValue('#sSpr')==='12');
 await A.click('#setF button.go');await A.waitForTimeout(300);
 check('settings saved from the Settings sub tab',await A.evaluate(()=>JSON.parse(localStorage.hq1).settings.sprint)===12);
 check('stays on Settings after saving',await sel(A)==='settings');
 // turn-in from Today clears the badge
 await sub(A,'today');await A.click('button[data-a=tin]');await A.waitForTimeout(250);
 check('badge drops to the quest left to check',(await A.textContent('.sub button[data-p=today] .n'))==='1');
 await A.click('button[data-a=qok]');await A.waitForTimeout(250);
 check('badge gone once nothing is waiting',!(await has(A,'.sub .n')));
 // other main tabs and back keeps the sub tab; locking resets to Today
 await sub(A,'kids');await A.click('#tabs button[data-t=help]');await A.click('#tabs button[data-t=parent]');await A.waitForTimeout(150);
 check('sub tab kept while unlocked (trip to Homework help)',await sel(A)==='kids');
 // going to Quests locks the panel (part 1 lock-down); unlocking opens on Today
 await A.click('#tabs button[data-t=quests]');await A.click('#tabs button[data-t=parent]');await A.waitForTimeout(150);
 check('a trip to Quests locks the panel',await has(A,'button[data-a=unlock]'));await unlock(A);
 await A.click('button[data-a=lock]');await unlock(A);check('lock then unlock opens on Today',await sel(A)==='today');
 // Shop's "Parent: add rewards" lands on Kids & rewards after the PIN
 const E=await dev({settings:{name:'Alex',updatedAt:1},rewards:[],gone:[],usage:{},days:{}});
 await E.click('#tabs button[data-t=shop]');await E.click('button[data-a=gotoParent]');await E.waitForTimeout(150);
 await E.click('button[data-a=unlock]');await E.fill('#pinIn','1234');await E.click('#pinOk');await E.waitForTimeout(250);
 check('Shop "add rewards" opens Kids & rewards',await sel(E)==='kids'&&await has(E,'#rwF'));
 // two kids
 await addKid2();async function addKid2(){await sub(A,'kids');await A.selectOption('#kWho','');await A.fill('#kName','Sam');await A.click('#kidF > button');await A.waitForTimeout(250)}
 await A.click('#tabs button[data-t=parent]');await sub(A,'today');
 check('two kids: All kids today is on Today',await has(A,'h2:text-is("All kids today")'));
 await sub(A,'settings');const h2=await A.$$eval('#setF h2',x=>x.map(e=>e.textContent));
 check('two kids: Settings names the kid and the family parts',h2[0]==="Alex's sprints and goal"&&h2[1]==='Sprint alarm for Alex'&&h2[2]==='Whole family: PIN and limit',h2);
 // usage counts sub tab opens
 await sub(A,'family');await A.waitForTimeout(3300);
 const pt=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.ptab||{}))o[k]=(o[k]||0)+v;return o});
 check('usage stats count parent sub tabs',pt.settings>=2&&pt.family>=2&&pt.kids>=1,pt);
 await A.click('#tabs button[data-t=quests]');await unlock(A);await A.waitForTimeout(200);await sub(A,'family');
 check('usage card lists parent sections opened',/Parent sections opened/.test(await A.textContent('#main')));
 check('no page errors',!A.errs.length&&!E.errs.length,[A.errs,E.errs]);
 // screenshots for review
 for(const k of ['today','kids','settings','family']){await sub(A,k);await A.evaluate(()=>scrollTo(0,0));await A.screenshot({path:`/tmp/ptab-${k}.png`,fullPage:true})}
 const Ph=await dev(LEGACY);await Ph.setViewportSize({width:390,height:844});await unlock(Ph);await Ph.screenshot({path:'/tmp/ptab-phone.png'});
 console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R.join('\n'));console.log('CRASH',e);process.exit(1)});
