// Homework help > Science: write-ups (claim, evidence, reasoning), process maps, science words.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8820;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R_=[];function check(name,ok,info){R_.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const dk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const T=dk(new Date()),Y=dk(new Date(Date.now()-86400000)),TM=dk(new Date(Date.now()+86400000));
const BASE={settings:{name:'Alex',updatedAt:1},rewards:[],gone:[],usage:{},days:{}};
(async()=>{const b=await chromium.launch();const pages=[];
 async function dev(seed){const c=await b.newContext({...devices['iPad Pro 11']});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(sd=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(sd&&!localStorage.getItem('hq1seeded')){localStorage.setItem('hq1',JSON.stringify(sd));localStorage.setItem('hq1seeded','1')}},seed||null);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);pages.push(p);return p}
 const w=(p,ms)=>p.waitForTimeout(ms||150);
 const has=async(p,s)=>!!(await p.$(s));
 const L=p=>p.evaluate(()=>JSON.parse(localStorage.hq1));
 const coins=p=>p.textContent('#coins').then(Number);
 const eng=async(p,sec)=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=english]');await w(p);if(sec&&await p.$(`[data-e=${sec}]`)){await p.click(`[data-e=${sec}]`);await w(p)}};
 const unlock=async p=>{await p.click('#tabs button[data-t=parent]');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await w(p,250)}};
 const psub=async(p,k)=>{await p.click(`.sub button[data-p=${k}]`);await w(p,200)};
 const text=p=>p.textContent('#main');
 const geo=async(p,sec)=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=geography]');await w(p,900);await p.click('[data-gt=gmap]');await w(p,900);if(sec&&await p.$(`[data-gt=${sec}]`)){await p.click(`[data-gt=${sec}]`);await w(p)}};
 const cur=p=>p.evaluate(()=>{const {GG}=__geo;const r=GG.rd;return r&&!r.done?{id:r.qs[r.i],i:r.i,n:r.qs.length,mode:r.mode,set:r.set}:null});
 const tapId=async(p,id)=>{await p.evaluate(id=>{const el=[...document.querySelectorAll('.gMap [data-g],.gMap [data-o]')].find(e=>(e.dataset.g||e.dataset.o)===id);el.dispatchEvent(new MouseEvent('click',{bubbles:true}))},id);await w(p,120)};
 const rightNow=async p=>{const c=await cur(p);if(c.mode==='find'){if(c.set==='cont'){const id=await p.evaluate(()=>{const {GG,gItem}=__geo;const ct=gItem(GG.rd.qs[GG.rd.i]).ct;return GEO.world.shapes.find(s=>s.ct.includes(ct)&&s.d).id});await tapId(p,id)}else await tapId(p,c.id);await w(p,1000)}
   else{await p.click(`[data-gc="${c.id}"]`);await w(p,150);await p.click('[data-gq=next]');await w(p,150)}};
 const wrongNow=async p=>{const c=await cur(p);if(c.mode==='find'){const o=await p.evaluate(id=>__geo.gMap(__geo.GG.rd.set).shapes.find(s=>s.q&&s.id!==id&&s.d).id,c.id);await tapId(p,o)}else{const o=await p.evaluate(()=>{const {GG}=__geo;return GG.rd.choices.find(x=>x.id!==GG.rd.qs[GG.rd.i]&&!GG.rd.wrong.includes(x.id)).id});await p.click(`[data-gc="${o}"]`);await w(p,120)}};

 const A=await dev(BASE);await A.click('#tabs button[data-t=help]');await w(A);
 check('seven subject sub tabs, in order',(await A.$$eval('.hSub button',x=>x.map(e=>e.textContent))).join('|')==='Study|Math|English|Science|Social studies|Geography|History');
 await geo(A);
 check('Geography has Globe, Map quizzes and Words',(await A.$$eval('.eSec button',x=>x.map(e=>e.textContent))).join('|')==='Globe|Map quizzes|Words');
 check('first visit asks for the grade (4 levels)',(await A.$$('[data-glv]')).length===4);
 check('maps loaded: 50 states and 197 countries',await A.evaluate(()=>GEO.us.shapes.filter(s=>s.q).length===50&&GEO.world.shapes.filter(s=>s.q).length===197));
 check('partly recognized countries are quiz answers, disputed zones are not',await A.evaluate(()=>['TW','XK','PS'].every(id=>GEO.world.shapes.find(s=>s.id===id&&s.q&&s.pn))&&GEO.world.shapes.filter(s=>s.dz).every(s=>!s.q)&&GEO.world.shapes.filter(s=>s.dz).length===4));
 await A.click('[data-glv=g35]');await w(A);
 check('grades 3–5 start on All 50 states, Find it',await A.getAttribute('[data-gset=us-all]','aria-pressed')==='true'&&await A.getAttribute('[data-gmode=find]','aria-pressed')==='true');
 check('level is kept on this device for this kid',await A.evaluate(()=>localStorage.getItem('hq1geo.k0.lvl'))==='g35');
 const c0=await coins(A);
 await A.click('[data-gq=start]');await w(A,400);
 let c=await cur(A);check('round has 10 questions and a map',c&&c.n===10&&await has(A,'.gMap'));
 const missId=c.id;
 await wrongNow(A);check('wrong tap names the place tapped',/That's .+\. Try again/.test(await A.textContent('#gPrompt')));
 await wrongNow(A);
 check('after 2 misses the answer lights up and must be tapped',await has(A,`.gMap .gGoal[data-g="${missId}"]`)&&/Here it is/.test(await A.textContent('#gPrompt')));
 check('a missed place comes back at the end of the round',(await cur(A)).n===11);
 check('a missed place is remembered on the device',await A.evaluate(id=>!!JSON.parse(localStorage.getItem('hq1geo.k0')).miss['us-all.find'][id],missId));
 await tapId(A,missId);await w(A,150);await A.click('[data-gq=next]');await w(A,200);
 for(let k=0;k<20&&await cur(A);k++)await rightNow(A);
 check('round done: 9 of 10 right first time',/9 of 10 right the first time/.test(await text(A)));
 check('a finished map round pays like Study',await coins(A)===c0+3,[c0,await coins(A)]);
 await A.click('[data-gq=again]');await w(A,400);
 check('next round starts with the missed place',(await cur(A)).id===missId);
 await A.click('[data-gq=stop]');await w(A);

 /* fix bonus: a place missed on an earlier day, now right first try */
 await A.evaluate(()=>{const s=JSON.parse(localStorage.getItem('hq1geo.k0'));for(const k in s.miss)for(const i in s.miss[k])s.miss[k][i]='2026-01-01';localStorage.setItem('hq1geo.k0',JSON.stringify(s))});
 await A.click('[data-gq=start]');await w(A,400);for(let k=0;k<12&&await cur(A);k++)await rightNow(A);
 const ev=await A.evaluate(()=>{const d=JSON.parse(localStorage.hq1).days;return Object.values(d).flatMap(x=>x.events).map(e=>e.kind)});
 check('fix bonus for a place missed on an earlier day',ev.includes('studyfix'),ev);
 await A.click('[data-gq=pick]');await w(A);

 /* world modes */
 await A.click('[data-gset=w-EU]');await w(A);
 check('Europe offers Find it, Name it, Capitals and Flags',(await A.$$('[data-gmode]')).length===4);
 await A.click('[data-gmode=name]');await w(A);await A.click('[data-gq=start]');await w(A,400);
 check('Name it shows 4 different choices',await A.evaluate(()=>{const {GG}=__geo;const c=GG.rd.choices;return c.length===4&&new Set(c.map(x=>x.t)).size===4&&c.some(x=>x.id===GG.rd.qs[GG.rd.i])}));
 check('Europe map is zoomed to Europe',await A.evaluate(()=>{const v=document.querySelector('.gMap').getAttribute('viewBox').split(' ').map(Number);return v[2]<400}));
 await rightNow(A);check('right answer moves on',(await cur(A)).i===1);
 await A.click('[data-gq=stop]');await w(A);
 await A.click('[data-gset=w-AS]');await w(A);await A.click('[data-gmode=cap]');await w(A);
 check('capitals quiz leaves out places with no single agreed capital',await A.evaluate(()=>{const p=__geo.gPool('w-AS','cap').map(x=>x.id);return !p.includes('IL')&&!p.includes('PS')&&p.includes('JP')}));
 await A.click('[data-gq=start]');await w(A,400);
 check('Capitals asks for a capital with 4 choices',/What is the capital of/.test(await A.textContent('#gPrompt'))&&(await A.$$('[data-gc]')).length===4);
 await A.click('[data-gq=stop]');await w(A);
 await A.click('[data-gmode=flag]');await w(A);await A.click('[data-gq=start]');await w(A,900);
 check('Flags mode shows a flag picture',await has(A,'.gFlag svg')&&/Which country has this flag/.test(await A.textContent('#gPrompt')));
 await A.click('[data-gq=stop]');await w(A);
 await A.click('[data-gset=ocean]');await w(A);
 check('oceans are Name it only',(await A.$$('[data-gmode]')).length===1);
 await A.click('[data-gset=cont]');await w(A);await A.click('[data-gmode=find]');await w(A);await A.click('[data-gq=start]');await w(A,400);
 await A.evaluate(()=>{const {GG,gNewQ,gMark}=__geo;GG.rd.qs[GG.rd.i]='cNA';gNewQ();gMark()});
 const gl=await A.evaluate(()=>GEO.world.shapes.find(s=>s.n==='Greenland').id);await tapId(A,gl);
 check('continents: tapping Greenland counts as North America',await has(A,'.gMap .gOk'));
 await A.click('[data-gq=stop]');await w(A);

 /* explore + cards */
 await A.click('[data-gset=w-AS]');await w(A);await A.click('[data-gq=explore]');await w(A,400);
 await tapId(A,'TW');check('Taiwan card has the neutral recognition note',/A small number of countries recognize it/.test(await A.textContent('#gInfo'))&&/Taipei/.test(await A.textContent('#gInfo')));
 await A.click('[data-gq=pick]');await w(A);await A.click('[data-gset=w-AF]');await w(A);await A.click('[data-gq=explore]');await w(A,400);
 const ws=await A.evaluate(()=>GEO.world.shapes.find(s=>s.n==='Western Sahara').id);await tapId(A,ws);
 check('Western Sahara is shown as a disputed area',/Disputed area/.test(await A.textContent('#gInfo')));
 await A.click('[data-gq=pick]');await w(A);await A.click('[data-gset=us-all]');await w(A);await A.click('[data-gq=cards]');await w(A,300);
 const dk=(await L(A)).decks.find(d=>d.name==='State capitals');
 check('State capitals study deck: 50 cards tagged Geography',dk&&dk.cards.length===50&&dk.subj==='Geography'&&dk.cards.some(x=>x.f==='What is the capital of Texas?'&&x.b==='Austin'));
 await A.click('[data-gt=gword]');await w(A);
 await A.fill('#swN','Landforms');await A.fill('#swC','peninsula = land with water on three sides\nisthmus = a thin strip of land joining two bigger ones\ndelta = land at a river mouth\nplateau = high flat land\narchipelago = a group of islands');await A.click('#swF button');await w(A,300);
 check('geography words become a Study deck tagged Geography',(await L(A)).decks.some(d=>d.name==='Landforms'&&d.subj==='Geography'&&d.cards.length===5));

 /* timer, parent */
 const Q=await dev({...BASE,days:{[T]:{key:T,quests:[{id:'q1',c:1,subject:'Geography',task:'map of Europe',chunks:1,done:0,packed:false,sprints:[],kid:'k0'}],events:[]}}});
 await Q.click('button[data-a=sprint][data-q=q1]');await w(Q);
 check('Geography sprint has Geography help (not Social studies)',await has(Q,'#tgeo')&&!(await has(Q,'#tsocial')));
 await Q.click('#tgeo');await w(Q,900);await Q.click('#sDlgIn [data-gt=gmap]');await w(Q,900);check('Geography help opens over the timer',/Geography help/.test(await Q.textContent('#sDlgIn'))&&await has(Q,'#sDlgIn [data-glv]'));
 await Q.click('#sDlgIn [data-glv=k2]');await w(Q);check('K–2 starts on the 7 continents',await Q.getAttribute('#sDlgIn [data-gset=cont]','aria-pressed')==='true');
 await Q.click('#sDlgIn [data-s=dlgx]');await w(Q);
 const P=await dev(BASE);await unlock(P);await psub(P,'kids');
 check('parent can hide Geography and each section',await has(P,'input[name=hs][value=geography]')&&await has(P,'input[name=hs][value=gmap]')&&await has(P,'input[name=hs][value=gword]'));
 await P.uncheck('input[name=hs][value=gword]');await P.click('#hhF button.go');await w(P,250);
 await P.uncheck('input[name=hs][value=gglobe]');await P.click('#hhF button.go');await w(P,250);await P.click('#tabs button[data-t=help]');await w(P);await P.click('.hSub [data-h=geography]');await w(P,900);check('only Map quizzes left: no section row',!(await has(P,'.eSec'))&&await has(P,'[data-glv]'));
 await A.waitForTimeout(3300);
 const u=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.feat||{}))o[k]=(o[k]||0)+v;return o});
 check('usage counts geography features',u.geography>=1&&u.gquiz>=1&&u.gquizdone>=1&&u.gexplore>=1&&u.gcards>=1&&u.gwords>=1,u);
 /* zoom and pan */
 await A.click('[data-gt=gmap]');await w(A);await A.click('[data-gset=us-all]');await w(A);await A.click('[data-gmode=find]');await w(A);await A.click('[data-gq=start]');await w(A,400);
 const vb=()=>A.evaluate(()=>document.querySelector('.gMap').getAttribute('viewBox').split(' ').map(Number));
 const v0=await vb();await A.click('[data-gz=in]');await w(A,100);const v1=await vb();
 check('+ zooms the map in',v1[2]<v0[2]*0.7&&/×/.test(await A.textContent('.gZoomLvl')),[v0,v1]);
 check('tap circles keep their size on screen when zoomed',await A.evaluate(()=>{const c=document.querySelector('.gMap .gDot');return c&&Math.abs(c.getBoundingClientRect().width-c.ownerSVGElement.getBoundingClientRect().width/35)<3}));
 const box=await A.$eval('.gMap',e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 const before=await cur(A);
 await A.mouse.move(box.x,box.y);await A.mouse.down();await A.mouse.move(box.x-120,box.y-60,{steps:6});await A.mouse.up();await w(A,200);
 const v2=await vb();check('dragging moves the zoomed map',v2[0]>v1[0]+5&&v2[1]>v1[1]+2,[v1,v2]);
 check('a drag is not taken as an answer',await A.evaluate(()=>__geo.GG.rd.tries===0&&!__geo.GG.rd.ok)&&(await cur(A)).i===before.i);
 await A.mouse.move(box.x,box.y);await A.mouse.wheel(0,-200);await w(A,150);check('mouse wheel zooms',(await vb())[2]<v2[2]);
 await A.click('[data-gz=reset]');await w(A,100);check('reset shows the whole map',JSON.stringify(await vb())===JSON.stringify(v0));
 await A.click('[data-gz=out]');await w(A,100);check('cannot zoom out past the whole map',JSON.stringify(await vb())===JSON.stringify(v0));
 const pinch=await A.evaluate(()=>{const svg=document.querySelector('.gMap'),r=svg.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   const ev=(t,id,x,y)=>(t==='pointerdown'?svg:document).dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true,pointerType:'touch'}));
   const w0=+svg.getAttribute('viewBox').split(' ')[2];ev('pointerdown',1,cx-30,cy);ev('pointerdown',2,cx+30,cy);for(let i=1;i<=5;i++){ev('pointermove',1,cx-30-i*20,cy);ev('pointermove',2,cx+30+i*20,cy)}ev('pointerup',1,cx-130,cy);ev('pointerup',2,cx+130,cy);
   return [w0,+svg.getAttribute('viewBox').split(' ')[2]]});
 check('two-finger pinch zooms in',pinch[1]<pinch[0]*0.5,pinch);
 await A.click('[data-gz=reset]');await w(A,100);
 await A.click('[data-gz=in]');await A.click('[data-gz=in]');await w(A,100);await tapId(A,before.id);await w(A,200);
 check('tapping still answers when zoomed',await A.evaluate(()=>__geo.GG.rd.ok||__geo.GG.rd.i>0));
 await A.click('[data-gq=stop]');await w(A);
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 await A.click('[data-gt=gmap]');await w(A);await A.click('[data-gset=w-EU]');await w(A);await A.click('[data-gmode=find]');await w(A);await A.click('[data-gq=start]');await w(A,400);await wrongNow(A);await wrongNow(A);await A.screenshot({path:'/tmp/geo-eu.png'});
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
