// Browser tests for the Usual / Harder switch in Math help (math/harder.js) and the fraction-division search fixes.
// Run: node tests/math-hard-ui-test.js   (screenshots go to /tmp/hwq-mhard-*.png)
require('./midday');
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8796;let block=null;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(block&&p.includes(block)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.mjs':'text/javascript','.wasm':'application/wasm','.json':'application/json'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const MIN=60000,URL=`http://localhost:${PORT}/`;
(async()=>{const b=await chromium.launch();const ipad=devices['iPad Pro 11'];
 async function dev(opt={}){const c=await b.newContext({...ipad,colorScheme:opt.dark?'dark':'light',serviceWorkers:opt.sw?'allow':'block'});
  await c.route('https://*.supabase.co/**',r=>r.abort());await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true})});
  const p=require('./parent-subtabs.js')(await c.newPage());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))p.errs.push(m.text())});
  if(opt.clock)await p.clock.install();await p.goto(URL);if(opt.clock)await p.clock.runFor(800);else await p.waitForTimeout(800);return{c,p}}
 const feat=p=>p.evaluate(()=>{const x=JSON.parse(localStorage.hq1||'{}'),f={},mc={};for(const d of Object.values(x.usage||{}))for(const c of Object.values(d)){for(const [k,v] of Object.entries(c.feat||{}))f[k]=(f[k]||0)+v;for(const [k,v] of Object.entries(c.mcard||{}))mc[k]=(mc[k]||0)+v}return{f,mc}});
 const open=(p,id)=>p.evaluate(id=>{const x=document.createElement('button');x.dataset.m='open';x.dataset.id=id;document.body.append(x);x.click();x.remove()},id);
 const items=p=>p.$$eval('#mRes .mItem',e=>e.map(x=>x.dataset.id));
 const {c,p}=await dev();
 await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.waitForTimeout(200);
 for(const q of ['2 1/4 / 3/8','2 1/4/3/8','divide 2 1/4 by 3/8']){await p.fill('#mSearch',q);await p.waitForTimeout(120);check(`search "${q}" finds Divide fractions first`,(await items(p))[0]==='div-fractions',await items(p))}
 await open(p,'div-fractions');await p.waitForTimeout(150);
 check('guide shows the mixed-number step',/mixed number or a whole number, change it to a fraction first/.test(await p.textContent('.mMeth')));
 check('level switch shows in both cards, Usual by default',(await p.$$('.mLvl')).length===2&&(await p.$$eval('.mLvl [data-v=usual]',e=>e.every(x=>x.getAttribute('aria-pressed')==='true'))));
 const usualQ=await p.textContent('.mEx .mQ');
 await p.click('.mLvl [data-v=hard]');await p.waitForTimeout(120);
 check('Harder is pressed in both cards',await p.$$eval('.mLvl [data-v=hard]',e=>e.every(x=>x.getAttribute('aria-pressed')==='true')));
 const hardForms=await p.evaluate(()=>HWQMath.hardForms(HWQMath.CARDS.find(c=>c.id==='div-fractions')).map(f=>f.f));
 const tag=await p.textContent('.mEx .mExForm .tag').catch(()=>'');
 check('worked example is a harder form',hardForms.includes(tag.trim()),{tag,hardForms});
 check('worked example changed',(await p.textContent('.mEx .mQ'))!==usualQ);
 const hp=await p.evaluate(()=>{const P=__math.MS.p;return P&&{q:P.q,f:P.f,a:P.a}});
 check('practice problem is a harder form',hp&&hardForms.includes(hp.f),hp);
 await p.click('.mEx [data-m=exMore]');await p.waitForTimeout(100);
 check('another harder example can be added',(await p.$$('.mExTabs button')).length===4);
 const ans=await p.evaluate(()=>{const a=__math.MS.p.a;return a.k==='num'?String(a.v):''});
 if(ans){await p.fill('.mAns',ans);await p.click('[data-m=check]');await p.waitForTimeout(120);check('right answer to a harder problem is marked correct',/Correct/.test(await p.textContent('.mTry .mMsg')),await p.textContent('.mTry .mMsg'))}
 await p.click('.mTry [data-m=new]');await p.waitForTimeout(80);
 const hp2=await p.evaluate(()=>__math.MS.p.f);check('new problem stays harder',hardForms.includes(hp2),hp2);
 await p.screenshot({path:'/tmp/hwq-mhard-1.png'});
 await p.reload();await p.waitForTimeout(800);await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await open(p,'div-fractions');await p.waitForTimeout(150);
 check('Harder is remembered on this iPad',await p.$eval('.mLvl [data-v=hard]',x=>x.getAttribute('aria-pressed')==='true'));
 await p.click('.mLvl [data-v=usual]');await p.waitForTimeout(80);
 const up=await p.evaluate(()=>__math.MS.p.f||'');check('Usual brings back the usual problems',!hardForms.includes(up),up);
 const all=await p.evaluate(()=>HWQMath.CARDS.filter(c=>!HWQMath.hardForms(c).length).map(c=>c.id));check('every guide has a Harder level',!all.length,all);
 check('no page errors',!p.errs.length,p.errs);
 await b.close();srv.close();console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
