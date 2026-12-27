// Pigeon catapult: touch controls, turns and the animation loop.
// Stands alone: it reads and saves nothing, and HW-quest doesn't load it.
import * as VIEW from './scene.js?v=28';
import {makeActor} from './acts.js?v=28';
const {Sim,GEAR,QUIRK,UPGRADES,equip,path,frame,snap,spoon,BIRDS,DT}=window.SIM,LEVELS=window.LEVELS,WORLDS=window.WORLDS,SND=window.SND,$=q=>document.querySelector(q);
const PHONE=window.PHONE,TOUCH=matchMedia('(any-pointer:coarse)'); // small screen, and whether fingers can drag and pinch
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// a line from this bird's list, dealt like cards so it doesn't repeat until the rest have been said
const decks={},line=k=>{const all=window.LINES[G.bird][k],id=G.bird+k;let d=decks[id];if(!d||!d.length){const last=d&&d.last;d=decks[id]=all.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);if(d.length>1&&d[d.length-1]===last)d.unshift(d.pop())}return d.last=d.pop()};
// remarks in the air or while waiting: now and then, never on top of each other
function remark(k,odds,secs){if(G.bubble||G.t-G.said<2.6||Math.random()>odds)return false;G.bubble=line(k);G.bubT=secs||1.5;G.said=G.t;return true}
const LIM={turn:[-40,40],angle:[10,80],power:[10,100]},clamp=(v,[a,b])=>Math.max(a,Math.min(b,v));
const G={i:0,level:LEVELS[0],portals:[],sel:-1,birds:5,turn:0,angle:45,power:70,phase:'aim',sim:null,trail:[],newTrail:[],bits:[],bubble:null,shake:0,t:0,swing:0,after:0,mood:'calm',moodT:0,learned:false,bird:'scrap',found:new Set(),from:0,said:-9,bubT:0,idle:0,acc:0,show:0,gear:{},aiming:false,showAim:0,look:false};
const cv=$('#cv');let drag=null;
const ACT=makeActor(calm); // plays the birds' little performances (acts.js)

/* ---- turns ---- */
function load(i){G.i=i;G.level=equip(LEVELS[i],owned(LEVELS[i].world));fitPower();if(G.level.mid||G.level.world>1)G.learned=true;G.low=Math.min(0,G.level.nest[1])-2.5;G.call=4;if(!G.level.secret)G.from=i;G.trail=[];G.turn=0;VIEW.build(G.level);VIEW.resetOrbit();restart()}
function restart(){G.menu=false;G.birds=G.level.birds;G.portals=starts();G.sel=G.portals.length?1:-1;G.bits=[];$('#card').hidden=true;$('#tip').textContent=G.level.tip;ready()}
// upgrades belong to the world they were switched on in, so each world keeps its own
const owned=w=>G.gear[w]=G.gear[w]||[];
function fitPower(){LIM.power[1]=Math.round((G.level.power||1)*100);G.power=Math.min(G.power,LIM.power[1])}
// where the portals start, nudged inwards if bigger ones wouldn't fit there
const starts=()=>(G.level.portals||[]).reduce((o,[c,a,b])=>[...o,snap(G.level,c,a,b,o[0])||{c,a,b}],[]);
function setGear(list){if(G.phase!=='aim')return;const w=G.level.world,was=owned(w);G.gear[w]=UPGRADES.filter(k=>list.includes(k));G.level=equip(LEVELS[G.i],G.gear[w]);G.trail=[];fitPower(); // the last shot's dots no longer fit
 // keep the portals where the player put them, unless they no longer fit
 const home=starts();G.portals=G.portals.reduce((o,p,i)=>[...o,snap(G.level,p.c,p.a,p.b,o[0])||home[i]],[]);if(G.portals.length&&!snapOk())G.portals=home;
 VIEW.build(G.level);G.idle=0;const add=G.gear[w].filter(k=>!was.includes(k));if(add.length)SND.stick();say(add.length===1?(GEAR[add[0]]?GEAR[add[0]].name:QUIRK[add[0]]+' for '+BIRDS[add[0]].name)+' is on.':G.gear[w].length+' upgrades are on.');hud()}
