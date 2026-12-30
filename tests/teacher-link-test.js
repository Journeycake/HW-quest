// School check-in, part T1: a private link for each teacher of each kid (teacher/ page), report card marks and notes from school.
// The mock server below follows supabase/setup.sql (hwq_link_*): it keeps only hashes of the passes, the PIN check counts wrong tries.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8798;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');const today=()=>new Date().toISOString().slice(0,10);
const vault={},links={},calls=[];
function gate(l,pin){if(l.ends<today())return'ended';if(l.pin_wait&&l.pin_wait>Date.now())return'wait';if(!l.pin_hash)return null;if(!pin)return'pin';
 if(sha(l.lid+':'+pin)!==l.pin_hash){l.pin_fails++;if(l.pin_fails>=5){l.pin_wait=Date.now()+15*60000;l.pin_fails=0;return'wait'}return'wrong pin'}l.pin_fails=0;return null}
function rpc(fn,a){calls.push([fn,a]);const v=vault[a.p_fid],l=links[a.p_lid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}
 if(fn==='hwq_link_make'){if(l)throw 'exists';links[a.p_lid]={lid:a.p_lid,owner:sha(a.p_owner),read:a.p_read_hash,write:a.p_write_hash,pin_hash:a.p_pin_hash,pin_fails:0,ends:a.p_ends,down:null,down_v:0,up:null,up_v:0,seen:null};return true}
 const own=!!l&&typeof a.p_owner==='string'&&l.owner===sha(a.p_owner);
 if(fn==='hwq_link_edit'){if(!own)return false;if(a.p_new_owner)l.owner=sha(a.p_new_owner);if(a.p_pin_hash!==null)l.pin_hash=a.p_pin_hash||null;if(a.p_ends)l.ends=a.p_ends;return true}
 if(fn==='hwq_link_family')return own?[{up:l.up,up_v:l.up_v,down_v:l.down_v,seen:l.seen,ends:l.ends}]:[];
 if(fn==='hwq_link_down'){if(!own)throw 'access denied';if(l.down_v!==a.p_version)return -1;l.down=a.p_blob;return ++l.down_v}
 if(fn==='hwq_link_drop'){if(!own)return false;delete links[a.p_lid];return true}
 if(fn==='hwq_link_teacher'){if(!l||l.read!==sha(a.p_read))return{why:'stopped'};const w=gate(l,a.p_pin);if(w)return{why:w};l.seen=new Date().toISOString();return{down:l.down,up:l.up,up_v:l.up_v,ends:l.ends}}
 if(fn==='hwq_link_up'){if(!l||l.write!==sha(a.p_write))return{why:'stopped'};const w=gate(l,a.p_pin);if(w)return{why:w};if(l.up_v!==a.p_version)return{v:-1};l.up=a.p_blob;return{v:++l.up_v}}
 throw 'no such function '+fn}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();
 async function ctx(dev){const c=await b.newContext(dev?{...devices['iPad Pro 11']}:{viewport:{width:1100,height:900}});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',headers:{date:new Date().toUTCString()},body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true})});return c}
 async function dev(){const c=await ctx(true);const p=require('./parent-subtabs.js')(await c.newPage());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(700);return p}
 const unlock=async p=>{await p.click('#tabs button[data-t=parent]');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)}};
 const coins=p=>p.textContent('#coins').then(Number);
 const sub=async(p,k)=>{await unlock(p);await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(150)};
 const tick=async p=>{await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(2600)};
 const tl=p=>p.evaluate(()=>JSON.parse(localStorage.hq1).tl||[]);
 async function addTeacher(p,t,nm,pin){await sub(p,'kids');await p.fill('#tlT',t);await p.fill('#tlN',nm);if(pin)await p.check('#tlP');await p.click('#tlF button.go');await p.waitForSelector('#tlDlg[open]');
  const url=await p.$eval('#tlCard p[style*="break-all"]',e=>e.textContent),pinTxt=pin?await p.$eval('#tlIn b',e=>e.textContent):'';
  const qr=!!(await p.$('#tlDlg .tlQr svg'));await p.click('#tlDlg button[data-tl=done]');await p.click('#askB button[data-v=y]');await p.waitForTimeout(200);return{url,pin:(pinTxt.match(/\d{4}/)||[''])[0],qr}}
 async function teacher(url){const c=await ctx(false);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(url);await p.waitForTimeout(800);return p}

 const A=await dev();await unlock(A);
 await sub(A,'kids');await A.check('#rcOn');await A.fill('#rcT0','Turned in homework');await A.fill('#rcP0','4');await A.fill('#rcT1','Stayed on task');await A.fill('#rcP1','2');
 check('who marks it starts as a parent',await A.inputValue('#rcBy')==='parent');
 await A.click('#rcF button.go');await A.waitForTimeout(250);
 check('parent mode: no teachers list',!(await A.$('#tlF')));
 await A.selectOption('#rcBy','teacher');await A.click('#rcF button.go');await A.waitForTimeout(250);
 check('teacher mode: teachers list shows',!!(await A.$('#tlF'))&&(await A.textContent('.tlList')).includes('No teachers yet'));
 const t1=await addTeacher(A,'Ms. R, math','Alex');
 check('link has the HWQT code after # in teacher/',/\/teacher\/#HWQT-[A-Za-z0-9_-]{64}$/.test(t1.url),t1.url);
 check('link dialog shows a QR code',t1.qr);
 const rec=(await tl(A))[0];
 check('family keeps only the lock key and its own pass, no teacher passes and no secret',rec&&Object.keys(rec).sort().join()==='c,ends,id,k,kid,lid,nm,o,pin,t,u'&&!JSON.stringify(rec).includes(t1.url.split('#')[1]),rec);
 check('server keeps hashes only',!JSON.stringify(links).includes(rec.o)&&links[rec.lid].owner===sha(rec.o));
 check('link ends on July 1',/^\d{4}-07-01$/.test(rec.ends),rec.ends);
 await tick(A);
 // the teacher opens the link
 const T=await teacher(t1.url);
 check('teacher page clears the code from the address bar',!(await T.evaluate(()=>location.href)).includes('HWQT'));
 check('teacher sees the name and both goals',(await T.textContent('#m')).includes('Alex')&&(await T.$$('.g')).length===2,await T.textContent('#m'));
 const down=links[rec.lid].down;
 const b64d=x=>Buffer.from(x.replace(/-/g,'+').replace(/_/g,'/'),'base64'),raw=b64d(t1.url.split('#HWQT-')[1]),K=crypto.createHash('sha256').update(Buffer.concat([Buffer.from('hwqt-key:'),raw.subarray(16)])).digest();
 const openBox=x=>{const u=b64d(x),d=crypto.createDecipheriv('aes-256-gcm',K,u.subarray(0,12));d.setAuthTag(u.subarray(u.length-16));return JSON.parse(Buffer.concat([d.update(u.subarray(12,u.length-16)),d.final()]).toString())};
 const dd=down?openBox(down):{};
 check('teacher box holds only name, band, on, mode and goal text (no points)',Object.keys(dd).sort().join()==='band,by,goals,nm,on,v'&&dd.goals.every(g=>Object.keys(g).sort().join()==='id,t'),dd);
 check('box on the server is locked',typeof down==='string'&&!down.includes('Turned'));
 await T.click('.g >> nth=0 >> button[data-m=y]');await T.waitForTimeout(400);
 await T.click('.g >> nth=1 >> button[data-m=n]');await T.waitForTimeout(400);
 check('teacher marks show as pressed',await T.$eval('.g >> nth=0 >> button[data-m=y]',e=>e.getAttribute('aria-pressed'))==='true');
 await T.fill('#noteT','Great focus in class today');await T.selectOption('#noteTo','pk');await T.click('#noteF button.go');await T.waitForTimeout(400);
 await T.fill('#noteT','Missed one worksheet, just so you know');await T.click('#noteF button.go');await T.waitForTimeout(400);
 const c0=await coins(A);await tick(A);
 check('one teacher Yes pays the goal in full (+4)',await coins(A)===c0+4,[c0,await coins(A)]);
 await sub(A,'today');const today1=await A.textContent('.rcCard');
 check('Today shows the mark from the teacher',today1.includes('Ms. R, math: Yes')&&today1.includes('Ms. R, math: Not today'),today1);
 check('teacher mode: parent has no mark buttons',!(await A.$('.rcCard button[data-a=rc]')));
 check('Today shows both teacher notes with who sees them',today1.includes('Great focus')&&today1.includes('Missed one worksheet')&&today1.includes('for you only'),today1);
 await A.click('#tabs button[data-t=progress]');await A.waitForTimeout(200);const kv=await A.textContent('.rcKid');
 check('kid sees the note for them, not the parent-only note',kv.includes('Great focus')&&!kv.includes('Missed one worksheet'),kv);
 check('kid view says teachers mark it',kv.includes('Your teachers mark these'),kv);
 // second teacher with a PIN: share of Yes marks
 await unlock(A);const t2=await addTeacher(A,'Mr. K, science','Alex',true);
 check('PIN is 4 digits and not on the printed card',/^\d{4}$/.test(t2.pin)&&!(await A.$eval('#tlCard',e=>e.textContent)).includes(t2.pin),t2.pin);
 await tick(A);const T2=await teacher(t2.url);
 check('PIN link asks for the PIN',(await T2.textContent('#m')).includes('PIN')&&!!(await T2.$('#pinI')));
 const wrong=t2.pin==='0000'?'1111':'0000';await T2.fill('#pinI',wrong);await T2.click('#pinF button');await T2.waitForTimeout(400);
 check('wrong PIN is refused',(await T2.textContent('#m')).includes('not right'));
 await T2.fill('#pinI',t2.pin);await T2.click('#pinF button');await T2.waitForTimeout(500);
 check('right PIN opens the report card',(await T2.$$('.g')).length===2);
 await T2.click('.g >> nth=0 >> button[data-m=n]');await T2.waitForTimeout(400);
 const c1=await coins(A);await tick(A);
 check('1 of 2 teachers Yes pays half (4 x 1/2 = 2)',await coins(A)===c1-2,[c1,await coins(A)]);
 await A.click('#tabs button[data-t=progress]');await A.waitForTimeout(200);check('kid sees "1 of 2 Yes"',(await A.textContent('.rcKid')).includes('1 of 2 Yes'));
 // teachers see only their own marks
 check("teacher 2 doesn't see teacher 1's marks or notes",!(await T2.textContent('#m')).includes('Great focus')&&await T2.$eval('.g >> nth=1 >> button[data-m=n]',e=>e.getAttribute('aria-pressed'))==='false');
 // teacher clears a mark
 await T.click('.g >> nth=0 >> button[data-m=y]');await T.waitForTimeout(400);const c2=await coins(A);await tick(A);
 check('teacher clearing a Yes: pay follows the marks left (0 of 1)',await coins(A)===c2-2,[c2,await coins(A)]);
 // brute-forcing the PIN locks it for a while
 const T3=await teacher(t2.url.replace('/#','/#'));await T3.evaluate(()=>sessionStorage.clear());
 const l2=Object.values(links).find(l=>l.pin_hash);for(let i=0;i<5;i++)rpc('hwq_link_teacher',{p_lid:l2.lid,p_read:'x',p_pin:'9999'});
 check('wrong read pass looks like a stopped link',rpc('hwq_link_teacher',{p_lid:l2.lid,p_read:'x',p_pin:'9999'}).why==='stopped');
 // a kid device (joined to the family) can read marks but can't make them
 await sub(A,'family');await A.click('button[data-a=syncNew]');await A.waitForTimeout(900);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 const B=await dev();await unlock(B);await B.fill('#joinIn',code);await B.click('#joinF > button');await B.waitForTimeout(1200);
 const bt=await tl(B);
 check('other family device gets the links (lock key and family pass only)',bt.length===2&&bt.every(r=>!('read' in r)&&!('write' in r)));
 const forged=rpc('hwq_link_up',{p_lid:bt[0].lid,p_write:bt[0].o,p_pin:null,p_blob:'x',p_version:0});
 check("a family device can't write the teacher's box",forged&&forged.why==='stopped',forged);
 // export leaves out keys
 await sub(A,'family');const [dl]=await Promise.all([A.waitForEvent('download'),A.click('button[data-a=syncExport]')]);const ex=fs.readFileSync(await dl.path(),'utf8'),atl=await tl(A);
 check('export file has the teachers but leaves out lock keys and passes',JSON.parse(ex).tl.length===2&&!atl.some(r=>ex.includes(r.o)||ex.includes(r.k)));
 // Lost a device: new family passes for each link
 const oldO=(await tl(A)).map(r=>r.o);await sub(A,'family');await A.click('button[data-a=syncLost]');await A.fill('#pinIn','1234');await A.click('#pinOk');await A.waitForTimeout(2500);await tick(A);
 const newO=(await tl(A)).map(r=>({o:r.o,ow:r.ow}));
 check('after Lost a device, each link has a new family pass',newO.every((r,i)=>r.o!==oldO[i]&&!r.ow),newO);
 check('the old pass no longer works',rpc('hwq_link_family',{p_lid:rec.lid,p_owner:oldO[0]}).length===0);
 // renew is offered near the end only
 await sub(A,'kids');check('no Renew button far from July 1 (unless within 60 days)',(await A.$$('button[data-a=tlRenew]')).length===0||(new Date(new Date().getFullYear(),6,1)-new Date())/864e5<60);
 // stop sharing
 await A.click('.tlRow:has-text("Ms. R") button[data-a=tlStop]');await A.click('#askB button[data-v=y]');await A.waitForTimeout(500);
 check('Stop sharing removes the link from the list',(await A.$$('.tlRow')).length===1);
 check('Stop sharing deletes the box on the server',Object.keys(links).length===1);
 await T.click('button[data-a=home]');await T.click('button[data-a=open]');await T.waitForTimeout(500);
 const tm=await T.textContent('#m');check('teacher page says the link no longer works',tm.includes('no longer works'),tm);
 // teacher page: my students list and "Don't save on this device"
 await T.click('button[data-a=home]');check('teacher page keeps a My students list',(await T.$$('.st')).length===1);
 await T.check('#noSave');await T.waitForTimeout(100);check("Don't save moves links out of saved storage",await T.evaluate(()=>!localStorage.getItem('hqT1')&&!!sessionStorage.getItem('hqT1')));
 // back to parent marking: parent or teachers
 await sub(A,'kids');await A.selectOption('#rcBy','either');await A.click('#rcF button.go');await A.waitForTimeout(250);await tick(A);
 await sub(A,'today');const c3=await coins(A);await A.click('.rcCard button[aria-label="Stayed on task: yes"]');await A.waitForTimeout(300);
 check('either mode: parent Yes + teacher Not today pays half (2 x 1/2 = 1)',await coins(A)===c3+1,[c3,await coins(A)]);
 await A.screenshot({path:'/tmp/tl-parent.png'});await T2.screenshot({path:'/tmp/tl-teacher.png'});
 check('no page errors',[A,B,T,T2].every(p=>!p.errs.length),[A,B,T,T2].map(p=>p.errs));
 console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R.join("\n"));console.error(e);process.exit(1)});
