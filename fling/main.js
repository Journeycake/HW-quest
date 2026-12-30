// Far Flung: turns, touch controls, the homework gate and the animation loop.
import * as VIEW from './scene.js?v=9';
import {makeActor} from '../game/acts.js?v=28';
const {Run,BIRDS,PERK,FLAPS,SPEED,ANGLES,course,passed,ahead,MARKS}=window.FLING,{spoon,BIRDS:BODY,DT}=window.SIM,{status,dayKey,say:whyOf,todo:todoOf,spot,kept}=window.LIMITS,SND=window.SND,NOISE=window.NOISE,SHOP=window.SHOP,$=q=>document.querySelector(q);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ACT=makeActor(calm);
const POWER=[35,100];
const G={phase:'aim',bird:'scrap',angle:42,power:35,run:null,gear:{},seed:1,t:0,swing:0,acc:0,after:0,last:0,bits:[],puffs:[],glow:0,glowAt:[0,0,0],shake:0,bubble:null,bubT:0,said:-9,mood:'calm',moodT:0,idle:0,arch:0,pause:false,gate:'open',lastOne:false,played:0};
const num=n=>Math.round(n).toLocaleString('en-US'),say=t=>{$('#say').textContent=t};

/* ---- what is kept on this device: best flights and today's playing time for each kid. HW-quest's own data is only read ---- */
const NS=spot(location.pathname),KEEP=NS+'fling1';
// HW-quest opens the game inside itself and hands over its live quests, break timer and a way back (HQGAME in the app's index.html). On its own, the game reads the app's saved data instead
let HOST=null;try{HOST=parent!==window&&parent.HQGAME||null}catch(e){}
const TEST=!HOST&&(!!NS||/^(localhost|127\.0\.0\.1|[\w-]+\.hwquest-test\.pages\.dev)$/.test(location.hostname));
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},raw=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let mine=read(KEEP);if(!mine||typeof mine!=='object'||Array.isArray(mine))mine={};
let kid='k0';const me=()=>{const m=mine[kid]=mine[kid]&&typeof mine[kid]==='object'?mine[kid]:{};return m},store=()=>{const m=me();m.day=dayKey(Date.now());m.played=Math.round(G.played);try{localStorage.setItem(KEEP,JSON.stringify(mine))}catch(e){}};
const bestOf=()=>kept(mine,kid,Date.now()).best;

/* ---- the homework gate: limits.js decides, this shows it ---- */
// On test copies only: made-up homework, so every rule can be tried without doing any
const MIN=60000,q=(subject,done,chunks,at)=>({subject,task:'',done,chunks,sprints:done?[{at}]:[]});
const PRETEND={
 done:['Homework done today',n=>[[q('Math',2,2,n)]]],break1:['On a break, 1 minute left',n=>[[q('Math',2,2,n-3*MIN),q('Reading',0,2),q('Science',1,3,n-3*MIN)]]],
 first:['First quest ever, on a break',n=>[[q('Math',1,3,n)],true]],late:['1 minute of play left today',n=>[[q('Math',2,2,n)],false,19*MIN]],captain:['Level 6 (Captain) reached',n=>[[q('Math',2,2,n)]]],none:['No homework done yet',n=>[[q('Math',0,2),q('Reading',0,1)]]],real:['Use this test copy\'s real quests',null]};
let pretend=TEST?'done':'real',fake=null;
function setPretend(k){pretend=k;const n=Date.now(),f=PRETEND[k][1];fake=null;if(f){const [quests,isFirst,played]=f(n);fake={settings:{brk:4},days:{[dayKey(n)]:{quests,events:[]},...(isFirst?{}:{'2000-01-01':{quests:[q('Old',1,1,1)]}})}};G.played=played||0}else G.played=kept(mine,kid,n).played;$('#shop').hidden=true;G.fakeW=fake?{credits:600,own:{},captain:k==='captain'}:null;G.lastOne=false;G.pause=false;G.shown=null;G.openOnce=G.told=false;$('#card').hidden=true;checkGate();if(G.gate==='open'&&G.phase==='card')ready();else hud()}
let now={open:true,todo:[],left:0,until:0};
function checkGate(){const t=Date.now(),day=dayKey(t);if(G.day!==day){G.day=day;if(!fake)G.played=kept(mine,kid,Date.now()).played}
 const look=()=>fake?status(fake,'k0',t,G.played):HOST?status(HOST.save(),HOST.kid(),t,G.played,HOST.timer(),HOST.real()):status(read(NS+'hq1'),raw(NS+'hq1kid'),t,G.played);now=look();
 if(!fake&&now.kid!==kid){kid=now.kid;G.played=kept(mine,kid,Date.now()).played;now=look();newCourse()}
 if(now.open){const was=G.gate;G.gate='open';G.openOnce=true;G.lastOne=false;if(was!=='open'){if(was==='ask')G.pause=false;$('#card').hidden=true;if(was==='shut')ready()}
  if(now.first&&!me().told&&!fake||now.first&&fake&&!G.told){G.told=true;if(!fake){me().told=1;store()}firstNote()}}
 else if(G.gate==='open'){if(!G.openOnce||G.phase==='card')shut();else ask()}
 else if(G.gate==='shut'&&G.shown!==now.why+now.todo.map(q=>q.subject+q.left))shut();
 chip()}
