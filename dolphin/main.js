// Flip Tide: rounds, controls, what is shown on screen and the animation loop.
import * as VIEW from './scene.js?v=4';
import {NOISE} from './noise.js?v=1';
import {makeGate} from './gate.js?v=3';
import {makeShop,credits} from './shop.js?v=2';
const {Swim,DT,GRAV}=window.SWIM,{Tilt}=window.TILT,down={},$=q=>document.querySelector(q),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const G={phase:'start',run:null,t:0,acc:0,bits:[],pops:{},roll:0,beat:0,amp:.2,curl:0,shake:0,note:0,leaps:0,tricks:0,fresh:true};
const TAU=Math.PI*2,num=n=>Math.round(n).toLocaleString('en-US'),say=t=>{$('#say').textContent=t};
const wake=()=>NOISE.wake();

/* ---- cards ---- */
function card(t,p,bs,list){shop.hide();$('#cardT').textContent=t;$('#cardP').textContent=p;const l=$('#cardL');l.hidden=!list||!list.length;l.replaceChildren(...(list||[]).map(x=>{const e=document.createElement('li');e.textContent=x;return e}));
 $('#cardB').replaceChildren(...bs.map(([n,f],i)=>{const b=document.createElement('button');b.textContent=n;if(!i)b.className='main';b.onclick=()=>{wake();NOISE.click();f()};return b}));$('#card').hidden=false;hud();$('#cardB button').focus({preventScroll:true})}
const hide=()=>{$('#card').hidden=true;hud()},open=()=>!$('#card').hidden;
/* ---- the shop. On a test copy the credits are made up ---- */
let fakeW=null,fakeOf=null;const SHOP=window.SHOP,wallet=()=>{if(gate.pretend==='real')return gate.wallet();if(fakeOf!==gate.pretend){fakeOf=gate.pretend;fakeW={credits:250,own:{}}}return fakeW};
function buy(g){const w=wallet(),p=SHOP.price(w,g);if(!SHOP.canBuy(w,g))return false;if(gate.pretend!=='real'){w.credits-=p;w.own[g]=SHOP.has(w,g)+1;return true}return gate.buy(g)}
const shop=makeShop({game:'dolphin',title:'Upgrades for your dolphin',wallet,buy,canPay:()=>gate.pretend!=='real'||gate.canPay,tap(){wake();NOISE.click()},cheer:()=>NOISE.best(),say,looks:{now:()=>SHOP.lookOf(wallet(),gate.get('look')),use(k){gate.put('look',k);dress()}},done(){gate.pause=false;ready()}});
const dress=()=>{const k=SHOP.lookOf(wallet(),gate.get('look'));if(k!==VIEW.worn())VIEW.wear(k)};
function openShop(){if(G.phase==='swim'||gate.state!=='open')return;gate.pause=true;$('#card').hidden=true;shop.open();hud()} // playing time waits meanwhile
const shopB=()=>[[`Shop (${credits(wallet().credits)})`,openShop]];
const gate=makeGate({field:'dolphin',round:'round',card,hide,busy:()=>G.phase==='swim',rest:()=>G.phase==='card',ready,halt(){G.phase='start';G.run=null;letGo();clear()},calm:letGo});

/* ---- rounds ---- */
function clear(){G.bits=[];G.pops={};G.note=0;$('#note').hidden=$('#spin').hidden=true}
// go: true starts at once, for the one last round after a break has ended
function ready(go){G.phase='start';G.run=null;letGo();clear();VIEW.cut();dress();if(go===true)return begin();
 const b=gate.best();card('Flip Tide',`Dive deep, then swim up fast and leap out of the sea. Hold a flip button in the air, and let go when the ring turns gold.${canTilt()?'\nTilt like a plane: toward you to go up, away to dive, sideways to turn.':''}${b?`\nYour best is ${num(b)} points.`:''}`,[...(canTilt()?[['Steer by tilting',byTilt],['Steer by touch',byTouch]]:[['Start swimming',begin]]),...shopB(),...gate.leave])}
