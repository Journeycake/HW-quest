// Flip Tide: how the dolphin swims, leaps, turns over and lands, and what it scores. No page access, so it also runs in Node for tests.
// He moves in an upright plane that "yaw" swings round. y is up, and 0 is the surface.
// The controls take anything from -1 to 1, so a stick, keys or a tilted iPad can all drive them:
//   turn: how steeply he points up (+) or down (-).   lean: swings him right (+) or left (-).   Both work in the water only.
//   flip: 1 a back flip, -1 a front flip, for as long as it is held in the air.
//   twist: 1 a barrel roll.   twirl: 1 a tail spin.   Both in the air, once bought. A roll and a flip together make a corkscrew.
(function(root){
const DT=1/120,TAU=Math.PI*2,FT=3.28084,ROUND=120; // a round lasts two minutes
const CRUISE=15,TOP=42,GRAV=20,BED=-30,TURN=3.3,STEEP=1.36,SPIN=7.4,YAW=1.5; // metres and seconds. Gravity is twice the real one: leaps feel snappier
// how he comes down, by the angle between his nose and the way he is falling. keep: share of his speed, plus: added on top
const LAND=[{name:'perfect',to:.4,keep:1,plus:3.6,clean:true},{name:'clean',to:.8,keep:1,plus:1.6,clean:true},{name:'wobbly',to:1.4,keep:.75,plus:0},{name:'flop',to:9,keep:.35,plus:0}];
// what each step bought in the shop adds. fling/shop.js says the same numbers in words
const ROLL=9,WHIRL=8.4,TRI=n=>n*(n+1)/2,ROLLS=n=>50*TRI(n),SPINS=n=>60*TRI(n),CORK=60; // turning speeds, and points: like flips, each one more in the same leap is worth more. CORK is on top, for each corkscrew
const UP={speed:.06,leap:.08,spin:.1,chain:1,land:4*Math.PI/180,fish:.15,magnet:[0,5,7.5,10],gold:3,save:1};
const HOP=.45; // seconds: anything shorter is only a hop and changes nothing
const FLIP=n=>100*n*(n+1)/2,HOOP=75,MAXX=5; // 1 flip 100, 2 flips 300, 3 flips 600; the chain multiplies up to 5 times
const mix=(a,b,k)=>a+(b-a)*k,wrap=a=>a-TAU*Math.round(a/TAU),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
/* ---- the lagoon: hoops over the water and schools of fish under it, the same for the same seed. What is taken comes back after a while ---- */
const AREA=130,EDGE=14,HOOPS=16,SCHOOLS=14,FISH=5,BACK=18; // metres from the middle to the buoys, how far he may drift past them, how many, seconds until they return
function lagoon(seed){const r=(i,k)=>rng(seed*.137+i*3.71+k*17.3),spot=(i,n,k)=>{const a=(i+r(i,k)*.7)/n*TAU*3.3,d=AREA*(.2+.68*Math.sqrt((i+.5)/n));return [Math.cos(a)*d,Math.sin(a)*d]};
 const hoops=[],fish=[];for(let i=0;i<HOOPS;i++){const [x,z]=spot(i,HOOPS,1);hoops.push({id:'h'+i,x,z,y:5+r(i,2)*r(i,3)*11,r:4.4,yaw:r(i,4)*TAU,rank:r(i,9)})}
 for(let i=0;i<SCHOOLS;i++){const [x,z]=spot(i,SCHOOLS,6),y=-6-r(i,7)*12,d=r(i,8)*TAU;for(let k=0;k<FISH;k++)fish.push({id:`f${i}.${k}`,x:x+Math.cos(d)*(k-2)*3,y:y+Math.sin(k*1.3+i)*1.2,z:z+Math.sin(d)*(k-2)*3,yaw:d})}
 return {hoops,fish}}

class Swim{
 // gear: what was bought, as {d_speed: steps, ...}
 constructor(seed,secs,gear){const u=k=>gear&&gear['d_'+k]||0;this.top=TOP*(1+UP.speed*u('speed'));this.cruise=CRUISE*(1+UP.speed*u('speed'));this.lift=Math.sqrt(1+UP.leap*u('leap'));this.spin=SPIN*(1+UP.spin*u('spin'));this.maxx=MAXX+UP.chain*u('chain');this.room=UP.land*u('land');this.meal=1.2*(1+UP.fish*u('fish'));this.pull=UP.magnet[u('magnet')];this.saves=UP.save*u('save');this.quick=1+UP.spin*u('spin');this.tricks=u('tricks');this.twist=this.twirl=0;this.tw=this.sp=this.wt=this.ws=this.cork=this.up=0;
  this.seed=seed||1;this.left=secs||ROUND;this.p=[0,-7,0];this.a=.25;this.yaw=0;this.s=this.cruise;this.v=[0,0];this.air=false;this.w=0;this.turn=0;this.lean=0;this.flip=0;this.bank=0;this.t=0;this.score=0;this.chain=1;this.taken=new Map();this.map=lagoon(this.seed);[...this.map.hoops].sort((a,b)=>a.rank-b.rank).slice(0,UP.gold*u('gold')).forEach(h=>{h.gold=true});for(const f of this.map.fish)f.home=[f.x,f.y,f.z];this.events=[];this.done=false;this.best={flips:0,high:0,chain:1,leap:0,leaps:0};this.fast=this.cruise;this.v=[Math.cos(this.a)*this.s,Math.sin(this.a)*this.s]}
 here(o){const t=this.taken.get(o.id);return t===undefined||this.t-t>BACK}
 speed(){return Math.hypot(this.v[0],this.v[1])}
 path(){return Math.atan2(this.v[1],this.v[0])}
 off(){return wrap(this.a-this.path())} // how far his nose is from the way he is moving
 say(on,o){this.events.push({on,...o})}
 step(){if(this.done)return;this.t+=DT;this.left-=DT;if(this.air)this.fly();else this.swim();
  const d=this.v[0]*DT;this.p[0]+=d*Math.cos(this.yaw);this.p[2]+=d*Math.sin(this.yaw);this.p[1]+=this.v[1]*DT;this.take();
  if(!this.air&&this.p[1]>0&&this.v[1]>0)this.leave();else if(this.air&&this.p[1]<=0)this.land();
  if(this.left<=0&&!this.air){this.left=0;this.done=true;this.say('end',{})}} // the last leap may be finished
 swim(){const quick=Math.pow(this.cruise/Math.max(this.cruise,this.s),.35);let to=this.turn*STEEP,lean=this.lean,hard=1;
  // the sea bed bends him back up, and past the buoys he is turned back to the middle, whatever is pressed
  if(this.p[1]<BED+8)to=Math.max(to,mix(-STEEP,.5,clamp((BED+8-this.p[1])/6,0,1)));
  const far=Math.hypot(this.p[0],this.p[2]);if(far>AREA){const o=wrap(Math.atan2(-this.p[2],-this.p[0])-this.yaw),k=clamp((far-AREA)/EDGE,0,1);lean=mix(lean,clamp(o*2,-1,1),k);hard=1+k*1.6}
  this.w=mix(this.w,clamp((to-this.a)*6,-TURN,TURN)*quick,Math.min(1,DT*14));this.a+=this.w*DT;this.bank=mix(this.bank,lean,Math.min(1,DT*7));this.yaw+=this.bank*YAW*quick*hard*DT;
  this.s+=this.s<this.cruise?10*DT:-(this.s-this.cruise)*.1*DT;this.s=clamp(this.s,3,this.top);
  const k=Math.min(1,DT*9);this.v[0]=mix(this.v[0],Math.cos(this.a)*this.s,k);this.v[1]=mix(this.v[1],Math.sin(this.a)*this.s,k);
  if(this.p[1]<BED){this.p[1]=BED;this.v[1]=Math.max(0,this.v[1])}}
 leave(){this.air=true;this.v[1]*=this.lift;this.t0=this.t;this.high=0;this.spun=0;this.front=this.back=0;this.hoops=this.gold=0;this.tw=this.sp=this.wt=this.ws=this.cork=0;this.a0=this.path();this.a=this.a0+wrap(this.a-this.a0);this.rel=this.a-this.a0;this.fast=Math.max(this.fast,this.speed());this.say('leap',{v:this.speed()})}
 fly(){const was=this.path();this.v[1]-=GRAV*DT;
  // with nothing pressed, he gently lines himself up with the way he is falling, so letting go in time is enough
  const twirl=this.twirl>0&&this.tricks>1,flip=twirl?0:this.flip,twist=!twirl&&this.twist>0&&this.tricks>(flip?2:0);
  let want=flip*this.spin;if(!flip){const o=this.off();want=(Math.abs(o)<1.2?-o*2.2:0)+wrap(this.path()-was)/DT}
  this.bank=mix(this.bank,0,Math.min(1,DT*4));this.w=mix(this.w,want,Math.min(1,DT*(flip?12:22)));this.a+=this.w*DT;this.rel+=this.w*DT-wrap(this.path()-was);
  // let go, a roll or a spin settles on the nearest whole turn
  this.wt=mix(this.wt,twist?ROLL*this.quick:-wrap(this.tw)*6,Math.min(1,DT*20));this.tw+=this.wt*DT;this.ws=mix(this.ws,twirl?WHIRL*this.quick:-wrap(this.sp)*6,Math.min(1,DT*20));this.sp+=this.ws*DT;if(twist&&flip)this.cork+=Math.min(Math.abs(this.w),this.wt)*DT;
  this.up=mix(this.up,twirl||Math.abs(wrap(this.sp))>.5?1:0,Math.min(1,DT*9)); // how upright he stands in a tail spin, for the picture only
  this.high=Math.max(this.high,this.p[1]);const n=this.turns();if(n>this.spun){this.spun=n;this.say('flip',{n,back:this.rel>0})}}
 // whole turns so far, counted against his own path, so a plain arc is none. The last bit of a turn counts once he could land it
 flips(){return Math.floor((Math.abs(this.rel)+LAND[1].to+this.room)/TAU)}
 whole(a){return Math.max(0,Math.floor((a+LAND[1].to+this.room)/TAU))}
 rolls(){return this.whole(this.tw)}
 spins(){return this.whole(this.sp)}
 corks(){return Math.min(Math.floor((this.cork+1.9)/TAU),this.flips(),this.rolls())}
 turns(){return this.flips()+this.rolls()+this.spins()}
 land(){const rolls=this.rolls(),spins=this.spins(),corks=this.corks(),left=[wrap(this.tw),wrap(this.sp)];
  const time=this.t-this.t0,o=Math.max(Math.abs(this.off()),Math.abs(left[0]),Math.abs(left[1])),how=LAND.find((l,i)=>o<l.to+(i===1||i===2?this.room:0)),n=this.flips(),ft=this.high*FT,back=this.rel>0;this.air=false;this.p[1]=-.01;const o2=this.off();this.v[1]/=this.lift; // leap power lifts him, but doesn't pile up from leap to leap
  this.a=this.path()+o2;
  if(time<HOP){this.s=this.speed();this.say('hop',{v:this.s});return}
  this.s=clamp(this.speed()*how.keep+how.plus,5,this.top);this.v=this.v.map(v=>v*how.keep);if(!how.clean)this.a=mix(this.a,this.path(),.5);
  const any=n+rolls+spins,base=Math.round(ft)+FLIP(n)+ROLLS(rolls)+SPINS(spins)+CORK*corks+(this.hoops+this.gold)*HOOP,x=how.clean?this.chain:1,pts=Math.round((how.clean?base:base/2)*x);
  this.score+=pts;const B=this.best;B.leaps++;B.high=Math.max(B.high,ft);if(how.clean){B.flips=Math.max(B.flips,n);B.leap=Math.max(B.leap,pts);B.chain=Math.max(B.chain,x)}
  const saved=!how.clean&&this.chain>1&&this.saves>0;if(saved)this.saves--;
  this.say('land',{how:how.name,saved,saves:this.saves,gold:this.gold,clean:!!how.clean,n,any,rolls,spins,corks,left,back,ft,pts,x,hoops:this.hoops});
  if(!how.clean){if(!saved)this.chain=1}else if(any||this.hoops)this.chain=Math.min(this.maxx,this.chain+1)} // a clean leap with a trick in it builds the chain, a plain one keeps it
 take(){const p=this.p,d=o=>Math.hypot(p[0]-o.x,p[1]-o.y,p[2]-o.z);
  if(this.air){for(const h of this.map.hoops)if(d(h)<h.r&&this.here(h)){this.taken.set(h.id,this.t);this.hoops++;if(h.gold)this.gold++;this.say('hoop',{gold:!!h.gold,p:[h.x,h.y,h.z],id:h.id})}}
  else for(const f of this.map.fish){if(!this.here(f))continue;const n=d(f);if(n<2.6){this.taken.set(f.id,this.t);this.s=Math.min(this.top,this.s+this.meal);this.say('fish',{p:[f.x,f.y,f.z]});[f.x,f.y,f.z]=f.home}
   else if(n<this.pull){const k=Math.min(1,22*DT/n);f.x+=(p[0]-f.x)*k;f.y=Math.min(-1,f.y+(p[1]-f.y)*k);f.z+=(p[2]-f.z)*k}}} // the magnet
 // where and when he comes down, and whether he would land it if the controls were let go now
 landing(){if(!this.air)return null;const y=Math.max(0,this.p[1]),v=this.v[1],t=(v+Math.sqrt(v*v+2*GRAV*y))/GRAV,d=this.v[0]*t;
  let a=this.off(),k=Math.max(0,t-.06);a=Math.abs(a)<1.2?a*Math.exp(-2.2*k):a;return {t,p:[this.p[0]+d*Math.cos(this.yaw),0,this.p[2]+d*Math.sin(this.yaw)],good:[a,wrap(this.tw+this.wt/20)*Math.exp(-5*k),wrap(this.sp+this.ws/20)*Math.exp(-5*k)].every(x=>Math.abs(x)<LAND[1].to+this.room)}}
}
const api={Swim,lagoon,DT,ROUND,FT,CRUISE,TOP,GRAV,BED,AREA,EDGE,BACK,LAND,FLIP,HOOP,MAXX,UP,SPIN,ROLLS,SPINS,CORK};
if(typeof module!=='undefined')module.exports=api;else root.SWIM=api;
})(this);
