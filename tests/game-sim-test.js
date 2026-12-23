// Pigeon catapult game, World 1: physics rules and proof that every level can be won. No browser needed.
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads');
const S=require('../game/sim.js'),ALL=require('../game/levels.js'),LV=ALL.filter(l=>l.world===1),at=id=>LV.findIndex(l=>l.id===id);const {v3}=S;
const P=a=>a.map(([c,a,b])=>({c,a,b}));
// fly one shot; after `loops` portal trips move the moon portal to `to`, the way a player would
function shot(L,p,turn,angle,power,loops,to){const s=new S.Sim(L,P(p),turn,angle,power);let moved=false;while(!s.done&&s.t<(L.grav?30:16)){if(loops&&!moved&&s.jumps>=loops){moved=true;s.movePortal(1,to)}s.step()}return s}
function sweep(o){const L=LV[o.level];let n=0,w=0;for(let power=.4;power<=1.001;power+=.06)for(let angle=12;angle<=80;angle+=4){n++;if(shot(L,o.p,o.turn||0,angle,power,o.loops,o.to).done===(o.want||'nest'))w++}return {n,w}}
const D={c:2,a:0,b:0};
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
 {name:'level 4: the moon portal low and to the side finds the cuckoo nest',level:3,p:[[0,0,0],[1,-1.9,-1.5]],want:'cuckoo',ok:r=>r.w/r.n>.1},
 {name:'level 4: neither the start nor the winning set-up finds it by accident',level:3,p:LV[3].portals,want:'cuckoo',ok:r=>r.w===0},
 {name:'level 4: the same, with the moon portal high',level:3,p:[[0,0,0],[1,0,3.4]],want:'cuckoo',ok:r=>r.w===0},
 {name:'secret level Jelly roof can be won',level:at('w1-s1'),p:[],ok:r=>r.w/r.n>.08},
 {name:'secret level Featherweight can be won',level:at('w1-s2'),p:[],ok:r=>r.w/r.n>.08},
 {name:'level 5 is won by looping, then moving the moon portal',level:4,p:[[0,0,0],[1,0,0]],loops:4,to:D,ok:r=>r.w/r.n>.15}];
if(!isMainThread){parentPort.on('message',i=>parentPort.postMessage([i,sweep(JOBS[i])]))}
else{let pass=0,fail=0;const check=(name,ok,info)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++};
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
 let next=0,left=JOBS.length;for(let k=0;k<Math.min(4,JOBS.length);k++){const w=new Worker(__filename);const go=()=>next<JOBS.length?w.postMessage(next++):w.terminate();w.on('message',([i,r])=>{check(JOBS[i].name+` (${r.w} of ${r.n} aims)`,JOBS[i].ok(r),r);if(!--left){console.log(`\n${pass} passed, ${fail} failed`);process.exitCode=fail?1:0}go()});go()}}
