// The birds' little performances: while they wait in the spoon, when they land in a nest, and after a miss.
// Only for show. The physics never reads this file, and touching the controls ends an act at once.
// An act moves the balls the 3D models hang from, so every model can play it without knowing about it.
import * as T from './lib/three.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),S=Math.sin,P=Math.PI;
const part=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),ease=(t,a,b)=>{const k=part(t,a,b);return k*k*(3-2*k)};
const hump=(t,a,b)=>S(P*part(t,a,b)); // up and back down between two times
const hold=(t,a,b,r)=>ease(t,a,a+(r||.25))*(1-ease(t,b-(r||.25),b)); // up, stay, back down
const spin=(t,a,b,n)=>t>=b?0:ease(t,a,b)*2*P*(n||1); // whole turns, so there is nothing to unwind
const hops=(t,a,b,per,h)=>t>a&&t<b?h*Math.abs(S(P*(t-a)/per)):0;
// how high and how far out each bird can lift a wing
const REACH={scrap:[.95,.85],noodle:[.6,.55],mop:[.62,.78],dumpling:[.62,.85],duchess:[.7,.65],zip:[.55,.62],pip:[.3,.42],boots:[.85,.7],major:[.85,.72]};

/* o: face 0..1 turns to the player, yaw/pitch/roll in radians (pitch up is nose up), y: lift, mood: face to pull.
   o.head(x,y,z), o.wing(side,how high,forward), o.foot(side,up), o.tail(x,y,z) move those parts from where they rest. L is -1, R is 1.
   d: seconds. ev: [when, what]: silly is a call in his own voice, star and fluff are little bursts. */
