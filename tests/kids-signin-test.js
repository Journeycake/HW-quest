// Kid sign-in: lock an iPad to one kid, or kid PINs on a shared iPad.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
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
 const addQuest=async(p,sub,task)=>{await p.click('#tabs button[data-t=quests]');await p.fill('#fSub',sub);await p.fill('#fTask',task);await p.click('#addF button.go');await p.waitForTimeout(250)};
 const pick=async(p,n)=>{await p.click(`#kidBar button:text-is("${n}")`);await p.waitForTimeout(250)};
 const bar=p=>p.$$eval('#kidBar button',x=>x.map(e=>e.textContent));
 const who=p=>p.textContent('#who').then(t=>t.split("'")[0]);
 const lockPanel=async p=>{await p.click('#tabs button[data-t=parent]');await p.click('button[data-a=lock]');await p.waitForTimeout(200)};
 const A=await dev(LEGACY);await unlock(A);
 check('one kid: no PIN buttons or This iPad picker',!(await A.$('button[data-a=kidPin]'))&&!(await A.$('#devLock')));
 await addKid(A,'Sam');await A.click('#tabs button[data-t=parent]');
 check('two kids: This iPad defaults to shared',await A.inputValue('#devLock')==='');
 // set Sam's PIN
 await A.click('button[data-a=kidPin][aria-label="Set PIN for Sam"]');await A.fill('#pinIn','12');await A.click('#pinOk');await A.waitForTimeout(200);
 check('too-short PIN refused',!(await A.evaluate(()=>JSON.parse(localStorage.hq1).kids.find(k=>k.name==='Sam').pin)));
 await A.click('button[data-a=kidPin][aria-label="Set PIN for Sam"]');await A.fill('#pinIn','1234');await A.click('#pinOk');await A.waitForTimeout(200);
 check('PIN same as parent PIN refused',!(await A.evaluate(()=>JSON.parse(localStorage.hq1).kids.find(k=>k.name==='Sam').pin)));
 await A.click('button[data-a=kidPin][aria-label="Set PIN for Sam"]');await A.fill('#pinIn','4321');await A.click('#pinOk');await A.waitForTimeout(200);
 check("Sam's PIN saved and shown as set",await A.evaluate(()=>JSON.parse(localStorage.hq1).kids.find(k=>k.name==='Sam').pin)==='4321'&&(await A.textContent('.card:has(#kidF)')).includes('has a PIN'));
 await lockPanel(A);
 // shared iPad: switching to Sam needs Sam's PIN
 await A.click('#kidBar button:text-is("Sam")');await A.fill('#pinIn','0000');await A.click('#pinOk');await A.waitForTimeout(200);
 check('wrong PIN keeps Alex',await who(A)==='Alex');
 await A.click('#kidBar button:text-is("Sam")');await A.click('#pinNo');await A.waitForTimeout(150);check('Cancel keeps Alex',await who(A)==='Alex');
 await A.click('#kidBar button:text-is("Sam")');await A.fill('#pinIn','4321');await A.click('#pinOk');await A.waitForTimeout(200);
 check("Sam's PIN switches to Sam",await who(A)==='Sam');
 await A.click('#kidBar button:text-is("Alex")');await A.waitForTimeout(200);check('Alex has no PIN: switches straight back',await who(A)==='Alex');
 await A.click('#kidBar button:text-is("Sam")');await A.fill('#pinIn','1234');await A.click('#pinOk');await A.waitForTimeout(200);
 check('parent PIN also switches to Sam',await who(A)==='Sam');
 // lock this iPad to Alex
 await unlock(A);await A.selectOption('#devLock',{label:'Only Alex: switching needs the parent PIN'});await A.waitForTimeout(250);
 check('locking switches to Alex',await who(A)==='Alex');
 check('parent panel open: kid bar still shows',(await bar(A)).length===2);
 await A.click('#kidBar button:text-is("Sam")');await A.waitForTimeout(200);check('parent can look at Sam while unlocked (no PIN asked)',await who(A)==='Sam'&&!(await A.$eval('#pinDlg',d=>d.open)));
 await lockPanel(A);
 check('locking the parent panel returns to Alex and hides the kid bar',await who(A)==='Alex'&&await A.$eval('#kidBar',e=>e.hidden));
 check("Alex's points show (30 from old data)",await coins(A)===30,await coins(A));
 await A.reload();await A.waitForTimeout(700);
 check('after reopening, still locked to Alex',await who(A)==='Alex'&&await A.$eval('#kidBar',e=>e.hidden));
 // lock is per device: B (shared) still has a kid bar
 await unlock(A);await A.click('button[data-a=syncNew]');await A.waitForTimeout(900);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 const B=await dev();await unlock(B);await B.fill('#joinIn',code);await B.click('#joinF > button');await B.waitForTimeout(1200);await lockPanel(B);
 check('B is shared: kid bar shows both',(await bar(B)).join()==='Alex,Sam');
 await B.click('#kidBar button:text-is("Sam")');await B.fill('#pinIn','4321');await B.click('#pinOk');await B.waitForTimeout(200);
 check("Sam's PIN synced to B",await who(B)==='Sam');
 // remove Sam's PIN on A
 await A.click('#tabs button[data-t=parent]');await A.click('button[data-a=kidPinX]');await A.waitForTimeout(200);
 check("No PIN removes Sam's PIN",!(await A.evaluate(()=>JSON.parse(localStorage.hq1).kids.find(k=>k.name==='Sam').pin)));
 // unlock device back to shared
 await A.selectOption('#devLock','');await A.waitForTimeout(200);await lockPanel(A);
 check('shared again: kid bar back',(await bar(A)).length===2);
 await A.click('#kidBar button:text-is("Sam")');await A.waitForTimeout(200);check('Sam without a PIN switches straight away',await who(A)==='Sam');
 await unlock(A);await A.$eval('#devLock',e=>e.scrollIntoView());await A.screenshot({path:'/tmp/kids-signin.png'});
 check('no page errors',[A,B].every(p=>!p.errs.length),[A,B].map(p=>p.errs));
 console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
