// Family code box and parent PIN box on "Join family" is hidden as dots, with a Show/Hide button.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');const PORT=8793;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const vault={};const sha=t=>crypto.createHash('sha256').update(t,'utf8').digest('hex');
function rpc(fn,a){const v=vault[a.p_fid];
 if(fn==='hwq_get')return v&&v.h===sha(a.p_token)?[{blob:v.blob,version:v.version}]:[];
 if(fn==='hwq_put'){if(!v){if(a.p_version!==0)return -1;vault[a.p_fid]={h:sha(a.p_token),blob:a.p_blob,version:1};return 1}
  if(v.h!==sha(a.p_token))throw 'access denied';if(v.version!==a.p_version)return -1;v.blob=a.p_blob;v.version++;return v.version}}
let pass=0,fail=0;const R=[];function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
(async()=>{const b=await chromium.launch();
 async function dev(opt={}){const c=await b.newContext({...devices['iPad Pro 11']});
  await c.route('https://tjzxrhsruhgssqzztpfk.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop();try{await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(rpc(fn,JSON.parse(r.request().postData())))})}catch(e){await r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:String(e)})})}});
  await c.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
  await c.addInitScript(o=>{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true});if(o.noCss){const s=CSS.supports.bind(CSS);CSS.supports=(a,v)=>/text-security/.test(a)?false:s(a,v)}},{noCss:!!opt.noCss});
  const p=require('./parent-subtabs.js')(await c.newPage());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(600);
  await p.click('#tabs button[data-t=parent]');await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(300);return p}
 const sec=p=>p.$eval('#joinIn',e=>getComputedStyle(e).webkitTextSecurity||getComputedStyle(e).getPropertyValue('-webkit-text-security'));
 // device A starts sync
 const A=await dev();await A.click('button[data-a=syncNew]');await A.waitForTimeout(800);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 check('A has a family code',/^HWQ-/.test(code),code);
 // device B joins
 const B=await dev();
 check('join box is a one-line text box (no password manager prompt)',await B.$eval('#joinIn',e=>e.tagName==='INPUT'&&e.type==='text'));
 check('join box starts hidden as dots',await sec(B)==='disc',await sec(B));
 check('button says Show',(await B.textContent('button[data-a=eye][data-for=joinIn]')).trim()==='Show');
 await B.fill('#joinIn',code);
 await B.screenshot({path:'/tmp/join-hidden.png'});
 await B.click('button[data-a=eye][data-for=joinIn]');
 check('Show reveals the code',await sec(B)==='none'&&(await B.textContent('button[data-a=eye][data-for=joinIn]')).trim()==='Hide',await sec(B));
 check('Show does not submit the form',!(await B.evaluate(()=>localStorage.hq1sync)));
 check('typed code kept after Show',await B.inputValue('#joinIn')===code);
 await B.screenshot({path:'/tmp/join-shown.png'});
 await B.click('button[data-a=eye][data-for=joinIn]');check('Hide masks it again',await sec(B)==='disc');
 await B.click('#tabs button[data-t=quests]');await B.click('#tabs button[data-t=parent]');await B.waitForTimeout(200);
 check('draft code and hidden state survive a tab switch',await B.inputValue('#joinIn')===code&&await sec(B)==='disc');
 await B.click('button[data-a=eye][data-for=joinIn]');await B.click('#joinF > button');await B.waitForTimeout(1200);
 check('Join family still works',await B.evaluate(c=>JSON.parse(localStorage.hq1sync||'{}').code===c,code));
 // fallback where the CSS isn't supported: password field
 const C=await dev({noCss:true});
 check('fallback uses a password field',await C.$eval('#joinIn',e=>e.type)==='password');
 await C.click('button[data-a=eye][data-for=joinIn]');check('fallback Show switches to text',await C.$eval('#joinIn',e=>e.type)==='text');
 check('no page errors',[A,B,C].every(p=>!p.errs.length),[A,B,C].map(p=>p.errs));

 // parent PIN in Settings
 const P=await dev();const ps=()=>P.$eval('#sPin',e=>getComputedStyle(e).getPropertyValue('-webkit-text-security'));
 check('PIN in settings starts hidden as dots',await P.$eval('#sPin',e=>e.type)==='text'&&await ps()==='disc',await ps());
 check('PIN box still opens the number keypad',await P.$eval('#sPin',e=>e.inputMode)==='numeric');
 await P.$eval('#sPin',e=>e.scrollIntoView());await P.screenshot({path:'/tmp/pin-hidden.png'});
 await P.click('button[data-a=eye][data-for=sPin]');
 check('Show reveals the PIN',await ps()==='none'&&(await P.textContent('button[data-a=eye][data-for=sPin]')).trim()==='Hide'&&await P.inputValue('#sPin')==='1234');
 await P.screenshot({path:'/tmp/pin-shown.png'});
 await P.click('#tabs button[data-t=quests]');await P.click('#tabs button[data-t=parent]');await P.waitForTimeout(200);
 check('PIN hides again after leaving the Parent tab',await ps()==='disc');
 await P.click('button[data-a=eye][data-for=sPin]');await P.fill('#sPin','5678');await P.click('#setF button.go');await P.waitForTimeout(300);
 check('a new PIN shows a one-time recovery code',await P.$eval('#recDlg',d=>d.open)&&!!(await P.$('.recCode')));await P.click('#recDlg button[data-rc=close]');
 check('saving settings hides the PIN again and keeps the new PIN',await ps()==='disc'&&await P.evaluate(()=>JSON.parse(localStorage.hq1).settings.pin)==='5678',await P.evaluate(()=>JSON.parse(localStorage.hq1).settings));
 await P.click('button[data-a=eye][data-for=sPin]');await P.click('button[data-a=lock]');await P.click('button[data-a=unlock]');await P.fill('#pinIn','5678');await P.click('#pinOk');await P.waitForTimeout(300);
 check('new PIN unlocks, and PIN is hidden after locking and unlocking',await ps()==='disc');
 check('unlock dialog PIN box is a password box',await P.$eval('#pinIn',e=>e.type)==='password');
 const C2=await dev({noCss:true});check('fallback PIN box is a password field',await C2.$eval('#sPin',e=>e.type)==='password');
 check('no page errors (PIN)',!P.errs.length&&!C2.errs.length,[P.errs,C2.errs]);
 console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})();