const why=()=>whyOf(now),todo=()=>todoOf(now);
// the break or the day's time ran out while playing: stop everything, show what is left, and allow this one flight
function ask(){G.gate='ask';G.pause=true;$('#shop').hidden=true;steer(0);const [h,p]=why(),air=G.phase==='fly'||G.phase==='swing'||G.phase==='end';card(h,p.replace('Finish the next sprint to open the game again. Still to do:',air?'Finish this flight, then it is homework time:':'One last flight, then it is homework time:'),[[air?'Finish this flight':'One last flight',()=>{G.gate='last';G.lastOne=true;G.pause=false;hud()}],[now.todo.length?'Go to homework now':'Stop here',home],...lift(ask)],todo())}
// inside the app, a parent can lift the limits with the PIN. back: the card to show again if that didn't happen
const lift=back=>HOST&&HOST.pass?[['Parent: lift today\'s limits',async()=>{const ok=await HOST.pass();if(ok)checkGate();else if(!now.open)back()}]]:[];
function shut(){G.gate='shut';G.pause=false;$('#shop').hidden=true;G.phase='card';G.run=null;steer(0);G.bubble=null;G.shown=now.why+now.todo.map(q=>q.subject+q.left);const [h,p]=why();card(h,p,[['Go to my quests',home],...lift(shut)],todo());hud()}
function firstNote(){G.pause=true;card('You\'re on a break!','You can play now because this is your very first quest. From tomorrow, finish a quest or a study round first. When the break ends, it is back to the next sprint.',[['Got it',()=>{G.pause=false}]])}
function home(){if(!fake)store();if(HOST)HOST.close();else location.href='../'}
function chip(){const c=$('#time');if(now.pass){c.hidden=false;c.classList.remove('soon');c.textContent='No limits today';return}
 const brk=now.until&&now.open,ms=brk?Math.min(now.until-Date.now(),now.left):now.left,m=Math.ceil(ms/MIN);c.hidden=!now.open&&!G.lastOne;c.classList.toggle('soon',G.lastOne||ms<=MIN);c.textContent=G.lastOne?'Last flight':ms<=MIN?`Less than a minute left`:brk&&now.until-Date.now()<=now.left?`Break: ${m} min left`:`${m} min left today`}

/* ---- turns ---- */
function newCourse(){const w=wallet();G.gear={...w.own,rig:SHOP.rigOf(w,me().rig)};VIEW.setRig(G.gear.rig); // worked out once a flight: adding up a year of days for every picture would be slow
 G.seed=1+Math.floor(Math.random()*1e6);G.course=course(G.seed,gear().boosts);VIEW.setCourse(G.course,bestOf(),G.last)}
function ready(){if(!now.open&&!G.lastOne)return shut();if(!SHOP.canFly(wallet(),G.bird))pickBird('scrap');newCourse();G.phase='aim';G.run=null;G.t0=G.t;G.bits=[];G.puffs=[];G.glow=0;G.bubble=null;G.mood='calm';G.idle=0;G.arch=0;G.isBest=false;ACT.reset();VIEW.cut();$('#card').hidden=true;hud()}
/* ---- the shop: shop.js knows the prices, HW-quest keeps what was earned and bought. On a test copy it is all made up ---- */
const wallet=()=>G.fakeW||(HOST?HOST.shop():SHOP.wallet(read(NS+'hq1'),kid)),gear=()=>G.gear,credits=n=>`${num(n)} credit${n===1?'':'s'}`;
function buy(g){const w=wallet(),p=SHOP.price(w,g);if(!SHOP.canBuy(w,g))return false;if(G.fakeW){w.credits-=p;w.own[g]=SHOP.has(w,g)+1}else if(!HOST||!HOST.buy(g))return false;return true}
function openShop(at){if(G.phase!=='aim'&&G.phase!=='card'||G.gate!=='open')return;steer(0);G.pause=true;$('#card').hidden=true;$('#shop').hidden=false;G.bubble=null;shopList();$('#shop>div').scrollTop=0;const r=at&&$(`#shop [data-g=${at}]`);if(r)r.scrollIntoView({block:'center'});$('#shopX').focus({preventScroll:true})}
// which rig throws him. The choice is kept on the device, and a new one is used as soon as it is bought
function useRig(k){me().rig=k;if(!fake)store();G.gear.rig=SHOP.rigOf(wallet(),k);VIEW.setRig(G.gear.rig)}
const rigName=k=>SHOP.ITEMS[k]?SHOP.ITEMS[k].name:'Catapult';
function closeShop(){$('#shop').hidden=true;G.pause=false;ready()}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
function shopList(){const w=wallet(),wait=w.wait||0;$('#shopN').textContent=credits(w.credits);
 $('#shopP').textContent=(wait?`${wait} finished quest${wait>1?'s are':' is'} waiting for a grown-up to check. `:'')+`Each quest a grown-up confirms earns ${credits(w.rate||SHOP.CREDITS)}. Your credits are shared with Flip Tide.`;
 const row=(g,name,text,n,max,price,note)=>{const r=el('div','item'),d=el('div'),h=el('b','',name);r.dataset.g=g;const who=g.replace('q_','');if(BIRDS.includes(who)){const i=el('i',who);h.prepend(i)}d.append(h,el('span','',text));if(max>1){const s=el('span','steps');s.setAttribute('role','img');s.setAttribute('aria-label',`${n} of ${max} bought`);for(let i=0;i<max;i++)s.append(el('i',i<n?'on':''));d.append(s)}r.append(d);
  if(price===null)r.append(el('em','',note));else{const b=el('button',w.credits>=price?'main':'',credits(price));b.disabled=w.credits<price||!G.fakeW&&!HOST;b.setAttribute('aria-label',`Buy ${name} for ${credits(price)}`);b.onclick=()=>{wake();if(!buy(g))return shopList();if(SHOP.ITEMS[g].rig)useRig(g);NOISE.best();say(`${name} bought. ${credits(wallet().credits)} left.`);shopList();const again=$(`#shop [data-g=${g}] button:not(:disabled)`)||$('#shopX');again.focus({preventScroll:true})};
   const s=el('div','buy');s.append(b);if(w.credits<price)s.append(el('small','',`${num(price-w.credits)} more to go`));r.append(s)}return r};
 const step=(g,o)=>{const n=SHOP.has(w,g),p=SHOP.price(w,g);return row(g,o.name,p===null?o.now(n):`${o.now(n)}. Next: ${o.next(n+1)}`,n,o.cost.length,p,'All bought')};
 const out=[el('h2','','Upgrades for every bird')];for(const [g,o] of Object.entries(SHOP.ITEMS))if(!o.game&&!o.bird&&!o.for&&!o.rig)out.push(step(g,o));
 out.push(el('h2','','Launchers'));{const mine=SHOP.rigs(w),used=SHOP.rigOf(w,me().rig),use=(g,text,p)=>{const x=row(g,rigName(g),text,0,1,p,g===used?'In use':'');if(p===null&&g!==used){const b=el('button','','Use');b.setAttribute('aria-label','Use the '+rigName(g).toLowerCase());b.onclick=()=>{wake();useRig(g);NOISE.click();shopList();$('#shopX').focus({preventScroll:true})};x.lastChild.replaceWith(b)}return x};
  if(mine.length>1)out.push(use('catapult','The one every bird starts with',null));for(const [g,o] of Object.entries(SHOP.ITEMS))if(o.rig)out.push(use(g,o.now(),SHOP.price(w,g)))}
 out.push(el('h2','','Birds'));for(const [g,o] of Object.entries(SHOP.ITEMS))if(o.bird)out.push(row(g,o.name,QUIRK[g],SHOP.has(w,g),1,SHOP.price(w,g),'Yours'));
 out.push(row('major',BODY.major.name,QUIRK.major,0,1,null,w.captain?'Yours':'Reach Level 6'));
 out.push(el('h2','','Quirk upgrades'));if(BIRDS.some(b=>!SHOP.canFly(w,b)))out.push(el('p','','Each bird you unlock adds his own quirk here.'));for(const [g,o] of Object.entries(SHOP.ITEMS))if(o.for&&SHOP.canFly(w,o.for))out.push(step(g,o));$('#shopL').replaceChildren(...out)}

