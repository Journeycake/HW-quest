/* Real touch gestures on the Geography map (Chromium touch emulation over CDP): pinch, one-finger page scroll, drag when zoomed. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(8833);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:820,height:1180},hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8833/');await p.waitForTimeout(800);
await p.tap('#tabs button[data-t=help]');await p.waitForTimeout(200);await p.tap('.hSub [data-h=geography]');await p.waitForTimeout(900);await p.tap('[data-gt=gmap]');await p.waitForTimeout(900);await p.tap('[data-glv=g35]');await p.waitForTimeout(200);await p.tap('[data-gq=start]');await p.waitForTimeout(400);
const cdp=await ctx.newCDPSession(p);const r=await p.$eval('.gMap',e=>{const b=e.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}});
const vb=()=>p.evaluate(()=>document.querySelector('.gMap').getAttribute('viewBox'));const v0=await vb();
const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({x:q[0],y:q[1],id:i}))});
await T('touchStart',[[r.x-30,r.y],[r.x+30,r.y]]);for(let i=1;i<=8;i++){await T('touchMove',[[r.x-30-i*15,r.y],[r.x+30+i*15,r.y]]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(200);
const v1=await vb();const ok=[];const chk=(n,c,x)=>{ok.push(c);console.log((c?'PASS ':'FAIL ')+n+(c?'':' -> '+JSON.stringify(x)))};chk('two-finger touch pinch zooms the map',+v1.split(' ')[2]<+v0.split(' ')[2]/2,[v0,v1]);
const sy0=await p.evaluate(()=>scrollY);await p.tap('[data-gz=reset]');await p.waitForTimeout(100);
await T('touchStart',[[r.x,r.y]]);for(let i=1;i<=8;i++){await T('touchMove',[[r.x,r.y-i*20]]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(200);
const sy1=await p.evaluate(()=>scrollY);chk('one finger on the whole map scrolls the page, not an answer',sy1>sy0+40&&await p.evaluate(()=>__geo.GG.rd.tries===0),[sy0,sy1]);
await p.tap('[data-gz=in]');await p.waitForTimeout(100);const v2=await vb();
await T('touchStart',[[r.x,r.y]]);for(let i=1;i<=8;i++){await T('touchMove',[[r.x-i*15,r.y-i*10]]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(200);
const v3=await vb();chk('one finger drags the zoomed map',+v3.split(' ')[0]>+v2.split(' ')[0]+20,[v2,v3]);chk('a drag is not an answer',await p.evaluate(()=>__geo.GG.rd.tries===0));chk('no page errors',!errs.length,errs);const f=ok.filter(x=>!x).length;console.log((ok.length-f)+' passed, '+f+' failed');await b.close();srv.close();process.exit(f?1:0)})().catch(e=>{console.log('CRASH',e);process.exit(1)});
