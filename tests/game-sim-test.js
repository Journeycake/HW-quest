// Pigeon catapult game, World 1: physics rules and proof that every level can be won. No browser needed.
// With upgrades: node tests/game-sim-test.js all, or: nest,portal. Then only the levels are flown, not the rules.
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads');
const S=require('../game/sim.js'),ALL=require('../game/levels.js'),LV=ALL.filter(l=>l.world===1),at=id=>LV.findIndex(l=>l.id===id);const {v3}=S;
const arg=isMainThread?process.argv[2]||'':workerData,GEAR=arg==='all'?S.UPGRADES:arg==='quirks'?Object.keys(S.QUIRK):arg?arg.split(','):[],TOP=GEAR.includes('power')?S.GEAR.power.v:1;if(GEAR.some(k=>!S.UPGRADES.includes(k)))throw Error('no such upgrade: '+arg);
const fit=(L,ps)=>ps.reduce((o,p)=>[...o,S.snap(L,p.c,p.a,p.b,o[0])||p],[]);
const P=a=>a.map(([c,a,b])=>({c,a,b}));
// fly one shot; after `loops` portal trips move the moon portal to `to`, the way a player would
function shot(L,p,turn,angle,power,loops,to,bird){const s=new S.Sim(L,P(p),turn,angle,power,bird);let moved=false;while(!s.done&&s.t<(L.grav?30:16)){if(loops&&!moved&&s.jumps>=loops){moved=true;s.movePortal(1,to)}s.step()}return s}
function sweep(o,bird){const L=S.equip(LV[o.level],GEAR),p=fit(L,P(o.p)).map(q=>[q.c,q.a,q.b]),most=/not won|by accident/.test(o.name);let n=0,w=0;for(let power=.4;power<=(most?TOP:1)+.001;power+=.06)for(let angle=12;angle<=80;angle+=4){n++;if(shot(L,p,o.turn||0,angle,power,o.loops,o.to,bird).done===(o.want||'nest'))w++}return {n,w}}
const D={c:2,a:0,b:0};
// every bird after Scrap: the quirks work, stay small, and never pull anyone apart
function birds(check){const flat={solids:[[-50,-5,-50,50,0,50,'roof']],nest:[45,0,45]};
 const rebound=bird=>{const s=new S.Sim(flat,[],0,60,.8,bird);let down=false,top=0;while(!s.done&&s.t<20){s.step();const y=s.mid()[1];if(!down)down=s.t>.5&&y<1.2&&s.vel()[1]>0;else top=Math.max(top,y)}return top-.6};
 const h={};for(const b of Object.keys(S.BIRDS))h[b]=rebound(b);check('Mop bounces at least three times as high as Dumpling, but not wildly',h.mop>Math.max(1.5,h.dumpling*3)&&h.mop<5,h);
 {const s=new S.Sim(flat,[],0,45,.6,'scrap');let hops=0,at=null,top=0,far=0;while(!s.done&&s.t<30){s.step();const c=s.mid();for(const q of s.hits)if(q.on==='huff'){hops++;at=at||c}s.hits.length=0;if(at){top=Math.max(top,c[1]-at[1]);far=Math.max(far,Math.hypot(c[0]-at[0],c[2]-at[2]))}}check('Scrap stamps twice when he stops short, straight up, then settles',hops===2&&top>.6&&far<1&&s.done==='still',[hops,top,far,s.done])
  const n=shot(LV[0],[],11,54,.75,0,null,'scrap');check('and never in the nest',n.done==='nest'&&n.huffs===0,[n.done,n.huffs])}
 let caught=0,held=0,free=0;for(let power=.4;power<=1;power+=.06)for(let angle=12;angle<=80;angle+=4){const s=shot(LV[0],[],7,angle,power,0,null,'noodle');if(s.hooked){caught++;if(s.done==='nest')held++}else if(s.done==='nest')free++}
 check('Noodle hooks the nest now and then, and it pulls him in',caught>=5&&held/caught>.8,[caught,held]);check('Noodle wins far more by aim than by his hook',free>held*3,[free,held]);
// things to knock over
// windows sit in a gap in a wall and everything else stands on something. Only the small ones of the secret levels may float
{const bad=[];for(const l of ALL)for(const c of l.cans){const q=S.thing(c),under=(p,m)=>l.solids.some(s=>Math.abs(s[4]-c[1])<.06&&p[0]>s[0]-m&&p[0]<s[3]+m&&p[2]>s[2]-m&&p[2]<s[5]+m);
 if(q.kind==='pane'){const y=c[1]+q.hh,side=z=>l.solids.some(s=>s[0]<c[0]&&s[3]>c[0]&&s[1]<y&&s[4]>y&&z>s[2]&&z<s[5]);if(!under(q.p,0)||!side(c[2]-q.hw-.2)||!side(c[2]+q.hw+.2))bad.push([l.id,...c])}
 else if(!under(q.p,.05)&&!l.cans.some(d=>d!==c&&d[1]<c[1]&&Math.hypot(d[0]-c[0],d[2]-c[2])<.8&&c[1]-d[1]<1.05)&&!(l.secret&&q.kind==='small'))bad.push([l.id,...c])}
 check('every window is in a wall, and nothing hangs in mid-air',!bad.length,bad.slice(0,8))}
for(const l of LV)check(l.id+' has things to knock over, a window that breaks and pies',l.cans.length>=12&&l.cans.some(c=>c[3]==='pane')&&l.cans.some(c=>c[3]==='pie')&&l.cans.some(c=>c[3]==='big'||c[3]==='pot'),l.cans.length);
{const field=cans=>({solids:[[-9,-3,-9,60,0,9,'roof']],nest:[50,0,0],cans}),fly=(cans,bird)=>{const s=new S.Sim(field(cans),[],0,20,.7,bird),broke=[];let sp=0;while(!s.done&&s.t<12){s.step();broke.push(...s.hits.filter(h=>h.on==='smash').map(h=>h.what));s.hits.length=0;if(!sp&&s.mid()[0]>9.6)sp=Math.hypot(...s.vel())}return {s,sp,broke}};
 for(const bird of Object.keys(S.BIRDS)){const free=fly([],bird).sp,win=fly([[8,2,0,'pane']],bird),wall=fly([0,1,2].map(y=>[8,y+(bird==='major'?1:0),0,'big']),bird);
  check(bird+' smashes a window and loses some speed, but flies on',win.broke.join()==='pane'&&win.s.cans[0].gone&&win.sp<free*.9&&win.sp>free*.5,[free,win.sp,win.broke]);
  check(bird+' is slowed by a stack of heavy things, and it topples',wall.sp>0&&wall.sp<free*.95&&wall.s.cans.every(c=>c.wake),[free,wall.sp])}
 const still=new S.Sim(field([[8,6,3,'pot'],[9,6,-3,'pane'],[10,0,5,'bottle']]),[],0,20,.7);while(!still.done&&still.t<12)still.step();check('nothing falls or breaks by itself',still.cans.every(c=>!c.wake&&!c.gone))}
 {const s=new S.Sim(LV[0],[],7,48,.64,'noodle');let up=0;while(!s.done&&s.t<16){s.step();if(s.grip)up+=S.DT}check('he dangles for a moment before he twangs in',s.done==='nest'&&up>.5&&up<1,[s.done,up])}
 // how far and how long each one goes after touching down, and how long the fall takes
 const run={};for(const b of Object.keys(S.BIRDS)){const s=new S.Sim({...flat,solids:[[-50,-5,-50,200,0,50,'roof']]},[],0,60,.8,b);let top=0,down=0,x=0;while(!s.done&&s.t<30){s.step();const m=s.mid();if(!top&&s.t>.2&&s.vel()[1]<0)top=s.t;if(top&&!down&&m[1]<1.3){down=s.t;x=m[0]}}run[b]={roll:s.mid()[0]-x,fall:down-top,after:s.t-down,done:s.done}}
 check('Dumpling rolls farther than Scrap, then stops by himself',run.dumpling.roll>run.scrap.roll*2.5&&run.dumpling.after<12&&run.dumpling.done==='still',run);
 {const s=new S.Sim({...flat,solids:[[-50,-5,-50,200,0,50,'roof']]},[],0,45,.6,'dumpling');let up=0,turns=0;while(!s.done&&s.t<30){s.step();if(s.t>2.2&&s.t<4){const y=s.b[0].p[1]-s.b[1].p[1];if(up&&Math.sign(y)!==up)turns++;up=Math.sign(y)}}check('and he really turns over as he goes',turns>=2,turns)}
 check('Duchess falls clearly slower than Scrap',run.duchess.fall>run.scrap.fall*1.15&&run.duchess.fall<run.scrap.fall*1.6,run);
 {const L={solids:[[20,-9,-9,21,20,9,'roof']],nest:[45,0,45],range:40,cork:[{o:[20,6,0],n:[-1,0,0],u:[0,1,0],hr:6,hu:6},{o:[20,6,0],n:[-1,0,0],u:[0,1,0],hr:6,hu:6}]},inn=b=>{let n=0;for(let t=0;t<=12;t+=.5){const s=new S.Sim(L,P([[0,0,0],[1,-4,3]]),t,45,.95,b);while(!s.done&&s.t<4&&!s.jumps)s.step();if(s.jumps)n++}return n},z=inn('zip'),c=inn('scrap');check('a portal catches Zip from farther away than Scrap',z>c&&z<c*2,[z,c])}
 // a gap 1.2 wide in a wall, flown at from a little to the side of straight ahead
 {const L={solids:[[-50,-5,-50,90,0,50,'roof'],[9,0,-20,10,30,-.6,'roof'],[9,0,.6,10,30,20,'roof']],nest:[80,0,45]},thru=b=>{let n=0;for(let t=-6;t<=6;t+=.5)for(const a of [25,35,45]){const s=new S.Sim(L,[],t,a,.8,b);while(!s.done&&s.t<4&&s.mid()[0]<10.6)s.step();if(s.mid()[0]>=10.6)n++}return n},p=thru('pip'),c=thru('scrap');check('Pip slips through a narrow gap more often than Scrap',p>c*1.2,[p,c])}
 check('Boots stops much sooner than Scrap',run.boots.roll<run.scrap.roll*.65&&run.boots.after<run.scrap.after,run);
 {const go=(t,a,p)=>{const s=new S.Sim(flat,[],t,a,p,'major');let n=0,early=false;while(!s.done&&s.t<20){s.step();for(const h of s.hits)if(h.on==='puff'){n++;if(s.touched)early=true}s.hits.length=0}return [n,early]},r=[go(0,60,.8),go(9,40,.6),go(0,75,1)];check('Major puffs once in every flight, before he touches anything',r.every(([n,e])=>n===1&&!e),r)}
 for(const b of Object.keys(S.BIRDS).slice(1)){let gap=0,ok=true;for(const [t,a,p] of [[11,54,.75],[0,40,1],[-20,70,.8],[30,20,.9]]){const s=new S.Sim(LV[0],[],t,a,p,b);while(!s.done&&s.t<15){s.step();const c=s.mid();for(const q of s.b){gap=Math.max(gap,v3.len(v3.sub(q.p,c)));ok=ok&&q.p.every(Number.isFinite)}}}check(b+': nothing ever stretches off him',ok&&gap<2.6,gap)
  const x=shot(LV[4],[[0,0,0],[1,0,0]],3,45,.75,0,null,b),y=shot(LV[4],[[0,0,0],[1,0,0]],3,45,.75,0,null,b);check(b+': the same aim gives exactly the same flight',x.t===y.t&&JSON.stringify(x.b.map(q=>q.p))===JSON.stringify(y.b.map(q=>q.p)))}}
