// Executive function check, piece 3: kid self-check. Parent asks; kid answers on Quests (K2 faces + read-aloud, K5, 6–12); shown beside the parent's results.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8804;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();
 const c=await b.newContext({...devices['iPad Pro 11']});
 await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
 await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});window.__said=[];try{speechSynthesis.speak=u=>window.__said.push(u.text);speechSynthesis.cancel=()=>{}}catch(e){}});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);
 p.on('dialog',d=>d.accept());
 const unlock=async()=>{await p.click('#tabs button[data-t=parent]');if(await p.$('#main button[data-a=unlock]')){await p.click('#main button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const skills=async()=>{await unlock();await p.click('.sub button[data-p=skills]');await p.waitForTimeout(150)};
 const quests=async()=>{await p.click('#tabs button[data-t=quests]');await p.waitForTimeout(150)};
 const kidRecs=()=>p.evaluate(()=>(JSON.parse(localStorage.hq1).ef||[]).filter(r=>r.who==='kid'));
 const kans=async v=>{await p.click(`.kcQ .efOpts button[data-v="${v}"]`);await p.waitForTimeout(60)};
 const ask=async band=>{await skills();await p.selectOption('#efKBand',band);await p.click('button[data-a=efKAsk]');await p.waitForTimeout(150)};
 // no ask yet: no kid card
 await quests();check('no kid card before a parent asks',!(await p.$('.kcCard')));
 await skills();check('Skills check shows the kid ask card',!!(await p.$('.kcAsk'))&&(await p.textContent('.kcAsk')).includes('own check'));
 await p.click('button[data-a=efKAsk]');await p.waitForTimeout(100);check('ask needs a grade band',!(await kidRecs()).length);
 await ask('35');let k=await kidRecs();
 check('ask saves a K5 kid record',k.length===1&&k[0].form==='K5'&&!k[0].done,k);
 check('parent sees "Waiting for"',(await p.textContent('.kcAsk')).includes('Waiting for'));
 // kid answers K5
 await quests();check('kid card on Quests (parent mode locked)',!!(await p.$('.kcCard'))&&!(await p.$('.lockBar')));
 await p.click('button[data-a=kcStart]');await p.waitForTimeout(400);
 const q1=await p.textContent('.kcQ .efTx');check('K5 question 1 shown without quote marks',q1.startsWith('I forget what my homework is')&&!q1.includes('"'),q1);
 check('K5 reads aloud by default',(await p.evaluate(()=>window.__said)).some(t=>t.startsWith('I forget what my homework')));
 check('K5 has 3 answers plus "I don\'t know"',(await p.$$('.kcQ .efOpts button')).length===4);
 check('read-aloud toggle on K5',!!(await p.$('button[data-a=kcQuiet]')));
 // WM IN EC TI SA PL OR TM GP FL SM -> A lot on TI, SA, OR
 const K5={TI:2,SA:2,OR:2};const order=['WM','IN','EC','TI','SA','PL','OR','TM','GP','FL','SM'];
 for(let i=0;i<5;i++)await kans(K5[order[i]]??0);
 await p.click('button[data-a=kcLater]');await p.waitForTimeout(150);
 k=await kidRecs();check('finish later keeps 5 answers',Object.keys(k[0].a).length===5&&!k[0].done,k[0].a);
 check('card now says Keep going',(await p.textContent('.kcCard')).includes('Keep going'));
 await p.click('button[data-a=kcStart]');await p.waitForTimeout(200);
 check('resumes at question 6',(await p.textContent('.kcQ')).includes('Question 6 of 12'));
 await p.click('button[data-a=kcBack]');await p.waitForTimeout(100);check('Back goes to question 5',(await p.textContent('.kcQ')).includes('Question 5 of 12'));
 for(let i=4;i<11;i++)await kans(K5[order[i]]??0);
 check('last question is the help pick',(await p.textContent('.kcQ .efTx')).includes('Pick up to 3'));
 for(const c of ['TI','OR','SA'])await p.click(`button[data-a=kcPick][data-c=${c}]`);await p.click('button[data-a=kcPick][data-c=WM]');await p.waitForTimeout(100);
 check('pick stops at 3',(await p.$$('.kcPicks button[aria-pressed=true]')).length===3);
 await p.click('button[data-a=kcPick][data-c=SA]');await p.waitForTimeout(60);
 await p.click('button[data-a=kcDone]');await p.waitForTimeout(200);
 k=await kidRecs();check('kid check saved done with picks TI, OR',k[0].done&&JSON.stringify(k[0].pick)==='["TI","OR"]'&&k[0].a['K5-TI']===2,k[0]);
 check('kid card gone after finishing',!(await p.$('.kcCard'))&&!!(await p.$('#addF')));
 // parent sees answers; parent check with nothing standing out still offers the kid's picks
 await skills();const ka=await p.textContent('.kcAsk');
 check('parent sees kid answers and picks',ka.includes('asked for help with:')&&ka.includes('Start it')&&ka.includes('Have my stuff')&&ka.includes("don't set a level"),ka);
 await p.selectOption('#efBand','35');await p.click('#efF button.go');await p.waitForTimeout(150);
 for(let i=0;i<11;i++){await p.click('.efOpts button:text-is("Rarely or never")');await p.waitForTimeout(60)}await p.click('.efOpts button:text-is("No")');await p.waitForTimeout(200);
 const res=await p.textContent('.efRes');
 check('results show what the kid said',res.includes('said: A lot')&&res.includes('said: Not really'),res.slice(0,400));
 check('K5 kid answers do not change levels',res.includes('No area stands out'));
 const help=await p.textContent('.efHelp').catch(()=>'');
 check('What may help lists the kid picks',help.includes('Start it')&&help.includes('Have my stuff')&&help.includes('your child asked for help'),help.slice(0,300));
 check('a picked area offers its tool',!!(await p.$('.efHelp button[data-a=efTool][data-f=first]'))&&!!(await p.$('.efHelp button[data-a=efTool][data-f=bag]')));
 // 6–12: kid sees more than the parent -> raised one level, views differ
 await p.click('.kcAsk button[data-a=efKDel]');await p.waitForTimeout(150);check('delete kid answers',!(await kidRecs()).length);
 await ask('912');k=await kidRecs();check('9–12 ask uses the teen form',k[0].form==='KT');
 await quests();await p.click('button[data-a=kcStart]');await p.waitForTimeout(200);
 check('teen form has 4 answers plus Skip',(await p.$$('.kcQ .efOpts button')).length===5&&(await p.textContent('.kcQ .efOpts')).includes('Very often'));
 check('teen form does not read aloud on its own',!(await p.evaluate(()=>window.__said)).some(t=>t.startsWith('I forget what was assigned')));
 for(let i=0;i<22;i++)await kans(i===6||i===7?3:0);
 check('teen pick question',(await p.textContent('.kcQ .efTx')).includes('most like help'));
 await p.click('button[data-a=kcDone]');await p.waitForTimeout(150);
 k=await kidRecs();check('teen check done with no picks',k[0].done&&Array.isArray(k[0].pick)&&!k[0].pick.length);
 await skills();const r2=await p.textContent('.efRes');
 check('teen higher by 2+: raised one level and noted',r2.includes('raised one level')&&r2.includes('Start here')&&r2.includes('Start it'),r2.slice(0,500));
 check('teen answers shown as levels',r2.includes('said: Needs a lot of support')&&r2.includes('said: Going OK'));
 // K2: faces, picture, read aloud, single pick
 await p.click('.kcAsk button[data-a=efKDel]');await p.waitForTimeout(150);await ask('K2');
 await quests();await p.evaluate(()=>{window.__said=[]});await p.click('button[data-a=kcStart]');await p.waitForTimeout(400);
 {const t=await p.textContent('.kcQ .efOpts');check('K2 face buttons',['🙂','😐','😟'].every(f=>t.includes(f))&&(await p.$$('.kcQ .kcFace')).length===4,t)}
 await p.screenshot({path:'/tmp/kid-k2.png'});
 check('K2 picture shown',(await p.textContent('.kcIcon')).trim()==='🧠');
 check('K2 question read aloud automatically',(await p.evaluate(()=>window.__said)).some(t=>t.includes('Do you forget')));
 check('K2 has 8 questions plus the pick',(await p.textContent('.kcQ')).includes('of 9'));
 for(let i=0;i<8;i++)await kans(1);
 await p.click('button[data-a=kcPick][data-c=TI]');await p.click('button[data-a=kcPick][data-c=EC]');await p.waitForTimeout(80);
 check('K2 pick is one only',(await p.$$('.kcPicks button[aria-pressed=true]')).length===1);
 check('K2 pick leaves out planning, time and checking',!(await p.$('button[data-a=kcPick][data-c=PL]'))&&!(await p.$('button[data-a=kcPick][data-c=SM]')));
 await p.click('button[data-a=kcDone]');await p.waitForTimeout(150);k=await kidRecs();
 check('K2 saved with one pick',k[0].done&&JSON.stringify(k[0].pick)==='["EC"]'&&k[0].a['K2-WM']===1,k[0]);
 // backup includes kid records
 const back=await p.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return (x.ef||[]).some(r=>r.who==='kid')});check('kid record stored with family data',back);
 // kid actions don't need parent mode, parent actions do
 await quests();check('no parent mode bar on Quests',!(await p.$('.lockBar')));
 check('no page errors',!p.errs.length,p.errs);
 await skills();await p.screenshot({path:'/tmp/kid-check-parent.png',fullPage:true});
 await b.close();srv.close();console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
