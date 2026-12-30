// Browser tests for the scratch pad beside "Try one" in Math help.
// Run: node tests/math-pad-test.js   (screenshots go to /tmp/hwq-mpad-*.png)
require('./midday');
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const PORT=8798;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'}[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(r)}).listen(PORT);
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+String(JSON.stringify(info)).slice(0,300)));ok?pass++:fail++}
const inked=p=>p.evaluate(()=>{const cv=document.querySelector('canvas.mPadC');if(!cv)return -1;const x=cv.getContext('2d'),d=x.getImageData(0,0,cv.width,cv.height).data,ink=getComputedStyle(cv).color.match(/\d+/g).map(Number);let n=0;
  for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-ink[0])<40&&Math.abs(d[i+1]-ink[1])<40&&Math.abs(d[i+2]-ink[2])<40&&d[i+3]>200)n++;return n});
async function stroke(p,type,pts,id=1){await p.evaluate(({type,pts,id})=>{const cv=document.querySelector('canvas.mPadC'),r=cv.getBoundingClientRect();
  const ev=(k,[x,y])=>cv.dispatchEvent(new PointerEvent(k,{pointerId:id,pointerType:type,isPrimary:true,bubbles:true,cancelable:true,clientX:r.left+x,clientY:r.top+y,buttons:k==='pointerup'?0:1}));
  ev('pointerdown',pts[0]);for(const q of pts.slice(1))ev('pointermove',q);ev('pointerup',pts[pts.length-1])},{type,pts,id})}
const line=(x0,y0,x1,y1,n=20)=>Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);
const openGuide=(p,id)=>p.evaluate(id=>{const x=document.createElement('button');x.dataset.m='open';x.dataset.id=id;document.body.append(x);x.click();x.parentNode.removeChild(x)},id);
(async()=>{const b=await chromium.launch();
 for(const [dn,d,dark] of [['iPad',devices['iPad Pro 11'],false],['iPhone dark',devices['iPhone 13'],true]]){
  const c=await b.newContext({...d,colorScheme:dark?'dark':'light',serviceWorkers:'block'});
  await c.route('https://*.supabase.co/**',r=>r.abort());await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true})});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(800);
  await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.waitForTimeout(200);
  await openGuide(p,'long-div');await p.waitForTimeout(200);
  check(`${dn}: pad is closed at first, with an open button`,!(await p.$('canvas.mPadC'))&&!!(await p.$('.mTry ~ .mPad [data-m=pad]')));
  await p.click('[data-m=pad]');await p.waitForTimeout(150);
  check(`${dn}: pad opens with pen, eraser, undo, clear and grid`,!!(await p.$('canvas.mPadC'))&&(await p.$$('.mPadBar button')).length===5);
  const box=await p.$eval('canvas.mPadC',e=>{const r=e.getBoundingClientRect();return{w:r.width,h:r.height,sw:document.documentElement.scrollWidth>document.documentElement.clientWidth+1}});
  check(`${dn}: pad fits the screen width`,box.w>250&&box.h>=200&&!box.sw,box);
  check(`${dn}: pad starts blank`,await inked(p)===0);
  await stroke(p,'pen',line(30,30,200,120));const a=await inked(p);
  check(`${dn}: Apple Pencil stroke draws`,a>50,a);
  await stroke(p,'touch',line(30,150,220,150),2);
  check(`${dn}: resting hand (touch) is ignored once a pencil is used`,await inked(p)===a,{before:a,after:await inked(p)});
  await p.click('[data-m=padTool][data-v=erase]');await stroke(p,'pen',line(30,30,200,120));
  check(`${dn}: eraser removes ink`,await inked(p)<a/4,await inked(p));
  await p.click('[data-m=padUndo]');await p.waitForTimeout(50);
  check(`${dn}: undo brings the erased ink back`,await inked(p)===a,await inked(p));
  await p.click('[data-m=padTool][data-v=pen]');await p.click('[data-m=padGrid]');await p.waitForTimeout(50);
  {const g=await inked(p);check(`${dn}: grid can be turned off and ink stays`,Math.abs(g-a)<=a*0.1,{a,g})}
  await p.click('[data-m=padGrid]');
  const hint=await p.$('.mTry [data-m=hint]');if(hint){await hint.click();await p.waitForTimeout(80)}
  check(`${dn}: showing a step keeps the work`,await inked(p)===a);
  await p.screenshot({path:`/tmp/hwq-mpad-${dn.replace(/ /g,'')}.png`});
  await p.click('.mTry [data-m=new]');await p.waitForTimeout(120);
  check(`${dn}: a new problem starts a clean pad`,await inked(p)===0,await inked(p));
  await stroke(p,'pen',line(40,40,160,60));await p.click('[data-m=padClear]');await p.waitForTimeout(50);
  check(`${dn}: Clear empties the pad`,await inked(p)===0);
  const saved=await p.evaluate(()=>!/"p":\[\[/.test(JSON.stringify(localStorage)));
  check(`${dn}: drawings are not saved in storage`,saved);
  await p.reload();await p.waitForTimeout(800);await p.click('#tabs button[data-t=help]');await p.click('.hSub button[data-h=math]');await p.waitForTimeout(150);
  await openGuide(p,'long-div');await p.waitForTimeout(300);
  check(`${dn}: pad stays open after reopening the app, and blank`,!!(await p.$('canvas.mPadC'))&&await inked(p)===0);
  await p.click('[data-m=pad]');await p.waitForTimeout(80);
  check(`${dn}: pad can be hidden`,!(await p.$('canvas.mPadC')));
  check(`${dn}: no page errors`,!errs.length,errs);
  await c.close()}
 await b.close();srv.close();console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