const JOBS=[
 {name:'level 1 can be won with a turn to the right',level:0,p:[],turn:11,ok:r=>r.w/r.n>.2},
 {name:'level 1 is not won by shooting straight ahead',level:0,p:[],turn:0,ok:r=>r.w/r.n<.02},
 {name:'level 2 is not won with the portals where they start',level:1,p:LV[1].portals,ok:r=>r.w===0},
 {name:'level 2 is won with the moon portal over the nest',level:1,p:[[0,2,.4],[1,-3,0]],ok:r=>r.w/r.n>.12},
 ...[[[0,0,0],[2,0,0]],[[0,0,0],[2,0,1.2]],[[0,1,1],[2,0,1.2]],[[2,0,1],[0,0,0]],[[0,0,0],[1,0,0]]].map((p,i)=>({name:'level 5 is not won without a mid-flight move, set-up '+(i+1),level:4,p,ok:r=>r.w===0})),
 {name:'level 2: the moon portal over the chimney finds the cuckoo nest',level:1,p:[[0,2,.4],[1,3.3,0]],want:'cuckoo',ok:r=>r.w/r.n>.1},
 {name:'level 2: the winning set-up never finds the cuckoo nest by accident',level:1,p:[[0,2,.4],[1,-3,0]],want:'cuckoo',ok:r=>r.w===0},
 {name:'level 3 is not won with the portals where they start',level:2,p:LV[2].portals,ok:r=>r.w===0},
 {name:'level 3 is won with the moon portal higher up the side wall',level:2,p:[[0,0,0],[1,0,0]],ok:r=>r.w/r.n>.08},
 ...[-40,40].map(turn=>({name:'level 3 is not won without portals, turned '+turn,level:2,turn,p:[],ok:r=>r.w===0})),
 {name:'level 4 is not won with the portals where they start',level:3,p:LV[3].portals,ok:r=>r.w===0},
 {name:'level 4 is won with the moon portal high on the wall',level:3,p:[[0,0,0],[1,0,3.4]],ok:r=>r.w/r.n>.1},
 {name:'level 4: the moon portal low and to the side finds the cuckoo nest',level:3,p:[[0,0,0],[1,-1.9,-1.5]],want:'cuckoo',ok:r=>r.w/r.n>.08},
 {name:'level 4: neither the start nor the winning set-up finds it by accident',level:3,p:LV[3].portals,want:'cuckoo',ok:r=>r.w===0},
 {name:'level 4: nor by accident with the moon portal high',level:3,p:[[0,0,0],[1,0,3.4]],want:'cuckoo',ok:r=>r.w===0},
 {name:'secret level Jelly roof can be won',level:at('w1-s1'),p:[],ok:r=>r.w/r.n>.08},
 {name:'secret level Featherweight can be won',level:at('w1-s2'),p:[],ok:r=>r.w/r.n>.08},
 {name:'level 5 is won by looping, then moving the moon portal',level:4,p:[[0,0,0],[1,0,0]],loops:4,to:D,ok:r=>r.w/r.n>.15}];
