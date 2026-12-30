// Physics of Far Flung: how a bird flies down the course, and what the things on it do to him. No drawing and no page access, so it also runs in Node for tests.
// The floppy bird himself is the puzzle game's (game/sim.js). This file only gives him a long course, boosters, slow-downs, steering and flaps.
(function(root){
const SIM=typeof module!=='undefined'?require('../game/sim.js'):root.SIM;
const {Sim,BIRDS,DT,v3:{len,mix}}=SIM;
const FT=3.28084,HALF=11,TOP=44,CHUNK=24,FIRST=22; // feet in a metre, half the course's width, top speed with the plain catapult, how much course is laid out at a time, where the first thing may stand
// r: half-width that counts as touching it, h: how high it reaches. good: a booster. once: used up when it goes off.
//   up and go: the speed he leaves with, upwards and forwards. keep: how much of his own forward speed is added on top (or, for a slow-down, all that is left).
const THINGS={
 spring:{good:true,r:1.35,h:1.7,up:14,go:4,keep:.85},
 trampoline:{good:true,r:2.6,h:1,up:12,go:3,keep:.95},
 bomb:{good:true,once:true,r:1.5,h:2.1,up:13,go:13,keep:.6},
 dynamite:{good:true,once:true,r:1.7,h:2,up:16.5,go:17,keep:.6},
 cannon:{good:true,r:1.9,h:2.6,up:17,go:25,keep:0,hold:.75},
 fan:{good:true,r:2.5,h:13,lift:40,push:9}, // a column of wind: it pushes for as long as he is inside
 mud:{r:3,h:.35,keep:.5},
 hay:{r:1.7,h:1.9,keep:.45,once:true},
 pillows:{r:2,h:1.5,keep:.25,once:true}};
const BOOST=['spring','spring','bomb','bomb','trampoline','fan','dynamite','cannon'],SLOW=['mud','mud','hay','pillows'];
// Each bird's quirk here. k: numbers that replace his own from sim.js, where he has the same quirk in the puzzle game.
//   reach: Noodle's long neck touches boosters he would just miss. hops: Scrap stamps on a little further before he gives up. Mop's own bounciness comes with him from sim.js.
//   Dumpling rolls (k.roll). Duchess's tail slows her fall (k.chute, at any speed here) until she dives, and she glides on a little faster meanwhile (glide). pull: how hard Zip is drawn sideways to boosters and pushed away from slow-downs.
//   slip: how much of a slow-down's width still catches Pip. kicks: slow-downs Boots kicks out of his way in one flight. flaps: Major's extra flaps, flap: how strong his flaps are.

const PERK={scrap:{hops:[[4.6,5],[3.6,4]]},noodle:{reach:.75},mop:{},dumpling:{k:{roll:.998,give:.5}},duchess:{glide:3,k:{chute:.5,brisk:60}},zip:{pull:12},pip:{slip:.75},boots:{kicks:1,k:{grab:0,give:.8,toe:0}},major:{flaps:1,flap:1.35,k:{puffs:null}}};
// The quirk upgrades: what a bird's quirk becomes after n of the shop's five steps. Step 0 is PERK as it stands
const MORE={
 scrap:(p,n)=>({...p,hops:[...p.hops,...Array(Math.ceil(n/2)).fill([3.6,4])].map(h=>h.map(v=>v*(1+.08*n)))}),
 noodle:(p,n)=>({...p,reach:p.reach+.183*n}),
 mop:(p,n)=>({...p,k:{boing:.76+.028*n,drag:.2-.02*n}}),
 dumpling:(p,n)=>({...p,k:{...p.k,roll:.998+.0003*n,give:.5+.05*n}}),
 duchess:(p,n)=>({...p,glide:p.glide+.2*n,k:{...p.k,chute:.5+.045*n}}),
 zip:(p,n)=>({...p,pull:p.pull+4*n}),
 pip:(p,n)=>({...p,slip:p.slip-.07*n}),
 boots:(p,n)=>({...p,kicks:p.kicks+n}),
 major:(p,n)=>({...p,flap:p.flap+.18*n})};
const perkOf=(who,gear)=>{const n=gear&&gear['q_'+who]||0;return n&&MORE[who]?MORE[who](PERK[who],n):PERK[who]||{}};
// Coming back into the air. A bird who has been above y metres and falls again heats up like a meteor: heat (0 to 1) grows with his speed, starts higher the higher he has been, and is gone before the grass.
// The air also slows him, as it does a real meteor: drag times his speed squared, so twice as fast is four times the braking. Set AIR to null to take it all out, picture included
const AIR={y:70,from:.72,out:14,slow:16,full:48,drag:.008};
// How bouncy each bird is: the share of a hard fall (over HARD metres a second) that a spring, trampoline or explosion gives back on top of its own push. After a fall from the top of the sky a bouncy bird goes up there again.
// Mop also bounces like that off the grass; that comes with him from sim.js, and his number here follows his quirk upgrade
const BOUNCE={mop:.76,zip:.55,pip:.5,noodle:.45,major:.4,scrap:.35,duchess:.25,boots:.2,dumpling:.15},HARD=22;
const DIVE=30; // how hard Duchess drops while she dives, on top of gravity
const FLAPS=3,FLAP={up:8.5,go:3.5},STEER={push:20,top:9};

// the same seed always lays out the same course
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// everything standing on one stretch of course. The further out, the fewer boosters and the more slow-downs. Past 2.4 km (about 7,900 feet) boosters go on getting rarer, so that even the strongest flight ends in a few minutes
function lay(seed,k,more){const R=rng(seed*7919+k*104729),x0=k*CHUNK,far=Math.min(1,x0/800),out=[],put=(type,tries)=>{const q=THINGS[type];
  for(let i=0;i<tries;i++){const x=x0+2+R()*(CHUNK-4),z=(R()*2-1)*(HALF-q.r-.4);if(x>FIRST&&out.every(o=>Math.hypot(o.x-x,o.z-z)>o.r+q.r+1)){out.push({id:k+':'+out.length,type,x,z,r:q.r});return}}};
 const away=Math.max(0,Math.min(1,(x0-2400)/11000));const n=(3-1.9*far)*(1+(more||0)*.1)*(1-.8*away),m=1.4+2*far,count=v=>Math.floor(v)+(R()<v%1?1:0);
 for(let i=count(n);i--;)put(BOOST[Math.floor(R()*BOOST.length)],8);for(let i=count(m);i--;)put(SLOW[Math.floor(R()*SLOW.length)],8);return out}
// more: how many 'More boosters' steps were bought, 10% each
function course(seed,more){const kept=new Map();return {seed,at(k){if(k<0)return [];if(!kept.has(k))kept.set(k,lay(seed,k,more));return kept.get(k)},
 near(x,back,ahead){const o=[];for(let k=Math.floor((x-back)/CHUNK);k<=Math.floor((x+ahead)/CHUNK);k++)for(const t of this.at(k))o.push(t);return o}}}

const LEVEL={id:'fling',solids:[[-60,-9,-60,1e6,0,60,'grass']],cork:[],nest:[0,-900,0],range:0,birds:1,quirks:[]};
// what throws him, and how much farther than the plain catapult. gear.rig names the one in use. The numbers are a little over 3 and 6 to make up for the air: measured, the throws are 3 and 6 times as long
const RIGS={catapult:1,trebuchet:3.12,cannon:6.6};
// what the shop's upgrades change. gear: {power,angle,flaps,rig}, the steps bought. Power is counted in distance: +25% carries an undisturbed throw about 25% farther, so the speed grows with its square root.
// The power steps add the same amount to every rig: a trebuchet with all five throws about 3 + 1.25 times as far
const SPEED=(power,gear)=>(14+15*power)*Math.sqrt((RIGS[gear&&gear.rig]||1)+.25*(gear&&gear.power||0));
// A stronger launch also makes the boosters throw harder and lets him fly faster, up to about 400 miles an hour. That is where the long flights come from. With the plain catapult and no power steps both are 1.
// go: forwards, up: upwards (less, so that a hop gets longer without taking much longer)
const LIFT=gear=>{const s=(RIGS[gear&&gear.rig]||1)+.25*(gear&&gear.power||0);return {go:s,up:Math.pow(s,.3)}},FASTEST=180;
const ANGLES=gear=>{const n=gear&&gear.angle||0;return [20-n,65+n]};
function Run(seed,angle,power,who,gear){Sim.call(this,LEVEL,[],0,angle,power,who);
 this.lift=LIFT(gear);this.fast=Math.min(FASTEST,TOP*this.lift.go);this.course=typeof seed==='object'?seed:course(seed);this.used=new Map();this.steer=0;this.flaps=FLAPS;this.inside=new Set();this.held=null;this.soot=0;this.boosts=0;this.best=0;this.lowT=0;
 const P=this.perk=perkOf(who,gear);this.hopsLeft=(P.hops||[]).slice();this.k={...this.k,...P.k};if(this.k.brisk)this.k.brisk*=this.lift.go;this.boing=this.k.boing;this.springy=this.boing||BOUNCE[who]||0;this.reach=P.reach||0;this.kicks=P.kicks||0;this.kicked=new Set();this.flaps+=(P.flaps||0)+(gear&&gear.flaps||0);this.dive=false;this.fallV=0;
 // the spoon throws harder here than in the puzzle game
 const a=angle*Math.PI/180,v=this.top=SPEED(power,gear),was=this.vel(),d=[Math.cos(a)*v-was[0],Math.sin(a)*v-was[1],-was[2]];for(const q of this.b)q.v=mix(q.v,d,1)}
Run.prototype=Object.create(Sim.prototype);
Object.assign(Run.prototype,{
 // for the gauges: how high he is above lying on the grass, in feet, and how fast he goes, in miles an hour
 height(){return Math.max(0,(this.mid()[1]-.6)*FT)},mph(){return len(this.vel())*2.23694},
 feet(){return Math.max(0,Math.round(this.best*FT))},
 // send all of him off at one speed, with a tumble
 send(v,spin){const c=this.mid();for(const q of this.b){const dx=q.p[0]-c[0],dy=q.p[1]-c[1];q.v=[v[0]+dy*spin,v[1]-dx*spin,v[2]]}},
 flap(){if(this.done||this.held||this.flaps<=0)return false;this.flaps--;const v=this.vel(),k=this.perk.flap||1,up=Math.max(FLAP.up*k,v[1]+4*k)-v[1];for(const q of this.b)q.v=mix(q.v,[FLAP.go*k,up,0],1);this.hits.push({n:4,p:this.mid(),on:'flap'});this.stillT=this.lowT=0;return true},
 // where he will come down if nothing changes, for the ring on the grass
 landing(){const c=this.mid(),v=this.vel(),g=this.g,y=Math.max(0,c[1]-.5),slow=this.k.chute&&!this.dive?1-this.k.chute*.88:1,up=Math.max(0,v[1]),top=y+up*up/(2*g),g2=this.dive?g+DIVE:g*slow,dn=Math.max(0,-v[1]),t=up/g+(Math.sqrt(dn*dn+2*g2*top)-dn)/g2;return {t,p:[c[0]+v[0]*t*.985+(this.perk.glide&&!this.dive?this.perk.glide*.3*(t-up/g)**2:0),0,Math.max(-HALF,Math.min(HALF,c[2]+v[2]*t*.8))]}},
 // Noodle's neck and everyone's own size decide what counts as touching
 touching(o){const q=THINGS[o.type],R=(q.good?q.r:q.r*(this.perk.slip||1))+(q.good?this.reach:0)+(q.good||!this.perk.slip?.35:.1),c=this.mid();return Math.hypot(c[0]-o.x,c[2]-o.z)<R&&c[1]<q.h+.75},
 meet(o){const q=THINGS[o.type],v=this.vel(),c=this.mid(),h=(on,n)=>this.hits.push({n:n||10,p:c.slice(),on,thing:o});
  if(!q.good&&this.kicks>0){this.kicks--;this.kicked.add(o.id);this.used.set(o.id,this.t);h('kick');return}
  if(q.good)this.boosts++;this.used.set(o.id,this.t);
  if(o.type==='cannon'){this.held={o,t:0};h('load');return}
  if(q.good){const go=Math.min(this.fast*.9,q.go*this.lift.go+Math.max(0,v[0])*q.keep);this.send([go,q.up*this.lift.up+this.rebound(-Math.min(v[1],this.fallV)),v[2]*.5],-3-3*Math.min(1,q.go/15));if(o.type==='bomb'||o.type==='dynamite')this.soot=4;h(o.type,o.type==='dynamite'?40:20);return}
  for(const b of this.b)b.v=[b.v[0]*q.keep,Math.max(0,b.v[1])*q.keep*.4,b.v[2]*q.keep];h(o.type)},
 things(){const c=this.mid();
  if(this.held){const {o}=this.held,q=THINGS.cannon;this.held.t+=DT;this.stillT=0;const at=[o.x,1.5,o.z],d=[at[0]-c[0],at[1]-c[1],at[2]-c[2]];for(const b of this.b){b.p=mix(b.p,d,.35);b.v=[0,0,0]}
   if(this.held.t>q.hold){this.held=null;for(const b of this.b)b.p=mix(b.p,[1.2,1.2,0],1);this.send([q.go*this.lift.go,q.up*this.lift.up,0],-5);this.soot=4;this.hits.push({n:40,p:this.mid(),on:'cannon',thing:o})}return}
  for(const o of this.course.near(c[0],4,4)){const q=THINGS[o.type],was=this.inside.has(o.id);
   if(!this.touching(o)){if(was)this.inside.delete(o.id);continue}
   if(o.type==='fan'){if(!was){this.inside.add(o.id);if(!this.used.has(o.id)){this.boosts++;this.used.set(o.id,this.t)}this.hits.push({n:8,p:c.slice(),on:'fan',thing:o})}
    const v=this.vel(),k=Math.max(0,1-c[1]/(q.h+2));for(const b of this.b){if(v[1]<13*this.lift.up)b.v[1]+=(this.g*.6+q.lift*this.lift.up*k)*DT;if(v[0]<this.fast*.7)b.v[0]+=q.push*this.lift.go*DT}continue}
   if(was||this.kicked.has(o.id)||q.once&&this.used.has(o.id))continue;this.inside.add(o.id);this.meet(o);if(this.held)return}},
 rules(){let v=this.vel(),c=this.mid(),sp=len(v);const low=c[1]<1.4;
  if(this.soot>0)this.soot-=DT;
  if(!this.held){
   // steering: he leans and drifts sideways. It works in the air and a little on the ground, never adds forward speed, and can't start him moving again
   const want=this.steer*STEER.top*(low?.5:1)*Math.min(1,sp/6),dz=Math.max(-STEER.push*DT,Math.min(STEER.push*DT,want-v[2]));if(this.steer||!low&&!this.tugged)for(const q of this.b)q.v[2]+=dz*(this.steer?1:.25);
   // soft hedges along both sides
   const over=Math.abs(c[2])-HALF+1;if(over>0)for(const q of this.b)q.v[2]-=Math.sign(c[2])*Math.min(over,2)*40*DT}
  if(AIR)this.burn(c,v,sp);
  this.tugged=false;if(this.perk.pull&&!this.held&&c[1]<6)this.pull(c,v);
  this.things();this.fallV=this.vel()[1];
  if(this.perk.glide&&!this.dive&&!low&&this.fallV<-2)for(const q of this.b)q.v[0]+=this.perk.glide*DT;
  // Duchess folds her tail and drops
  if(this.dive&&!low)for(const q of this.b)q.v[1]-=DIVE*DT;
  // the big rigs throw faster than anything on the course can: that lasts until he first touches something, then his usual top speed is back within a few seconds
  if(this.used.size||low&&this.t>.5)this.topOff=true;if(this.topOff&&this.top>this.fast)this.top-=40*DT;
  v=this.vel();sp=len(v);const top=Math.max(this.fast,this.top);if(sp>top)for(const q of this.b)q.v=mix(q.v,v,top/sp-1);
  const k=sp<2&&low?.985:.9998;for(const q of this.b)q.v=[q.v[0]*k,q.v[1]*k,q.v[2]*k];
  c=this.mid();this.best=Math.max(this.best,c[0]);if(this.done)return;
  // once he is only shuffling along the grass, the flight is over
  this.stillT=sp<.8&&low?this.stillT+DT:0;this.lowT=sp<2.2&&low&&!this.held?this.lowT+DT:0;
  if(this.stillT>.35||this.lowT>1.2){const hop=this.hopsLeft.shift();if(hop){this.stillT=this.lowT=0;for(const q of this.b)q.v=mix(q.v,[hop[1],hop[0],0],1);this.hits.push({n:7,p:c.slice(),on:'huff'})}else this.done='still'}
  if(this.t>240)this.done='time'}});
Object.assign(Run.prototype,{
 // what a booster gives back of a fall: nothing for a gentle one, his full share once it is hard
 rebound(fall){return this.springy*Math.max(0,Math.min(fall,2.5*(fall-HARD)))},
 burn(c,v,sp){const y=c[1];if(y<AIR.out&&v[1]>0)this.peak=y;this.peak=Math.max(this.peak||0,y);const top=Math.max(AIR.y,this.peak*AIR.from);let want=0;
  if(this.peak>AIR.y&&v[1]<-3&&y<top&&y>AIR.out&&!this.held)want=Math.max(0,Math.min(1,(sp-AIR.slow)/(AIR.full-AIR.slow)))*Math.min(1,(top-y)/8)*Math.min(1,(y-AIR.out)/14);
  const h=this.heat||0;this.heat=want>h?Math.min(want,h+2.2*DT):Math.max(want,h-1.8*DT);this.heat=Math.min(this.heat,Math.max(0,(y-4)/24));
  if(this.heat>0){const k=1-AIR.drag*this.heat*sp*DT;for(const q of this.b)q.v=[q.v[0]*k,q.v[1]*k,q.v[2]*k];if(sp>(this.hotV||0))this.hotV=sp;this.coolV=sp}
  if(this.heat>.2&&!this.lit){this.lit=true;this.fires=(this.fires||0)+1;this.hotV=sp;this.hits.push({n:5,p:c.slice(),on:'fire'})}if(this.heat<.05&&this.lit){this.lit=false;this.soot=3;if(!this.braked||this.hotV-this.coolV>this.braked[0]-this.braked[1])this.braked=[this.hotV,this.coolV]}},
 // Zip's static: the nearest thing ahead draws her over if it is a booster and pushes her off if it isn't. Sideways only
 pull(c,v){let a=0;for(const o of this.course.near(c[0],0,16)){const q=THINGS[o.type],dx=o.x-c[0],dz=o.z-c[2],l=Math.abs(dz);if(dx<-1||dx>16||l>6||q.once&&this.used.has(o.id))continue;const k=(1-dx/20)*(1-l/8);a+=q.good?Math.sign(dz)*Math.min(1,l)*k:l<q.r+1.5?-(Math.sign(dz)||1)*k:0}
  a=Math.max(-1,Math.min(1,a))*this.perk.pull;this.tugged=Math.abs(a)>1;if(a*v[2]<0||Math.abs(v[2])<6)for(const q of this.b)q.v[2]+=a*DT;
  if(Math.abs(a)>3){if(!this.zapped){this.zapped=true;this.hits.push({n:2,p:c.slice(),on:'zap'})}}else this.zapped=false}});
Run.prototype.constructor=Run;

/* ---- how far that is. Each length was checked against two sources, listed in README.md ---- */
const MARKS=[
 {ft:305,name:'Statue of Liberty',as:'the Statue of Liberty is tall'},{ft:481,name:'Great Pyramid',as:'the Great Pyramid was tall when new'},{ft:555,name:'Washington Monument',as:'the Washington Monument is tall'},
 {ft:882,name:'Titanic',as:'the Titanic was long'},{ft:1250,name:'Empire State Building',as:'the Empire State Building is tall, up to its roof'},{ft:2717,name:'Burj Khalifa',as:'the Burj Khalifa, the tallest building in the world, is tall'},
 {ft:4200,name:'Golden Gate Bridge',as:'the Golden Gate Bridge stretches between its towers'},{ft:5280,name:'One mile',as:'one whole mile'},
 {ft:8981,name:'Whole Golden Gate',as:'the whole Golden Gate Bridge is long, end to end'},{ft:12388,name:'Mount Fuji',as:'Mount Fuji, the highest mountain in Japan, is tall'},{ft:19341,name:'Kilimanjaro',as:'Mount Kilimanjaro, the highest mountain in Africa, is tall'},
 {ft:29032,name:'Mount Everest',as:'Mount Everest, the highest mountain in the world, is tall'},{ft:35876,name:'Deepest ocean',as:'the deepest spot in the ocean goes down'},{ft:52800,name:'Ten miles',as:'ten whole miles'},
 {ft:70752,name:'Manhattan',as:'the island of Manhattan, in New York, is long'},{ft:92928,name:'Chesapeake Bay',as:'the bridge and tunnel across Chesapeake Bay are long'}];
const passed=ft=>MARKS.filter(m=>m.ft<=ft).pop()||null,ahead=ft=>MARKS.find(m=>m.ft>ft)||null;
const api={AIR,BOUNCE,Run,THINGS,PERK,perkOf,MARKS,FLAPS,SPEED,RIGS,ANGLES,FT,HALF,CHUNK,course,passed,ahead,BIRDS:Object.keys(PERK)};
if(typeof module!=='undefined')module.exports=api;else root.FLING=api;
})(this);