function begin(){if(!gate.now.open&&!gate.lastOne)return gate.check();hide();clear();tilt.setLevel();G.run=new Swim(1+Math.floor(Math.random()*1e5),0,wallet().own);G.phase='swim';G.acc=0;G.roll=0;G.leaps=G.tricks=0;G.left=[0,0];G.top={pts:0,name:''};$('#stage').classList.toggle('tricks',G.run.tricks>0);$('#twist').hidden=G.run.tricks<1;$('#twirl').hidden=G.run.tricks<2;G.deep=false;G.ticked=11;VIEW.cut();NOISE.chat();hud()}
function finish(){const r=G.run,B=r.best,was=gate.best(),pts=r.score,isBest=pts>was;letGo();G.phase='card';G.note=0;$('#note').hidden=true;if(isBest)gate.setBest(pts);NOISE[isBest&&pts?'best':'end']();
 const how=isBest&&was?`New best! ${num(pts-was)} more than before.`:isBest?'Your first score on the board!':`Your best is ${num(was)} points.`;
 const text=[how,`Highest leap: ${num(B.high)} feet.${G.top.name?` Best trick: ${G.top.name}.`:''}`,`Fastest: ${num(r.fast*2.23694)} miles an hour. A real bottlenose dolphin tops out at about 18.`].join('\n');
 say(`${num(pts)} points. ${how}`);
 if(gate.over())card(`${num(pts)} points`,text,[['Swim again',begin],...(canTilt()?[['Change steering',()=>ready()]]:[]),...shopB(),...gate.leave]);else{const l=gate.last();card(`${num(pts)} points`,`${how}\n${l.text}`,l.buttons,l.list)}}

/* ---- controls. Each source gives a number from -1 to 1 for turning up or down and for leaning; the strongest one counts, so touch always works beside tilt ---- */
const SOURCE={keys:{turn:0,lean:0},stick:{turn:0,lean:0},tilt:{turn:0,lean:0}};
const strongest=k=>Object.values(SOURCE).reduce((a,s)=>Math.abs(s[k])>Math.abs(a)?s[k]:a,0);
const cv=$('#cv'),held={back:new Set(),front:new Set(),twist:new Set(),twirl:new Set()},HOLD=Object.keys(held),flipping=()=>held.back.size?1:held.front.size?-1:0;
let grab=null;const REACH=58;
function knob(){const r=$('#stick'),v=SOURCE.stick;r.classList.toggle('on',!!grab);r.style.transform=grab?`translate(${grab.x-r.offsetLeft-r.offsetWidth/2}px,${grab.y-r.offsetTop-r.offsetHeight/2}px)`:'';$('#knob').style.transform=`translate(${v.lean*REACH*.7}px,${-v.turn*REACH*.7}px)`}
function letGo(){grab=null;for(const k in down)delete down[k];for(const s of [SOURCE.keys,SOURCE.stick])s.turn=s.lean=0;for(const k of HOLD)held[k].clear();lit();knob()}
function lit(){for(const k of HOLD)$('#'+k).classList.toggle('on',held[k].size>0)}
for(const k of HOLD){const b=$('#'+k);b.addEventListener('pointerdown',e=>{e.preventDefault();wake();held[k].add(e.pointerId);lit();try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{held[k].delete(e.pointerId);lit()})}
// the stick starts wherever a finger goes down on the picture, and follows it
const slide=e=>{let x=(e.clientX-grab.x)/REACH,y=-(e.clientY-grab.y)/REACH;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}SOURCE.stick.lean=Math.abs(x)<.12?0:x;SOURCE.stick.turn=Math.abs(y)<.12?0:y;knob()};
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();if(G.phase!=='swim'||grab)return;grab={id:e.pointerId,x:e.clientX,y:e.clientY};slide(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(grab&&grab.id===e.pointerId)slide(e)});
for(const n of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(grab&&grab.id===e.pointerId){grab=null;SOURCE.stick.turn=SOURCE.stick.lean=0;knob()}});
const KEY={ArrowUp:['turn',1],w:['turn',1],ArrowDown:['turn',-1],s:['turn',-1],ArrowLeft:['lean',-1],a:['lean',-1],ArrowRight:['lean',1],d:['lean',1]},FLIPS={' ':'back',b:'back',f:'front',r:'twist',t:'twirl'};
const keys=()=>{const t={turn:0,lean:0};for(const k in down)t[KEY[k][0]]+=KEY[k][1];SOURCE.keys.turn=Math.sign(t.turn);SOURCE.keys.lean=Math.sign(t.lean)};
addEventListener('keydown',e=>{if(open()||shop.shown()||e.target.closest('button,select'))return;if(KEY[e.key]){down[e.key]=1;keys();e.preventDefault()}else if(FLIPS[e.key]){held[FLIPS[e.key]].add('key');lit();e.preventDefault()}});
addEventListener('keyup',e=>{if(FLIPS[e.key]){held[FLIPS[e.key]].delete('key');lit()}delete down[e.key];keys()});
addEventListener('blur',letGo);
/* tilt: asked for on the start card, level when a round starts, and whenever "Set level" is tapped */
let app=null;try{app=parent!==window&&parent.document?parent:null}catch(e){}
const tilt=new Tilt(SOURCE.tilt,app?[window,app]:[window]),canTilt=()=>Tilt.can(window),FEELS=['gentle','normal','quick'];
const memory='flip1feel';try{const f=localStorage.getItem(memory);if(FEELS.includes(f))tilt.feel=f}catch(e){}
async function byTilt(){if(!tilt.on){const r=await tilt.start();if(r!=='on'){card(r==='no'?'Motion access is off':'No tilting here',r==='no'?'You can steer with your finger instead. To try tilting later, close the game, open it again, and tap Allow when it asks about motion.':'This device doesn\'t tell the game how it is tilted. You can steer with your finger instead.',[['Steer by touch',byTouch]]);return}}begin()}
function byTouch(){tilt.stop();begin()}
$('#level').onclick=()=>{wake();tilt.setLevel();note('Level is set','This is how you hold it to swim straight.')};
$('#feel').onclick=()=>{wake();tilt.feel=FEELS[(FEELS.indexOf(tilt.feel)+1)%3];try{localStorage.setItem(memory,tilt.feel)}catch(e){}shown.feel=null;hud()};
$('#snd').onclick=()=>{NOISE.on=!NOISE.on;wake();$('#snd').textContent=NOISE.on?'Sound on':'Sound off'};
['gesturestart','dblclick','contextmenu'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));

