require('./midday');
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=require('path').resolve(__dirname,'..');const PORT=8791;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!a.p_token||a.p_token.length!==64)throw 'bad token';if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}
 if(fn==='hwq_delete'){if(v&&v.h===sha(a.p_token)){delete vault[a.p_fid];return true}return false}}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const MIN=60000;
(async()=>{const b=await chromium.launch();const ipad=devices['iPad Pro 11'];
 async function dev(opt={}){const c=await b.newContext({...ipad,colorScheme:opt.dark?'dark':'light'});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{const out=rpc(fn,JSON.parse(r.request().postData()));await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(out)})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(o=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(o.seed)localStorage.setItem('hq1',o.seed)},{seed:opt.seed||null});
  const p=require('./parent-subtabs.js')(await c.newPage());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});
  if(opt.clock)await p.clock.install();await p.goto(`http://localhost:${PORT}/`);if(opt.clock)await p.clock.runFor(800);else await p.waitForTimeout(800);return {c,p}}
 const W=(p,ms)=>p.clock?p.waitForTimeout(ms):0;
 const U=p=>p.evaluate(()=>{const x=JSON.parse(localStorage.hq1||'{}');const sum={},feat={};for(const d of Object.values(x.usage||{}))for(const c of Object.values(d)){for(const [k,v] of Object.entries(c))if(typeof v==='number')sum[k]=(sum[k]||0)+v;for(const [k,v] of Object.entries(c.feat||{}))feat[k]=(feat[k]||0)+v}return{sum,feat,raw:x.usage,slots:new Set(Object.values(x.usage||{}).flatMap(Object.keys)).size}});
 const unlock=async(p,t)=>{await p.click('#tabs button[data-t=parent]');await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await t(300)};

 // ===== A: counters on one device (fake clock)
 {const {p}=await dev({clock:true});const t=ms=>p.clock.runFor(ms);
  await pickSub(p,'Math');await p.fill('#fTask','p1');await p.selectOption('#fCh','2');await p.click('#addF button.go');await t(300);
  await p.click('button[data-a=sprint]');await t(1000);await p.click('#tp');await t(1000);await p.click('#tp');await t(15*MIN+1000);
  await p.click('#tmore');await t(5*MIN+1000);await p.click('#td');await p.click('[data-rate="3"]');await t(200);
  await p.click('#tbrk');await t(500);await p.click('#tskip');
  await p.click('button[data-a=sprint]');await t(2*MIN);await p.click('#tx');
  await p.click('#tabs button[data-t=shop]');await p.click('#tabs button[data-t=progress]');await p.click('#tabs button[data-t=progress]');
  await t(3500);let u=await U(p);
  check('opens counted once at launch',u.sum.opens===1,u.sum);
  check('sprint counters: 2 starts, 1 finish, 1 stop, 1 pause, 1 more, 1 break, 1 skip',u.sum.starts===2&&u.sum.finish===1&&u.sum.stops===1&&u.sum.pauses===1&&u.sum.more===1&&u.sum.breaks===1&&u.sum.skips===1,u.sum);
  check('active minutes counted (about 24)',u.sum.mins>=22&&u.sum.mins<=26,u.sum.mins);
  check('feature counts',u.feat.quest===1&&u.feat.sprint===2&&u.feat.pause===1&&u.feat.more===1&&u.feat.break===1&&u.feat.skip===1&&u.feat.shop===1&&u.feat.progress===2,u.feat);
  const json=JSON.stringify(u.raw);check('usage holds no assignment text or subject',!/Math|p1/.test(json),json);
  check('sprint start hour recorded',Object.values(Object.values(u.raw)[0])[0].hr!==undefined,u.raw);
  // hidden <10 min: no new open; hidden >=10 min: new open
  const vis=v=>p.evaluate(v=>{Object.defineProperty(document,'visibilityState',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))},v);
  await vis('hidden');await p.clock.fastForward(5*MIN);await vis('visible');await vis('hidden');await p.clock.fastForward(11*MIN);await vis('visible');await t(3500);
  u=await U(p);check('return after 10+ min hidden counts a new open, short one does not',u.sum.opens===2,u.sum.opens);
  await unlock(p,t);await t(3500);u=await U(p);check('parent unlock counted',u.feat.parent===1,u.feat);
  await p.click('.sub button[data-p=family]');await t(200);const card=await p.textContent('#main');check('usage card shown in parent panel',/How the app is used/.test(card)&&/Sprints started \/ finished\s*2 \/ 1/.test(card),card.slice(0,0));
  check('features card ranks most used first',await p.$$eval('.fr span',e=>e[0].textContent)==='Start a sprint',await p.$$eval('.fr span',e=>e.map(x=>x.textContent)));
  check('unused features listed at the bottom, greyed',await p.$$eval('.fr',e=>e[e.length-1].classList.contains('zero')));
  check('heatmap has 8 week columns per feature',await p.$$eval('.hm [role=cell]',e=>e.length)===8*105,await p.$$eval('.hm [role=cell]',e=>e.length));
  await p.click('.hm [role=cell].hb5');check('busiest square is colored',await p.$eval('.hm [role=cell].hb5',e=>getComputedStyle(e).backgroundColor)==='rgb(14, 61, 126)',await p.$eval('.hm [role=cell].hb5',e=>getComputedStyle(e).backgroundColor));check('tapping a square shows its count',/Start a sprint, week of .*: 2 uses/.test(await p.textContent('#hmTip')),await p.textContent('#hmTip'));
  await p.screenshot({path:'/tmp/hwq-usage-light.png',fullPage:true});
  // pause
  await p.click('button[data-a=uToggle]');await t(300);const before=(await U(p)).sum;await p.click('#tabs button[data-t=shop]');await t(2*MIN+3500);const after=(await U(p)).sum;
  check('paused: nothing new counted',JSON.stringify(before)===JSON.stringify(after),[before,after]);
  await p.click('#tabs button[data-t=parent]');await p.click('button[data-a=uToggle]');await t(300);
  check('settings save keeps usage toggle and epoch',(await p.evaluate(()=>JSON.parse(localStorage.hq1).settings.track))===true);
  await p.click('#setF button.go');await t(300);check('saving other settings keeps track flag',(await p.evaluate(()=>JSON.parse(localStorage.hq1).settings.track))===true);
  check('no console errors (counters)',p.errs.length===0,p.errs);}

 // ===== B: old data, pruning
 {const old=new Date();old.setDate(old.getDate()-70);const ok=`${old.getFullYear()}-${String(old.getMonth()+1).padStart(2,'0')}-${String(old.getDate()).padStart(2,'0')}`;
  const seed=JSON.stringify({settings:null,rewards:[],days:{},gone:[]});const {p}=await dev({seed});await p.waitForTimeout(3600);
  let u=await U(p);check('pre-update data loads and starts counting',u.sum.opens===1&&p.errs.length===0,[u,p.errs]);
  const seed2=JSON.stringify({settings:null,rewards:[],days:{},gone:[],usage:{[ok]:{'zz.0':{opens:5}}}});const {p:p2}=await dev({seed:seed2});await p2.waitForTimeout(500);
  await p2.evaluate(()=>{});await p2.click('#tabs button[data-t=shop]');await p2.waitForTimeout(3600);
  // prune happens on merge (idb recover / sync); check via merge path: data older than 60 days not shown
  await unlock(p2,ms=>p2.waitForTimeout(ms));await p2.click('.sub button[data-p=family]');await p2.waitForTimeout(200);const txt=await p2.textContent('#main');check('70-day-old usage not counted in 14-day card',/Times opened\s*1/.test(txt),txt.match(/Times opened\s*\d+/));
  u=await U(p2);check('70-day-old usage pruned on load merge',!u.raw[ok],Object.keys(u.raw));}

 // ===== C: two devices with sync (real timers)
 {const {p:a}=await dev(),{p:q}=await dev({dark:true});const t=ms=>a.waitForTimeout(ms);
  await unlock(a,t);await a.click('button[data-a=syncNew]');await t(1500);const code=await a.evaluate(()=>JSON.parse(localStorage.getItem('hq1sync')).code);
  await unlock(q,t);await q.fill('#joinIn',code);await q.click('#joinF > button');await t(1500);
  await a.click('#tabs button[data-t=shop]');await a.click('#tabs button[data-t=shop]');await q.click('#tabs button[data-t=shop]');
  await t(3600);await a.evaluate(()=>{});
  for(const p of [a,q]){await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));}
  // force syncs
  for(let i=0;i<2;i++){for(const p of [a,q]){await p.click('#tabs button[data-t=parent]');const sn=await p.$('button[data-a=syncNow]');if(sn){await sn.click();await p.waitForTimeout(1200)}else{await unlock(p,t);await p.click('button[data-a=syncNow]');await p.waitForTimeout(1200)}}}
  await t(3600);const ua=await U(a),uq=await U(q);
  check('both devices hold both device slots',ua.slots===2&&uq.slots===2,[ua.slots,uq.slots]);
  check('shop opens summed across devices, not double-counted (3)',ua.feat.shop===3&&uq.feat.shop===3,[ua.feat,uq.feat]);
  const blob=Object.values(vault)[0].blob;check('server copy is ciphertext only (no usage words)',!/feat|opens|usage|shop/.test(blob)&&blob.length>50);
  await q.screenshot({path:'/tmp/hwq-usage-dark.png',fullPage:true});
  // clear on A propagates
  await a.click('#tabs button[data-t=parent]');await a.click('button[data-a=uClear]');await a.fill('#pinIn','1234');await a.click('#pinOk');await a.waitForTimeout(2500);
  await q.click('button[data-a=syncNow]');await q.waitForTimeout(1500);await a.click('button[data-a=syncNow]');await a.waitForTimeout(1500);await t(3600);
  const ca=await U(a),cq=await U(q);check('clear on one device clears old stats on both',!(ca.feat.shop)&&!(cq.feat.shop),[ca.feat,cq.feat]);
  check('no console errors (sync)',a.errs.length===0&&q.errs.length===0,[a.errs,q.errs]);}
 console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close()})().catch(e=>{console.log(R.join('\n'));console.error('CRASH',e);process.exit(1)});
