// Support tools (executive function check, piece 4a): per-kid tools a parent turns on in Parent > Skills check, suggested by weak areas.
// Tiny first step, phone away, "Still on it?" check, guess vs actual time. Off by default; no points added or taken.
const pickSub=require('./pick-subject');const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8801;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();
 const c=await b.newContext({...devices['iPad Pro 11']});
 await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
 await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});
   // a controllable clock so sprints can be fast-forwarded
   const RN=Date.now;let off=0;Date.now=()=>RN()+off;window.__skip=ms=>{off+=ms};const PN=performance.now.bind(performance);performance.now=()=>PN()+off});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);
 const unlock=async()=>{await p.click('#tabs button[data-t=parent]');if(await p.$('#main button[data-a=unlock]')){await p.click('#main button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const skills=async()=>{await unlock();await p.click('.sub button[data-p=skills]');await p.waitForTimeout(150)};
 const coins=()=>p.textContent('#coins').then(Number);
 const addQuest=async(sub,task,ch,guess)=>{await p.click('#tabs button[data-t=quests]');await pickSub(p,sub);await p.fill('#fTask',task);await p.selectOption('#fCh',String(ch));if(guess!=null)await p.fill('#fGuess',String(guess));await p.click('#addF button.go');await p.waitForTimeout(250)};
 const quest=()=>p.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return Object.values(x.days).flatMap(d=>d.quests)});
 // off by default
 await addQuest('Math','Page 1',1);
 check('no guess box while the tool is off',!(await p.$('#fGuess')));
 await p.click('button[data-a=sprint]');await p.waitForTimeout(200);
 check('tools off: sprint starts right away',!!(await p.$('#tt'))&&!(await p.$('.tfirsts')));
 await p.click('#td');await p.click('[data-rate="2"]');await p.click('#tx');await p.waitForTimeout(150);
 // parent: tools card, all off
 await skills();
 check('Support tools card lists 8 tools, all off',(await p.$$('.vtools button[data-a=efTool]')).length===8&&(await p.$$eval('.card button[data-a=efTool]',x=>x.every(e=>e.getAttribute('aria-pressed')==='false'))));
 // a check with weak Start it, Stay on it, Watch the clock, Stop and think suggests matching tools
 await p.selectOption('#efBand','68');await p.click('#efF button.go');await p.waitForTimeout(150);
 const ans=async l=>{await p.click(`.efOpts button:text-is("${l}")`);await p.waitForTimeout(80)};
 const Q={IN:'Very often',TI:'Very often',SA:'Very often',TM:'Very often'};for(const a of ['WM','IN','EC','TI','SA','PL','OR','TM','GP','FL','SM'])await ans(Q[a]||'Rarely or never');
 for(let i=0;i<4;i++){await ans('Often');await ans('Very often');await ans('Quite a bit')}await ans('No');await p.waitForTimeout(200);
 const help=await p.textContent('.efHelp');
 check('results show What may help for the weak areas',['Start it','Stay on it','Watch the clock','Stop and think'].every(x=>help.includes(x))&&!help.includes('Keep it in mind'),help.slice(0,300));
 check('each matching tool has a Turn on button in the results',(await p.$$('.efHelp button[data-a=efTool]')).length===4);
 // turn on all four from the results
 for(const f of ['first','phone','still','guess']){await p.click(`.efHelp button[data-a=efTool][data-f=${f}]`);await p.waitForTimeout(150)}
 check('all four now show On in both places',(await p.$$eval('button[data-a=efTool]',x=>x.filter(e=>['first','phone','still','guess'].includes(e.dataset.f)).every(e=>e.getAttribute('aria-pressed')==='true'))));
 check('saved in settings.tools for a single kid',await p.evaluate(()=>{const t=JSON.parse(localStorage.hq1).settings.tools;return t.first&&t.phone&&t.still&&t.guess}));
 // kid side: guess box, get-ready screen
 const c0=await coins();
 await addQuest('Reading','Chapter 3',2,20);
 check('guess box shows and is saved on the quest',(await quest()).find(q=>q.subject==='Reading')?.guess===20);
 check('adding a quest still pays only the usual points',await coins()===c0+2,[c0,await coins()]);
 await p.click('#tabs button[data-t=quests]');await p.click('.q:has-text("Chapter 3") button[data-a=sprint]');await p.waitForTimeout(200);
 const rd=await p.textContent('#ovIn');
 check('get-ready screen: phone away and tiny first step choices',rd.includes('phone and games out of reach')&&(await p.$$('.tfirsts button')).length===4,rd);
 await p.click('.tfirsts button >> nth=1');await p.waitForTimeout(200);
 check('timer starts and shows the first step',!!(await p.$('#tt'))&&(await p.textContent('.tfirst')).includes('Write my name and number 1'));
 // fast-forward past half of the sprint: Still on it?
 const sprintMin=await p.evaluate(()=>JSON.parse(localStorage.hq1).settings?.sprint||15);
 await p.evaluate(ms=>window.__skip(ms),sprintMin*60000*0.55);await p.waitForTimeout(800);
 check('Still on it? check shows halfway',(await p.textContent('#tsw')).includes('Still on it?'));
 await p.click('#tsd');await p.waitForTimeout(100);check('answer gets a kind reply',(await p.textContent('#tsw')).includes('Back to it'));
 await p.evaluate(ms=>window.__skip(ms),sprintMin*60000*0.3);await p.waitForTimeout(300);
 await p.click('#td');await p.click('[data-rate="2"]');await p.waitForTimeout(200);
 const sp=(await quest()).find(q=>q.subject==='Reading').sprints[0];
 check('sprint keeps first step, phone and still answer, and time',sp.first==='Write my name and number 1'&&sp.phone===1&&sp.still==='d'&&sp.ms>=sprintMin*60000*0.8,sp);
 // second sprint: no first-step question, phone still asked
 await p.click('#tbrk');await p.click('#tskip').catch(async()=>{await p.click('#tx')});await p.waitForTimeout(150);
 await p.click('#tabs button[data-t=quests]');await p.click('.q:has-text("Chapter 3") button[data-a=sprint]');await p.waitForTimeout(200);
 check('second sprint: phone check only, no first-step choices',!!(await p.$('#tgo'))&&!(await p.$('.tfirsts')));
 await p.click('#tgo');await p.waitForTimeout(150);
 await p.evaluate(ms=>window.__skip(ms),60000*sprintMin*0.9);await p.waitForTimeout(300);
 await p.click('#td');await p.click('[data-rate="3"]');await p.waitForTimeout(200);
 const gt=await p.textContent('#ovIn');
 check('finished quest compares guess with actual time',/You guessed 20 minutes\. It took about \d+/.test(gt),gt);
 await p.click('#tx');
 // second kid has its own tools (off)
 await unlock();await p.click('.sub button[data-p=kids]');await p.selectOption('#kWho','');await p.fill('#kName','Sam');await p.click('#kidF > button');await p.waitForTimeout(250);
 await p.click('#kidBar button:text-is("Sam")');await p.waitForTimeout(200);await skills();
 check('second kid: tools are off',await p.$$eval('button[data-a=efTool]',x=>x.every(e=>e.getAttribute('aria-pressed')==='false')));
 await p.click('button[data-a=efTool][data-f=phone]');await p.waitForTimeout(150);
 const ks=await p.evaluate(()=>JSON.parse(localStorage.hq1).kids.map(k=>[k.name,k.tools]));
 check('two kids: tools saved per kid, first kid keeps theirs',ks.find(k=>k[0]==='Sam')?.[1]?.phone===true&&!ks.find(k=>k[0]==='Sam')[1].first,ks);
 await p.click('#kidBar button >> nth=0');await p.waitForTimeout(200);
 check('first kid still has all four on',await p.$$eval('button[data-a=efTool]',x=>{const y=x.filter(e=>['first','phone','still','guess'].includes(e.dataset.f));return y.length>=4&&y.every(e=>e.getAttribute('aria-pressed')==='true')}));
 check('no page errors',!p.errs.length,p.errs);
 await p.screenshot({path:'/tmp/tools-parent.png',fullPage:true});
 await p.click('#tabs button[data-t=quests]');await addQuest('Science','Lab',1,10);await p.click('.q:has-text("Lab") button[data-a=sprint]');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/tools-ready.png'});
 await b.close();srv.close();console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
