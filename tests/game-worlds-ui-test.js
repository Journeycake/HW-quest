// Pigeon catapult game, World 2 on, in a browser at iPad size: the world menu, each place's look, and one level of each world played by touch. One world: add its number.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),PORT=8868,shots=process.env.SHOTS;
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(PORT);
const choose=async(p,k)=>{await p.click('#bird');await p.click(`[data-b=${k}]`)};
let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
// the last level of each world, won with a portal tapped into place in the air: [portals, turn, angle, power, trips before the tap, cork tapped, which portal it moves]
const PLAY={2:[[[0,0,0],[1,0,0]],0,40,58,2,[2,0,0],1],
 3:[[[0,0,-1.4],[1,0,0]],0,55,70,1,[2,0,0],0],
 4:[[[0,0,0],[1,0,0]],0,60,50,3,[2,0,0],1],
 5:[[[0,0,0],[1,0,0]],0,40,50,3,[2,0,0],1],
 6:[[[0,0,0],[1,0,0]],0,40,50,3,[2,0,0],1]};
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1180,height:740},hasTouch:true});await c.route('https://fonts.g**',r=>r.abort());const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&errs.push(m.text()));
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto(`http://localhost:${PORT}/game/index.html`);await p.waitForFunction(()=>window.GAME);
 const only=+process.argv[2];const settle=async()=>{await p.waitForTimeout(80);await p.evaluate(()=>{for(let i=0;i<6;i++)GAME.VIEW.draw(GAME.view(),.4);GAME.render(1/60)})},pic=n=>shots?p.screenshot({path:`${shots}/${n}.jpg`,type:'jpeg',quality:85}):0;
 const worlds=await p.evaluate(()=>WORLDS.map(w=>({id:w.id,name:w.name})));
 check('the world menu lists every world',await p.isVisible('#world')&&(await p.$$eval('#world option',o=>o.map(e=>e.textContent))).every((t,i)=>t===`World ${worlds[i].id}: ${worlds[i].name}`));
 for(const w of worlds.slice(1).filter(w=>!only||w.id===only)){const n='world '+w.id+': ';await p.selectOption('#world',String(w.id));await settle();
  check(n+'the menu opens its first level',await p.evaluate(()=>GAME.G.level.id)===`w${w.id}-1`);
  const draws=id=>p.evaluate(id=>LEVELS.filter(l=>l.world===id).map(l=>{GAME.load(LEVELS.indexOf(l));GAME.VIEW.draw(GAME.view(),.4);const i=GAME.VIEW.info();return {id:l.id,calls:i.calls,tris:i.tris}}),id);const r=await draws(w.id),base=await draws(1),most=(a,k)=>Math.max(...a.map(q=>q[k]));
  check(n+'every level draws, with no more work for an iPad than World 1',r.every(q=>q.calls>20)&&most(r,'calls')<=most(base,'calls')*1.1&&most(r,'tris')<=most(base,'tris')*1.25,{r,base});
  if(shots)for(const q of r){await p.evaluate(id=>GAME.load(LEVELS.findIndex(l=>l.id===id)),q.id);await settle();await pic(q.id)}
  const [ports,turn,angle,power,trips,cork,sel]=PLAY[w.id];
  await p.evaluate(([id,ports,turn,angle,power,sel])=>{GAME.load(LEVELS.findIndex(l=>l.id===id));const G=GAME.G;ports.forEach(([c,a,b],i)=>GAME.place(i,{c,a,b}));G.sel=sel;G.turn=turn;G.angle=angle;G.power=power;GAME.launch()},[`w${w.id}-5`,ports,turn,angle,power,sel]);
  const got=await p.evaluate(n=>{let k=0;while(!(GAME.G.sim&&GAME.G.sim.jumps>=n)&&k++<900){GAME.advance(1/60);if(k%6===0)GAME.VIEW.draw(GAME.view(),.1)}GAME.render(1/60);return GAME.G.sim&&GAME.G.sim.jumps},trips);check(n+'the last level: he goes through the portals',got===trips,got);
  await p.evaluate(()=>{for(let i=0;i<24;i++){GAME.advance(1/60);GAME.VIEW.draw(GAME.view(),1/60)}GAME.render(1/60)});await pic(`w${w.id}-tap`);
  const at=await p.evaluate(([c,a,b])=>{const f=SIM.frame(GAME.G.level,{c,a,b}),q=GAME.VIEW.toScreen(f.o),r=document.querySelector('#cv').getBoundingClientRect();return [q[0]+r.left,q[1]+r.top]},cork);
  check(n+'the cork to tap is on screen',at[0]>40&&at[0]<1140&&at[1]>110&&at[1]<640,at);await p.touchscreen.tap(...at);await p.evaluate(()=>{let k=0;while(GAME.G.phase==='fly'&&k++<1200){GAME.advance(1/60);if(k%20===0)GAME.VIEW.draw(GAME.view(),1/3)}GAME.render(1/60)});
  check(n+'one tap in the air sends him to the nest',await p.evaluate(()=>GAME.G.phase)==='won',[at,await p.evaluate(()=>[GAME.G.phase,GAME.G.sim&&GAME.G.sim.mid()])]);await pic(`w${w.id}-won`)}
 // every other bird is picked by hand and wins the last level of each world, moving the portal in the air
 const birds=(await p.evaluate(()=>Object.keys(SIM.BIRDS))).filter(k=>k!=='scrap');
 for(const w of worlds.slice(1).filter(w=>!only||w.id===only))for(const bird of birds){const [ports,turn,,,trips,cork,sel]=PLAY[w.id];await p.selectOption('#world',String(w.id));await choose(p,bird);
  // an aim whose neighbours win too, so a frame's difference in timing can't spoil it
  const aim=await p.evaluate(([id,bird,ports,turn,trips,[c,a,b],sel])=>{const i=LEVELS.findIndex(l=>l.id===id),L=LEVELS[i],P=ports.map(([c,a,b])=>({c,a,b})),memo={},win=(an,pw)=>memo[an+','+pw]??=(()=>{const s=new SIM.Sim(L,P,turn,an,pw/100,bird);let m=false;while(!s.done&&s.t<18){if(!m&&s.jumps>=trips){m=true;s.movePortal(sel,{c,a,b})}s.step()}return s.done==='nest'})();
   let best=null,most=0;for(let an=20;an<=76;an+=4)for(let pw=44;pw<=96;pw+=4)if(win(an,pw)){const n=[[0,1],[0,-1],[1,0],[-1,0]].filter(([x,y])=>win(an+x,pw+y)).length;if(n>most){most=n;best=[an,pw];if(n===4)return best}}return best},[`w${w.id}-5`,bird,ports,turn,trips,cork,sel]);
  const r=aim&&await p.evaluate(([id,ports,turn,aim,trips,[c,a,b],sel])=>{GAME.load(LEVELS.findIndex(l=>l.id===id));const G=GAME.G;ports.forEach(([c,a,b],i)=>GAME.place(i,{c,a,b}));G.turn=turn;[G.angle,G.power]=aim;GAME.launch();let k=0,m=false;while(G.phase!=='won'&&G.phase!=='down'&&k++<1300){GAME.advance(1/60);if(!m&&G.sim&&G.sim.jumps>=trips){m=true;GAME.place(sel,{c,a,b})}if(k%20===0)GAME.VIEW.draw(GAME.view(),1/3)}GAME.render(1/60);return [G.bird,G.phase]},[`w${w.id}-5`,ports,turn,aim,trips,cork,sel]);
  check(`world ${w.id}: ${bird} can be picked and wins the last level`,r&&r[0]===bird&&r[1]==='won',[aim,r]);if(shots)await settle();await pic(`w${w.id}-${bird}`)}
 await p.evaluate(()=>GAME.load(0));await choose(p,'scrap');
 await p.selectOption('#world','1');await settle();await pic('w1-after');check('going back to World 1 works',await p.evaluate(()=>GAME.G.level.id)==='w1-1');
 check('no script errors',!errs.length,errs);console.log(`\n${pass} passed, ${fail} failed`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
