// Browser tests for the Math help tab on an iPad Pro 11 profile, light and dark.
// Run: node tests/math-ui-test.js   (screenshots go to /tmp/hwq-math-*.png)
require('./midday');
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8793;let block=null;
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

 for(const dark of [false,true]){const tag=dark?'dark':'light';const {c,p}=await dev({dark});
  await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.waitForTimeout(200);
  check(`[${tag}] Math help tab opens with search`,await p.isVisible('#mSearch'));
  const all=await p.$$eval('#mRes details.mStrand .mItem',e=>e.length);
  const NC=await p.evaluate(()=>HWQMath.CARDS.length),NS=await p.evaluate(()=>Object.keys(HWQMath.STRANDS).length);
  check(`[${tag}] browse lists all ${NC} guides in ${NS} strands`,all===NC&&(await p.$$('#mRes details.mStrand')).length===NS,all);
  await p.click('[data-m=band][data-b="0"]');const k2=await p.$$eval('#mRes details.mStrand .mItem',e=>e.length);
  check(`[${tag}] K–2 filter narrows the list`,k2>5&&k2<55,k2);
  await p.click('[data-m=band][data-b=""]');
  await p.fill('#mSearch','percent of');await p.waitForTimeout(100);
  check(`[${tag}] search "percent of" finds the guide`,(await items(p)).slice(0,3).includes('percent-of'),await items(p));
  await p.fill('#mSearch','3/4 + 1/6');await p.waitForTimeout(100);
  const it=await items(p);check(`[${tag}] typed problem is recognised (unlike fractions first)`,it[0]==='add-unlike'&&/Looks like/.test(await p.textContent('#mRes .mItem')),it);
  await p.fill('#mSearch','2x + 5 = 17');await p.waitForTimeout(100);
  check(`[${tag}] typed equation is recognised`,(await items(p))[0]==='two-step',await items(p));
  await p.fill('#mSearch','fracshuns');await p.waitForTimeout(100);
  check(`[${tag}] misspelling still finds fractions`,(await items(p)).some(x=>/fraction/.test(x)),await items(p));
  await p.fill('#mSearch','zzqqxx');await p.waitForTimeout(100);
  check(`[${tag}] no-match message`,/No guide matches/.test(await p.textContent('#mRes')));
  await p.fill('#mSearch','proportion');await p.waitForTimeout(100);await p.click('#mRes .mItem[data-id=proportion-missing]');await p.waitForTimeout(150);
  check(`[${tag}] guide opens`,/Solve a proportion/.test(await p.textContent('#main h2')));
  const s0=await p.textContent('.mMeth ol');await p.click('[data-m=meth][data-i="1"]');const s1=await p.textContent('.mMeth ol');
  check(`[${tag}] method picker switches the steps`,s0!==s1&&/diagonally/.test(s1));
  const n0=await p.$$eval('.mEx li',e=>e.length);await p.click('[data-m=exNext]');const n1=await p.$$eval('.mEx li',e=>e.length);
  check(`[${tag}] worked example reveals one step at a time`,n0===1&&n1===2,[n0,n1]);
  await p.click('[data-m=exAll]');check(`[${tag}] show all hides the button`,!(await p.$('[data-m=exNext]')));
  await p.fill('.mAns','999');await p.click('[data-m=check]');
  check(`[${tag}] wrong answer gets a hint, not a pass`,/Not quite|sign|close/i.test(await p.textContent('.mMsg'))&&!(await p.$('.mMsg.ok')),await p.textContent('.mMsg'));
  await p.click('[data-m=hint]');check(`[${tag}] show a step reveals a step`,(await p.$$('.mFb li')).length===1);
  await p.click('[data-m=pre]').catch(()=>{});
  await open(p,'mult-facts');await p.waitForTimeout(100);
  for(let i=0;i<3;i++){const q=await p.textContent('.mTry .mQ');const m=[0,...q.match(/\d+/g)];await p.fill('.mAns',String(m[1]*m[2]));await p.press('.mAns','Enter');
   check(`[${tag}] right answer accepted (${q})`,!!(await p.$('.mMsg.ok')),await p.textContent('.mMsg'));await p.click('[data-m=new]')}
  await open(p,'even-odd');await p.waitForTimeout(100);{const q=await p.textContent('.mTry .mQ');const n=+q.match(/\d+/)[0];await p.click(`[data-m=pick][data-v=${n%2?'odd':'even'}]`);
   check(`[${tag}] choice answer accepted`,!!(await p.$('.mMsg.ok')))}
  await p.click('[data-m=home]');check(`[${tag}] back keeps the last search`,(await p.inputValue('#mSearch'))==='proportion');await p.fill('#mSearch','');await p.waitForTimeout(100);check(`[${tag}] opened guides appear under "Opened lately"`,/Opened lately/.test(await p.textContent('#mRes')));
  // every guide renders without overflow or errors
  if(!dark){const bad=[];for(const id of await p.evaluate(()=>HWQMath.CARDS.map(c=>c.id))){await open(p,id);
     const o=await p.evaluate(()=>({w:document.documentElement.scrollWidth,iw:innerWidth,und:/undefined|NaN|\[object/.test(document.querySelector('#main').textContent)}));if(o.w>o.iw||o.und)bad.push(id)}
    check('every guide renders on iPad with no overflow, "undefined" or "NaN"',!bad.length,bad)}
  await open(p,'proportion-missing');await p.waitForTimeout(100);await p.screenshot({path:`/tmp/hwq-math-guide-${tag}.png`,fullPage:true});
  await p.click('[data-m=home]');await p.screenshot({path:`/tmp/hwq-math-home-${tag}.png`});
  await p.reload();await p.waitForTimeout(600);await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');
  check(`[${tag}] grade filter and recents kept after reload`,/Opened lately/.test(await p.textContent('#mRes')));
  check(`[${tag}] no console errors`,!p.errs.length,p.errs);await c.close()}

 // ===== quests, pins, sprint dialog, usage (fake clock)
 {const {c,p}=await dev({clock:true});const t=ms=>p.clock.runFor(ms);
  await pickSub(p,'Math');await p.fill('#fTask','Worksheet 4, ratios');await p.click('#addF button.go');await t(300);
  await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await t(100);await open(p,'proportion-missing');await t(100);
  const qid=await p.$eval('.mLinkQ option:nth-child(2)',o=>o.value);await p.selectOption('.mLinkQ',qid);await t(400);
  await p.click('#tabs button[data-t=quests]');await t(200);
  check('linked guide shows on the quest',/Math guide: Solve a proportion/.test(await p.textContent('#main')));
  await p.click('button[data-a=mguide]');await t(200);
  check('quest button opens the guide in Math help',/Solve a proportion/.test(await p.textContent('#main h2'))&&await p.getAttribute('#tabs [data-t=help]','aria-selected')==='true'&&await p.getAttribute('.hSub [data-h=math]','aria-selected')==='true');
  await p.click('#tabs button[data-t=quests]');await t(200);await p.click('button[data-a=sprint]');await t(1000);
  check('sprint screen has a Math guide button',await p.isVisible('#tguide'));
  const tt0=await p.textContent('#tt');await p.click('#tguide');await t(3000);
  check('guide opens over the timer',await p.evaluate(()=>document.querySelector('#mDlg').open)&&/Solve a proportion/.test(await p.textContent('#mDlgIn')));
  await p.fill('#mDlg .mAns','1');await p.click('#mDlg [data-m=check]');check('practice works inside the sprint dialog',(await p.textContent('#mDlg .mMsg')).length>3);
  check('timer keeps running behind the guide',(await p.textContent('#tt'))!==tt0,[tt0,await p.textContent('#tt')]);
  await p.click('#mDlg [data-m=home]');await t(100);check('dialog can browse all guides',await p.isVisible('#mDlg #mSearch'));
  await p.click('#mDlg [data-m=dlgx]');await t(100);check('Back to the timer closes the guide',!(await p.evaluate(()=>document.querySelector('#mDlg').open))&&await p.isVisible('#tt'));
  await p.click('#tguide');await t(200);await p.screenshot({path:'/tmp/hwq-math-sprint.png'});await t(16*MIN);
  check('guide closes when the sprint ends so "Time\'s up" is seen',!(await p.evaluate(()=>document.querySelector('#mDlg').open))&&/Time's up/.test(await p.textContent('#ovIn')));
  await p.click('#td');await p.click('[data-rate="3"]');await t(200);await p.click('#tx');await t(200);
  // non-math quest: no button
  await pickSub(p,'Spanish');await p.fill('#fTask','vocab');await p.click('#addF button.go');await t(300);
  const sp=await p.$$('button[data-a=sprint]');await sp[sp.length-1].click();await t(500);check('no Math guide button on a non-math quest',!(await p.$('#tguide')));await p.click('#tx');await t(200);
  // parent pin
  await p.click('#tabs button[data-t=parent]');await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await t(300);
  await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await t(100);await open(p,'slope-intercept');await t(100);await p.click('[data-m=pin]');await t(300);
  await p.click('button[data-a=lock]').catch(()=>{});
  await p.click('[data-m=home]');await t(100);
  check('pinned guide shows at the top for the student',/Pinned by a parent[\s\S]*Slope-intercept|Pinned by a parent[\s\S]*y = mx/i.test(await p.textContent('#mRes')),(await p.textContent('#mRes')).slice(0,200));
  await t(4000);const u=await feat(p);
  check('usage counts the Math features',u.f.math>=1&&u.f.mathguide>=3&&u.f.mathsprint>=2,u.f);
  check('usage counts guide opens per guide',u.mc['proportion-missing']>=2,u.mc);
  await p.click('#tabs button[data-t=parent]');await t(300);if(await p.$('#main button[data-a=unlock]')){await p.click('#main button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await t(250)} // the panel locks on leaving for Quests
  await p.click('.sub button[data-p=family]');await t(200);
  check('parent usage card lists most-opened math guides',/Most-opened math guides/.test(await p.textContent('#main')));
  check('no console errors (quests + sprint)',!p.errs.length,p.errs);await c.close()}

 // ===== symbol bar, "I'm stuck", smart search (real model, on device)
 {const {c,p}=await dev({sw:true});const ext=[];p.on('request',r=>{if(!r.url().startsWith(URL))ext.push(r.url())});
  await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.waitForTimeout(150);
  await p.click('#mSearch');await p.keyboard.type('3');await p.click('.mSym [data-v="÷"]');await p.keyboard.type('4');
  check('symbol bar types into search and keeps focus',(await p.inputValue('#mSearch'))==='3÷4'&&await p.evaluate(()=>document.activeElement.id==='mSearch'),await p.inputValue('#mSearch'));
  check('symbol search is recognised',(await items(p))[0]==='div-fractions'||(await items(p)).includes('div-fractions'),await items(p));
  await p.fill('#mSearch','');await p.waitForTimeout(50);
  await p.click('[data-m=stuck]');check('"I\'m stuck" asks what the problem has',/What does your problem have/.test(await p.textContent('#mRes')));
  await p.click('#mRes [data-m=stuckPick] >> text=A letter, like x');await p.click('#mRes [data-m=stuckPick] >> text=Yes, an = sign');await p.click('#mRes [data-m=stuckPick] >> text=x² in it');
  check('three taps reach the quadratic guides',(await items(p)).includes('quadratic-formula'),await items(p));
  await p.click('[data-m=stuckBack]');check('Back goes up one step',/What does the equation look like/.test(await p.textContent('#mRes')));
  await p.click('[data-m=stuckX]');check('Close returns to browsing',!!(await p.$('#mRes details.mStrand')));
  await open(p,'mult-facts');await p.waitForTimeout(100);await p.click('.mAns');await p.click('.mTry .mSym [data-v="−"]');
  check('answer box has its own symbol bar',(await p.inputValue('.mAns'))==='−');await p.click('[data-m=home]');
  check('smart search is off until turned on',/Turn on/.test(await p.textContent('.mSmart')));
  const t0=Date.now();await p.click('[data-m=smartOn]');
  await p.waitForFunction(()=>HWQMath.sem.state==='ready'||HWQMath.sem.state==='error',null,{timeout:180000});
  const st=await p.evaluate(()=>[HWQMath.sem.state,HWQMath.sem.error]);check('smart search loads on device',st[0]==='ready',st);
  console.log(`  (model ready in ${((Date.now()-t0)/1000).toFixed(1)} s)`);
  const ask=async q=>{await p.fill('#mSearch',q);await p.waitForTimeout(700);return items(p)};
  for(const [q,want] of [['how steep is the line','slope-rate'],['lines that never meet','parallel-perpendicular'],['the u shaped graph','quadratic-graphs'],['split the bill evenly between friends','div-meaning']]){
   const r=await ask(q);check(`smart search: "${q}"`,r.slice(0,3).includes(want),r.slice(0,5))}
  check('typed problems still come first with smart search',(await ask('2x + 5 = 17'))[0]==='two-step');
  check('nonsense still finds nothing',(await ask('zzqqxx')).length===0,await items(p));
  const t1=Date.now();await ask('how do I find the area');const ms=await p.evaluate(async()=>{const a=performance.now();await HWQMath.sem.rank('how do I add fractions with different bottoms');return performance.now()-a});
  check('a smart search takes under half a second',ms<500,ms);
  check('nothing typed leaves the device (no outside requests)',!ext.length,ext);
  check('area now finds the area guides',(await ask('how do I find the area of a triangle')).slice(0,3).includes('area-triangle'),await items(p));
  await ask('how do I graph an ellipse');check('an uncovered topic says so instead of pretending',/isn't in Math help yet/.test(await p.textContent('#mRes')));
  await p.screenshot({path:'/tmp/hwq-math-smart.png'});
  await c.setOffline(true);await p.reload();await p.waitForTimeout(800);await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');
  await p.waitForFunction(()=>HWQMath.sem.state==='ready'||HWQMath.sem.state==='error',null,{timeout:120000});
  check('smart search works offline after the first download',(await ask('how steep is the line')).slice(0,3).includes('slope-rate'),await p.evaluate(()=>HWQMath.sem.error));
  await p.click('[data-m=stuck]');await p.screenshot({path:'/tmp/hwq-math-stuck.png'});
  check('no console errors (smart search)',!p.errs.length,p.errs);await c.close()}

 // ===== tappable math words and "where you'll use this"
 for(const dark of [false,true]){const tag=dark?'dark':'light';const {c,p}=await dev({dark});
  await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.waitForTimeout(150);
  await open(p,'long-div');await p.waitForTimeout(150);
  check(`[${tag}] guide shows where you'll use it`,/Where you'll use this:/.test(await p.textContent('#main .card')));
  const marks=await p.$$eval('#main .mTerm',e=>e.map(x=>x.dataset.w));
  check(`[${tag}] math words in the guide are highlighted`,marks.includes('divisor')&&marks.includes('remainder'),marks);
  const steps=await p.$$eval('.mMeth .mTerm',e=>e.map(x=>x.dataset.w));
  check(`[${tag}] each word is marked once per block`,steps.length===new Set(steps).size,steps);
  await p.click('.mMeth .mTerm[data-w=divisor], #main .mTerm[data-w=divisor] >> nth=0');await p.waitForTimeout(150);
  check(`[${tag}] tapping a word opens its meaning`,await p.isVisible('#tDlg')&&/Divisor/i.test(await p.textContent('#tDlgIn h3')),await p.textContent('#tDlgIn'));
  check(`[${tag}] level follows the guide's grades (3–5 for long division)`,/grades 3–5/.test(await p.textContent('#tDlgIn')),await p.textContent('#tDlgIn'));
  check(`[${tag}] popup has a picture-it line and a where-you'll-use-it line`,/Picture it/.test(await p.textContent('#tDlgIn'))&&/Where you'll use it/.test(await p.textContent('#tDlgIn')));
  check(`[${tag}] simpler is off at the lowest level`,await p.$eval('[data-m=tLv][data-d="-1"]',e=>e.disabled));
  await p.click('[data-m=tLv][data-d="1"]');check(`[${tag}] older-students button moves up a level`,/grades 6–8/.test(await p.textContent('#tDlgIn')));
  if(!dark)await p.screenshot({path:'/tmp/hwq-math-word.png'});else await p.screenshot({path:'/tmp/hwq-math-word-dark.png'});
  await p.click('[data-m=tx]');check(`[${tag}] Close shuts the popup`,!(await p.isVisible('#tDlg')));
  await p.click('#main .mTerm[data-w=dividend] >> nth=0').catch(()=>{});await p.waitForTimeout(100);
  if(await p.isVisible('#tDlg')){check(`[${tag}] everyday-meaning warning shows for words like dividend`,/Careful:/.test(await p.textContent('#tDlgIn')));await p.mouse.click(5,5);await p.waitForTimeout(100);
   check(`[${tag}] tapping outside closes the popup`,!(await p.isVisible('#tDlg')))}
  await p.click('[data-m=home]');await p.click('[data-m=band][data-b="0"]');await open(p,'even-odd');await p.waitForTimeout(100);
  await p.click('#main .mTerm[data-w=even] >> nth=0');await p.waitForTimeout(100);
  check(`[${tag}] grade picker K–2 gives the K–2 explanation`,/grades K–2/.test(await p.textContent('#tDlgIn'))&&/two equal groups/.test(await p.textContent('#tDlgIn')),await p.textContent('#tDlgIn'));
  await p.click('[data-m=tx]');await p.click('[data-m=home]');await p.click('[data-m=band][data-b="4"]');
  await p.fill('#mSearch','what does slope mean?');await p.waitForTimeout(100);
  check(`[${tag}] searching a word offers its meaning first`,/What does “slope” mean\?/.test(await p.textContent('#mRes .mItem')));
  await p.click('#mRes [data-m=term]');await p.waitForTimeout(100);
  check(`[${tag}] Algebra 2 band gives the high school explanation`,/high school/.test(await p.textContent('#tDlgIn')));
  await p.click('[data-m=tGo]');await p.waitForTimeout(150);
  check(`[${tag}] popup can open the guide that teaches the word`,!(await p.isVisible('#tDlg'))&&/Slope from two points/.test(await p.textContent('#main h2')));
  await p.click('[data-m=home]');await p.click('[data-m=band][data-b=""]');
  await p.waitForTimeout(3500);const u=await feat(p);check(`[${tag}] usage counts math word taps`,u.f.mathword>=3,u.f);
  check(`[${tag}] no console errors (math words)`,!p.errs.length,p.errs);await c.close()}

 // ===== worked examples: at least 3 per guide, in different forms, and more on request
 {const {c,p}=await dev();await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.waitForTimeout(150);
  await open(p,'long-div');await p.waitForTimeout(150);
  check('worked examples show 3 example tabs',(await p.$$('.mEx [data-m=exPick]')).length===3);
  const qs=[],forms=[];for(let i=0;i<3;i++){await p.click(`.mEx [data-m=exPick][data-i="${i}"]`);qs.push(await p.textContent('.mEx .mQ'));forms.push(await p.textContent('.mEx .mExForm'))}
  check('the 3 examples are different problems',new Set(qs).size===3,qs);
  check('the examples come in different forms (one is a word problem)',new Set(forms).size>=2&&forms.some(f=>/Word problem/.test(f)),forms);
  await p.click('.mEx [data-m=exPick][data-i="1"]');check('each example starts with one step shown',(await p.$$('.mEx .mOl li')).length===1);
  await p.click('.mEx [data-m=exAll]');check('show all works on any example',!(await p.$('.mEx [data-m=exNext]')));
  await p.click('.mEx [data-m=exMore]');const q4=await p.textContent('.mEx .mQ');
  check('"Show another example" adds a 4th, new example and opens it',(await p.$$('.mEx [data-m=exPick]')).length===4&&!qs.includes(q4)&&await p.$eval('.mEx [data-m=exPick][data-i="3"]',e=>e.getAttribute('aria-pressed')==='true'),q4);
  const tq=[];for(let i=0;i<4;i++){tq.push(await p.textContent('.mTry .mQ'));await p.click('.mTry [data-m=new]');await p.waitForTimeout(50)}
  check('practice problems take turns through the forms',tq.some(q=>/shared|quotient/.test(q))&&tq.some(q=>/^[\d,]+ ÷ \d+ = \?$/.test(q.trim())),tq);
  await p.screenshot({path:'/tmp/hwq-math-examples.png'});
  for(const id of ['count-on','radicals-simplify','slope-rate','correlation','shapes-2d']){await open(p,id);await p.waitForTimeout(80);
   check(`${id}: has 3 example tabs`,(await p.$$('.mEx [data-m=exPick]')).length===3)}
  await p.waitForTimeout(3500);const u=await feat(p);check('usage counts "Show another example"',u.f.mathmore>=1,u.f);
  check('no console errors (worked examples)',!p.errs.length,p.errs);await c.close()}

 // ===== offline: service worker caches the math files
 {const {c,p}=await dev({sw:true});await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(1200);
  const SWC=fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const C='([^']+)'/)[1];
  const cached=await p.evaluate(async C=>{const k=await caches.keys();const ch=await caches.open(C);return{k,e:!!(await ch.match('math/engine.js')),l:!!(await ch.match('math/library.js'))&&!!(await ch.match('math/glossary.js'))&&!!(await ch.match('math/uses.js'))&&!!(await ch.match('math/examples.js'))}},SWC);
  check('service worker caches the math files ('+SWC+')',cached.e&&cached.l&&cached.k.includes(SWC),cached);
  await c.setOffline(true);await p.reload();await p.waitForTimeout(800);await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.fill('#mSearch','slope');await p.waitForTimeout(100);
  check('Math help works offline',(await items(p)).length>0);await c.close()}

 // ===== scripts fail to load: app still works, Math tab explains
 {block='math/';const {c,p}=await dev();await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');
  check('missing math files show a friendly message',/did not load/.test(await p.textContent('#main')));
  await p.click('#tabs button[data-t=quests]');check('rest of the app still works without them',await p.isVisible('#addF'));
  check('no app errors when math files are missing',!p.errs.filter(e=>!/HWQMath/.test(e)).length,p.errs);block=null;await c.close()}

 await b.close();srv.close();console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