/* ---- drops, bubbles and what happens in the water ---- */
const WHITE=['#ffffff','#d8f4f6','#a8e2ea'],SPARK=['#ffdc7c','#ff9a66','#fff6e6'];
const bit=(p,v,r,life,col,o)=>{if(G.bits.length<250)G.bits.push({p,v,r,life,full:life,size:r,col,...o})};
function burst(p,n,up,fwd,cols){const y=G.run?G.run.yaw:0,fx=Math.cos(y)*fwd,fz=Math.sin(y)*fwd;if(calm)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*TAU,w=Math.random();bit([p[0]+Math.cos(a)*.5,.1,p[2]+Math.sin(a)*.5],[Math.cos(a)*(1+w*4)+fx,up*(.35+Math.random()*.75),Math.sin(a)*(1+w*4)+fz],.08+Math.random()*.2,1.6,cols[i%cols.length],{g:18,water:true})}}

// what a leap is called: "Double back flip", "Corkscrew + tail spin"
const times=(n,x)=>n<1?[]:[(['','','double ','triple '][n]??n+'x ')+x];
const called=e=>[...times(e.corks,'corkscrew'),...times(e.n-e.corks,(e.back?'back':'front')+' flip'),...times(e.rolls-e.corks,'barrel roll'),...times(e.spins,'tail spin')].join(' + ');
function hear(){const r=G.run;for(const e of r.events){const c=r.p;
 if(e.on==='leap'){NOISE.leap();burst(c,8+e.v*.7,e.v*.42,r.v[0]*.3,WHITE);VIEW.splash(c[0],c[2],.7+e.v/40)}
 else if(e.on==='flip'){NOISE.flip();G.spinT=.7}
 else if(e.on==='hoop'){NOISE.hoop();for(let i=0;i<(calm?6:18);i++){const a=i/18*TAU;bit(e.p.slice(),[-Math.sin(r.yaw)*Math.cos(a)*8,Math.sin(a)*8,Math.cos(r.yaw)*Math.cos(a)*8],.17,.7,SPARK[i%3],{g:4})}}
 else if(e.on==='fish'){NOISE.fish();for(let i=0;i<4;i++)bit(e.p.slice(),[(Math.random()-.5)*4,Math.random()*3,Math.random()*2],.13,.6,'#c9f2f5',{g:-6})}
 else if(e.on==='hop'){NOISE.leap();burst(c,6,4,r.v[0]*.3,WHITE)}
 else if(e.on==='land'){G.leaps++;if(e.clean&&e.any)G.tricks++;G.left=e.left;const name=called(e);if(e.clean&&name&&e.pts>G.top.pts)G.top={pts:e.pts,name};const flop=e.how==='flop';NOISE[flop?'flop':'dive']();burst(c,flop?46:18,flop?11:6,r.v[0]*.2,WHITE);VIEW.splash(c[0],c[2],flop?2:1);if(flop)G.shake=.35;if(e.clean&&(e.any>1||e.how==='perfect'&&e.any))NOISE.chat();
  const flip=name?name[0].toUpperCase()+name.slice(1)+'!':'',hoop=e.hoops?` + ${e.gold?'golden ':''}hoop`:'';
  if(e.clean)note(flip?flip:e.hoops?e.gold?'Through the golden hoop!':'Through the hoop!':e.how==='perfect'?'Perfect dive!':'Clean dive!',`${flip&&e.how==='perfect'?'Perfect dive. ':''}+${num(e.pts)}${flip?hoop:''}${e.x>1?` (x${e.x} streak)`:''}`);
  else note(flop?'Belly flop!':'Wobbly landing',`+${num(e.pts)}. ${e.saved?`Streak saved!${e.saves?` ${e.saves} save left.`:''}`:'Point his nose into the water.'}`,!e.saved)}
 else if(e.on==='end'){finish()}}
 r.events.length=0}
