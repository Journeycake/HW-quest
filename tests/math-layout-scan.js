// Layout scan of every Math guide (Usual and Harder) on iPad and iPhone, light and dark: finds sideways overflow and page errors.
// Run: node tests/math-layout-scan.js   (screenshots of anything that fails go to /tmp/hwq-mlay-*.png)
require('./midday');
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8797;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(r)}).listen(PORT);
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info).slice(0,400)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();
 for(const [dn,d,dark] of [['iPad',devices['iPad Pro 11'],false],['iPhone',devices['iPhone 13'],false],['iPhone dark',devices['iPhone 13'],true]]){
  const c=await b.newContext({...d,colorScheme:dark?'dark':'light',serviceWorkers:'block'});
  await c.route('https://*.supabase.co/**',r=>r.abort());await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true})});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(800);
  await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.waitForTimeout(200);
  const ids=await p.evaluate(()=>HWQMath.CARDS.map(c=>c.id));const bad=[];
  for(const lvl of ['usual','hard']){for(const id of ids){
    await p.evaluate(id=>{const x=document.createElement('button');x.dataset.m='open';x.dataset.id=id;document.body.append(x);x.click();x.remove()},id);
    if(!(await p.$('.mEx .mQ')))bad.push({id,lvl,missing:'no worked example shown'});
    if(lvl==='hard'){const h=await p.$('.mLvl [data-v=hard][aria-pressed=false]');if(h)await h.click()}
    const o=await p.evaluate(()=>{const w=document.documentElement.clientWidth;const over=[...document.querySelectorAll('.mEx *, .mTry *, .mMeth *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>w+1}).map(e=>e.className+':'+(e.textContent||'').slice(0,40));return{sw:document.documentElement.scrollWidth>w+1,over:over.slice(0,3)}});
    if(o.sw||o.over.length){bad.push({id,lvl,...o});if(bad.length<=3)await p.screenshot({path:`/tmp/hwq-mlay-${dn.replace(/ /g,'')}-${id}-${lvl}.png`})}
    await p.evaluate(()=>{const x=document.querySelector('[data-m=back]');if(x)x.click()});
  }}
  check(`${dn}: no guide spills sideways (183 guides × 2 levels)`,!bad.length,bad.slice(0,6));
  check(`${dn}: no page errors`,!errs.length,errs.slice(0,3));
  await c.close()}
 await b.close();srv.close();console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