function tap(){if(G.pause||!$('#card').hidden)return;wake();
 if(G.phase==='aim'){ACT.stop();G.bubble=null;G.phase='power';G.t0=G.t;NOISE.click();hud()}
 else if(G.phase==='power'){G.phase='swing';G.swing=0;NOISE.click();hud()}
 else if(G.phase==='end'&&G.after<2.2)results()}
function fly(){G.run=new Run(G.course,G.angle,G.power/100,G.bird,gear());G.phase='fly';G.acc=0;G.arch=0;G.top=G.quick=0;if(G.gear.rig==='cannon'){const m=VIEW.muzzle(G.angle*Math.PI/180);NOISE.cannon();puff(m,16,1.6,SMOKE,5);G.glow=1;G.glowAt=m;G.shake=.4;G.run.soot=4}else SND.launch();remark('go',1,1.6);hud()}
function land(){const ft=G.run.feet(),best=bestOf();G.phase='end';G.after=3;steer(0);G.last=ft;G.was=best;G.isBest=ft>best;if(G.isBest)me().best=ft;store();ACT.start(G.bird,G.isBest?'win':'sulk',BODY[G.bird].names);G.said=-9;
 if(G.isBest){NOISE.best();SND.win();burst(G.run.mid(),24,true);remark('far',1,2.8)}else{SND.miss();remark('end',1,2.8)}G.mood=G.isBest?'smug':'dizzy';hud()}
// what the air did to him on the way back in, in plain words: the glow is squashed, hot air, and the same air brakes him
const reentry=()=>{const b=G.run&&G.run.braked,[a,z]=b?b.map(v=>Math.round(v*2.23694)):[0,0];return a-z>=5?`Falling back in, he squashed the air in front of him until it glowed. That slowed him from ${a} to ${z} miles an hour.`:''};
function results(){G.phase='card';const ft=G.last,m=passed(ft),n=ahead(ft);
 const lines=[`Highest: ${num(G.top)} feet. Fastest: ${num(G.quick)} miles an hour.`,reentry(),m?`That is farther than ${m.as}: ${num(m.ft)} feet.`:'',n?`Next up: ${n.name}, at ${num(n.ft)} feet.`:'You passed every landmark there is!'].filter(Boolean),how=G.isBest&&G.was?`New best! ${num(ft-G.was)} feet farther than before.`:G.isBest?'Your first flight on the board!':`Your best is ${num(bestOf())} feet.`;
 say(`${num(ft)} feet. ${how}`);
 if(!now.open){G.lastOne=false;const [h,p]=why();G.gate='shut';G.shown=now.why+now.todo.map(q=>q.subject+q.left);card(`${num(ft)} feet`,`${how} ${h}. ${p}`,[['Go to my quests',home],...lift(shut)],todo())}
 else card(`${num(ft)} feet`,[how,...lines].join(' '),[['Launch again',ready],[`Shop (${credits(wallet().credits)})`,()=>openShop()]]);hud()}