function note(a,b,bad){const n=$('#note');n.children[0].textContent=a;n.children[1].textContent=b;n.classList.toggle('bad',!!bad);n.hidden=false;G.note=1.7;say(a+' '+b)}
// one hint at a time, only until he has got the idea
// and only one message at a time
function hint(){const r=G.run,T=tilt.on;if(!r||open()||G.phase!=='swim'||G.tricks>1||G.note>0)return '';
 if(r.air&&r.tricks&&G.leaps>0&&r.t-r.t0>.2&&!r.spun&&!flipping()&&!held.twist.size&&!held.twirl.size)return 'Hold a trick button';
 if(r.air)return G.leaps<1?'Nose first into the water!':r.t-r.t0>.2&&Math.abs(r.rel)<5&&!r.tw&&!r.sp?'Hold a flip button':r.landing().good?'Let go now!':'';
 if(G.leaps<1)return r.p[1]>-12&&!G.deep?(T?'Tilt it away from you to dive':'Slide your finger down to dive'):(G.deep=true,T?'Now tilt it toward you to leap out':'Now slide up to leap out');return r.p[1]>-10?'Dive deep for a higher leap':'Swim up steeply, and look for the yellow light under a hoop'}

/* ---- on screen ---- */
let shown={};const put=(q,v)=>{if(shown[q]!==v){shown[q]=v;$(q).textContent=v}};
function hud(){const s=G.phase==='swim',r=G.run;$('#pads').hidden=!s||open();$('#level').hidden=$('#feel').hidden=!tilt.on||!s||open();if(tilt.on)put('#feel','Tilt: '+tilt.feel);$('#score').hidden=!r;if(!r)return;put('#pts',num(r.score));put('#mult','x'+r.chain);const left=Math.max(0,Math.ceil(r.left));put('#secs',`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`);$('#clock').className=left<=10?'low':'';$('#chain').className=r.chain>1?'up':'';$('#pads').classList.toggle('air',r.air)}

function advance(dt){if(gate.pause)return;G.t+=dt;G.shake*=Math.pow(.004,dt);if(G.note&&(G.note-=dt)<=0){G.note=0;$('#note').hidden=true}
 for(const b of G.bits){b.life-=dt;b.v[1]-=(b.g||0)*dt;for(let i=0;i<3;i++)b.p[i]+=b.v[i]*dt;if(b.water&&b.p[1]<-.2)b.life=0;if(b.bubble&&b.p[1]>-.1)b.life=0;b.r=b.size*Math.min(1,b.life/b.full*2.5)}G.bits=G.bits.filter(b=>b.life>0);
 for(const k in G.pops)if((G.pops[k]+=dt*3.5)>1)G.pops[k]=2;
 const r=G.run;if(!r){G.beat+=dt*5;return}if(G.phase!=='swim')return;
 r.turn=strongest('turn');r.lean=strongest('lean');r.flip=r.air?flipping():0;r.twist=held.twist.size?1:0;r.twirl=held.twirl.size?1:0;for(const i of [0,1])G.left[i]*=Math.exp(-dt*9);G.acc+=dt;while(G.acc>=DT&&!r.done){r.step();G.acc-=DT}
 for(const e of r.events)if(e.on==='hoop')G.pops[e.id]=0;for(const h of r.map.hoops)if(h.id in G.pops&&r.here(h))delete G.pops[h.id];
 G.roll+=(r.bank*.75-G.roll)*Math.min(1,dt*8);
 const v=r.speed();G.beat+=dt*(r.air?3:6+v*.42);G.amp+=((r.air?.12:.42)-G.amp)*Math.min(1,dt*6);G.curl+=((r.air?r.w/7.4*.9:r.w/3.3*.55)-G.curl)*Math.min(1,dt*9);
 if(!r.air&&(G.bub=(G.bub||0)+dt*(v>20?26:9))>1&&!calm){G.bub=0;const a=r.a,h=Math.cos(a)*1.9,back=[r.p[0]-h*Math.cos(r.yaw)+(Math.random()-.5)*.6,r.p[1]-Math.sin(a)*1.9,r.p[2]-h*Math.sin(r.yaw)+(Math.random()-.5)*.6];if(back[1]<-.5)bit(back,[Math.random()-.5,Math.random()*1.5,Math.random()-.5],.07+Math.random()*.12,1.1,'#d5f5f7',{g:-3,bubble:true})}
 const left=Math.ceil(r.left);if(left<=10&&left>0&&left<G.ticked){G.ticked=left;NOISE.tick()}hear()}
