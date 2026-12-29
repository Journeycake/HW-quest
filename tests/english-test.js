// Homework help > English: Spelling & words (typed checking, spaced review, points), Reading (chunks, recaps, local only), Writing (plan, draft, checklist).
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8799;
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

 /* ---- spelling ---- */
 const A=await dev(BASE);await eng(A);
 check('English opens on Spelling & words with four sections',(await A.$$eval('.eSec button',x=>x.map(e=>e.textContent))).join('|')==='Spelling & words|Reading|Writing|Dictionary'&&/Look, say, cover, write, check/.test(await text(A)));
 await A.fill('#spNewN','Week 5');await A.click('#spNewF button');await w(A);
 check('new list opens the word editor with spelling-friendly box',await A.getAttribute('#sF','autocorrect')==='off'&&!(await A.getAttribute('#sB','required')));
 await A.fill('#sF','because');await A.click('#sCardF button');await w(A);
 await A.click('[data-s=bulk]');await w(A);await A.fill('#sBulk','friend = a person you like\nre+play+ing\nsaid\n\nwould\nthey’re');await A.click('#sBulkF button');await w(A,250);
 let D=(await L(A)).decks[0];
 check('word list saved as a spelling list with 6 words, meanings optional',D.kind==='spell'&&D.cards.length===6&&D.cards[1].b==='a person you like'&&D.cards[2].f==='re+play+ing'&&D.cards[0].b==='',D);
 check('word list shows words without the + signs',/replaying/.test(await text(A))&&!/re\+play/.test(await A.textContent('.grid2 > div:last-child')));
 await A.click('[data-s=back]');await w(A);
 await A.click('#tabs button[data-t=help]');await A.click('.hSub [data-h=study]');await w(A);
 check('spelling lists stay out of the Study deck list',!/Week 5/.test(await text(A)));
 await eng(A,'spell');
 // practice mode: look, cover, write, check
 const c0=await coins(A);await A.click('[data-s=go][data-sm=see]');await w(A);
 check('practice shows the word first',/because/.test(await A.textContent('.sF'))&&await has(A,'[data-s=spCover]'));
 await A.click('[data-s=spCover]');await w(A);
 check('covering hides the word and asks for it',!/because/.test(await A.textContent('.sCard'))&&await has(A,'#spIn'));
 check('typing box is focused',await A.evaluate(()=>document.activeElement?.id==='spIn'));
 await A.fill('#spIn','becuase');await A.press('#spIn','Enter');await w(A);
 check('a wrong spelling shows what was typed and marks the letters to fix',/becuase/.test(await A.textContent('.sCard'))&&(await A.$$('.spFix mark')).length>0&&await has(A,'#spFixIn'));
 await A.fill('#spFixIn','becase');await A.press('#spFixIn','Enter');await w(A);
 check('fix step needs the word typed right',await has(A,'#spFixIn'));
 await A.fill('#spFixIn','because');await A.press('#spFixIn','Enter');await w(A);
 // remaining words right (case and curly apostrophe insensitive); missed word returns at the end
 const order=[];for(let n=0;n<20&&await A.$('[data-s=spCover]');n++){const wd=(await A.textContent('.sF')).trim();order.push(wd);await A.click('[data-s=spCover]');await w(A,60);
   await A.fill('#spIn',wd==='they’re'?"THEY'RE":wd);await A.press('#spIn','Enter');await w(A,80)}
 check('missed word comes back at the end of the round',order[order.length-1]==='because'&&order.includes('replaying'),order);
 check('round done and paid like a study round',/Round done/.test(await text(A))&&await coins(A)===c0+3,[c0,await coins(A)]);
 const ev=(await L(A)).days[T].events.find(e=>e.kind==='study');
 check('event is labeled Spelling and counts toward the shared daily cap',ev&&/^Spelling: Week 5/.test(ev.label));
 D=(await L(A)).decks[0];const bc=D.cards.find(c=>c.f==='because');
 check('missed word due tomorrow, others moved up a box',bc.r.miss&&bc.r.due===TM&&D.cards.filter(c=>c.f!=='because').every(c=>c.r.box===1&&!c.r.miss));
 // spelling test mode
 await A.click('[data-s=back]');await w(A);await A.click('[data-s=all][data-sm=hear]');await w(A);
 check('spelling test starts at the typing step without showing the word',await has(A,'#spIn')&&!(await has(A,'[data-s=spCover]'))&&/spelling test/.test(await text(A)));
  await A.fill('#spIn','wrong');await A.press('#spIn','Enter');await w(A);check('test mode also has the fix step',await has(A,'#spFixIn'));
 await A.click('[data-s=stop]');await w(A);check('stop returns to the word lists',await has(A,'#spNewF'));

 /* ---- reading ---- */
 const R=await dev(BASE);await eng(R,'read');
 const story='Sam had a red kite. He took it to the park.\n\nThe wind was strong. The kite flew high over the trees. Then the string broke!\n\nSam ran after it. He found it in a pond. He laughed and took it home.';
 await R.fill('#rdText',story);await R.fill('#rdQs','What broke?\nWhere did the kite land?');await R.click('#rdNewF button.go');await w(R);
 check('reading splits into 3 paragraph pieces and shows the questions',/Piece 1 of 3/.test(await text(R))&&/What broke\?/.test(await text(R)));
 check('one piece at a time',/red kite/.test(await R.textContent('#rdChunk'))&&!/pond/.test(await R.textContent('#rdChunk')));
 check('read-aloud button offered',await has(R,'[data-r=say]'));
 check('each word is its own span for highlighting',(await R.$$('#rdChunk span[data-o]')).length===11);
 await R.fill('#rdRecap','kite');await R.click('#rdRecapF button');await w(R);
 check('a one-word recap is not enough',/Piece 1 of 3/.test(await text(R)));
 await R.fill('#rdRecap','Sam takes his kite to the park');await R.click('#rdRecapF button');await w(R);
 check('a recap opens the next piece and lists the note',/Piece 2 of 3/.test(await text(R))&&/Sam takes his kite/.test(await text(R)));
 check('recap box is empty for the new piece',await R.inputValue('#rdRecap')==='');
 await R.reload();await w(R,700);await eng(R,'read');
 check('reading place survives closing the app',/Piece 2 of 3/.test(await text(R)));
 await R.fill('#rdRecap','The string breaks in the wind');await R.click('#rdRecapF button');await w(R);
 await R.fill('#rdRecap','He finds it in a pond');await R.click('#rdRecapF button');await w(R);
 check('done page lists all three notes and the questions',/Done reading/.test(await text(R))&&(await R.$$('.card ol.mOl li')).length===5);
 const st=await L(R);check('the pasted reading text is not in the synced family data',!JSON.stringify(st).includes('laughed and took it home'));
 check('they are kept on this device only',await R.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('hq1read.'))));
 await R.click('[data-r=new]');await w(R);check('New reading after finishing clears at once',await has(R,'#rdText'));
 // sentence chunks and self-reading
 await R.fill('#rdText',story);await R.selectOption('#rdSize','s2');await R.check('#rdSelf');await R.click('#rdNewF button.go');await w(R);
 check('2-sentence pieces: 5 pieces',/Piece 1 of 5/.test(await text(R)));
 check('reading-practice mode has no read-aloud',!(await has(R,'[data-r=say]')));
 await R.click('[data-r=new]');await w(R);check('New reading mid-way asks to tap again',/Tap again/.test(await text(R)));
 await R.click('[data-r=new]');await w(R);check('second tap clears it',await has(R,'#rdText'));
 // old reading is forgotten after 14 days
 await R.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('hq1read.'))||'hq1read.k0';localStorage.setItem(k,JSON.stringify({text:'old text here.',qs:[],size:'p1',i:0,recaps:[],at:Date.now()-15*864e5}))});
 await R.click('#tabs button[data-t=quests]');await eng(R,'read');check('a reading untouched for 15 days is cleared',await has(R,'#rdText'));

 /* ---- writing ---- */
 const W=await dev(BASE);await eng(W,'write');
 check('writing offers four kinds',(await W.$$('[data-w=pick]')).length===4);
 await W.click('[data-w=pick][data-t=opinion]');await w(W);
 check('step 1 is talk it out, with POW and TREE explained',await has(W,'#wDump')&&/POW/.test(await text(W)));
 await W.fill('#wDump','Dogs are the best pet\nthey are loyal\nthey make you exercise\nthey are fun');await w(W,400);
 await W.click('[data-w=step][data-t=plan]');await w(W);
 check('plan shows the TREE parts and the ideas as buttons',(await W.$$('textarea[data-wp]')).length===5&&(await W.$$('[data-w=idea]')).length===4);
 await W.click('#wp_t');await W.click('[data-w=idea][data-i="0"]');await w(W);
 await W.click('#wp_r1');await W.click('[data-w=idea][data-i="1"]');await W.click('[data-w=idea][data-i="2"]');await w(W);
 check('tapping ideas adds them to the chosen part',await W.inputValue('#wp_t')==='Dogs are the best pet'&&await W.inputValue('#wp_r1')==='they are loyal; they make you exercise');
 await W.click('[data-w=step][data-t=draft]');await w(W);
 check('draft shows part 1 with my plan',/Part 1 of 5/.test(await text(W))&&/My plan: Dogs are the best pet/.test(await text(W)));
 await W.click('[data-w=stuck]');await w(W);check('I\'m stuck shows starters',(await W.$$('[data-w=starter]')).length===3);
 await W.click('[data-w=starter]');await w(W);check('a starter goes into the draft',/^I think that/.test(await W.inputValue('textarea[data-wd]')));
 await W.fill('textarea[data-wd]','I think that dogs are the best pet.');await w(W,400);
 check('word count updates',/8 words/.test(await text(W)));
 await W.click('[data-w=part][data-d="1"]');await w(W);await W.fill('textarea[data-wd]','One reason is that dogs are loyal.');await w(W,400);
 check('earlier parts are tucked away',await has(W,'details'));
 await W.reload();await w(W,700);await eng(W,'write');
 check('draft survives closing the app',/Part 2 of 5/.test(await text(W))&&/dogs are loyal/.test(await W.inputValue('textarea[data-wd]')));
 await W.click('[data-w=step][data-t=check]');await w(W);
 check('check step shows the whole piece and five checks',/best pet\.\s+One reason/.test(await W.textContent('.grid2 > div:last-child'))&&(await W.$$('input[data-wc]')).length===5);
 for(let i=0;i<5;i++){await W.click(`input[data-wc="${i}"]`);await w(W,80)}
 check('all checked says copy it',/All checked/.test(await text(W)));
 {const {notes,...rest}=await L(W);check('writing is only in the notes a parent can read',!JSON.stringify(rest).includes('loyal'))};
 await W.click('[data-w=reset]');await w(W);await W.click('[data-w=reset]');await w(W);check('Start over needs two taps and clears',(await W.$$('[data-w=pick]')).length===4);
 await W.click('[data-w=pick][data-t=story]');await w(W);check('new piece starts empty',await W.inputValue('#wDump')==='');

 /* ---- parent: spelling list for a kid, hide sections ---- */
 const P=await dev(BASE);await unlock(P);await psub(P,'kids');
 await P.fill('#pdN','Week 6 words');await P.fill('#pdC','beautiful\nexcited = very happy');await P.check('#pdSp');await P.click('#pdF button');await w(P,250);
 const pd=(await L(P)).decks[0];check('parent spelling list made with words, no = needed',pd.kind==='spell'&&pd.cards.length===2&&pd.by==='parent');
 check('parent list shows it as a spelling list',/spelling list · 2 words/.test(await text(P)));
 await P.click('[data-a=pdEdit]');await w(P);check('Open goes to English > Spelling & words',await P.getAttribute('.hSub [data-h=english]','aria-selected')==='true'&&await has(P,'#sCardF'));
 await unlock(P);await psub(P,'kids');await P.uncheck('input[name=hs][value=read]');await P.uncheck('input[name=hs][value=write]');await P.uncheck('input[name=hs][value=dict]');await P.click('#hhF button.go');await w(P,250);
 await eng(P);check('with Reading, Writing and Dictionary hidden, English shows Spelling only, no section row',!(await has(P,'.eSec'))&&(await has(P,'#spNewF')||await has(P,'#sCardF')));
 await unlock(P);await psub(P,'kids');await P.uncheck('input[name=hs][value=spell]');await P.click('#hhF button.go');await w(P,250);
 await P.click('#tabs button[data-t=help]');await w(P);check('all four sections hidden hides English',!(await P.$$eval('.hSub button',x=>x.map(e=>e.dataset.h))).includes('english'));
 await P.click('button[data-a=lock]').catch(()=>{});

 /* ---- timer ---- */
 const Q=await dev({...BASE,days:{[T]:{key:T,quests:[{id:'q1',c:1,subject:'Reading',task:'Ch 2',chunks:2,done:0,packed:false,sprints:[],kid:'k0'},{id:'q2',c:2,subject:'Science',task:'lab',chunks:1,done:0,packed:false,sprints:[],kid:'k0'}],events:[]}}});
 await Q.click('button[data-a=sprint][data-q=q2]');await w(Q);check('no English help button for a Science sprint',!(await has(Q,'#tenglish')));
 await Q.click('#tp');await Q.click('#tx').catch(()=>{});await Q.evaluate(()=>document.querySelector('#ov').classList.remove('on'));
 await Q.reload();await w(Q,700);
 await Q.click('button[data-a=sprint][data-q=q1]');await w(Q);check('Reading sprint has English help',await has(Q,'#tenglish'));
 await Q.click('#tenglish');await w(Q);
 check('English help opens over the timer on Reading',await Q.evaluate(()=>document.querySelector('#sDlg').open)&&/English help/.test(await Q.textContent('#sDlgIn'))&&await Q.$eval('#sDlgIn [data-e=read]',e=>e.getAttribute('aria-pressed'))==='true');
 await Q.fill('#sDlgIn #rdText','One. Two.');await Q.click('#sDlgIn #rdNewF button.go');await w(Q);
 check('reader works inside the timer',/Piece 1 of 1/.test(await Q.textContent('#sDlgIn')));
 await Q.click('#sDlgIn [data-s=dlgx]');await w(Q);check('back to the timer',!(await Q.evaluate(()=>document.querySelector('#sDlg').open)));

 /* ---- usage ---- */
 await A.waitForTimeout(3300);
 const u=await A.evaluate(()=>{const u=JSON.parse(localStorage.hq1).usage||{};const o={};for(const d of Object.values(u))for(const s of Object.values(d))for(const [k,v] of Object.entries(s.feat||{}))o[k]=(o[k]||0)+v;return o});
 check('usage counts English and spelling',u.english>=1&&u.spell>=2,u);
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 // screenshots
 await A.click('[data-s=go][data-sm=see], [data-s=all][data-sm=see]');await w(A);await A.click('[data-s=spCover]');await w(A);await A.fill('#spIn','frend');await A.press('#spIn','Enter');await w(A);check('fix box starts empty (the answer is never pre-filled)',await A.inputValue('#spFixIn')==='');await A.evaluate(()=>scrollTo(0,0));await A.screenshot({path:'/tmp/en-spell.png'});
 await R.fill('#rdText',story);await R.fill('#rdQs','What broke?');await R.click('#rdNewF button.go');await w(R);await R.screenshot({path:'/tmp/en-read.png',fullPage:true});
 await W.fill('#wDump','Dogs\nloyal\nfun');await w(W,400);await W.click('[data-w=step][data-t=plan]');await w(W);await W.screenshot({path:'/tmp/en-write.png',fullPage:true});
 await A.evaluate(()=>scrollTo(0,0));console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
