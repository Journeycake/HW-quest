// Homework help > History > World timeline: regions side by side, spans, packing, year strip, opening cards and lessons.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8852;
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
 await A.click('[data-hi=view][data-v=tl]');await w(A,300);
 check('timeline opens from History',await has(A,'#tlWrap'));
 const labs=await A.$$eval('.tlRow .tlLab',x=>x.map(e=>e.textContent));
 check('rows for lessons and seven world regions',labs.length===8&&labs[0]==='Lessons'&&labs.includes('Africa')&&labs.includes('Americas'),labs);
 const bars=async()=>A.$$eval('.tlBar',x=>x.map(e=>e.dataset.id));
 let ids=await bars();
 check('default span 1000–1500 shows Mali, the Mongols and the Aztecs',['mali','mongol','aztec'].every(i=>ids.includes(i)),ids.length);
 check('every bar in span overlaps it',await G(A,()=>[...document.querySelectorAll('.tlBar')].every(e=>{const c=window.GEOCARDS.C[e.dataset.id]||__hist.hiAll()[e.dataset.id];return c&&c.y[1]>=1000&&c.y[0]<=1500})));
 check('no two bars overlap in a row lane',await G(A,()=>{const rs=[...document.querySelectorAll('.tlRow')];return rs.every(r=>{const bs=[...r.querySelectorAll('.tlBar')].map(b=>{const s=b.querySelector('span').getBoundingClientRect(),o=b.getBoundingClientRect();return {t:o.top,l:o.left,r:Math.max(o.right,s.right)}});return bs.every((a,i)=>bs.every((b,j)=>i===j||Math.abs(a.t-b.t)>2||a.r<=b.l+1||b.r<=a.l+1))})}));
 check('regions are right for sample places',await G(A,()=>{const R=i=>document.querySelector(`.tlBar[data-id="${i}"]`)?.closest('.tlRow').querySelector('.tlLab').textContent;return R('mali')==='Africa'&&R('mongol')==='East Asia'&&R('aztec')==='Americas'&&R('hre')==='Europe'&&R('khmer')==='Southeast Asia & Pacific'&&R('delhi')==='South Asia'&&R('seljuk')==='Middle East & Central Asia'}));
 await A.click('[data-hi=tlr][data-i="0"]');await w(A,300);ids=await bars();
 check('span buttons change what shows',ids.includes('egypt')&&!ids.includes('aztec'),ids.length);
 check('BC years labeled',await A.$$eval('.tlTick',x=>x.some(e=>/BC/.test(e.textContent))));
 await A.click('[data-hi=tlr][data-i="3"]');await w(A,300);
 const pt=await G(A,()=>{const w=document.querySelector('#tlWrap'),ax=document.querySelector('.tlAxis');w.scrollLeft=(1250-1000)*(+ax.dataset.px)-150;const r=ax.getBoundingClientRect();return {x:r.left+(1250-1000)*(+ax.dataset.px),y:r.top+12}});
 await A.mouse.click(pt.x,pt.y);await w(A,300);
 const yr=await G(A,()=>__hist.HI.yr);
 check('tapping the year strip picks a year',yr>=1000&&yr<=1500,yr);
 check('"Around" panel lists places alive that year',await G(A,y=>{const n=[...document.querySelectorAll('.tlNow [data-id]')].map(e=>e.dataset.id);const C=window.GEOCARDS.C;return n.length>3&&n.every(i=>{const c=C[i]||__hist.hiAll()[i];return c.y[0]<=y&&c.y[1]>=y})},yr));
 check('year line drawn',await has(A,'.tlLine'));
 await A.$eval('.tlBar[data-id=mali]',e=>e.click());await w(A,500);
 check('bar opens its place card',await G(A,()=>document.querySelector('#gcDlg')?.open===true));
 await G(A,()=>document.querySelector('#gcDlg').close());await w(A);
 await A.$eval('.tlBar[data-hi=tlles]',e=>e.click());await w(A,500);
 check('lesson bar opens the lesson',await has(A,'.hiLesson'));
 await A.click('[data-hi=list]');await w(A,300);
 check('back from a lesson returns to the timeline',await has(A,'#tlWrap'));
 await A.click('[data-hi=view][data-v=list]');await w(A,300);
 check('Lessons button returns to the list',await has(A,'.hiTile')&&!(await has(A,'#tlWrap')));
 const span=await G(A,()=>{__hist.HI.view='tl';__hist.HI.tr=5;sPaint();return [...document.querySelectorAll('.tlTick')].map(e=>e.textContent)});
 check('1800–today span reaches this year',span.length>3&&!span.some(t=>/BC/.test(t)),span);
 check('no page errors',A.errs.length===0,A.errs);
 console.log(R_.join('\n'));console.log(pass+' passed, '+fail+' failed');await b.close();srv.close();process.exit(fail?1:0)})();
