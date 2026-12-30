// Flip Tide: how the dolphin swims, leaps, turns over and lands, and what it scores. No page access, so it also runs in Node for tests.
// He moves in an upright plane that "yaw" swings round: 0 all the time gives a game seen from the side, steering it gives one in full 3D.
// The two controls take anything from -1 to 1, so buttons, a finger or a tilted iPad can all drive them:
//   turn: + lifts his nose (in the air: a back flip), - drops it (a front flip).   lean: swings him left or right, in the water only.
(function(root){
const DT=1/120,TAU=Math.PI*2,FT=3.28084,ROUND=120; // a round lasts two minutes
const CRUISE=15,TOP=42,GRAV=20,BED=-30,TURN=3.3,SPIN=7.4,YAW=1.5; // metres and seconds. Gravity is twice the real one: leaps feel snappier
// how he comes down, by the angle between his nose and the way he is falling. keep: share of his speed, plus: added on top
const LAND=[{name:'perfect',to:.4,keep:1,plus:3.6,clean:true},{name:'clean',to:.8,keep:1,plus:1.6,clean:true},{name:'wobbly',to:1.4,keep:.75,plus:0},{name:'flop',to:9,keep:.35,plus:0}];
const HOP=.45; // seconds: anything shorter is only a hop and changes nothing
const FLIP=n=>100*n*(n+1)/2,HOOP=75,MAXX=5; // 1 flip 100, 2 flips 300, 3 flips 600; the chain multiplies up to 5 times
const mix=(a,b,k)=>a+(b-a)*k,wrap=a=>a-TAU*Math.round(a/TAU),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
/* ---- what waits along the way, the same for the same seed: a hoop over the water and a line of fish under it ---- */
const GAP=46,FISH=4;
function chunk(seed,i){const r=k=>rng(seed*.137+i*3.71+k*17.3),x=i*GAP;if(!i)return {hoop:null,fish:[]};
 const a=r(4)*1.2-.6,y=-6-r(3)*12,fish=[];for(let k=0;k<FISH;k++)fish.push({id:`f${i}.${k}`,x:x-GAP/2+k*3,y:clamp(y+Math.sin(a)*k*3,-24,-3),z:0});
 return {hoop:{id:'h'+i,x:x+r(1)*10-5,y:4+r(2)*r(5)*17,z:0,r:2.7},fish}}

class Swim{
 constructor(seed,secs){this.seed=seed||1;this.left=secs||ROUND;this.p=[0,-7,0];this.a=.25;this.yaw=0;this.s=CRUISE;this.v=[0,0];this.air=false;this.w=0;this.turn=0;this.lean=0;this.t=0;this.score=0;this.chain=1;this.taken=new Set();this.events=[];this.done=false;this.best={flips:0,high:0,chain:1,leap:0,leaps:0};this.fast=CRUISE;this.bits=new Map();this.v=[Math.cos(this.a)*this.s,Math.sin(this.a)*this.s]}
 at(i){let c=this.bits.get(i);if(!c){c=chunk(this.seed,i);this.bits.set(i,c)}return c}
 near(d){const i=Math.round(this.p[0]/GAP),n=Math.ceil((d||60)/GAP),o=[];for(let k=i-n;k<=i+n;k++)o.push(this.at(k));return o}
 speed(){return Math.hypot(this.v[0],this.v[1])}
 path(){return Math.atan2(this.v[1],this.v[0])}
 off(){return wrap(this.a-this.path())} // how far his nose is from the way he is moving
 say(on,o){this.events.push({on,...o})}
 step(){if(this.done)return;this.t+=DT;this.left-=DT;if(this.air)this.fly();else this.swim();
  const d=this.v[0]*DT;this.p[0]+=d*Math.cos(this.yaw);this.p[2]+=d*Math.sin(this.yaw);this.p[1]+=this.v[1]*DT;this.take();
  if(!this.air&&this.p[1]>0&&this.v[1]>0)this.leave();else if(this.air&&this.p[1]<=0)this.land();
  if(this.left<=0&&!this.air){this.left=0;this.done=true;this.say('end',{})}} // the last leap may be finished
 swim(){const quick=Math.pow(CRUISE/Math.max(CRUISE,this.s),.35);let want=this.turn*TURN*quick;
  // the sea bed bends him back up, whatever is pressed
  if(this.p[1]<BED+7&&Math.sin(this.a)<.1){const k=clamp((BED+7-this.p[1])/6,0,1);want=mix(want,(Math.cos(this.a)>=0?1:-1)*TURN*1.3,k)}
  this.w=mix(this.w,want,Math.min(1,DT*14));this.a+=this.w*DT;this.yaw+=this.lean*YAW*quick*DT;
  this.s+=this.s<CRUISE?10*DT:-(this.s-CRUISE)*.1*DT;this.s=clamp(this.s,3,TOP);
  const k=Math.min(1,DT*9);this.v[0]=mix(this.v[0],Math.cos(this.a)*this.s,k);this.v[1]=mix(this.v[1],Math.sin(this.a)*this.s,k);
  if(this.p[1]<BED){this.p[1]=BED;this.v[1]=Math.max(0,this.v[1])}}
 leave(){this.air=true;this.t0=this.t;this.high=0;this.spun=0;this.front=this.back=0;this.hoops=0;this.a0=this.path();this.a=this.a0+wrap(this.a-this.a0);this.rel=this.a-this.a0;this.fast=Math.max(this.fast,this.speed());this.say('leap',{v:this.speed()})}
 fly(){const was=this.path();this.v[1]-=GRAV*DT;
  // with nothing pressed, he gently lines himself up with the way he is falling, so letting go in time is enough
  let want=this.turn*SPIN;if(!this.turn){const o=this.off();want=(Math.abs(o)<1.2?-o*2.2:0)+wrap(this.path()-was)/DT}
  this.w=mix(this.w,want,Math.min(1,DT*(this.turn?12:22)));this.a+=this.w*DT;this.rel+=this.w*DT-wrap(this.path()-was);
  this.high=Math.max(this.high,this.p[1]);const n=this.flips();if(n>this.spun){this.spun=n;this.say('flip',{n,back:this.rel>0})}}
 // whole turns so far, counted against his own path, so a plain arc is none. The last bit of a turn counts once he could land it
 flips(){return Math.floor((Math.abs(this.rel)+LAND[1].to)/TAU)}
 land(){const time=this.t-this.t0,o=Math.abs(this.off()),how=LAND.find(l=>o<l.to),n=this.flips(),ft=this.high*FT,back=this.rel>0;this.air=false;this.p[1]=-.01;this.a=this.path()+this.off();
  if(time<HOP){this.s=this.speed();this.say('hop',{v:this.s});return}
  this.s=clamp(this.speed()*how.keep+how.plus,5,TOP);this.v=this.v.map(v=>v*how.keep);if(!how.clean)this.a=mix(this.a,this.path(),.5);
  const base=Math.round(ft)+FLIP(n)+this.hoops*HOOP,x=how.clean?this.chain:1,pts=Math.round((how.clean?base:base/2)*x);
  this.score+=pts;const B=this.best;B.leaps++;B.high=Math.max(B.high,ft);if(how.clean){B.flips=Math.max(B.flips,n);B.leap=Math.max(B.leap,pts);B.chain=Math.max(B.chain,x)}
  this.say('land',{how:how.name,clean:!!how.clean,n,back,ft,pts,x,hoops:this.hoops});
  if(!how.clean)this.chain=1;else if(n||this.hoops)this.chain=Math.min(MAXX,this.chain+1)} // a clean leap with a trick in it builds the chain, a plain one keeps it
 take(){for(const c of this.near(8)){const h=c.hoop;
   if(h&&this.air&&!this.taken.has(h.id)&&Math.hypot(this.p[0]-h.x,this.p[1]-h.y,this.p[2]-h.z)<h.r){this.taken.add(h.id);this.hoops++;this.say('hoop',{p:[h.x,h.y,h.z]})}
   if(!this.air)for(const f of c.fish)if(!this.taken.has(f.id)&&Math.hypot(this.p[0]-f.x,this.p[1]-f.y,this.p[2]-f.z)<2.2){this.taken.add(f.id);this.s=Math.min(TOP,this.s+.9);this.say('fish',{p:[f.x,f.y,f.z]})}}}
 // where and when he comes down, and whether he would land it if the controls were let go now
 landing(){if(!this.air)return null;const y=Math.max(0,this.p[1]),v=this.v[1],t=(v+Math.sqrt(v*v+2*GRAV*y))/GRAV,d=this.v[0]*t;
  let a=this.off(),k=Math.max(0,t-.06);a=Math.abs(a)<1.2?a*Math.exp(-2.2*k):a;return {t,p:[this.p[0]+d*Math.cos(this.yaw),0,this.p[2]+d*Math.sin(this.yaw)],good:Math.abs(a)<LAND[1].to}}
}
const api={Swim,chunk,DT,ROUND,FT,CRUISE,TOP,GRAV,BED,GAP,LAND,FLIP,HOOP,MAXX};
if(typeof module!=='undefined')module.exports=api;else root.SWIM=api;
})(this);
