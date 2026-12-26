// Pigeon catapult game, World 2 on: proof that every level and hidden nest can be reached on basic gear with each bird, and that the puzzles need solving.
// No browser needed. Run one world with: node tests/game-worlds-test.js 2, and add upgrades with: node tests/game-worlds-test.js 2 all, or: 2 nest,portal
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads'),fs=require('fs'),path=require('path');
const S=require('../game/sim.js'),dir=path.join(__dirname,'../game/worlds');
const arg=isMainThread?process.argv[3]||'':workerData,GEAR=arg==='all'?S.UPGRADES:arg==='quirks'?Object.keys(S.QUIRK):arg?arg.split(','):[];if(GEAR.some(k=>!S.UPGRADES.includes(k)))throw Error('no such upgrade: '+arg);
const only=isMainThread?+process.argv[2]:0,WORLDS=fs.readdirSync(dir).filter(f=>/^w\d+\.js$/.test(f)).map(f=>require(path.join(dir,f))).filter(w=>w.id>1&&(!only||w.id===only)).sort((a,b)=>a.id-b.id);
const BIRDS=Object.keys(S.BIRDS||{scrap:1}),P=a=>(a||[]).map(([c,a,b])=>({c,a,b})),find=id=>S.equip(WORLDS.flatMap(w=>w.levels).find(l=>l.id===id),GEAR);
// bigger portals may need to sit a little further in from the edge, as they do in the game
const fit=(L,ps)=>ps.reduce((o,p)=>[...o,S.snap(L,p.c,p.a,p.b,o[0])||p],[]),TOP=GEAR.includes('power')?S.GEAR.power.v:1;
// one shot: turn, portals, and moves made in the air as [after this many portal trips, which portal, where to]
const WIN={ // a set-up that solves each level, and the least share of aims (12-80 degrees, 40-100% power) that must reach the nest
 'w2-1':{turn:-8,min:.03},'w2-2':{p:[[0,1,0],[1,0,.5]],min:.15},'w2-3':{p:[[0,0,-1],[1,0,.4]],min:.04},'w2-4':{p:[[0,0,0],[1,0,0]],min:.12},
 'w2-5':{p:[[0,0,0],[1,0,0]],moves:[[2,1,[2,0,0]]],min:.08},'w2-s1':{min:.08},'w2-s2':{min:.15},
 'w3-1':{p:[[0,0,0],[1,0,0]],min:.1},'w3-2':{p:[[0,0,0],[1,0,1]],min:.06},'w3-3':{min:.02},'w3-4':{p:[[0,0,0],[1,0,2]],min:.06},
 'w3-5':{p:[[0,0,-1.4],[1,0,0]],moves:[[1,0,[2,0,0]]],min:.05},'w3-s1':{min:.05},'w3-s2':{min:.08},
 'w4-1':{turn:12,min:.04},'w4-2':{min:.08},'w4-3':{p:[[0,0,0],[1,-5.2,1.5]],min:.06},'w4-4':{p:[[0,0,0],[1,0,2]],min:.07},
 'w4-5':{p:[[0,0,0],[1,0,0]],moves:[[3,1,[2,0,0]]],min:.1},'w4-s1':{min:.04},'w4-s2':{min:.04},
 'w5-1':{min:.05},'w5-2':{p:[[0,0,0],[1,0,2]],min:.04},'w5-3':{p:[[0,0,0],[1,0,3]],min:.06},'w5-4':{p:[[0,0,0],[1,0,0]],min:.05},
 'w5-5':{p:[[0,0,0],[1,0,0]],moves:[[3,1,[2,0,0]]],min:.08},'w5-s1':{min:.06},'w5-s2':{min:.05},
 'w6-1':{min:.05},'w6-2':{p:[[0,0,0],[1,3.5,-1.9]],min:.06},'w6-3':{p:[[0,0,0],[1,0,2]],min:.05},'w6-4':{min:.04},
 'w6-5':{p:[[0,0,0],[1,0,0]],moves:[[3,1,[2,0,0]]],min:.06},'w6-s1':{min:.06},'w6-s2':{min:.1}};
const CUCKOO={'w2-3':{turn:0,min:.03},'w2-4':{turn:-30,min:.04},'w3-1':{p:[[0,0,0],[1,-4.5,0]],min:.05},'w3-4':{p:[[0,0,0],[1,5,2]],min:.03},'w4-3':{p:[[0,0,0],[1,5.2,1]],min:.04},'w4-4':{p:[[0,0,0],[1,-6.2,-3]],min:.05},'w5-2':{p:[[0,0,0],[1,5,1]],min:.03},'w5-5':{p:[[0,0,0],[2,-3.2,0]],min:.1},'w6-2':{p:[[0,0,0],[1,-4.5,3.6]],min:.04},'w6-4':{turn:-20,min:.03}};
// things that must not work, so there is a puzzle to solve; most is the largest share that may still get lucky
const NOT={'w2-1':[{turn:0,most:.05}],'w2-2':[{p:[],most:.01},{most:.03}],'w2-3':[{p:[],most:.01},{most:.02}],'w2-4':[{p:[],most:.01},{most:.02}],'w2-5':[{p:[[0,0,0],[2,0,0]],most:.03},{p:[[0,0,0],[1,0,0]],most:.01}],
 'w3-1':[{p:[],most:.03},{most:.03}],'w3-2':[{turn:40,p:[],most:.02},{most:.02}],'w3-3':[{turn:20,most:.01}],'w3-4':[{p:[],most:.02},{most:.02}],'w3-5':[{p:[[0,0,-1.4],[1,0,0]],most:.02},{p:[],most:.01}],
 'w4-1':[{turn:0,most:.01}],'w4-2':[{turn:12,most:.01}],'w4-3':[{p:[],most:.01},{most:.02}],'w4-4':[{p:[],most:.01},{most:.02}],'w4-5':[{p:[[0,0,0],[2,0,0]],most:.02},{p:[[0,0,0],[1,0,0]],most:.01}],
 'w5-1':[{turn:20,most:.01}],'w5-2':[{p:[],most:.01},{most:.02}],'w5-3':[{p:[],most:.01},{most:.02}],'w5-4':[{p:[],most:.01},{most:.02}],'w5-5':[{p:[[0,0,0],[2,0,0]],most:.02},{p:[[0,0,0],[1,0,0]],most:.01}],
 'w6-1':[{turn:20,most:.01}],'w6-2':[{p:[],most:.01},{most:.02}],'w6-3':[{p:[],most:.01}],'w6-4':[{turn:14,most:.02}],'w6-5':[{p:[[0,0,0],[2,0,0]],most:.02},{p:[[0,0,0],[1,0,0]],most:.01}]};