const ACTS={
 scrap:{
  wait:[ // turns round, wings on hips, taps his foot and leans in to glare
   {d:3.4,ev:[[.5,'silly']],f(t,o){o.face=1;o.mood='smug';const k=hold(t,.4,3.1);o.wing(-1,.25*k,.1);o.wing(1,.25*k,.1);o.foot(1,k*.16*Math.abs(S(t*13)));const lean=hold(t,1.3,2.8);o.head(.3*lean,.1*lean,.05*lean*S(t*3));o.pitch=.06*lean}},
   // shakes his head at the whole idea, then throws up his wings
   {d:3.2,ev:[[.4,'silly'],[2,'flap']],f(t,o){o.face=1;const k=hold(t,.4,1.8);o.head(0,0,.26*k*S(t*12));o.yaw=.18*k*S(t*12+.6);const w=hold(t,1.9,2.9);o.wing(-1,w);o.wing(1,w);o.y=.12*hump(t,1.9,2.3);o.mood=w>.3?'ouch':'smug'}}],
  // looks both ways, does one tiny secret wiggle, then pretends nothing happened
  win:{d:2.9,ev:[[1.15,'silly']],f(t,o){o.face=1;o.mood='smug';o.head(0,0,.3*(hump(t,.3,.7)-hump(t,.7,1.1)));const k=hold(t,1.1,2.1,.12);o.roll=.38*k*S(t*19);o.y=k*.14*Math.abs(S(t*19));o.wing(-1,k*(.5+.4*S(t*19)));o.wing(1,k*(.5-.4*S(t*19)))}},
  // turns his back on you
  sulk:{d:2.6,ev:[[1.2,'silly']],f(t,o){o.face=1;o.yaw=P*ease(t,.5,.9);o.mood='smug';const k=hold(t,.8,2.4);o.pitch=.1*k;o.foot(-1,k*.15*Math.abs(S(t*12)));o.head(-.05*k,.08*k,.34*hump(t,1.6,2.3))}}},
 noodle:{
  wait:[ // his neck droops lower and lower until his beak bumps the spoon, and up he springs
   {d:3.6,ev:[[2.05,'silly'],[2.05,'fluff']],f(t,o){o.face=1;const k=ease(t,.4,1.95)*(1-ease(t,2.05,2.3));o.head(1.0*k,-1.15*k,.12*k*S(t*5));o.mood=t>2.05&&t<3?'ouch':'calm';const b=hold(t,2.1,3.3,.1);o.head(.1*b*S(t*24),.16*b,.22*b*S(t*17));o.y=.18*hump(t,2.05,2.4)}},
   // follows something nobody else can see, all the way round
   {d:3.6,ev:[[.6,'silly']],f(t,o){o.face=1;const k=hold(t,.3,3.3,.4),a=t*4.2;o.head(.62*k*Math.cos(a),-.3*k,.62*k*S(a));o.wing(-1,.4*k*Math.abs(S(t*8)));o.wing(1,.4*k*Math.abs(S(t*8+1)));o.mood='calm'}}],
  // helicopter neck
  win:{d:2.9,ev:[[.9,'silly'],[1,'star']],f(t,o){o.face=1;const k=hold(t,.3,2.6,.3),a=t*13;o.head(.6*k*Math.cos(a),-.22*k,.6*k*S(a));o.wing(-1,k);o.wing(1,k);o.y=hops(t,.3,2.6,.38,.2);o.mood=k>.5?'ouch':'smug'}},
  // looks for the nest: over there? up? behind him? under him?
  sulk:{d:2.8,ev:[[.9,'silly']],f(t,o){o.face=1;o.mood='calm';o.head(.1,-.1,.75*hump(t,.2,.8));o.head(0,-.1,-.75*hump(t,.8,1.35));o.head(-.7*hump(t,1.35,1.9),-.25*hump(t,1.35,1.9),0);const u=hump(t,1.9,2.6);o.head(.75*u,-1.25*u,0)}}},
 mop:{
  wait:[ // shakes himself like a wet dog
   {d:3,ev:[[.6,'fluff'],[.7,'silly'],[1,'fluff'],[1.4,'fluff']],f(t,o){o.face=1;const k=hold(t,.5,2.1,.2);o.roll=.55*k*S(t*30);o.yaw=.3*k*S(t*30+1);o.wing(-1,k*(.5+.5*S(t*30)));o.wing(1,k*(.5-.5*S(t*30)));o.y=.05*k;o.mood=k>.3?'ouch':'smug'}},
   // bounces in a circle because he can
   {d:3.2,ev:[[.4,'silly'],[1.6,'flap']],f(t,o){o.face=1;o.y=hops(t,.3,2.7,.4,.42);o.yaw=spin(t,.3,2.7,2);const k=hold(t,.3,2.7);o.wing(-1,k*Math.abs(S(t*16)));o.wing(1,k*Math.abs(S(t*16)));o.mood=k>.3?'ouch':'smug'}}],
  // a backflip, then another
  win:{d:3,ev:[[.4,'silly'],[.8,'star'],[1.7,'star']],f(t,o){o.face=1;o.y=1.15*hump(t,.4,1.15)+1.15*hump(t,1.3,2.05)+hops(t,2.1,2.8,.35,.2);o.pitch=spin(t,.42,1.1,1)+spin(t,1.32,2,1);const k=hold(t,.3,2.8);o.wing(-1,k);o.wing(1,k);o.mood=k>.3?'ouch':'smug'}},
  // no sulking here: he lies on his back, kicks his feet and laughs
  sulk:{d:2.8,ev:[[.6,'silly'],[1.5,'fluff']],f(t,o){o.face=1;const k=hold(t,.2,2.6,.3);o.pitch=1.25*k;o.roll=.2*k*S(t*11);o.foot(-1,k*.3*S(t*18));o.foot(1,-k*.3*S(t*18));o.wing(-1,k*Math.abs(S(t*9)));o.wing(1,k*Math.abs(S(t*9)));o.mood=k>.4?'ouch':'smug'}}},
 dumpling:{
  wait:[ // nods off, tips slowly over, and catches himself at the last moment
   {d:4,ev:[[.7,'silly'],[2.75,'flap']],f(t,o){o.face=1;const k=ease(t,.4,2.7)*(1-ease(t,2.72,2.95));o.roll=1.05*k;o.pitch=-.15*k;o.y=.03*S(t*3)*k;const w=hold(t,2.72,3.6,.1);o.wing(-1,w*Math.abs(S(t*20)));o.wing(1,w*Math.abs(S(t*20)));o.roll-=.16*w*S(t*15);o.mood=w>.2?'ouch':'calm'}},
   // the biggest yawn on the roof
   {d:3.6,ev:[[.8,'silly']],f(t,o){o.face=1;const k=hold(t,.5,2.6,.6);o.pitch=.5*k;o.y=.1*k;o.wing(-1,k);o.wing(1,k);o.foot(-1,.1*k);o.foot(1,.1*k);o.roll=.08*k*S(t*22);o.mood=k>.45?'ouch':'calm';o.pitch-=.3*hump(t,2.7,3.5)}}],
  // turns round twice like a dog on a bed, then flops over
  win:{d:3.2,ev:[[1.75,'fluff'],[1.8,'silly']],f(t,o){o.face=1;o.yaw=spin(t,.2,1.5,2);o.y=hops(t,.2,1.5,.33,.08);const k=ease(t,1.5,1.8);o.roll=1.3*k;o.pitch=.06*k*S(t*2.4);o.mood='calm'}},
  // already asleep, feet twitching
  sulk:{d:2.8,ev:[[.8,'silly']],f(t,o){o.face=1;const k=ease(t,.2,.9);o.roll=-1.35*k;o.y=.04*k*S(t*3.4);o.foot(-1,k*.14*Math.max(0,S(t*15))*(S(t*2.2)>0?1:0));o.foot(1,k*.1*Math.max(0,S(t*13+1)));o.mood='calm'}}},
 duchess:{
  wait:[ // one slow turn so everyone can see, and a royal wave
   {d:4,ev:[[1.9,'silly']],f(t,o){o.face=1;o.yaw=spin(t,.2,1.8,1);const k=hold(t,1.8,3.7);o.wing(1,k*(.9+.1*S(t*9)),.3*k*S(t*9));o.head(0,.06*k,.08*k*S(t*3));o.tail(0,.12*k,.16*k*S(t*6));o.mood='smug'}},
   // tosses her head, sniffs, and looks away
   {d:3.4,ev:[[1,'silly']],f(t,o){o.face=1;const k=hump(t,.4,1);o.head(.3*k,-.42*k,.3*k);const u=hold(t,1,3,.15);o.head(-.12*u,.1*u,-.16*u);o.pitch=.3*u;o.yaw=-.7*ease(t,1.5,1.9)*(1-ease(t,2.8,3.2));o.tail(0,.1*u,.1*u*S(t*15));o.mood='smug'}}],
  // a very deep bow, then another for the balcony
  win:{d:3.1,ev:[[.5,'silly'],[1.6,'star']],f(t,o){o.face=1;const k=hold(t,.4,1.5,.35),j=hold(t,1.7,2.8,.35);o.pitch=-.6*(k+j);o.yaw=-.5*k+.5*j;o.head(.2*(k+j),-.22*(k+j),0);o.wing(-1,.75*(k+j));o.wing(1,.75*(k+j));o.tail(0,.2*(k+j),0);o.mood='smug'}},
  // turns her back, tail in your face, then peeks to check you saw
  sulk:{d:2.9,ev:[[.6,'silly']],f(t,o){o.face=1;o.yaw=P*.92*ease(t,.2,.7);const k=ease(t,.6,.9);o.pitch=.24*k;o.tail(0,.1*k,.2*k*S(t*10)*(1-ease(t,1.6,1.8)));const p=hold(t,1.7,2.7,.12);o.head(-.24*p,0,.3*p);o.mood=p>.4?'calm':'smug'}}},
 zip:{
  wait:[ // looks here! here! here! here!
   {d:3,ev:[[.3,'silly'],[1.5,'silly']],f(t,o){o.face=1;const k=hold(t,.2,2.6,.1),n=Math.floor(t/.24);o.yaw=k*[0,1.9,-1.2,.8,-2.3,1.3,-.6,2.4,-1.7,.4,-1][n%11];o.y=k*hops(t,0,3,.24,.26);o.wing(-1,k*Math.abs(S(t*40)));o.wing(1,k*Math.abs(S(t*40)));o.mood=k>.3?'ouch':'calm'}},
   // charges up, hums, hums faster, and pops
   {d:3.2,ev:[[.4,'silly'],[1.9,'star'],[1.9,'silly'],[2.2,'star']],f(t,o){o.face=1;const k=part(t,.3,1.85)*(t<1.88?1:0);o.roll=.22*k*S(t*55);o.y=-.08*k+1.1*hump(t,1.88,2.6);o.yaw=.2*k*S(t*47)+spin(t,1.88,2.6,3);o.wing(-1,t>1.88?hold(t,1.88,2.8,.1):0);o.wing(1,t>1.88?hold(t,1.88,2.8,.1):0);o.mood=t>1.88&&t<2.8?'ouch':'calm'}}],
  // a victory lap at top speed, on the spot
  win:{d:2.8,ev:[[.3,'silly'],[.5,'star'],[1.2,'star'],[1.9,'star']],f(t,o){o.face=1;const k=hold(t,.2,2.4,.15);o.yaw=spin(t,.2,2.3,5);o.y=hops(t,.2,2.4,.22,.32);o.roll=.3*k*S(t*28);o.wing(-1,k);o.wing(1,k);o.mood=k>.3?'ouch':'smug'}},
  // out of juice: droops, fizzles, and one last spark brings her back
  sulk:{d:2.8,ev:[[1.7,'star'],[1.7,'silly']],f(t,o){o.face=1;const k=ease(t,.2,1.1)*(1-ease(t,1.7,1.8));o.pitch=-.7*k;o.y=-.1*k+.5*hump(t,1.7,2.2);o.roll=.1*k*S(t*50)*(S(t*7)>.3?1:0);const w=hold(t,1.7,2.6,.1);o.wing(-1,w);o.wing(1,w);o.mood=w>.3?'ouch':'dizzy'}}},
 pip:{
  wait:[ // marches up and down like a very small giant, then a salute
   {d:3.6,ev:[[.3,'silly'],[2.7,'star']],f(t,o){o.face=1;const k=hold(t,.2,2.4,.2);o.yaw=.9*k*S(t*2.9);o.y=hops(t,.2,2.4,.3,.1);o.foot(-1,k*.16*Math.max(0,S(t*10.5)));o.foot(1,k*.16*Math.max(0,-S(t*10.5)));o.wing(-1,.5*k*Math.abs(S(t*10.5)));const w=hold(t,2.5,3.4,.12);o.wing(1,.5*k*Math.abs(S(t*10.5+1.5))+w,.2*w);o.head(0,.06*w,0);o.mood='smug'}},
   // shows off his muscles, one side and then the other, and tips over from the weight of his head
   {d:3.6,ev:[[.4,'silly'],[2.45,'fluff']],f(t,o){o.face=1;const a=hold(t,.3,1.1,.15),b=hold(t,1.2,2,.15);o.wing(-1,a);o.wing(1,b);o.roll=.25*(b-a);const k=ease(t,2.05,2.4)*(1-ease(t,2.95,3.3));o.pitch=-1.35*k;o.y=.08*k;o.foot(-1,.2*k*S(t*20));o.foot(1,-.2*k*S(t*20));o.mood=k>.3?'ouch':'smug'}}],
  // crows from the very top of his toes, wings out
  win:{d:3,ev:[[.4,'silly'],[.9,'star'],[1.9,'star']],f(t,o){o.face=1;const k=hold(t,.3,1.7,.2);o.pitch=.5*k;o.head(-.08*k,.1*k,0);o.wing(-1,k);o.wing(1,k);o.y=.12*k+hops(t,1.8,2.8,.25,.3);o.yaw=spin(t,1.8,2.7,2);o.mood=k>.3?'ouch':'smug'}},
  // looks round to see who saw, then stamps at the ground for being in his way
  sulk:{d:2.7,ev:[[1.1,'silly'],[1.5,'fluff']],f(t,o){o.face=1;o.head(0,0,.16*(hump(t,.2,.6)-hump(t,.6,1)));const k=hold(t,1.05,2.4,.15);o.y=k*.16*Math.abs(S(t*13));o.foot(-1,k*.12*S(t*13));o.foot(1,-k*.12*S(t*13));o.pitch=-.2*k;o.wing(-1,.5*k);o.wing(1,.5*k);o.mood=k>.4?'ouch':'smug'}}},
 boots:{
  wait:[ // checks to the left, checks to the right, checks the left again, just in case
   {d:3.6,ev:[[.5,'silly']],f(t,o){o.face=1;const k=hump(t,.2,1)-hump(t,1,1.8)+hump(t,1.8,2.4)-hump(t,2.4,2.9);o.yaw=.55*k;o.head(.05*Math.abs(k),.1*Math.abs(k),.24*k);o.y=-.04*Math.abs(k);const w=hold(t,.3,3.2);o.wing(-1,.22*w,.5*w);o.wing(1,.22*w,.5*w);o.mood='calm'}},
   // counts his boots: one, two. Again: one, two
   {d:3.6,ev:[[.4,'silly'],[2.6,'fluff']],f(t,o){o.face=1;const a=hump(t,.4,1)+hump(t,1.6,2.1),b=hump(t,1,1.6)+hump(t,2.1,2.6);o.foot(-1,.42*a);o.foot(1,.42*b);o.head(.2*(a+b),-.22*(a+b),.16*(b-a));o.roll=.1*(a-b);const w=hold(t,2.65,3.3,.1);o.y=.1*hump(t,2.65,3);o.wing(-1,.5*w);o.wing(1,.5*w);o.mood=w>.4?'ouch':'calm'}}],
  // can't believe it, then a tap dance
  win:{d:3.1,ev:[[.7,'silly'],[1.1,'fluff'],[1.8,'fluff'],[2.3,'star']],f(t,o){o.face=1;const w=hold(t,.1,.7,.12),k=hold(t,.75,2.9,.15);o.head(0,.08*w,.18*w*S(t*14));o.foot(-1,k*.4*Math.max(0,S(t*15)));o.foot(1,k*.4*Math.max(0,-S(t*15)));o.y=k*.12*Math.abs(S(t*15));o.roll=.14*k*S(t*7.5);o.yaw=spin(t,1.9,2.6,1);o.wing(-1,k*(.5+.3*S(t*7.5)));o.wing(1,k*(.5-.3*S(t*7.5)));o.mood=w>.4?'ouch':'smug'}},
  // hides his face behind both wings, and peeks
  sulk:{d:2.8,ev:[[.5,'silly']],f(t,o){o.face=1;const k=hold(t,.2,2.5,.2),p=hump(t,1.3,1.9);o.wing(-1,.62*k*(1-.6*p),.62*k);o.wing(1,.62*k,.62*k);o.head(.02,-.2*k+.18*p,-.12*p);o.roll=.03*k*S(t*30);o.y=-.05*k;o.mood=p>.4?'ouch':'calm'}}},
 major:{
  wait:[ // attention! Chest out, salute, and a little too far back
   {d:3.6,ev:[[.4,'silly'],[2.35,'flap']],f(t,o){o.face=1;const k=hold(t,.3,2.3,.2),b=ease(t,1.3,2.25)*(1-ease(t,2.3,2.5));o.pitch=.24*k+.55*b;o.head(-.04*k,.12*k,0);o.wing(1,.85*k,.25*k);const w=hold(t,2.3,3.2,.1);o.wing(-1,w*Math.abs(S(t*22)));o.wing(1,w*Math.abs(S(t*22+1)));o.y=.1*hump(t,2.3,2.7);o.mood=w>.3?'ouch':'smug'}},
   // inspects the troops: a slow look all the way along the line
   {d:3.8,ev:[[2.5,'silly']],f(t,o){o.face=1;const k=hold(t,.2,2.3,.3),x=1.1*S((t-.2)*2.9);o.yaw=k*x;o.head(.1*k,.05*k,0);o.foot(-1,k*.2*Math.max(0,S(t*6)));o.foot(1,k*.2*Math.max(0,-S(t*6)));const n=hold(t,2.4,3.5,.15);o.head(.12*n*S(t*10),.05*n,0);o.pitch=.18*n;o.mood='smug'}}],
  // three cheers for himself
  win:{d:3.2,ev:[[.4,'silly'],[.6,'star'],[1.35,'star'],[2.1,'star']],f(t,o){o.face=1;const c=hump(t,.4,1)+hump(t,1.15,1.75)+hump(t,1.9,2.5);o.y=.45*c;o.wing(1,c,.1);o.pitch=.2*c;o.foot(-1,.12*c);const b=hold(t,2.55,3.1,.15);o.pitch-=.45*b;o.head(.1*b,-.1*b,0);o.mood=c>.35?'ouch':'smug'}},
  // out of puff: sinks slowly to one side, then snaps back up as if nothing happened
  sulk:{d:2.9,ev:[[.4,'fluff'],[1.95,'silly']],f(t,o){o.face=1;const k=ease(t,.3,1.6)*(1-ease(t,1.85,2.05));o.roll=.95*k;o.pitch=-.35*k;o.y=-.1*k;o.head(.12*k,-.2*k,.1*k);const u=hold(t,1.95,2.8,.1);o.pitch+=.24*u;o.head(0,.1*u,0);o.wing(1,.8*u,.2*u);o.mood=k>.4?'dizzy':'smug'}}}};

