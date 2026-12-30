// Skills check rechecks: reminder after 3 months (changeable), one-tap recheck that can ask the kid again, change since the last check.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8807;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();
 const c=await b.newContext({...devices['iPad Pro 11']});
 await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
 await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});const RN=Date.now;let off=0;Date.now=()=>RN()+off;window.__skip=ms=>{off+=ms};try{speechSynthesis.speak=()=>{};speechSynthesis.cancel=()=>{}}catch(e){}});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);
 const unlock=async()=>{await p.click('#tabs button[data-t=parent]');if(await p.$('#main button[data-a=unlock]')){await p.click('#main button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const sub=async t=>{await unlock();await p.click(`.sub button[data-p=${t}]`);await p.waitForTimeout(150)};
 const ans=async l=>{await p.click(`.efQ .efOpts button:text-is("${l}")`);await p.waitForTimeout(60)};
 const recs=()=>p.evaluate(()=>(JSON.parse(localStorage.hq1).ef||[]));
 const order=['WM','IN','EC','TI','SA','PL','OR','TM','GP','FL','SM'];
 // first check: Start it is a problem
 await sub('skills');check('no reminder line before any check',!(await p.$('#efEvery'))&&!(await p.$('.efDue')));
 await p.selectOption('#efBand','35');await p.click('#efF button.go');await p.waitForTimeout(150);
 for(const a of order)await ans(a==='TI'?'Very often':'Rarely or never');await ans('Often');await ans('Often');await ans('Quite a bit');await ans('No');await p.waitForTimeout(150);
 let t=await p.textContent('.efIntro');check('next recheck date shown, 3 months by default',t.includes('Next recheck')&&(await p.inputValue('#efEvery'))==='3',t.slice(-200));
 check('first results have no change line',!(await p.$('.efChSum')));
 // kid's own check
 await p.selectOption('#efKBand','35');await p.click('button[data-a=efKAsk]');await p.waitForTimeout(100);
 await p.click('#tabs button[data-t=quests]');await p.waitForTimeout(150);await p.click('button[data-a=kcStart]');await p.waitForTimeout(150);
 for(let i=0;i<11;i++){await p.click('.kcQ .efOpts button[data-v="2"]');await p.waitForTimeout(50)}await p.click('button[data-a=kcDone]');await p.waitForTimeout(150);
 // not due yet after 80 days; due after 95
 await p.evaluate(()=>window.__skip(80*864e5));await sub('today');check('not due after 80 days',!(await p.$('.efDueP')));
 await p.evaluate(()=>window.__skip(15*864e5));await p.click('.sub button[data-p=skills]');await p.waitForTimeout(100);await p.click('.sub button[data-p=today]');await p.waitForTimeout(150);
 check('Parent Today shows recheck due',!!(await p.$('.efDueP'))&&(await p.textContent('.efDueP')).includes('last check'));
 check('Skills check tab shows a badge',(await p.textContent('.sub button[data-p=skills]')).includes('1'));
 await p.click('.efDueP button[data-a=efGo]');await p.waitForTimeout(150);
 check('Open Skills check goes to Skills check',await p.getAttribute('.sub button[data-p=skills]','aria-selected')==='true'&&!!(await p.$('.efDue')));
 check('offers to ask the kid again, checked',await p.isChecked('#efAlsoKid'));
 // change reminder to 6 months: not due any more; back to 3
 await p.selectOption('#efEvery','6');await p.waitForTimeout(150);
 check('6 months: saved and not due',(await p.evaluate(()=>JSON.parse(localStorage.hq1).settings.efEvery))===6&&!(await p.$('.efDue'))&&(await p.textContent('.efIntro')).includes('Next recheck'));
 await p.selectOption('#efEvery','0');await p.waitForTimeout(150);check('off: no reminder, no date',!(await p.$('.efDue'))&&!(await p.textContent('.efIntro')).includes('Next recheck'));
 await p.click('.sub button[data-p=today]');await p.waitForTimeout(100);check('off: nothing on Today',!(await p.$('.efDueP')));
 await p.click('.sub button[data-p=skills]');await p.waitForTimeout(100);await p.selectOption('#efEvery','3');await p.waitForTimeout(150);
 // recheck: Start it better, Keep it in mind harder
 await p.click('button[data-a=efRe]');await p.waitForTimeout(150);
 let r=await recs();const nr=r.find(x=>!x.done&&x.who!=='kid');
 check('recheck uses the same grade band and follows up the same areas',nr&&nr.band==='35'&&nr.fu.includes('TI'),nr);
 check('kid asked again',r.some(x=>x.who==='kid'&&!x.done));
 for(const a of order)await ans(a==='WM'?'Very often':'Rarely or never');
 const q=await p.textContent('.efQ');check('follow-ups for the area followed up last time',q.includes('More about one area'));
 await ans('Often');await ans('Often');await ans('Quite a bit');await ans('Rarely or never');await ans('Rarely or never');await ans('Not at all');await ans('No');await p.waitForTimeout(200);
 const res=await p.textContent('.efRes');
 check('summary: better and harder',res.includes('Better: Start it')&&res.includes('Harder: Keep it in mind'),res.slice(0,600));
 check('row shows what it was',res.includes('better (was needs a lot of support)')||res.includes('better (was needs support)'),res.slice(0,900));
 check('about the same for unchanged areas',res.includes(': about the same'));
 check('Past checks lists both',(await p.$$('button[data-a=efView]')).length===2);
 await p.click('button[data-a=efView] >> nth=1');await p.waitForTimeout(150);check('the oldest check has no change line',!(await p.$('.efChSum')));
 check('no longer due after the recheck',!(await p.$('.efDue'))&&(await p.textContent('.efIntro')).includes('Next recheck'));
 // kid does it again: better on all
 await p.click('#tabs button[data-t=quests]');await p.waitForTimeout(150);await p.click('button[data-a=kcStart]');await p.waitForTimeout(150);
 for(let i=0;i<11;i++){await p.click('.kcQ .efOpts button[data-v="0"]');await p.waitForTimeout(50)}await p.click('button[data-a=kcDone]');await p.waitForTimeout(150);
 await sub('skills');const ka=await p.textContent('.kcAsk');
 check('kid answers compared with last time',ka.includes('Compared with')&&ka.includes('(better, was a lot)'),ka.slice(0,500));
 check('no page errors',!p.errs.length,p.errs);
 await p.screenshot({path:'/tmp/recheck.png',fullPage:true});
 await b.close();srv.close();console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