function sweep(o){const L=find(o.id),p=fit(L,P(o.p||L.portals));let n=0,w=0;for(let power=.4;power<=(o.most===undefined?1:TOP)+.001;power+=o.fine?.03:.1)for(let angle=12;angle<=80;angle+=4){n++;const s=new S.Sim(L,o.p&&!o.p.length?[]:p,o.turn||0,angle,power,o.bird),mv=(o.moves||[]).slice();while(!s.done&&s.t<18){while(mv.length&&s.jumps>=mv[0][0]){const m=mv.shift();s.movePortal(m[1],fit(L,P([m[2]]))[0])}s.step()}if(s.done===o.goal)w++}return {n,w}}
if(!isMainThread){parentPort.on('message',o=>parentPort.postMessage([o,sweep(o)]))}
else{let pass=0,fail=0;const check=(name,ok,info)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok||info===undefined?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++};
 for(const W of WORLDS){const n='world '+W.id+': ',main=W.levels.filter(l=>!l.secret),sec=W.levels.filter(l=>l.secret),ck=main.filter(l=>l.cuckoo);
  check(n+'five main levels and two secret ones, in order',main.length===5&&sec.length===2&&W.levels.every((l,i)=>l.id===`w${W.id}-${i<5?i+1:'s'+(i-4)}`));
  check(n+'two hidden nests, each opening its own secret level',ck.length===2&&ck.map(l=>l.opens).sort().join()===sec.map(l=>l.id).join());
  check(n+'nothing explains the mid-flight move',!W.levels.some(l=>l.mid||/mid-flight|while .* fl(y|ies)/i.test(l.tip)));
  check(n+'every level has a proof here',main.concat(sec).every(l=>WIN[l.id])&&ck.every(l=>CUCKOO[l.id]));
  const bad=[];for(const l of GEAR.length?[]:W.levels){for(const [c,a,b] of l.portals||[]){const q=S.snap(l,c,a,b,null);if(!q||Math.hypot(q.a-a,q.b-b)>.01)bad.push([l.id,c,a,b])}for(const set of [WIN[l.id],CUCKOO[l.id]])for(const [c,a,b] of [...(set&&set.p||[]),...(set&&set.moves||[]).map(m=>m[2])]){const q=S.snap(l,c,a,b,null);if(!q||Math.hypot(q.a-a,q.b-b)>.01)bad.push([l.id,'proof',c,a,b])}}
  check(n+'starting portals and solutions are on cork and in reach',!bad.length,bad)}
 const jobs=[];for(const W of WORLDS)for(const l of W.levels){for(const bird of BIRDS){if(WIN[l.id])jobs.push({id:l.id,bird,goal:'nest',...WIN[l.id],name:`${l.id} ${l.name}: ${bird} reaches the nest`});if(CUCKOO[l.id])jobs.push({id:l.id,bird,goal:'cuckoo',...CUCKOO[l.id],name:`${l.id} ${l.name}: ${bird} reaches the hidden nest`});}
  (NOT[l.id]||[]).forEach((o,i)=>jobs.push({id:l.id,bird:'scrap',goal:'nest',...o,name:`${l.id} ${l.name}: not solved without the trick, set-up ${i+1}`}))}
 // with upgrades on, a hidden nest may get harder to find, but never out of reach, and more luck is allowed than on basic gear
 const need=o=>GEAR.length&&o.goal==='cuckoo'?Math.min(o.min,.03):o.min;
 let next=0,left=jobs.length;const crew=[];for(let k=0;k<4;k++){const w=new Worker(__filename,{workerData:arg});crew.push(w);const go=()=>next<jobs.length?w.postMessage(jobs[next++]):0;
  w.on('message',([o,r])=>{const s=r.w/r.n;
   // a few coarse steps can miss a bird's winning aims by chance, so a shortfall is measured again in finer ones before it counts
   if(o.min!==undefined&&s<need(o)&&!o.fine){jobs.push({...o,fine:true});return go()}
   check(`${o.name} (${r.w} of ${r.n} aims)`,o.min!==undefined?s>=need(o):s<=(GEAR.length?.15:o.most),[r,s]);if(!--left){console.log(`\n${pass} passed, ${fail} failed`);process.exitCode=fail?1:0;crew.forEach(c=>c.terminate())}go()});go()}}
