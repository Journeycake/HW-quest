// Homework help > Science: write-ups (claim, evidence, reasoning), process maps, science words.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8800;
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
 const sci=async(p,sec)=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=science]');await w(p);if(sec&&await p.$(`[data-sc=${sec}]`)){await p.click(`[data-sc=${sec}]`);await w(p)}};
 const clearMap=async p=>{await p.click('[data-mp=reset]');await w(p);await p.click('[data-mp=reset]');await w(p)};
 /* ---- write-ups ---- */
 const A=await dev(BASE);await sci(A);
 check('Science opens on Write-ups with three sections',(await A.$$eval('.eSec button',x=>x.map(e=>e.textContent))).join('|')==='Write-ups|Process maps|Science words'&&/Claim, evidence, reasoning/.test(await text(A)));
 check('four science templates',(await A.$$('[data-w=pick]')).length===4&&/Lab report/.test(await text(A))&&/RACE/.test(await text(A)));
 await A.click('[data-w=pick][data-t=cer]');await w(A);
 await A.fill('#wDump','we put plants in sun and dark\nsun plant grew 4 cm\ndark plant grew 1 cm\nplants need light to make food');await w(A,400);
 await A.click('[data-w=step][data-t=plan]');await w(A);
 check('lab report plan has 7 parts',(await A.$$('textarea[data-wp]')).length===7);
 await A.click('#wp_c');await A.click('[data-w=idea][data-i="1"]');await w(A);
 check('ideas go into the claim',await A.inputValue('#wp_c')==='sun plant grew 4 cm');
 await A.click('[data-w=step][data-t=draft]');await w(A);await A.fill('textarea[data-wd]','We wanted to find out if plants need light.');await w(A,400);
 await A.click('[data-w=step][data-t=check]');await w(A);
 check('science checklist',/observations or numbers/.test(await text(A))&&(await A.$$('input[data-wc]')).length===5);
 await A.click('.hSub [data-h=english]');await w(A);await A.click('[data-e=write]');await w(A);
 check('English writing has its own piece (not the lab report)',(await A.$$('[data-w=pick]')).length===4&&/Opinion/.test(await text(A)));
 await A.click('[data-w=pick][data-t=story]');await w(A);await A.fill('#wDump','a dragon');await w(A,400);
 await sci(A);check('science write-up kept where it was',/claim or answer matches/.test(await text(A)));
 const ls=await A.evaluate(()=>Object.keys(localStorage).filter(k=>/^hq1(sci|write)\./.test(k)).sort());
 check('write-ups are stored on the device apart from English writing',ls.length===2,ls);
 check('nothing of it is in the synced data',!JSON.stringify(await L(A)).includes('dark plant'));

 /* ---- maps ---- */
 await A.click('[data-sc=smap]');await w(A);
 check('three map kinds for science',(await A.$$('[data-mp=new]')).length===3);
 await A.click('[data-mp=new][data-k=cycle]');await w(A);
 await A.fill('input[data-mf=title]','The water cycle');
 const steps=['Water evaporates','Vapor condenses into clouds','Rain falls','Water collects in lakes'];
 await A.click('[data-mp=add]');await w(A);
 for(let i=0;i<4;i++)await A.fill(`input[data-mi="${i}"]`,steps[i]);await w(A,300);
 await A.click('[data-mp=up][data-i="3"]');await w(A);
 check('move up swaps two steps and keeps the typing',await A.inputValue('input[data-mi="2"]')==='Water collects in lakes'&&await A.inputValue('input[data-mi="3"]')==='Rain falls');
 await A.click('[data-mp=up][data-i="3"]');await w(A);
 await A.click('[data-mp=view]');await w(A);
 check('drawn map has 4 boxes and loops back to 1',(await A.$$('.mpStep .mpBox')).length===5&&/back to/.test(await A.textContent('.mpFlow')));
 await A.click('[data-mp=cards]');await w(A,300);
 const dk=(await L(A)).decks.find(d=>d.name==='The water cycle');
 check('map turns into 4 study cards, last one loops to the start',dk&&dk.cards.length===4&&dk.cards[3].b==='Water evaporates'&&/after "Water evaporates"/.test(dk.cards[0].f),dk);
 await A.click('[data-mp=view]');await w(A);await A.click('[data-mp=del][data-i="0"]');await w(A);
 check('remove a step',(await A.$$('input[data-mi]')).length===3);
 await A.reload();await w(A,700);await sci(A,'smap');
 check('map kept on the device after closing the app',/The water cycle/.test(await text(A))&&(await A.$$('input[data-mi]')).length===3);
 await clearMap(A);
 await A.click('[data-mp=new][data-k=cause]');await w(A);
 await A.fill('input[data-mi="0"][data-mf=a]','Ice gets warm');await A.fill('input[data-mi="0"][data-mf=b]','It melts');await w(A,300);await A.click('[data-mp=view]');await w(A);
 check('cause and effect draws a cause box and an effect box',(await A.$$('.mpPair .mpBox')).length===2&&/Ice gets warm/.test(await A.textContent('.mpFlow')));
 check('maps are not in the synced data',!JSON.stringify(await L(A)).includes('melts'));

 /* ---- science words ---- */
 await A.click('[data-sc=sword]');await w(A);
 await A.fill('#swN','Plants unit');await A.fill('#swC','photosynthesis = plants make food from light\nroot = takes in water\nstem = holds the plant up\nleaf = catches light\nseed = a baby plant');await A.click('#swF button');await w(A,300);
 const pd=(await L(A)).decks.find(d=>d.name==='Plants unit');
 check('science words become a Study deck tagged Science',pd&&pd.cards.length===5&&pd.subj==='Science'&&!pd.kind);
 check('listed under My science decks',/My science decks/.test(await text(A)));
 const c0=await coins(A);await A.click('[data-gostudy]');await w(A);
 check('Study it opens a round in Study',await A.getAttribute('.hSub [data-h=study]','aria-selected')==='true'&&await has(A,'[data-s=flip]'));
 for(let i=0;i<5;i++){await A.click('[data-s=flip]');await w(A,60);await A.click('[data-s=yes]');await w(A,60)}
 check('science words round pays like Study',await coins(A)===c0+3);

 /* ---- timer, parent ---- */
 const Q=await dev({...BASE,days:{[T]:{key:T,quests:[{id:'q1',c:1,subject:'Biology',task:'lab report',chunks:1,done:0,packed:false,sprints:[],kid:'k0'}],events:[]}}});
 await Q.click('button[data-a=sprint]');await w(Q);check('Biology sprint has Science help',await has(Q,'#tscience')&&!(await has(Q,'#tenglish')));
 await Q.click('#tscience');await w(Q);check('Science help opens over the timer',/Science help/.test(await Q.textContent('#sDlgIn'))&&await has(Q,'#sDlgIn [data-w=pick]'));
 await Q.click('#sDlgIn [data-sc=smap]');await w(Q);await Q.click('#sDlgIn [data-mp=new][data-k=steps]');await w(Q);check('maps work inside the timer',await has(Q,'#sDlgIn input[data-mi]'));
 await Q.click('#sDlgIn [data-s=dlgx]');await w(Q);
 const P=await dev(BASE);await unlock(P);await psub(P,'kids');
 check('parent can hide each science section',await has(P,'input[name=hs][value=slab]')&&await has(P,'input[name=hs][value=smap]')&&await has(P,'input[name=hs][value=sword]'));
 await P.uncheck('input[name=hs][value=slab]');await P.uncheck('input[name=hs][value=sword]');await P.click('#hhF button.go');await w(P,250);
 await sci(P);check('only Process maps left: no section row',!(await has(P,'.eSec'))&&await has(P,'[data-mp=new]'));
 await A.waitForTimeout(3300);
 const u=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.feat||{}))o[k]=(o[k]||0)+v;return o});
 check('usage counts science features',u.science>=1&&u.scilab>=1&&u.scimap>=1&&u.sciwords>=1,u);
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 await A.click('.hSub [data-h=science]');await w(A);await A.click('[data-sc=smap]');await w(A);await clearMap(A);
 await A.click('[data-mp=new][data-k=cycle]');await w(A);await A.fill('input[data-mf=title]','The water cycle');await A.click('[data-mp=add]');await w(A);
 for(let i=0;i<4;i++)await A.fill(`input[data-mi="${i}"]`,steps[i]);await w(A,300);await A.click('[data-mp=view]');await w(A);await A.screenshot({path:'/tmp/sci-map.png',fullPage:true});
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
