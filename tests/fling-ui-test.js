// Far Flung in a browser at iPad and phone size: launch, steer, flap, results, and the homework gate, first with made-up homework and then with quests done in the real app. Run: node tests/fling-ui-test.js [play|gate|app|tab|pass|sizes], or with no name for all of it
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const pickSub=require('./pick-subject.js');
const root=path.resolve(__dirname,'..'),PART=process.argv[2],PORT=8871+['play','gate','app','sizes','tab','pass'].indexOf(PART),U=`http://localhost:${PORT}`;
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0].replace(/^\/preview\/pr-\d+/,'');if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const part=n=>!PART||PART===n;let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
(async()=>{const b=await chromium.launch(),errs=[],outside=[];
 async function ctx(w,h){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,serviceWorkers:'block'});await c.route(/fonts\.g|supabase/,r=>r.abort());return c}
 async function open(c,url='/fling/'){const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(!/localhost|fonts\.g/.test(r.url())&&!/^(blob|data):/.test(r.url()))outside.push(r.url())});await p.addInitScript(()=>{if(/fling/.test(location.pathname))window.requestAnimationFrame=()=>0});await p.goto(U+url);await p.waitForFunction(()=>window.GAME);return p}
 const G=(p,k)=>p.evaluate(k=>GAME.G[k],k),step=(p,t)=>p.evaluate(t=>{for(let i=0;i<t*60;i++)GAME.advance(1/60);GAME.render(1/60)},t);
 const end=p=>p.evaluate(()=>{let n=0;while(GAME.G.phase!=='card'&&n++<20000)GAME.advance(1/60);GAME.render(1/60);return GAME.G.last}),txt=(p,s)=>p.textContent(s),shown=(p,s)=>p.isVisible(s);
 if(part('play')){const c=await ctx(1180,820),p=await open(c);
 check('opens ready to aim, with the test menu on',await G(p,'phase')==='aim'&&await shown(p,'#test'));
 await step(p,1);await p.click('#go');check('the first tap sets the angle',await G(p,'phase')==='power');const a=await G(p,'angle');await step(p,.8);await p.touchscreen.tap(700,400);check('a tap on the picture launches, with the angle kept',await G(p,'phase')==='swing'&&await G(p,'angle')===a);
 await step(p,.6);check('he is flying',await G(p,'phase')==='fly'&&await shown(p,'#flap'));
 {const z0=await p.evaluate(()=>GAME.G.run.vel()[2]);const r=await p.locator('#right-b').boundingBox(),cdp=await c.newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});await T('touchStart',r.x+40,r.y+40);await step(p,.4);const z1=await p.evaluate(()=>GAME.G.run.vel()[2]);check('holding the right arrow steers right',z1>z0+1,[z0,z1]);await T('touchEnd');check('letting go stops steering',await G(p,'steer')===0);
  await T('touchStart',600,400);await T('touchMove',500,400);check('sliding a finger left steers left',await G(p,'steer')<-.9,await G(p,'steer'));await T('touchEnd');check('and lifting it stops',!(await G(p,'steer')));}
 {const v0=await p.evaluate(()=>GAME.G.run.vel()[1]);await p.click('#flap');const v1=await p.evaluate(()=>GAME.G.run.vel()[1]);check('Flap lifts him and uses one',v1>v0+3&&await p.evaluate(()=>GAME.G.run.flaps)===2&&await txt(p,'#flapN')==='2',[v0,v1])}
 const ft=await end(p);check('the flight ends with his distance',ft>40&&(await txt(p,'#cardT')).includes('feet'),ft);check('the best is kept on the device',await p.evaluate(()=>JSON.parse(localStorage.fling1).k0.best)===ft);
 await p.click('#card .main');check('Launch again starts over',await G(p,'phase')==='aim'&&(await txt(p,'#best')).includes(ft.toLocaleString('en-US')));
 await p.click('[data-b=mop]');check('another bird can be picked',await G(p,'bird')==='mop');
 {const m=await p.evaluate(()=>{const r=[];for(let i=0;i<5;i++){GAME.ready();GAME.G.angle=42;GAME.G.power=95;GAME.fly();for(let n=0;n<700;n++){GAME.advance(1/20);if(n%20===0)GAME.render(1);if(GAME.G.phase==='card')break}const q=GAME.VIEW.info();r.push([q.geos,q.tex,q.calls])}return r});check('graphics memory does not grow flight after flight',m[4][0]<m[1][0]*1.5&&m[4][1]<m[1][1]+25,m);check('few enough draws for an iPad',Math.max(...m.map(x=>x[2]))<900,m.map(x=>x[2]))}
 }
 // the gate, with made-up homework
 if(part('gate')){const p=await open(await ctx(1180,820));
 const pretend=(k)=>p.evaluate(k=>GAME.setPretend(k),k);
 await pretend('none');check('no homework yet: the game is shut and lists it',await G(p,'gate')==='shut'&&/Homework first/.test(await txt(p,'#cardT'))&&/Math: 2 sprints/.test(await txt(p,'#cardL')));await p.keyboard.press('ArrowUp');await p.evaluate(()=>GAME.tap());check('and nothing gets round it',await G(p,'phase')==='card'&&await shown(p,'#card'));
 await pretend('done');check('homework done: it opens',await G(p,'gate')==='open'&&await G(p,'phase')==='aim'&&!await shown(p,'#card'));
 await pretend('first');check('first quest ever: explains the daily rule',/first quest/.test(await txt(p,'#cardP')));await p.click('#card .main');check('then lets him play',await G(p,'pause')===false);
 await pretend('break1');check('a break shows how long is left',/Less than a minute|Break: 1/.test(await txt(p,'#time')),await txt(p,'#time'));
 const over=()=>p.evaluate(()=>{const n=Date.now()-61000*5,d=LIMITS.dayKey(Date.now());GAME.fake={settings:{brk:4},days:{[d]:{events:[],quests:[{subject:'Math',done:1,chunks:1,sprints:[{at:n}]},{subject:'Reading',done:0,chunks:2,sprints:[]}]}}};GAME.checkGate()});
 await p.evaluate(()=>{GAME.ready();GAME.G.angle=42;GAME.G.power=80;GAME.fly();for(let i=0;i<30;i++)GAME.advance(1/60)});const x0=await p.evaluate(()=>GAME.G.run.mid()[0]);await over();await step(p,1);
 check('the break ending in mid-air stops the flight',await p.evaluate(()=>GAME.G.run.mid()[0])===x0&&/Break's over/.test(await txt(p,'#cardT'))&&/Reading: 2 sprints/.test(await txt(p,'#cardL')));
 await p.click('#card .main');await step(p,.2);check('he may finish this flight',await p.evaluate(()=>GAME.G.run.mid()[0])>x0);await end(p);check('then the only way on is homework',await p.locator('#cardB button').count()===1&&/Go to my quests/.test(await txt(p,'#cardB'))&&await G(p,'gate')==='shut');
 await p.evaluate(()=>{GAME.ready();GAME.tap()});check('no more launches after that',await G(p,'phase')==='card');
 await pretend('done');await p.evaluate(()=>{GAME.G.phase==='aim'||GAME.ready()});await over();check('the break ending while aiming gives one last flight',/One last flight/.test(await txt(p,'#cardB')));await p.click('#card .main');await p.evaluate(()=>{GAME.tap();GAME.tap()});await step(p,.4);check('which can be launched',await G(p,'phase')==='fly');await end(p);check('and then it shuts',await G(p,'gate')==='shut');
 await pretend('late');await p.evaluate(()=>{for(let i=0;i<62;i++)GAME.clock(1)});check('the daily limit stops play too',/all the play time/.test(await txt(p,'#cardT')),await txt(p,'#cardT'));
 {const t=await p.evaluate(()=>{const a=GAME.G.played;for(let i=0;i<30;i++)GAME.clock(1);return GAME.G.played-a});check('time stands still while the message is up',t===0,t)}
 }
 // the real app: a quest added and finished there opens the game here
 if(part('app')){const r=await ctx(1180,820);await r.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));const app=await r.newPage();app.on('pageerror',e=>errs.push('app: '+e.message));await app.goto(U+'/');await app.waitForTimeout(700);
 const add=async(s,n)=>{await pickSub(app,s);await app.fill('#fTask','p1');await app.selectOption('#fCh',String(n));await app.click('#addF button.go');await app.waitForTimeout(250)};await add('Math',1);await add('Science',2);
 const game=await open(r),real=()=>game.evaluate(()=>{GAME.setPretend('real');return [GAME.G.gate,GAME.now.why,GAME.now.todo.map(q=>q.subject+q.left).join()]});
 let s=await real();check('real app: two quests waiting, game shut',s[0]==='shut'&&s[1]==='homework'&&s[2]==='Math1,Science2',s);
 await app.click('#main button[data-a=sprint]');await app.waitForTimeout(200);if(await app.$('#ov.on #tskip'))await app.click('#tskip');await app.click('#ov.on #td');await app.click('#ov.on button[data-rate="3"]');await app.waitForTimeout(300);
 s=await real();check('real app: Math finished, open for the break',s[0]==='open'&&s[2]==='Science2',s);
 const before=await app.evaluate(()=>localStorage.hq1);await game.evaluate(()=>{GAME.ready();GAME.tap();GAME.tap()});await end(game);check('the game never writes to the app\'s data',await app.evaluate(()=>localStorage.hq1)===before);
 await game.evaluate(()=>{const D=Date.now;Date.now=()=>D()+5*60000;GAME.G.phase==='card'&&0;GAME.checkGate()});check('real app: 5 minutes later the 4-minute break is over',await G(game,'gate')!=='open'&&/Science: 2/.test(await txt(game,'#cardL')),await G(game,'gate'));
 // a test copy reads its own copy of the app's data, not the real one
 const t=await open(r,'/preview/pr-9/fling/');s=await t.evaluate(()=>{GAME.setPretend('real');return GAME.now.why});check('a test copy does not read the real app\'s homework',s==='homework',s);
 }
 // the Break tab in the app itself, with its real quests and break timer
 if(part('tab')){const r=await ctx(1180,820);await r.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true});if(/fling/.test(location.pathname))window.requestAnimationFrame=()=>0;const D=Date.now;Date.now=()=>D()+(window.top.__skip||0)});const app=await r.newPage();app.on('pageerror',e=>errs.push('tab: '+e.message));await app.goto(U+'/');await app.waitForTimeout(700);
 const add=async(s,n)=>{await pickSub(app,s);await app.fill('#fTask','p1');await app.selectOption('#fCh',String(n));await app.click('#addF button.go');await app.waitForTimeout(250)},T=s=>app.textContent(s),tabTo=t=>app.click(`#tabs [data-t=${t}]`);
 const game=async()=>{await app.waitForFunction(()=>document.querySelector('#gameBox iframe')?.contentWindow?.GAME);return app.frames().find(f=>/fling/.test(f.url()))};
 const sprint=async()=>{await app.click('#main button[data-a=sprint]');await app.waitForTimeout(200);if(await app.$('#ov.on #tskip'))await app.click('#tskip');await app.click('#ov.on #td');await app.click('#ov.on button[data-rate="3"]');await app.waitForTimeout(300)};
 await add('Math',1);await add('Science',2);await tabTo('break');check('Break tab: shut, and lists the homework',/Homework first/.test(await T('#brkCard'))&&/Science: 2 sprints/.test(await T('#brkCard'))&&!await app.$('[data-a=play]'),await T('#brkCard'));
 await app.click('[data-a=toQuests]');await sprint();await app.click('#tbrk');check('the break screen offers the game',await app.isVisible('#tplay')&&!/No screens/.test(await T('#ovIn')));
 await app.click('#tplay');let g=await game();check('it opens over the app, unlocked, without the test menu',await g.evaluate(()=>GAME.G.gate)==='open'&&!await g.isVisible('#test')&&await g.isVisible('#exit')&&/Break: 4 min/.test(await g.textContent('#time')),await g.textContent('#time'));
 check('the app behind it cannot be reached',await app.evaluate(()=>document.querySelector('#ov').inert));
 await g.evaluate(()=>{GAME.tap();GAME.tap();for(let i=0;i<40;i++)GAME.advance(1/60)});await app.evaluate(()=>{window.__skip=4*60000+3000});await app.waitForTimeout(1300);await g.evaluate(()=>GAME.checkGate());
 check('the real timer ending stops the game',/Break's over/.test(await g.textContent('#cardT'))&&/Science: 2/.test(await g.textContent('#cardL')),await g.textContent('#cardT'));
 await g.click('#cardB button:has-text("homework now")');await app.waitForTimeout(300);check('leaving it lands on the next step of the homework',await app.isHidden('#gameBox')&&/Break's over/.test(await T('#ovIn'))&&!await app.$('#gameBox iframe')&&!await app.evaluate(()=>document.querySelector('#ov').inert));
 await app.click('#tx');await tabTo('break');check('and the tab is shut again',/Break's over/.test(await T('#brkCard'))&&!await app.$('[data-a=play]'),await T('#brkCard'));
 await tabTo('quests');await sprint();await app.click('#tx');await tabTo('break');check('one more sprint opens it again',await app.isVisible('[data-a=play]'));
 await app.click('[data-a=play]');g=await game();await g.click('#exit');await app.waitForTimeout(200);check('Leave game comes back to the tab',await app.isVisible('#brkCard'));
 await app.evaluate(()=>{const S=HQGAME.save();S.settings={...S.settings,play:0};document.querySelector('#tabs [data-t=break]').click()});check('a parent can turn games off',/Games are off/.test(await T('#brkCard'))&&!await app.$('[data-a=play]'));
 if(process.env.SHOT){await app.evaluate(()=>{const S=HQGAME.save();S.settings={...S.settings,play:20};document.querySelector('#tabs [data-t=break]').click()});for(const [w,h] of [[1180,820],[820,1180],[390,760]]){await app.setViewportSize({width:w,height:h});await app.waitForTimeout(400);await app.screenshot({path:`/tmp/t${w}.png`})}}
 for(const w of [820,390,320]){await app.setViewportSize({width:w,height:760});check(`six tabs fit at ${w} px`,await app.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#tabs button')].every(b=>{const r=b.getBoundingClientRect(),n=document.querySelector('#tabs');return r.right<=innerWidth+1||n.scrollWidth>n.clientWidth})))}
 }
 // a parent's override with the PIN, in the app and from inside the game
 if(part('pass')){const r=await ctx(820,1180);await r.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true});if(/fling/.test(location.pathname))window.requestAnimationFrame=()=>0;const D=Date.now,R=Date;window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now())}};R.now=Date.now=()=>D()+(+localStorage.__skip||0)});await r.route(/\?time=/,x=>x.abort());
 const app=await r.newPage();app.on('pageerror',e=>errs.push('pass: '+e.message));await app.goto(U+'/');await app.waitForTimeout(700);
 const T=s=>app.textContent(s),toBreak=()=>app.click('#tabs [data-t=break]'),pin=async v=>{await app.fill('#pinIn',v);await app.click('#pinOk');await app.waitForTimeout(250)},game=async()=>{await app.waitForFunction(()=>document.querySelector('#gameBox iframe')?.contentWindow?.GAME);return app.frames().find(f=>/fling/.test(f.url()))},canPlay=()=>app.isVisible('[data-a=play]');
 await toBreak();check('locked before homework, with a parent button',!await canPlay()&&await app.isVisible('[data-a=pass]'));
 await app.click('[data-a=pass]');await pin('9999');check('a wrong PIN lifts nothing',/Wrong PIN/.test(await T('#pinErr'))&&await app.evaluate(()=>JSON.parse(localStorage.hq1pinlock).fails)===1);
 for(let i=0;i<4;i++)await pin('9999');check('five wrong PINs start the same wait as everywhere',/Try again in/.test(await T('#pinErr'))&&await app.isDisabled('#pinIn'));await app.click('#pinNo');check('cancel leaves it locked',!await canPlay());
 await app.evaluate(()=>localStorage.removeItem('hq1pinlock'));await app.click('[data-a=pass]');await pin('1234');check('the right PIN opens it with no homework done',await canPlay()&&/lifted the limits/.test(await T('#brkCard')));
 await app.click('[data-a=play]');let g=await game();check('the game shows no limits',await g.evaluate(()=>GAME.G.gate)==='open'&&/No limits today/.test(await g.textContent('#time')));
 await g.evaluate(()=>{for(let i=0;i<25*60;i++)GAME.clock(1);GAME.checkGate()});check('25 minutes later it is still open',await g.evaluate(()=>GAME.G.gate)==='open');await g.click('#exit');await app.waitForTimeout(200);
 await app.click('#tabs [data-t=progress]');check('it is in Today\'s log',/lifted the game limits/.test(await T('.log')));await toBreak();
 await app.reload();await app.waitForTimeout(700);await toBreak();check('it is kept after a reload',await canPlay());
 await app.evaluate(()=>{localStorage.__skip=864e5});await app.reload();await app.waitForTimeout(700);await toBreak();check('the next day it is locked again',!await canPlay()&&/Homework first/.test(await T('#brkCard')));
 await app.evaluate(()=>{localStorage.__skip=60000});await app.reload();await app.waitForTimeout(900);await toBreak();check('setting the clock back does not bring it back',!await canPlay(),await T('#brkCard'));
 await app.click('[data-a=pass]');await pin('1234');await app.click('[data-a=unpass]');await pin('1234');check('a parent can put the limits back',!await canPlay());
 // from inside the game: the day's minutes run out in play
 await app.evaluate(()=>{const S=HQGAME.save(),n=Date.now(),k=LIMITS.dayKey(n);S.days={...S.days,[k]:{...S.days[k],key:k,events:S.days[k]?.events||[],quests:[{id:'a',subject:'Math',task:'x',chunks:1,done:1,sprints:[{at:n}]}]}};localStorage.fling1=JSON.stringify({k0:{best:9,day:k,played:19*60000}})});
 await toBreak();await app.click('[data-a=play]');g=await game();await g.evaluate(()=>{for(let i=0;i<70;i++)GAME.clock(1);GAME.checkGate()});const btn=()=>g.click('#cardB button:has-text("Parent")');
 check('time is up in the game, with a parent button',/all the play time/.test(await g.textContent('#cardT'))&&/Parent/.test(await g.textContent('#cardB')));
 await btn();check('the PIN box opens over the game',await app.isEnabled('#pinIn')&&await app.evaluate(()=>{const r=document.querySelector('#pinIn').getBoundingClientRect();return document.elementFromPoint(r.x+9,r.y+9)?.id==='pinIn'}));
 await app.click('#pinNo');await app.waitForTimeout(200);check('cancel brings the card back',await g.isVisible('#card')&&await g.evaluate(()=>GAME.G.gate)==='ask');
 await btn();await pin('1234');check('the right PIN lets play go on',!await g.isVisible('#card')&&await g.evaluate(()=>GAME.G.gate==='open'&&!GAME.G.pause)&&/No limits/.test(await g.textContent('#time')));
 if(process.env.SHOT){await g.click('#exit');await app.waitForTimeout(300);await app.screenshot({path:'/tmp/p1.png'});await app.click('[data-a=unpass]');await app.waitForTimeout(200);await pin('1234');await app.waitForTimeout(3500);await app.screenshot({path:'/tmp/p2.png'});await app.click('[data-a=pass]');await app.waitForTimeout(300);await app.screenshot({path:'/tmp/p3.png'})}
 }
 // phones and tablets
 if(part('sizes'))for(const [w,h,n] of [[390,760,'phone'],[844,390,'phone sideways'],[820,1180,'iPad upright'],[1180,820,'iPad'],[320,568,'small phone']]){const c2=await ctx(w,h),q=await open(c2),bad=[];
  for(const m of ['aim','power','fly','shut']){await q.evaluate(m=>{const g=GAME;if(m==='power')g.tap();if(m==='fly'){g.G.angle=42;g.fly();g.advance(1/60)}if(m==='shut')g.setPretend('none');g.render(.1)},m);
   const o=await q.evaluate(m=>{const v=[...document.querySelectorAll(m==='shut'?'#card button':'button,select,#score,#time,#dial,#pw')].filter(e=>e.offsetParent&&(m==='shut'||!e.closest('#card'))).map(e=>[e.id||e.textContent,e.getBoundingClientRect(),e.matches('button,select')]),out=[];v.forEach(([a,r,btn],i)=>{if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push(a+' off screen');if(btn&&(r.width<44||r.height<44))out.push(a+' small');v.forEach(([b,s],j)=>{if(j>i&&r.left<s.right-1&&s.left<r.right-1&&r.top<s.bottom-1&&s.top<r.bottom-1)out.push(a+' over '+b)})});return out},m);if(o.length)bad.push(m,...o)}
  check(n+': every button fits, is big enough and touches no other',!bad.length,bad);await c2.close()}
 check('no errors',!errs.length,errs);check('nothing is loaded from other sites',!outside.length,outside);
 console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
