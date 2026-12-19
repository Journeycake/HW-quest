// Homework help > History: deep-dive lessons, step reader, levels, check-yourself, study cards, hard-history setting, links with place cards.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8851;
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
 const G=(p,f,a)=>p.evaluate(f,a);
 const hist=async p=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=history]');await w(p,1500)};
 const A=await dev(BASE);await hist(A);
 check('History is a Homework help sub tab after Geography',(await A.$$eval('.hSub button',x=>x.map(e=>e.dataset.h))).slice(-2).join('|')==='geography|history');
 const n=await A.$$eval('.hiTile',x=>x.length);
 check('lesson list shows every lesson',n>=5&&n===await G(A,()=>Object.keys(__hist.hiAll()).length),n);
 check('lessons sorted oldest first',await A.$$eval('.hiTile',x=>x.map(e=>e.dataset.id)).then(a=>a[0]==='romel'));
 check('hard-history lessons are tagged',(await A.$$eval('.hiTile',x=>x.filter(e=>/Hard history/.test(e.textContent)).length))>=1);
 await A.click('[data-hi=era][data-e=Medieval]');await w(A);
 check('era filter',(await A.$$eval('.hiTile',x=>x.map(e=>e.dataset.id))).sort().join()==='abbasidl,malil,mongolsl,silkroadl');
 await A.click('[data-hi=era][data-e=""]');await w(A);
 await A.fill('[data-hi=q]','corsair');await w(A,300);
 check('search finds by name and keeps focus',(await A.$$eval('.hiTile',x=>x.map(e=>e.dataset.id))).join()==='barbaryl'&&await A.evaluate(()=>document.activeElement?.dataset?.hi==='q'));
 await A.fill('[data-hi=q]','tubman');await w(A,300);
 check('search finds people cards by name',(await A.$$eval('.hiCard',x=>x.map(e=>e.dataset.id))).includes('tubman'));
 await A.fill('[data-hi=q]','liliuokalani');await w(A,300);
 check('search ignores accents and ʻokina',(await A.$$eval('.hiCard',x=>x.map(e=>e.dataset.id))).includes('liliuokalani'));
 await A.fill('[data-hi=q]','mansa');await w(A,300);
 check('search finds older people cards too',(await A.$$eval('.hiCard',x=>x.map(e=>e.dataset.id))).includes('mansamusa'));
 await A.click('.hiCard[data-id=mansamusa]');await w(A,400);
 check('tapping a result opens its card',await A.evaluate(()=>document.querySelector('#gcDlg')?.open&&/Mansa Musa/.test(document.querySelector('#gcDlg').textContent)));
 await A.evaluate(()=>document.querySelector('#gcDlg').close());await w(A,200);
 await A.fill('[data-hi=q]','');await w(A,300);
 await A.click('.hiTile[data-id=mongolsl]');await w(A,300);
 check('lesson opens on the big question',/Big question/.test(await A.textContent('.hiBody'))&&/1 of/.test(await A.textContent('.hiLesson')));
 const npg=await G(A,()=>{const l=__hist.hiAll().mongolsl;return l.steps.length+5+(l.words?.length?1:0)});
 check('progress shows the page count',(await A.textContent('.hiLesson')).includes(`1 of ${npg}`),[npg,(await A.textContent('.hiLesson')).slice(0,80)]);
 check('place card names are tappable',await has(A,'.hiBody .gcName[data-gc=open]'));
 await A.click('[data-hi=next]');await w(A);
 const s1=await A.textContent('.hiBody');
 await A.click('[data-hi=lvl]');await w(A);
 check('More detail switches to grades 6–12 wording',s1!==await A.textContent('.hiBody')&&/Simpler words/.test(await A.textContent('[data-hi=lvl]')));
 await A.click('[data-hi=lvl]');await w(A);
 await A.click('[data-hi=prev]');await w(A);check('Back goes to the previous page',/1 of/.test(await A.textContent('.hiLesson')));
 for(let i=0;i<npg-2;i++){await A.click('[data-hi=next]');await w(A,80)}
 check('reaches Check yourself',/Check yourself/.test(await A.textContent('.hiBody')));
 const nq=await A.$$eval('[data-hi=reveal]',x=>x.length);await A.click('[data-hi=reveal][data-i="0"]');await w(A);
 check('answers hidden until tapped',nq>=3&&await A.$$eval('.hiAns',x=>x.length)===1);
 await A.click('[data-hi=cstudy]');await w(A,400);
 const deck=await G(A,()=>JSON.parse(localStorage.hq1).decks?.find(d=>d.name==='History cards'));
 check('check questions become a History study deck',deck&&deck.subj==='History'&&deck.cards.length===nq,deck);
 await A.click('[data-hi=cstudy]');await w(A,300);
 check('no duplicate study cards',(await G(A,()=>JSON.parse(localStorage.hq1).decks.find(d=>d.name==='History cards').cards.length))===nq);
 await A.click('[data-hi=next]');await w(A);
 check('finish page shows sources',/finished this lesson/.test(await A.textContent('.hiBody'))&&/Sources:/.test(await A.textContent('.hiBody')));
 check('progress saved on this device',await G(A,()=>{const p=__hist.hiProg();return p.mongolsl?.d===1}));
 await A.click('[data-hi=list]');await w(A);
 check('list marks the lesson finished',/Finished/.test(await A.textContent('.hiTile[data-id=mongolsl]')));
 // hard history: default note, logged once for the parent
 await A.click('.hiTile[data-id=atlanticl]');await w(A,300);
 check('hard-history lesson shows the grown-up note',/Hard history\./.test(await A.textContent('.hiLesson')));
 check('logs one 0-point read for the parent',await G(A,()=>Object.values(JSON.parse(localStorage.hq1).days).flatMap(d=>d.events).filter(e=>e.kind==='hh'&&e.card==='h:atlanticl'&&e.pts===0).length===1));
 await A.click('[data-hi=list]');await w(A);await A.click('.hiTile[data-id=atlanticl]');await w(A,300);
 check('second open does not log again',await G(A,()=>Object.values(JSON.parse(localStorage.hq1).days).flatMap(d=>d.events).filter(e=>e.kind==='hh'&&e.card==='h:atlanticl').length===1));
 // read aloud does not crash
 await A.click('[data-hi=say]').catch(()=>{});await w(A);
 // link to place card and back
 await A.click('.hiBody .gcName[data-gc=open]');await w(A,600);
 check('tapping a name opens the place card',await A.evaluate(()=>document.querySelector('#gcDlg')?.open));
 await A.click('#gcDlg [data-gc=close]');await w(A);
 // Go deeper from a place card
 await A.evaluate(()=>__geo.gcOpen('mongol'));await w(A,600);
 check('place card shows Go deeper in History',await has(A,'#gcDlg [data-gc=deeper]'));
 await A.click('#gcDlg [data-gc=deeper]');await w(A,500);
 check('Go deeper opens the lesson',!(await A.evaluate(()=>document.querySelector('#gcDlg')?.open))&&await G(A,()=>__hist.HI.id==='mongolsl')&&/Mongol/.test(await A.textContent('.hiLesson h2')));
 // ask-first mode
 const B=await dev({...BASE,settings:{...BASE.settings,hh:'ask',pin:'1234'}});await hist(B);
 await B.click('.hiTile[data-id=romel]');await w(B,300);
 check('ask-first locks the hard-history lesson',/Ask a parent first/.test(await B.textContent('.hiLesson'))&&!(await has(B,'.hiBody')));
 check('locked lesson is not logged',await G(B,()=>!Object.values(JSON.parse(localStorage.hq1).days||{}).flatMap(d=>d.events||[]).some(e=>e.kind==='hh')));
 // hide History per kid
 check('History lessons cover cards that exist',await G(A,()=>Object.values(__hist.hiAll()).every(l=>l.cards.every(c=>window.GEOCARDS.C[c]))));
 await A.waitForTimeout(3300);
 const u=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.feat||{}))o[k]=(o[k]||0)+v;return o});
 check('usage counts History features',u.history>=1&&u.histlesson>=1&&u.histdone>=1&&u.histstudy>=1&&u.histdeeper>=1,u);
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
