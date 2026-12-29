// Parent lock-down (points part 1): wrong-PIN wait, auto-lock, recovery code, reset from another device, 24-hour reset, clock checks.
require('./midday');
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8811;
let ahead=0; // ms added to the time this server reports
const srv=http.createServer((q,r)=>{r.setHeader('Date',new Date(Date.now()+ahead).toUTCString());let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const dk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=n=>dk(new Date(Date.now()+n*86400000));
const ev=(id,pts,kind='sprint')=>({id,at:1,kind,label:'x',pts,qid:'q'+id,kid:'k0'});
const qd=id=>({id:'q'+id,c:1,subject:'Math',task:'p',chunks:1,done:1,packed:true,sprints:[],kid:'k0'});
const dayW=(k,pts)=>({key:k,quests:[qd(k)],events:[ev(k,pts)]});
(async()=>{const b=await chromium.launch();
 async function dev(seed,extra){const c=await b.newContext({...devices['iPad Pro 11']});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(([sd,ex])=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(!localStorage.getItem('hq1seeded')){if(sd)localStorage.setItem('hq1',JSON.stringify(sd));for(const [k,v] of Object.entries(ex||{}))localStorage.setItem(k,v);localStorage.setItem('hq1seeded','1')}},[seed||null,extra||null]);
  const p=await c.newPage();await p.clock.install();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);return p}
 const has=async(p,s)=>!!(await p.$(s));
 const toParent=p=>p.click('#tabs button[data-t=parent]');
 const tryPin=async(p,pin)=>{await p.fill('#pinIn',pin);await p.click('#pinOk');await p.waitForTimeout(120)};
 const unlock=async(p,pin)=>{await toParent(p);await p.click('button[data-a=unlock]');await tryPin(p,pin);await p.waitForTimeout(150)};
 const locked=p=>has(p,'button[data-a=unlock]');
 const S=p=>p.evaluate(()=>JSON.parse(localStorage.hq1).settings||{});
 const sub=async(p,k)=>{await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(150)};
 const coins=p=>p.textContent('#coins').then(Number);

 // ---- default PIN, choosing a PIN, recovery code ----
 const A=await dev({settings:{name:'Alex',updatedAt:1},rewards:[],gone:[],usage:{},days:{[day(-1)]:dayW(day(-1),30)}});
 await toParent(A);
 check('locked card has Forgot the PIN',await has(A,'button[data-a=forgot]'));
 await unlock(A,'1234');
 check('1234 still unlocks',!(await locked(A)));
 check('Today warns that the PIN is still 1234',await has(A,'button[data-a=newPin]'));
 await A.click('button[data-a=newPin]');await A.waitForTimeout(100);
 await A.fill('#np1','5678');await A.fill('#np2','5679');await A.click('#npF button.go');await A.waitForTimeout(100);
 check('PINs that differ are refused',/don't match/.test(await A.textContent('#npErr')));
 await A.fill('#np1','1234');await A.fill('#np2','1234');await A.click('#npF button.go');await A.waitForTimeout(100);
 check('1234 is refused as the new PIN',/other than 1234/.test(await A.textContent('#npErr')));
 await A.fill('#np1','5678');await A.fill('#np2','5678');await A.click('#npF button.go');await A.waitForTimeout(300);
 const code1=(await A.textContent('.recCode')).trim();
 check('recovery code shown once, 12 characters in 3 groups',/^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(code1),code1);
 let s1=await S(A);
 check('new PIN saved, and only a hash of the code',s1.pin==='5678'&&s1.rec&&s1.rec.h&&!JSON.stringify(s1).includes(code1.replace(/-/g,''))&&!JSON.stringify(s1).includes(code1),s1);
 await A.click('#recDlg button[data-rc=close]');
 check('the 1234 warning is gone',!(await has(A,'button[data-a=newPin]')));

 // ---- wrong-PIN wait ----
 await A.click('button[data-a=lock]');await A.click('button[data-a=unlock]');
 for(let i=0;i<4;i++)await tryPin(A,'0000');
 check('after 4 wrong PINs: one more try before a 1-minute wait',/1 more try before a 1-minute wait/.test(await A.textContent('#pinErr')),await A.textContent('#pinErr'));
 await tryPin(A,'0000');
 check('5th wrong PIN starts the wait and disables the box',/Too many wrong PINs/.test(await A.textContent('#pinErr'))&&await A.$eval('#pinIn',e=>e.disabled));
 await A.click('#pinNo');await A.click('button[data-a=unlock]');await A.waitForTimeout(100);
 check('wait still on after closing and reopening',await A.$eval('#pinIn',e=>e.disabled));
 await A.clock.fastForward(61000);await A.waitForTimeout(1200);
 check('after 1 minute the box opens again',!(await A.$eval('#pinIn',e=>e.disabled))&&/try again now/.test(await A.textContent('#pinErr')));
 for(let i=0;i<5;i++)await tryPin(A,'0000');
 const pl=await A.evaluate(()=>JSON.parse(localStorage.hq1pinlock));
 check('next 5 wrong PINs: 2-minute wait',pl.len===2&&pl.left>110000,pl);
 await A.evaluate(()=>{const o=JSON.parse(localStorage.hq1pinlock);o.lvl=9;o.fails=4;delete o.left;localStorage.hq1pinlock=JSON.stringify(o)});await tryPin(A,'0000');
 const pl2=await A.evaluate(()=>JSON.parse(localStorage.hq1pinlock));
 check('the wait never grows past 15 minutes',pl2.len===15,pl2);
 await A.evaluate(()=>{const o=JSON.parse(localStorage.hq1pinlock);o.left=86400000;localStorage.hq1pinlock=JSON.stringify(o)});await A.waitForTimeout(1200);
 const left=await A.evaluate(()=>JSON.parse(localStorage.hq1pinlock).left);
 check('the wait is never longer than its own length',left<=15*60000+2000,left);
 await A.clock.fastForward(15*60000+1000);await A.waitForTimeout(1200);await tryPin(A,'5678');
 check('right PIN after the wait unlocks and clears the count',!(await locked(A))&&await A.evaluate(()=>!JSON.parse(localStorage.hq1pinlock).fails&&!JSON.parse(localStorage.hq1pinlock).lvl));

 // ---- auto-lock ----
 await A.clock.fastForward(2*60000+6000);await A.waitForTimeout(300);
 check('locks after 2 idle minutes',await locked(A));
 await unlock(A,'5678');await A.click('#tabs button[data-t=help]');await A.waitForTimeout(150);
 check('Homework help keeps it open and shows a Lock bar',await has(A,'.lockBar button[data-a=lock]'));
 await toParent(A);check('back on Parent, still open',!(await locked(A)));
 await A.click('#tabs button[data-t=quests]');await toParent(A);
 check('going to Quests locks it',await locked(A));
 await unlock(A,'5678');
 await A.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'visibilityState',{get:()=>'visible',configurable:true})});await A.waitForTimeout(150);
 check('closing or hiding the app locks it',await locked(A));
 await unlock(A,'5678');await sub(A,'settings');await A.fill('#sLock','5');await A.click('#setF button.go');await A.waitForTimeout(200);
 check('auto-lock minutes saved',(await S(A)).lockMin===5);
 await A.clock.fastForward(3*60000);await A.waitForTimeout(300);check('5-minute setting: still open after 3 minutes',!(await locked(A)));
 await A.clock.fastForward(2*60000+6000);await A.waitForTimeout(300);check('5-minute setting: locked after 5',await locked(A));

 // ---- recovery code ----
 await A.click('button[data-a=forgot]');await A.waitForTimeout(100);
 check('help lists the 3 ways',(await A.$$eval('#recDlg h4',x=>x.length))===3);
 await A.fill('#recCodeIn','ABCD-EFGH-JKMN');await A.click('#recF button.go');await A.waitForTimeout(150);
 check('wrong code refused',/doesn't match/.test(await A.textContent('#recErr'))&&await locked(A));
 await A.fill('#recCodeIn',code1.toLowerCase().replace(/-/g,' '));await A.click('#recF button.go');await A.waitForTimeout(300);
 check('right code (any case, spaces ok) unlocks to Settings',!(await locked(A))&&await A.$eval('.sub button[aria-selected=true]',e=>e.dataset.p)==='settings');
 check('then a new PIN is required (no Not now)',await has(A,'#npF')&&!(await has(A,'#recDlg button[data-rc=close]')));
 await A.keyboard.press('Escape');await A.waitForTimeout(100);check('Esc cannot skip it',await A.$eval('#recDlg',d=>d.open));
 await A.fill('#np1','2468');await A.fill('#np2','2468');await A.click('#npF button.go');await A.waitForTimeout(300);
 const code2=(await A.textContent('.recCode')).trim();await A.click('#recDlg button[data-rc=close]');
 check('a new code replaces the used one',code2!==code1&&(await S(A)).pin==='2468');
 await A.click('button[data-a=lock]');await A.click('button[data-a=forgot]');await A.fill('#recCodeIn',code1);await A.click('#recF button.go');await A.waitForTimeout(200);
 check('the used code no longer works',await locked(A));
 await A.click('#recDlg button[data-rc=close]');
 // PIN changed in Settings: new code shown
 await unlock(A,'2468');await sub(A,'settings');await A.fill('#sPin','1357');await A.click('#setF button.go');await A.waitForTimeout(200);check('changing the PIN asks for the current one',await A.isVisible('#pinIn')&&(await S(A)).pin==='2468');await A.fill('#pinIn','2468');await A.click('#pinOk');await A.waitForTimeout(400);
 check('changing the PIN in Settings shows a new code',await has(A,'.recCode')&&(await S(A)).pin==='1357');
 await A.click('#recDlg button[data-rc=close]');

 // ---- another device: reset the PIN from an unlocked device, 24-hour reset ----
 await sub(A,'family');await A.click('button[data-a=syncNew]');await A.waitForTimeout(900);const fam=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 const B=await dev(null,{hq1sync:JSON.stringify({code:fam,joined:true})});await B.waitForTimeout(800);
 check('second device got the family PIN',(await S(B)).pin==='1357');
 await toParent(B);await B.click('button[data-a=unlock]');for(let i=0;i<5;i++)await tryPin(B,'0000');
 check('second device is in a wait',await B.$eval('#pinIn',e=>e.disabled));await B.click('#pinNo');
 await sub(A,'settings');await A.fill('#sPin','8642');await A.click('#setF button.go');await A.waitForTimeout(200);if(await A.isVisible('#pinIn')){await A.fill('#pinIn','1357');await A.click('#pinOk')}await A.waitForTimeout(2500);await A.click('#recDlg button[data-rc=close]');
 await B.evaluate(()=>window.dispatchEvent(new Event('online')));await B.waitForTimeout(1200);
 await B.click('button[data-a=unlock]');await B.waitForTimeout(100);
 check('a new PIN from the other device ends the wait there',!(await B.$eval('#pinIn',e=>e.disabled)),[await S(B),await B.evaluate(()=>localStorage.hq1pinlock),await B.textContent('#sync')]);
 await tryPin(B,'8642');check('and the new PIN works there',!(await locked(B)));
 await B.click('button[data-a=lock]');
 const before=await coins(B);await B.clock.fastForward(40*60000);await B.waitForTimeout(300); // test clocks: A was fast-forwarded, and settings merge newest-wins
 await B.click('button[data-a=forgot]');await B.click('#recDlg button[data-rc=start]');await B.waitForTimeout(2500);await B.click('#recDlg button[data-rc=close]');
 check('reset notice on this device, on every tab',/reset the parent PIN/.test(await B.textContent('#main'))&&(await B.click('#tabs button[data-t=quests]'),/reset the parent PIN/.test(await B.textContent('#main'))));
 await A.evaluate(()=>window.dispatchEvent(new Event('online')));await A.waitForTimeout(1500);
 check('reset notice reaches the other device',/reset the parent PIN/.test(await A.textContent('#main')));
 check('an unlocked parent can cancel it',await has(A,'button[data-a=resetCancel]'));
 await A.click('button[data-a=resetCancel]');await A.waitForTimeout(2500);
 await B.evaluate(()=>window.dispatchEvent(new Event('online')));await B.waitForTimeout(1200);
 check('cancel clears the notice everywhere',!/reset the parent PIN/.test(await B.textContent('#main'))&&!/reset the parent PIN/.test(await A.textContent('#main')));
 await toParent(B);await B.click('button[data-a=forgot]');await B.click('#recDlg button[data-rc=start]');await B.waitForTimeout(300);
 check('no Finish button before 24 hours',!(await has(B,'#recDlg button[data-rc=finish]')));
 await B.click('#recDlg button[data-rc=close]');
 await B.evaluate(()=>{const x=JSON.parse(localStorage.hq1);x.settings.vals.sprint=9;localStorage.hq1=JSON.stringify(x)});
 ahead=24*3600000+60000;await B.clock.fastForward(24*3600000+60000);await B.waitForTimeout(600);
 await B.click('button[data-a=forgot]');await B.waitForTimeout(500);
 check('Finish shows after 24 hours',await has(B,'#recDlg button[data-rc=finish]'));
 await B.click('#recDlg button[data-rc=finish]');await B.waitForTimeout(300);
 const sb=await S(B);
 check('reset: PIN 1234, starting point values, no code, no notice',sb.pin==='1234'&&sb.vals.sprint===3&&!sb.rec&&!sb.reset,sb);
 check('reset keeps the kids\' points',(await coins(B))===before,[before,await coins(B)]);
 check('reset opens the panel and asks for a new PIN',!(await locked(B))&&await has(B,'#npF'));

 // ---- clock checks ----
 const st5=[1,2,3,4,5].map(n=>day(-n));
 const days={};for(const k of st5)days[k]=dayW(k,25);days[day(-3)].clock={why:'back',at:1};
 days[day(2)]=dayW(day(2),25);
 const C=await dev({settings:{name:'Alex',updatedAt:1,pin:'4321',pinAt:5},rewards:[],gone:[],usage:{},days},{hq1clock:JSON.stringify({max:Date.now()+3*86400000})});
 await C.waitForTimeout(500);
 const cd=await C.evaluate(()=>JSON.parse(localStorage.hq1).days);
 check('clock set back: today is flagged',cd[Object.keys(cd).sort().find(k=>cd[k].clock&&cd[k].clock.why==='back'&&k>=new Date(Date.now()-86400000).toISOString().slice(0,10))]!==undefined,Object.keys(cd).map(k=>[k,cd[k].clock]));
 check('a day dated in the future is flagged',cd[day(2)]?.clock?.why==='future',cd[day(2)]);
 check('streak skips a flagged day without breaking (5 days, 1 flagged = 4)',(await C.textContent('#streak')).startsWith('4'),await C.textContent('#streak'));
 check('clock max reset so honest days after are not flagged',await C.evaluate(()=>JSON.parse(localStorage.hq1clock).max<=Date.now()+1000));
 await unlock(C,'4321');
 check('Parent Today lists clock changes with the Screen Time tip',await has(C,'h2:text-is("Clock changes")')&&/Screen Time/.test(await C.textContent('#main')));
 const n0=await C.$$eval('button[data-a=clockOk]',x=>x.length);
 await C.click(`button[data-a=clockOk][data-k="${day(-3)}"]`);await C.waitForTimeout(200);
 check('Count it clears one flag',(await C.$$eval('button[data-a=clockOk]',x=>x.length))===n0-1);
 check('a counted day counts for the streak again',(await C.textContent('#streak')).startsWith('5'),await C.textContent('#streak'));
 check('no page errors',!A.errs.length&&!B.errs.length&&!C.errs.length,[A.errs,B.errs,C.errs]);
 await C.evaluate(()=>scrollTo(0,0));await C.screenshot({path:'/tmp/lock-today.png',fullPage:true});
 await C.click('button[data-a=lock]');await C.click('button[data-a=forgot]');await C.screenshot({path:'/tmp/lock-forgot.png'});
 console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R.join('\n'));console.log('CRASH',e);process.exit(1)});
