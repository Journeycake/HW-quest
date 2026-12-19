// School check-in, part 1: a daily report card that a parent marks (stage 6c part a).
// Off by default; up to 3 goals with points; "Not today" pays 0 and never subtracts; marks can be changed or cleared and sync between devices.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8797;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();
 async function dev(){const c=await b.newContext({...devices['iPad Pro 11']});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true})});
  const p=require('./parent-subtabs.js')(await c.newPage());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);return p}
 const unlock=async p=>{await p.click('#tabs button[data-t=parent]');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const coins=p=>p.textContent('#coins').then(Number);
 const sub=async(p,k)=>{await p.click('#tabs button[data-t=parent]');await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(150)};
 const pick=async(p,n)=>{await p.click(`#kidBar button:text-is("${n}")`);await p.waitForTimeout(250)};
 const mark=async(p,goal,m)=>{await sub(p,'today');await p.click(`.rcCard button[aria-label="${goal}: ${m==='y'?'yes':'not today'}"]`);await p.waitForTimeout(250)};
 const progress=async p=>{await p.click('#tabs button[data-t=progress]');await p.waitForTimeout(150);return (await p.$('.rcKid'))?p.textContent('.rcKid'):null};

 const A=await dev();await unlock(A);
 // off by default: nothing shows
 await sub(A,'today');check('off by default: no report card in Parent > Today',!(await A.$('.rcCard')));
 check('off by default: no report card in Progress',(await progress(A))===null);
 await sub(A,'kids');check('setup card is in Kids & rewards',!!(await A.$('#rcF'))&&!(await A.isChecked('#rcOn')));
 // turning on with no goals is refused
 await A.check('#rcOn');await A.click('#rcF button.go');await A.waitForTimeout(200);
 await sub(A,'today');check('on with no goals stays hidden',!(await A.$('.rcCard')));
 await sub(A,'kids');await A.check('#rcOn');await A.fill('#rcT0','Turned in all homework');await A.fill('#rcP0','3');await A.fill('#rcT1','Followed directions');await A.fill('#rcP1','2');
 await A.click('#rcF button.go');await A.waitForTimeout(300);
 await sub(A,'today');check('on: report card shows 2 goals in Today',(await A.$$('.rcCard .rcG')).length===2);
 const c0=await coins(A);
 await mark(A,'Turned in all homework','y');check('Yes pays the goal points (+3)',await coins(A)===c0+3,[c0,await coins(A)]);
 await mark(A,'Followed directions','n');check('Not today pays 0 and takes nothing',await coins(A)===c0+3);
 check('marks show as pressed',await A.$eval('.rcCard button[aria-label="Turned in all homework: yes"]',e=>e.getAttribute('aria-pressed'))==='true'&&await A.$eval('.rcCard button[aria-label="Followed directions: not today"]',e=>e.getAttribute('aria-pressed'))==='true');
 await mark(A,'Turned in all homework','y');check('tapping Yes again clears it and removes the points',await coins(A)===c0,await coins(A));
 await mark(A,'Turned in all homework','y');await mark(A,'Turned in all homework','n');check('changing Yes to Not today removes the points, never below',await coins(A)===c0);
 await mark(A,'Turned in all homework','y');check('back to Yes: +3 again, no double pay',await coins(A)===c0+3);
 // note
 await A.fill('.rcNF input','Great day in math');await A.click('.rcNF button');await A.waitForTimeout(250);
 // a past school day
 await A.selectOption('#rcDay',{index:1});await A.waitForTimeout(250);
 check('a past day starts unmarked',await A.$eval('.rcCard button[aria-label="Turned in all homework: yes"]',e=>e.getAttribute('aria-pressed'))==='false');
 await A.click('.rcCard button[aria-label="Followed directions: yes"]');await A.waitForTimeout(250);check('past day Yes pays +2',await coins(A)===c0+5,await coins(A));
 // kid view
 const pv=await progress(A);
 check('Progress shows the report card with marks and the note',!!pv&&pv.includes('Turned in all homework')&&pv.includes('Yes')&&pv.includes('Not yet')&&pv.includes('Great day in math'),pv);
 check('Progress says 2 of 3 goals met',!!pv&&pv.includes('Goals met in the last week: 2 of 3 marked'),pv);
 const log=await A.textContent('.log');check("Today's log shows the paid mark but not the 0-point mark or the note",log.includes('School: Turned in all homework')&&!log.includes('Followed directions')&&!log.includes('Great day'),log);
 // sync to B
 await sub(A,'family');await A.click('button[data-a=syncNew]');await A.waitForTimeout(900);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 const B=await dev();await unlock(B);await B.fill('#joinIn',code);await B.click('#joinF > button');await B.waitForTimeout(1200);
 check('B sees the same points',await coins(B)===c0+5,await coins(B));
 // B clears today's Yes; A gets the change and doesn't bring the old mark back
 await mark(B,'Turned in all homework','y');await sub(B,'family');await B.click('button[data-a=syncNow]');await B.waitForTimeout(800);
 await sub(A,'family');await A.click('button[data-a=syncNow]');await A.waitForTimeout(900);
 check('clear made on B reaches A',await coins(A)===c0+2,await coins(A));
 await A.click('button[data-a=syncNow]');await A.waitForTimeout(700);await sub(B,'family');await B.click('button[data-a=syncNow]');await B.waitForTimeout(800);
 check("A's next sync doesn't bring the cleared mark back to B",await coins(B)===c0+2,await coins(B));
 // two kids: setting is per kid
 await sub(A,'kids');await A.selectOption('#kWho','');await A.fill('#kName','Sam');await A.click('#kidF > button');await A.waitForTimeout(300);
 await pick(A,'Sam');check("Sam's report card is off (per kid)",(await progress(A))===null);
 await sub(A,'kids');check("Sam's setup starts off",!(await A.isChecked('#rcOn')));
 await sub(A,'today');const names=await A.$$eval('.rcCard p b, .rcCard p[style*="font-weight:800"]',x=>x.map(e=>e.textContent));
 check('Today lists only the kid with it on',(await A.$$('.rcCard .rcG')).length===2,names);
 await sub(A,'kids');await A.check('#rcOn');await A.fill('#rcT0','Kind words at recess');await A.click('#rcF button.go');await A.waitForTimeout(300);
 await sub(A,'today');check('Today shows both kids once Sam is on',(await A.$$('.rcCard .rcG')).length===3);
 const sam0=await coins(A);await A.click('.rcCard button[aria-label="Kind words at recess: yes"]');await A.waitForTimeout(250);
 check("Sam's Yes pays Sam (+2 default)",await coins(A)===sam0+2,[sam0,await coins(A)]);
 await pick(A,'Kid 1').catch(()=>{});
 // turning off hides it again and keeps the goals
 await pick(A,'Sam');await sub(A,'kids');await A.uncheck('#rcOn');await A.click('#rcF button.go');await A.waitForTimeout(300);
 check('off again keeps the goal text',(await A.inputValue('#rcT0'))==='Kind words at recess');
 check("Sam's Progress hides it when off",(await progress(A))===null);
 await sub(A,'today');await A.screenshot({path:'/tmp/rc-parent.png',fullPage:false});
 check('no page errors',[A,B].every(p=>!p.errs.length),[A,B].map(p=>p.errs));
 console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
