// Multiple kids, part 3: parent view of all kids, per-kid sprint length, goal and alarm.
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8796;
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
 const kidOf=(p,t)=>p.evaluate(t=>{const x=JSON.parse(localStorage.hq1);return x},t);
 const A=await dev(LEGACY);await unlock(A);
 check('one kid: no "All kids" card, name box still there',!(await A.$('h2:text-is("All kids today")'))&&!!(await A.$('#sName')));
 await addKid(A,'Sam');await A.click('#tabs button[data-t=parent]');
 check('two kids: "All kids today" card lists both',(await A.textContent('.card:has(h2:text-is("All kids today"))')).match(/Alex[\s\S]*Sam/)!==null);
 check("settings heading names the kid",(await A.textContent('#setF')).includes("Alex's sprints and goal"));
 // Sam's own settings
 await A.click('button[data-a=showKid]');await A.waitForTimeout(200);
 check('Show switches to Sam',(await A.textContent('#who')).startsWith("Sam's"));
 await A.fill('#sSpr','10');await A.fill('#sGoal','12');await A.selectOption('#aSnd','soft');await A.fill('#sCap','4');await A.click('#setF button.go');await A.waitForTimeout(300);
 const st=await A.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return{kids:x.kids.map(k=>[k.name,k.set]),fam:{sprint:x.settings.sprint,goal:x.settings.goal,cap:x.settings.costCap}}});
 check("Sam's sprint, goal and alarm saved on Sam only",JSON.stringify(st.kids[1][1])===JSON.stringify({sprint:10,brk:4,goal:12,play:20,cred:3,alarm:{sound:'soft',repeat:true,warn:true}})&&!st.kids[0][1],st);
 check('family cost limit saved for everyone; family sprint/goal untouched',st.fam.cap===4&&st.fam.sprint===undefined&&st.fam.goal===undefined,st.fam);
 await A.click('#tabs button[data-t=quests]');
 check("Sam's quest page uses 10-minute sprints and a goal of 12",(await A.textContent('#main')).includes('10-minute sprint')&&(await A.textContent('.goal b')).endsWith('/ 12'));
 await pick(A,'Alex');await A.click('#tabs button[data-t=quests]');
 check("Alex keeps 15-minute sprints and a goal of 20",(await A.textContent('#main')).includes('15-minute sprint')&&(await A.textContent('.goal b')).endsWith('/ 20'));
 await A.click('#tabs button[data-t=parent]');check("Alex's settings form shows Alex's values",await A.inputValue('#sSpr')==='15'&&await A.inputValue('#aSnd')==='bright'&&await A.inputValue('#sCap')==='4');
 // quests for both; Sam's sprint timer is 10 minutes
 await addQuest(A,'Reading','Ch 2');await pick(A,'Sam');await addQuest(A,'Math','p.12');
 await A.click('button[data-a=sprint]');await A.waitForTimeout(200);
 check("Sam's sprint timer starts at 10:00",['10:00','9:59'].includes((await A.textContent('#tt')).trim()),await A.textContent('#tt'));
 await A.click('#td');await A.click('[data-rate="3"]');await A.waitForTimeout(300);await A.click('#tx');
 await pick(A,'Alex');await A.click('button[data-a=sprint]');await A.waitForTimeout(200);
 check("Alex's sprint timer starts at 15:00",['15:00','14:59'].includes((await A.textContent('#tt')).trim()),await A.textContent('#tt'));
 await A.click('#td');await A.click('[data-rate="2"]');await A.waitForTimeout(300);await A.click('#tx');
 // parent sees both kids' self-checks, labeled, and approves without switching
 await A.click('#tabs button[data-t=parent]');const sc=await A.textContent('.card:has(h2:text-is("Self-checks to review"))');
 check('self-checks for both kids, labeled by name',/Alex[\s\S]*Reading/.test(sc)&&/Sam[\s\S]*Math/.test(sc),sc);
 const samBefore=await A.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return Object.values(x.days).flatMap(d=>d.events).filter(e=>e.kid&&e.kid!=='k0').reduce((a,e)=>a+e.pts,0)});
 await A.click('.rw:has-text("Math") button[data-a=agree]');await A.waitForTimeout(250);
 const samAfter=await A.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return Object.values(x.days).flatMap(d=>d.events).filter(e=>e.kid&&e.kid!=='k0').reduce((a,e)=>a+e.pts,0)});
 check("agreeing with Sam's check (while Alex is selected) pays Sam",samAfter===samBefore+1&&await coins(A)===35,{samBefore,samAfter,alex:await coins(A)});
 check('turn-ins are labeled by kid',(await A.textContent('.card:has(h2:text-is("Turned in?"))')).includes('Alex'));
 check('overview counts Alex\'s waiting turn-in',(await A.textContent('.card:has(h2:text-is("All kids today")) .rw:has-text("Alex")')).includes('1 turn-in'));
 // point cost to a chosen kid
 await A.selectOption('#costKid',{index:1});await A.waitForTimeout(250);
 check('cost card switches to Sam',(await A.textContent('.card:has(h2:text-is("Point cost"))')).includes('for Sam'));
 await A.click('button[data-a=cost][data-i="0"]');await A.waitForTimeout(250);
 const samCoins=await A.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return Object.values(x.days).flatMap(d=>d.events).filter(e=>e.kid&&e.kid!=='k0').reduce((a,e)=>a+e.pts,0)});
 check('cost taken from Sam, Alex unchanged',samCoins===samAfter-2&&await coins(A)===35,{samCoins,alex:await coins(A)});
 check('still showing Alex at the top',(await A.textContent('#who')).startsWith("Alex's"));
 // Sam reaches his goal of 12 (2+3+1-2=4 so far): finish 2 more sprints
 await pick(A,'Sam');await A.click('#tabs button[data-t=quests]');
 await A.click('button[data-a=sprint]');await A.waitForTimeout(150);await A.click('#td');await A.click('[data-rate="3"]');await A.waitForTimeout(250);await A.click('#tx');
 await A.click('button[data-a=pack]');await A.waitForTimeout(250);
 check("Sam's goal of 12 is met (goal card turns gold)",await A.$eval('.goal',e=>e.classList.contains('won')),await A.textContent('.goal b'));
 await pick(A,'Alex');check("Alex's goal of 20 is not met",!(await A.$eval('.goal',e=>e.classList.contains('won'))));
 // sync per-kid settings
 await A.click('#tabs button[data-t=parent]');await A.click('button[data-a=syncNew]');await A.waitForTimeout(900);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 const B=await dev();await unlock(B);await B.fill('#joinIn',code);await B.click('#joinF > button');await B.waitForTimeout(1200);
 await pick(B,'Sam');await B.click('#tabs button[data-t=quests]');
 check("B gets Sam's 10-minute sprints and goal of 12",(await B.textContent('#main')).includes('10-minute sprint')&&(await B.textContent('.goal b')).endsWith('/ 12'));
 await A.click('#tabs button[data-t=parent]');await A.$eval('.card:has(h2:text-is("All kids today"))',e=>e.scrollIntoView());await A.screenshot({path:'/tmp/kids-all.png'});
 check('no page errors',[A,B].every(p=>!p.errs.length),[A,B].map(p=>p.errs));
 console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