const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),m4=new T.Matrix4(),v=V();
// soft: gentler moves, for anyone who has asked their iPad for less motion
export function makeActor(soft){
 let act=null,t=0,w=0,fired=0,o=null,names=null,bird=null,turnN={};
 const fresh=()=>({face:0,yaw:0,pitch:0,roll:0,y:0,mood:null,d:{},
  add(n,x,y,z){if(!names||!names.includes(n))return;const a=this.d[n]=this.d[n]||[0,0,0];a[0]+=x;a[1]+=y;a[2]+=z},
  head(x,y,z){this.add('head',x,y,z);if(names&&names.includes('neck2'))[['neck',.2],['neck2',.45],['neck3',.78]].forEach(([n,k])=>this.add(n,x*k,y*k*k,z*k));else this.add('neck',x*.35,y*.25,z*.35)},
  wing(s,k,f){this.w=this.w||{};this.w[s<0?'L':'R']=[k,f||0]},
  foot(s,k){const n=s<0?'L':'R';this.add('foot'+n,0,k,0);this.add('knee'+n,0,k*.45,0)},
  tail(x,y,z){this.add('tail',x,y,z)}});
 return {
  // kind: wait, win or sulk. which: pick one of several, dealt in turn
  start(who,kind,list){bird=who;names=list;const a=ACTS[who]&&ACTS[who][kind];if(!a){act=null;return}const all=Array.isArray(a)?a:[a],id=who+kind;turnN[id]=(turnN[id]===undefined?Math.floor(Math.random()*all.length):turnN[id]+1)%all.length;act=all[turnN[id]];act={...act,kind,ev:act.ev.map(([at,e])=>[kind!=='wait'&&e==='silly'?Math.max(.9,at):at,e]).sort((x,y)=>x[0]-y[0])};t=0;fired=0;if(kind!=='wait')w=0},
  stop(){act=null},reset(){act=null;w=0;o=null},
  get on(){return !!act},get weight(){return w},get kind(){return act?act.kind:null},get mood(){return act&&o&&w>.4?o.mood:null},
  step(dt,fire){if(act){t+=dt;while(fired<act.ev.length&&act.ev[fired][0]<=t)fire(act.ev[fired++][1]);
    if(t<act.d){o=fresh();act.f(t,o);if(soft){o.y*=.3;o.roll*=.35;o.pitch*=.5;if(Math.abs(o.yaw)>P*1.01)o.yaw=0}}
    // after a landing he stays as he is until the next bird; in the spoon he turns back
    else if(act.kind==='wait')act=null}
   const goal=act&&(act.kind!=='wait'||t<act.d-.3)?1:0;w+=(goal-w)*(1-Math.exp(-dt*(act?9:22)));if(!goal&&w<.004){w=0;if(!act)o=null}},
  // rest: where each ball sits around the middle of the bird, c: that middle, q: which way he faces, cam: where the player looks from
  // from: the balls as the physics left them, if he has landed
  pose(rest,c,heading,cam,from){let mid=c,q0=q1.setFromAxisAngle(Y,-heading),loc=rest;const k=o?w:0;
   if(from){if(!k)return from;const g=n=>V(...from[names.indexOf(n)]),f=g('chest').sub(g('rump')).normalize(),r=g('sideR').sub(g('sideL'));r.addScaledVector(f,-r.dot(f)).normalize();const u=V().crossVectors(r,f);q0=q1.setFromRotationMatrix(m4.makeBasis(f,u,r));const inv=q3.copy(q0).invert();loc=from.map(p=>v.set(p[0]-c[0],p[1]-c[1],p[2]-c[2]).applyQuaternion(inv).toArray())}
   if(!k)return loc.map(p=>{v.set(...p).applyQuaternion(q0);return [v.x+mid[0],v.y+mid[1],v.z+mid[2]]});
   const near=Math.atan2(cam[2]-c[2],cam[0]-c[0]); // the camera glides, so he keeps his eyes on the player
   let turn=near-heading;turn=Math.atan2(S(turn),Math.cos(turn));
   const h=heading+turn*o.face*(from?1:k)+o.yaw*(from?1:k),kk=from?1:k;
   q2.setFromAxisAngle(Y,-h).multiply(q3.setFromAxisAngle(Z,o.pitch*kk)).multiply(q3.setFromAxisAngle(X,o.roll*kk));
   const q=from?q0.slerp(q2,k):q2,[H,R]=REACH[bird];
   return rest.map((p,i)=>{const n=names[i],a=o.d[n],s=n.endsWith('L')?-1:1,wing=o.w&&o.w[s<0?'L':'R'];let e=[p[0],p[1],p[2]];
    if(wing&&/^(tip|elbow)/.test(n)){const far=n[0]==='t',to=far?[wing[1],H,s*R]:[wing[1]*.5,H*.4,s*R*.7],m=wing[0];e=e.map((x,j)=>x+(to[j]-x)*m)}
    if(a)e=[e[0]+a[0],e[1]+a[1],e[2]+a[2]];const l=loc[i];v.set(l[0]+(e[0]-l[0])*k,l[1]+(e[1]-l[1])*k,l[2]+(e[2]-l[2])*k).applyQuaternion(q);return [v.x+mid[0],v.y+mid[1]+o.y*k,v.z+mid[2]]})}}}
export {ACTS};
