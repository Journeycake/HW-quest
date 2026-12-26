// Pigeon catapult test game in a browser at iPad size: touch controls, turns, portals, messages. Frames are stepped by hand.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),PORT=8867,shots=process.env.SHOTS;
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const choose=async(p,k)=>{await p.click('#bird');await p.click(`[data-b=${k}]`)};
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
 await until(p,'G.phase!=="fly"',15);const how=await G(p,'phase');{const h=await p.evaluate(()=>SND.played);check('he squawks, flaps and thumps on the way',['flap','thump'].every(k=>h.includes(k))&&['squawk','scold','cluck','grunt','grumble','purr','coo'].some(k=>h.includes(k)),h)}
 {const n=await p.evaluate(()=>{SND.on=false;SND.played.length=0;SND.launch();SND.thud(30);const n=SND.played.length;SND.on=true;return n});check('sound off is silent',n===0,n)}
 {const r=await p.evaluate(()=>{const o={},empty=[],bodies=['thump','flap','straw','can','cuckoo','jelly'],have=new Set(Object.keys(CLIPS).map(k=>k.replace(/\d+$/,'')));
   for(const k in SIM.BIRDS){const use=new Set(),v=SND.voices[k];if(!v){empty.push(k);continue}for(const part of ['launch','hard','mid','soft','fly','miss','win','idle','silly','fall'])for(const f of v[part]||[()=>0]){SND.played.length=0;if(!(f()>0))empty.push(k+' '+part);SND.played.forEach(x=>use.add(x))}o[k]=[...use]}
   const all=Object.values(o).flat();
   // and through the game: pick each bird, then play every kind of moment
   const strays=[];for(const k in o){SND.bird(k);SND.played.length=0;for(const m of ['hello','launch','miss','win','fall'])SND[m]();SND.thud(40);SND.played.forEach(x=>{if(!o[k].includes(x)&&!bodies.includes(x))strays.push(k+' '+x)});if(!SND.played.some(x=>o[k].includes(x)))strays.push(k+' silent')}
   SND.bird('scrap');return {o,empty,strays,shared:all.filter((x,i)=>all.indexOf(x)!==i),unused:[...have].filter(x=>!all.includes(x)&&!bodies.includes(x))}});
  check('every bird has a call for every moment',r.empty.length===0,r.empty);check('no two birds share a call',r.shared.length===0,r.shared);check('each bird uses only its own voice',r.strays.length===0,r.strays);check('no bird clip goes unused',r.unused.length===0,r.unused)}
 // a sure win, to test the end of a level
 await p.evaluate(()=>{GAME.load(0);const G=GAME.G;G.turn=11;G.angle=51;G.power=70;GAME.launch()});await until(p,'G.phase==="won"||G.phase==="down"',15);await step(p,.7);await pic(p,'3-landed');
 check('landing in the nest wins',await G(p,'phase')==='won',how);const inNest=await p.evaluate(()=>{const c=GAME.G.sim.mid(),n=GAME.G.level.nest;return Math.hypot(c[0]-n[0],c[2]-n[2])<1.6&&c[1]-n[1]<1});check('he settles down into the nest',inNest);
 check('he does his win dance first',await p.evaluate(()=>{for(let i=0;i<60;i++)GAME.advance(1/60);return GAME.ACT.kind==='win'}));await p.touchscreen.tap(600,300);await step(p,.1);check('and a tap skips to the card',await p.isVisible('#card'));check('the win card offers the next level',/Next level/.test(await p.textContent('#card'))&&await p.isVisible('#card'));await p.click('#card .main');check('Next level opens level 2',await G(p,'i')===1);
 await p.evaluate(()=>{GAME.load(0);GAME.G.turn=-30});for(let i=0;i<5;i++){await p.evaluate(()=>GAME.launch());await until(p,'G.sim',2);if(i<4){await step(p,.2);await p.click('#go')}else await until(p,'G.phase==="card"',25)}
 check('running out of birds says the level starts over',/Out of birds/.test(await p.textContent('#cardT')));await p.click('#card .main');check('and gives 5 new birds',await G(p,'birds')===5&&await G(p,'phase')==='aim');

 await p.evaluate(()=>GAME.load(1));await step(p,1.5);const s0=await corkAt(p,0,2,-.6),s1=await corkAt(p,0,-1.5,.6);await drag(p,...s0,...s1);let ps=await G(p,'portals');
 check('dragging the sun portal slides it along the cork',Math.abs(ps[0].a+1.5)<.25&&Math.abs(ps[0].b-.6)<.25,ps);check('dragging a portal never launches or turns',await G(p,'phase')==='aim'&&await G(p,'turn')===0);
 await p.click('#look');await step(p,1);const c0=await p.evaluate(()=>GAME.VIEW.info().cam);await drag(p,300,250,500,250);await step(p,.6);const c1=await p.evaluate(()=>GAME.VIEW.info().cam);check('Look around: a drag moves the view',Math.hypot(...c0.map((v,i)=>v-c1[i]))>3&&await G(p,'phase')==='aim');
 {const cam=()=>p.evaluate(()=>GAME.VIEW.info().cam),far=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),box=async s=>{const r=await p.locator(s).boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
  for(const [k,n] of [['l','left'],['u','up'],['i','zoom in']]){const a=await cam();await touch(p,'touchStart',...await box(`[data-c=${k}]`));await step(p,.6);await touch(p,'touchEnd');await step(p,.4);const m=await cam();await step(p,.5);check('camera button: '+n+' moves while held, then stops',far(a,m)>1.5&&far(m,await cam())<.6,[a,m])}
  const seen=[];for(const v of ['all','start','nest','portal','top']){await p.click(`[data-v=${v}]`);await step(p,1);seen.push(await cam())}check('each ready-made view is different',seen.every((a,i)=>seen.every((b,j)=>i===j||far(a,b)>3)),seen);await p.click('[data-v=all]');await step(p,1);await pic(p,'4-look')}
 await p.click('#look');check('camera controls hide again when aiming',!await p.isVisible('#cams'));await step(p,1);
 {await p.click('#pick [data-p="0"]');const a=await G(p,'portals');await p.touchscreen.tap(...await corkAt(p,0,1.8,.5));const b=await G(p,'portals');check('portal selector: with Sun picked, a tap on cork moves the sun',await G(p,'sel')===0&&Math.abs(b[0].a-1.8)<.3&&b[1].a===a[1].a,b);
  await p.click('#pick [data-p="1"]');await p.touchscreen.tap(...await corkAt(p,0,-1.8,-.4));const c=await G(p,'portals');check('with Moon picked, the same kind of tap moves the moon',c[1].c===0&&Math.abs(c[1].a+1.8)<.3&&c[0].a===b[0].a,c);
  await p.touchscreen.tap(...await corkAt(p,0,c[0].a,c[0].b));check('touching a portal picks it in the selector',await p.getAttribute('#pick [data-p="0"]','aria-pressed')==='true')}
 {await p.evaluate(()=>GAME.load(0));check('no portal selector on a level without portals',!await p.isVisible('#pick'));await step(p,9.5);const w=await p.evaluate(()=>[GAME.G.bubble,LINES.scrap.wait.includes(GAME.G.bubble)]);check('he grumbles when nobody touches anything',w[1],w)}
 {const r=await p.evaluate(()=>{const o=[];SND.acts.length=0;for(let i=0;i<14;i++){GAME.load(0);const G=GAME.G;G.turn=0;GAME.launch();let n=0;while(G.phase!=='down'&&n++<1500)GAME.advance(1/60);if(G.bubble)o.push(G.bubble)}return o});const still=r.filter(x=>x);check('14 landings in a row, 14 different lines',r.length===14&&new Set(still).size===still.length,r)}
 {const r=await p.evaluate(()=>{GAME.load(0);const G=GAME.G;G.turn=0;G.angle=45;G.power=60;SND.acts.length=0;GAME.launch();let n=0,said=null;while(G.phase!=='down'&&n++<2500){GAME.advance(1/60);if(LINES.scrap.huff.includes(G.bubble))said=G.bubble}return [said,G.phase,SND.acts.slice()]});check('Scrap stamps and says so when he stops short',!!r[0]&&r[1]==='down',r)}
 {const r=await p.evaluate(()=>{const bad=[],G=GAME.G,ok=()=>GAME.view().balls.every(b=>b.every(Number.isFinite)),snap=()=>JSON.stringify(GAME.view().balls),kinds={};
   for(const k in SIM.BIRDS){GAME.load(0);document.querySelector('#bird').click();document.querySelector('[data-b='+k+']').click();
    // left alone: he turns round, plays an act, and is back in place afterwards
    const face=()=>{const b=GAME.view().balls;return b[0][0]-b[1][0]};G.idle=6.9;GAME.ACT.reset();let turned=false,t=0;while(t++<60*5){GAME.advance(1/60);if(!ok())bad.push(k+' wait');if(face()<0)turned=true}if(!turned)bad.push(k+' never turned');if(face()<.1||GAME.ACT.weight>.01)bad.push(k+' did not turn back');
    // a tap on the controls or a launch ends it
    G.idle=6.99;for(let i=0;i<30;i++)GAME.advance(1/60);if(!GAME.ACT.on)bad.push(k+' no act');document.querySelector('[data-d="t+"]').dispatchEvent(new MouseEvent('click',{detail:0}));if(GAME.ACT.on)bad.push(k+' ignores the controls');
    G.idle=6.99;for(let i=0;i<30;i++)GAME.advance(1/60);GAME.launch();for(let i=0;i<20;i++)GAME.advance(1/60);if(GAME.ACT.weight||G.phase!=='fly')bad.push(k+' still acting in the air');
    // and after a miss or a win
    for(const [turn,angle,power] of [[0,45,60],[20,54,60],[0,30,45],[20,45,50],[11,54,75],[11,50,75],[10,54,72],[12,54,78]]){GAME.load(0);G.turn=turn;G.angle=angle;G.power=power;GAME.launch();let n=0;while(G.phase!=='down'&&G.phase!=='won'&&n++<2500)GAME.advance(1/60);if(G.sim.done==='gone')continue;const was=G.phase;for(let i=0;i<120;i++){GAME.advance(1/60);if(!ok())bad.push(k+' '+was);if(GAME.ACT.kind)kinds[k+' '+GAME.ACT.kind]=1}}}
   const long=[];for(const k in LINES)for(const l in LINES[k])for(const x of LINES[k][l])if(x.length>36)long.push(x);const dup=[];for(const k in LINES){const a=Object.values(LINES[k]).flat();a.forEach((x,i)=>{if(a.indexOf(x)!==i)dup.push(x)})}
   for(const k in SIM.BIRDS)for(const w of ['win','sulk'])if(!kinds[k+' '+w])bad.push(k+' has no '+w);return {bad:[...new Set(bad)],long,dup}});
  check('every bird acts while waiting, after a miss and in the nest, and the controls end it',r.bad.length===0,r.bad);check('every line fits its bubble and none is there twice',!r.long.length&&!r.dup.length,r);await p.evaluate(()=>GAME.load(0));await choose(p,'scrap')}
 await p.evaluate(()=>{GAME.G.learned=false;GAME.load(1);GAME.G.angle=27;GAME.G.power=75;GAME.launch()});await until(p,'G.sim',2);await step(p,.1);{const q=await corkAt(p,0,-1.5,0);await touch(p,'touchStart',...q);await touch(p,'touchEnd')}await step(p,.05);ps=await G(p,'portals');check('level 2: portals stay put in the air before the trick is taught',ps[0].a===2&&ps[1].a===0,ps);

 await p.evaluate(()=>GAME.load(4));await step(p,1);await p.evaluate(()=>{GAME.place(1,{c:1,a:0,b:0});GAME.G.angle=42;GAME.G.power=75});await p.click('#go');
 check('level 5: he falls round and round',await until(p,'G.sim&&G.sim.jumps>=4',12));await step(p,.2);await pic(p,'5-loop');
 {const q=await corkAt(p,2,0,0),r=await p.evaluate(()=>[innerWidth,innerHeight]);check('the escape cork is on screen during the loop',q[0]>40&&q[0]<r[0]-40&&q[1]>70&&q[1]<r[1]-90,q);await touch(p,'touchStart',...q);await touch(p,'touchEnd')}
 await until(p,'G.sim.last.g.n[0]===1||G.phase!=="fly"',4);check('one tap mid-flight moves the moon portal',(await G(p,'portals'))[1].c===2);await step(p,.4);await pic(p,'6-escape');
 await until(p,'G.phase==="won"||G.phase==="down"',12);check('and shoots him across to the nest',await G(p,'phase')==='won');
 // the bird menu
 await p.evaluate(()=>GAME.load(0));await step(p,.3);await p.click('#bird');check('the bird menu lists every bird, big enough for fingers',await p.$$eval('#tray button',x=>x.length===Object.keys(SIM.BIRDS).length&&x.every(e=>e.offsetHeight>=44&&e.offsetWidth>=44)));
 check('the open menu and the angle slider never overlap',!await p.isVisible('#lift'));await p.touchscreen.tap(700,400);check('touching the game closes the menu',!await p.isVisible('#tray')&&await p.isVisible('#lift'));
 // the other birds
 for(const [k,name] of [['noodle','Noodle'],['mop','Mop'],['dumpling','Dumpling'],['duchess','Duchess'],['zip','Zip']]){await p.evaluate(()=>GAME.load(0));await step(p,.3);await choose(p,k);check(name+' can be picked',await G(p,'bird')===k&&await p.getAttribute(`[data-b=${k}]`,'aria-pressed')==='true'&&await G(p,'birds')===5);
  const how=await p.evaluate(bird=>{for(let turn=7;turn<13;turn+=2)for(let a=30;a<76;a+=3)for(let w=55;w<95;w+=5){const s=new SIM.Sim(LEVELS[0],[],turn,a,w/100,bird);while(!s.done&&s.t<12)s.step();if(s.done==='nest'&&!s.hooked)return [turn,a,w]}},k);
  await p.evaluate(([t,a,w])=>{const G=GAME.G;G.turn=t;G.angle=a;G.power=w;GAME.launch()},how);await step(p,.6);await pic(p,'9-'+k);check('birds cannot be swapped in the air',!await p.isVisible('#flock'));await until(p,'G.phase==="won"||G.phase==="down"',15);
  check(name+' lands in the nest and says his own line',await p.evaluate(k=>GAME.G.phase==='won'&&[...LINES[k].win,...LINES[k].first].includes(GAME.G.bubble),k),how);
  await p.evaluate(()=>{GAME.load(1);GAME.place(1,{c:1,a:-3,b:0});GAME.place(0,{c:0,a:2,b:.4});const G=GAME.G;G.angle=27;G.power=75;GAME.launch()});check(name+' goes through a portal',await until(p,'G.sim&&G.sim.jumps>0',8));await step(p,.1);await pic(p,'9-'+k+'-portal')}
 await p.evaluate(()=>{GAME.load(0);const G=GAME.G;GAME.load(0)});await choose(p,'noodle');await p.evaluate(()=>{const G=GAME.G;G.turn=7;G.angle=48;G.power=64;GAME.launch()});check('Noodle hooks the nest and says so',await until(p,'G.sim&&G.sim.grip&&LINES.noodle.hook.includes(G.bubble)',8));await step(p,.4);await pic(p,'9-hook');check('and the hook ends in the nest',await until(p,'G.phase==="won"',8));
 await p.evaluate(()=>{GAME.load(0)});await choose(p,'scrap');await p.evaluate(()=>GAME.load(4));

 // upgrades
 {await p.evaluate(()=>GAME.load(1));await step(p,.3);await p.click('#kit');await p.evaluate(()=>GAME.render(.1));await pic(p,'15-upgrades');
  const names=await p.$$eval('#gear [data-g]',x=>x.map(e=>e.dataset.g));check('the upgrades menu lists all eleven, big enough for fingers, and starts with none on',names.join()===await p.evaluate(()=>SIM.UPGRADES.join())&&names.length===11&&await p.$$eval('#gear button',x=>x.every(e=>e.offsetHeight>=44&&e.getAttribute('aria-pressed')!=='true')),names);
  check('the open menu, the angle slider and the bird menu never overlap',!await p.isVisible('#lift')&&!await p.isVisible('#tray'));
  await p.evaluate(()=>{for(let i=0;i<120;i++)GAME.G.power<100&&document.querySelector('[data-d="p+"]').dispatchEvent(new MouseEvent('click',{detail:0}))});check('power stops at 100% on basic gear',await G(p,'power')===100,await G(p,'power'));
  const was=await G(p,'portals');for(const k of names)await p.click(`#gear [data-g=${k}]`);
  const g=await p.evaluate(()=>{const L=GAME.G.level;return [L.power>1,!!L.bouncy,L.nestR>SIM.NEST.r,L.hole>SIM.HOLE,!!SIM.snap(L,2,0,0,null)]});check('each one can be switched on, and works',g.every(x=>x),g);
  {const q=await p.evaluate(()=>[GAME.G.level.quirks.length,!!GAME.view().star,(()=>{const G=GAME.G;document.querySelector('#gear [data-g='+G.bird+']').click();const off=GAME.view().star;document.querySelector('#gear [data-g='+G.bird+']').click();return off===null&&!!GAME.view().star})()]);check('a bird wears a gold star only while his own upgrade is on',q[0]===6&&q[1]&&q[2],q)}
  const now=await G(p,'portals');check('the portals stay about where they were put',now.every((q,i)=>q.c===was[i].c&&Math.hypot(q.a-was[i].a,q.b-was[i].b)<.6),[was,now]);
  await p.click('#kit');await p.evaluate(()=>{for(let i=0;i<60;i++)document.querySelector('[data-d="p+"]').dispatchEvent(new MouseEvent('click',{detail:0}))});check('the stronger catapult goes to 125%',await G(p,'power')===125,await G(p,'power'));await step(p,.4);await pic(p,'16-geared');
  await p.evaluate(()=>{GAME.place(0,{c:0,a:0,b:0});GAME.place(1,{c:2,a:0,b:0})});check('a portal sticks to the far cork',(await G(p,'portals'))[1].c===2);
  await p.click('#go');await until(p,'G.sim',2);check('upgrades cannot be changed in the air',!await p.isVisible('#kit'));await until(p,'G.phase==="aim"||G.phase==="card"',30);await p.evaluate(()=>GAME.load(1));
  await p.evaluate(()=>GAME.load(LEVELS.findIndex(l=>l.id==='w2-1')));const w2=await p.evaluate(()=>[GAME.G.level.gear.length,GAME.G.power]);check('a new world starts on basic gear',w2[0]===0&&w2[1]<=100,w2);
  await p.evaluate(()=>GAME.load(1));check('and the first world still has its upgrades',await p.evaluate(()=>GAME.G.level.gear.length)===11);
  await p.evaluate(()=>{GAME.place(0,{c:0,a:0,b:0});GAME.place(1,{c:2,a:0,b:0})});await p.click('#kit');await p.click('#allgear');check('taking them all off goes back to basic, and brings a far portal back in reach',await p.evaluate(()=>{const G=GAME.G;return !G.level.gear.length&&G.level.nestR===SIM.NEST.r&&G.portals.every(q=>SIM.inRange(G.level,q))}));await p.click('#kit');await p.evaluate(()=>GAME.load(4))}

 // hidden nests and secret levels
 const btn=i=>p.locator(`#levels [data-i="${i}"]`);
 check('five numbered levels and two secret ones still shut',(await p.$$eval('#levels button',x=>x.map(e=>e.textContent).join('')))==='12345??');
 await btn(5).click();check('a shut secret level says to find the cuckoo nest',await G(p,'i')===4&&/cuckoo nest/.test(await p.textContent('#tip')));
 await p.evaluate(()=>{GAME.load(1);SND.played.length=0});await step(p,5);check('a faint cuckoo call hints at a hidden nest',await p.evaluate(()=>SND.played.includes('cuckoo')));
 await p.evaluate(()=>{const G=GAME.G;GAME.place(0,{c:0,a:2,b:.4});GAME.place(1,{c:1,a:3.3,b:0});G.angle=40;G.power=63;GAME.launch()});await until(p,'G.phase==="won"||G.phase==="down"',15);await step(p,.6);await pic(p,'9-cuckoo');
 check('dropping into the chimney finds the cuckoo nest',await p.evaluate(()=>GAME.G.sim.done)==='cuckoo');await step(p,3.1);await pic(p,'10-found');check('the card offers the secret level',/Jelly roof/.test(await p.textContent('#card')));
 await p.click('#card .main');check('and opens it, with a star on its button',await G(p,'i')===5&&await btn(5).textContent()==='★'&&await btn(6).textContent()==='?');
 await p.evaluate(()=>{const G=GAME.G;G.angle=45;G.power=60;SND.played.length=0;GAME.launch()});await p.evaluate(()=>{let n=0;while(!SND.played.includes('jelly')&&n++<600)GAME.advance(1/60);GAME.render(.5);GAME.render(.5)});await pic(p,'11-jelly');check('jelly boings and shivers',await p.evaluate(()=>SND.played.includes('jelly')));await until(p,'G.phase==="card"||G.phase==="aim"',30);
 await p.evaluate(()=>{const G=GAME.G;GAME.load(5);for(let a=20;a<80&&!G.win;a++)for(const q of [1,.93,.85]){const s=new SIM.Sim(G.level,[],0,a,q);while(!s.done)s.step();if(s.done==='nest'){G.win=[a,q*100];break}}G.angle=G.win[0];G.power=G.win[1];GAME.launch()});await until(p,'G.phase==="card"',30);check('winning a secret level leads back to the level it came from',/Back to level 2/.test(await p.textContent('#card')));await p.click('#card .main');check('and that button works',await G(p,'i')===1);
 await p.evaluate(()=>{GAME.load(6);const G=GAME.G;G.angle=45;G.power=50;GAME.launch()});await step(p,3);await pic(p,'12-feather');
 await p.evaluate(()=>{GAME.load(2)});await step(p,1);await pic(p,'13-corner');await p.evaluate(()=>{GAME.place(0,{c:0,a:0,b:0});GAME.place(1,{c:1,a:0,b:0});const G=GAME.G;G.angle=32;G.power=70;GAME.launch()});await until(p,'G.phase==="won"||G.phase==="down"',15);await pic(p,'14-corner-win');check('level 3 plays through to the nest on the lower roof',await G(p,'phase')==='won');
 check('no script errors',!p.errs.length,p.errs);check('nothing saved, nothing loaded from outside',await p.evaluate(()=>localStorage.length)===0&&!p.outside.length,p.outside);

 const t=await open(820,1100);await t.evaluate(()=>GAME.load(1));await step(t,1);await pic(t,'7-portrait');check('fits an upright iPad with no sideways overflow',await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('button')].every(e=>{const r=e.getBoundingClientRect();return !r.width||r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})));await t.click('#look');await step(t,1);await pic(t,'8-portrait-look');check('camera and portal controls do not overlap upright',await t.evaluate(()=>{const v=[...document.querySelectorAll('#stage button')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);return v.length>12&&v.every((a,i)=>v.every((b,j)=>i===j||a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1))}));check('no script errors upright',!t.errs.length,t.errs);
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