const snapOk=()=>{const [a,b]=G.portals;return a.c!==b.c||Math.hypot(a.a-b.a,a.b-b.b)>=G.level.hole*2};
function ready(){G.phase='aim';G.idle=0;G.sim=null;G.bubble=null;G.mood='calm';G.aiming=false;G.showAim=1.2;drag=null;ACT.reset();hud()}
function launch(){if(G.phase!=='aim')return;SND.wake();G.bubble=null;G.phase='swing';G.swing=0;ACT.stop();G.birds--;G.newTrail=[];G.aiming=false;setLook(false);hud()}
function fly(){G.sim=new Sim(G.level,G.portals,G.turn,G.angle,G.power/100,G.bird);G.phase='fly';ACT.reset();G.acc=0;G.trailT=0;G.free=0;G.fell=false;SND.launch();hud()}
// while aiming, the last shot's dots end at the first wall or portal too, or they would seem to run on through it
const lastShot=()=>G.free?G.newTrail.slice(0,G.free):G.newTrail;
function land(why){G.trail=lastShot();const c=G.sim.mid(),N=G.level.nest;G.bubT=0;
 if(why==='cuckoo'){G.phase='won';G.mood='smug';G.after=3;G.found.add(G.level.opens);SND.found();burst(c,30,true);G.bubble=line('cuckoo');say(BIRDS[G.bird].name+' found a hidden cuckoo nest. '+G.bubble)}
 else if(why==='nest'){G.phase='won';G.mood='smug';G.after=2.9;SND.win();burst(c,22,true);G.bubble=line(G.level.birds-G.birds===1?'first':'win');say(BIRDS[G.bird].name+' is in the nest. '+G.bubble)}
 else{G.phase='down';G.mood=why==='still'?'dizzy':'smug';G.after=why==='gone'?1.3:why==='still'?2.5:1.9;SND.miss();G.bubble=line(why==='still'&&Math.hypot(c[0]-N[0],c[2]-N[2])<4?'near':why);say(G.bubble)}
 G.show=why==='gone'||why==='time'?0:.25;hud()}
function next(){if(G.birds>0)return ready();
 G.phase='card';G.sim=null;G.bubble=null;card('Out of birds',`“${line('empty')}” The level starts over with ${G.level.birds} new tries. The dots still show your last shot.`,[['Try again',restart]]);hud()}
function won(){G.phase='card';const L=G.level,n=L.birds-G.birds,took=n===1?'It only took one bird.':`It took ${n} birds.`,again=['Play this again',restart],back=()=>load(G.from),next=LEVELS.findIndex((l,i)=>i>G.i&&!l.secret);
 if(G.sim.done==='cuckoo'){const s=LEVELS.findIndex(l=>l.id===L.opens);card('A cuckoo nest!',`You found a hidden nest. It opens a secret level: ${LEVELS[s].name}.`,[['Go to the secret level',()=>load(s)],['Stay here',restart]])}
 else if(L.secret)card(n===1?'First try!':'Secret level done!',took,[['Back to level '+number(LEVELS[G.from]),back],again]);
 else if(next<0)card(`World ${L.world} done!`,took+' That was the last level for now.',[['Play level 1',()=>load(LEVELS.findIndex(l=>l.world===L.world))],again]);
 else if(LEVELS[next].world!==L.world)card(`World ${L.world} done!`,took,[[`Start World ${LEVELS[next].world}`,()=>load(next)],again]);
 else card(n===1?'First try!':'In the nest!',took,[['Next level',()=>load(next)],again]);hud()}
function card(t,p,bs){$('#cardT').textContent=t;$('#cardP').textContent=p;$('#cardB').replaceChildren(...bs.map(([l,f],i)=>{const b=document.createElement('button');b.textContent=l;if(!i)b.className='main';b.onclick=()=>{SND.wake();$('#card').hidden=true;f()};return b}));$('#card').hidden=false;const f=$('#cardB button');if(f)f.focus({preventScroll:true})}
const say=s=>{$('#say').textContent=s};

