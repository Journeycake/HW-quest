// App tour: offered on a new device, student and parent try-it tours, nothing saved, replay button.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8857,SHOTS=process.env.SHOTS;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
let pass=0,fail=0;function check(name,ok,info){console.log((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();const pages=[];
 async function dev(seed,device){const c=await b.newContext({...devices[device||'iPad Pro 11']});
  await c.route(/supabase\.co|fonts\.googleapis/,r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(sd=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});
   window.__said=[];speechSynthesis.speak=u=>window.__said.push(u.text);
   if(sd&&!localStorage.getItem('hq1seeded')){localStorage.setItem('hq1',JSON.stringify(sd));localStorage.setItem('hq1seeded','1')}},seed||null);
  c.setDefaultTimeout(5000);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);pages.push(p);return p}
 const w=(p,ms)=>p.waitForTimeout(ms||150),has=async(p,s)=>!!(await p.$(s)),box=p=>p.textContent('#trBox');
 const shot=async(p,n)=>{if(SHOTS)await p.screenshot({path:path.join(SHOTS,n+'.png')})};
 const data=p=>p.evaluate(()=>{const x=JSON.parse(localStorage.hq1||'{}');return JSON.stringify([x.settings,x.days,x.rewards,x.kids,x.gone,x.ef,x.decks])});
 const uses=p=>p.evaluate(()=>{const x=JSON.parse(localStorage.hq1||'{}'),o={};for(const d of Object.values(x.usage||{}))for(const u of Object.values(d))for(const [k,v] of Object.entries(u.feat||{}))o[k]=(o[k]||0)+v;return o});
 // the ring and the box must both be on screen and the box must not cover the lit-up button
 const clear=p=>p.evaluate(()=>{const a=document.querySelector('#trRing').getBoundingClientRect(),z=document.querySelector('#trBox').getBoundingClientRect();
  return a.width>0&&a.top>=-8&&a.bottom<=innerHeight+8&&z.top>=0&&z.bottom<=innerHeight&&(z.top>=a.bottom||z.bottom<=a.top)});

 await Promise.all(['iPad Pro 11','iPhone SE'].map(async device=>{const tag=device+': ',f=device.replace(/ /g,'');
  const A=await dev(null,device);
  check(tag+'new device is offered the tour',await has(A,'.trOffer'));await shot(A,f+'-0offer');
  const before=await data(A);
  await A.click('.trOffer [data-k=kid]');await w(A);
  check(tag+'student tour starts at step 1 of 6',/Step 1 of 6/.test(await box(A)));
  check(tag+'step 1: button lit up and not covered',await clear(A));await shot(A,f+'-1');
  await A.click('#tabs [data-t=progress]',{force:true}).catch(()=>{});await w(A);
  check(tag+'other buttons do nothing during the tour',await has(A,'#addF')&&/Step 1/.test(await box(A)));
  await A.click('[data-a=qsub][data-s=Math]');await w(A);
  check(tag+'step 2: add the quest',/Step 2/.test(await box(A))&&await clear(A));
  await A.click('#addF button.go');await w(A);
  check(tag+'step 3: practice quest shows',/Step 3/.test(await box(A))&&/Practice quest/.test(await A.textContent('#main'))&&await clear(A));await shot(A,f+'-3');
  await A.click('[data-tq=sprint]');await w(A);
  check(tag+'practice sprint runs and the tour box steps aside',await A.isVisible('#ov.on')&&!await A.isVisible('#trBox'));await shot(A,f+'-3b');
  await A.waitForSelector('[data-tq=rate]',{timeout:8000});await A.click('[data-tq=rate]');await w(A);
  check(tag+'says practice does not pay',/points stay the same/.test(await A.textContent('#ov')));
  await A.click('[data-tq=back]');await w(A);
  check(tag+'step 4: pack it',/Step 4/.test(await box(A))&&await clear(A));
  await A.click('[data-tq=pack]');await w(A);
  check(tag+'step 5: Homework help',/Step 5/.test(await box(A))&&await clear(A));
  await A.click('#tabs [data-t=help]');await w(A);check(tag+'step 6: Reward shop',/Step 6/.test(await box(A))&&await has(A,'.hSub')&&await clear(A));
  await A.click('#tabs [data-t=shop]');await w(A);check(tag+'ends with You did it',/You did it/.test(await box(A)));await shot(A,f+'-7');
  await A.click('#trBox [data-tr=end]');await w(A);
  check(tag+'back on quests, practice quest gone, offer gone',await has(A,'#addF')&&!/Practice quest/.test(await A.textContent('#main'))&&!await has(A,'.trOffer')&&!await A.isVisible('#trBox'));
  await A.evaluate(()=>dispatchEvent(new Event('pagehide')));
  check(tag+'nothing was saved',await data(A)===before,[before,await data(A)]);
  const u=await uses(A);check(tag+'usage counts only the tour itself',JSON.stringify(u)==='{"tour":1}',u);
  await A.reload();await w(A,700);check(tag+'not offered again after a reload',!await has(A,'.trOffer'));

  await A.click('#tourBtn');await w(A);check(tag+'Show me around asks who it is for',/student/.test(await box(A))&&/parent/.test(await box(A)));await shot(A,f+'-menu');
  await A.click('#trBox [data-k=parent]');await w(A);
  check(tag+'parent tour starts at the PIN',/Step 1 of 5/.test(await box(A))&&/1234/.test(await box(A))&&await clear(A));
  await A.click('button[data-a=unlock]');await A.fill('#pinIn','1234');await A.click('#pinOk');await w(A,300);
  check(tag+'PIN moves on to Today',/Step 2/.test(await box(A))&&await clear(A));await shot(A,f+'-p2');
  for(const [k,n] of [['kids',3],['skills',4],['settings',5]]){await A.click(`.sub [data-p=${k}]`);await w(A,250);check(tag+`step ${n} after ${k}`,new RegExp('Step '+n).test(await box(A))&&await clear(A))}
  await A.click('.sub [data-p=family]');await w(A,250);check(tag+'parent tour ends and asks for a new PIN',/You did it/.test(await box(A))&&/own PIN/.test(await box(A)));
  await A.click('#trBox [data-tr=end]');await w(A);check(tag+'parent lands on Today',await has(A,'#ptab-today'));
  await A.evaluate(()=>dispatchEvent(new Event('pagehide')));check(tag+'parent tour saved nothing',await data(A)===before);
  // the app still works after a tour
  await A.click('#tabs [data-t=quests]');await w(A);await A.click('[data-a=qsub][data-s=Math]');await A.click('#addF button.go');await w(A);
  check(tag+'a real quest still saves and pays',await A.textContent('#coins')==='2',await A.textContent('#coins'));
 }));
 const S={settings:{name:'Alex',updatedAt:1},rewards:[],gone:[],usage:{},days:{}};
 const B=await dev(S);check('existing family is not offered the tour',!await has(B,'.trOffer')&&await has(B,'#tourBtn'));
 await B.click('#tourBtn');await B.click('#trBox [data-k=kid]');await w(B);
 await B.click('#trBox [data-tr=read]');await w(B);check('read to me speaks this step',(await B.evaluate(()=>__said)).some(x=>/tap a subject/.test(x)));
 await B.click('[data-a=qsub][data-s=Other]');await w(B);check('and the next one by itself',(await B.evaluate(()=>__said)).some(x=>/Tap Add quest/.test(x)));
 await B.click('#addF button.go');await w(B);check('"Other" works without typing a subject',/Step 3/.test(await box(B)));
 await B.click('[data-tq=sprint]');await w(B);await B.click('#ov [data-tr=end]');await w(B,300);
 check('End tour works during the practice sprint',!await B.isVisible('#ov.on')&&!/Practice quest/.test(await B.textContent('#main')));
 await w(B,5500);check('ended sprint does not come back',!await B.isVisible('#ov.on'));
 await B.click('#tourBtn');await B.click('#trBox [data-tr=skip]');await w(B);check('replay can be skipped',!await B.isVisible('#trBox'));
 await B.click('#tourBtn');await B.click('#trBox [data-k=parent]');await w(B);await B.click('button[data-a=unlock]');await B.fill('#pinIn','1234');await B.click('#pinOk');await w(B,300);await B.click('.sub [data-p=kids]');await w(B);
 await B.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await w(B);
 check('parent panel locking mid-tour goes back to the PIN step',/Step 1 of 5/.test(await box(B)));
 await B.keyboard.press('Escape');await w(B);check('Escape ends the tour',!await B.isVisible('#trBox'));
 const C=await dev(null);await C.click('.trOffer [data-tr=skip]');await w(C);await C.reload();await w(C,700);check('Skip is remembered',!await has(C,'.trOffer'));
 for(const p of pages)if(p.errs.length)check('no page errors',false,p.errs);check('all pages ran',pages.length===4);
 console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
