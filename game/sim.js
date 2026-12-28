// Physics for the pigeon catapult test: no drawing and no page access, so it also runs in Node for tests.
// Each bird is a handful of small balls held at set distances from each other, which is what makes them so floppy.
// Every launch steps at a fixed rate from the same pose, so the same aim always gives the same flight.
(function(root){
const DT=1/120,SUB=4,GRAV=10,VMAX=17,TOP=26,HOLE=1.15,PIVOT=[0,1.1,0],ARM=1.6;
const HOOK={fast:13,reach:2.2,sprung:.9,low:.3,over:1.4,hang:.95,grab:.45}; // top speed he can catch at, how far out (nearer in on bouncy feet, or the upgrades together would solve puzzles for him), how low and how high his body may be, seconds he dangles, how far his neck stretches to reach the edge
const NEST={r:1.55,wall:.4,h:.75}; // inside radius, rim thickness, rim height
const CUCKOO=1.25; // the hidden cuckoo nest is a little smaller
// things to knock over: radius and weight. Birds weigh 10 to 13, so a big one slows them a lot and a small one hardly at all
const THINGS={small:{r:.25,m:.5},big:{r:.5,m:5},// pot: stands on a ledge. It is heavy enough to slow a bird, and it breaks
 pot:{r:.35,m:3,breaks:true},bottle:{r:.25,m:.5,breaks:true},pie:{r:.25,m:.5,breaks:true},pane:{r:.9,m:1,breaks:true,hw:1.2,hh:.9}}; // pane: a window facing the catapult, hw and hh are half its usual width and height. It takes some of a bird's speed as it smashes
// Upgrades. Each one only changes numbers on a copy of the level (see equip), so basic gear always flies exactly the same.
//   power: how far the power dial goes, so every weaker shot stays as it was. bounce: how much speed the whole body keeps on hard ground, the way Mop's does; he gets a little more on top of his own.
//   nest: inside radius of the main nest (never the hidden one). portal: size of a portal's opening. dots: how many aiming dots show the way (16 without it). It is only a help to the eye and never changes a flight.
const GEAR={power:{name:'Stronger catapult',v:1.25},bounce:{name:'Bouncier bird',v:.5,mop:1.15},nest:{name:'Bigger nest',v:1.95},portal:{name:'Bigger portals',v:1.5},dots:{name:'Longer aiming dots',v:36}};
// One more upgrade for each bird: a stronger quirk (the `more` numbers in BIRDS). It only works while that bird is flying.
const QUIRK={scrap:'Angrier stomps',noodle:'Stretchier neck',mop:'Superball fluff',dumpling:'Endless roll',duchess:'Grander tail',zip:'Extra static',pip:'Slippery feathers',boots:'Stickier socks',major:'Extra puff'};
const UPGRADES=[...Object.keys(GEAR),...Object.keys(QUIRK)];
function equip(L,gear){const has=k=>gear.includes(k),E={...L,gear:[...gear],quirks:Object.keys(QUIRK).filter(has),power:has('power')?GEAR.power.v:1,bouncy:has('bounce'),nestR:has('nest')?GEAR.nest.v:NEST.r,hole:has('portal')?GEAR.portal.v:HOLE,dots:has('dots')?GEAR.dots.v:16};
 // a bigger nest takes the place of whatever stood right beside it, and of anything stacked on that
 if(has('nest')&&L.cans){const all=L.cans.map(c=>({c,q:thing(c)})),off=({q})=>Math.hypot(q.p[0]-L.nest[0],q.p[2]-L.nest[2]),out=new Set(all.filter(o=>o.q.kind!=='pane'&&off(o)<E.nestR+NEST.wall+o.q.r&&o.c[1]<L.nest[1]+NEST.h&&o.q.p[1]+o.q.r>L.nest[1]));
  for(let n=-1;n!==out.size;){n=out.size;for(const o of all)if(!out.has(o)&&o.q.kind!=='pane'&&[...out].some(d=>d.c[1]<o.c[1]&&o.c[1]-d.c[1]<1.05&&Math.hypot(d.c[0]-o.c[0],d.c[2]-o.c[2])<.8))out.add(o)}
  E.cans=all.filter(o=>!out.has(o)).map(o=>o.c)}
 return E}
const holeOf=L=>L.hole||HOLE;
const PANE=.8; // the share of his speed a bird keeps
const thing=c=>{const kind=c[3]||'small',{m,breaks}=THINGS[kind],pane=kind==='pane',hw=pane?(c[4]||THINGS.pane.hw*2)/2:0,hh=pane?(c[5]||THINGS.pane.hh*2)/2:0,r=pane?hh:THINGS[kind].r;return {kind,p:[c[0],c[1]+r,c[2]],v:[0,0,0],r,w:1/m,m,rot:0,wake:false,breaks,hw,hh,gone:false}}; // c is [x, y of its underside, z, kind], and a window can add its width and height
const nestsOf=L=>[{p:L.nest,r:L.nestR||NEST.r,win:'nest'},...(L.cuckoo?[{p:L.cuckoo,r:CUCKOO,win:'cuckoo'}]:[])];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const len=a=>Math.hypot(a[0],a[1],a[2]);

/* ---- portals: a portal is {c:cork index, a:across, b:up} measured from the middle of that cork ---- */
function frame(L,p){const k=L.cork[p.c],r=cross(k.u,k.n);return {o:mix(mix(k.o,r,p.a),k.u,p.b),r,u:k.u,n:k.n}}
const inRange=(L,p)=>len(sub(frame(L,p).o,PIVOT))<=L.range+1e-6;
// the closest allowed spot on one cork patch: inside its edges, in reach, not on top of the other portal
function snap(L,c,a,b,other){const k=L.cork[c],R=holeOf(L),ma=Math.max(0,k.hr-R),mb=Math.max(0,k.hu-R),fit=p=>inRange(L,p)&&!(other&&other.c===c&&Math.hypot(other.a-p.a,other.b-p.b)<R*2+.1);
 const first={c,a:Math.max(-ma,Math.min(ma,a)),b:Math.max(-mb,Math.min(mb,b))};if(fit(first))return first;
 let best=null,bd=1e9;for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){const p={c,a:-ma+ma*i/8,b:-mb+mb*j/8},d=Math.hypot(p.a-a,p.b-b);if(d<bd&&fit(p)){bd=d;best=p}}return best}
// rigid move from portal f to portal g: what goes in facing one way comes out facing away from the other wall
function carry(f,g){const vec=v=>{const r=-dot(v,f.r),u=dot(v,f.u),n=-dot(v,f.n);return [g.r[0]*r+g.u[0]*u+g.n[0]*n,g.r[1]*r+g.u[1]*u+g.n[1]*n,g.r[2]*r+g.u[2]*u+g.n[2]*n]};
 return {vec,pt:p=>mix(vec(sub(p,f.o)),g.o,1)}}

/* ---- Scrap: balls in his standing pose, facing +x ---- */
const BALLS={ // position, radius, weight
 chest:[[.2,0,0],.46,3],rump:[[-.24,-.03,0],.42,3],sideL:[[0,.1,-.26],.2,1.5],sideR:[[0,.1,.26],.2,1.5],
 neck:[[.34,.45,0],.16,.4],head:[[.45,.87,0],.33,.9],
 elbowL:[[-.12,.12,-.8],.09,.3],tipL:[[-.34,.06,-1.36],.09,.2],elbowR:[[-.12,.12,.8],.09,.3],tipR:[[-.34,.06,1.36],.09,.2],
 kneeL:[[0,-.57,-.2],.07,.25],footL:[[.05,-.98,-.21],.11,.35],kneeR:[[0,-.57,.2],.07,.25],footR:[[.05,-.98,.21],.11,.35]};
// the last number is how springy the link is: 1 is a stick, small numbers stretch and snap back like elastic
const RODS=[['chest','rump',.022],['chest','sideL',.12],['chest','sideR',.12],['rump','sideL',.12],['rump','sideR',.12],['sideL','sideR',.12],['chest','neck',.035],['neck','head',.012],
 ['sideL','elbowL',.05],['elbowL','tipL',.02],['sideR','elbowR',.05],['elbowR','tipR',.02],['sideL','kneeL',.05],['kneeL','footL',.02],['sideR','kneeR',.05],['kneeR','footR',.02]]
;
const WIND=[['head',2.6,0],['tipL',5,1],['tipR',5,2.3],['footL',4,3.1],['footR',4,4.2]]; // who trails, how much, and when each one flutters
const STRETCH=1.6; // no link may ever get longer than this many times its length
const KEEP=[['chest','rump',.27],['head','rump',.62],['head','chest',.5],['neck','rump',.36],['neck','chest',.3],['kneeL','chest',.4],['kneeL','rump',.4],['kneeR','chest',.4],['kneeR','rump',.4],['footL','rump',.44],['footR','rump',.44],['tipL','chest',.45],['tipR','chest',.45],['footL','footR',.2]] // closest these may get
;
/* ---- Noodle: a small round body under a neck as long as the rest of him ---- */
const NOODLE={
 chest:[[.13,0,0],.36,2.6],rump:[[-.17,-.02,0],.34,2.6],sideL:[[0,.05,-.2],.17,1.3],sideR:[[0,.05,.2],.17,1.3],
 neck:[[.2,.34,0],.16,.4],neck2:[[.22,.62,0],.16,.35],neck3:[[.22,.9,0],.16,.35],head:[[.27,1.24,0],.29,.7],
 elbowL:[[-.06,.06,-.5],.08,.25],tipL:[[-.18,.02,-.82],.08,.2],elbowR:[[-.06,.06,.5],.08,.25],tipR:[[-.18,.02,.82],.08,.2],
 kneeL:[[0,-.55,-.14],.07,.25],footL:[[.05,-.96,-.15],.11,.35],kneeR:[[0,-.55,.14],.07,.25],footR:[[.05,-.96,.15],.11,.35]};
const NOODLE_RODS=[['chest','rump',.022],['chest','sideL',.12],['chest','sideR',.12],['rump','sideL',.12],['rump','sideR',.12],['sideL','sideR',.12],
 ['chest','neck',.05],['neck','neck2',.03],['neck2','neck3',.022],['neck3','head',.016],['chest','neck2',.004],['neck','neck3',.004],['neck2','head',.004],
 ['sideL','elbowL',.05],['elbowL','tipL',.03],['sideR','elbowR',.05],['elbowR','tipR',.03],['sideL','kneeL',.05],['kneeL','footL',.02],['sideR','kneeR',.05],['kneeR','footR',.02]];
/* ---- Mop: one fat ball of fluff, with stubs for wings and two stick legs ---- */
const MOP={
 chest:[[.09,0,0],.56,3.2],rump:[[-.09,0,0],.56,3.2],sideL:[[0,0,-.12],.52,1.6],sideR:[[0,0,.12],.52,1.6],
 tipL:[[.04,.08,-.74],.13,.2],tipR:[[.04,.08,.74],.13,.2],
 kneeL:[[0,-.66,-.18],.07,.2],footL:[[.05,-.96,-.19],.11,.3],kneeR:[[0,-.66,.18],.07,.2],footR:[[.05,-.96,.19],.11,.3]};
const MOP_RODS=[['chest','rump',.12],['chest','sideL',.12],['chest','sideR',.12],['rump','sideL',.12],['rump','sideR',.12],['sideL','sideR',.12],
 ['sideL','tipL',.05],['sideR','tipR',.05],['sideL','kneeL',.05],['kneeL','footL',.02],['sideR','kneeR',.05],['kneeR','footR',.02]];
/* ---- Dumpling: a heavy round bun on very short legs ---- */
const DUMPLING={
 chest:[[.07,0,0],.63,4],rump:[[-.07,0,0],.63,4],sideL:[[0,0,-.1],.6,2],sideR:[[0,0,.1],.6,2],
 tipL:[[0,.06,-.82],.12,.2],tipR:[[0,.06,.82],.12,.2],
 kneeL:[[.04,-.68,-.22],.07,.2],footL:[[.08,-.84,-.23],.11,.3],kneeR:[[.04,-.68,.22],.07,.2],footR:[[.08,-.84,.23],.11,.3]};
/* ---- Duchess: built like Scrap but slimmer, with a fan held up behind her ---- */
const DUCHESS={
 chest:[[.17,0,0],.42,2.8],rump:[[-.2,-.02,0],.38,2.8],sideL:[[0,.08,-.23],.19,1.4],sideR:[[0,.08,.23],.19,1.4],
 neck:[[.2,.43,0],.16,.4],head:[[.24,.83,0],.28,.8],tail:[[-.42,.62,0],.12,.25],
 elbowL:[[-.06,.1,-.56],.08,.25],tipL:[[-.18,.04,-.92],.08,.2],elbowR:[[-.06,.1,.56],.08,.25],tipR:[[-.18,.04,.92],.08,.2],
 kneeL:[[0,-.56,-.16],.07,.25],footL:[[.05,-.97,-.17],.11,.35],kneeR:[[0,-.56,.16],.07,.25],footR:[[.05,-.97,.17],.11,.35]};
const DUCHESS_RODS=[...RODS,['rump','tail',.05],['chest','tail',.01],['sideL','tail',.012],['sideR','tail',.012]];
/* ---- Zip: a small frizzy ball on long legs ---- */
const ZIP={
 chest:[[.08,0,0],.48,2.8],rump:[[-.08,0,0],.48,2.8],sideL:[[0,0,-.1],.45,1.4],sideR:[[0,0,.1],.45,1.4],
 tipL:[[.03,.04,-.68],.12,.2],tipR:[[.03,.04,.68],.12,.2],
 kneeL:[[0,-.6,-.15],.07,.2],footL:[[.05,-.98,-.16],.11,.3],kneeR:[[0,-.6,.15],.07,.2],footR:[[.05,-.98,.16],.11,.3]};
/* ---- Pip: hardly any body, under a head that is bigger than the rest of him ---- */
const PIP={
 chest:[[.05,0,0],.27,2.2],rump:[[-.06,-.02,0],.27,2.2],sideL:[[0,0,-.08],.22,1.1],sideR:[[0,0,.08],.22,1.1],head:[[.05,.5,0],.35,1.6],
 tipL:[[-.03,.02,-.44],.08,.2],tipR:[[-.03,.02,.44],.08,.2],
 kneeL:[[0,-.33,-.09],.06,.2],footL:[[.04,-.5,-.1],.09,.3],kneeR:[[0,-.33,.09],.06,.2],footR:[[.04,-.5,.1],.09,.3]};
const PIP_RODS=[['chest','rump',.12],['chest','sideL',.12],['chest','sideR',.12],['rump','sideL',.12],['rump','sideR',.12],['sideL','sideR',.12],['chest','head',.03],['rump','head',.012],
 ['sideL','tipL',.05],['sideR','tipR',.05],['sideL','kneeL',.05],['kneeL','footL',.02],['sideR','kneeR',.05],['kneeR','footR',.02]];
/* ---- Boots: Scrap's build with two enormous fluffy feet ---- */
const BOOTS={
 chest:[[.17,0,0],.45,2.8],rump:[[-.2,-.03,0],.42,2.8],sideL:[[0,.1,-.24],.2,1.4],sideR:[[0,.1,.24],.2,1.4],
 neck:[[.12,.45,0],.16,.4],head:[[.14,.82,0],.31,.8],
 elbowL:[[-.06,.1,-.62],.09,.25],tipL:[[-.16,.04,-1.02],.09,.2],elbowR:[[-.06,.1,.62],.09,.25],tipR:[[-.16,.04,1.02],.09,.2],
 kneeL:[[0,-.5,-.22],.11,.3],footL:[[.08,-.84,-.25],.19,.7],kneeR:[[0,-.5,.22],.11,.3],footR:[[.08,-.84,.25],.19,.7]};
/* ---- Major: a balloon of a chest with a small bird behind it ---- */
const MAJOR={
 chest:[[.18,.08,0],.54,3.2],rump:[[-.22,-.1,0],.36,2.6],sideL:[[-.04,.08,-.24],.24,1.4],sideR:[[-.04,.08,.24],.24,1.4],
 neck:[[.04,.56,0],.17,.4],head:[[.05,.88,0],.28,.7],
 elbowL:[[-.14,.08,-.64],.08,.25],tipL:[[-.24,.02,-1],.08,.2],elbowR:[[-.14,.08,.64],.08,.25],tipR:[[-.24,.02,1],.08,.2],
 kneeL:[[-.05,-.58,-.15],.07,.25],footL:[[0,-.96,-.16],.11,.35],kneeR:[[-.05,-.58,.15],.07,.25],footR:[[0,-.96,.16],.11,.35]};
const ROUND_KEEP=(leg,foot,tip)=>[['chest','rump',.08],...['L','R'].flatMap(s=>['chest','rump'].flatMap(b=>[['knee'+s,b,leg],['foot'+s,b,foot],['tip'+s,b,tip]])),['footL','footR',.2]];
const ROUND_WIND=[['tipL',4,1],['tipR',4,2.3],['footL',4,3.1],['footR',4,4.2]];
// One entry per bird. All fly off the spoon the same way; the differences are small quirks that no level needs.
//   boing: how much speed his whole body keeps when it hits something hard, drag: how much sideways speed that costs. flap: wing balls and how hard each pushes.
//   hook: balls that can catch the edge of a nest.
//   more: what the bird's own upgrade changes. hop: how far each angry hop then takes Scrap towards a nest close by. arm: Noodle's longer reach, over HOOK.
//   huff: how high each angry hop goes when he stops short of the nest.
//   roll: how much speed he keeps each time his body touches hard ground; it also turns him, so he rolls instead of flopping.
//   give: under 1, hard bumps are softer.
//   chute: how much of gravity her open tail takes away while she falls. brisk: the speed at which she folds it. tug: how many times farther away her first portal can pull her in.
//   slip: how much of his size still counts against an edge or a corner; flat walls always count in full. grab: how much sideways speed is left each time he touches something hard; it takes the bounce out too.
//   toe: how hard his feet pull him in when they are on the edge of the main nest. puffs: how fast each puff of air sends him, one each time he starts to fall.
const BIRDS={
 scrap:bird('Scrap',BALLS,RODS,KEEP,WIND,{huff:[1.1,.6],more:{huff:[1.7,1.5,1.3],hop:.9}}),
 noodle:bird('Noodle',NOODLE,NOODLE_RODS,[['chest','rump',.2],['head','rump',.55],['head','chest',.5],['head','neck',.3],['neck2','chest',.3],['neck3','chest',.36],['neck3','rump',.4],['neck2','rump',.36],['neck','rump',.3],
   ['kneeL','chest',.35],['kneeL','rump',.35],['kneeR','chest',.35],['kneeR','rump',.35],['footL','rump',.4],['footR','rump',.4],['tipL','chest',.38],['tipR','chest',.38],['footL','footR',.2]],
  [['head',2.2,0],['tipL',4,1],['tipR',4,2.3],['footL',4,3.1],['footR',4,4.2]],{hook:['head','neck3','neck2'],more:{arm:{fast:16,low:-.4,over:2.2,grab:.6}}}),
 mop:bird('Mop',MOP,MOP_RODS,[['chest','rump',.1],['kneeL','chest',.55],['kneeL','rump',.55],['kneeR','chest',.55],['kneeR','rump',.55],['footL','rump',.6],['footR','rump',.6],['footL','chest',.6],['footR','chest',.6],['tipL','chest',.6],['tipR','chest',.6],['footL','footR',.2]],
  [['tipL',4,1],['tipR',4,2.3],['footL',4,3.1],['footR',4,4.2]],{boing:.76,drag:.2,more:{boing:.88,drag:.12},flap:[['tipL',1],['tipR',1]]}),
 dumpling:bird('Dumpling',DUMPLING,MOP_RODS,ROUND_KEEP(.6,.68,.7),ROUND_WIND,{roll:.9988,give:.5,more:{roll:.9996},flap:[['tipL',1],['tipR',1]]}),
 duchess:bird('Duchess',DUCHESS,DUCHESS_RODS,[...KEEP,['tail','head',.5],['tail','chest',.5],['tail','neck',.45]],[...WIND,['tail',2.5,1.7]],{chute:.6,brisk:12,more:{chute:.82,brisk:14}}),
 zip:bird('Zip',ZIP,MOP_RODS,ROUND_KEEP(.48,.55,.55),ROUND_WIND,{tug:1.6,give:.7,more:{tug:2.1},flap:[['tipL',1],['tipR',1]]}),
 pip:bird('Pip',PIP,PIP_RODS,[['chest','rump',.08],['head','chest',.42],['head','rump',.42],...['L','R'].flatMap(s=>['chest','rump'].flatMap(b=>[['knee'+s,b,.26],['foot'+s,b,.32],['tip'+s,b,.32]])),['footL','footR',.16]],
  [['head',1.6,0],...ROUND_WIND],{slip:.55,toe:12,more:{slip:.15},flap:[['tipL',1],['tipR',1]]}),
 boots:bird('Boots',BOOTS,RODS,[...KEEP.filter(([a,b])=>!(a==='head'&&b==='rump')),['head','rump',.6]],[['head',2.4,0],['tipL',4,1],['tipR',4,2.3],['footL',3,3.1],['footR',3,4.2]],{grab:.93,give:.55,toe:10,more:{grab:.85,give:.25,toe:30}}),
 major:bird('Major',MAJOR,RODS,[...KEEP.filter(([a,b])=>!(a==='head')&&!(a==='neck')),['head','rump',.62],['head','chest',.6],['neck','chest',.4],['neck','rump',.4]],WIND,{puffs:[1.8],more:{puffs:[1.8,1.8]}})};
function bird(name,balls,rods,keep,wind,o){const names=Object.keys(balls),ix={};names.forEach((n,i)=>ix[n]=i);
 return {name,balls,names,ix,rods:rods.map(([a,b,k])=>[ix[a],ix[b],len(sub(balls[a][0],balls[b][0])),k]),keep:keep.map(([a,b,d])=>[ix[a],ix[b],d]),wind,
  flap:[['tipL',1],['tipR',1],['elbowL',.5],['elbowR',.5]],...o,hook:(o.hook||[]).map(n=>ix[n])}}

const dirOf=(turn,angle)=>{const t=turn*Math.PI/180,a=angle*Math.PI/180;return [Math.cos(a)*Math.cos(t),Math.sin(a),Math.cos(a)*Math.sin(t)]};
const speedFor=power=>VMAX*Math.sqrt(.06+.94*power*power);
// k 0..1: the spoon swings from pulled back to letting go
function spoon(turn,angle,power,k){const t=turn*Math.PI/180,rest=Math.PI*(.93+.12*power),rel=angle*Math.PI/180+Math.PI/2,arm=rest+(rel-rest)*k,h=ARM*Math.cos(arm);
 return {arm,p:[PIVOT[0]+h*Math.cos(t),PIVOT[1]+ARM*Math.sin(arm),PIVOT[2]+h*Math.sin(t)]}}

function Sim(L,portals,turn,angle,power,who){
 const own=BIRDS[who||'scrap'],K=this.k=(L.quirks||[]).includes(who||'scrap')?{...own,...own.more}:own;this.arm={...HOOK,...K.arm};this.grip=this.spring=null;this.hooked=false;this.hop=0;this.huffs=0;this.puffed=0;this.air=1;this.airT=0;this.zapped=false;
 this.L=L;this.hole=holeOf(L);this.boing=L.bouncy?this.k.boing?Math.min(.93,this.k.boing*GEAR.bounce.mop):GEAR.bounce.v:this.k.boing;this.g=L.grav||GRAV;this.nests=nestsOf(L);this.t=0;this.portals=portals.map(p=>({...p}));this.pending=[null,null];this.hits=[];this.jumps=0;this.nestT=0;this.stillT=0;this.done=null;
 const at=mix(spoon(turn,angle,power,1).p,[0,1,0],.5),d=dirOf(turn,angle),v=speedFor(power),ct=Math.cos(turn*Math.PI/180),st=Math.sin(turn*Math.PI/180);
 const spin=-(1.5+2.5*power),side=[-st,0,ct];
 this.b=K.names.map(n=>{const [q,r,m]=K.balls[n],o=[q[0]*ct-q[2]*st,q[1],q[0]*st+q[2]*ct],w=cross(side,o);
  // a lopsided tumble looks funnier than a clean one, and it is the same every time
  return {p:mix(at,o,1),v:mix(mix(v0(d,v),w,spin),cross([0,1,0],o),.8),r,w:1/m,m,hole:null,slip:K.slip}});
 this.cans=(L.cans||[]).map(thing);
 this.mark()}
// Pip is smaller at an edge than at a flat wall: the more slantwise the touch, the less of him is there
const slim=(q,x,y,z)=>{const s=[Math.abs(x),Math.abs(y),Math.abs(z)].sort((a,b)=>b-a);return q.r*(1-(1-q.slip)*Math.min(1,1.6*s[1]/s[0]))};
const v0=(d,v)=>[d[0]*v,d[1]*v,d[2]*v];
Sim.prototype={
 mid(){return mix(mix([0,0,0],this.b[0].p,.5),this.b[1].p,.5)},
 vel(){return mix(mix([0,0,0],this.b[0].v,.5),this.b[1].v,.5)},
 flapping(){return this.t%1.05<.38&&len(this.vel())>4},
 frames(){return this.portals.map(p=>frame(this.L,p))},
 straddling(){return this.b.some(q=>q.hole!==null)},
 movePortal(i,p){this.pending[i]={...p}}, // if Scrap is halfway through, the move waits until he is clear
 applyMoves(){if(this.straddling())return;this.pending.forEach((p,i)=>{if(p){this.portals[i]=p;this.pending[i]=null}})},
 // once his middle is lined up with the hole, trailing wings and feet fold in instead of catching the edge
 // balls inside a portal opening pass through whatever the portal is stuck to
 mark(){if(!this.portals.length)return;const F=this.frames(),c=this.mid(),off=(p,f)=>{const d=sub(p,f.o);return Math.hypot(dot(d,f.r),dot(d,f.u))},on=F.map(f=>off(c,f)<this.hole);for(const q of this.b){
  if(q.hole!==null&&dot(sub(q.p,F[q.hole].o),F[q.hole].n)>q.r+.06)q.hole=null;
  if(q.hole===null)F.forEach((f,i)=>{const n=dot(sub(q.p,f.o),f.n);if(n<q.r+.05&&n>-.5&&off(q.p,f)<(on[i]?this.hole+.7:this.hole))q.hole=i})}},
 jump(){const i=this.b[0].hole!==null?this.b[0].hole:this.b[1].hole;if(i===null||!this.portals.length)return;
  const F=this.frames(),f=F[i],g=F[1-i],c=this.mid(),v=this.vel();if(dot(sub(c,f.o),f.n)>0||dot(v,f.n)>=0)return;
  const T=carry(f,g),o=T.vec(v),off=sub(T.pt(c),g.o),lat=mix(o,g.n,-dot(o,g.n)),flat=mix(off,g.n,-dot(off,g.n));
  // speed in is speed out, but nearly straight away from the wall, so a portal is something you can aim
  const keep=.2,sp=Math.max(4,len(v)),lk=[lat[0]*keep,lat[1]*keep,lat[2]*keep],want=mix(lk,g.n,Math.sqrt(Math.max(1,sp*sp-dot(lk,lk)))),dv=sub(want,o);
  for(const q of this.b){q.p=mix(T.pt(q.p),flat,-.6);q.v=mix(T.vec(q.v),dv,1);q.hole=dot(sub(q.p,g.o),g.n)<q.r+.06?1-i:null}
  this.jumps++;this.last={from:i,to:1-i,f,g,t:this.t}},
 // portals tug gently at a bird that is right beside them, so a near miss still goes in
 tug(h){if(!this.portals.length||this.straddling()&&this.jumps)return;const far=this.jumps?1:this.k.tug||1; // Zip's static is used up by her first portal
  const c=this.mid(),v=this.vel();for(const f of this.frames()){const d=sub(c,f.o),n=dot(d,f.n);if(n<0||n>1.7*far||dot(v,f.n)>1.5)continue;const lat=mix(d,f.n,-n),l=len(lat);if(l>Math.max(this.hole+.75,(HOLE+.75)*far)||l<.15)continue;if(far>1&&!this.zapped&&(n>1.7||l>this.hole)){this.zapped=true;this.hits.push({n:5,p:c.slice(),to:f.o,on:'zap'})}for(const q of this.b)q.v=mix(q.v,lat,-(22*h)/l);
   if(far>1){const w=this.vel(),k=len(v)/(len(w)||1)-1;for(const q of this.b)q.v=mix(q.v,w,k)}}}, // her longer pull turns her, but gives no extra speed
 // push a ball out of the walls and the nest; returns the direction it was pushed
 // hopping: Noodle's twang carries him over the edge of the nest, so it can't trip him
 collide(q,hopping){let hit=null;
  for(const s of this.L.solids){const p=q.p,cx=Math.max(s[0],Math.min(s[3],p[0])),cy=Math.max(s[1],Math.min(s[4],p[1])),cz=Math.max(s[2],Math.min(s[5],p[2]));
   const dx=p[0]-cx,dy=p[1]-cy,dz=p[2]-cz,d2=dx*dx+dy*dy+dz*dz;if(d2>=q.r*q.r)continue;
   if(d2>1e-12){const d=Math.sqrt(d2),r=q.slip?slim(q,dx,dy,dz):q.r,k=(r-d)/d;if(k<=0)continue;q.p=[p[0]+dx*k,p[1]+dy*k,p[2]+dz*k];hit=[dx/d,dy/d,dz/d]}
   else{let best=1e9,n=null;for(let a=0;a<3;a++)for(const e of [-1,1]){const g=e<0?p[a]-s[a]:s[a+3]-p[a];if(g<best){best=g;n=[0,0,0];n[a]=e}}q.p=mix(p,n,best+q.r);hit=n}if(s[6]==='hay')hit.soft=true;if(s[6]==='jelly')hit.jelly=true}
  for(const W of this.nests){const N=W.p,dx=q.p[0]-N[0],dz=q.p[2]-N[2],y=q.p[1]-N[1],rho=Math.hypot(dx,dz)||1e-6;
  if(!hopping&&y<NEST.h+q.r&&y>-.3&&rho<W.r+NEST.wall+q.r){ // the rim is a ring with a rounded top
   const m=W.r+NEST.wall/2,h=NEST.h-NEST.wall/2,e=rho-m,u=y-h;let nr,ny,g;
   if(u>0){g=Math.hypot(e,u)||1e-6;nr=e/g;ny=u/g}else{g=Math.abs(e);nr=e<0?-1:1;ny=0}
   const push=NEST.wall/2+(q.slip?slim(q,nr,ny,0):q.r)-g;if(push>0){const n=[nr*dx/rho,ny,nr*dz/rho];q.p=mix(q.p,n,push);hit=n;hit.nest=hit.soft=true;if(W.win==='nest'&&u>0)hit.main=W}}}
  return hit},
 // more: keep flopping after the shot is decided, so he never freezes mid-air
 step(more){if(this.done&&!more)return;const h=DT/SUB,B=this.b,K=this.k,IX=K.ix;
  for(let s=0;s<SUB;s++){
   // panic flapping: the wings push off his own chest, so it never changes where he is headed
   // it comes in short bursts, one wing out of time with the other, and in between he goes completely limp
   if(this.flapping()){const f=sub(B[0].p,B[1].p),r=sub(B[3].p,B[2].p),up=cross(r,f),l=len(up)||1;
    for(const [n,push] of K.flap){const q=B[IX[n]],c=B[0],e=Math.sin(this.t*34+(n.endsWith('L')?0:1.9))*330*h/l*push;q.v=mix(q.v,up,e);c.v=mix(c.v,up,-e*q.m/c.m)}}
   // wind: his head, wingtips and feet trail behind and flutter like laundry; the body takes the equal push back
   {const v=this.vel(),sp=len(v);if(sp>3&&!this.straddling()){const side=B[3],k=Math.min(sp,14)*h;
    for(const [n,drag,ph] of K.wind){const q=B[IX[n]],w=Math.sin(this.t*(13+ph)+ph*2),across=sub(side.p,B[2].p),e=mix(mix([0,0,0],v,-drag*k/sp),n==='head'?across:[0,1,0],w*drag*k*.8);for(const c of [B[0],B[1]])c.v=mix(c.v,e,-q.m/(B[0].m+B[1].m));q.v=mix(q.v,e,1)}}}
   this.tug(h);
   if(this.boing)this.fell=this.vel();
   // Duchess's quirk: her tail opens as she falls. She folds it at high speed and above a portal, so falls through portals still build up speed
   if(K.chute&&!this.straddling()&&!this.overPortal()){const v=this.vel(),k=Math.max(0,Math.min(1,(-v[1]-1.5)/2))*Math.max(0,Math.min(1,(K.brisk-len(v))/2));if(k)for(const q of B)q.v[1]+=this.g*h*K.chute*k}
   for(const q of B){q.v[1]-=this.g*h;q.old=q.p;q.p=mix(q.p,q.v,h)}
   for(let it=0;it<2;it++){
    for(const [a,b,d,k] of K.rods){const l=len(sub(B[a].p,B[b].p));rod(B[a],B[b],l>d*STRETCH?d*STRETCH:l+(d-l)*k)}
    for(const [a,b,d] of K.keep)if(len(sub(B[a].p,B[b].p))<d)rod(B[a],B[b],d)}
   for(const q of B){const n=q.hole===null?this.collide(q,this.hop>0):null;const was=q.v;q.v=[(q.p[0]-q.old[0])/h,(q.p[1]-q.old[1])/h,(q.p[2]-q.old[2])/h];if(n){this.touched=true;this.bounce(q,n,was)}}
   if(this.spring){const [n,out]=this.spring,v=this.vel(),vn=dot(v,n),slide=mix(v,n,-vn);for(const q of B)q.v=mix(mix(q.v,slide,-(K.drag||.12)),n,out-vn);this.spring=null}
   if(this.ground){this.roll(this.ground);this.ground=null}
   // Boots's quirk: feet on the edge of the nest walk him inwards
   if(this.toe){const N=this.toe.p,c=this.mid(),dx=N[0]-c[0],dz=N[2]-c[2],l=Math.hypot(dx,dz);if(l>.4&&l<3)for(const q of B){q.v[0]+=dx/l*K.toe*h;q.v[2]+=dz/l*K.toe*h}this.toe=null}
   for(const c of this.cans)this.can(c,h);
   if(!s)this.topple();
   this.t+=h;this.jump();this.applyMoves();this.mark()}
  if(K.hook.length&&!this.done)this.hook();
  if(K.puffs&&!this.done)this.puff();
  this.rules()},
 // has his shot met anything yet: a wall, the ground, a nest, a thing to knock over, or the mouth of a portal? The dots end there
 met(){if(this.touched||this.jumps||this.hits.some(h=>h.on!=='zap'&&h.on!=='puff'))return true;if(!this.straddling())return false;const c=this.mid();return this.frames().some(f=>{const d=sub(c,f.o);return dot(d,f.n)<.3&&len(mix(d,f.n,-dot(d,f.n)))<this.hole+.7})},
 overPortal(){const c=this.mid();return this.frames().some(f=>f.n[1]>.5&&c[1]>f.o[1]&&Math.hypot(c[0]-f.o[0],c[2]-f.o[2])<this.hole+1)},
 // Dumpling's quirk: touching the ground turns him the way he is going, so he rolls. His overall speed is untouched
 roll(n){let M=0,c=[0,0,0],v=[0,0,0],R=this.b[0].r;for(const q of this.b){M+=q.m;c=mix(c,q.p,q.m);v=mix(v,q.v,q.m)}c=mix([0,0,0],c,1/M);v=mix([0,0,0],v,1/M);
  const w=cross(n,mix(v,n,-dot(v,n)));for(const q of this.b)q.v=mix(q.v,sub(mix(v,cross(w,sub(q.p,c)),1/R),q.v),.05)},
 // with his upgrade, Scrap's angry hops carry him towards the main nest, if it is close by and about level with him
 leap(c,up){const N=this.L.nest,dx=N[0]-c[0],dz=N[2]-c[2],far=Math.hypot(dx,dz)||1e-6;if(!this.k.hop||far>5||Math.abs(N[1]-c[1])>1.8)return [0,0,0];const v=Math.min(far,this.k.hop)/(2*up/this.g);return [dx/far*v,0,dz/far*v]},
 // Major's quirk: as he starts to fall he lets the air out of his chest, and that pushes him on and a little up. He needs a moment before the next puff
 puff(){this.airT+=DT;this.air=Math.min(1,this.air+DT*.9);if(this.puffed>=this.k.puffs.length||this.airT<.45||this.straddling()||this.touched)return;const v=this.vel();if(v[1]>0||v[1]<-9)return;
  const p=this.k.puffs[this.puffed++],s=Math.hypot(v[0],v[2])||1e-6,k=Math.min(1,s/2),c=this.mid();for(const q of this.b)q.v=[q.v[0]+v[0]/s*k*p*.85,q.v[1]+p*.6,q.v[2]+v[2]/s*k*p*.85];
  this.airT=0;this.air=0;this.hits.push({n:4,p:[c[0]-v[0]/s*.5,c[1]-.2,c[2]-v[2]/s*.5],on:'puff'})},
 // Noodle's quirk: if he is about to miss, his neck can catch the edge of a nest. He dangles, then it twangs him in.
 // A fast bird tears straight past, and he only gets one catch per flight.
 hook(){const HOOK=this.arm,B=this.b,c=this.mid(),v=this.vel(),nests=this.nests;
  if(this.hop>0)this.hop-=DT;
  if(!this.grip){if(this.hooked||this.straddling()||len(v)>HOOK.fast)return;
   for(const N of nests){if(N.win==='cuckoo')continue; // a hidden nest is found by puzzling, not by luck
    const m=N.r+NEST.wall/2,dx=c[0]-N.p[0],dz=c[2]-N.p[2],rho=Math.hypot(dx,dz)||1e-6;
    // only when his body is outside and not already on its way in. A bigger nest doesn't let him catch from farther out
    if(rho<N.r+.1||rho>NEST.r+NEST.wall/2+(this.L.bouncy?HOOK.sprung:HOOK.reach)||c[1]<N.p[1]+HOOK.low||c[1]>N.p[1]+NEST.h+HOOK.over||(v[0]*dx+v[2]*dz)/rho<-1)continue;
    for(const i of this.k.hook){const q=B[i],x=q.p[0]-N.p[0],z=q.p[2]-N.p[2],r=Math.hypot(x,z)||1e-6,y=q.p[1]-N.p[1];
     if(Math.abs(r-m)>NEST.wall/2+q.r+HOOK.grab||y<NEST.h-.3-HOOK.grab||y>NEST.h+q.r+HOOK.grab)continue;
     this.grip={i,N,t:0,at:[N.p[0]+x/r*m,N.p[1]+NEST.h+q.r*.6,N.p[2]+z/r*m]};this.hooked=true;this.hits.push({n:6,p:q.p.slice(),on:'hook'});return}}
   return}
  const g=this.grip,q=B[g.i];g.t+=DT;this.stillT=0;
  if(g.t<HOOK.hang){ // hanging on: the caught bit of neck stays put and he swings from it
   q.v=sub(g.at,q.p).map(d=>d*14);for(const o of B)if(o!==q)for(let a=0;a<3;a++)o.v[a]*=.985;return}
  // twang: a hop just high enough to clear the edge and drop into the middle
  const G=this.g,to=[g.N.p[0],g.N.p[1]+.45,g.N.p[2]],top=Math.max(c[1],g.N.p[1]+NEST.h+.75)+.15,up=Math.sqrt(2*G*(top-c[1])),t=up/G+Math.sqrt(2*(top-to[1])/G),dv=sub([(to[0]-c[0])/t,up,(to[2]-c[2])/t],v);
  for(const o of B)o.v=mix(o.v,dv,1);this.grip=null;this.hop=t;this.hits.push({n:4,p:q.p.slice(),on:'twang'})},
 bounce(q,n,was){
  // Mop's quirk: when his fluff hits something hard, all of him springs back at once instead of flopping onto it
  {const e=this.boing&&(n.jelly?this.k.boing?Math.max(.85,this.k.boing):0:this.boing),v=e&&!n.soft&&q.r>.25?dot(this.fell,n):0;if(v<-1.5&&!this.spring){this.spring=[n,-e*v];this.hits.push({n:-v*6,p:q.p.slice(),on:n.jelly?'jelly':'solid'});return}}
  const sticks=this.k.grab&&!n.soft&&!n.jelly&&n[1]>.6&&!this.straddling(); // Boots only sticks where he lands: walls and the mouths of portals don't hold him
  const into=dot(was,n),vn=dot(q.v,n),e=n.soft?.05:n.jelly?(into<-.8?.97:0):into<-1.2?(q.r>.25?.62:.55)*(this.k.grab&&!sticks?1:this.k.give||1):0;let t=mix(q.v,n,-vn);const rolls=this.k.roll&&!n.soft&&!n.jelly&&q.r>.25,grip=n.soft?.93:n.jelly?.985:rolls?this.k.roll:sticks?this.k.grab:.985;if(rolls)this.ground=n;if(this.k.toe&&n.main)this.toe=n.main;t=[t[0]*grip,t[1]*grip,t[2]*grip];
  q.v=mix(t,n,Math.max(vn>0&&into<0?0:vn,-into*e));if(into<-2.2)this.hits.push({n:-into*q.m,p:q.p.slice(),on:n.nest?'nest':n.soft?'hay':n.jelly?'jelly':'solid'})},
 // a heavy thing stops the whole bird, not just the wing that touched it
 knock(c,n){let M=0;for(const q of this.b)M+=q.m;const rel=dot(sub(c.v,this.vel()),n);if(rel>=0)return;const j=-1.35*rel/(c.w+1/M);c.v=mix(c.v,n,j*c.w);for(const q of this.b)q.v=mix(q.v,n,-j/M);if(rel<-1.5)this.hits.push({n:-rel,p:c.p.slice(),on:'can'})},
 smash(c){c.gone=c.wake=true;this.hits.push({n:5,p:c.p.slice(),on:'smash',what:c.kind,i:this.cans.indexOf(c)})},
 pane(c){const hit=q=>Math.abs(q.p[0]-c.p[0])<q.r+.05&&Math.abs(q.p[1]-c.p[1])<c.hh+q.r*.6&&Math.abs(q.p[2]-c.p[2])<c.hw+q.r*.6;
  if(this.b.some(q=>q.hole===null&&hit(q))){this.smash(c);for(const q of this.b)q.v=mix([0,0,0],q.v,PANE)}else if(this.cans.some(q=>q.wake&&!q.gone&&len(q.v)>1.5&&hit(q)))this.smash(c)},
 can(c,h){if(c.gone)return;if(!c.wake&&!c.hw){const o=this.b[0].p;if(Math.abs(o[0]-c.p[0])>5||Math.abs(o[1]-c.p[1])>5||Math.abs(o[2]-c.p[2])>5)return} // nowhere near
 if(c.hw){this.pane(c);return}
  for(const q of this.b){const d=sub(c.p,q.p),l=len(d),r=c.r+q.r;if(l<r&&l>1e-6){const n=[d[0]/l,d[1]/l,d[2]/l],rel=dot(sub(c.v,q.v),n);c.p=mix(c.p,n,r-l);c.wake=true;if(c.m>1){this.knock(c,n);if(c.breaks&&rel<-1.5){this.smash(c);return}continue}if(rel<0){const j=-1.5*rel/(c.w+q.w);c.v=mix(c.v,n,j*c.w);q.v=mix(q.v,n,-j*q.w);if(rel<-1.5){if(c.breaks){this.smash(c);return}this.hits.push({n:-rel,p:c.p.slice(),on:'can'})}}}}
  if(!c.wake||c.p[1]<-40)return;c.v[1]-=this.g*h;const was=c.v;c.p=mix(c.p,c.v,h);c.hole=null;const n=this.collide(c);if(n){const vn=dot(was,n),t=mix(was,n,-vn);c.v=mix([t[0]*.985,t[1]*.985,t[2]*.985],n,vn<-.8?-vn*.45:0);if(vn<-2){if(c.breaks){this.smash(c);return}this.hits.push({n:-vn,p:c.p.slice(),on:'can'})}}c.rot+=len(c.v)*h*2.5},
 // things push each other, and whatever was standing on one that moves comes down too
 topple(){const C=this.cans.filter(c=>!c.gone&&!c.hw);for(const a of C){if(a.gone||!a.wake||a.p[1]<-40)continue;for(const b of C){if(a===b||a.gone||b.gone)continue;const d=sub(b.p,a.p),r=a.r+b.r,l=len(d);if(l>=r+.08||l<1e-6)continue;
   if(!b.wake){if(l<r-.02||d[1]>.1)b.wake=true;else continue}
   if(l<r){const n=[d[0]/l,d[1]/l,d[2]/l],k=(r-l)/(a.w+b.w),rel=dot(sub(b.v,a.v),n);a.p=mix(a.p,n,-k*a.w);b.p=mix(b.p,n,k*b.w);if(rel<0){const j=-1.3*rel/(a.w+b.w);a.v=mix(a.v,n,-j*a.w);b.v=mix(b.v,n,j*b.w);if(rel<-2){for(const c of [a,b])if(c.breaks)this.smash(c);this.hits.push({n:-rel,p:b.p.slice(),on:'can'})}}}}}},
 rules(){let v=this.vel(),sp=len(v);
  if(sp>TOP)for(const q of this.b)q.v=mix(q.v,v,TOP/sp-1);
  const c=this.mid(),W=this.nests.find(({p:N,r})=>Math.hypot(c[0]-N[0],c[2]-N[2])<r&&c[1]>N[1]&&c[1]<N[1]+1.15),inside=!!W;
  // straw is soft: once he is down inside the nest it slows him instead of bouncing him out
  for(const q of this.b){const k=inside?.92:sp<2?.993:.9997,d=inside?[0,0,0]:v;q.v=[d[0]+(q.v[0]-d[0])*k,d[1]+(q.v[1]-d[1])*k,d[2]+(q.v[2]-d[2])*k]}
  sp=len(this.vel());this.nestT=inside&&sp<2.5?this.nestT+DT:0;this.stillT=sp<.6?this.stillT+DT:0;
  if(this.done)return;
  // Scrap's quirk: when he comes to a stop outside the nest he throws a tantrum, stamping straight up and down, so it never moves him nearer
  if(this.k.huff&&this.huffs<this.k.huff.length&&this.stillT>.3&&!inside&&!this.straddling()){const up=Math.sqrt(2*this.g*this.k.huff[this.huffs++]),go=this.leap(c,up);for(const q of this.b)q.v=[q.v[0]+go[0],q.v[1]+up,q.v[2]+go[2]];this.stillT=0;this.hits.push({n:7,p:c.slice(),on:'huff'})}
  if(this.nestT>.35)this.done=W.win;else if(c[1]<-10)this.done='gone';else if(this.stillT>.6)this.done='still';else if(this.t>(this.L.maxT||40))this.done='time'}
};
function rod(A,B,d){const x=B.p[0]-A.p[0],y=B.p[1]-A.p[1],z=B.p[2]-A.p[2],l=Math.hypot(x,y,z)||1e-6,k=(l-d)/l/(A.w+B.w),a=k*A.w,b=k*B.w;
 A.p=[A.p[0]+x*a,A.p[1]+y*a,A.p[2]+z*a];B.p=[B.p[0]-x*b,B.p[1]-y*b,B.p[2]-z*b]}
// where the aiming dots go: the bird's own flight, worked out ahead by flying it, up to the first thing he touches or the first portal he enters.
// The last dot sits right where he meets it, so the line is as long as the free way ahead
const DOT=.055;
function path(L,portals,turn,angle,power,who){const s=new Sim(L,portals,turn,angle,power,who),o=[];
 while(o.length<(L.dots||16)&&!s.done){const was=s.mid();s.step();if(s.met()){o.push(s.jumps?was:s.mid());break}if(s.t>=(o.length+1)*DOT-1e-9)o.push(s.mid())}
 return o}
const api={Sim,path,GEAR,QUIRK,UPGRADES,equip,holeOf,thing,THINGS,frame,snap,inRange,carry,spoon,dirOf,speedFor,BIRDS,BALLS:BIRDS.scrap.balls,NAMES:BIRDS.scrap.names,IX:BIRDS.scrap.ix,DT,HOLE,PIVOT,ARM,NEST,CUCKOO,GRAV,v3:{dot,sub,cross,mix,len}};
if(typeof module!=='undefined')module.exports=api;else root.SIM=api;
})(this);