/* ---- screen text and buttons ---- */
function hud(){const aim=G.phase==='aim',small=PHONE.matches,mode=aim?G.look?'look':'aim':'play',side=G.turn?(G.turn<0?' left':' right'):'';
 $('#oT').textContent=Math.abs(G.turn)+'°';$('#oT').nextSibling.textContent='turn'+side;$('#oA').textContent=G.angle+'°';$('#oP').textContent=G.power+'%';
 // phones show only what this moment needs (index.html has the layout); a bigger screen has room for everything
 document.body.dataset.mode=mode;if(mode!=='aim'||!small)G.menu=false;if(mode!=='look')G.views=false;
 $('#menu').classList.toggle('open',!!G.menu);$('#menuB').setAttribute('aria-expanded',!!G.menu);$('#viewsB').hidden=!(small&&G.look&&aim);$('#viewsB').setAttribute('aria-expanded',!!G.views);
 document.querySelectorAll('.dial button').forEach(b=>b.disabled=!aim);const l=$('#lift');l.hidden=!aim||G.look;l.setAttribute('aria-valuenow',G.angle);l.firstElementChild.textContent=G.angle+'°';l.firstElementChild.style.bottom=`calc(30px + (100% - 60px)*${(G.angle-10)/70})`;
 const mid=G.phase==='fly'||G.phase==='down';$('#go').textContent=mid?'Next bird':'Launch';$('#go').disabled=!(aim||mid);
 $('#look').hidden=!aim||small&&(G.tray||G.kit);$('#look').textContent=G.look?small?'Done':'Back to aiming':'Look around';$('#look').setAttribute('aria-pressed',G.look);
 $('#pick').hidden=!canMove()||small&&(G.look&&!G.views||aim&&!!(G.tray||G.kit));document.querySelectorAll('#pick button').forEach((e,i)=>e.setAttribute('aria-pressed',i===G.sel));$('#cams').hidden=!(aim&&G.look&&(!small||G.views));$('[data-v=portal]').hidden=!G.portals.length;
 $('#flock').hidden=!aim||G.look;if(!aim||G.look)G.tray=G.kit=false;$('#tray').hidden=!G.tray;$('#gear').hidden=!G.kit;if(G.tray||G.kit)l.hidden=true;gearButtons();{const b=$('#bird');b.setAttribute('aria-expanded',!!G.tray);b.firstChild.className=G.bird;b.lastChild.textContent=BIRDS[G.bird].name+(G.tray?' ▴':' ▾');b.setAttribute('aria-label','Bird: '+BIRDS[G.bird].name+'. Change bird')}document.querySelectorAll('#tray button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.b===G.bird));
 const b=$('#birds');b.className=G.bird;b.setAttribute('aria-label',`${G.birds} of ${G.level.birds} birds left`);if(b.children.length!==G.level.birds)b.replaceChildren(...Array.from({length:G.level.birds},()=>document.createElement('i')));
 [...b.children].forEach((e,i)=>e.classList.toggle('used',i>=G.birds));
 levelButtons()}
function setBird(k){if(G.phase!=='aim')return;G.tray=false;if(k===G.bird)return hud();G.bird=k;G.trail=[];G.bubble=null;G.idle=0;VIEW.setBird(k);SND.bird(k);SND.hello();ACT.reset();ACT.start(k,'wait',BIRDS[k].names);say(BIRDS[k].name+' is in the spoon.');hud()}
Object.keys(BIRDS).forEach(k=>{const b=document.createElement('button'),i=document.createElement('i');i.className=k;b.append(i,BIRDS[k].name);b.dataset.b=k;b.onclick=()=>{SND.wake();setBird(k)};$('#tray').append(b)});
$('#bird').onclick=()=>{SND.wake();G.tray=!G.tray;G.kit=G.menu=false;hud()};
$('#kit').onclick=()=>{SND.wake();G.kit=!G.kit;G.tray=G.menu=false;hud()};
// what each upgrade does on this level, or why it changes nothing here
const EFFECT={power:()=>'Power goes up to 125%',bounce:()=>'Springs up higher off hard spots',nest:()=>'More room to land',portal:()=>G.portals.length?'Easier to fly into':'No portals on this level',dots:()=>'Shows more of the way, up to his first bump'};
const STRONGER={scrap:'Three big stomps, hopping nearer to the nest',noodle:'Hooks the nest from farther away',mop:'Bounces even higher',dumpling:'Keeps on rolling',duchess:'Floats down even slower',zip:'Portals pull from much farther',pip:'Slides off edges and corners',boots:'Stops almost where he lands',major:'Puffs twice in the air, not once'};
UPGRADES.forEach(k=>{const b=document.createElement('button'),n=document.createElement('b'),t=document.createElement('span'),i=document.createElement('i');n.textContent=GEAR[k]?GEAR[k].name:BIRDS[k].name+': '+QUIRK[k];b.append(i,n,t);b.dataset.g=k;b.onclick=()=>{SND.wake();const has=owned(G.level.world);setGear(has.includes(k)?has.filter(q=>q!==k):[...has,k])};if(k===UPGRADES[Object.keys(GEAR).length]){const h=document.createElement('p');h.id='quirkT';h.textContent='One for each bird';$('#gear').append(h)}$('#gear').append(b)});
{const b=document.createElement('button');b.id='allgear';b.onclick=()=>{SND.wake();setGear(owned(G.level.world).length===UPGRADES.length?[]:UPGRADES)};$('#gear').append(b)}
function gearButtons(){const has=owned(G.level.world),n=has.length;$('#kit').textContent='Upgrades'+(n?': '+n:'')+(G.kit?' ▴':' ▾');$('#kit').setAttribute('aria-expanded',!!G.kit);if(!G.kit)return;$('#gearT').textContent=`World ${G.level.world} upgrades, free while we test`;
 document.querySelectorAll('#gear [data-g]').forEach(b=>{const on=has.includes(b.dataset.g);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?'✓':'';b.lastChild.textContent=EFFECT[b.dataset.g]?EFFECT[b.dataset.g]():STRONGER[b.dataset.g]});$('#allgear').textContent=n===UPGRADES.length?'Take all off':'Put all on'}
// a mouse can't pinch, so without touch the camera buttons start open
function setLook(v){if(v&&G.phase!=='aim')return;G.look=v;G.views=v&&!TOUCH.matches;G.menu=false;G.cam=null;if(v)VIEW.resetOrbit();hud()}
// five numbered levels, then the world's two secret ones, which stay a ? until their nest is found
const number=l=>LEVELS.filter(k=>k.world===l.world&&!k.secret).indexOf(l)+1;
let shown=0;
function levelButtons(){const w=G.level.world;if(shown!==w){shown=w;$('#world').value=w;$('#levels').replaceChildren(...LEVELS.flatMap((l,i)=>{if(l.world!==w)return[];const b=document.createElement('button');b.dataset.i=i;if(l.secret)b.className='secret';
  b.onclick=()=>{SND.wake();if(l.secret&&!G.found.has(l.id)){$('#tip').textContent='A secret level. Find the hidden cuckoo nest in this world to open it.';SND.cuckoo(true);return}setLook(false);load(i)};return[b]}))}
 document.querySelectorAll('#levels button').forEach(e=>{const i=+e.dataset.i,l=LEVELS[i],open=!l.secret||G.found.has(l.id);e.textContent=l.secret?(open?'★':'?'):number(l);e.classList.toggle('shut',!open);e.setAttribute('aria-pressed',i===G.i);e.setAttribute('aria-label',l.secret?(open?'Secret level: '+l.name:'Secret level, not found yet'):`Level ${number(l)}: ${l.name}`)})}
$('#world').replaceChildren(...WORLDS.map(w=>{const o=document.createElement('option');o.value=w.id;o.textContent=`World ${w.id}: ${w.name}`;return o}));$('#world').hidden=WORLDS.length<2;
$('#world').onchange=e=>{SND.wake();setLook(false);load(LEVELS.findIndex(l=>l.world===+e.target.value))};
$('#again').onclick=()=>{SND.wake();setLook(false);restart()};
$('#look').onclick=()=>{SND.wake();setLook(!G.look)};
$('#menuB').onclick=()=>{SND.wake();G.menu=!G.menu;G.tray=G.kit=false;hud()};
$('#viewsB').onclick=()=>{SND.wake();G.views=!G.views;G.cam=null;hud()};
PHONE.addEventListener('change',()=>{G.cam=null;hud()});
document.querySelectorAll('#pick button').forEach((b,i)=>b.onclick=()=>{SND.wake();if(!canMove())return;G.sel=i;G.idle=0;hud()});
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{SND.wake();VIEW.lookFrom(b.dataset.v,G.portals.length?frame(G.level,G.portals[G.sel]):null)});
const CAM={l:[190,0],r:[-190,0],u:[0,150],d:[0,-150],i:[0,0,.35],o:[0,0,2.9]},turnCam=(k,dt)=>{const c=CAM[k];VIEW.orbit(c[0]*dt,c[1]*dt,c[2]?Math.pow(c[2],dt):0)};
document.querySelectorAll('#pad button').forEach(b=>{ // hold to keep moving
 b.addEventListener('pointerdown',()=>{SND.wake();G.cam=b.dataset.c;turnCam(G.cam,.08)});
 ['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,()=>{G.cam=null}));
 b.addEventListener('click',e=>{if(e.detail===0)turnCam(b.dataset.c,.2)})});
$('#snd').onclick=()=>{SND.on=!SND.on;SND.wake();$('#snd').textContent=SND.on?'Sound on':'Sound off'};
$('#go').onclick=()=>{if(G.phase==='aim')launch();else if(G.phase==='fly'||G.phase==='down'){if(G.phase==='fly')G.trail=lastShot();next()}};
function set(k,v){if(G.phase!=='aim')return;ACT.stop();G[k]=Math.round(clamp(v,LIM[k]));G.showAim=1.8;G.idle=0;hud()}
const KEY={t:'turn',a:'angle',p:'power'},nudge=d=>set(KEY[d[0]],G[KEY[d[0]]]+(d[1]==='+'?1:-1));
document.querySelectorAll('.dial button').forEach(b=>{let h; // hold to keep changing
 const stop=()=>{clearTimeout(h);clearInterval(h)};
 b.addEventListener('pointerdown',()=>{SND.wake();stop();nudge(b.dataset.d);h=setTimeout(()=>{h=setInterval(()=>nudge(b.dataset.d),55)},350)});
 ['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,stop));
 b.addEventListener('click',e=>{if(e.detail===0)nudge(b.dataset.d)})}); // keyboard presses
{const l=$('#lift');let on=null;const go=e=>{const r=l.getBoundingClientRect();set('angle',10+70*(r.bottom-30-e.clientY)/(r.height-60))};
 l.addEventListener('pointerdown',e=>{SND.wake();on=e.pointerId;try{l.setPointerCapture(on)}catch(_){}go(e)});l.addEventListener('pointermove',e=>{if(on===e.pointerId)go(e)});['pointerup','pointercancel'].forEach(n=>l.addEventListener(n,()=>{on=null}))}
addEventListener('keydown',e=>{if(!$('#card').hidden||e.target.closest('button'))return;if(G.look){const c={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r','+':'i','=':'i','-':'o'}[e.key];if(c){turnCam(c,.1);e.preventDefault();return}}const m={ArrowUp:'a+',ArrowDown:'a-',ArrowRight:'t+',ArrowLeft:'t-',w:'p+',s:'p-'}[e.key];if(m){nudge(m);e.preventDefault()}else if(e.key===' '||e.key==='Enter'){$('#go').click();e.preventDefault()}});

/* ---- touch: pull back to launch, slide sideways to turn, tap or drag on cork for portals ---- */
const local=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const canMove=()=>G.portals.length>0&&(G.phase==='aim'||(G.phase==='fly'&&G.learned));
const now=i=>G.sim&&G.sim.pending[i]||G.portals[i];
function place(i,h){const p=snap(G.level,h.c,h.a,h.b,now(1-i));if(!p)return;const q=now(i);if(q.c===p.c&&Math.hypot(q.a-p.a,q.b-p.b)<.02)return;if(q.c!==p.c)SND.stick();if(G.phase==='fly')G.sim.movePortal(i,p);else G.portals[i]=p}
const fingers=new Map();
cv.addEventListener('pointerdown',e=>{SND.wake();if(!$('#card').hidden)return;if((G.phase==='won'||G.phase==='down')&&G.show<=0){e.preventDefault();G.after=0;return} // a tap skips the act
 if(G.tray||G.kit||G.menu||G.views&&TOUCH.matches){G.tray=G.kit=G.menu=G.views=false;hud()}e.preventDefault();if(document.activeElement!==cv)document.activeElement.blur();const [x,y]=local(e);fingers.set(e.pointerId,[x,y]);if(drag){if(G.look&&drag.kind==='orbit'&&fingers.size===2){drag.pinch=span();drag.mid=middle()}return}
 const h=canMove()&&VIEW.pick(x,y);
 if(h){let hit=-1,bd=1.45;G.portals.forEach((_,i)=>{const p=now(i),d=p.c===h.c?Math.hypot(p.a-h.a,p.b-h.b):9;if(d<bd){bd=d;hit=i}});
  if(hit>=0&&hit!==G.sel){G.sel=hit;hud()}drag={kind:'portal',id:e.pointerId,i:G.sel,x,y,h,tap:hit<0,off:hit>=0?[now(hit).a-h.a,now(hit).b-h.b]:[0,0]};
  // in the air every moment counts, so a tap places the portal at once
  if(hit<0&&G.phase==='fly'){place(G.sel,h);drag.tap=false}}
 else if(G.look)drag={kind:'orbit',id:e.pointerId,x,y};
 else if(G.phase==='aim')drag={kind:'aim',id:e.pointerId,x,y,turn:G.turn,power:G.power};
 if(drag)try{cv.setPointerCapture(e.pointerId)}catch(_){}});
const middle=()=>{const [a,b]=[...fingers.values()];return [(a[0]+b[0])/2,(a[1]+b[1])/2]};
const span=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
cv.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;const [x,y]=local(e);fingers.set(e.pointerId,[x,y]);if(!drag)return;
 if(drag.pinch&&fingers.size===2){const s=span(),m=middle();VIEW.orbit(0,0,drag.pinch/s);VIEW.pan(m[0]-drag.mid[0],m[1]-drag.mid[1]);drag.pinch=s;drag.mid=m;return}
 if(drag.id!==e.pointerId)return;
 if(drag.kind==='orbit'){VIEW.orbit(x-drag.x,y-drag.y);drag.x=x;drag.y=y;return}
 if(drag.kind==='portal'){if(drag.tap){ // a long slide that began on empty cork is an aim or a look, not a tap
   if(Math.hypot(x-drag.x,y-drag.y)<14)return;drag=G.look?{kind:'orbit',id:drag.id,x,y}:{kind:'aim',id:drag.id,x:drag.x,y:drag.y,turn:G.turn,power:G.power};return}
  if(!canMove())return;const h=VIEW.pick(x,y);if(h)place(drag.i,{c:h.c,a:h.a+drag.off[0],b:h.b+drag.off[1]});return}
 if(G.phase!=='aim')return;
 const full=Math.min(240,cv.clientHeight*.45),down=y-drag.y;G.turn=Math.round(clamp(drag.turn-(x-drag.x)*.11,LIM.turn));
 G.aiming=down>20;G.power=G.aiming?Math.round(clamp((down-10)/(full-10)*LIM.power[1],LIM.power)):drag.power;G.showAim=1.8;hud()});
function end(e,ok){fingers.delete(e.pointerId);if(!drag)return;if(drag.pinch&&fingers.size<2)drag.pinch=0;if(drag.id!==e.pointerId)return;const d=drag;drag=null;
 if(d.kind==='portal'&&d.tap&&ok&&canMove())place(d.i,d.h);
 if(d.kind!=='aim')return;const fire=G.aiming;G.aiming=false;if(ok&&fire)launch();else if(G.phase==='aim'){G.power=d.power;if(!ok)G.turn=d.turn;hud()}}
cv.addEventListener('pointerup',e=>end(e,true));cv.addEventListener('pointercancel',e=>end(e,false));
cv.addEventListener('wheel',e=>{if(G.look){VIEW.orbit(0,0,1+e.deltaY*.001);e.preventDefault()}},{passive:false});
['gesturestart','dblclick','contextmenu'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));

/* ---- animation ---- */
function burst(p,n,star,cols){if(calm)n=Math.ceil(n/3);for(let i=0;i<n&&G.bits.length<70;i++){const a=Math.random()*7,v=1+Math.random()*3.4;G.bits.push({p:p.slice(),v:[Math.cos(a)*v,1+Math.random()*(star?5:3),Math.sin(a)*v],a,va:(Math.random()-.5)*9,life:.8+Math.random()*.9,star,col:star?'#ffdc7c':(cols||['#8fa0ab','#cdd6da','#3fae7c'])[i%3%(cols||[1,1,1]).length]})}}
function hits(){let top=null;for(const q of G.sim.hits){if(q.on==='can'){SND.can();remark('cans',.5);continue}if(q.on==='smash'){const w=VIEW.wreck(q.what);SND.smash(w.snd);burst(q.p,q.what==='pane'?26:10,false,w.cols);remark(q.what==='pie'?'pie':'smash',.7);continue}if(q.on==='hook'){SND.hay();G.bubble=null;G.said=-9;remark('hook',1,1.4);continue}if(q.on==='twang'){SND.flap();continue}if(q.on==='huff'){SND.huff();burst([q.p[0],q.p[1]-.5,q.p[2]],8);G.mood='ouch';G.moodT=.5;G.bubble=null;G.said=-9;remark('huff',1,1.3);continue}if(q.on==='puff'){SND.puff();burst(q.p,9,false,['#ffffff','#fff1d0','#dfe9f5']);G.mood='ouch';G.moodT=.45;G.bubble=null;G.said=-9;remark('puff',1,1.2);continue}if(q.on==='zap'){SND.zap();burst(q.p,14,true);continue}if(!top||q.n>top.n)top=q}G.sim.hits.length=0;
 if(!top||top.n<3||G.t-(G.lastHit||0)<.1)return;G.lastHit=G.t;if(top.on==='solid'){SND.thud(top.n);if(G.level.bouncy)SND.boing(top.n)}else if(top.on==='jelly'){SND.jelly(top.n);VIEW.wobble(top.p)}else SND.hay();
 if(top.n>12&&G.phase==='fly'){burst(top.p,Math.min(10,Math.round(top.n/4)));G.mood='ouch';G.moodT=.4;remark('bump',.3);if(!calm&&top.on==='solid')G.shake=Math.min(.22,top.n*.006)}}
const rad=Math.PI/180;
function sitting(p,landed){ // waiting in the spoon: wings tucked, legs out, head bobbing. landed: his balls after a landing, for the act he does there
 const t=G.t,n=Math.sin(t*2.2),K=BIRDS[G.bird],m=Math.sin(t*1.5),q={
  scrap:{kneeL:[.5,-.2,-.26],kneeR:[.5,-.2,.26],footL:[.84,-.16+.05*n,-.3],footR:[.84,-.16-.05*n,.3],elbowL:[-.34,.02,-.56],elbowR:[-.34,.02,.56],tipL:[-.84,-.1,-.5],tipR:[-.84,-.1,.5],head:[.42+.07*n,.78+.02*Math.abs(n),0],neck:[.33+.02*n,.42,0]},
  // his neck sways like a slow cobra that has forgotten why
  noodle:{kneeL:[.42,-.2,-.2],kneeR:[.42,-.2,.2],footL:[.8,-.16+.05*n,-.24],footR:[.8,-.16-.05*n,.24],elbowL:[-.08,-.06,-.36],elbowR:[-.08,-.06,.36],tipL:[-.2,-.3,-.4],tipR:[-.2,-.3,.4],neck:[.2,.34,.02*m],neck2:[.23+.03*n,.62,.07*m],neck3:[.22+.06*n,.9,.15*m],head:[.27+.08*n,1.22,.25*m]},
  // he can't sit still
  mop:{kneeL:[.42,-.42,-.42],kneeR:[.42,-.42,.42],footL:[.62,-.42+.08*Math.sin(t*7),-.66],footR:[.62,-.42-.08*Math.sin(t*7),.66],tipL:[.04,.05+.05*Math.sin(t*7),-.74],tipR:[.04,.05-.05*Math.sin(t*7),.74]},
  // slumped, wings and feet hanging, breathing slowly
  dumpling:{kneeL:[.48,-.4,-.32],kneeR:[.48,-.4,.32],footL:[.74,-.46,-.4],footR:[.74,-.46,.4],tipL:[.06,-.12+.02*m,-.8],tipR:[.06,-.12+.02*m,.8]},
  // upright, toes together, looking down on everyone
  duchess:{kneeL:[.46,-.2,-.16],kneeR:[.46,-.2,.16],footL:[.8,-.18,-.14],footR:[.8,-.18,.14],elbowL:[-.1,-.04,-.42],elbowR:[-.1,-.04,.42],tipL:[-.26,-.26,-.44],tipR:[-.26,-.26,.44],neck:[.19,.43,0],head:[.23+.02*m,.84,.05*m],tail:[-.44,.6,0]},
  // buzzing
  zip:{kneeL:[.42,-.34,-.24],kneeR:[.42,-.34,.24],footL:[.74,-.3+.05*Math.sin(t*23),-.36],footR:[.74,-.3-.05*Math.sin(t*23),.36],tipL:[.03,.06+.05*Math.sin(t*19),-.68],tipR:[.03,.06-.05*Math.sin(t*19),.68]},
  // marching on the spot: he can't wait
  pip:{kneeL:[.26,-.16,-.12],kneeR:[.26,-.16,.12],footL:[.46,-.12+.06*Math.max(0,Math.sin(t*9)),-.15],footR:[.46,-.12+.06*Math.max(0,-Math.sin(t*9)),.15],tipL:[.02,-.02+.04*Math.sin(t*9),-.42],tipR:[.02,-.02-.04*Math.sin(t*9),.42],head:[.05,.5+.012*Math.sin(t*18),.02*Math.sin(t*9)]},
  // knees together, wings held close, looking about
  boots:{kneeL:[.44,-.22,-.2],kneeR:[.44,-.22,.2],footL:[.8,-.2,-.24+.02*Math.sin(t*6)],footR:[.8,-.2,.24-.02*Math.sin(t*6)],elbowL:[.02,-.12,-.5],elbowR:[.02,-.12,.5],tipL:[.2,-.34,-.4],tipR:[.2,-.34,.4],neck:[.12,.43,.03*m],head:[.15+.03*Math.abs(m),.72,.08*m]},
  // chest out, on parade
  major:{kneeL:[.4,-.26,-.18],kneeR:[.4,-.26,.18],footL:[.74,-.24,-.2],footR:[.74,-.24,.2],elbowL:[-.2,-.06,-.52],elbowR:[-.2,-.06,.52],tipL:[-.36,-.3,-.46],tipR:[-.36,-.3,.46],neck:[.04,.56,0],head:[.05+.02*n,.88+.02*m,0]}}[G.bird],y={scrap:.42,noodle:.34,mop:.55+.04*Math.abs(Math.sin(t*3.5)),dumpling:.62,duchess:.4,zip:.5+.012*Math.sin(t*41),pip:.32,boots:.46,major:.42}[G.bird];
 const rest=K.names.map(k=>q[k]||K.balls[k][0]);
 return ACT.pose(rest,landed?G.sim.mid():[p[0],p[1]+y,p[2]],G.turn*rad,VIEW.info().cam,landed)}
function advance(dt){G.t+=dt;G.shake*=Math.pow(.0008,dt);if(G.showAim>0&&!drag)G.showAim-=dt;
 G.bits=G.bits.filter(b=>{b.life-=dt;b.v[1]-=(b.star?7:3.5)*dt;const k=1-(b.star?.3:1.6)*dt;for(let i=0;i<3;i++){b.v[i]*=k;b.p[i]+=b.v[i]*dt}b.a+=b.va*dt;return b.life>0});
 if(G.bubble&&G.bubT>0&&(G.bubT-=dt)<=0)G.bubble=null;
 if(G.look&&G.cam)turnCam(G.cam,dt);
 ACT.step(dt,e=>{const c=G.sim?G.sim.mid():spoon(G.turn,G.angle,G.power/100,0).p;if(e==='silly')SND.silly(!!G.sim);else if(e==='flap')SND.flap();else burst([c[0],c[1]+.5,c[2]],e==='star'?12:7,e==='star')});
 if(G.phase==='aim'){if(drag||G.look){G.idle=0;ACT.stop();if(G.bubT>0)G.bubble=null}else if((G.idle+=dt)>7){G.idle=-3;ACT.start(G.bird,'wait',BIRDS[G.bird].names);if(remark('wait',1,2.8))SND.idle()}}
 if(G.phase==='aim'&&G.level.cuckoo&&!G.found.has(G.level.opens)&&(G.call-=dt)<0){G.call=14+Math.random()*8;SND.cuckoo(true)}
 if(G.phase==='swing'){G.swing+=dt/.14;if(G.swing>=1)fly()}
 if(G.phase==='fly'){G.acc+=dt;while(G.acc>=DT&&!G.sim.done){const j=G.sim.jumps;const was=G.sim.mid();G.sim.step();G.acc-=DT;if(!G.free&&G.sim.met()){G.newTrail.push(G.sim.jumps?was:G.sim.mid());G.free=G.newTrail.length}
   if(G.sim.jumps!==j){SND.portal(G.sim.last.to);VIEW.jumpCut(G.sim.last);remark(G.sim.jumps>3?'loop':'portal',G.sim.jumps>3?.35:.5)}
   G.trailT+=DT;if(G.trailT>.07&&G.newTrail.length<160){G.trailT=0;G.newTrail.push(G.sim.mid())}}
  hits();G.portals=G.sim.portals.map(p=>({...p}));
  {const f=G.sim.flapping();if(f&&!G.flapped&&G.sim.t>.5)SND.flap();G.flapped=f} // one flurry of wing noise per burst of panic
  if(!G.fell&&G.sim.mid()[1]<G.low){G.fell=true;SND.fall()}
  if(G.moodT>0)G.moodT-=dt;else G.mood='fly';
  if(G.sim.done)land(G.sim.done)}
 else if(G.phase==='down'||G.phase==='won'){if(G.show>0&&(G.show-=dt)<=0)ACT.start(G.bird,G.phase==='won'?'win':'sulk',BIRDS[G.bird].names);G.acc+=dt;while(G.acc>=DT){if(G.sim.mid()[1]>(G.level.floor||-14))G.sim.step(true);G.acc-=DT}if(G.phase==='down')hits();G.sim.hits.length=0;G.after-=dt;if(G.after<=0)G.phase==='won'?won():next()}}
// the dots are flown by the same physics as the bird, so they show his real path; only worked out again when something about the shot changes
let dotsFor='',dotsAt=[];
function aimDots(){const L=G.level,k=JSON.stringify([L.id,L.gear,G.bird,G.turn,G.angle,G.power,G.portals]);if(k!==dotsFor){dotsFor=k;dotsAt=path(L,G.portals,G.turn,G.angle,G.power/100,G.bird)}return dotsAt}
function view(){const pw=G.power/100,k=G.phase==='swing'?G.swing*G.swing:G.sim||G.phase==='card'?1:0,sp=spoon(G.turn,G.angle,pw,k),L=G.level;
 let balls=null,hole=null,vel=[0,0,0],follow=null;
 if(G.sim){balls=G.sim.b.map(q=>q.p);if(ACT.weight)balls=sitting(null,balls);const h=G.sim.b.find(q=>q.hole!==null);hole=h?h.hole:null;vel=G.sim.vel();follow=G.sim.mid()}else if(G.phase!=='card')balls=sitting(sp.p);
 const arc=G.phase==='aim'&&(G.aiming||G.showAim>0||G.look)?aimDots():[];
 const IX=BIRDS[G.bird].ix,leg=q=>[balls[IX['knee'+q]],balls[IX['foot'+q]]];
 const top=IX.head===undefined?0:IX.head,star=balls&&L.quirks.includes(G.bird)?[balls[top][0],balls[top][1]+(top?.95:1.15),balls[top][2]]:null;
 return {t:G.t,star,air:G.sim?G.sim.air:1,feet:balls?[leg('L'),leg('R')]:null,moves:G.portals.map((_,i)=>now(i)),portals:G.phase==='fly'&&G.sim.straddling()?G.portals:G.portals.map((_,i)=>now(i)),selected:canMove()?G.sel:-1,aiming:G.phase==='aim',look:G.look,turn:G.turn,arm:sp.arm,balls,hole,vel,mood:ACT.mood||G.mood,follow,jumps:G.sim?G.sim.jumps:0,hook:G.sim&&G.sim.grip?G.sim.grip.at:null,settled:G.phase==='down'||G.phase==='won',fallen:G.sim&&G.sim.mid()[1]<G.low-.5,
  cans:G.sim?G.sim.cans:(L.cans||[]).map(SIM.thing),arc,trail:G.sim?G.newTrail:G.trail,bits:G.bits,shake:G.shake}}
function render(dt){VIEW.draw(view(),dt);const b=$('#bub');b.hidden=!G.bubble;if(G.bubble){b.textContent=G.bubble;const c=G.sim?G.sim.mid():spoon(G.turn,G.angle,G.power/100,0).p,[x,y]=VIEW.toScreen([c[0],c[1]+(G.sim?ACT.weight>.3?{noodle:2.2,scrap:1.9,duchess:1.9,boots:1.9,major:1.9}[G.bird]||1.6:1.3:G.bird==='noodle'?2.5:2.1),c[2]]),w=b.offsetWidth;b.style.transform=`translate(${Math.max(10,Math.min(cv.clientWidth-w-10,x-20))}px,${Math.max(10,Math.min(cv.clientHeight-60,y-50))}px)`}}
let last=0,slow=0,q=1;
function tick(t){const real=(t-last)/1000||0,dt=Math.min(.05,real);last=t;
 // if an older iPad can't keep up, draw fewer pixels rather than dropping frames
 if(real<.2){slow=slow*.97+real*.03;if(slow>.024&&G.t>2&&q>.55){q-=.15;slow=.016;VIEW.quality(q)}}
 advance(dt);render(dt);requestAnimationFrame(tick)}
try{VIEW.init(cv,calm)}catch(e){card('This device can\'t show 3D',"The game needs WebGL. Try updating iPadOS, or open this page in Safari.",[]);throw e}
VIEW.resize();// resizing wipes the picture, so draw it again at once or it would blink
new ResizeObserver(()=>{VIEW.resize();render(0)}).observe($('#stage'));
load(0);
window.GAME={G,ACT,advance,render,load,launch,place,view,setLook,VIEW}; // used by the browser test
requestAnimationFrame(tick);