function card(t,p,bs,list){$('#cardT').textContent=t;$('#cardP').textContent=p;const l=$('#cardL');l.hidden=!list||!list.length;l.replaceChildren(...(list||[]).map(x=>{const e=document.createElement('li');e.textContent=x;return e}));
 $('#cardB').replaceChildren(...bs.map(([n,f],i)=>{const b=document.createElement('button');b.textContent=n;if(!i)b.className='main';b.onclick=()=>{wake();$('#card').hidden=true;f()};return b}));$('#card').hidden=false;$('#cardB button').focus({preventScroll:true})}
const wake=()=>{SND.wake();NOISE.wake()};

/* ---- what he says: dealt like cards, never on top of each other ---- */
const decks={};function line(k){const all=window.FLINES[G.bird][k],id=G.bird+k;let d=decks[id];if(!d||!d.length){d=decks[id]=all.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);if(d.length>1&&d[d.length-1]===d.last)d.reverse()}return d.pop()}
function remark(k,odds,secs){if(G.t-G.said<1.8||Math.random()>odds)return;G.bubble=line(k);G.bubT=secs||1.5;G.said=G.t}

/* ---- buttons ---- */
function hud(){const air=G.phase==='fly',aim=G.phase==='aim'||G.phase==='power';document.body.dataset.mode=air?'fly':aim?'aim':'still';
 $('#flock').hidden=G.phase!=='aim';$('#go').hidden=!aim;$('#go').textContent=G.phase==='power'?'Launch!':'Set the angle';$('#dial').hidden=!aim&&G.phase!=='swing';$('#pw').hidden=G.phase==='aim'||!aim&&G.phase!=='swing';$('#fly').hidden=!air;
 $('#hint').hidden=!aim;$('#hint').textContent=G.phase==='power'?'Tap again when the bar is full.':'Tap when the angle looks good.';
 document.querySelectorAll('#flock [data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===G.bird));flockLocks();$('#rig').hidden=G.phase!=='aim'||SHOP.rigs(wallet()).length<2;$('#rigN').textContent=rigName(G.gear.rig);$('#shopB').hidden=G.phase!=='aim'||G.gate!=='open';price$($('#shopB small'),wallet().credits);$('#quirk').textContent=quirkOf(G.bird);$('#dive').hidden=G.bird!=='duchess';$('#best').textContent=bestOf()?'Best '+num(bestOf())+' ft':'No best yet';score()}
// the gauges. Height is drawn on a square-root scale, so that small hops show too: half way up is 250 feet, the top is 1,000
const ALT=1000,MPH=400;let meterT=0;
function meters(){const r=G.run,on=!!r&&G.phase==='fly';$('#meters').hidden=!on;if(!on)return;const h=r.height(),v=r.mph();G.top=Math.max(G.top,h);G.quick=Math.max(G.quick,v,(r.hotV||0)*2.23694);
 const a=Math.min(1,Math.sqrt(h/ALT)),m=Math.min(1,v/MPH),y=68-60*a;$('#altB').setAttribute('cy',y);$('#altI').setAttribute('y',y-6);$('#altI').setAttribute('height',80-y);$('#mphI').setAttribute('stroke-dasharray',`${m*100} 200`);$('#mphN').setAttribute('transform',`rotate(${-122+244*m} 46 46)`);
 if(Math.abs(G.t-meterT)>.12){meterT=G.t;$('#alt').textContent=num(h);$('#mph').textContent=num(v)}} // eight times a second, so that the numbers can be read
let shownFt=-1,shownFl=-1;function score(){const ft=G.run?G.run.feet():0,fl=G.run?G.run.flaps:FLAPS+(PERK[G.bird].flaps||0)+(gear().flaps||0);if(ft!==shownFt){shownFt=ft;$('#ft').textContent=num(ft)}if(fl!==shownFl){shownFl=fl;$('#flap').disabled=!fl;$('#flapN').textContent=fl;$('#flap').setAttribute('aria-label',`Flap, ${fl} left`)}}
// once his quirk is upgraded, the line says how strong it is now
const quirkOf=b=>{const n=SHOP.has({own:G.gear},'q_'+b);return n?SHOP.ITEMS['q_'+b].now(n):QUIRK[b]};
const QUIRK={scrap:'Stomps on after he stops',noodle:'Long neck reaches boosters',mop:'Bounces higher',dumpling:'Rolls on and on',duchess:'Floats down slowly. Hold Dive to drop',zip:'Pulled to boosters, pushed off slow stuff',pip:'So small he slips past slow stuff',boots:'Kicks the first slow thing out of his way',major:'Stronger flaps, and one extra'};
for(const k of BIRDS){const b=document.createElement('button'),i=document.createElement('i'),n=document.createElement('b');i.className=k;b.className='bird';n.textContent=BODY[k].name;b.append(i,n);b.dataset.b=k;b.onclick=()=>{wake();if(G.phase!=='aim'||G.pause||k===G.bird)return;if(!SHOP.canFly(wallet(),k)){if(G.gate==='open')openShop(k);return}pickBird(k);SND.hello();ACT.reset();say(BODY[k].name+' is ready. '+quirkOf(k)+'.');hud()};$('#flock').append(b)}
function pickBird(k){G.bird=k;G.bubble=null;VIEW.setBird(k);SND.bird(k)}
// "15 credits", with the word in its own span so that the smallest phones can leave it out
function price$(s,n){const [a,b]=credits(n).split(' ');s.replaceChildren(a,el('span','',' '+b))}
function flockLocks(){const w=wallet();document.querySelectorAll('#flock [data-b]').forEach(b=>{const k=b.dataset.b,ok=SHOP.canFly(w,k),t=k===SHOP.EARNED?'Level 6':credits(SHOP.ITEMS[k]?SHOP.ITEMS[k].cost[0]:0);b.classList.toggle('lock',!ok);let s=b.querySelector('small');if(ok){if(s)s.remove()}else{if(!s){s=document.createElement('small');b.append(s)}k===SHOP.EARNED?s.textContent=t:price$(s,SHOP.ITEMS[k].cost[0])}b.setAttribute('aria-label',BODY[k].name+(ok?': '+QUIRK[k]:k===SHOP.EARNED?', locked. Reach Level 6 in HW-quest':`, locked. ${t} in the shop`))})}
{const b=el('button');b.id='shopB';b.append(el('b','','Shop'),el('small'));$('#flock').append(b)}
$('#rig').onclick=()=>{wake();if(G.phase!=='aim'||G.pause)return;const L=SHOP.rigs(wallet());useRig(L[(L.indexOf(G.gear.rig)+1)%L.length]);NOISE.click();say(rigName(G.gear.rig)+' is ready.');hud()};
$('#shopB').onclick=()=>{wake();openShop()};$('#shopX').onclick=()=>{wake();closeShop()};
{const p=document.createElement('p');p.id='quirk';$('#flock').append(p)}
$('#go').onclick=tap;
const flap=()=>{wake();if(G.phase==='fly'&&!G.pause&&G.run.flap()){score()}};
$('#flap').addEventListener('pointerdown',e=>{e.preventDefault();flap()});$('#flap').addEventListener('click',e=>{if(e.detail===0)flap()});
let held={};function steer(v){held={};G.steer=v;G.dive=false}
const lean=()=>{G.steer=(held.r?1:0)-(held.l?1:0)};
for(const [id,k] of [['#left','l'],['#right-b','r']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();wake();held[k]=true;lean();try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{held[k]=false;lean()})}
{const b=$('#dive');b.addEventListener('pointerdown',e=>{e.preventDefault();wake();G.dive=true;try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{G.dive=false})}
// a finger anywhere on the picture steers too: slide it left or right of where it went down
const cv=$('#cv');let slide=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();if(G.phase==='fly'){slide={id:e.pointerId,x:e.clientX};try{cv.setPointerCapture(e.pointerId)}catch(_){}}else tap()});
cv.addEventListener('pointermove',e=>{if(slide&&slide.id===e.pointerId){const d=(e.clientX-slide.x)/70;G.steer=Math.abs(d)<.12?0:Math.max(-1,Math.min(1,d))}});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(slide&&slide.id===e.pointerId){slide=null;lean()}});
addEventListener('keydown',e=>{if(!$('#shop').hidden){if(e.key==='Escape')closeShop();return}if(!$('#card').hidden||e.target.closest('button,select')&&(e.key===' '||e.key==='Enter'))return;const k={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r'}[e.key];if(k){held[k]=true;lean();e.preventDefault()}else if(e.key==='ArrowDown'||e.key==='s'){G.dive=G.phase==='fly';e.preventDefault()}else if(e.key===' '||e.key==='ArrowUp'||e.key==='Enter'){e.preventDefault();if(!e.repeat)G.phase==='fly'?flap():tap()}});
addEventListener('keyup',e=>{const k={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r'}[e.key];if(k){held[k]=false;lean()}else if(e.key==='ArrowDown'||e.key==='s')G.dive=false});
addEventListener('blur',()=>steer(0));
if(HOST){$('#exit').hidden=false;$('#exit').onclick=home}
$('#snd').onclick=()=>{SND.on=!SND.on;wake();$('#snd').textContent=SND.on?'Sound on':'Sound off'};
['gesturestart','dblclick','contextmenu'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));
if(TEST){const s=$('#test');s.hidden=false;s.append(...Object.entries(PRETEND).map(([k,[n]])=>{const o=document.createElement('option');o.value=k;o.textContent='Test: '+n;return o}));s.value=pretend;s.onchange=()=>{wake();setPretend(s.value);s.blur()}}

/* ---- effects ---- */
const FEATHER={scrap:['#8fa0ab','#cdd6da','#1f9a86'],noodle:['#24aca1','#7fd6cd','#ffd257'],mop:['#ee443a','#ff9d2e','#ff8a80'],dumpling:['#f6e7c8','#d3b27c','#fff6e2'],duchess:['#fbf7f4','#a98bdc','#d9c8f2'],zip:['#9a63e2','#ffe45c','#c9a2ff'],pip:['#f49ab5','#7a4a2b','#ffd0de'],boots:['#8a5a3c','#fff4e0','#c08a62'],major:['#f59a45','#34508a','#ffd257']};
function burst(p,n,star,cols){if(calm)n=Math.ceil(n/3);for(let i=0;i<n&&G.bits.length<90;i++){const a=Math.random()*7,v=1+Math.random()*4;G.bits.push({p:p.slice(),v:[Math.cos(a)*v,1.5+Math.random()*5,Math.sin(a)*v],a,va:(Math.random()-.5)*9,life:.9+Math.random()*.9,star,col:star?'#ffdc7c':(cols||FEATHER[G.bird])[i%3]})}}
function puff(p,n,size,cols,push){if(calm)n=Math.ceil(n/2);for(let i=0;i<n&&G.puffs.length<60;i++){const a=Math.random()*6.28,v=(.6+Math.random())*size*1.6;G.puffs.push({p:[p[0]+Math.cos(a)*.4,Math.max(.3,p[1]-.3+Math.random()),p[2]+Math.sin(a)*.4],v:[Math.cos(a)*v+(push||0),1+Math.random()*2.4,Math.sin(a)*v],r:.25*size,to:(.7+Math.random()*.7)*size,life:.8+Math.random()*.7,col:cols[i%cols.length]})}}
const SMOKE=['#f3eef7','#d3cbdc','#b1a7bf'],DUST=['#f0e2c0','#e2cfa4'];
function hits(){let top=null;for(const h of G.run.hits){const p=h.p;
 if(h.on==='flap'){NOISE.flap();SND.flap();burst(p,5);remark('flap',.6);continue}
 if(h.on==='huff'){SND.huff();puff([p[0],.2,p[2]],6,.8,DUST);G.said=-9;remark('huff',1);G.mood='ouch';G.moodT=.5;continue}
 if(h.on==='kick'){SND.thud(24);NOISE.spring();puff([h.thing.x,.6,h.thing.z],8,.9,DUST,4);remark('kick',.9,1.7);continue}
 if(h.on==='fire'){NOISE.fire();G.moodT=0;remark('fire',.9,1.9);continue}
 if(h.on==='zap'){burst(p,3,true);remark('zap',.12);continue}
 if(h.thing){const k=h.on,type=h.thing.type,o=[h.thing.x,.8,h.thing.z];if(k==='load'){NOISE.load();burst(p,4);continue}(NOISE[k]||SND.hay)();
  if(k==='bomb'||k==='dynamite'||k==='cannon'){const big=k==='dynamite'?1.5:1;puff(o,k==='cannon'?14:18*big,1.5*big,SMOKE,k==='cannon'?5:0);burst(p,10);G.glow=1;G.glowAt=o;G.shake=.3*big;G.mood='ouch';G.moodT=.9;SND.thud(38);remark('boom',.8,1.7)}
  else if(k==='spring'||k==='trampoline'){burst(p,5);G.mood='ouch';G.moodT=.5;SND.thud(20);remark('up',.55)}
  else if(k==='fan'){G.moodT=0;SND.flap();remark('fan',.7)}
  else{SND.hay();if(k==='mud')burst([p[0],.4,p[2]],16,false,['#6d4a33','#83593c','#5b3d2a']);else if(k==='hay')burst(p,22,false,['#f0d285','#d9ab4c','#b98a35']);else burst(p,24,false,['#ffffff','#f3e7cf','#e8eef6']);remark('slow',.8,1.7)}
  continue}
 if(!top||h.n>top.n)top=h}G.run.hits.length=0;
 if(!top||top.n<4||G.t-(G.lastHit||-1)<.12)return;G.lastHit=G.t;SND.thud(top.n);if(top.n>12){puff([top.p[0],.2,top.p[2]],3,.6,DUST);burst(top.p,Math.min(5,Math.round(top.n/8)));G.mood='ouch';G.moodT=.35}}

/* ---- animation ---- */
const rad=Math.PI/180;
// where he waits: in the spoon, or in the mouth of the cannon
const seat=(power,k)=>{const s=spoon(0,G.angle,power,k);if(G.gear.rig==='cannon'){const m=VIEW.muzzle(G.angle*rad);s.p=[m[0],m[1]-.35,m[2]]}return s};
// waiting in the spoon, or the rest pose his closing act moves from
function sitting(p,landed){const t=G.t,n=Math.sin(t*2.2),m=Math.sin(t*1.5),K=BODY[G.bird],q={
  scrap:{kneeL:[.5,-.2,-.26],kneeR:[.5,-.2,.26],footL:[.84,-.16+.05*n,-.3],footR:[.84,-.16-.05*n,.3],elbowL:[-.34,.02,-.56],elbowR:[-.34,.02,.56],tipL:[-.84,-.1,-.5],tipR:[-.84,-.1,.5],head:[.42+.07*n,.78+.02*Math.abs(n),0],neck:[.33+.02*n,.42,0]},
  noodle:{kneeL:[.42,-.2,-.2],kneeR:[.42,-.2,.2],footL:[.8,-.16+.05*n,-.24],footR:[.8,-.16-.05*n,.24],elbowL:[-.08,-.06,-.36],elbowR:[-.08,-.06,.36],tipL:[-.2,-.3,-.4],tipR:[-.2,-.3,.4],neck:[.2,.34,.02*m],neck2:[.23+.03*n,.62,.07*m],neck3:[.22+.06*n,.9,.15*m],head:[.27+.08*n,1.22,.25*m]},
  mop:{kneeL:[.42,-.42,-.42],kneeR:[.42,-.42,.42],footL:[.62,-.42+.08*Math.sin(t*7),-.66],footR:[.62,-.42-.08*Math.sin(t*7),.66],tipL:[.04,.05+.05*Math.sin(t*7),-.74],tipR:[.04,.05-.05*Math.sin(t*7),.74]},
  dumpling:{kneeL:[.48,-.4,-.32],kneeR:[.48,-.4,.32],footL:[.74,-.46,-.4],footR:[.74,-.46,.4],tipL:[.06,-.12+.02*m,-.8],tipR:[.06,-.12+.02*m,.8]},
  duchess:{kneeL:[.46,-.2,-.16],kneeR:[.46,-.2,.16],footL:[.8,-.18,-.14],footR:[.8,-.18,.14],elbowL:[-.1,-.04,-.42],elbowR:[-.1,-.04,.42],tipL:[-.26,-.26,-.44],tipR:[-.26,-.26,.44],neck:[.19,.43,0],head:[.23+.02*m,.84,.05*m],tail:[-.44,.6,0]},
  zip:{kneeL:[.42,-.34,-.24],kneeR:[.42,-.34,.24],footL:[.74,-.3+.05*Math.sin(t*23),-.36],footR:[.74,-.3-.05*Math.sin(t*23),.36],tipL:[.03,.06+.05*Math.sin(t*19),-.68],tipR:[.03,.06-.05*Math.sin(t*19),.68]},
  pip:{kneeL:[.26,-.16,-.12],kneeR:[.26,-.16,.12],footL:[.46,-.12+.06*Math.max(0,Math.sin(t*9)),-.15],footR:[.46,-.12+.06*Math.max(0,-Math.sin(t*9)),.15],tipL:[.02,-.02+.04*Math.sin(t*9),-.42],tipR:[.02,-.02-.04*Math.sin(t*9),.42],head:[.05,.5+.012*Math.sin(t*18),.02*Math.sin(t*9)]},
  boots:{kneeL:[.44,-.22,-.2],kneeR:[.44,-.22,.2],footL:[.8,-.2,-.24+.02*Math.sin(t*6)],footR:[.8,-.2,.24-.02*Math.sin(t*6)],elbowL:[.02,-.12,-.5],elbowR:[.02,-.12,.5],tipL:[.2,-.34,-.4],tipR:[.2,-.34,.4],neck:[.12,.43,.03*m],head:[.15+.03*Math.abs(m),.72,.08*m]},
  major:{kneeL:[.4,-.26,-.18],kneeR:[.4,-.26,.18],footL:[.74,-.24,-.2],footR:[.74,-.24,.2],elbowL:[-.2,-.06,-.52],elbowR:[-.2,-.06,.52],tipL:[-.36,-.3,-.46],tipR:[-.36,-.3,.46],neck:[.04,.56,0],head:[.05+.02*n,.88+.02*m,0]}}[G.bird],y={scrap:.42,noodle:.34,mop:.55+.04*Math.abs(Math.sin(t*3.5)),dumpling:.62,duchess:.4,zip:.5+.012*Math.sin(t*41),pip:.32,boots:.46,major:.42}[G.bird];
 return ACT.pose(K.names.map(k=>q[k]||K.balls[k][0]),landed?G.run.mid():[p[0],p[1]+y,p[2]],0,VIEW.info().cam,landed)}
const sway=(t,period)=>.5-.5*Math.cos(t/period*Math.PI*2);
function advance(dt){if(G.pause)return;G.t+=dt;G.shake*=Math.pow(.002,dt);G.glow=Math.max(0,G.glow-dt*4);
 G.bits=G.bits.filter(b=>{b.life-=dt;b.v[1]-=(b.star?7:3.5)*dt;const k=1-(b.star?.3:1.6)*dt;for(let i=0;i<3;i++){b.v[i]*=k;b.p[i]+=b.v[i]*dt}b.a+=b.va*dt;return b.life>0});
 G.puffs=G.puffs.filter(b=>{b.life-=dt;const k=1-2.4*dt;for(let i=0;i<3;i++){b.v[i]*=k;b.p[i]+=b.v[i]*dt}b.r+=(b.to-b.r)*Math.min(1,dt*7);return b.life>0});
 if(G.bubble&&(G.bubT-=dt)<=0)G.bubble=null;
 ACT.step(dt,e=>{const c=G.run?G.run.mid():seat(G.power/100,0).p;if(e==='silly')SND.silly(!!G.run);else if(e==='flap')SND.flap();else burst([c[0],c[1]+.5,c[2]],e==='star'?12:7,e==='star')});
 if(G.phase==='aim'){const A=ANGLES(gear()),w=A[1]-A[0];G.angle=A[0]+w*sway(G.t-G.t0+.4,3*w/45);if((G.idle+=dt)>8){G.idle=-4;ACT.start(G.bird,'wait',BODY[G.bird].names);remark('wait',1,2.8);SND.idle()}}
 else if(G.phase==='power')G.power=POWER[0]+(POWER[1]-POWER[0])*sway(G.t-G.t0,1.7);
 else if(G.phase==='swing'){G.swing+=dt/.14;if(G.swing>=1)fly()}
 else if(G.phase==='fly'){G.run.steer=G.steer||0;G.run.dive=G.bird==='duchess'&&!!G.dive;G.acc+=dt;while(G.acc>=DT&&!G.run.done){G.run.step();G.acc-=DT}hits();
  // sparks fly off while he glows
  if(G.run.heat>.25&&!calm&&(G.ember=(G.ember||0)+dt*22*G.run.heat)>1){G.ember=0;const c=G.run.mid(),v=G.run.vel();burst(c,1,false,['#ffd257','#ff8a2e','#ff5a2e']);const b=G.bits[G.bits.length-1];if(b)b.v=[v[0]*.55+(Math.random()-.5)*5,v[1]*.55+Math.random()*4,v[2]+(Math.random()-.5)*6]}
  {const f=G.run.flapping();if(f&&!G.flapped&&G.run.t>.5&&G.run.mid()[1]>2)SND.flap();G.flapped=f}
  if(G.moodT>0)G.moodT-=dt;else G.mood='fly';
  while(MARKS[G.arch]&&G.run.feet()>=MARKS[G.arch].ft){const m=MARKS[G.arch++];NOISE.arch();burst(G.run.mid(),14,true);note(m.name+'!')}
  score();if(G.run.done)land()}
 else if(G.phase==='end'){G.after-=dt;if(G.after<=0)results()}}
let noteT=0;function note(t){$('#note').textContent=t;$('#note').hidden=false;noteT=G.t+1.8}
// Noodle's neck upgrade also shows, less while he waits, so his head stays clear of the bird menu. Only the picture changes: run.js has the reach
function longNeck(p,k){const N=BODY.noodle.names,a=p[N.indexOf('neck')];return p.map((q,i)=>/^(neck2|neck3|head)$/.test(N[i])?q.map((v,j)=>Math.max(j===1?.25:-1e9,a[j]+(v-a[j])*k)):q)}
function view(){const k=G.phase==='swing'?G.swing*G.swing:G.run||G.phase==='card'?1:0,sp=seat(G.power/100,k),r=G.run;let balls=null,ring=null,rt=0,dots=[];
 if(r){balls=r.b.map(q=>q.p);if(ACT.weight)balls=sitting(null,balls);if(G.phase==='fly'&&!r.held){const L=r.landing();if(L.t>.35){ring=L.p;rt=L.t}}}else balls=sitting(sp.p);
 if(G.bird==='noodle'&&G.gear.q_noodle)balls=longNeck(balls,1+(r?.13:.05)*G.gear.q_noodle);
 if(G.phase==='aim'||G.phase==='power'){const p=seat(.7,1).p,a=G.angle*rad,v=SPEED(G.phase==='power'?G.power/100:.7,gear());for(let i=1;i<=18;i++){const t=i*.055;dots.push([p[0]+Math.cos(a)*v*t,p[1]+.5+Math.sin(a)*v*t-5*t*t,0])}}
 return {t:G.t,arm:sp.arm,angle:G.angle*rad,big:G.gear.rig!=='catapult',balls,hidden:G.phase==='swing'&&G.gear.rig==='cannon'||!!(r&&r.held&&r.held.t>.18),mood:ACT.mood||G.mood,vel:r?r.vel():[0,0,0],soot:r?r.soot:0,kicked:r?r.kicked:null,follow:r?r.mid():null,ended:G.phase==='end'||G.phase==='card'&&r?3.2-Math.max(0,G.after):0,used:r?r.used:null,heat:r&&G.phase==='fly'?r.heat||0:0,now:r?r.t:0,ring,ringT:rt,dots,bits:G.bits,puffs:G.puffs,glow:G.glow,glowAt:G.glowAt,shake:G.shake}}
function render(dt){VIEW.draw(view(),dt);meters();
 $('#needle').setAttribute('transform',`rotate(${-G.angle} 12 92)`);$('#deg').textContent=Math.round(G.angle)+'°';$('#pwI').style.transform=`scaleX(${G.power/100})`;$('#pwN').textContent=Math.round(G.power)+'%';
 if(noteT&&G.t>noteT){noteT=0;$('#note').hidden=true}
 const b=$('#bub');b.hidden=!G.bubble||!$('#card').hidden||!$('#shop').hidden;if(!b.hidden){b.textContent=G.bubble;const c=G.run?G.run.mid():seat(G.power/100,0).p,[x,y]=VIEW.toScreen([c[0],c[1]+({noodle:2.4,mop:1.7,dumpling:1.7,zip:1.6,pip:1.3}[G.bird]||1.9)+(G.bird==='noodle'?(G.run?.16:.06)*(G.gear.q_noodle||0):0),c[2]]),w=b.offsetWidth;b.style.transform=`translate(${Math.max(10,Math.min(cv.clientWidth-w-10,x+14))}px,${Math.max(74,Math.min(cv.clientHeight-60,y-46))}px)`}}
let last=0,slow=0,quality=1,gateT=0,keepT=0;
function tick(t){const real=(t-last)/1000||0,dt=Math.min(.05,real);last=t;
 if(real<.2){slow=slow*.97+real*.03;if(slow>.024&&G.t>2&&quality>.55){quality-=.15;slow=.016;VIEW.quality(quality)}}
 clock(Math.min(real,1));advance(dt);render(dt);requestAnimationFrame(tick)}
// playing time only counts while the page is showing and the game isn't stopped
function clock(s){if(!G.pause&&G.gate!=='shut')G.played+=s*1000;if((gateT-=s)<=0){gateT=1;checkGate()}if((keepT+=s)>5){keepT=0;if(!fake)store()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){steer(0);slide=null;if(!fake)store()}else checkGate()});addEventListener('storage',checkGate);addEventListener('pageshow',()=>checkGate());
try{VIEW.init(cv,calm)}catch(e){card('This device can\'t show 3D','The game needs WebGL. Try updating iPadOS, or open this page in Safari.',[['Back',home]]);throw e}
VIEW.setBird(G.bird);SND.bird(G.bird);VIEW.resize();new ResizeObserver(()=>{VIEW.resize();render(0)}).observe($('#stage'));
newCourse();ready();setPretend(pretend);
window.GAME={G,home,end(){if(!fake)store();VIEW.end();SND.on=false},ACT,VIEW,advance,render,tap,fly,flap,clock,checkGate,setPretend,ready,results,openShop,closeShop,buy,wallet,get now(){return now},set fake(v){fake=v},store};
requestAnimationFrame(tick);
