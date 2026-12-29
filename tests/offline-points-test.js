// Points and family sync when devices were offline or a clock was changed, the "Lost a device?" button, and pasted family codes.
process.env.TZ='America/Chicago';
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0);
const vault=new Map(),sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault.get(a.p_fid),mine=v&&v.h===sha(a.p_token);
 if(fn==='hwq_get')return mine?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault.set(a.p_fid,{h:sha(a.p_token),blob:a.p_blob,version:1});return 1}
  if(!mine)throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}
 if(fn==='hwq_delete')return !!mine&&vault.delete(a.p_fid)}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const dk=(n=0)=>{const d=new Date(Date.now()+n*864e5);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const base=(x={})=>({settings:{name:'Alex',pin:'1234',updatedAt:1,...x.settings},rewards:x.rewards||[],days:x.days||{},gone:[],usage:{},kids:x.kids||[],decks:[],ef:[]});
const Q=(id,x={})=>({id,c:1,subject:'Math',task:'w',chunks:1,kid:'k0',done:1,sprints:[],...x}),day=(k,quests,events=[],x={})=>({[k]:{key:k,quests,events,...x}});
const E=(id,pts,x={})=>({id,at:Date.now()-36e5,kind:'k',label:'l',pts,kid:'k0',...x}),young=()=>base({settings:{updatedAt:0}});
const KIDS=[{id:'k0',name:'Ann',c:0,updatedAt:1},{id:'k1',name:'Ben',c:1,updatedAt:1}];
const SB='https://tjzxrhsruhgssqzztpfk.supabase.co/**';
(async()=>{const b=await chromium.launch(),errs=[];
 async function dev(seed,o={}){const c=await b.newContext({...devices['iPad Pro 11'],timezoneId:'America/Chicago'});
  await c.route(SB,async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:'{}'})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(s=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(!localStorage.getItem('seeded')){localStorage.setItem('hq1',JSON.stringify(s));localStorage.setItem('hq1tour','1');localStorage.setItem('seeded','1')}},seed);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));if(o.time)await p.clock.install({time:o.time});await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(700);
  p.S=()=>p.evaluate(()=>JSON.parse(localStorage.hq1));p.tab=t=>p.click(`#tabs button[data-t=${t}]`);
  p.unlock=async()=>{await p.tab('parent');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await pin(p)}};
  p.sub=async k=>{await p.unlock();await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(120)};return p}
 const pin=async p=>{await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)};
 const code=p=>p.evaluate(()=>JSON.parse(localStorage.hq1sync||'null')?.code);
 const enter=async(p,c)=>{await p.sub('family');await p.fill('#joinIn',c);await p.click('#joinF button:not([type=button])');await p.waitForTimeout(900)};
 const join=async(A,B)=>{await A.sub('family');await A.click('[data-a=syncNew]');await A.waitForTimeout(700);await enter(B,await code(A))};
 const off=(v,...ps)=>Promise.all(ps.map(p=>p.context().setOffline(v)));
 const sync=async(...ps)=>{for(let i=0;i<2;i++)for(const p of ps){await p.sub('family');await p.click('[data-a=syncNow]');await p.waitForTimeout(600)}};
 const txt=p=>p.textContent('#main'),toast=p=>p.textContent('#toast');
 const points=async p=>`${await p.textContent('#coins')} ${await p.textContent('#coinsL')}`,note=p=>p.$eval('#coinsN',e=>e.hidden?'':e.textContent);
 const buy=async p=>{await p.tab('shop');await p.click('[data-a=buy]');await pin(p)};
 const parts={
 async owed(){for(const act of ['undoTrade','forgive']){const A=await dev(base({rewards:[{id:'r',name:'Game',cost:30,tier:'Small',updatedAt:1}],days:day(dk(-1),[],[E('e',30)])})),B=await dev(young());await join(A,B);
  await off(true,A,B);await buy(A);await buy(B);await off(false,A,B);await sync(A,B);
  check(act+': both devices show points owed',await points(A)==='30 points owed'&&await points(B)==='30 points owed',[await points(A),await points(B)]);
  const xp=await A.textContent('#xpTxt');await A.sub('today');check(act+': the parent sees both trades',(await A.$$('.owedC [data-a=undoTrade]')).length===2);
  await A.click(`.owedC [data-a=${act}]`);await A.waitForTimeout(200);await sync(A,B);
  check(act+': settled on both devices, and nothing counts as earned',await points(A)==='0 points to spend'&&await points(B)==='0 points to spend'&&await A.textContent('#xpTxt')===xp&&!(await A.$('.owedC')),[await points(A),await points(B)])}},
 async held(){const st=()=>base({days:{...day(dk(-2),[],[E('o',5)],{clock:{why:'back',at:1}}),...day(dk(-1),[Q('q1')],[E('a',8,{qid:'q1'})],{clock:{why:'back',at:1,h:1}}),...day(dk(0),[],[E('b',3)])}});
  const A=await dev(st());check('points from a flagged day wait, and days flagged before the update keep theirs',await points(A)==='8 points to spend'&&/^8 more wait/.test(await note(A)),[await points(A),await note(A)]);
  await A.sub('today');check('the parent sees how many wait',/8 points waiting/.test(await txt(A)));
  await A.click(`[data-a=clockOk][data-k="${dk(-1)}"]`);await A.waitForTimeout(200);check('Count it adds them',await points(A)==='16 points to spend'&&await note(A)==='',await points(A));
  const B=await dev(st());await B.sub('today');await B.click('[data-a=qall][data-q=q1]');await B.click('[data-a=qall][data-q=q1]');await B.waitForTimeout(200);await B.click(`[data-a=clockOk][data-k="${dk(-1)}"]`);await B.waitForTimeout(200);
  check('points taken back while they wait do not come back with Count it',await points(B)==='8 points to spend',await points(B))},
 async costs(){const A=await dev(base({settings:{costs:[{label:'Rude',pts:3}],costCap:5},days:day(dk(),[],[E('e',50)])})),B=await dev(young());await join(A,B);await off(true,A,B);
  for(const p of [A,B]){await p.sub('today');for(let i=0;i<2;i++){await p.click('[data-a=cost]');await p.waitForTimeout(120)}}
  await off(false,A,B);await sync(A,B);check('the daily cost limit holds for two devices',await points(A)==='45 points to spend'&&await points(B)==='45 points to spend',[await points(A),await points(B)]);
  await A.evaluate(()=>saveSettings({...HQGAME.save().settings,costCap:2}));await sync(A,B);check('a lower limit later leaves costs already taken',(await B.S()).settings.costCap===2&&await points(B)==='45 points to spend',await points(B))},
 async removed(){const A=await dev(base({days:day(dk(),[Q('q1',{done:0}),Q('q2',{done:0,task:'keep'})],[E('e1',1,{qid:'q1',kind:'record'}),E('e2',1,{qid:'q2',kind:'record'})])})),B=await dev(young());await join(A,B);await off(true,A,B);
  await A.tab('quests');for(const q of ['q1','q2'])await A.click(`[data-a=delq][data-q=${q}]`);
  await B.tab('quests');await B.click('[data-a=sprint][data-q=q2]');await B.waitForTimeout(150);await B.click('#td');await B.click('[data-rate="2"]');await B.waitForTimeout(150);await B.click('#tx');await off(false,A,B);await sync(A,B);
  const ids=async p=>Object.values((await p.S()).days).flatMap(d=>d.quests).map(q=>q.id).join();
  check('a removed quest with work done on another device stays, with its points',await ids(A)==='q2'&&await ids(B)==='q2'&&await points(A)===await points(B)&&/^7 /.test(await points(A)),[await ids(A),await ids(B),await points(A),await points(B)]);
  await A.sub('family');await A.fill('#restIn',JSON.stringify({v:1,settings:{},rewards:[],days:{},gone:[],kids:[]}));await A.click('#restF button');await A.click('#askDlg [data-v=replace]');await A.waitForTimeout(900);await sync(A,B);
  check('a restore that replaces everything still removes it',await ids(A)===''&&await ids(B)==='',[await ids(A),await ids(B)])},
 async names(){const A=await dev(base({settings:{kids:KIDS},kids:KIDS,rewards:[{id:'r',name:'Game',cost:3,tier:'Small',updatedAt:1}],days:day(dk(-1),[],[E('e',5)])}));await A.sub('kids');
  const save=async(w,n)=>{await A.selectOption('#kWho',w);await A.fill('#kName',n);await A.click('#kidF button');await A.waitForTimeout(150);return(await A.S()).kids.map(k=>k.name).sort().join()};
  for(const [w,n] of [['','ben'],['k0',' Ben ']])check(`a name in use is refused (${w?'rename':'new kid'})`,await save(w,n)==='Ann,Ben'&&/already in use/.test(await toast(A)),await toast(A));
  check('a kid can keep their own name',await save('k0','ANN')==='ANN,Ben');await A.tab('shop');await A.click('[data-a=buy]');check('the trade window names the kid',/ANN's points/.test(await A.textContent('#pinMsg')),await A.textContent('#pinMsg'))},
 async codes(){const A=await dev(base());const r=await A.evaluate(()=>{const c=newCode(),ok=x=>parseCode(x)?.code===c,d='HWQ-'+'ab--'+'Q'.repeat(60);
   return{found:['"'+c+'"','Family code: '+c+'.',c.replace('HWQ','hwq'),c.replace('HWQ-','HWQ\u2013'),c.replace('HWQ-','HWQ\u2014'),'\u200B'+c,c+' thanks!',c.slice(0,30)+'\n '+c.slice(30)].map(ok),dash:parseCode(d.replace('--','\u2014'))?.code===d,cut:parseCode(c.slice(0,60)),word:parseCode('hello')}});
  check('a family code is found in what was pasted',r.found.every(Boolean),r.found);check('two hyphens that became a long dash are put back',r.dash);check('a cut-off code is still refused',r.cut===null&&r.word===null,r)},
 async lost(){const n0=vault.size,A=await dev(base({days:day(dk(),[Q('q1')])})),L=await dev(young()),B=await dev(young());await join(A,L);const c=await code(A);await enter(B,c);
  const lose=async()=>{await A.sub('family');await A.click('[data-a=syncLost]');await pin(A);await A.waitForTimeout(1500)};
  await off(true,A);await lose();check('without internet the code stays the same',await code(A)===c&&/Nothing changed/.test(await toast(A)),await toast(A));
  await off(false,A);await lose();const n=await code(A),old=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).old||null);check('a new code, and the old copy is gone from the server',n!==c&&vault.size===n0+1&&!old,[vault.size-n0,old]);
  await B.sub('family');await B.click('[data-a=syncNow]');await B.waitForTimeout(600);check('another device is offered a box for the new code',!!(await B.$('#joinIn'))&&/may have been changed/.test(await txt(B)));
  await enter(B,n);check('and joins with it',await code(B)===n&&/Everything is in sync/.test(await toast(B)),await toast(B))},
 async silent(){const A=await dev(base(),{time:new Date()});await A.sub('family');await A.click('[data-a=syncNew]');await A.clock.runFor(1000);await A.waitForTimeout(500);await A.context().route(SB,()=>{});
  await A.click('[data-a=syncNow]');await A.waitForTimeout(200);await A.clock.runFor(22000);await A.waitForTimeout(300);check('a server that never answers is reported',/didn't answer/.test(await A.textContent('#sync')),await A.textContent('#sync'))}};
 const names=process.argv.slice(2);for(const k of names.length?names:Object.keys(parts)){try{await parts[k]()}catch(e){check(k+' ran',false,e.message.slice(0,300))}}
 check('no page errors',!errs.length,errs);console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})();
