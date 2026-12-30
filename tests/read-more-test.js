// Geography place cards: Read more (longer paragraphs with their sources), both reading levels, hard-history rules, offline list, and small screens.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8857;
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
 async function dev(seed,dn){const c=await b.newContext({...devices[dn||'iPad Pro 11']});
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
 const G=(p,f,a)=>p.evaluate(f,a);
 const geo=async p=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=geography]');await w(p,2500)};
 const open=async(p,id)=>{await G(p,id=>__geo.gcOpen(id),id);await w(p,400)},dlg=p=>p.textContent('#gcDlgIn');
 const more=async p=>{await p.click('#gcDlgIn [data-gc=more]');await w(p,500)};
 const hh=v=>({...BASE,settings:{...BASE.settings,hh:v}});
 const A=await dev(BASE);await geo(A);await open(A,'khmer');
 check('bullets come first, with a Read more button under them',await A.$$eval('#gcDlgIn .gcList li',x=>x.length)>=1&&/Read more: the longer story \(6 parts\)/.test(await dlg(A))&&!(await has(A,'.gcP')));
 check('the longer text is not loaded until it is asked for',await G(A,()=>!window.GEOMORE));
 await more(A);
 check('Read more shows every part with a heading',await A.$$eval('#gcDlgIn .gcP',x=>x.length)===6&&/One of the biggest cities on Earth/.test(await dlg(A)));
 check('the story scrolls into view',await G(A,()=>{const r=document.querySelector('#gcMoreTop').getBoundingClientRect();return r.top>=0&&r.top<innerHeight*.6}));
 check('every part names at least two sources and they are listed with links',await A.$$eval('#gcDlgIn .gcCite',x=>x.every(e=>/Sources: \d+, \d+/.test(e.textContent)))&&await A.$$eval('#gcDlgIn .gcRefs a',x=>x.length>=2&&x.every(a=>/^https:/.test(a.href)&&a.target==='_blank'&&/noopener/.test(a.rel))));
 const easy=await A.textContent('#gcDlgIn .gcP');await A.click('#gcDlgIn [data-gc=lvl]');await w(A);
 check('the reading level switch changes the longer story too and keeps it open',(await A.textContent('#gcDlgIn .gcP'))!==easy&&await A.$$eval('#gcDlgIn .gcP',x=>x.length)===6);
 await A.click('#gcDlgIn [data-gc=less]');await w(A);check('Show less folds it away',!(await has(A,'.gcP'))&&await has(A,'[data-gc=more]'));
 await more(A);await A.click('#gcDlgIn .gcP [data-gc=go][data-id=champa]');await w(A);
 check('a name in the story opens its card, with the story closed',/Champa/.test(await A.textContent('#gcDlgIn h2'))&&!(await has(A,'.gcP')));
 const plain=await G(A,()=>Object.keys(GEOCARDS.C).find(k=>!GEOCARDS.C[k].mo)); // none left once every card has a story
 if(plain){await open(A,plain);check('a card without a longer story has no button',!(await has(A,'[data-gc=more]')),plain)}
 await A.click('#gcDlgIn [data-gc=close]');await w(A);
 /* what is spoken */
 await open(A,'khmer');await more(A);
 const said=await G(A,()=>{let t='';speechSynthesis.speak=u=>{t=u.text};document.querySelector('[data-gc=saypart][data-i="2"]').click();return t});
 check('Read aloud speaks that part without markup',/Angkor Wat/.test(said)&&!/[\[\]{}|]/.test(said),said);
 await A.click('#gcDlgIn [data-gc=close]');
 /* a story about hard history on a card that isn't tagged */
 const reads=p=>G(p,()=>Object.values(JSON.parse(localStorage.hq1).days).flatMap(d=>d.events||[]).filter(e=>e.kind==='hh').map(e=>e.card));
 await open(A,'mali');check('Mali opens with no hard-history note and logs nothing',!/Hard history\./.test(await dlg(A))&&!(await reads(A)).includes('mali'));
 await more(A);check('its longer story shows the note and logs one read for the parent',/partly about slavery/.test(await dlg(A))&&(await reads(A)).filter(x=>x==='mali').length===1);
 await A.click('#gcDlgIn [data-gc=less]');await more(A);check('opening it again the same day logs no second read',(await reads(A)).filter(x=>x==='mali').length===1);
 const B=await dev(hh('ask'));await geo(B);await open(B,'mali');
 check('Ask first: the short card opens, the longer story waits',await has(B,'#gcDlgIn [role=tab]')&&await has(B,'[data-gc=more]'));
 await B.click('#gcDlgIn [data-gc=more]');await w(B);await B.fill('#pinIn','9999');await B.click('#pinOk');await w(B,300);
 check('a wrong PIN keeps it closed',!(await has(B,'.gcP')));
 if(await B.$eval('#pinDlg',d=>d.open))await B.keyboard.press('Escape');await w(B,300);
 await B.click('#gcDlgIn [data-gc=more]');await w(B);await B.fill('#pinIn','1234');await B.click('#pinOk');await w(B,600);
 check('the parent PIN opens it',await has(B,'.gcP')&&(await reads(B)).includes('mali'));
 await B.click('#gcDlgIn [data-gc=close]');await open(B,'tubman');
 check('a tagged card stays fully locked, with no Read more',/Ask a parent first/.test(await dlg(B))&&!(await has(B,'[data-gc=more]')));
 const D=await dev(hh('show'));await geo(D);await open(D,'ibnbattuta');await more(D);check('Show: no note on the longer story',!/Hard history/.test(await dlg(D))&&await has(D,'.gcP'));
 /* every story fits a phone */
 const P=await dev(BASE,'iPhone SE');await geo(P);const ids=await G(P,()=>Object.entries(GEOCARDS.C).filter(([,c])=>c.mo).map(([i])=>i));const bad=[];
 for(const id of ids){await open(P,id);await more(P);for(const l of [0,1]){const x=await G(P,()=>{const d=document.querySelector('#gcDlg');return [d.scrollWidth-d.clientWidth,/\[\[|\]\]|[{}]|undefined/.test(d.textContent),document.querySelectorAll('.gcP').length]});if(x[0]>1||x[1]||x[2]<2)bad.push([id,l,x]);await P.click('#gcDlgIn [data-gc=lvl]');await w(P,40)}}
 check(`all ${ids.length} longer stories fit an iPhone SE at both levels, with no stray marks`,ids.length>=12&&!bad.length,bad);
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');check('the longer text is on the offline list',sw.includes("'geo/more.js'"));
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
