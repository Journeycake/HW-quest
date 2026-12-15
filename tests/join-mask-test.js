// Family code box on "Join family" is hidden as dots, with a Show/Hide button.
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
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(600);
  await p.click('#tabs button[data-t=parent]');await p.click('button[data-a=unlock]');await p.fill('#pinIn','1234');await p.click('#pinOk');await p.waitForTimeout(300);return p}
 const sec=p=>p.$eval('#joinIn',e=>getComputedStyle(e).webkitTextSecurity||getComputedStyle(e).getPropertyValue('-webkit-text-security'));
 // device A starts sync
 const A=await dev();await A.click('button[data-a=syncNew]');await A.waitForTimeout(800);const code=await A.evaluate(()=>JSON.parse(localStorage.hq1sync).code);
 check('A has a family code',/^HWQ-/.test(code),code);
 // device B joins
 const B=await dev();
 check('join box is a one-line text box (no password manager prompt)',await B.$eval('#joinIn',e=>e.tagName==='INPUT'&&e.type==='text'));
 check('join box starts hidden as dots',await sec(B)==='disc',await sec(B));
 check('button says Show',(await B.textContent('button[data-a=joinEye]')).trim()==='Show');
 await B.fill('#joinIn',code);
 await B.screenshot({path:'/tmp/join-hidden.png'});
 await B.click('button[data-a=joinEye]');
 check('Show reveals the code',await sec(B)==='none'&&(await B.textContent('button[data-a=joinEye]')).trim()==='Hide',await sec(B));
 check('Show does not submit the form',!(await B.evaluate(()=>localStorage.hq1sync)));
 check('typed code kept after Show',await B.inputValue('#joinIn')===code);
 await B.screenshot({path:'/tmp/join-shown.png'});
 await B.click('button[data-a=joinEye]');check('Hide masks it again',await sec(B)==='disc');
 await B.click('#tabs button[data-t=quests]');await B.click('#tabs button[data-t=parent]');await B.waitForTimeout(200);
 check('draft code and hidden state survive a tab switch',await B.inputValue('#joinIn')===code&&await sec(B)==='disc');
 await B.click('button[data-a=joinEye]');await B.click('#joinF > button');await B.waitForTimeout(1200);
 check('Join family still works',await B.evaluate(c=>JSON.parse(localStorage.hq1sync||'{}').code===c,code));
 // fallback where the CSS isn't supported: password field
 const C=await dev({noCss:true});
 check('fallback uses a password field',await C.$eval('#joinIn',e=>e.type)==='password');
 await C.click('button[data-a=joinEye]');check('fallback Show switches to text',await C.$eval('#joinIn',e=>e.type)==='text');
 check('no page errors',[A,B,C].every(p=>!p.errs.length),[A,B,C].map(p=>p.errs));
 console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})();
