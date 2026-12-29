// Parent check list (points part 2): early-finish marks, To check list, confirm, take back some, take back all, merge.
require('./midday');
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8813;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const dk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=n=>dk(new Date(Date.now()+n*86400000));const T0=day(0),Y=day(-1),Y2=day(-2),OLD=day(-9);
const E=(id,kind,pts,qid)=>({id,at:1,kind,label:kind,pts,qid,kid:'k0'});
const Q=(id,o)=>({id,c:1,subject:'Math',task:'Page '+id,chunks:1,done:1,packed:false,init:false,sprints:[{at:1,rate:2,checked:true}],kid:'k0',...o});
const SEED={settings:{name:'Alex',updatedAt:1},rewards:[],gone:[],usage:{},days:{
 [Y]:{key:Y,quests:[Q('qy',{packed:true,init:true}),Q('qz',{subject:'Science'})],events:[E('e1','record',2,'qy'),E('e2','init',1,'qy'),E('e3','sprint',3,'qy'),E('e4','quest',3,'qy'),E('e5','pack',2,'qy'),E('e6','sprint',3,'qz'),E('e7','quest',3,'qz')]},
 [Y2]:{key:Y2,quests:[Q('qw',{subject:'English'}),Q('qopen',{chunks:3,done:1,sprints:[{at:2,rate:3,checked:true,early:540000,len:900000}]})],events:[E('e8','sprint',3,'qw'),E('e9','quest',3,'qw'),E('e10','sprint',3,'qopen')]},
 [OLD]:{key:OLD,quests:[Q('qold')],events:[E('e11','quest',3,'qold')]},
 [T0]:{key:T0,quests:[Q('qa',{chunks:2,done:0,sprints:[],c:5})],events:[E('e12','record',2,'qa')]}}};
