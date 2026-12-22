// Support tools part 4b: calm-down button, check-my-work list, step lists, weekly bag clean-out. Per kid, off by default.
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8803;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();
 const c=await b.newContext({...devices['iPad Pro 11']});
 await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
 await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});const RN=Date.now;let off=0;Date.now=()=>RN()+off;window.__skip=ms=>{off+=ms};const PN=performance.now.bind(performance);performance.now=()=>PN()+off});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);
 const unlock=async()=>{await p.click('#tabs button[data-t=parent]');if(await p.$('#main button[data-a=unlock]')){await p.click('#main button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const skills=async()=>{await unlock();await p.click('.sub button[data-p=skills]');await p.waitForTimeout(150)};
 const quests=()=>p.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return Object.values(x.days).flatMap(d=>d.quests)});
 const coins=()=>p.textContent('#coins').then(Number);
 // off by default
 await p.click('#tabs button[data-t=quests]');
 check('off: no bag card, no step picker',!(await p.$('button[data-a=bagq]'))&&!(await p.$('#fTpl')));
 await skills();
 check('Support tools card now lists 8 tools',(await p.$$('.vtools button[data-a=efTool]')).length===8);
 // a check with weak Handle big feelings, Check my work, Make a plan, Have my stuff, Keep it in mind
 await p.selectOption('#efBand','35');await p.click('#efF button.go');await p.waitForTimeout(150);
 const ans=async l=>{await p.click(`.efOpts button:text-is("${l}")`);await p.waitForTimeout(70)};
 const W={WM:1,EC:1,PL:1,OR:1,SM:1};for(const a of ['WM','IN','EC','TI','SA','PL','OR','TM','GP','FL','SM'])await ans(W[a]?'Very often':'Rarely or never');
 for(let i=0;i<5;i++){await ans('Often');await ans('Often');await ans('Quite a bit')}await ans('No');await p.waitForTimeout(200);
 const hb=await p.$$eval('.efHelp button[data-a=efTool]',x=>x.map(e=>e.dataset.f));
 check('results offer calm, check, steps (twice: plan and keep it in mind) and bag',['calm','check','bag'].every(f=>hb.includes(f))&&hb.filter(f=>f==='steps').length===2,hb);
 check('"planned for the next part" lines are gone',!(await p.textContent('.efHelp')).includes('planned for the next part'));
 for(const f of ['calm','check','steps','bag']){await p.click(`.card button[data-a=efTool][data-f=${f}] >> nth=0`).catch(()=>p.click(`.efHelp button[data-a=efTool][data-f=${f}] >> nth=0`));await p.waitForTimeout(120)}
 check('all four on',await p.evaluate(()=>{const t=JSON.parse(localStorage.hq1).settings.tools;return t.calm&&t.check&&t.steps&&t.bag}));
 // bag clean-out
 await p.click('#tabs button[data-t=quests]');await p.waitForTimeout(150);const c0=await coins();
 check('bag card shows on Tonight\'s quests',!!(await p.$('button[data-a=bagq]')));
 await p.click('button[data-a=bagq]');await p.waitForTimeout(250);
 const bq=(await quests()).find(q=>q.bag);
 check('bag quest added with 4 steps and the usual write-down points',bq&&bq.steps.length===4&&await coins()===c0+2,[bq,await coins()]);
 check('bag card gone for the rest of the week',!(await p.$('button[data-a=bagq]')));
 // step list from a template
 await pickSub(p,'Math');await p.fill('#fTask','Worksheet 4');await p.selectOption('#fCh','1');await p.selectOption('#fTpl','sheet');await p.click('#addF button.go');await p.waitForTimeout(250);
 const mq=(await quests()).find(q=>q.subject==='Math');
 check('worksheet template gives 4 steps',mq?.steps?.map(x=>x.t).join('|')==='Read the directions|Do the ones I know first|Go back to the hard ones|Check my answers',mq);
 // own steps win over the template
 await pickSub(p,'Science');await p.fill('#fTask','Lab report');await p.selectOption('#fCh','1');await p.selectOption('#fTpl','proj');await p.fill('#fSteps','Find my data\nDraw the chart\n\nWrite the conclusion');await p.click('#addF button.go');await p.waitForTimeout(250);
 check('own steps are used, blank lines dropped',(await quests()).find(q=>q.subject==='Science')?.steps?.map(x=>x.t).join('|')==='Find my data|Draw the chart|Write the conclusion');
 // tick a step on the card
 await p.click('.q:has-text("Worksheet 4") button[data-a=qstep][data-i="0"]');await p.waitForTimeout(200);
 check('tap ticks a step on the quest card',(await quests()).find(q=>q.subject==='Math').steps[0].d===1&&await p.$eval('.q:has-text("Worksheet 4") button[data-i="0"]',e=>e.getAttribute('aria-pressed'))==='true');
 // timer shows the next step; tick from the timer
 await p.click('.q:has-text("Worksheet 4") button[data-a=sprint]');await p.waitForTimeout(250);
 check('timer shows step 2 of 4',(await p.textContent('#tstp')).includes('Step 2 of 4: Do the ones I know first'));
 await p.click('#tstep');await p.waitForTimeout(200);check('Done with this step moves to step 3',(await p.textContent('#tstp')).includes('Step 3 of 4'));
 // calm-down: pauses, offers choices, resumes
 check('calm-down button on the timer',!!(await p.$('#tcalm')));
 const before=await p.textContent('#tt');await p.click('#tcalm');await p.waitForTimeout(150);
 check('calm-down pauses the timer and shows 5 choices',(await p.textContent('#tp'))==='Resume'&&(await p.$$('[data-calm]')).length===5);
 await p.evaluate(()=>window.__skip(120000));await p.waitForTimeout(700);
 check('time does not run while calming down',(await p.textContent('#tt'))===before,[before,await p.textContent('#tt')]);
 await p.click('[data-calm="0"]');await p.waitForTimeout(100);check('a choice shows its tip',(await p.textContent('#tcalmTip')).includes('Breathe in'));
 await p.click('#tcalmok');await p.waitForTimeout(150);check('ready: timer resumes and the button comes back',(await p.textContent('#tp'))==='Pause'&&!!(await p.$('#tcalm')));
 // last chunk: check-my-work list before rating
 await p.click('#td');await p.waitForTimeout(150);
 check('check-my-work list shows on the last chunk',(await p.$$('[data-chk]')).length===4);
 await p.click('[data-chk="0"]');await p.click('[data-chk="1"]');await p.click('[data-chk="1"]');await p.click('[data-chk="3"]');await p.waitForTimeout(100);
 check('items toggle',await p.$$eval('[data-chk]',x=>x.map(e=>e.getAttribute('aria-pressed')).join())==='true,false,false,true');
 await p.click('#tchkok');await p.waitForTimeout(100);check('Done! goes on to the focus rating',!!(await p.$('[data-rate]')));
 await p.click('[data-rate="2"]');await p.waitForTimeout(200);
 const sp=(await quests()).find(q=>q.subject==='Math').sprints[0];
 check('sprint records calm and check-list counts',sp.calm===1&&sp.chk===2,sp);
 await p.click('#tx');
 // a 2-chunk quest: no check list after chunk 1
 await pickSub(p,'Reading');await p.fill('#fTask','Ch 2');await p.selectOption('#fCh','2');await p.click('#addF button.go');await p.waitForTimeout(250);
 await p.click('.q:has-text("Ch 2") button[data-a=sprint]');await p.waitForTimeout(200);await p.click('#td');await p.waitForTimeout(150);
 check('no check list before the last chunk',!(await p.$('[data-chk]'))&&!!(await p.$('[data-rate]')));
 check('no page errors',!p.errs.length,p.errs);
 await p.click('[data-rate="2"]');await p.click('#tx');await p.click('#tabs button[data-t=quests]');await p.screenshot({path:'/tmp/tools-b-quests.png',fullPage:true});
 await b.close();srv.close();console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
