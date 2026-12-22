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
 // lit-up part and tour box are on screen. A button to tap must be fully clear of the box; an explained card only needs its top showing.
 const clear=(p,tap)=>p.evaluate(tap=>{const a=document.querySelector('#trRing').getBoundingClientRect(),z=document.querySelector('#trBox').getBoundingClientRect(),B=document.querySelector('#trBox');
  return a.width>0&&a.top>=-8&&z.top>=0&&z.bottom<=innerHeight&&B.scrollHeight<=B.clientHeight+1&&(tap?a.bottom<=innerHeight+8&&(z.top>=a.bottom||z.bottom<=a.top):a.top+40<=z.top||z.bottom<=a.top)},tap);
 const tapRing=async p=>{const q=await p.evaluate(()=>{const r=document.querySelector('#trRing').getBoundingClientRect();return[r.left+r.width/2,r.top+Math.min(r.height/2,30)]});await p.mouse.click(...q)};
 // walks one part to its end, tapping what is lit up (real hit testing), and returns the step headings
 async function walk(p,tag,shots){const seen=[];
  for(let k=0;k<20;k++){const t=await box(p);if(/Part \d of 3 done/.test(t))return seen;
   const h=await p.textContent('#trBox h2'),next=await has(p,'#trBox [data-tr=next]'),lit=await p.evaluate(()=>document.querySelector('#trRing').style.display==='block');
   seen.push(h);if(shots)await shot(p,`${shots}-${String(seen.length).padStart(2,'0')}`);
   if(!lit||!await clear(p,!next))check(`${tag}"${h}" is lit up and not covered`,false,{lit});
   if(next)await p.click('#trBox [data-tr=next]');
   else{await tapRing(p);await w(p,200);
    if(await p.isVisible('#pinDlg')){await p.fill('#pinIn','1234');await p.click('#pinOk');await w(p,250)}
    if(await p.isVisible('#ov.on')){await p.waitForSelector('[data-tq=rate]',{timeout:8000});await p.click('[data-tq=rate]');await w(p,100);seen.paid=await p.textContent('#ov');await p.click('[data-tq=back]')}}
   await w(p,200)}
  check(tag+'part ends',false,seen);return seen}
 const PARTS={kid:6,kid2:6,kid3:5,parent:8,parent2:4,parent3:8}; // parent3 starts already unlocked here, so its PIN step is passed;

 await Promise.all(['iPad Pro 11','iPhone 8'].map(async device=>{const tag=device+': ',f=device.replace(/ /g,'');
  const A=await dev(null,device);
  check(tag+'new device is offered the tour',await has(A,'.trOffer'));await shot(A,f+'-0offer');const before=await data(A);
  await A.click('.trOffer [data-k=kid]');await w(A);
  check(tag+'student tour can be read aloud',await has(A,'#trBox [data-tr=read]'));
  await A.click('#tabs [data-t=progress]',{force:true}).catch(()=>{});await w(A);
  check(tag+'other buttons do nothing during the tour',await has(A,'#addF')&&/step 1/.test(await box(A)));
  for(const who of [['kid','kid2','kid3'],['parent','parent2','parent3']]){
   if(who[0]==='parent'){await A.click('#tourBtn');await A.click('#trBox [data-k=parent]');await w(A);
    check(tag+'menu lists 3 parent parts',(await A.$$('.trParts [data-tr=start]')).length===3);await shot(A,f+'-menu');await A.click('.trParts [data-k=parent]');await w(A);
    check(tag+'parent tour has no read-aloud',!await has(A,'#trBox [data-tr=read]'));check(tag+'parent tour says why it helps',/Why it helps/.test(await box(A)))}
   for(const k of who){const seen=await walk(A,`${tag}${k}: `,`${f}-${k}`);check(`${tag}${k} runs all ${PARTS[k]} steps`,seen.length===PARTS[k],seen);
    if(seen.paid)check(`${tag}${k}: says practice does not pay`,/stay the same|no points were added/.test(seen.paid));
    const nx=await A.$('#trBox [data-tr=start]');if(k===who[2]){check(tag+k+' is the last part',!nx&&/You did it/.test(await box(A)));await A.click('#trBox [data-tr=end]')}else await nx.click();await w(A)}
   check(tag+'after the tour nothing is left over',!/Practice quest/.test(await A.textContent('#main'))&&!await A.isVisible('#trBox')&&!await has(A,'.trOffer'))}
  await A.evaluate(()=>dispatchEvent(new Event('pagehide')));
  check(tag+'nothing was saved',await data(A)===before,[before,await data(A)]);
  const u=await uses(A);check(tag+'usage counts only the tours',JSON.stringify(u)==='{"tour":6}',u);
  await A.reload();await w(A,700);check(tag+'not offered again after a reload',!await has(A,'.trOffer'));
  await A.click('[data-a=qsub][data-s=Math]');await A.click('#addF button.go');await w(A);
  check(tag+'a real quest still saves and pays',await A.textContent('#coins')==='2',await A.textContent('#coins'));
 }));
 const start=async(p,who,k)=>{await p.click('#tourBtn');await p.click(`#trBox [data-k=${who}]`);await p.click(`.trParts [data-k=${k}]`);await w(p)};
 const S={settings:{name:'Alex',updatedAt:1,hide:['math','geography']},rewards:[],gone:[],usage:{},days:{}};
 const B=await dev(S);check('existing family is not offered the tour',!await has(B,'.trOffer')&&await has(B,'#tourBtn'));
 await start(B,'kid','kid2');const seen=await walk(B,'hidden subjects: ');check('hidden subjects are left out of the tour',seen.join('|')==='Open the help page|Study|English',seen);
 await B.click('#trBox [data-tr=end]');await start(B,'kid','kid');
 await B.click('#trBox [data-tr=read]');await w(B);check('read to me speaks this step and why',(await B.evaluate(()=>__said)).some(x=>/tap a subject.*in your head/.test(x)));
 await B.click('[data-a=qsub][data-s=Other]');await w(B);check('and the next one by itself',(await B.evaluate(()=>__said)).some(x=>/one small piece/.test(x)));
 await B.click('#trBox [data-tr=next]');await B.click('#addF button.go');await w(B);check('"Other" works without typing a subject',/step 4/.test(await box(B)));
 await B.click('[data-tq=sprint]');await w(B);await B.click('#ov [data-tr=end]');await w(B,300);
 check('End tour works during the practice sprint',!await B.isVisible('#ov.on')&&!/Practice quest/.test(await B.textContent('#main')));
 await w(B,5500);check('ended sprint does not come back',!await B.isVisible('#ov.on'));
 await B.click('#tourBtn');await B.click('#trBox [data-tr=skip]');await w(B);check('replay can be skipped',!await B.isVisible('#trBox'));
 await start(B,'parent','parent3');const pin=async()=>{await B.click('button[data-a=unlock]');await B.fill('#pinIn','1234');await B.click('#pinOk');await w(B,300)};await pin();await B.click('.sub [data-p=kids]');await w(B);await B.click('#trBox [data-tr=next]');await w(B);
 check('at the rewards step',/Pick rewards/.test(await box(B)));
 await B.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await w(B);
 check('panel locking mid-tour goes back to the PIN step',/step 1 of/.test(await box(B)));
 await pin();check('and unlocking carries on from the same step',/Pick rewards/.test(await box(B))&&await clear(B,false));
 await B.keyboard.press('Escape');await w(B);check('Escape ends the tour',!await B.isVisible('#trBox'));
 const C=await dev(null);await C.click('.trOffer [data-tr=skip]');await w(C);await C.reload();await w(C,700);check('Skip is remembered',!await has(C,'.trOffer'));
 for(const p of pages)if(p.errs.length)check('no page errors',false,p.errs);check('all pages ran',pages.length===4);
 console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
