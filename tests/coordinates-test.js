// Geography > Globe: go to coordinates, read coordinates by tapping, and how far off the pin is, in feet.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8867;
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
 const G=(p,f,a)=>p.evaluate(f,a);
 const geo=async p=>{await p.click('#tabs button[data-t=help]');await w(p);await p.click('.hSub [data-h=geography]');await w(p,2500)};
 const A=await dev(BASE);await geo(A);
 const info=p=>p.textContent('#gbInfo');
 /* reading what people type */
 const rd=t=>G(A,t=>{const r=__geo.cooPair(t);return r&&(r.err||[r.lat,r.lon])},t);
 const near=(a,b)=>Array.isArray(a)&&Math.abs(a[0]-b[0])<1e-9&&Math.abs(a[1]-b[1])<1e-9;const DC=[38+53/60+22/3600,-(77+2/60+7/3600)];
 for(const [t,want] of [['38.8895, -77.0353',[38.8895,-77.0353]],['38.8895 -77.0353',[38.8895,-77.0353]],['38.8895° N, 77.0353° W',[38.8895,-77.0353]],['77.0353 W, 38.8895 N',[38.8895,-77.0353]],['38°53\'22"N 77°2\'7"W',DC],['38° 53′ 22″ N, 77° 2′ 7″ W',DC],['38º53’22”N 77º2’7”W',DC],['N 38 53 22 W 77 2 7',DC],['38 53 22 N 77 2 7 W',DC],['38 degrees 53 minutes 22 seconds north, 77 degrees 2 minutes 7 seconds west',DC],['Latitude: 38.5, Longitude: −77.5',[38.5,-77.5]],['38 53.5 N, 77 2.25 W',[38+53.5/60,-(77+2.25/60)]],['0, 0',[0,0]],['-90, 180',[-90,180]]]){const g=await rd(t);check(`reads ${t}`,near(g,want),g)}
 for(const [t,re] of [['95, 20',/only goes up to 90.*swapped/],['20, 190',/only goes up to 180/],['38 75 10 N, 77 2 7 W',/59/],['-38 N, 77 W',/minus sign/],['38 N, 77 S',/swapping/]]){const g=await rd(t);check(`says what is wrong with ${t}`,typeof g==='string'&&re.test(g),g)}
 for(const t of ['france','new york, new york','1914','world war 2, 1945','east, west'])check(`"${t}" is not read as coordinates`,await rd(t)===null,await rd(t));
 check('degrees minutes seconds carry over (59.99999 is not shown as 60)',await G(A,()=>__geo.cooDms(10.9999999,.00005,'NS')==='11° 0′ 0.0″ N'),await G(A,()=>__geo.cooDms(10.9999999,.00005,'NS')));
 /* the box */
 check('the coordinate box starts closed',!await has(A,'#cooForm'));
 await A.click('[data-coo=open]');check('the Coordinates button opens it',await has(A,'#cooForm'));
 const go=async(p,a,ns,b,ew)=>{await p.fill('[data-cook=lat]',a);await p.selectOption('[data-cook=ns]',ns);await p.fill('[data-cook=lon]',b);await p.selectOption('[data-cook=ew]',ew);await p.click('#cooForm button[type=submit]');await w(p,500)};
 await go(A,'','N','','E');check('empty boxes get a message',/Fill in both/.test(await A.textContent('#cooErr')));
 await go(A,'95','N','20','E');check('95 north gets a message and no pin',/up to 90/.test(await A.textContent('#cooErr'))&&await G(A,()=>!__geo.GB.pin));
 await go(A,'-12.5','N','-51.25','E');check('minus signs switch the boxes to South and West',await A.inputValue('[data-cook=ns]')==='S'&&await A.inputValue('[data-cook=ew]')==='W'&&await A.inputValue('[data-cook=lat]')==='12.5'&&/Brazil/.test(await info(A)),await info(A));
 await go(A,'48.8582, 2.2945','S','','W');check('pasting both numbers in one box works',await G(A,()=>__geo.GB.pin.lat===48.8582&&__geo.GB.pin.lon===2.2945)&&/48\.8582° N, 2\.2945° E/.test(await info(A)));
 await A.click('[data-gbera="1200"]');await w(A,1200);check('the pin stays when the year changes, and says who held the spot',/Your pin/.test(await info(A))&&/Map from 1200/.test(await info(A))&&/Today this spot is in/.test(await info(A)),await info(A));
 await A.click('[data-gbera="9999"]');await w(A,900);
 await go(A,'20','N','40','W');check('open ocean says so',/open water/.test(await info(A)),await info(A));
 await go(A,'40 41 21','N','74 2 40','W');check('Statue of Liberty (an island by the shore): says the map is not exact enough there',/less than 3 miles/.test(await info(A)),await info(A));
 await go(A,'39','N','98','W');check('the middle of Kansas gets no coast or border warning',/United States/.test(await info(A))&&!await has(A,'.cooNote'),await info(A));
 check('two whole numbers are only right to dozens of miles, and it says so',/right to about 35 miles/.test(await info(A)),await info(A));
 /* how far off is the pin? type published coordinates, find the drawn tip on the screen, tap it, and compare what comes back, in feet (WGS84) */
 const ft=(a,b)=>{const f=a[0]*Math.PI/180,e2=.00669437999014,N=6378137/Math.sqrt(1-e2*Math.sin(f)**2),M=N*(1-e2)/(1-e2*Math.sin(f)**2);let d=a[1]-b[1];d=((d+540)%360)-180;return Math.hypot((a[0]-b[0])*Math.PI/180*M,d*Math.PI/180*N*Math.cos(f))/.3048};
 const PL=[['Washington Monument (NGS survey mark HV4442)','38 53 22.08258','N','77 02 06.86520','W'],['Eiffel Tower','48 51 29.6','N','2 17 40.2','E'],['Great Pyramid','29 58 45','N','31 08 03','E'],['Mount Everest','27 59 18','N','86 55 31','E'],['Sydney Opera House','33 51 25','S','151 12 55','E'],['near the North Pole','89.99','N','135.123456','E'],['180 degrees line','16.5','S','179.999999','W'],['0, 0','0.000000','N','0.000000','E']];
 const dd=t=>{const [d,m=0,s=0]=t.split(' ').map(Number);return d+m/60+s/3600};let worst=0,worstMath=0;
 for(const flat of [false,true]){if(flat){await A.click('[data-gbx=flat]');await w(A,300)}
  for(const [n,a,ns,b,ew] of PL){const want=[dd(a)*(ns==='S'?-1:1),dd(b)*(ew==='W'?-1:1)];await go(A,a,ns,b,ew);await A.click('.cooPin [data-f=".25"], .cooPin [data-f="0.25"]');await w(A,350);
   /* own math, not the map library's: where should this spot be on the screen? */
   const o=await G(A,()=>{const g=__geo.GB,c=document.querySelector('#gbOver');__geo.gbPaint();const x=c.getContext('2d'),W=c.width,H=c.height,d=x.getImageData(0,0,W,H).data,k=W/c.clientWidth;let tip=null;
     for(let y=H-1;y>=0&&!tip;y--){let s=0,m=0;for(let i=0;i<W;i++){const q=(y*W+i)*4;if(d[q]>205&&d[q+1]<80&&d[q+2]<85&&d[q+3]>250){s+=i;m++}}if(m)tip=[(s/m+.5)/k,(y+1)/k]}
     return {tip,w:c.clientWidth,h:c.clientHeight,rot:g.rot,k:g.k,tx:g.tx,ty:g.ty,flat:g.flat}});
   const r=Math.PI/180,f=want[0]*r,l=want[1]*r;let X,Y;
   if(o.flat){const s=o.w/2/Math.PI*o.k;X=o.w/2+o.tx+s*l;Y=o.h/2+o.ty-s*f}else{const s=Math.min(o.w,o.h)/2*.92*o.k,l0=-o.rot[0]*r,f0=-o.rot[1]*r;X=o.w/2+s*Math.cos(f)*Math.sin(l-l0);Y=o.h/2-s*(Math.cos(f0)*Math.sin(f)-Math.sin(f0)*Math.cos(f)*Math.cos(l-l0))}
   worstMath=Math.max(worstMath,Math.hypot(X-o.w/2,Y-o.h/2)*.25);
   const bx=await A.$eval('#gbOver',e=>{const r=e.getBoundingClientRect();return [r.left,r.top]});if(!o.tip){check(`${n}: pin is drawn`,false,o);continue}
   await A.mouse.click(bx[0]+o.tip[0],bx[1]+o.tip[1]);await w(A,400);
   const got=await G(A,()=>[__geo.GB.pin.lat,__geo.GB.pin.lon,__geo.GB.pin.typed]),e=ft(want,got);worst=Math.max(worst,e);
   console.log(`   ${flat?'flat ':'globe'} ${n}: ${e.toFixed(2)} ft`);check(`${flat?'flat map':'globe'}: pin for ${n} is within 2 feet`,e<2&&!got[2],[e,got,want])}}
 console.log(`   largest pin error ${worst.toFixed(2)} ft (drawn, tapped and read back); by calculation alone ${worstMath.toFixed(4)} ft`);
 check('the calculation alone is within a tenth of a foot',worstMath<.1,worstMath);
 /* tapping without typing */
 await A.click('[data-gbx=reset]');await A.click('[data-coo=x]');await w(A,200);check('Remove pin clears it and zooms back to 20x or less',await G(A,()=>!__geo.GB.pin&&__geo.GB.k<=20)&&/Tap a place/.test(await info(A)));
 await A.click('[data-gbx=flat]');await w(A,300);await G(A,()=>{__geo.GB.k=1;__geo.GB.rot=[-2.35,-46.5];__geo.gbPaint()});
 const c=await A.$eval('#gbOver',e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await A.mouse.click(...c);await w(A,500);
 const tp=await info(A);check('tapping shows the place and its coordinates',/France/.test(tp)&&/You tapped/.test(tp)&&/46\.\d° N, 2\.\d° E/.test(tp),tp);
 check('a far-out tap says it is only right to miles',/right to about \d+ miles\. Zoom in/.test(tp),tp);
 for(let i=0;i<60;i++)await A.click('[data-gbx=in]');check('with a pin, + zooms to where a dot is under a foot',await G(A,()=>20902231/__geo.gbProj().scale()<1));
 /* pinch: real touch-like moves. The pin must stay between the fingers' path without jumping, and each picture must be quick */
 const pinch=(p,o)=>G(p,async o=>{const g=__geo.GB,c=document.querySelector('#gbOver'),r=c.getBoundingClientRect(),W=c.clientWidth,H=c.clientHeight;const ev=(t,id,x,y)=>(t==='pointerdown'?c:document).dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:r.left+x,clientY:r.top+y,bubbles:true,pointerType:'touch'}));
   const at=[W*o.at[0],H*o.at[1]],pinAt=()=>g.pin?__geo.gbProj()([g.pin.lon,g.pin.lat]):null,mark=__geo.gbProj().invert(at),p0=pinAt(),k0=g.k;let drift=0,jump=0,last=k0;
   ev('pointerdown',11,at[0]-o.a,at[1]);ev('pointerdown',12,at[0]+o.a,at[1]);
   for(let i=1;i<=30;i++){const d=o.a+(o.b-o.a)*i/30;ev('pointermove',11,at[0]-d,at[1]);ev('pointermove',12,at[0]+d,at[1]);const q=g.pin?pinAt():__geo.gbProj()(mark),w=g.pin?p0:at;drift=Math.max(drift,Math.hypot(q[0]-w[0],q[1]-w[1]));jump=Math.max(jump,Math.abs(Math.log(g.k/last)));last=g.k;await new Promise(requestAnimationFrame)}
   const end=[g.k,...g.rot,g.tx,g.ty];ev('pointerup',11,at[0]-o.b,at[1]);ev('pointermove',12,at[0]+o.b+5,at[1]+4);const same=JSON.stringify(end)===JSON.stringify([g.k,...g.rot,g.tx,g.ty]);ev('pointerup',12,at[0]+o.b+5,at[1]+4);
   return {drift,jump,ratio:g.k/k0,same,pin:g.pin&&g.pin.typed}},o);
 for(const flat of [false,true]){const nm=flat?'flat map':'globe';if(flat){await A.click('[data-gbx=flat]');await w(A,200)}
  await go(A,'38.8895','N','77.0353','W');await A.evaluate(()=>{const g=__geo.GB,c=document.querySelector('#gbOver');g.k=3;__geo.gbSeePin();if(g.flat){g.tx+=c.clientWidth*.2}else g.rot=[g.rot[0]+12,g.rot[1]-6]});
  let z=await pinch(A,{at:[.4,.6],a:30,b:150});check(`${nm}: pinching keeps the pin where it is on the screen`,z.drift<1&&Math.abs(z.ratio-5)<.05,z);
  check(`${nm}: zoom follows the fingers evenly`,z.jump<.2,z);check(`${nm}: lifting one finger first doesn't jerk the map, and a pinch isn't a tap`,z.same&&z.pin===true,z);
  z=await pinch(A,{at:[.4,.6],a:150,b:30});check(`${nm}: pinching back out keeps it there too`,z.drift<1&&Math.abs(z.ratio-.2)<.01,z);
  await A.click('[data-coo=z][data-f="500"]');z=await pinch(A,{at:[.7,.3],a:30,b:150});check(`${nm}: the same close in`,z.drift<1&&Math.abs(z.ratio-5)<.05,z);
  await A.click('[data-coo=x]');await G(A,()=>{const g=__geo.GB;g.k=3;g.tx=g.ty=0;g.rot=[-10,-25]});z=await pinch(A,{at:[.6,.4],a:40,b:160});check(`${nm}: with no pin, the spot between the fingers stays between them`,z.drift<1.5&&Math.abs(z.ratio-4)<.05,z);
  await w(A,400);check(`${nm}: the full picture comes back when the fingers rest`,await G(A,()=>__geo.GB.busy===false))}
 /* a Mac: mouse, trackpad and Safari's gesture events (made by hand here, since Chrome has none) */
 const M=await b.newContext({viewport:{width:1440,height:900}});await M.route('https://**',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));await M.addInitScript(sd=>{Object.defineProperty(navigator,'standalone',{get:()=>true});if(!localStorage.getItem('hq1'))localStorage.setItem('hq1',JSON.stringify(sd))},BASE);const m=await M.newPage();m.errs=[];m.on('pageerror',e=>m.errs.push(e.message));pages.push(m);await m.goto(`http://localhost:${PORT}/`);await w(m,800);await geo(m);
 await m.evaluate(()=>document.querySelector('.gbBoard').scrollIntoView({block:'center'}));const mb=await m.$eval('#gbOver',e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}}),mx=mb.x+mb.w*.4,my=mb.y+mb.h*.45;
 const S=()=>m.evaluate(()=>{const g=__geo.GB,q=g.pin&&__geo.gbProj()([g.pin.lon,g.pin.lat]);return {k:g.k,v:JSON.stringify([g.k,g.rot,g.tx,g.ty]),pin:g.pin&&[g.pin.lat,g.pin.lon].join(),q,y:Math.round(scrollY),n:__geo.GBG.pts.size}});
 await m.mouse.move(mx,my);const y0=await S();for(let i=0;i<5;i++){await m.mouse.wheel(0,30);await w(m,30)}await w(m,400);const y1=await S();check('Mac: scrolling down over the whole world moves the page, not the map',y1.k===1&&y1.y>y0.y,[y0,y1]);
 await m.evaluate(y=>scrollTo(0,y),y0.y);await w(m,300);
 for(const flat of [false,true]){const nm=`Mac, ${flat?'flat map':'globe'}`;if(flat)await m.click('[data-gbx=flat]');await m.evaluate(y=>scrollTo(0,y),y0.y);await w(m,250);
  await m.mouse.move(mx,my);await m.mouse.wheel(0,-120);await w(m,500);let z=await S();check(`${nm}: one mouse wheel click zooms a little`,z.k>1.1&&z.k<1.4,z);
  const k0=z.k;for(let i=0;i<40;i++){await m.mouse.wheel(0,-6);await w(m,8)}await w(m,500);z=await S();check(`${nm}: a trackpad swipe zooms evenly, not wildly`,z.k/k0>1.3&&z.k/k0<2.2,[k0,z]);
  await m.mouse.click(mx,my);await w(m,400);const p0=await S();check(`${nm}: a click drops a pin`,!!p0.pin,p0);
  await m.keyboard.down('Control');for(let i=0;i<20;i++){await m.mouse.wheel(0,-5);await w(m,10)}await m.keyboard.up('Control');await w(m,300);let p1=await S();check(`${nm}: Chrome's trackpad pinch zooms and holds the pin`,p1.k/p0.k>2&&Math.hypot(p1.q[0]-p0.q[0],p1.q[1]-p0.q[1])<1,[p0,p1]);
  const pd=await m.evaluate(async([x,y])=>{const c=document.querySelector('#gbOver'),ev=(t,s)=>{const e=new Event(t,{bubbles:true,cancelable:true});Object.assign(e,{scale:s,clientX:x,clientY:y});c.dispatchEvent(e);return e.defaultPrevented};const a=ev('gesturestart',1);for(let i=1;i<=20;i++){ev('gesturechange',1+i/20);await new Promise(requestAnimationFrame)}ev('gestureend',2);return a},[mx,my]);const p2=await S();
  check(`${nm}: Safari's trackpad pinch zooms and holds the pin`,pd&&Math.abs(p2.k/p1.k-2)<.01&&Math.hypot(p2.q[0]-p1.q[0],p2.q[1]-p1.q[1])<1,[p1,p2]);
  await m.mouse.move(mx,my);await m.mouse.down();await m.mouse.move(mx+60,my+20,{steps:4});const d1=await S();await m.mouse.move(5,890,{steps:3});await m.mouse.up();const d2=await S();await m.mouse.move(mx,my,{steps:4});const d3=await S();
  check(`${nm}: dragging moves the map and it lets go outside the map`,d1.v!==p2.v&&d2.v===d3.v&&!d3.n&&d3.pin===p0.pin,[d1,d2,d3]);
  await m.mouse.click(mx,my,{button:'right'});await m.mouse.move(mx+80,my+40,{steps:3});const d4=await S();check(`${nm}: a right-click doesn't grab the map or move the pin`,d4.v===d3.v&&d4.pin===d3.pin,[d3,d4]);
  await m.click('[data-coo=x]');await m.click('[data-gbx=reset]');await w(m,300)}
 await A.click('[data-gbx=flat]');await w(A,200);
 await G(A,()=>{const s=document.querySelector('#gbSlider');s.value=String(__geo.gT(1720));s.dispatchEvent(new Event('input',{bubbles:true}))});await w(A,1200);check('the 1715 map is loaded for the next check',await G(A,()=>!!__geo.GB.data[1715]));
 check('simpler moving outlines never cover the globe',await G(A,()=>Object.values(__geo.GB.data).every(fs=>fs.every(f=>[0,1,2,3,4].every(l=>__geo.gbLod(f,l).every(q=>d3.geoArea({type:'Polygon',coordinates:q.c})<2*Math.PI))))));
 await A.click('[data-gbera="9999"]');await w(A,600);
 /* the search box */
 await A.fill('[data-gs=q]','29.979, 31.134');await w(A,300);check('coordinates in the search box offer a Go to button',/Go to 29.979° N, 31.134° E/.test(await A.textContent('.gSearch')),await A.textContent('.gSearch'));
 await A.click('[data-gt=gword]');await w(A);await A.click('[data-coo=q]');await w(A,900);check('it opens the globe at that spot from another section',/Egypt/.test(await info(A))&&await G(A,()=>__geo.GB.pin.lat===29.979),await info(A));
 /* sent nowhere */
 const out=[];A.on('request',r=>{if(!r.url().startsWith('http://localhost')&&!r.url().startsWith('data:'))out.push(r.url())});await go(A,'41.5','N','12.5','E');
 check('a search sends nothing over the internet',!out.length,out);check('typed coordinates are not saved',await G(A,()=>!JSON.stringify(localStorage).includes('41.5')));
 /* phone */
 const F=await b.newContext({...devices['iPhone 13']});await F.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));const p=await F.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));pages.push(p);await p.goto(`http://localhost:${PORT}/`);await w(p,800);
 if(await has(p,'#tabs button[data-t=help]')){await p.evaluate(sd=>localStorage.setItem('hq1',JSON.stringify(sd)),BASE);await p.reload();await w(p,800);await geo(p);await p.click('[data-coo=open]');await p.click('[data-coo=try][data-i="4"]');await w(p,600);
  check('phone: nothing sticks out sideways',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/phone.png'});const v=await p.evaluate(()=>{const r=document.querySelector('.gbBoard').getBoundingClientRect();return [r.top,r.bottom,innerHeight]});check('phone: after Go the map is in view',v[0]>=0&&v[1]<=v[2],v)}
 await A.waitForTimeout(3300);check('usage counts it',await A.evaluate(()=>JSON.stringify(JSON.parse(localStorage.hq1).usage||{}).includes('gbcoo')));
 check('no page errors',pages.every(p=>!p.errs.length),pages.map(p=>p.errs));
 if(process.env.SHOTS){const S=process.env.SHOTS;for(const [n,f] of [['country','9000'],['city','500'],['street','10'],['feet','0.25']]){await go(A,'38 53 22.08258','N','77 02 06.86520','W');await A.click(`[data-coo=z][data-f="${f}"]`);await w(A,400);await A.screenshot({path:`${S}/${n}.png`})}
  await A.click('[data-gbx=flat]');await A.click('[data-coo=z][data-f="9000"]');await w(A,400);await A.screenshot({path:`${S}/flat.png`});await A.click('[data-gbx=reset]');await A.click('[data-gbx=flat]');await A.click('[data-gbx=reset]');await w(A,400);await A.screenshot({path:`${S}/world.png`})}
 console.log(R_.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log(R_.join('\n'));console.log('CRASH',e);process.exit(1)});
