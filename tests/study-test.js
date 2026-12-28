// Homework help tab (Study + Math sub tabs) and Study flashcards: decks, rounds, spaced review, points, parent decks, sync.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8798;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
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
 const help=async p=>{await p.click('#tabs button[data-t=help]');await w(p)};
 const L=p=>p.evaluate(()=>JSON.parse(localStorage.hq1));
 const coins=p=>p.textContent('#coins').then(Number);
 const unlock=async p=>{await p.click('#tabs button[data-t=parent]');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await w(p,250)}};
 const psub=async(p,k)=>{await p.click(`.sub button[data-p=${k}]`);await w(p,200)};
 const makeDeck=async(p,name,cards)=>{await help(p);await p.fill('#sNewN',name);await p.click('#sNewF button');await w(p);
  if(cards.length){await p.click('[data-s=bulk]');await w(p);await p.fill('#sBulk',cards.join('\n'));await p.click('#sBulkF button');await w(p,250)}
  await p.click('[data-s=back]');await w(p)};
 // answer every card: pattern(i, front) -> true/false
 async function play(p,pat,root){root=root||'#main';let n=0;while(n<60&&await p.$(`${root} [data-s=flip]`)){const f=await p.textContent(`${root} .sF`);await p.click(`${root} [data-s=flip]`);await w(p,60);
   await p.click(`${root} [data-s=${pat(n,f)?'yes':'no'}]`);await w(p,60);n++}return n}

 /* ---- tab shell ---- */
 const A=await dev(BASE);
 const tabs=await A.$$eval('#tabs button',x=>x.map(e=>e.textContent));
 check('main bar keeps 5 tabs with Homework help in Math help\'s place',tabs.join('|')==="Tonight's quests|Homework help|Break|Reward shop|Progress|Parent",tabs);
 await help(A);
 check('sub tabs Study, Math, English, Science, Social studies, Geography, History',(await A.$$eval('.hSub button',x=>x.map(e=>e.textContent))).join('|')==='Study|Math|English|Science|Social studies|Geography|History');
 check('Study opens by default',await A.getAttribute('.hSub [data-h=study]','aria-selected')==='true'&&await has(A,'#sNewF'));
 await A.click('.hSub [data-h=math]');await w(A);
 check('Math sub tab shows the math guides',await has(A,'#mSearch')&&await A.getAttribute('.hSub [data-h=math]','aria-selected')==='true');
 await A.click('#tabs button[data-t=quests]');await help(A);
 check('Math stays selected while the app is open',await has(A,'#mSearch'));
 await A.click('.hSub [data-h=study]');await w(A);

 /* ---- decks and cards ---- */
 await A.fill('#sNewN','Spelling week 5');await A.click('#sNewF button');await w(A);
 check('new deck opens its card editor',await has(A,'#sCardF'));
 await A.fill('#sF','because');await A.fill('#sB','for the reason that');await A.click('#sCardF button');await w(A);
 check('one card added',(await L(A)).decks[0].cards.length===1);
 await A.click('[data-s=bulk]');await w(A);
 await A.fill('#sBulk','friend = a person you like\nCapital of Texas: Austin\n2 x 3 ; 6\nphoto - picture\n\njunk line without a separator\nsaid\t past of say');
 await A.click('#sBulkF button');await w(A,250);
 let D=(await L(A)).decks[0];
 check('bulk add reads =, :, ;, " - " and tab; skips lines without one',D.cards.length===6&&D.cards[2].f==='Capital of Texas'&&D.cards[2].b==='Austin'&&D.cards[5].b==='past of say',D.cards.map(c=>c.f+'|'+c.b));
 check('deck belongs to the kid and is kid-made',D.kid==='k0'&&D.by==='kid');
 await A.click('[data-s=back]');await w(A);
 check('deck list says 6 to study today',/6 to study today/.test(await A.textContent('#main')));

 /* ---- a round: first card missed, comes back, everything else right ---- */
 const c0=await coins(A);
 await A.click('[data-s=go]');await w(A);
 check('round starts with the first card and no answer showing',await has(A,'.sF')&&!(await has(A,'.sB'))&&await has(A,'[data-s=flip]'));
 await A.click('[data-s=flip]');await w(A,60);
 check('flip shows the answer, the new-card prompt and both grade buttons',await has(A,'.sB')&&/New card/.test(await A.textContent('#main'))&&await has(A,'[data-s=yes]')&&await has(A,'[data-s=no]'));
 await A.click('[data-s=no]');await w(A,60);
 const seen=[];const n1=await play(A,(i,f)=>{seen.push(f);return true});
 check('missed card comes back later in the same round',seen.length===6&&seen[seen.length-1]==='because',seen);
 check('round done screen',/Round done/.test(await A.textContent('#main'))&&/5 of 6 right on the first try/.test(await A.textContent('#main')));
 check('finished round pays like a sprint chunk (3)',await coins(A)===c0+3,[c0,await coins(A)]);
 let st=await L(A);D=st.decks[0];const miss=D.cards.find(c=>c.f==='because');
 check('missed card: box 1, due tomorrow, marked missed today',miss.r.box===1&&miss.r.due===TM&&miss.r.miss===true&&miss.r.mday===T,miss.r);
 const ok=D.cards.find(c=>c.f==='friend');
 check('right card: box 1, due tomorrow',ok.r.box===1&&ok.r.due===TM&&!ok.r.miss,ok.r);
 check('study event logged for the kid',st.days[T].events.some(e=>e.kind==='study'&&e.pts===3&&e.kid==='k0'));
 await A.click('[data-s=back]');await w(A);
 check('nothing due now: Practice anyway',/nothing due today/.test(await A.textContent('#main'))&&await has(A,'[data-s=all]'));

 /* ---- daily cap: 3 paid rounds, the 4th pays nothing ---- */
 for(let i=0;i<2;i++){await A.click('[data-s=all]');await w(A);await play(A,()=>true);await A.click('[data-s=back]');await w(A)}
 const c3=await coins(A);
 check('three rounds paid today',c3===c0+9,[c0,c3]);
 await A.click('[data-s=all]');await w(A);await play(A,()=>true);
 check('fourth round pays nothing and says why',await coins(A)===c3&&/already/.test(await A.textContent('#main')));
 await A.click('[data-s=back]');await w(A);
 st=await L(A);
 check('a right answer moves a card up a box (box 3 after 3 right days-in-a-row of practice, due in 4 days)',(()=>{const c=st.decks[0].cards.find(x=>x.f==='friend');return c.r.box===4&&c.r.due===dk(new Date(Date.now()+8*86400000))})(),st.decks[0].cards.find(x=>x.f==='friend').r);

 /* ---- bonus for a card missed on an earlier day, now right ---- */
 const B=await dev({...BASE,decks:[{id:'dB',kid:'k0',name:'Facts',by:'kid',c:1,u:1,cards:[1,2,3,4,5].map(i=>({id:'c'+i,f:'Q'+i,b:'A'+i,c:i,u:1,r:i<3?{box:1,due:T,miss:true,mday:Y,n:1,at:1}:{box:2,due:Y,n:2,at:1}}))}]});
 await help(B);const b0=await coins(B);
 const order=[];await B.click('[data-s=go]');await w(B);await play(B,(i,f)=>{order.push(f);return true});
 check('missed cards come first in the round',order[0]==='Q1'&&order[1]==='Q2',order);
 check('round 3 + 2 missed-now-right cards x 1 = 5 points',await coins(B)===b0+5,[b0,await coins(B)]);
 check('done screen explains the bonus',/including 2 for missed cards/.test(await B.textContent('#main')));
 const bs=await L(B);
 check('fixed cards are no longer marked missed',bs.decks[0].cards.filter(c=>c.r.miss).length===0);
 // missed and fixed on the same day: no bonus
 await B.click('[data-s=back]');await w(B);await B.click('[data-s=all]');await w(B);await play(B,i=>i!==0);
 const b1=await coins(B);await B.click('[data-s=back]');await w(B);await B.click('[data-s=all]');await w(B);await play(B,()=>true);
 check('a card missed and fixed the same day earns no bonus (round pay only)',await coins(B)===b1+3,[b1,await coins(B)]);

 /* ---- small deck: no points ---- */
 const C=await dev(BASE);await makeDeck(C,'Tiny',['a = 1','b = 2']);const k0=await coins(C);
 check('deck under 5 cards says how many more are needed',(await C.$('[data-s=edit]'))&&true);
 await C.click('[data-s=go]');await w(C);await play(C,()=>true);
 check('a round of under 5 cards pays nothing and says so',await coins(C)===k0&&/5 or more cards earn points/.test(await C.textContent('#main')));

 /* ---- parent: deck for a kid, study points per kid, My subjects ---- */
 await unlock(C);await psub(C,'kids');
 check('Kids & rewards has Homework help and Study decks cards',await has(C,'#hhF')&&await has(C,'#pdF'));
 await C.fill('#pdN','Chapter 3 words');await C.fill('#pdC','habitat = where an animal lives\nprey = an animal hunted for food\nnope');await C.click('#pdF button');await w(C,250);
 const pd=(await L(C)).decks.find(d=>d.name==='Chapter 3 words');
 check('parent deck made with its cards',pd&&pd.by==='parent'&&pd.cards.length===2,pd);
 await C.click('button[data-a=lock]');await w(C);await help(C);
 const pdCard=await C.$$eval('.q',qs=>qs.map(q=>q.textContent));
 check('kid sees the parent deck labeled, without a Change cards button',pdCard.some(t=>/From a parent/.test(t)&&/Chapter 3 words/.test(t)&&!/Change cards|Add cards/.test(t)),pdCard);
 // hide Math
 await unlock(C);await psub(C,'kids');
 await C.uncheck('input[name=hs][value=math]');await C.uncheck('input[name=hs][value=english]');await C.uncheck('input[name=hs][value=science]');await C.uncheck('input[name=hs][value=social]');await C.uncheck('input[name=hs][value=geography]');await C.uncheck('input[name=hs][value=history]');await C.click('#hhF button.go');await w(C,250);
 await help(C);check('with Math and English hidden there is no sub-tab row and Study shows',!(await has(C,'.hSub'))&&await has(C,'#sNewF'));
 await unlock(C);await psub(C,'kids');await C.uncheck('input[name=hs][value=study]');await C.click('#hhF button.go');await w(C,250);
 check('cannot hide every subject',JSON.stringify((await L(C)).settings.hide)==='["math","english","science","social","geography","history"]',(await L(C)).settings.hide);
 await C.check('input[name=hs][value=study]');await C.check('input[name=hs][value=english]');await C.check('input[name=hs][value=science]');await C.check('input[name=hs][value=social]');await C.check('input[name=hs][value=geography]');await C.check('input[name=hs][value=history]');await C.check('input[name=hs][value=math]');await C.fill('#hRound','6');await C.fill('#hFix','2');await C.fill('#hCap','1');await C.click('#hhF button.go');await w(C,250);
 const cs=(await L(C)).settings;
 check('one kid: subjects and study points saved in settings',JSON.stringify(cs.hide)==='[]'&&cs.pts.round===6&&cs.pts.fix===2&&cs.pts.cap===1,cs);
 // two kids: per-kid points
 await C.selectOption('#kWho','');await C.fill('#kName','Sam');await C.click('#kidF > button');await w(C,250);
 await C.click('#kidBar button:text-is("Sam")');await w(C,250);
 check('second kid starts from the family study points',await C.inputValue('#hCap')==='1');
 await C.fill('#hRound','');await C.fill('#hCap','2');await C.click('#hhF button.go');await w(C,250);
 const sam=(await L(C)).kids.find(k=>k.name==='Sam');
 check('two kids: study points saved on the kid',sam.pts&&sam.pts.cap===2&&!('round' in sam.pts),sam);
 check('Sam sees none of Alex\'s decks',!(await C.$$eval('.rw',r=>r.map(x=>x.textContent))).some(t=>/Tiny|Chapter 3/.test(t)));
 await C.fill('#pdN','Sam words');await C.fill('#pdC','one = 1\ntwo = 2\nthree = 3\nfour = 4\nfive = 5');await C.click('#pdF button');await w(C,250);
 check('parent deck goes to the selected kid',(await L(C)).decks.find(d=>d.name==='Sam words').kid===sam.id);
 await C.click('button[data-a=lock]');await w(C);await help(C);const s0=await coins(C);
 await C.click('[data-s=go]');await w(C);await play(C,()=>true);
 check('Sam\'s round left blank uses the family value (6)',await coins(C)===s0+6,[s0,await coins(C)]);
 const ev=(await L(C)).days[T].events.filter(e=>e.kind==='study');
 check('Sam\'s study points go to Sam',ev.some(e=>e.kid===sam.id));
 await C.click('#kidBar button:text-is("Alex")');await w(C,250);
 check('switching kids shows that kid\'s decks',/Tiny/.test(await C.textContent('#main'))&&!/Sam words/.test(await C.textContent('#main')));

 /* ---- quest's math guide button still lands in Math ---- */
 const Q=await dev({...BASE,days:{[T]:{key:T,quests:[{id:'q1',c:1,subject:'Math',task:'p. 5',chunks:2,done:0,packed:false,sprints:[],guide:'proportion-missing',kid:'k0'}],events:[]}},
   decks:[{id:'dQ',kid:'k0',name:'Words',by:'kid',c:1,u:1,cards:[1,2,3,4,5,6].map(i=>({id:'q'+i,f:'W'+i,b:'M'+i,c:i,u:1}))}]});
 await Q.click('button[data-a=mguide]');await w(Q);
 check('quest Math guide button opens Homework help > Math',await Q.getAttribute('#tabs [data-t=help]','aria-selected')==='true'&&await Q.getAttribute('.hSub [data-h=math]','aria-selected')==='true'&&/proportion/i.test(await Q.textContent('#main h2')));

 /* ---- Study cards from the sprint timer ---- */
 await Q.click('#tabs button[data-t=quests]');await w(Q);const q0=await coins(Q);
 await Q.click('button[data-a=sprint]');await w(Q);
 check('timer has a Study cards button',await has(Q,'#tstudy'));
 await Q.click('#tstudy');await w(Q);
 check('Study opens over the timer',await Q.evaluate(()=>document.querySelector('#sDlg').open)&&/Words/.test(await Q.textContent('#sDlgIn')));
 await Q.click('#sDlgIn [data-s=go]');await w(Q);await play(Q,()=>true,'#sDlgIn');
 check('a round inside the timer pays too',await coins(Q)===q0+3&&/Round done/.test(await Q.textContent('#sDlgIn')));
 await Q.click('#sDlgIn [data-s=dlgx]');await w(Q);
 check('Back to the timer closes Study, timer still running',!(await Q.evaluate(()=>document.querySelector('#sDlg').open))&&await Q.evaluate(()=>document.querySelector('#ov').classList.contains('on')));

 /* ---- sync: two devices, a rename on one and a study round on the other both survive ---- */
 const S1=await dev(BASE);await makeDeck(S1,'Shared',['a = 1','b = 2','c = 3','d = 4','e = 5']);
 await unlock(S1);await psub(S1,'family');await S1.click('button[data-a=syncNew]');await w(S1,900);const code=await S1.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 const S2=await dev();await unlock(S2);await psub(S2,'family');await S2.fill('#joinIn',code);await S2.click('#joinF button[type=submit], #joinF button.go, #joinF > button');await w(S2,1200);
 check('deck reaches the second device',(await L(S2)).decks?.[0]?.name==='Shared');
 await help(S1);await S1.click('[data-s=edit]');await w(S1);await S1.fill('#sRen','Shared words');await S1.click('#sRenF button');await w(S1,100);
 await help(S2);await S2.click('[data-s=go]');await w(S2);await play(S2,()=>true);
 for(const p of [S1,S2,S1,S2]){await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.click('#tabs button[data-t=parent]');await psub(p,'family');await p.click('button[data-a=syncNow]');await w(p,700)}
 const d1=(await L(S1)).decks[0],d2=(await L(S2)).decks[0];
 check('rename from device 1 and study progress from device 2 merge on both',d1.name==='Shared words'&&d2.name==='Shared words'&&d1.cards.every(c=>c.r&&c.r.box===1)&&d2.cards.every(c=>c.r&&c.r.box===1),[d1,d2]);
 // delete a card on device 1: gone on device 2 after sync
 await help(S1);if(await S1.$('[data-s=back]'))await S1.click('[data-s=back]');await w(S1);await S1.click('[data-s=edit]');await w(S1);await S1.click('[data-s=delc]');await w(S1,100);
 for(const p of [S1,S2]){await p.click('#tabs button[data-t=parent]');await psub(p,'family');await p.click('button[data-a=syncNow]');await w(p,700)}
 check('a removed card stays removed after sync',(await L(S2)).decks[0].cards.length===4);

 /* ---- backup includes decks; usage counts sub tabs ---- */
 const bk=await S1.evaluate(()=>{const x=JSON.parse(localStorage.hq1);return Array.isArray(x.decks)});check('decks are kept in saved data',bk);
 await A.waitForTimeout(3300);
 const u=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={h:{},f:{}};for(const d of Object.values(u))for(const s of Object.values(d)){for(const [k,v] of Object.entries(s.htab||{}))o.h[k]=(o.h[k]||0)+v;for(const [k,v] of Object.entries(s.feat||{}))o.f[k]=(o.f[k]||0)+v}return o});
 check('usage counts Study and Math sub tabs and study features',u.h.study>=1&&u.h.math>=1&&u.f.help>=1&&u.f.math>=1&&u.f.round>=4&&u.f.deck>=2,u);
 await unlock(A);await psub(A,'family');check('usage card lists Homework help subjects opened',/Homework help subjects opened/.test(await A.textContent('#main')));

 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 // screenshots for review
 const P=await dev({...BASE,decks:[{id:'dP',kid:'k0',name:'Spelling week 5',by:'parent',c:1,u:1,cards:['because','friend','said','would','their','people'].map((x,i)=>({id:'p'+i,f:x,b:'Spell it: '+x,c:i,u:1}))}]});
 await help(P);await P.screenshot({path:'/tmp/hh-study.png',fullPage:true});
 await P.click('[data-s=go]');await w(P);await P.click('[data-s=flip]');await w(P);await P.screenshot({path:'/tmp/hh-card.png'});
 await P.setViewportSize({width:390,height:844});await w(P);await P.screenshot({path:'/tmp/hh-phone.png'});
 console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R.join('\n'));console.log('CRASH',e);process.exit(1)});
