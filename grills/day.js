// Grills and Bills: the rules of one restaurant day. No page access, so it is tested in Node. The same seed and the same choices always give the same day.
(function(root){
const {more,WAIT}=typeof module!=='undefined'&&module.exports?require('./events.js'):root.EVENTS;
const OPEN=170,DT=1/30,PARTY=4,PACK=20,STEP=.5; // seconds the doors are open, people at a table (each person drawn stands for a table of four), food comes in packs, prices move in half dollars
const SHIFT=8,REP=60,LOW=500; // hours in a shift, how well liked the diner is on day 1 (0 to 100), and when Gus steps in on Easy
// what changes with the level. start: cash on day 1. crowd: how many more people come. bills: for one day. tax: what an employer pays on top of wages. rush: a repair in a hurry. draw: evens out the three food styles
const LEVELS={
 // hurt: how much harder a bad answer hits. again: the fee for a second inspection. slip: what the owner pays when someone falls
 easy:{name:'Easy',hurt:1,dirt:.6,again:75,slip:150,spoil:3,seats:8,burners:6,crowd:1,start:2000,tax:0,first:[80,60,60],draw:{burgers:.9,breakfast:1.12,soups:1.22},bills:[['Rent',120],['Power and water',95],['Insurance',40],['Card fees',60],['Soap, napkins and the rest',135]],rush:{stove:260,fridge:240,dish:200}},
 medium:{name:'Medium',hurt:1.3,dirt:.35,again:150,slip:500,spoil:2,seats:12,burners:8,crowd:1.5,start:4000,tax:.08,first:[80,60,60,60,40,40],draw:{burgers:1,breakfast:1,soups:1},bills:[['Rent',200],['Power and water',140],['Insurance',60],['Card fees',100],['Soap, napkins and the rest',145]],rush:{stove:900,fridge:850,dish:790}},
 hard:{name:'Hard',hurt:1.6,dirt:.25,again:300,slip:1000,spoil:2,seats:20,burners:14,crowd:2.65,start:12000,tax:.08,first:[120,80,80,80,60,60,60,40,40,40],draw:{burgers:1,breakfast:1,soups:1},bills:[['Rent',460],['Power and water',330],['Card fees',180],['Soap, napkins and the rest',440]],rush:{stove:2100,fridge:1950,dish:1800}}};
const billsOf=level=>LEVELS[level].bills.reduce((a,b)=>a+b[1],0),START=LEVELS.easy.start,BILLS=billsOf('easy'),SEATS=LEVELS.easy.seats;
// who works if nothing else is said, and how fast each skill level is
const PAIR=[{id:1,name:'Rosa',role:'cook',skill:2,wage:18,mood:72},{id:2,name:'Ben',role:'server',skill:2,wage:16,mood:72},{id:3,name:'Hannah',role:'server',skill:2,wage:16,mood:72}],SPEED=[.86,1,1.18],quick=c=>SPEED[c.skill-1]*(c.mood<35?.8:c.mood<55?.9:c.mood>=75?1.06:1);
const FINE={stove:100,fridge:100,dish:100,clean:100};
const HOURS=[11,20]; // what the clock on the wall shows
// Three food styles: a main dish, a middle one and a small one. cost: food for one. fair: what US diners charged in 2026. min: minutes to make one. Sources are in README.md
// hot: made on the stove, and it can get cold. The time on screen is shorter, but slow dishes stay slower than quick ones
const dish=(id,name,many,cost,fair,min,hot)=>({id,name,many,cost,fair,min,hot,cook:1.6+.42*min});
const STYLES={
 burgers:{name:'Burgers and shakes',more:['sandwich','soup','pie'],dishes:[dish('burger','Burger','burgers',4,13,8,1),dish('fries','Loaded fries','loaded fries',2.75,9.5,5,1),dish('shake','Milkshake','milkshakes',2.25,7.5,3,0)]},
 breakfast:{name:'All-day breakfast',more:['burger','fries','pie'],dishes:[dish('pancakes','Pancakes','pancakes',2,10,5,1),dish('eggs','Eggs and toast','eggs and toast',2,8,4,1),dish('fruit','Fruit cup','fruit cups',1.5,5,1,0)]},
 soups:{name:'Soup and sandwiches',more:['burger','fries','shake'],dishes:[dish('sandwich','Grilled cheese','grilled cheeses',2.25,10,7,1),dish('soup','Tomato soup','bowls of tomato soup',1.25,6,2,1),dish('pie','Apple pie','slices of apple pie',1.5,5.5,1,0)]}};
// from Medium on a diner cooks six dishes: its own three, and a main, a middle and a small one from the others
const ALL=Object.values(STYLES).flatMap(s=>s.dishes),MENUS={};for(const [k,s] of Object.entries(STYLES))MENUS[k]=[...s.dishes,...s.more.map(id=>ALL.find(d=>d.id===id))];
// on Hard it cooks all ten
const SALAD=dish('salad','Big salad','big salads',3,11,3,0),BIG={};for(const k in MENUS)BIG[k]=[...MENUS[k],...ALL.filter(d=>!MENUS[k].includes(d)),SALAD];
const menu=(style,level='easy')=>level==='easy'?STYLES[style].dishes:level==='hard'?BIG[style]:MENUS[style],wants=(kind,level='easy')=>level==='easy'?DAYS[kind].want:level==='hard'?[...DAYS[kind].want.map(x=>x*.42),...DAYS[kind].want.map(x=>x*.27),...DAYS[kind].want.map(x=>x*.22),.09]:[...DAYS[kind].want.map(x=>x*.6),...DAYS[kind].want.map(x=>x*.4)];
// what kind of day it is. n: about how many people come. want: how the orders split over the three dishes
const DAYS={
 sunny:{name:'Sunny day',say:'A normal, busy day.',n:42,want:[.45,.3,.25]},
 rainy:{name:'Rainy day',say:'Fewer people walk by. They want something warm.',n:32,want:[.4,.42,.18]},
 game:{name:'Ball game in the park',say:'Big crowd, and they are hungry.',n:50,want:[.56,.26,.18]},
 hot:{name:'Very hot day',say:'People want the small, light things.',n:40,want:[.32,.24,.44]},
 school:{name:'School is out early',say:'Lots of kids after lunch.',n:46,want:[.38,.28,.34]},
 quiet:{name:'Quiet day',say:'Most people eat at home.',n:30,want:[.45,.3,.25]}};
const WEEK=['sunny','rainy','quiet','hot','school','game','sunny']; // Monday to Sunday
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cash=n=>{const a=Math.round(Math.abs(n)*100)/100;return (n<0?'-':'')+'$'+(a%1?a.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):a.toLocaleString('en-US'))},pack=n=>Math.max(0,Math.round(n/PACK)*PACK);
// perks: prizes from good weeks (week.js)
const crowd=(kind,rep,perks=[],style='burgers',level='easy')=>Math.round(DAYS[kind].n*LEVELS[level].draw[style]*LEVELS[level].crowd*1.35*(.52+.8*rep/100)*(perks.includes('sign')?1.05:1));
// make: how much is ready when the doors open. stock: what is left from yesterday, so only the rest is bought. q: cheaper or better food (level.js)
const foodCost=(style,make,{level='easy',stock=[],q=1,up=[]}={})=>menu(style,level).reduce((a,d,i)=>a+d.cost*q*(up[i]||1)*Math.max(0,make[i]-(stock[i]||0)),0);
// how a price looks to customers: 0 a bargain, 1 fair, 2 a bit high, 3 too high
const feel=(d,p)=>p<d.fair*.9?0:p<=d.fair*1.09?1:p<=d.fair*1.25?2:3;
const first=(style,level='easy')=>({make:[...LEVELS[level].first],price:menu(style,level).map(d=>d.fair)});
const pickOne=(ws,r)=>{let t=ws.reduce((a,b)=>a+b,0)*r;for(let i=0;i<ws.length;i++)if((t-=ws[i])<0)return i;return ws.length-1};

class Day{
 constructor({style='burgers',kind='sunny',plan,rep=REP,seed=1,crew=PAIR,building=FINE,perks=[],recent=[],level='easy',stock=[],q:qual=1,taste=0,patched=[],up=[],owner,flaky=0}){
  const L=this.L=LEVELS[level],K=menu(style,level).length,ready=plan.make.map((m,i)=>Math.max(m,stock[i]||0));
  Object.assign(this,{level,up:[...up],owner:owner===undefined?L.slip:owner,claims:0,short:null,later:null,q:qual,taste,patched:[...patched],stock:Array.from({length:K},(_,i)=>stock[i]||0),spoiled:Array(K).fill(0),perks:[...perks],style,kind,rep,seed,plan:{make:[...plan.make],price:[...plan.price]},t:0,left:[...ready],price:[...plan.price],special:-1,people:[],line:[],seats:Array(L.seats).fill(null),cook:[],tickets:[],ready:[],servers:[],slots:[],dirty:Array(L.seats).fill(0),crew:crew.map(c=>({...c})),building:{...building},broken:{},feel:{},calls:0,mine:0,problem:null,alert:null,events:[],log:[],took:0,extra:0,bonus:0,stay:1,recent:[...recent],togo:null,rush:1,done:false});
  this.dishes=menu(style,level);this.food=foodCost(style,plan.make,{level,stock,q:qual,up});this.bills=billsOf(level);this.pay=crew.reduce((a,c)=>a+c.wage*SHIFT,0);this.team();this.made=[...ready];this.sold=Array(K).fill(0);this.missed=Array(K).fill(0);this.gone={out:0,dear:0,wait:0};this.R=rng(seed*7919+13);
  const n=crowd(kind,rep,perks,style,level),r=rng(seed*104729+7);this.due=[];
  // two rushes, lunch and dinner
  const curve=x=>.55+Math.exp(-((x-.28)**2)/.012)*1.15+Math.exp(-((x-.72)**2)/.014)*1.25,N=200,cum=[0];for(let i=0;i<N;i++)cum.push(cum[i]+curve((i+.5)/N));
  for(let k=0;k<n;k++){const g=(k+.15+.7*r())/n*cum[N];let i=0;while(cum[i+1]<g)i++;this.due.push(1+(i+(g-cum[i])/(cum[i+1]-cum[i]))/N*(OPEN-8))}
  // three to five problems, at other times each day but never right after each other
  const m=rng(seed*4391+3),many=[3,4,4,4,5][Math.floor(m()*5)],gap=.76/many;this.marks=Array.from({length:many},(_,i)=>(.1+gap*(i+.1+.7*m()))*OPEN);this.used=new Set();this.id=0;
  // one thing may go wrong before the first customer: somebody is sick
  const q=rng(seed*51+9),ill=this.crew.find(c=>c.mood<30&&q()<.5)||(q()<.07&&this.crew.length>2?this.crew[Math.floor(q()*this.crew.length)]:null);if(ill){this.ill=ill;if(this.marks.length>4)this.marks.pop()}
  // Hard: now and then somebody falls, however careful you are
  this.fall=level==='hard'&&rng(seed*131+9)()<.014;
  // Hard: part of an order may not come. What did not come is not paid for
  const f=rng(seed*77+5);if(f()<flaky){const L=this.made.map((m,i)=>[i,Math.floor((m-this.stock[i])/40)*20]).filter(x=>x[1]>0),x=L[Math.floor(f()*L.length)];if(x){const [i,n]=x;this.short={i,n,c:this.dishes[i].cost*this.q*(up[i]||1)*n};this.left[i]-=n;this.made[i]-=n;this.food-=this.short.c}}
  // a machine with a red light stops during the day
  this.busts=['stove','fridge','dish'].filter(k=>building[k]<25).map((k,i)=>({k,t:OPEN*(.24+.24*i)}))}
 has(role){return this.crew.some(c=>c.role===role&&!c.away)}
 // what the people at work can do
 team(){const on=this.crew.filter(c=>!c.away),of=k=>on.filter(c=>c.role===k),best=k=>Math.max(0,...of(k).map(quick)); // 0 if nobody does that job. More stars and a better mood help in every job
  const up=1+.1*best('lead')**2.5;this.slots=of('cook').flatMap(c=>[quick(c)*up,quick(c)*up]);this.slots=this.slots.slice(0,this.L.burners);if(!this.slots.length)this.slots=[.6];if(this.broken.stove&&this.slots.length>1)this.slots.pop();this.prep=best('prep')?.8/best('prep'):1;
  const now=of('server');this.servers=[...this.servers.filter(v=>v.c||now.some(c=>c.id===v.id)),...now.filter(c=>!this.servers.some(v=>v.id===c.id)).map(c=>({id:c.id,c:null,end:0,quick:quick(c)*up}))];
  this.wipe=this.broken.dish?9:best('dish')?1.5/best('dish')**2.5:5;this.calm=(1+.6*best('host')**1.7)*(this.perks.includes('bench')?1.2:1)}
 get clock(){return Math.min(1,this.t/OPEN)}
 get tax(){return this.pay*this.L.tax}
 get cost(){return this.food+this.extra+this.pay+this.tax+this.bills}
 get kept(){return this.took-this.cost}
 now(i){return Math.max(.5,this.price[i]-(this.special===i?1:0))} // the price today, with $1 off the special
 emit(on,o){this.events.push({on,...o})}
 arrive(o={}){const r=rng(this.seed*31337+this.id*101+5),c={id:this.id++,at:'line',t0:this.t,since:this.t,seat:-1,wish:-1,joy:4,look:Math.floor(r()*1e6),purse:.99+r()*.48,wait:(17+r()*8)*this.calm,r:[r(),r(),r(),r()],...o};this.people.push(c);this.line.push(c);this.emit('in',{c});return c}
 // 1 happy to wait, 0 about to walk out
 patience(c){return c.at==='line'||c.at==='wait'?Math.max(0,1-(this.t-c.since)/c.wait):1}
 leave(c,why){c.at='out';c.why=why;c.since=this.t;if(c.seat>=0){this.seats[c.seat]=null;if(why==='fed')this.dirty[c.seat]=this.t+this.wipe}const i=this.line.indexOf(c);if(i>=0)this.line.splice(i,1);
  if(why!=='fed'){this.gone[why]++;c.joy=why==='wait'?1:why==='out'?2:2.5;this.emit('lost',{c,why})}}
 order(c){const w=wants(this.kind,this.level).map((x,i)=>x*(this.special===i?1.9:1)),ok=i=>this.now(i)-(c.off||0)<=this.dishes[i].fair*c.purse;let i=c.must>=0?c.must:pickOne(w,c.r[0]);
  const want=i;let why='';if(!ok(i))why='dear';else if(this.left[i]<PARTY){why='out';this.missed[i]++}
  if(why){c.joy-=.8;c.sad=why;c.want=want;const o=w.map((x,j)=>j!==want&&ok(j)&&this.left[j]>=PARTY?x:0);if(!o.some(x=>x)||c.r[1]>.55)return this.leave(c,why);i=pickOne(o,c.r[2])}
  c.wish=i;this.left[i]-=PARTY;c.each=Math.max(.5,this.now(i)-(c.off||0));c.pay=c.each*PARTY;if(this.left[i]<PARTY)this.emit('soldout',{i});
  c.at='wait';c.since=this.t;c.wait=(19+c.r[3]*8)*(1+(this.calm-1)/2);this.tickets.push({c,i});this.emit('order',{c,i})}
 serve(c,byHand){c.at='eat';c.since=this.t;const slow=1-Math.max(0,1-(this.t-c.since0)/45);c.slow=slow;c.joy+=byHand?.5:0;const v=c.each/this.dishes[c.wish].fair;if(this.building.clean<40){c.joy-=this.L.dirt;c.mess=1}if(this.perks.includes('flowers'))c.joy+=.15;c.joy+=this.taste*.15+(slow<.35?.5:slow>.8?-.6:0)+(v<.93?.4:v>1.15?-.6:0);c.eat=(4+c.r[1]*3)*this.stay;this.emit('served',{c,byHand})}
 // the kid carries a plate that is ready, or says hello to someone waiting
 tap(id){const c=this.people.find(p=>p.id===id);if(!c||this.problem)return '';
  const k=this.ready.findIndex(p=>p.c===c);if(k>=0){if(this.t<this.mine)return 'busy';this.ready.splice(k,1);this.mine=this.t+1.5;c.hand=1;this.serve(c,true);return 'carried'}
  if((c.at==='line'||c.at==='wait')&&!c.hi){c.hi=true;c.wait+=9;c.joy+=.2;this.emit('hi',{c});return 'hi'}return ''}
 setSpecial(i){this.special=this.special===i?-1:i;this.emit('special',{i:this.special});return this.special}
 // what serious trouble does: the kitchen stands still, someone falls, a reaction, or the day is over
 halt(s){this.still=Math.max(this.still||0,this.t+s)}
 room(n){for(const c of this.people)if(c.at!=='out')c.joy+=n<0?n*this.L.hurt:n}
 claim(){this.claims++;this.spend(this.owner);return this.owner>=5000?`You have no insurance, so all ${cash(this.owner)} is yours to pay.`:`Insurance pays most of it, and your part is ${cash(this.owner)}.`}
 slip(){const bill=this.claim();this.room(-.3);this.bonus-=.06*this.L.hurt;this.hurt='slip';return `Somebody slips and gets hurt. You help them up and call a doctor. ${this.level==='easy'?`The visit costs you ${cash(this.owner)}.`:bill}`}
 reaction(c){this.halt(10);this.room(-.6);this.bonus-=.2*this.L.hurt;c.joy=1;c.pay=0;this.hurt='nuts';return 'They have trouble breathing. You call 911, and help comes fast. They will be fine, but it was very close.'+(this.level==='hard'?' '+this.claim():'')}
 shut(why){this.hurt=why;this.due=[];this.marks=[];for(const c of [...this.line,...this.people.filter(c=>c.at==='sit'||c.at==='wait')])this.leave(c,'wait');this.tickets=[];this.cook=[];this.ready=[];this.togo=null;this.t=Math.max(this.t,OPEN);this.alert=null;this.ill=null;this.busts=[]}
 spend(n){this.extra+=n;this.emit('spend',{n})}
 earn(n){this.took+=n;this.emit('earn',{n})}
 step(){if(this.done||this.problem)return;this.t+=DT;const t=this.t;
  while(this.due.length&&this.due[0]<=t){this.due.shift();this.arrive()}
  if(this.alert&&t>=this.alert.end)this.late();
  if(this.later&&t>=this.later.t){const {i,n,c}=this.later;this.later=null;this.left[i]+=n;this.made[i]+=n;this.food+=c;this.emit('came',{i,n})}
  if(!this.alert&&this.short&&t>.8)this.raise(this.deliver(this.short));
  if(!this.alert&&this.fall&&t>40){this.fall=false;this.raise(this.trip())}
  if(!this.alert&&this.ill&&t>.8){const c=this.ill;this.ill=null;this.raise(this.sick(c))}
  if(!this.alert&&this.busts.length&&t>=this.busts[0].t)this.raise(this.bust(this.busts.shift().k));
  if(!this.alert&&this.marks.length&&t>=this.marks[0]&&t<OPEN){this.marks.shift();const p=this.trouble();if(p&&!this.calls&&this.has('lead')&&['line','cold','nuts','spill','dog','seats','loud'].includes(p.id)){this.calls++;const c=this.crew.find(c=>c.role==='lead');this.log.push([p.id,0]);this.emit('handled',{c,said:p.choices[0].go(),title:p.title})}else if(p)this.raise(p)}
  const held=this.alert&&this.alert.p.c; // whoever an event is about stays until it is over
  for(const c of [...this.people]){const age=t-c.since;if(c===held&&(c.at==='eat'||c.at==='wait')){if(c.at==='wait')c.wait+=DT;continue}
   if(c.at==='line'){if(age>c.wait)this.leave(c,'wait')}
   else if(c.at==='sit'){if(age>2.6)this.order(c)}
   else if(c.at==='wait'){if(age>c.wait&&!this.ready.some(p=>p.c===c)&&!(this.servers.some(v=>v.c===c))){const k=this.tickets.findIndex(x=>x.c===c);if(k>=0){this.tickets.splice(k,1);this.left[c.wish]+=PARTY}else this.cook=this.cook.filter(x=>x.c!==c);this.leave(c,'wait')}}
   else if(c.at==='eat'){if(age>c.eat){this.sold[c.wish]+=PARTY;this.earn(c.pay);this.emit('pay',{c,n:c.pay});this.leave(c,'fed')}}
   else if(age>4)this.people.splice(this.people.indexOf(c),1),(this.past=this.past||[]).push(c)}
  for(let s=0;s<this.seats.length&&this.line.length;s++)if(!this.seats[s]&&this.dirty[s]<=t){const c=this.line.find(c=>t-c.since>1);if(!c)break;this.line.splice(this.line.indexOf(c),1);this.seats[s]=c;c.seat=s;c.at='sit';c.since0=c.since;c.since=t;this.emit('sit',{c})}
  for(let s=0;s<this.slots.length&&this.tickets.length&&!(this.still>t);s++)if(!this.cook.some(k=>k.s===s)){const k=this.tickets.shift();this.cook.push({...k,s,t0:t,end:t+this.dishes[k.i].cook*1.75*this.prep/this.slots[s]})}
  if(this.still>t)for(const k of this.cook)k.end+=DT;
  for(const k of [...this.cook])if(t>=k.end){this.cook.splice(this.cook.indexOf(k),1);if(k.c){this.ready.push({c:k.c,i:k.i,t});this.emit('ready',{c:k.c})}else if(!--this.togo.n){this.earn(this.togo.pay);this.sold[k.i]+=this.togo.all*PARTY;this.emit('togo',{n:this.togo.pay});this.togo=null}}
  // nobody brings it: after a while people get up and fetch their plate, and like that less
  for(const k of [...this.ready])if(t-k.t>14){this.ready.splice(this.ready.indexOf(k),1);k.c.joy-=.8;this.serve(k.c,false)}
  for(const v of [...this.servers]){if(v.c&&t>=v.end){this.serve(v.c,false);v.c=null;v.end=t+2.1/v.quick}else if(!v.c&&t>=v.end){if(!this.crew.some(c=>c.id===v.id&&!c.away)){this.servers.splice(this.servers.indexOf(v),1);continue}if(this.ready.length&&t-this.ready[0].t>.5&&!(v.rest>t)){const p=this.ready.shift();Object.assign(v,{c:p.c,i:p.i,t0:t,end:t+3.4/v.quick})}}}
  for(const k of [...this.cook])if(k.stop&&t<k.stop)k.end+=DT;
  if(t>=OPEN){while(this.line.length&&t<OPEN+.1)this.leave(this.line[0],'wait');if(!this.people.length&&!this.togo&&!this.alert){this.done=true;this.emit('done',{})}}}
 /* ---- an event waits behind a button while the day goes on. It stops the clock only once it is opened, and passes by itself when its time is up ---- */
 raise(p){const [secs,name]=WAIT[p.id];this.alert={p,name,secs,end:this.t+secs};this.emit('alert',{a:this.alert})}
 // opened: the clock stops. The card is made again, so its numbers are right
 look(){const a=this.alert;if(!a||this.problem)return null;const p=a.p.again?a.p.again():a.p;this.alert=null;this.problem=p;this.emit('problem',{p});return p}
 late(){const {p}=this.alert;this.alert=null;const said=WAIT[p.id][2](this,p);this.log.push([p.id,-1]);this.emit('late',{p,said})}
 /* ---- problems. Each has two or three answers and none is a trick: every answer says what it costs ---- */
 trouble(){const D=this.dishes,name=i=>D[i].many,Any=Math.floor(this.R()*D.length),low=D.map((_,i)=>i).filter(i=>this.left[i]<=16).sort((a,b)=>this.left[a]-this.left[b])[0],most=this.left.indexOf(Math.max(...this.left)),most2=this.left[most],dear=D.findIndex((_,i)=>feel(D[i],this.now(i))>=2),table=this.people.find(c=>c.at==='eat')||this.people.find(c=>c.at==='wait'),warm=this.people.filter(c=>c.at==='eat'&&D[c.wish].hot).sort((a,b)=>b.slow-a.slow)[0],asks=this.people.find(c=>c.at==='wait'),late=this.t/OPEN>.7,L=[];
  // one of these at random. What the day itself asks for (food running out, a long line, a high price) is more likely, and what came up in the last days is held back
  const add=(id,ok,w,make)=>{if(ok&&!this.used.has(id))L.push([w,id,make])};
  add('low',low>=0&&!late,6,()=>{const c=Math.round(D[low].cost*1.6*40);return {who:'cook',title:this.left[low]?`Only ${this.left[low]} ${name(low)} left`:`Out of ${name(low)}`,text:'And more people are on the way.',choices:[
   {t:'Send someone to the store',sub:`40 more for ${cash(c)}. That is more than usual.`,go:()=>{this.spend(c);this.left[low]+=40;this.made[low]+=40;return `40 more ${name(low)} are in the kitchen.`}},
   {t:`Make ${name(most)} the special`,sub:'$1 off. More people pick them.',no:most===low||most2<20,go:()=>{this.special=most;return `The special board now says ${name(most)}.`}},
   {t:'Let them run out',sub:'Costs nothing. Some people may leave.',go:()=>'You saved the money. Watch the other two dishes.'}]}});
  add('line',this.line.length>=3,3,()=>({who:'server',title:`${this.line.length*PARTY} people are waiting for a table`,text:'They look hungry.',choices:[
   {t:'Hand out lemonade',sub:'$20. Everyone waits longer and smiles.',go:()=>{this.spend(20);for(const c of this.people)if(c.at==='line'||c.at==='wait'){c.wait+=12;c.joy+=.3}return 'The line is smiling again.'}},
   {t:'Tell them how long it will be',sub:'Free. It helps a little.',go:()=>{for(const c of this.line)c.wait+=5;return 'They know what to expect now, so waiting feels easier.'}},
   {t:'Say nothing',sub:'Free. Some may walk out.',go:()=>'You kept working. Keep an eye on the line.'}]}));
  add('dear',dear>=0,3,()=>({who:'guest',title:`"${cash(this.now(dear))} for ${name(dear)}?"`,text:'A customer thinks that is a lot.',choices:[
   {t:'Take $1 off for the rest of the day',sub:'You earn less on each one. Fewer people leave.',go:()=>{this.price[dear]-=1;return `${D[dear].name} now costs ${cash(this.now(dear))}.`}},
   {t:'Keep the price and explain it',sub:'Same money. Some people will still say no.',go:()=>{this.bonus+=.05;return '"Fresh food, cooked for you." They nod.'}}]}));
  add('cold',!!warm,1,()=>({who:'guest',c:warm,title:`"My ${D[warm.wish].name.toLowerCase()} ${/fries|pancakes|eggs/.test(D[warm.wish].id)?'are':'is'} cold"`,text:'The food sat on the counter too long.',choices:[
   {t:'Make a fresh one',sub:`Uses ${cash(D[warm.wish].cost*PARTY)} of food.`,go:()=>{this.spend(D[warm.wish].cost*PARTY);warm.joy+=1;return 'Hot this time. They thank you.'}},
   {t:'Take half off',sub:`You get ${cash(warm.pay/2)} less.`,go:()=>{warm.pay-=warm.pay/2;warm.joy+=.3;return 'That seems fair to them.'}},
   {t:'Just say sorry',sub:'Free, and they stay a bit unhappy.',go:()=>{warm.joy-=1.2;return 'They eat it, but they will not rave about it.'}}]}));
  add('team',this.t/OPEN<.75&&this.left.reduce((a,b)=>a+b)>=56,1,()=>({who:'team',title:'A team of 20 wants to eat',text:'They ask for $1 off each.',choices:[
   {t:'Yes, $1 off each',sub:'5 more tables. It gets busy.',go:()=>{for(let i=0;i<5;i++)this.arrive({off:1,joy:4.4});return 'In they come, all at once!'}},
   {t:'Yes, at the normal price',sub:'Only some of them will stay.',go:()=>{for(let i=0;i<3;i++)this.arrive();return '3 tables come in. The rest go home to eat.'}},
   {t:'Too busy today',sub:'Nothing changes.',go:()=>'They say they will try another day.'}]}));
  add('phone',most2>=40&&!late,1,()=>{const n=Math.max(1,Math.min(4,Math.floor(this.left[most]/PARTY))),pay=n*PARTY*this.now(most);return {who:'phone',title:`Phone order: ${n*PARTY} ${name(most)} to go`,text:'The cook has to make them along with everything else.',choices:[
   {t:'Take the order',sub:`${cash(pay)} when it is ready. Tables wait longer.`,go:()=>{this.left[most]=Math.max(0,this.left[most]-n*PARTY);this.togo={n,all:n,pay};for(let i=0;i<n;i++)this.tickets.push({c:null,i:most});return 'The cook gets started.'}},
   {t:'Say no, thank you',sub:'The kitchen stays free for your tables.',go:()=>'The people at the tables come first today.'}]}});
  add('farmer',!late,1,()=>{const i=low>=0?low:Any,c=D[i].cost*20;return {who:'farmer',title:'A supplier has extra food',text:`Enough for 40 ${name(i)}, at half price.`,choices:[
   {t:`Buy it for ${cash(c)}`,sub:`You have ${this.left[i]} left now. Most of it keeps until tomorrow.`,go:()=>{this.spend(c);this.left[i]+=40;this.made[i]+=40;return `40 more ${name(i)}, at half price.`}},
   {t:'No, thank you',sub:'You keep the money.',go:()=>'Maybe next time.'}]}});
  add('nuts',!!asks,1,()=>({who:'guest',c:asks,title:`"Are there nuts in the ${D[asks.wish].name.toLowerCase()}?"`,text:'The customer has an allergy, and the food is on its way.',choices:[
   {t:'Check the labels and use clean tools',sub:'The kitchen stops for a few seconds.',go:()=>{for(const k of this.cook)k.end+=5;asks.joy+=1;return 'No nuts, and it was made with clean tools. The customer trusts you.'}},
   {t:"Say you're not sure",sub:'Quick and honest. They pick something they know is safe, and are a bit let down.',go:()=>{asks.joy-=.5;return 'They thank you for being honest.'}},
   {t:'"It should be fine"',sub:'Quick, but it is a guess. A wrong guess can make them very sick.',go:()=>{if(this.level!=='easy'&&this.R()<.5)return this.reaction(asks);asks.joy-=1.5;this.bonus-=.05;return 'The cook stops the plate just in time. There were nuts in it! The customer is shaken.'}}]}));
  add('spill',!!table,1,()=>({who:'kid',c:table,title:'A drink goes all over the floor',text:'A little kid starts to cry.',choices:[
   {t:'Mop it up and bring a new one',sub:'$8.',go:()=>{this.spend(8);for(const c of this.people)c.joy+=.25;return 'The whole room smiles.'}},
   {t:'Mop it up',sub:'Free.',go:()=>'All clean. The kid calms down.'}]}));
  // the people who work here
  const tired=this.crew.filter(c=>!c.away).sort((a,b)=>a.mood-b.mood)[0],star=this.crew.filter(c=>!c.away&&(c.role==='server'||c.role==='cook')).sort((a,b)=>b.mood-a.mood)[0];
  add('break',!!tired&&this.t/OPEN>.3&&this.t/OPEN<.85,1,()=>({who:'crew',crew:tired,title:`${tired.name} needs a break`,text:'It has been busy since the doors opened.',choices:[
   {t:'Take ten minutes now',sub:'Their work stops for a moment. They feel better.',go:()=>{this.mind(tired,8);this.rest(tired,9);return `${tired.name} comes back smiling.`}},
   {t:'After the rush',sub:'Work goes on. They get more tired.',go:()=>{this.mind(tired,-4);return `${tired.name} nods and keeps going.`}}]}));
  add('praise',!!star&&this.t/OPEN>.5,1,()=>({who:'crew',crew:star,title:`A customer loves ${star.name}'s work`,text:'"Best meal this week!"',choices:[
   {t:'Tell the whole team',sub:'Free. It makes them proud.',go:()=>{this.mind(star,5);return `${star.name} is beaming.`}},
   {t:'Add a $20 thank-you',sub:'$20. It means a lot.',go:()=>{this.spend(20);this.mind(star,9);return `${star.name} will remember this.`}}]}));
  for(const [id,w,make] of more(this,cash))add(id,true,w,make);
  if(!L.length)return null;const urgent=['low','line','dear'],w=L.map(([w,id])=>this.recent.includes(id)?urgent.includes(id)?w*.3:0:w),[,id,make]=L[pickOne(w.some(x=>x)?w:L.map(x=>x[0]),this.R())];this.used.add(id);const card=()=>{const p=make();p.id=id;p.choices=p.choices.filter(c=>!c.no);p.again=card;return p};return card()}
 mind(c,n){this.feel[c.id]=(this.feel[c.id]||0)+(n<0?n*this.L.hurt:n)}
 // one person stops for some seconds
 rest(c,s){if(c.role==='server'){const v=this.servers.find(v=>v.id===c.id);if(v)v.rest=this.t+s}else if(c.role==='cook')for(const k of this.cook)k.stop=this.t+s*.6}
 trip(){const pay=()=>this.claim();this.hurt='trip';return {id:'trip',who:'guest',title:'Somebody fell on the front step',text:'Their wrist hurts. Nobody did anything wrong, but it happened at your place.',choices:[
   {t:'Help, and write down what happened',sub:'Your insurance needs to know right away.',go:()=>`You help, call a doctor and write it all down. ${pay()}`},
   {t:'Say it was their own fault',sub:'They may be angry, and tell others.',go:()=>{this.bonus-=.5;return `They are hurt and angry, and ask you to pay. ${pay()}`}}]}}
 deliver({i,n,c}){this.short=null;const d=this.dishes[i],far=this.t<OPEN*.6;return {id:'deliver',who:'farmer',title:`${n} ${d.many} did not come`,text:'The supplier sent less than you ordered. You only pay for what came.',choices:[
   {t:'Buy the rest at the store',sub:`${cash(d.cost*1.6*n)}. That is more than usual.`,go:()=>{this.spend(d.cost*1.6*n);this.left[i]+=n;this.made[i]+=n;return 'Everything is in the kitchen now.'}},
   ...(far?[{t:'Ask them to bring it after lunch',sub:`${cash(c)}, the usual price. You may run out before then.`,go:()=>{this.later={t:this.t+55,i,n,c};return 'They say sorry, and promise to come.'}}]:[]),
   {t:'Do without it',sub:`Free. You have ${this.left[i]} ${d.many}.`,go:()=>'You sell what you have.'}]}}
 sick(c){c.away=true;this.team();const spare=(this.spare||[]).find(x=>x.role===c.role),temp=Math.round(30*SHIFT),R=c.role,gone=()=>{c.away=true;this.team()},step=(x,w)=>{c.away=true;this.crew.push({...x,on:true});this.pay+=w;this.team()};
  return {id:'sick',who:'crew',crew:c,title:`${c.name} is sick today`,text:'They stay home. You still pay them for the day.',choices:[
   ...(spare?[{t:`Ask ${spare.name} to come in`,sub:`${cash(spare.wage*1.5*SHIFT)}, extra pay for a day off.`,go:()=>{step(spare,spare.wage*1.5*SHIFT);this.mind(spare,-3);return `${spare.name} is on the way.`}}]:[]),
   {t:'Call a helper for the day',sub:`${cash(temp)}. They don't know the place, so they are slower.`,go:()=>{step({id:-1,name:'The helper',role:R,skill:1,wage:0,mood:60,look:3|1<<6|5<<12},temp);return 'A helper starts right away.'}},
   {t:'Do without',sub:R==='cook'?'You cook yourself, slowly.':R==='server'?'You carry more plates yourself.':'Free. It will be harder today.',go:()=>{gone();return 'You all work a bit harder today.'}}]}}
 bust(k){this.broken[k]=true;this.team();const G={stove:['The stove stops working','One burner is out, so food cooks slower.',this.L.rush.stove],fridge:['The fridge is getting warm','Food will spoil if nobody fixes it.',this.L.rush.fridge],dish:['The dish machine stops','Dirty plates are piling up.',this.L.rush.dish]}[k];if(this.patched.includes(k))G[2]=Math.round(G[2]*1.25/10)*10;
  return {id:'bust-'+k,who:k,title:G[0],text:G[1]+(this.patched.includes(k)?' The cheap patch did not hold.':' Its light was red this morning.'),choices:[
   {t:'Call for a repair now',sub:`${cash(G[2])}. A repair in a hurry costs more.`,go:()=>{this.spend(G[2]);this.building[k]=90;this.broken[k]=false;this.team();return 'Fixed! It works like new.'}},
   {t:'Work without it today',sub:k==='fridge'?`Free. Food that gets warm is not safe, so ${this.L.spoil===2?'half':'a third'} of it goes in the trash.`:k==='stove'?'Free. The kitchen is slower.':'Free. Tables take longer to clear.',go:()=>{this.broken[k]=true;this.building[k]=0;if(k==='fridge')this.left=this.left.map((n,i)=>{const x=Math.min(n,Math.round(n/this.L.spoil/PARTY)*PARTY);this.spoiled[i]+=x;return n-x});this.team();return 'You get through the day without it. It still needs fixing.'}}]}}
 answer(i){const p=this.problem;if(!p||!p.choices[i])return '';const said=p.choices[i].go();this.problem=null;this.log.push([p.id,i]);this.emit('answered',{id:p.id,i,said});return said}
 /* ---- closing ---- */
 result(){const all=this.past||[],stars=all.length?all.reduce((a,c)=>a+Math.max(1,Math.min(5,c.joy)),0)/all.length+this.bonus:3,keep=.7+(this.crew.some(c=>c.role==='prep'&&!c.away)?.15:0)+(this.perks.includes('freezer')?.15:0),
   // most of what is left keeps for one day, more with a prep cook or a big freezer. Yesterday's food is used first, and what remains of that is thrown out. A warm fridge saves nothing
   old=this.left.map((n,i)=>Math.min(n,Math.max(0,this.stock[i]-(this.made[i]-n-this.spoiled[i])))),stock=this.left.map((n,i)=>this.broken.fridge?0:Math.floor((n-old[i])*keep/PARTY+1e-6)*PARTY),worth=a=>a.reduce((x,n,i)=>x+n*this.dishes[i].cost*this.q*(this.up[i]||1),0),waste=worth(this.left.map((n,i)=>n-stock[i]+this.spoiled[i])),served=all.filter(c=>c.why==='fed').length;
  return {claims:this.claims,hurt:this.hurt||'',took:this.took,food:this.food,stock,saved:worth(stock),extra:this.extra,staff:this.pay,tax:this.tax,bills:this.bills,kept:this.kept,waste,feel:{...this.feel},building:{...this.building},left:[...this.left],sold:[...this.sold],made:[...this.made],missed:[...this.missed],gone:{...this.gone},log:[...this.log],stars:Math.min(5,stars),served,came:all.length,people:PARTY,rep:Math.max(10,Math.min(100,this.rep+(stars*20-this.rep)*(this.level==='hard'?.5:.35))),kind:this.kind,price:[...this.price],said:this.quotes(all)}}
 // up to three things customers said: the most common complaint first, then something good
 quotes(all){const D=this.dishes,q=[],g=this.gone,m=this.missed.indexOf(Math.max(...this.missed)),mess=all.filter(c=>c.mess).length,bad=[['taste',this.taste<=-3?all.filter(c=>c.why==='fed').length*-this.taste/16:0],['out',g.out],['dear',g.dear],['wait',g.wait],['mess',mess/3]].filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  for(const [k,n] of bad.slice(0,2)){const c=all.find(c=>k==='taste'?c.why==='fed':k==='mess'?c.mess:c.why===k);q.push({look:c.look,joy:k==='mess'||k==='taste'?2:c.joy,n:k==='mess'||k==='taste'?0:n*PARTY,say:k==='taste'?'The food used to taste better here.':k==='out'?`I wanted ${D[c.want??m].many}, and you had none left.`:k==='dear'?`${D[c.want??0].name} cost more than I had in mind.`:k==='mess'?'The food was fine, but the place was dirty.':'I waited too long, so I left.'})}
  const f=all.filter(c=>c.why==='fed').sort((a,b)=>b.joy-a.joy)[0];if(f)q.push({look:f.look,joy:f.joy,n:0,say:f.hand?'You brought my food yourself. Nice touch!':f.joy>=4.4?'Fast, friendly and a fair price. See you soon!':`The ${D[f.wish].name.toLowerCase()} was good.`});return q}
}
/* Gus's one tip for the next plan: the biggest gap between the plan and what the day needs, and only then a price */
// can: the money there is for food. An idea never asks for more than that
function tip(o){const t=advise(o),{style,level='easy',stock=[],plan,can,q=1,up=[]}=o;if(can===undefined)return t;const p=t.plan||plan,make=[...p.make],cost=()=>foodCost(style,make,{level,stock,q,up});if(cost()<=can)return t;
 while(cost()>can&&make.some((m,i)=>m>(stock[i]||0))){let b=-1;make.forEach((m,i)=>{if(m>(stock[i]||0)&&(b<0||m-(stock[i]||0)>make[b]-(stock[b]||0)))b=i});make[b]=Math.max(0,make[b]-PACK)}
 const same=make.every((m,i)=>m===plan.make[i])&&p.price.every((x,i)=>x===plan.price[i]);if(same){const c=menu(style,level).findIndex((d,i)=>plan.price[i]<d.fair);if(c>=0)return cheapOne(menu(style,level)[c],c,plan)}return {say:same?`This is as much food as you can pay for today.`:`You have ${cash(Math.floor(can))} for food today. Here is an order you can pay for.`,plan:same?null:{make,price:[...p.price]}}}
const cheapOne=(d,i,plan)=>({say:`${d.many[0].toUpperCase()+d.many.slice(1)} are a bargain. People expect to pay about ${cash(d.fair)}.`,plan:{make:[...plan.make],price:plan.price.map((x,j)=>j===i?d.fair:x)}});
function advise({style,kind,rep,plan,last,perks,level='easy',stock=[]}){const D=menu(style,level),n=crowd(kind,rep,perks,style,level)*PARTY,w=wants(kind,level),seen=last&&last.gone,gaps=D.map((d,i)=>{const need=pack(n*w[i]*1.08);return {i,need,gap:need-plan.make[i]}}).sort((a,b)=>Math.abs(b.gap)*D[b.i].fair-Math.abs(a.gap)*D[a.i].fair),g=gaps[0];
 const set=(k,i,v)=>{const p={make:[...plan.make],price:[...plan.price]};p[k][i]=v;return p};
 const high=D.findIndex((d,i)=>feel(d,plan.price[i])>=2);
 if(seen&&seen.dear>=3&&high>=0)return {say:`${seen.dear*PARTY} people left because of a price. Try ${D[high].many} at ${cash(D[high].fair)}.`,plan:set('price',high,D[high].fair)};
 if(level!=='easy'&&gaps.filter(g=>g.gap).length>1)return {say:`${n} people or so may come. Here is an order that fits the day. Most of what is left keeps until tomorrow.`,plan:{make:D.map((_,i)=>gaps.find(g=>g.i===i).need),price:[...plan.price]}};
 if(g.gap)return {say:`About ${Math.round(n*w[g.i])} people may want ${D[g.i].many}. Try making ${g.need} instead of ${plan.make[g.i]}.`,plan:set('make',g.i,g.need)};
 const cheap=D.findIndex((d,i)=>plan.price[i]<d.fair);if(cheap>=0)return cheapOne(D[cheap],cheap,plan);
 return {say:'This plan fits the day well. Open up, and help the people who wait longest.',plan:null}}
const api={LEVELS,menu,wants,billsOf,OPEN,DT,SEATS,PARTY,PACK,STEP,START,SHIFT,PAIR,FINE,BILLS,REP,LOW,HOURS,STYLES,DAYS,WEEK,Day,tip,crowd,foodCost,feel,first,cash,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DAY=api;
})(typeof window!=='undefined'?window:globalThis);