// Upgrades are there to help, so the limit is looser with them: Zip with every one gets by on about 15% of aims in level 3 without moving a portal.
// With upgrades on, a hidden nest may get harder to find (springy birds hop past it), but never out of reach.
// every check runs with every bird. A quirk may get lucky once in a while (Mop can bounce across the gap in level 5), but never often enough to be the way through
const BIRDS=Object.keys(S.BIRDS),RUNS=JOBS.flatMap(j=>BIRDS.map(bird=>({...j,bird,ok:r=>j.ok(r)||GEAR.length>0&&/finds the cuckoo nest$/.test(j.name)&&r.w/r.n>.01||(bird!=='scrap'||GEAR.length)&&/not won|by accident/.test(j.name)&&r.w/r.n<(GEAR.length?.2:.04)})));
function rules(check){
 const L=LV[4],a=shot(L,[[0,0,0],[1,0,0]],3,45,.75),b=shot(L,[[0,0,0],[1,0,0]],3,45,.75);
 check('the same aim gives exactly the same flight',JSON.stringify(a.b.map(q=>q.p))===JSON.stringify(b.b.map(q=>q.p))&&a.t===b.t);
 {const s=new S.Sim(LV[1],P([[0,2,0],[1,-3,0]]),0,27,.75);let before=0,after=0,out=null;while(!s.done&&!s.jumps){before=v3.len(s.vel());s.step()}after=v3.len(s.vel());out=s.vel();
  check('speed into a portal is speed out',s.jumps===1&&Math.abs(before-after)<1.2,[before,after]);check('he comes out straight, away from the wall',out[1]/after<-.95,out)}
 {let worst=0;for(const [t,an,p] of [[11,54,.75],[0,40,1],[-20,70,.8],[30,20,.9]]){const s=new S.Sim(LV[0],[],t,an,p);while(!s.done&&s.t<15){s.step();const d=v3.len(v3.sub(s.b[0].p,s.b[1].p));worst=Math.max(worst,Math.abs(d-.441))}}check('his springy body squashes but always holds together',worst>.05&&worst<.2,worst)}
 {let lo=9,hi=0,gap=0;for(const [t,an,p] of [[11,54,.75],[0,40,1],[-20,70,.8],[30,20,.9]]){const s=new S.Sim(LV[0],[],t,an,p),I=S.IX;while(!s.done&&s.t<15){s.step();const c=s.b[0].p;const d=v3.len(v3.sub(s.b[I.head].p,s.b[I.rump].p));lo=Math.min(lo,d);hi=Math.max(hi,d);for(const q of s.b)gap=Math.max(gap,v3.len(v3.sub(q.p,c)))}}
  check('his neck flops from folded up to stretched out',lo<.75&&hi>1.35,[lo,hi]);check('nothing ever stretches off him',gap<2.6,gap)}
 {let bad=[];LV.forEach((l,i)=>(l.portals||[]).forEach(([c,x,y])=>{const q=S.snap(l,c,x,y,null);if(!q||Math.hypot(q.a-x,q.b-y)>.01)bad.push([i,c,x,y])}));check('starting portals are on cork and in reach',!bad.length,bad)}
 {const bad=ALL.map(l=>l.world).filter((w,i,a)=>a.indexOf(w)===i).filter(w=>{const k=ALL.filter(l=>l.world===w),sec=k.filter(l=>l.secret).map(l=>l.id).sort(),op=k.filter(l=>l.cuckoo).map(l=>l.opens).sort();return k.length!==7||sec.length!==2||JSON.stringify(sec)!==JSON.stringify(op)});check('every world has 5 levels, 2 secret ones, and 2 cuckoo nests that open them',!bad.length,bad);check('level ids are unique',new Set(ALL.map(l=>l.id)).size===ALL.length)}
 check('the far cork in level 2 is out of reach',S.snap(LV[1],2,0,0,null)===null);
 check('two portals cannot overlap',(()=>{const q=S.snap(LV[1],1,0,0,{c:1,a:0,b:0});return q&&Math.hypot(q.a,q.b)>=S.HOLE*2})());
 {const s=new S.Sim(L,P([[0,0,0],[1,0,0]]),0,36,.8);let ok=true;while(!s.done&&s.t<6){const was=JSON.stringify(s.portals),mid=s.straddling();s.movePortal(1,s.t%1<.5?D:{c:1,a:0,b:0});s.step();if(mid&&s.straddling()&&JSON.stringify(s.portals)!==was&&!s.jumps)ok=false}check('moving portals non-stop never traps or breaks him',ok&&s.b.every(q=>q.p.every(Number.isFinite)))}
 birds(check);}
if(!isMainThread){parentPort.on('message',i=>parentPort.postMessage([i,sweep(RUNS[i],RUNS[i].bird)]))}
else{let pass=0,fail=0;const check=(name,ok,info)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++};
 if(!GEAR.length)rules(check);
 let next=0,left=RUNS.length;for(let k=0;k<Math.min(4,RUNS.length);k++){const w=new Worker(__filename,{workerData:arg});const go=()=>next<RUNS.length?w.postMessage(next++):w.terminate();w.on('message',([i,r])=>{check(RUNS[i].bird+': '+RUNS[i].name+` (${r.w} of ${r.n} aims)`,RUNS[i].ok(r),r);if(!--left){console.log(`\n${pass} passed, ${fail} failed`);process.exitCode=fail?1:0}go()});go()}}
