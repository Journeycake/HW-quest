// Skills check (executive function check, piece 2): adaptive parent check per kid.
// 11 quick questions; follow-ups (2 more + impact) only for areas answered Often, Very often or Can't tell; scoring per docs/executive-function/scoring.md;
// pause and continue; per kid; syncs between devices (encrypted blob); rechecks follow up last time's areas; delete syncs.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8799;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const AREAS=['WM','IN','EC','TI','SA','PL','OR','TM','GP','FL','SM'];
(async()=>{const b=await chromium.launch();
 async function dev(){const c=await b.newContext({...devices['iPad Pro 11']});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true})});
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);return p}
 const unlock=async p=>{await p.click('#tabs button[data-t=parent]');if(await p.$('#main button[data-a=unlock]')){await p.click('#main button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const sub=async(p,k)=>{await unlock(p);await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(150)};
 const step=p=>p.textContent('.efQ p.muted');
 const tag=p=>p.$eval('.efQ .tag',e=>e.textContent).catch(()=>null);
 const ans=async(p,label)=>{await p.click(`.efOpts button:text-is("${label}")`);await p.waitForTimeout(120)};
 const recs=p=>p.evaluate(()=>JSON.parse(localStorage.hq1).ef||[]);
 const start=async(p,band)=>{await sub(p,'skills');await p.selectOption('#efBand',band);await p.click('#efF button.go');await p.waitForTimeout(200)};
 const level=(p,kn)=>p.$eval(`.efRes .efRow:has(b:text-is("${kn}")) .efLv`,e=>e.textContent).catch(()=>null);
 const detail=(p,kn)=>p.$eval(`.efRes .efRow:has(b:text-is("${kn}")) span span.muted:last-of-type`,e=>e.textContent).catch(()=>null);

 const A=await dev();await sub(A,'skills');
 check('Skills check sub tab shows the intro and a grade picker',!!(await A.$('#efF'))&&(await A.textContent('#main')).includes('not a test or a diagnosis'));
 await A.click('#efF button.go');await A.waitForTimeout(150);check('needs a grade band to start',!(await A.$('.efQ')));
 await start(A,'35');
 check('starts with quick question 1 of 11 on the younger form',(await step(A)).includes('Quick question 1 of 11'),await step(A));
 check('first question is Keep it in mind with 5 answers incl. Can\'t tell',await tag(A)==='Keep it in mind'&&(await A.$$('.efOpts button')).length===5);
 const rec0=(await recs(A))[0];check('record uses the younger parent form',rec0&&rec0.form==='P-Y'&&rec0.band==='35'&&!rec0.done,rec0);
 // quick answers: WM Very often, IN Rarely, EC Often, TI Sometimes, SA Can't tell, rest Rarely
 const quick={WM:'Very often',IN:'Rarely or never',EC:'Often',TI:'Sometimes',SA:"Can't tell"};
 for(let i=0;i<11;i++){const a=AREAS[i];await ans(A,quick[a]||'Rarely or never')}
 // follow-ups: WM, EC, SA = 3 areas x 3 = 9, then the last question
 check('after 11 quick answers, follow-ups start',(await step(A)).includes('More about one area: 1 of 9'),await step(A));
 check('first follow-up is for Keep it in mind',await tag(A)==='Keep it in mind');
 // back to the last quick question works and keeps the answer
 await A.click('button[data-a=efBack]');await A.waitForTimeout(120);
 check('Back returns to quick question 11 with its answer shown',(await step(A)).includes('Quick question 11 of 11')&&await A.$eval('.efOpts button[aria-pressed=true]',e=>e.textContent)==='Rarely or never');
 await ans(A,'Rarely or never');
 // pause and continue
 await A.click('button[data-a=efPause]');await A.waitForTimeout(150);
 check('pause keeps an unfinished check',!!(await A.$('button[data-a=efCont]'))&&(await A.textContent('#main')).includes('11 answered'),await A.textContent('.efIntro'));
 await A.click('button[data-a=efCont]');await A.waitForTimeout(150);
 check('continue opens at the first unanswered question',(await step(A)).includes('More about one area: 1 of 9'));
 // WM: Often, Very often, impact A lot -> mean (3+2+3)/3=2.67 -> 3, impact 3 -> 3
 await ans(A,'Often');await ans(A,'Very often');
 check('impact question for the area',(await A.textContent('.efTx')).includes('get in the way'));await ans(A,'A lot');
 // EC: quick Often(2), Sometimes(1), Rarely(0) -> mean 1 -> 1; impact Not at all -> 0
 await ans(A,'Sometimes');await ans(A,'Rarely or never');await ans(A,'Not at all');
 // SA: quick can't tell; Often, Often -> mean 2 -> 2; impact Quite a bit -> 3
 await ans(A,'Often');await ans(A,'Often');await ans(A,'Quite a bit');
 check('last question is the optional mood, sleep, safety one',(await step(A)).includes('Last question'));
 await ans(A,'No');await A.waitForTimeout(200);
 const r1=(await recs(A))[0];
 check('finished and saved',r1.done===true&&Object.keys(r1.a).length===20,r1);
 check('results card shows',!!(await A.$('.efRes')));
 check('Keep it in mind: needs a lot of support',await level(A,'Keep it in mind')==='Needs a lot of support',await level(A,'Keep it in mind'));
 check('Stay on it: needs a lot of support (impact raised it)',await level(A,'Stay on it')==='Needs a lot of support',await level(A,'Stay on it'));
 check('Handle big feelings: impact "not at all" lowers Watch to Going OK',await level(A,'Handle big feelings')==='Going OK',await level(A,'Handle big feelings'));
 check('Start it: quick answer Sometimes -> Watch, quick answer only',await level(A,'Start it')==='Watch'&&(await detail(A,'Start it'))==='Quick answer only',[await level(A,'Start it'),await detail(A,'Start it')]);
 check('Stop and think: Going OK',await level(A,'Stop and think')==='Going OK');
 const top=await A.$eval('.efRes p b',e=>e.parentElement.textContent);
 check('Start here lists the top areas in order',/Start here: Keep it in mind.*Stay on it.*Start it/.test(top),top);
 check('no professional note for these answers',!(await A.$('.efRes .warn')));
 check('no diagnostic wording',!/ADHD|disorder|dysfunction|diagnos(is|ed) (of|with)/i.test(await A.textContent('.efRes')));
 // usage stats count only
 await A.waitForTimeout(3200);const u=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.feat||{}))o[k]=(o[k]||0)+v;return o});
 check('usage counts starts and finishes only',u.efstart===1&&u.efdone===1,u);
 // second kid: separate checks
 await sub(A,'kids');await A.selectOption('#kWho','');await A.fill('#kName','Sam');await A.click('#kidF > button');await A.waitForTimeout(250);
 await A.click('#kidBar button:text-is("Sam")');await A.waitForTimeout(200);
 await sub(A,'skills');check('second kid has no results yet',(await A.textContent('#main')).includes('No finished check yet for Sam'));
 // all Rarely, older form, professional flag Yes
 await start(A,'912');check('older band uses the older form',(await recs(A)).find(r=>!r.done)?.form==='P-O');
 for(let i=0;i<11;i++)await ans(A,'Rarely or never');
 check('all Rarely: only the last question follows (no follow-ups)',(await step(A)).includes('Last question'));
 await ans(A,'Yes');await A.waitForTimeout(150);
 const rt=await A.textContent('.efRes');
 check('Sam: nothing stands out',rt.includes('No area stands out'));
 check('flag Yes shows the professional note and 988',rt.includes('pediatrician')&&rt.includes('988'),rt);
 // Alex's results are unchanged
 await A.click('#kidBar button:text-is("Alex")').catch(()=>{});
 const kn=await A.$$eval('#kidBar button',x=>x.map(e=>e.textContent));
 await A.click(`#kidBar button:text-is("${kn.find(n=>n!=='Sam')}")`);await A.waitForTimeout(200);await sub(A,'skills');
 check('first kid still shows their own results',await level(A,'Keep it in mind')==='Needs a lot of support');
 // sync to B
 await sub(A,'family');await A.click('button[data-a=syncNew]');await A.waitForTimeout(900);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 check('server holds only ciphertext (no question text or answers in the clear)',!JSON.stringify(vault).includes('Keep it in mind')&&!JSON.stringify(vault).includes('"ef"'));
 const B=await dev();await sub(B,'family');await B.fill('#joinIn',code);await B.click('#joinF > button');await B.waitForTimeout(1200);
 check('B gets both kids\' checks',(await recs(B)).filter(r=>r.done).length===2);
 // recheck on A for the first kid: quick WM now Rarely, but WM was followed up last time, so it is asked again
 await sub(A,'skills');await start(A,'35');
 const fu=(await recs(A)).find(r=>!r.done)?.fu||[];check('recheck carries last time\'s follow-up areas',['WM','EC','SA'].every(x=>fu.includes(x))&&fu.length===3,fu);
 for(let i=0;i<11;i++)await ans(A,'Rarely or never');
 check('recheck still follows up those 3 areas (9 questions)',(await step(A)).includes('More about one area: 1 of 9'),await step(A));
 for(let i=0;i<9;i++)await ans(A,i%3===2?'Not at all':'Rarely or never');await ans(A,'Skip this question');await A.waitForTimeout(150);
 check('recheck result: Keep it in mind now Going OK from 3 answers',await level(A,'Keep it in mind')==='Going OK'&&(await detail(A,'Keep it in mind')).startsWith('3 answers'));
 check('past checks list shows 2 checks',(await A.$$('button[data-a=efView]')).length===2);
 // view the older one, then delete it and sync the delete
 await A.click('button[data-a=efView] >> nth=1');await A.waitForTimeout(150);check('viewing the older check',await level(A,'Keep it in mind')==='Needs a lot of support');
 await A.click('button[data-a=efDel] >> nth=1');await A.waitForTimeout(200);
 check('deleted on A',(await recs(A)).filter(r=>r.done).length===2);
 await sub(A,'family');await A.click('button[data-a=syncNow]');await A.waitForTimeout(800);
 await sub(B,'family');await B.click('button[data-a=syncNow]');await B.waitForTimeout(900);
 const rb=await recs(B);check('B gets the recheck and the delete',rb.filter(r=>r.done).length===2&&rb.some(r=>r.fu?.length===3),rb.map(r=>[r.kid,r.done,r.fu]));
 // backup code includes checks
 await sub(A,'family');await A.evaluate(()=>{navigator.clipboard.writeText=()=>Promise.reject(new Error('blocked'))});await A.click('button[data-a=backup]');await A.waitForTimeout(200);
 check('backup code includes the checks',await A.inputValue('#restIn').then(v=>{try{return JSON.parse(v).ef.length===2}catch(e){return false}}));
 // locked: no skills data shown
 await A.click('button[data-a=lock]');await A.click('#tabs button[data-t=parent]');check('locked panel hides the skills check',!(await A.$('.efRes'))&&!(await A.$('#efF')));
 check('no page errors',!A.errs.length&&!B.errs.length,[A.errs,B.errs]);
 await unlock(A);await sub(A,'skills');await A.screenshot({path:'/tmp/ef-results.png',fullPage:true});
 await start(A,'35');await A.screenshot({path:'/tmp/ef-question.png'});
 await b.close();srv.close();console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