(async()=>{const b=await chromium.launch();
 async function dev(seed){const c=await b.newContext({...devices['iPad Pro 11']});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(sd=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(!localStorage.getItem('hq1seeded')){localStorage.setItem('hq1',JSON.stringify(sd));localStorage.setItem('hq1seeded','1')}},seed);
  const p=await c.newPage();await p.clock.install();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);return p}
 const has=async(p,s)=>!!(await p.$(s));
 const clk=async(p,s)=>{await p.$eval(s,e=>e.click());await p.clock.runFor(300)};
 const unlock=async p=>{await p.$eval('#tabs button[data-t=parent]',e=>e.click());await p.waitForTimeout(100);if(await p.$('button[data-a=unlock]')){await p.$eval('button[data-a=unlock]',e=>e.click());await p.fill('#pinIn','1234');await p.$eval('#pinOk',e=>e.click());await p.waitForTimeout(250)}};
 const coins=p=>p.textContent('#coins').then(Number);
 const data=p=>p.evaluate(()=>JSON.parse(localStorage.hq1));
 const qOf=(x,k,id)=>x.days[k].quests.find(q=>q.id===id);
 const rows=p=>p.$$eval('#toCheck .qchk',x=>x.map(e=>e.textContent));
 const A=await dev(SEED);
 // ---- kid side: early finish is marked, a 5-more-minutes finish is not ----
 await clk(A,'button[data-a=sprint][data-q=qa]');await A.waitForTimeout(200);
 check('sprint overlay opens',await has(A,'#ov.on #td'));
 await clk(A,'#td');await A.waitForTimeout(100);await clk(A,'button[data-rate="3"]');await A.waitForTimeout(150);
 let x=await data(A);let sp=qOf(x,T0,'qa').sprints[0];
 check('finishing right away marks the sprint early',sp.early>800000&&sp.len===st(x)*60000,sp);
 check('early sprint still pays in full',x.days[T0].events.filter(e=>e.qid==='qa'&&e.kind==='sprint').length===1);
 await clk(A,'#tx');await A.waitForTimeout(100);
 await clk(A,'button[data-a=sprint][data-q=qa]');await A.waitForTimeout(150);
 await A.clock.fastForward(16*60*1000);await A.waitForTimeout(700);
 check("time's up screen shows",await has(A,'#tmore'));
 await clk(A,'#tmore');await A.waitForTimeout(100);await clk(A,'#td');await A.waitForTimeout(100);
 if(await has(A,'#tchkok'))await clk(A,'#tchkok');
 await clk(A,'button[data-rate="2"]');await A.waitForTimeout(150);
 x=await data(A);sp=qOf(x,T0,'qa').sprints[1];
 check('finishing inside the 5 extra minutes is not early',sp&&!sp.early,sp);
 await clk(A,'#tx');await A.waitForTimeout(100);
 check('kid sees the quest is waiting for a grown-up',(await A.textContent('#main')).includes('A grown-up will check this'));
 // ---- parent side ----
 await unlock(A);
 let r=await rows(A);
 check('To check is on Today',await has(A,'#toCheck h2'));
 check('finished quests from the past week are listed',r.length===5,r);
 check('an older quest (9 days) is not listed',!r.some(t=>t.includes('Page qold')));
 check('newest first: today\'s quest leads',r[0]?.includes('Page qa'),r[0]);
 check('row shows points earned and early sprint',r[0]?.includes('11 points earned')&&r[0]?.includes('1 sprint finished early'),r[0]);
 check('row shows teacher initialed and packed claims',r.find(t=>t.includes('Page qy'))?.includes('says the teacher initialed')&&r.find(t=>t.includes('Page qy'))?.includes('says packed in bag'));
 check('unfinished quest from an earlier day with an early sprint is listed',r.some(t=>t.includes('Page qopen')&&t.includes('1 of 3 chunks done')&&t.includes('9 min left')));
 check('early rows are marked',(await A.$$('#toCheck .qchk.qearly')).length===2);
 check('badge counts the check list',Number(await A.textContent('.sub button[data-p=today] .n'))>=5);
 // confirm
 const c0=await coins(A);
 await clk(A,'button[data-a=qok][data-q=qy]');await A.waitForTimeout(200);
 x=await data(A);
 check('confirm saves conf ok on the quest',qOf(x,Y,'qy').conf?.s==='ok'&&qOf(x,Y,'qy').conf.pts===0);
 check('confirm leaves points alone',await coins(A)===c0);
 check('confirmed quest leaves the list',!(await rows(A)).some(t=>t.includes('Page qy')));
 check('confirm writes no empty day',Object.keys(x.days).length===4);
 check('qConfirmed hook is true after confirm',await A.evaluate(k=>qConfirmed(JSON.parse(localStorage.hq1).days[k].quests.find(q=>q.id==='qy')),Y)===true);
 // take back some
 await clk(A,'button[data-a=qsome][data-q=qz]');await A.waitForTimeout(150);
 check('take back some shows a number box',await has(A,'#qtbN'));
 check('default is half the points',await A.inputValue('#qtbN')==='3');
 await A.fill('#qtbN','4');await clk(A,'button[data-a=qtb][data-q=qz]');await A.waitForTimeout(200);
 x=await data(A);
 check('take back some records part with the number',qOf(x,Y,'qz').conf?.s==='part'&&qOf(x,Y,'qz').conf.pts===4,qOf(x,Y,'qz').conf);
 const tb=x.days[T0].events.find(e=>e.kind==='takeback'&&e.qid==='qz');
 check('take-back event on today, minus 4, fixed id',tb&&tb.pts===-4&&tb.id==='tb_qz',tb);
 check('coins drop by 4',await coins(A)===c0-4,[c0,await coins(A)]);
 // take back all, two taps
 await clk(A,'button[data-a=qall][data-q=qw]');await A.waitForTimeout(150);
 const tt=await A.textContent('button[data-a=qall][data-q=qw]');check('first tap asks to tap again',tt.includes('Tap again: take back 6'),tt);
 x=await data(A);check('first tap changes nothing',!qOf(x,Y2,'qw').conf);
 await clk(A,'button[data-a=qall][data-q=qw]');await A.waitForTimeout(200);
 x=await data(A);
 check('take back all records none and the points',qOf(x,Y2,'qw').conf?.s==='none'&&qOf(x,Y2,'qw').conf.pts===6);
 check('coins drop by 6 more',await coins(A)===c0-10);
 check('qConfirmed is false after take back all',await A.evaluate(k=>qConfirmed(JSON.parse(localStorage.hq1).days[k].quests.find(q=>q.id==='qw')),Y2)===false);
 check('cancel closes the number box',await (async()=>{await clk(A,'button[data-a=qsome][data-q=qopen]');await A.waitForTimeout(100);await clk(A,'button[data-a=qcancel]');await A.waitForTimeout(100);return !(await has(A,'#qtbN'))})(),await A.$$eval('button[data-a=qsome]',x=>x.map(e=>e.dataset.q+':'+e.disabled)));
 // kid view after confirm
 await clk(A,'button[data-a=qok][data-q=qa]');await A.waitForTimeout(200);
 await clk(A,'#tabs button[data-t=quests]');await A.waitForTimeout(200);
 check('kid sees Checked by a grown-up',(await A.textContent('#main')).includes('✓ Checked by a grown-up'));
 check('no page errors (A)',A.errs.length===0,A.errs);
 // ---- take back is capped by points left ----
 const L=JSON.parse(JSON.stringify(SEED));L.days[Y].events.push({id:'tr',at:2,kind:'trade',label:'t',pts:-25,qid:null,kid:'k0'});
 const B=await dev(L);await unlock(B);
 const cb=await coins(B);
 check('seed leaves few points',cb===6,cb);
 const ry=(await rows(B)).find(t=>t.includes('Page qy'));
 check('row says only the points left can be taken',ry?.includes('only 6 left to take'),ry);
 await clk(B,'button[data-a=qall][data-q=qy]');await B.waitForTimeout(100);await clk(B,'button[data-a=qall][data-q=qy]');await B.waitForTimeout(200);
 check('take back all never goes below zero',await coins(B)===0);
 x=await data(B);check('records the 6 actually taken',qOf(x,Y,'qy').conf?.pts===6,qOf(x,Y,'qy').conf);
 check('take back some is off at zero points',await B.$eval('button[data-a=qsome][data-q=qz]',e=>e.disabled));
 await clk(B,'button[data-a=qall][data-q=qz]');await B.waitForTimeout(100);await clk(B,'button[data-a=qall][data-q=qz]');await B.waitForTimeout(200);
 x=await data(B);check('with no points left it still marks the quest not done',qOf(x,Y,'qz').conf?.s==='none'&&qOf(x,Y,'qz').conf.pts===0&&!x.days[T0].events.some(e=>e.qid==='qz'&&e.kind==='takeback'));
 check('no page errors (B)',B.errs.length===0,B.errs);
 // ---- sync merge keeps the later decision ----
 const m=await B.evaluate(()=>{const a={id:'q',chunks:1,done:1,sprints:[],conf:{s:'ok',at:5,pts:0}},b2={id:'q',chunks:1,done:1,sprints:[],conf:{s:'part',at:9,pts:2}},c={id:'q',chunks:1,done:1,sprints:[]};
  return[mq(a,b2).conf.s,mq(b2,a).conf.s,mq(a,c).conf.s,mq(c,a).conf.s,'conf' in mq(c,c)&&mq(c,c).conf!==undefined]});
 check('merge keeps the later decision either way',m[0]==='part'&&m[1]==='part',m);
 check('merge keeps a decision the other copy lacks',m[2]==='ok'&&m[3]==='ok',m);
 check('merge adds nothing when neither has a decision',m[4]===false,m);
 const ms=await B.evaluate(()=>mq({id:'q',chunks:1,done:1,sprints:[{at:7,rate:3,early:600000,len:900000}]},{id:'q',chunks:1,done:1,sprints:[{at:7,rate:3,checked:true}]}).sprints[0]);
 check('merge keeps the early mark on a sprint',ms.early===600000&&ms.checked===true,ms);
 await b.close();srv.close();console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
function st(x){return x.settings?.sprint||15}
