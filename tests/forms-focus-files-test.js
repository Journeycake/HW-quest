// Settings that only save what was changed, many study cards at once, answers written other ways, the keyboard and small screens, and what is kept offline.
process.env.TZ='America/Chicago';
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0);
const vault=new Map(),sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault.get(a.p_fid),mine=v&&v.h===sha(a.p_token);
 if(fn==='hwq_get')return mine?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault.set(a.p_fid,{h:sha(a.p_token),blob:a.p_blob,version:1});return 1}
  if(!mine)throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}
 if(fn==='hwq_delete')return !!mine&&vault.delete(a.p_fid)}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const dk=(n=0)=>{const d=new Date(Date.now()+n*864e5);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const base=(x={})=>({settings:{name:'Alex',pin:'1234',updatedAt:1,...x.settings},rewards:x.rewards||[],days:x.days||{},gone:[],usage:{},kids:x.kids||[],decks:[],ef:[]});
const Q=(id,x={})=>({id,c:1,subject:'Math',task:'w',chunks:1,kid:'k0',done:1,sprints:[],...x}),day=(k,quests,events=[],x={})=>({[k]:{key:k,quests,events,...x}});
const E=(id,pts,x={})=>({id,at:Date.now()-36e5,kind:'k',label:'l',pts,kid:'k0',...x}),young=()=>base({settings:{updatedAt:0}});
const KIDS=[{id:'k0',name:'Ann',c:0,updatedAt:1},{id:'k1',name:'Ben',c:1,updatedAt:1}];
const SB='https://tjzxrhsruhgssqzztpfk.supabase.co/**';
(async()=>{const b=await chromium.launch(),errs=[];
 async function dev(seed,o={}){const c=await b.newContext({...devices['iPad Pro 11'],timezoneId:'America/Chicago'});
  await c.route(SB,async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:'{}'})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(s=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(!localStorage.getItem('seeded')){localStorage.setItem('hq1',JSON.stringify(s));localStorage.setItem('hq1tour','1');localStorage.setItem('seeded','1')}},seed);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));if(o.time)await p.clock.install({time:o.time});await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(700);
  p.S=()=>p.evaluate(()=>JSON.parse(localStorage.hq1));p.tab=t=>p.click(`#tabs button[data-t=${t}]`);
  p.unlock=async()=>{await p.tab('parent');if(await p.$('button[data-a=unlock]')){await p.click('button[data-a=unlock]');await pin(p)}};
  p.sub=async k=>{await p.unlock();await p.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(120)};return p}
 const pin=async p=>{await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(250)};
 const code=p=>p.evaluate(()=>JSON.parse(localStorage.hq1sync||'null')?.code);
 const enter=async(p,c)=>{await p.sub('family');await p.fill('#joinIn',c);await p.click('#joinF button:not([type=button])');await p.waitForTimeout(900)};
 const join=async(A,B)=>{await A.sub('family');await A.click('[data-a=syncNew]');await A.waitForTimeout(700);await enter(B,await code(A))};
 const off=(v,...ps)=>Promise.all(ps.map(p=>p.context().setOffline(v)));
 const sync=async(...ps)=>{for(let i=0;i<2;i++)for(const p of ps){await p.sub('family');await p.click('[data-a=syncNow]');await p.waitForTimeout(600)}};
 const txt=p=>p.textContent('#main'),toast=p=>p.textContent('#toast');
 const points=async p=>`${await p.textContent('#coins')} ${await p.textContent('#coinsL')}`,note=p=>p.$eval('#coinsN',e=>e.hidden?'':e.textContent);
 const quests=(n=2)=>day(dk(),[Q('q1',{chunks:3,done:0}),Q('q2',{done:1})].slice(0,n));
 const parts={
 async settings(){const A=await dev(base({settings:{goal:20,sprint:15}})),B=await dev(young());await join(A,B);
  await B.sub('settings');await B.fill('#sSpr','25');
  await A.sub('settings');await A.fill('#sGoal','40');await A.fill('#v_sprint','9');await A.click('.saveBar button');await A.waitForTimeout(300);
  await A.sub('family');await A.click('[data-a=syncNow]');await A.waitForTimeout(700);await B.evaluate(()=>dispatchEvent(new Event('online')));await B.waitForTimeout(900);
  check('a started form does not redraw under the parent',await B.inputValue('#sSpr')==='25');
  await B.click('.saveBar button');await B.waitForTimeout(300);await sync(B,A);
  for(const [n,p] of [['A',A],['B',B]]){const s=(await p.S()).settings;check(n+': the other device\'s changes and this one are both kept',s.goal===40&&s.vals.sprint===9&&s.sprint===25,[s.goal,s.vals,s.sprint])}
  await A.sub('settings');for(const f of ['sSpr','sGoal','v_quest','sCap','cp0'])await A.fill('#'+f,'');await A.click('.saveBar button');await A.waitForTimeout(300);const s=(await A.S()).settings;
  check('a blank box keeps the value it had',s.sprint===25&&s.goal===40&&s.costCap===5&&s.vals.quest>0,s);
  await A.sub('settings');await A.fill('#c0','Left bag at school');await A.selectOption('#aSnd','soft');await A.click('.saveBar button');await A.waitForTimeout(300);const t=(await A.S()).settings;
  check('text and choices still save',t.costs[0].label==='Left bag at school'&&t.costs[0].pts===2&&t.alarm.sound==='soft'&&t.alarm.repeat!==undefined,[t.costs,t.alarm])},
 async cards(){const p=await dev(base({decks:[]}));await p.evaluate(()=>{const s=JSON.parse(localStorage.hq1);s.decks=[{id:'d1',kid:'k0',name:'Easy',c:1,u:1,cards:[]}];localStorage.hq1=JSON.stringify(s)});await p.reload();await p.waitForTimeout(500);
  await p.tab('help');await p.click('[data-h=study]');await p.click('[data-s=edit]');await p.click('[data-s=bulk]');
  const L=[['Capital of Texas: Austin','Capital of Texas','Austin'],['What time is 3:00? = three','What time is 3:00?','three'],['5 - 3 = 2','5 - 3','2'],['1861 - 1865: Civil War','1861 - 1865','Civil War'],['force = mass times speed-up, F = ma','force','mass times speed-up, F = ma'],['7x8 - 56','7x8','56'],['word=meaning; more','word','meaning; more'],['Genesis 1:1\tIn the beginning','Genesis 1:1','In the beginning']];
  await p.fill('#sBulk',L.map(x=>x[0]).join('\n')+'\nno answer here');const v=await p.textContent('.bulkPv');
  check('shows how the first lines will be read',/Capital of Texas → Austin/.test(v)&&/5 - 3 → 2/.test(v),v);check('says which line is left out',/Left out.*no answer here/.test(v),v);
  await p.click('#sBulkF button');await p.waitForTimeout(200);const c=(await p.S()).decks[0].cards;L.forEach(([l,f,b],i)=>check('card: '+l.replace('\t',' (tab) '),c[i]?.f===f&&c[i]?.b===b,c[i]));check('only lines with an answer become cards',c.length===L.length,c.length)},
 async answers(){global.window=global;for(const f of ['engine','library','library2'])require(root+'/math/'+f+'.js');const M=global.HWQMath,n=v=>({k:'num',v});
  for(const [a,t,ok] of [[n(90),'90°',1],[n(8),'8 cm²',1],[n(8),'8cm²',1],[n(.125),'1⁄8',1],[n(-11),'-$11',1],[n(11),'$11',1],[n(9),'90°',0],[{k:'sci',v:760000},'7.6 × 10⁵',1],[{k:'expr',v:'16*x^8'},'16x⁸',1],[{k:'expr',v:'16*x^8'},'16x⁷',0],[{k:'set',v:[1,2,3]},'{1, 2, 3}',1],[{k:'set',v:[1,2,3]},'{1, 2}',0],
   [{k:'rem',q:15,r:2},'15 R. 2',1],[{k:'rem',q:15,r:2},'15, remainder 2',1],[{k:'rem',q:15,r:2},'15 R. 3',0],[{k:'ineq',v:{lo:-2,loInc:false,hi:4,hiInc:true}},'x > -2 and x <= 4',1],[{k:'ineq',v:{lo:-2,loInc:false,hi:4,hiInc:true}},'x <= 4 and x > -2',1],[{k:'ineq',v:{lo:-2,loInc:false,hi:4,hiInc:true}},'x > -2 or x <= 4',0],[{k:'ineq',v:{lo:-2,loInc:false,hi:4,hiInc:true}},'x > -2 and y <= 4',0],[{k:'ineq',v:{lo:-2,loInc:false,hi:4,hiInc:true}},'x >= -2 and x <= 4',0]]){let r;try{r=M.check(a,t)}catch(e){r={err:e.message}}check(`${t} is ${ok?'right':'wrong'}`,!!r.ok===!!ok,r)}},
 async words(){const p=await dev(base());await p.tab('help');await p.click('[data-h=english]');await p.click('[data-e=dict]');await p.waitForTimeout(500);
  for(const [w,r] of [["don't",/do not/],['don’t',/do not/],['café',/cafe/i],['naïve',/naive/i]]){await p.fill('#dIn',w);await p.click('#dF button');await p.waitForTimeout(500);const t=await p.textContent('#dRes');check('finds '+w,r.test(t)&&!/^No word/.test(t.trim()),t.slice(0,120))}},
 async kids(){const p=await dev(base({kids:KIDS.map(k=>({...k,hh:'ask'})),settings:{kids:KIDS.map(k=>({...k,hh:'ask'}))}}));await p.tab('help');await p.click('[data-h=history]');await p.waitForTimeout(900);
  const id=await p.evaluate(()=>Object.entries(__hist.hiAll()).find(([,l])=>l.hh)[0]),tile=()=>p.textContent(`[data-hi=open][data-id="${id}"]`);check('a lesson to open with a parent shows no question in the list',/Ask a parent first/.test(await tile()),await tile());
  await p.click(`[data-hi=open][data-id="${id}"]`);await p.click('[data-hi=ask]');await pin(p);check('the PIN opens it',!await p.$('[data-hi=ask]'));
  await p.click('#kidBar [data-kid=k1]');await p.waitForTimeout(200);if(!await p.$('[data-hi=ask]')&&await p.$(`[data-hi=open][data-id="${id}"]`))await p.click(`[data-hi=open][data-id="${id}"]`);check('it is closed again for the next kid',!!await p.$('[data-hi=ask]'))},
 async keyboard(){const p=await dev(base({days:quests()}));const at=()=>p.evaluate(()=>{const e=document.activeElement;return e===document.body?'page':(e.closest('#ov')?'timer ':'')+(e.dataset.s||e.dataset.a||e.id||e.textContent.trim().slice(0,20))});
  await p.focus('.subPick button[data-s=Math]');await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');await p.keyboard.press('Enter');await p.waitForTimeout(150);check('the place is kept after a redraw',await at()==='Math',await at());
  await p.focus('[data-a=sprint]');await p.keyboard.press('Enter');await p.waitForTimeout(400);const seen=[];for(let i=0;i<12;i++){await p.keyboard.press('Tab');seen.push(await at())}check('Tab stays in the timer',seen.every(x=>x==='page'||/^timer/.test(x)),seen);
  check('nothing behind the timer can be reached',await p.evaluate(()=>['main','#tabs'].every(s=>!!document.querySelector(s).closest('[inert]'))));
  await p.evaluate(()=>[...document.querySelectorAll('#ov button')].find(b=>/^Stop/.test(b.textContent.trim())).click());await p.waitForTimeout(300);if(await p.$('#ov.on'))await p.evaluate(()=>closeOv());check('the page can be used again after the timer',await p.evaluate(()=>!document.querySelector('[inert]')));check('and the place is kept',await at()==='sprint',await at())},
 async screens(){const long='https://classroom.example.org/'+'a1B2c3'.repeat(12);const p=await dev(base({days:day(dk(),[Q('q1',{chunks:3,done:0,task:long})]),rewards:[{id:'r',name:'R'.repeat(60),cost:5,tier:'Small',updatedAt:1}]}));
  const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);for(const t of ['quests','shop','progress']){await p.tab(t);check('long words wrap: '+t,await wide()<=1,await wide())}await p.sub('kids');check('long words wrap: parent',await wide()<=1,await wide());
  await p.tab('quests');await p.click('[data-a=sprint]');await p.waitForTimeout(400);for(const [w,h] of [[844,390],[667,375],[834,1194],[320,568]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(100);const o=await p.evaluate(()=>[...document.querySelectorAll('#ov button')].map(b=>{b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1}));check(`every timer button can be reached at ${w} x ${h}`,o.length>1&&o.every(Boolean),o)}},
 async game(){const L=require(root+'/fling/limits.js'),now=Date.now(),day=L.dayKey(now),k=x=>L.kept({k0:x},'k0',now);
  check('normal play data is read as it is',k({best:638,played:3e5,day}).best===638&&k({best:638,played:3e5,day}).played===3e5);
  for(const x of [{best:'5',played:'x',day},{best:-5,played:-9e9,day},{best:{},played:[],day},{best:1e308,played:NaN,day},null,7]){const r=k(x);check('odd play data counts as 0: '+JSON.stringify(x),r.best===0&&r.played===0,r)}check('a day has at most 24 hours',k({best:1,played:1e308,day}).played===864e5);check('odd kid ids',L.kept({},'constructor',now).best===0)},
 async files(){const p=await dev(base());await p.sub('family');await p.click('[data-a=syncNew]');await p.waitForTimeout(600);check('says what the downloaded file holds',/Anyone who opens it can read it/.test(await txt(p)));
  await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(2500);await p.reload();await p.waitForTimeout(500);const list=()=>p.evaluate(async()=>{const o=[];for(const k of await caches.keys())if(/hq-v/.test(k))for(const q of await(await caches.open(k)).keys())o.push(q.url.replace(location.origin,''));return o});
  const a=await list();await p.evaluate(async()=>{for(let i=0;i<8;i++)await fetch('?x='+i).then(r=>r.text());for(const v of [6,7])await fetch('fling/run.js?v='+v).then(r=>r.text())});await p.waitForTimeout(400);const c=await list();
  check('extra words after ? are not saved',!c.some(u=>/\?x=/.test(u)),c);check('one version of a file is kept',c.filter(u=>/fling\/run\.js/.test(u)).join()==='/fling/run.js?v=7',c.filter(u=>/run/.test(u)));check('nothing else was added',c.length===a.length+1,[a.length,c.length]);
  await p.context().setOffline(true);await p.goto(`http://localhost:${srv.address().port}/?from=mail`);await p.waitForTimeout(600);check('such a link opens offline',await p.isVisible('#tabs'));await p.context().setOffline(false)}};
 const names=process.argv.slice(2);for(const k of names.length?names:Object.keys(parts)){try{await parts[k]()}catch(e){check(k+' ran',false,e.message.slice(0,300))}}
 check('no page errors',!errs.length,errs);console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})();