function view(){const r=G.run,t=G.t;if(!r)return {p:[0,2.4+Math.sin(t*.9)*.25,0],v:[8,0],a:.28+.06*Math.sin(t*.9),yaw:-.5,roll:0,beat:G.beat,amp:.3,curl:.15,hoops:[],fish:[],bits:G.bits,ring:null,dots:[],shake:0};
 const hoops=r.map.hoops.map(h=>r.here(h)?h:G.pops[h.id]<=1?{...h,pop:G.pops[h.id]}:null),L=r.landing(),dots=[];
 if(L&&L.t>.12)for(let i=1;i<=14;i++){const s=i/15*L.t,d=r.v[0]*s;dots.push([r.p[0]+d*Math.cos(r.yaw),r.p[1]+r.v[1]*s-GRAV/2*s*s,r.p[2]+d*Math.sin(r.yaw)])}
 const up=r.air?r.up:0,wr=a=>a-TAU*Math.round(a/TAU);return {p:r.p,v:r.v,a:r.a+wr(1.45-r.a)*up,yaw:r.yaw,turn:r.air?r.sp:G.left[1],roll:G.roll+(r.air?r.tw:G.left[0]),beat:G.beat,amp:G.amp,curl:G.curl,hoops,fish:r.map.fish.filter(f=>r.here(f)),bits:G.bits,ring:L&&L.t>.12?L.p:null,good:L&&L.good,dots,shake:G.shake}}
function render(dt){VIEW.draw(view(),dt);hud();const h=hint(),e=$('#hint');if(shown.h!==h){shown.h=h;e.textContent=h;e.hidden=!h}
 const s=$('#spin'),r=G.run;if(G.spinT>0)G.spinT-=dt;s.hidden=!(r&&r.air&&r.spun&&!open());if(!s.hidden){s.textContent='x'+r.spun;const [x,y]=VIEW.toScreen([r.p[0],r.p[1]+2.6,r.p[2]]);s.style.transform=`translate(${Math.round(x+26)}px,${Math.round(Math.max(80,y-20))}px) scale(${1+Math.max(0,G.spinT||0)*.7})`}}
let last=0,slow=0,quality=1;
function tick(t){const real=(t-last)/1000||0,dt=Math.min(.05,real);last=t;if(real<.2){slow=slow*.97+real*.03;if(slow>.024&&G.t>2&&quality>.55){quality-=.15;slow=.016;VIEW.quality(quality)}}gate.clock(Math.min(real,1));advance(dt);render(dt);requestAnimationFrame(tick)}
try{VIEW.init(cv,calm)}catch(e){card('This device can\'t show 3D','The game needs WebGL. Try updating iPadOS, or open this page in Safari.',[['Back',gate.home]]);throw e}
VIEW.resize();new ResizeObserver(()=>{VIEW.resize();render(0)}).observe($('#stage'));
gate.start();
window.GAME={G,gate,shop,openShop,buy,wallet,tilt,held,VIEW,NOISE,SOURCE,advance,render,begin,ready,finish,view,clock:gate.clock,checkGate:gate.check,setPretend:gate.setPretend,end(){gate.store();VIEW.end();tilt.stop();NOISE.on=false}};
requestAnimationFrame(tick);
