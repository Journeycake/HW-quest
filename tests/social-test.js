// Homework help > Science: write-ups (claim, evidence, reasoning), process maps, science words.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8810;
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
 const soc=async(p,sec)=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=social]');await w(p);if(sec&&await p.$(`[data-ss=${sec}]`)){await p.click(`[data-ss=${sec}]`);await w(p)}};
 const clearMap=async p=>{await p.click('[data-mp=reset]');await w(p);await p.click('[data-mp=reset]');await w(p)};
 /* ---- tab and write-ups ---- */
 const A=await dev(BASE);await A.click('#tabs button[data-t=help]');await w(A);
 check('subject sub tabs in order',(await A.$$eval('.hSub button',x=>x.map(e=>e.textContent))).join('|')==='Study|Math|English|Science|Social studies|Geography|History');
 await soc(A);
 check('Social studies opens on Write-ups with three sections',(await A.$$eval('.eSec button',x=>x.map(e=>e.textContent))).join('|')==='Write-ups|Timelines & causes|Words'&&/Answer, then prove it/.test(await text(A)));
 check('five social studies templates',(await A.$$('[data-w=pick]')).length===5&&/Read a source/.test(await text(A))&&/document question/.test(await text(A)));
 await A.click('[data-w=pick][data-t=src]');await w(A);
 await A.fill('#wDump','a letter from a soldier\nwritten in 1863\nhe was tired and missed home');await w(A,400);
 await A.click('[data-w=step][data-t=plan]');await w(A);
 check('read-a-source plan has 6 parts: who, when, why, what, trust, answer',(await A.$$('textarea[data-wp]')).length===6&&/Who made it/.test(await text(A))&&/Can we trust it/.test(await text(A)));
 await A.click('#wp_when');await A.click('[data-w=idea][data-i="1"]');await w(A);
 check('ideas go into "when"',await A.inputValue('#wp_when')==='written in 1863');
 await A.click('[data-w=step][data-t=draft]');await w(A);await A.fill('textarea[data-wd]','It was made by a Union soldier.');await w(A,400);
 await A.click('[data-w=step][data-t=check]');await w(A);
 check('social studies checklist',/named where my evidence comes from/.test(await text(A))&&(await A.$$('input[data-wc]')).length===5);
 for(let i=0;i<5;i++){await A.check(`input[data-wc="${i}"]`);await w(A,120)}
 await A.click('.hSub [data-h=science]');await w(A);
 check('Science write-ups are separate (fresh template list)',(await A.$$('[data-w=pick]')).length===4&&/Lab report/.test(await text(A)));
 await soc(A);check('social studies write-up kept where it was',/named where my evidence comes from/.test(await text(A)));
 const ls=await A.evaluate(()=>Object.keys(localStorage).filter(k=>/^hq1(ss|sci|write)\./.test(k)).sort());
 check('write-up is stored on the device under its own key',ls.length===1&&/^hq1ss\./.test(ls[0]),ls);
 check('nothing of it is in the synced data',!JSON.stringify(await L(A)).includes('Union soldier'));

 /* ---- timelines and causes ---- */
 await A.click('[data-ss=ssmap]');await w(A);
 const kinds=await A.$$eval('[data-mp=new]',x=>x.map(e=>e.dataset.k));
 check('three map kinds, timeline first',kinds.join('|')==='time|cause|steps',kinds);
 await A.click('[data-mp=new][data-k=time]');await w(A);
 await A.fill('input[data-mf=title]','Road to the Revolution');
 const ev=[['1765','Stamp Act'],['1770','Boston Massacre'],['1773','Boston Tea Party'],['1776','Declaration of Independence']];
 await A.click('[data-mp=add]');await w(A);
 for(let i=0;i<4;i++){await A.fill(`input[data-mi="${i}"][data-mf=a]`,ev[i][0]);await A.fill(`input[data-mi="${i}"][data-mf=b]`,ev[i][1])}await w(A,300);
 await A.click('[data-mp=view]');await w(A);
 const flow=await A.textContent('.mpFlow');
 check('timeline draws 4 dated boxes in order',(await A.$$('.mpStep .mpBox')).length===4&&flow.indexOf('1765')<flow.indexOf('1776')&&/Boston Tea Party/.test(flow));
 await A.click('[data-mp=cards]');await w(A,300);
 const dk=(await L(A)).decks.find(d=>d.name==='Road to the Revolution');
 check('timeline turns into 4 date cards',dk&&dk.cards.length===4&&/1773/.test(dk.cards[2].f)&&dk.cards[2].b==='Boston Tea Party',dk);
 await A.click('.hSub [data-h=science]');await w(A);await A.click('[data-sc=smap]');await w(A);
 check('Science maps are separate from social studies maps',await has(A,'[data-mp=new]')&&!/Revolution/.test(await text(A)));
 await A.reload();await w(A,700);await soc(A,'ssmap');
 check('timeline kept on the device after closing the app',/Road to the Revolution/.test(await text(A)));
 await clearMap(A);await A.click('[data-mp=new][data-k=cause]');await w(A);
 await A.fill('input[data-mi="0"][data-mf=a]','New taxes on tea');await A.fill('input[data-mi="0"][data-mf=b]','Colonists protest');await w(A,300);await A.click('[data-mp=view]');await w(A);
 check('cause and effect map draws',(await A.$$('.mpPair .mpBox')).length===2&&/Colonists protest/.test(await A.textContent('.mpFlow')));
 check('maps are not in the synced data',!JSON.stringify(await L(A)).includes('Colonists protest'));

 /* ---- words ---- */
 await A.click('[data-ss=ssword]');await w(A);
 check('words section is for social studies',/Social studies words/.test(await text(A))&&/colony = a place ruled by another country/.test(await A.getAttribute('#swC','placeholder')));
 await A.fill('#swN','Chapter 4');await A.fill('#swC','colony = a place ruled by another country\ntax = money paid to the government\nboycott = refuse to buy\nrepeal = cancel a law\npatriot = a colonist against British rule');await A.click('#swF button');await w(A,300);
 const pd=(await L(A)).decks.find(d=>d.name==='Chapter 4');
 check('words become a Study deck tagged Social studies',pd&&pd.cards.length===5&&pd.subj==='Social studies');
 check('listed under My social studies decks',/My social studies decks/.test(await text(A)));
 const c0=await coins(A);await A.click('[data-gostudy]');await w(A);
 for(let i=0;i<5;i++){await A.click('[data-s=flip]');await w(A,60);await A.click('[data-s=yes]');await w(A,60)}
 check('social studies words round pays like Study',await coins(A)===c0+3);

 /* ---- timer, parent ---- */
 const Q=await dev({...BASE,days:{[T]:{key:T,quests:[{id:'q1',c:1,subject:'US History',task:'chapter 4 questions',chunks:1,done:0,packed:false,sprints:[],kid:'k0'},{id:'q2',c:1,subject:'Biography report',task:'read',chunks:1,done:0,packed:false,sprints:[],kid:'k0'}],events:[]}}});
 await Q.click('button[data-a=sprint][data-q=q1]');await w(Q);
 check('History sprint has Social studies help (not Science)',await has(Q,'#tsocial')&&!(await has(Q,'#tscience')));
 await Q.click('#tsocial');await w(Q);check('Social studies help opens over the timer',/Social studies help/.test(await Q.textContent('#sDlgIn'))&&await has(Q,'#sDlgIn [data-w=pick]'));
 await Q.click('#sDlgIn [data-ss=ssmap]');await w(Q);await Q.click('#sDlgIn [data-mp=new][data-k=time]');await w(Q);check('timelines work inside the timer',await has(Q,'#sDlgIn input[data-mi]'));
 await Q.click('#sDlgIn [data-s=dlgx]');await w(Q);
 const P=await dev(BASE);await unlock(P);await psub(P,'kids');
 check('parent can hide Social studies and each section',await has(P,'input[name=hs][value=social]')&&await has(P,'input[name=hs][value=sswrite]')&&await has(P,'input[name=hs][value=ssmap]')&&await has(P,'input[name=hs][value=ssword]'));
 await P.uncheck('input[name=hs][value=sswrite]');await P.uncheck('input[name=hs][value=ssword]');await P.click('#hhF button.go');await w(P,250);
 await soc(P);check('only Timelines & causes left: no section row',!(await has(P,'.eSec'))&&await has(P,'[data-mp=new]'));
 await P.click('#tabs button[data-t=parent]');await w(P);await psub(P,'kids');await P.uncheck('input[name=hs][value=social]');await P.click('#hhF button.go');await w(P,250);
 await P.click('#tabs button[data-t=help]');await w(P);check('hiding Social studies removes its tab',!(await has(P,'.hSub [data-h=social]')));
 await A.waitForTimeout(3300);
 const u=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.feat||{}))o[k]=(o[k]||0)+v;return o});
 check('usage counts social studies features',u.social>=1&&u.sswrite>=1&&u.sswritedone>=1&&u.ssmap>=1&&u.sswords>=1,u);
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 await A.click('.hSub [data-h=social]');await w(A);await A.click('[data-ss=sswrite]');await w(A);await A.screenshot({path:'/tmp/ss-write.png',fullPage:true});
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
