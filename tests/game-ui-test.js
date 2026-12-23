// Pigeon catapult test game in a browser at iPad size: touch controls, turns, portals, messages. Frames are stepped by hand.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),PORT=8867,shots=process.env.SHOTS;
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
(async()=>{const b=await chromium.launch();
 async function open(w,h){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true});await c.route('https://fonts.g**',r=>r.abort());const p=await c.newPage();p.errs=[];p.outside=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('request',r=>{if(!/localhost|fonts\.g/.test(r.url()))p.outside.push(r.url())});
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto(`http://localhost:${PORT}/game/index.html`);await p.waitForFunction(()=>window.GAME);p.cdp=await c.newCDPSession(p);return p}
 const step=(p,t)=>p.evaluate(t=>{for(let i=0;i<t*60;i++){GAME.advance(1/60);if(i%10===0)GAME.render(1/6)}GAME.render(1/60)},t);
 const G=(p,k)=>p.evaluate(k=>GAME.G[k],k);
 const touch=(p,type,x,y)=>p.cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y,id:1}]});
 const drag=async(p,x0,y0,x1,y1,finish)=>{await touch(p,'touchStart',x0,y0);for(let i=1;i<=5;i++){await touch(p,'touchMove',x0+(x1-x0)*i/5,y0+(y1-y0)*i/5);await p.waitForTimeout(40)}if(finish!==false)await touch(p,finish||'touchEnd')};
 const corkAt=(p,c,a,b)=>p.evaluate(([c,a,b])=>{const f=SIM.frame(GAME.G.level,{c,a,b}),q=GAME.VIEW.toScreen(f.o),r=document.querySelector('#cv').getBoundingClientRect();return [q[0]+r.left,q[1]+r.top]},[c,a,b]);
 const until=(p,js,max)=>p.evaluate(([js,max])=>{const f=new Function('G','return '+js);let n=0;while(!f(GAME.G)&&n++<max*60){GAME.advance(1/60);if(n%20===0)GAME.render(1/3)}GAME.render(1/60);return !!f(GAME.G)},[js,max]);
 const pic=(p,n)=>shots?p.screenshot({path:`${shots}/${n}.jpg`,type:'jpeg',quality:85}):0;

 const p=await open(1180,740);await step(p,.5);
 check('opens on level 1 with 5 birds',await G(p,'i')===0&&await G(p,'birds')===5);
 check('buttons are at least 44 px for fingers',await p.$$eval('button',x=>x.filter(e=>e.offsetParent).every(e=>e.offsetWidth>=44&&e.offsetHeight>=44)));
 await drag(p,600,300,500,300);
 check('a sideways slide turns without launching',await G(p,'turn')===11&&await G(p,'phase')==='aim',await G(p,'turn'));
 await drag(p,600,300,600,480,'touchCancel');check('an interrupted pull does not launch',await G(p,'phase')==='aim'&&await G(p,'birds')===5);
 {const r=await p.$eval('#lift',e=>{const r=e.getBoundingClientRect();return [r.left+30,r.top,r.bottom]});await drag(p,r[0],r[2]-40,r[0],r[2]-30-(r[2]-r[1]-60)*44/70);check('the angle slider sets the angle',Math.abs(await G(p,'angle')-54)<=1,await G(p,'angle'))}
 for(let k=await G(p,'angle');k!==54;k=await G(p,'angle'))await p.click(`[data-d="${k<54?'a+':'a-'}"]`);
 await drag(p,600,300,600,479,false);await step(p,.1);await pic(p,'1-aim');const pw=await G(p,'power');check('pulling back sets the power',pw>60&&pw<90,pw);
 await touch(p,'touchEnd');check('all the bird sounds are ready after the first touch',await p.waitForFunction(()=>SND.ready()===Object.keys(CLIPS).length,null,{timeout:5000}).then(()=>true,()=>false));check('letting go launches and uses a bird',await G(p,'phase')==='swing'&&await G(p,'birds')===4);
 const cam0=await p.evaluate(()=>GAME.VIEW.info().cam);await step(p,1.2);await pic(p,'2-flight');const f=await p.evaluate(()=>({cam:GAME.VIEW.info().cam,at:GAME.G.sim.mid()}));
 check('the camera follows him',f.cam[0]>cam0[0]+4&&Math.hypot(...f.cam.map((v,i)=>v-f.at[i]))<11,f);
 await until(p,'G.phase!=="fly"',15);const how=await G(p,'phase');{const h=await p.evaluate(()=>SND.played);check('he squawks, flaps and thumps on the way',['squawk','flap','thump'].every(k=>h.includes(k)),h)}
 {const n=await p.evaluate(()=>{SND.on=false;SND.played.length=0;SND.launch();SND.thud(30);const n=SND.played.length;SND.on=true;return n});check('sound off is silent',n===0,n)}
 // a sure win, to test the end of a level
 await p.evaluate(()=>{GAME.load(0);const G=GAME.G;G.turn=11;G.angle=51;G.power=70;GAME.launch()});await until(p,'G.phase==="won"||G.phase==="down"',15);await step(p,.7);await pic(p,'3-landed');
 check('landing in the nest wins',await G(p,'phase')==='won',how);const inNest=await p.evaluate(()=>{const c=GAME.G.sim.mid(),n=GAME.G.level.nest;return Math.hypot(c[0]-n[0],c[2]-n[2])<1.6&&c[1]-n[1]<1});check('he settles down into the nest',inNest);
 await step(p,1.3);check('the win card offers the next level',/Next level/.test(await p.textContent('#card'))&&await p.isVisible('#card'));await p.click('#card .main');check('Next level opens level 2',await G(p,'i')===1);
 await p.evaluate(()=>{GAME.load(0);GAME.G.turn=-30});for(let i=0;i<5;i++){await p.evaluate(()=>GAME.launch());await until(p,'G.sim',2);if(i<4){await step(p,.2);await p.click('#go')}else await until(p,'G.phase==="card"',25)}
 check('running out of birds says the level starts over',/Out of birds/.test(await p.textContent('#cardT')));await p.click('#card .main');check('and gives 5 new birds',await G(p,'birds')===5&&await G(p,'phase')==='aim');

 await p.evaluate(()=>GAME.load(1));await step(p,1.5);const s0=await corkAt(p,0,2,-.6),s1=await corkAt(p,0,-1.5,.6);await drag(p,...s0,...s1);let ps=await G(p,'portals');
 check('dragging the sun portal slides it along the cork',Math.abs(ps[0].a+1.5)<.25&&Math.abs(ps[0].b-.6)<.25,ps);check('dragging a portal never launches or turns',await G(p,'phase')==='aim'&&await G(p,'turn')===0);
 await p.click('#look');await step(p,1);const c0=await p.evaluate(()=>GAME.VIEW.info().cam);await drag(p,300,560,500,560);await step(p,.6);const c1=await p.evaluate(()=>GAME.VIEW.info().cam);check('Look around: a drag moves the view',Math.hypot(...c0.map((v,i)=>v-c1[i]))>3&&await G(p,'phase')==='aim');await pic(p,'4-look');await p.click('#look');
 await p.evaluate(()=>{GAME.G.learned=false;GAME.load(1);GAME.G.angle=27;GAME.G.power=75;GAME.launch()});await until(p,'G.sim',2);await step(p,.1);{const q=await corkAt(p,0,-1.5,0);await touch(p,'touchStart',...q);await touch(p,'touchEnd')}await step(p,.05);ps=await G(p,'portals');check('level 2: portals stay put in the air before the trick is taught',ps[0].a===2&&ps[1].a===3,ps);

 await p.evaluate(()=>GAME.load(2));await step(p,1);await p.evaluate(()=>{GAME.place(1,{c:1,a:0,b:0});GAME.G.angle=36;GAME.G.power=70});await p.click('#go');
 check('level 3: he falls round and round',await until(p,'G.sim&&G.sim.jumps>=4',12));await step(p,.2);await pic(p,'5-loop');
 {const q=await corkAt(p,2,0,0),r=await p.evaluate(()=>[innerWidth,innerHeight]);check('the escape cork is on screen during the loop',q[0]>40&&q[0]<r[0]-40&&q[1]>70&&q[1]<r[1]-90,q);await touch(p,'touchStart',...q);await touch(p,'touchEnd')}
 await until(p,'G.sim.last.g.n[0]===1||G.phase!=="fly"',4);check('one tap mid-flight moves the moon portal',(await G(p,'portals'))[1].c===2);await step(p,.4);await pic(p,'6-escape');
 await until(p,'G.phase==="won"||G.phase==="down"',12);check('and shoots him across to the nest',await G(p,'phase')==='won');
 check('no script errors',!p.errs.length,p.errs);check('nothing saved, nothing loaded from outside',await p.evaluate(()=>localStorage.length)===0&&!p.outside.length,p.outside);

 const t=await open(820,1100);await t.evaluate(()=>GAME.load(1));await step(t,1);await pic(t,'7-portrait');check('fits an upright iPad with no sideways overflow',await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('button')].every(e=>{const r=e.getBoundingClientRect();return !r.width||r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})));check('no script errors upright',!t.errs.length,t.errs);
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
