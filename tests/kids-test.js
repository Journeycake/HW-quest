// Multiple kids, part 1: kid profiles with separate quests, points, levels and streaks.
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8794;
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

 const A=await dev(LEGACY);
 check('one kid: no kid bar shown',await A.$eval('#kidBar',e=>e.hidden));
 check('old data kept: 30 points for the first kid',await coins(A)===30,await coins(A));
 check('old name shows',(await A.textContent('#who')).startsWith("Alex's quest board"));
 await unlock(A);
 check('Kids card lists the one kid with no Remove button',(await A.textContent('.card:has(#kidF)')).includes('Alex')&&!(await A.$('button[data-a=delKid]')));
 await addKid(A,'Sam');
 check('kid bar shows both kids',(await A.$$eval('#kidBar button',x=>x.map(e=>e.textContent))).join()==='Alex,Sam',await A.$$eval('#kidBar button',x=>x.map(e=>e.textContent)));
 check('first kid stays selected after adding',await A.getAttribute('#kidBar button:text-is("Alex")','aria-pressed')==='true');
 check('student name box moves to the Kids card',!(await A.$('#sName')));
 await pick(A,'Sam');
 check('Sam starts at 0 points',await coins(A)===0,await coins(A));
 check("Sam's board has Sam's name",(await A.textContent('#who')).startsWith("Sam's quest board"));
 await addQuest(A,'Math','p.12');
 check('Sam earns 2 for writing it down',await coins(A)===2,await coins(A));
 check("Sam's quest has Sam's id",await A.evaluate(t=>{const d=JSON.parse(localStorage.hq1).days[t];return d.quests[0].kid!=='k0'&&d.events.every(e=>e.kid===d.quests[0].kid)},T));
 await pick(A,'Alex');
 check('Alex still has 30 and does not see Sam\'s quest',await coins(A)===30&&!(await A.$('button[data-a=sprint]')),await coins(A));
 await addQuest(A,'Reading','Ch 2');
 check('Alex earns 2: 32',await coins(A)===32);
 // sprint for Sam pays Sam
 await pick(A,'Sam');await A.click('button[data-a=sprint]');await A.waitForTimeout(200);await A.click('#td');await A.click('[data-rate="3"]');await A.waitForTimeout(300);await A.click('#tx');
 check('Sam gets sprint points (quest has 2 chunks): 2+3=5',await coins(A)===5,await coins(A));
 await pick(A,'Alex');check('Alex unchanged by Sam\'s sprint',await coins(A)===32,await coins(A));
 // progress is per kid
 await A.click('#tabs button[data-t=progress]');check("Alex's log shows only Alex's points",(await A.textContent('.card.log')).includes('Reading')&&!(await A.textContent('.card.log')).includes('Math'));
 // shop spends the current kid's points
 await A.click('#tabs button[data-t=shop]');await A.click('button[data-a=buy]');await A.fill('#pinIn','1234');await A.click('#pinOk');await A.waitForTimeout(300);
 check('trade spends Alex\'s points: 22',await coins(A)===22,await coins(A));
 await pick(A,'Sam');check('Sam still 5 after Alex\'s trade',await coins(A)===5,await coins(A));
 check('Sam cannot afford a 10-point reward',!(await A.$('button[data-a=buy]')));
 // parent approvals follow the selected kid
 await unlock(A);check('parent sees Sam\'s self-check only',(await A.textContent('.card:has(h2:text-is("Self-checks to review"))')).includes('Math'));
 await A.click('button[data-a=agree]');await A.waitForTimeout(200);check('agree pays Sam +1: 6',await coins(A)===6,await coins(A));
 await pick(A,'Alex');await A.click('#tabs button[data-t=parent]');
 check("yesterday's turn-in is Alex's",(await A.textContent('.card:has(h2:text-is("Turned in?"))')).includes('Science'));
 await A.click('button[data-a=tin]');await A.waitForTimeout(200);check('turn-in pays Alex +3: 25',await coins(A)===25,await coins(A));
 await A.click('button[data-a=cost][data-i="0"]');await A.waitForTimeout(200);check('point cost takes from Alex only: 23',await coins(A)===23,await coins(A));
 await pick(A,'Sam');check('Sam still 6',await coins(A)===6,await coins(A));
 // rename
 await A.click('#tabs button[data-t=parent]');await A.selectOption('#kWho',{label:'Rename Sam'});await A.fill('#kName','Sammy');await A.click('#kidF > button');await A.waitForTimeout(200);
 check('rename shows in the kid bar',(await A.$$eval('#kidBar button',x=>x.map(e=>e.textContent))).includes('Sammy'));

 // family sync: B joins and keeps its own selected kid
 await A.click('button[data-a=syncNew]');await A.waitForTimeout(900);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 const B=await dev();await unlock(B);await B.fill('#joinIn',code);await B.click('#joinF > button');await B.waitForTimeout(1200);
 check('B sees both kids after joining',(await B.$$eval('#kidBar button',x=>x.map(e=>e.textContent))).join()==='Alex,Sammy',await B.$$eval('#kidBar button',x=>x.map(e=>e.textContent)));
 check('B starts on the first kid (Alex 23)',await coins(B)===23,await coins(B));
 check('A still on Sammy (each device keeps its own kid)',await coins(A)===6,await coins(A));
 await addKid(B,'Jo');await B.click('button[data-a=syncNow]');await B.waitForTimeout(600);await A.click('button[data-a=syncNow]');await A.waitForTimeout(800);
 check('kid added on B shows on A',(await A.$$eval('#kidBar button',x=>x.map(e=>e.textContent))).includes('Jo'));
 // an older app version keeps settings whole but drops the top-level kids list: kids must survive
 const survived=await A.evaluate(()=>{const x=JSON.parse(localStorage.hq1);const old={settings:x.settings,rewards:x.rewards,days:x.days,gone:x.gone,usage:x.usage};return (old.settings.kids||[]).map(k=>k.name)});
 check('kids are also inside settings for older app versions',survived.join()==='Alex,Sammy,Jo',survived);
 // remove
 await A.click('#tabs button[data-t=parent]');A.removeAllListeners?.call;
 await A.click('button[data-a=delKid][aria-label="Remove Jo"]');await A.fill('#pinIn','1234');await A.click('#pinOk');await A.waitForTimeout(300);
 check('removed kid leaves the kid bar',!(await A.$$eval('#kidBar button',x=>x.map(e=>e.textContent))).includes('Jo'));
 await A.click('button[data-a=syncNow]');await A.waitForTimeout(600);await B.click('button[data-a=syncNow]');await B.waitForTimeout(800);
 check('removal syncs to B',!(await B.$$eval('#kidBar button',x=>x.map(e=>e.textContent))).includes('Jo'));
 // backup keeps kids
 const bk=await A.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return JSON.stringify({v:1,...x})});
 const C=await dev();await unlock(C);await C.fill('#restIn',bk);await C.click('#restF button');await C.waitForTimeout(400);
 check('restore brings back kids and their points',(await C.$$eval('#kidBar button',x=>x.map(e=>e.textContent))).join()==='Alex,Sammy'&&await coins(C)===23,await C.$$eval('#kidBar button',x=>x.map(e=>e.textContent)));
 await A.click('#tabs button[data-t=quests]');await A.screenshot({path:'/tmp/kids-quests.png'});
 await A.click('#tabs button[data-t=parent]');await A.$eval('#kidF',e=>e.scrollIntoView());await A.screenshot({path:'/tmp/kids-parent.png'});
 check('no page errors',[A,B,C].every(p=>!p.errs.length),[A,B,C].map(p=>p.errs));
 console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
