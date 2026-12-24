// Pigeon catapult game: what each upgrade does, and that basic gear is untouched. No browser needed.
// Whether levels can still be won with upgrades is checked by game-sim-test.js and game-worlds-test.js, given the upgrade names.
const S=require('../game/sim.js'),ALL=require('../game/levels.js');
let pass=0,fail=0;const check=(name,ok,info)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++};
const EVERY=Object.keys(S.GEAR),BIRDS=Object.keys(S.BIRDS),P=a=>(a||[]).map(([c,a,b])=>({c,a,b}));
const fly=(L,turn,angle,power,bird,p)=>{const s=new S.Sim(L,p||P(L.portals),turn,angle,power,bird);while(!s.done&&s.t<16)s.step();return s},where=s=>JSON.stringify([s.t,s.done,s.b.map(q=>q.p)]);
{const bad=[];for(const l of ALL)for(const bird of BIRDS)for(const g of [[],['power'],['reach']])if(where(fly(l,5,50,.7,bird))!==where(fly(S.equip(l,g),5,50,.7,bird)))bad.push([l.id,bird,g]);check('basic gear, a stronger catapult and longer reach never change a shot that was already possible',!bad.length,bad)}
{const before=JSON.stringify(ALL);ALL.forEach(l=>S.equip(l,EVERY));check('putting upgrades on never changes the level itself',JSON.stringify(ALL)===before)}
{const L={solids:[[-50,-5,-50,200,0,50,'roof']],nest:[150,0,45]},far=(g,p)=>{const s=new S.Sim(S.equip(L,g),[],0,45,p);let x=0;while(!s.done&&!x){s.step();if(s.t>.3&&s.mid()[1]<1)x=s.mid()[0]}return x};
 const a=far([],1),b=far(['power'],S.GEAR.power.v);check('the stronger catapult throws at least 30% farther at full power',b>a*1.3&&b<a*2,[a,b]);
 const up=(g,b)=>{const s=new S.Sim(S.equip(L,g),[],0,60,.8,b);let down=false,top=0;while(!s.done&&s.t<20){s.step();const y=s.mid()[1];if(!down)down=s.t>.5&&y<1.2&&s.vel()[1]>0;else top=Math.max(top,y)}return top-.6};
 const o=BIRDS.map(b=>[b,up([],b),up(['bounce'],b)]);check('the bouncier bird springs higher, whichever bird it is, but not wildly',o.every(([,x,y])=>y>x+.4&&y<6.5),o)}
{const bad=[];let n=0;for(const l of ALL){const L=S.equip(l,EVERY);for(const c of L.cork)if(c.hr<L.hole||c.hu<L.hole)bad.push([l.id,'cork too small']);
  const ps=P(L.portals).reduce((o,p)=>[...o,S.snap(L,p.c,p.a,p.b,o[0])],[]);if(ps.some(p=>!p))bad.push([l.id,'no room']);else if(ps.length===2&&ps[0].c===ps[1].c&&Math.hypot(ps[0].a-ps[1].a,ps[0].b-ps[1].b)<L.hole*2)bad.push([l.id,'overlap']);n+=ps.length}
 check('bigger portals fit on every cork patch, apart from each other',!bad.length&&n>30,[n,bad])}
{const bad=[];for(const l of ALL){const L=S.equip(l,['nest']);for(const c of L.cans){const q=S.thing(c),r=Math.hypot(q.p[0]-l.nest[0],q.p[2]-l.nest[2]);if(q.kind!=='pane'&&r<L.nestR+.3&&c[1]<l.nest[1]+.7&&q.p[1]+q.r>l.nest[1])bad.push([l.id,'inside',...c]);
   const under=l.solids.some(s=>Math.abs(s[4]-c[1])<.06&&q.p[0]>s[0]-.05&&q.p[0]<s[3]+.05&&q.p[2]>s[2]-.05&&q.p[2]<s[5]+.05)||L.cans.some(d=>d!==c&&d[1]<c[1]&&Math.hypot(d[0]-c[0],d[2]-c[2])<.8&&c[1]-d[1]<1.05);
   if(q.kind!=='pane'&&!under&&!(l.secret&&q.kind==='small'))bad.push([l.id,'floating',...c])}if(L.cans.length<l.cans.length/2)bad.push([l.id,'lost too many',l.cans.length-L.cans.length])}
 check('nothing sits in the bigger nest, and nothing is left hanging in mid-air',!bad.length,bad)}
{const at=id=>ALL.find(l=>l.id===id),L=at('w1-2');check('longer reach opens the far cork in World 1 level 2',S.snap(L,2,0,0,null)===null&&!!S.snap(S.equip(L,['reach']),2,0,0,null));
 const N=S.equip(at('w1-2'),EVERY);check('the hidden nest stays its own size',new S.Sim(N,[],0,45,.5).nests.map(n=>n.r).join()===[S.GEAR.nest.v,S.CUCKOO].join())}
console.log(`\n${pass} passed, ${fail} failed`);process.exitCode=fail?1:0;
