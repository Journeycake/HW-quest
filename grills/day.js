// Grills and Bills: the rules of one restaurant day. No page access, so it is tested in Node. The same seed and the same choices always give the same day.
(function(root){
const OPEN=170,DT=1/30,SEATS=8,SLOTS=2,PACK=5,STEP=.5; // seconds the doors are open, seats, dishes cooked at once, food comes in packs, prices move in half dollars
const START=300,STAFF=80,BILLS=50,REP=60,LOW=120; // cash on day 1, what the day costs before any food, how well liked the diner is (0 to 100), and when Gus steps in
const HOURS=[11,20]; // what the clock on the wall shows
// Three food styles. Same slots, so none is harder: a main dish, a middle one and a small one. cost: food for one. fair: the price most people expect
const dish=(id,name,many,cost,fair,cook)=>({id,name,many,cost,fair,cook});
const STYLES={
 burgers:{name:'Burgers and shakes',dishes:[dish('burger','Burger','burgers',3,9,4.6),dish('fries','Loaded fries','loaded fries',2.5,7.5,3.8),dish('shake','Milkshake','milkshakes',1.5,5.5,2.8)]},
 breakfast:{name:'All-day breakfast',dishes:[dish('pancakes','Pancakes','pancakes',3,9,4.6),dish('eggs','Eggs and toast','eggs and toast',2.5,7.5,3.8),dish('fruit','Fruit cup','fruit cups',1.5,5.5,2.8)]},
 soups:{name:'Soup and sandwiches',dishes:[dish('sandwich','Grilled cheese','grilled cheeses',3,9,4.6),dish('soup','Tomato soup','tomato soups',2.5,7.5,3.8),dish('pie','Apple pie','apple pies',1.5,5.5,2.8)]}};
// what kind of day it is. n: about how many people come. want: how the orders split over the three dishes
const DAYS={
 sunny:{name:'Sunny day',say:'A normal, busy day.',n:42,want:[.45,.3,.25]},
 rainy:{name:'Rainy day',say:'Fewer people walk by. They want something warm.',n:32,want:[.4,.42,.18]},
 game:{name:'Ball game in the park',say:'Big crowd, and they are hungry.',n:50,want:[.56,.26,.18]},
 hot:{name:'Very hot day',say:'People want the small, light things.',n:40,want:[.32,.24,.44]},
 school:{name:'School is out early',say:'Lots of kids after lunch.',n:46,want:[.38,.28,.34]},
 quiet:{name:'Quiet Monday',say:'Most people eat at home.',n:30,want:[.45,.3,.25]}};
const WEEK=['sunny','rainy','game','quiet','hot','school'];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cash=n=>{const a=Math.abs(n);return (n<0?'-':'')+'$'+(a%1?a.toFixed(2):a)},pack=n=>Math.max(0,Math.round(n/PACK)*PACK);
const crowd=(kind,rep)=>Math.round(DAYS[kind].n*(.7+.5*rep/100));
const foodCost=(style,make)=>STYLES[style].dishes.reduce((a,d,i)=>a+d.cost*make[i],0);
// how a price looks to customers: 0 a bargain, 1 fair, 2 a bit high, 3 too high
const feel=(d,p)=>p<d.fair*.9?0:p<=d.fair*1.09?1:p<=d.fair*1.25?2:3;
const first=style=>({make:[15,15,15],price:STYLES[style].dishes.map(d=>d.fair)});
const pickOne=(ws,r)=>{let t=ws.reduce((a,b)=>a+b,0)*r;for(let i=0;i<ws.length;i++)if((t-=ws[i])<0)return i;return ws.length-1};

class Day{
 constructor({style='burgers',kind='sunny',plan,rep=REP,seed=1}){
  Object.assign(this,{style,kind,rep,seed,plan:{make:[...plan.make],price:[...plan.price]},t:0,left:[...plan.make],price:[...plan.price],special:-1,people:[],line:[],seats:Array(SEATS).fill(null),cook:[],tickets:[],ready:[],server:null,mine:0,problem:null,events:[],log:[],took:0,extra:0,bonus:0,togo:null,rush:1,done:false});
  this.dishes=STYLES[style].dishes;this.food=foodCost(style,plan.make);this.made=[...plan.make];this.sold=[0,0,0];this.missed=[0,0,0];this.gone={out:0,dear:0,wait:0};this.R=rng(seed*7919+13);
  const n=crowd(kind,rep),r=rng(seed*104729+7);this.due=[];
  // two rushes, lunch and dinner
  const curve=x=>.55+Math.exp(-((x-.28)**2)/.012)*1.15+Math.exp(-((x-.72)**2)/.014)*1.25,N=200,cum=[0];for(let i=0;i<N;i++)cum.push(cum[i]+curve((i+.5)/N));
  for(let k=0;k<n;k++){const g=(k+.15+.7*r())/n*cum[N];let i=0;while(cum[i+1]<g)i++;this.due.push(1+(i+(g-cum[i])/(cum[i+1]-cum[i]))/N*(OPEN-8))}
  this.marks=[.16,.38,.6,.82].map(x=>x*OPEN);this.used=new Set();this.id=0}
 get clock(){return Math.min(1,this.t/OPEN)}
 get cost(){return this.food+this.extra+STAFF+BILLS}
 get kept(){return this.took-this.cost}
 now(i){return Math.max(.5,this.price[i]-(this.special===i?1:0))} // the price today, with $1 off the special
 emit(on,o){this.events.push({on,...o})}
 arrive(o={}){const r=rng(this.seed*31337+this.id*101+5),c={id:this.id++,at:'line',t0:this.t,since:this.t,seat:-1,wish:-1,joy:4,look:Math.floor(r()*1e6),purse:.99+r()*.48,wait:17+r()*8,r:[r(),r(),r(),r()],...o};this.people.push(c);this.line.push(c);this.emit('in',{c});return c}
 // 1 happy to wait, 0 about to walk out
 patience(c){return c.at==='line'||c.at==='wait'?Math.max(0,1-(this.t-c.since)/c.wait):1}
 leave(c,why){c.at='out';c.why=why;c.since=this.t;if(c.seat>=0){this.seats[c.seat]=null}const i=this.line.indexOf(c);if(i>=0)this.line.splice(i,1);
  if(why!=='fed'){this.gone[why]++;c.joy=why==='wait'?1:why==='out'?2:2.5;this.emit('lost',{c,why})}}
 order(c){const w=DAYS[this.kind].want.map((x,i)=>x*(this.special===i?1.9:1)),ok=i=>this.now(i)-(c.off||0)<=this.dishes[i].fair*c.purse;let i=c.must>=0?c.must:pickOne(w,c.r[0]);
  const want=i;let why='';if(!ok(i))why='dear';else if(this.left[i]<1){why='out';this.missed[i]++}
  if(why){c.joy-=.8;c.sad=why;c.want=want;const o=w.map((x,j)=>j!==want&&ok(j)&&this.left[j]>0?x:0);if(!o.some(x=>x)||c.r[1]>.55)return this.leave(c,why);i=pickOne(o,c.r[2])}
  c.wish=i;this.left[i]--;c.pay=Math.max(.5,this.now(i)-(c.off||0));if(!this.left[i])this.emit('soldout',{i});
  c.at='wait';c.since=this.t;c.wait=19+c.r[3]*8;this.tickets.push({c,i});this.emit('order',{c,i})}
 serve(c,byHand){c.at='eat';c.since=this.t;const slow=1-Math.max(0,1-(this.t-c.since0)/45);c.slow=slow;c.joy+=byHand?.5:0;const v=c.pay/this.dishes[c.wish].fair;c.joy+=(slow<.35?.5:slow>.8?-.6:0)+(v<.93?.4:v>1.15?-.6:0);c.eat=8+c.r[1]*4;this.emit('served',{c,byHand})}
 // the kid carries a plate that is ready, or says hello to someone waiting
 tap(id){const c=this.people.find(p=>p.id===id);if(!c||this.problem)return '';
  const k=this.ready.findIndex(p=>p.c===c);if(k>=0){if(this.t<this.mine)return 'busy';this.ready.splice(k,1);this.mine=this.t+.7;c.hand=1;this.serve(c,true);return 'carried'}
  if((c.at==='line'||c.at==='wait')&&!c.hi){c.hi=true;c.wait+=9;c.joy+=.2;this.emit('hi',{c});return 'hi'}return ''}
 setSpecial(i){this.special=this.special===i?-1:i;this.emit('special',{i:this.special});return this.special}
 spend(n){this.extra+=n;this.emit('spend',{n})}
 earn(n){this.took+=n;this.emit('earn',{n})}
 step(){if(this.done||this.problem)return;this.t+=DT;const t=this.t;
  while(this.due.length&&this.due[0]<=t){this.due.shift();this.arrive()}
  if(this.marks.length&&t>=this.marks[0]&&t<OPEN){this.marks.shift();const p=this.trouble();if(p){this.problem=p;this.emit('problem',{p});return}}
  for(const c of [...this.people]){const age=t-c.since;
   if(c.at==='line'){if(age>c.wait)this.leave(c,'wait')}
   else if(c.at==='sit'){if(age>2.6)this.order(c)}
   else if(c.at==='wait'){if(age>c.wait&&!this.ready.some(p=>p.c===c)&&!(this.server&&this.server.c===c)){const k=this.tickets.findIndex(x=>x.c===c);if(k>=0){this.tickets.splice(k,1);this.left[c.wish]++}else this.cook=this.cook.filter(x=>x.c!==c);this.leave(c,'wait')}}
   else if(c.at==='eat'){if(age>c.eat){this.sold[c.wish]++;this.earn(c.pay);this.emit('pay',{c,n:c.pay});this.leave(c,'fed')}}
   else if(age>4)this.people.splice(this.people.indexOf(c),1),(this.past=this.past||[]).push(c)}
  for(let s=0;s<SEATS&&this.line.length;s++)if(!this.seats[s]){const c=this.line.find(c=>t-c.since>1);if(!c)break;this.line.splice(this.line.indexOf(c),1);this.seats[s]=c;c.seat=s;c.at='sit';c.since0=c.since;c.since=t;this.emit('sit',{c})}
  while(this.cook.length<SLOTS&&this.tickets.length){const k=this.tickets.shift();this.cook.push({...k,t0:t,end:t+this.dishes[k.i].cook})}
  for(const k of [...this.cook])if(t>=k.end){this.cook.splice(this.cook.indexOf(k),1);if(k.c){this.ready.push({c:k.c,i:k.i,t});this.emit('ready',{c:k.c})}else if(!--this.togo.n){this.earn(this.togo.pay);this.sold[k.i]+=this.togo.all;this.emit('togo',{n:this.togo.pay});this.togo=null}}
  const v=this.server;if(v){if(v.c&&t>=v.end){this.serve(v.c,false);this.server={c:null,end:t+1.3}}else if(!v.c&&t>=v.end)this.server=null}
  else if(this.ready.length&&t-this.ready[0].t>.5){const p=this.ready.shift();this.server={c:p.c,i:p.i,t0:t,end:t+2.2}}
  if(t>=OPEN){while(this.line.length&&t<OPEN+.1)this.leave(this.line[0],'wait');if(!this.people.length&&!this.togo){this.done=true;this.emit('done',{})}}}
 /* ---- problems. Each has two or three answers and none is a trick: every answer says what it costs ---- */
 trouble(){const D=this.dishes,name=i=>D[i].many,low=[0,1,2].filter(i=>this.left[i]<=4).sort((a,b)=>this.left[a]-this.left[b])[0],most=this.left.indexOf(Math.max(...this.left)),most2=this.left[most],dear=[0,1,2].find(i=>feel(D[i],this.now(i))>=2),table=this.people.find(c=>c.at==='eat')||this.people.find(c=>c.at==='wait'),late=this.t/OPEN>.7,L=[];
  const add=(id,ok,score,make)=>{if(ok&&!this.used.has(id))L.push([score+this.R(),id,make])};
  add('low',low>=0&&!late,5,()=>{const c=Math.round(D[low].cost*1.6*10);return {who:'cook',title:this.left[low]?`Only ${this.left[low]} ${name(low)} left`:`Out of ${name(low)}`,text:'And more people are on the way.',choices:[
   {t:'Send someone to the store',sub:`10 more for ${cash(c)}. That is more than usual.`,go:()=>{this.spend(c);this.left[low]+=10;this.made[low]+=10;return `10 more ${name(low)} are in the kitchen.`}},
   {t:`Make ${name(most)} the special`,sub:'$1 off. More people pick them.',no:most===low||most2<5,go:()=>{this.special=most;return `The special board now says ${name(most)}.`}},
   {t:'Let them run out',sub:'Costs nothing. Some people may leave.',go:()=>'You saved the money. Watch the other two dishes.'}]}});
  add('line',this.line.length>=3,6,()=>({who:'server',title:`${this.line.length} people are waiting for a table`,text:'They look hungry.',choices:[
   {t:'Hand out lemonade',sub:'$5. Everyone waits longer and smiles.',go:()=>{this.spend(5);for(const c of this.people)if(c.at==='line'||c.at==='wait'){c.wait+=12;c.joy+=.3}return 'The line is smiling again.'}},
   {t:'Tell them how long it will be',sub:'Free. It helps a little.',go:()=>{for(const c of this.line)c.wait+=5;return 'They know what to expect now, so waiting feels easier.'}},
   {t:'Say nothing',sub:'Free. Some may walk out.',go:()=>'You kept working. Keep an eye on the line.'}]}));
  add('dear',dear>=0,4,()=>({who:'guest',title:`"${cash(this.now(dear))} for ${name(dear)}?"`,text:'A customer thinks that is a lot.',choices:[
   {t:'Take $1 off for the rest of the day',sub:'You earn less on each one. Fewer people leave.',go:()=>{this.price[dear]-=1;return `${D[dear].name} now costs ${cash(this.now(dear))}.`}},
   {t:'Keep the price and explain it',sub:'Same money. Some people will still say no.',go:()=>{this.bonus+=.05;return '"Fresh food, cooked for you." They nod.'}}]}));
  add('cold',!!table,2,()=>({who:'guest',c:table,title:'"My food is cold"',text:'It sat on the counter too long.',choices:[
   {t:'Make a fresh one',sub:`Uses ${cash(D[table.wish].cost)} of food.`,go:()=>{this.spend(D[table.wish].cost);table.joy+=1;return 'Hot this time. They thank you.'}},
   {t:'Take half off',sub:`You get ${cash(table.pay/2)} less.`,go:()=>{table.pay-=table.pay/2;table.joy+=.3;return 'That seems fair to them.'}},
   {t:'Just say sorry',sub:'Free, and they stay a bit unhappy.',go:()=>{table.joy-=1.2;return 'They eat it, but they will not rave about it.'}}]}));
  add('team',this.t/OPEN<.75&&this.left[0]+this.left[1]+this.left[2]>=14,2,()=>({who:'team',title:'A team of 5 wants to eat',text:'They ask for $1 off each.',choices:[
   {t:'Yes, $1 off each',sub:'5 more customers. It gets busy.',go:()=>{for(let i=0;i<5;i++)this.arrive({off:1,joy:4.4});return 'In they come, all at once!'}},
   {t:'Yes, at the normal price',sub:'Only some of them will stay.',go:()=>{for(let i=0;i<3;i++)this.arrive();return '3 come in. 2 go home to eat.'}},
   {t:'Too busy today',sub:'Nothing changes.',go:()=>'They say they will try another day.'}]}));
  add('phone',most2>=6&&!late,1.6,()=>{const n=4,pay=n*this.now(most);return {who:'phone',title:`Phone order: ${n} ${name(most)} to go`,text:'The cook has to make them along with everything else.',choices:[
   {t:'Take the order',sub:`${cash(pay)} when it is ready. Tables wait longer.`,go:()=>{this.left[most]-=n;this.togo={n,all:n,pay};for(let i=0;i<n;i++)this.tickets.push({c:null,i:most});return 'The cook gets started.'}},
   {t:'Say no, thank you',sub:'The kitchen stays free for your tables.',go:()=>'The people at the tables come first today.'}]}});
  add('farmer',!late,1.5,()=>{const i=low>=0?low:Math.floor(this.R()*3),c=D[i].cost*5;return {who:'farmer',title:'A supplier has extra food',text:`Enough for 10 ${name(i)}, at half price.`,choices:[
   {t:`Buy it for ${cash(c)}`,sub:`You have ${this.left[i]} left now. What you don't sell is thrown out.`,go:()=>{this.spend(c);this.left[i]+=10;this.made[i]+=10;return `10 more ${name(i)}, at half price.`}},
   {t:'No, thank you',sub:'You keep the money.',go:()=>'Maybe next time.'}]}});
  add('nuts',!!table,1.4,()=>({who:'guest',c:table,title:'"Are there nuts in this?"',text:'The customer has an allergy.',choices:[
   {t:'Check the labels',sub:'The cook stops for a few seconds.',go:()=>{for(const k of this.cook)k.end+=5;table.joy+=1;return 'No nuts. The customer trusts you.'}},
   {t:"Say you're not sure",sub:'Quick and honest. They may leave.',go:()=>{table.joy-=.4;return 'They thank you for being honest, and only have water.'}}]}));
  add('spill',!!table,1,()=>({who:'kid',c:table,title:'A drink goes all over the floor',text:'A little kid starts to cry.',choices:[
   {t:'Mop it up and bring a new one',sub:'$2.',go:()=>{this.spend(2);for(const c of this.people)c.joy+=.25;return 'The whole room smiles.'}},
   {t:'Mop it up',sub:'Free.',go:()=>'All clean. The kid calms down.'}]}));
  if(!L.length)return null;L.sort((a,b)=>b[0]-a[0]);this.used.add(L[0][1]);const p=L[0][2]();p.id=L[0][1];p.choices=p.choices.filter(c=>!c.no);return p}
 answer(i){const p=this.problem;if(!p||!p.choices[i])return '';const said=p.choices[i].go();this.problem=null;this.log.push([p.id,i]);this.emit('answered',{id:p.id,i,said});return said}
 /* ---- closing ---- */
 result(){const all=this.past||[],stars=all.length?all.reduce((a,c)=>a+Math.max(1,Math.min(5,c.joy)),0)/all.length+this.bonus:3,waste=this.left.reduce((a,n,i)=>a+n*this.dishes[i].cost,0),served=all.filter(c=>c.why==='fed').length;
  return {took:this.took,food:this.food+this.extra,staff:STAFF,bills:BILLS,kept:this.kept,waste,left:[...this.left],sold:[...this.sold],made:[...this.made],missed:[...this.missed],gone:{...this.gone},stars:Math.min(5,stars),served,came:all.length,rep:Math.max(10,Math.min(100,this.rep+(stars*20-this.rep)*.35)),kind:this.kind,price:[...this.price],said:this.quotes(all)}}
 // up to three things customers said: the most common complaint first, then something good
 quotes(all){const D=this.dishes,q=[],g=this.gone,m=this.missed.indexOf(Math.max(...this.missed)),bad=[['out',g.out],['dear',g.dear],['wait',g.wait]].filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  for(const [k,n] of bad.slice(0,2)){const c=all.find(c=>c.why===k);q.push({look:c.look,joy:c.joy,n,say:k==='out'?`I wanted ${D[c.want??m].many}, and you had none left.`:k==='dear'?`${D[c.want??0].name} cost more than I had in mind.`:'I waited too long, so I left.'})}
  const f=all.filter(c=>c.why==='fed').sort((a,b)=>b.joy-a.joy)[0];if(f)q.push({look:f.look,joy:f.joy,n:0,say:f.hand?'You brought my food yourself. Nice touch!':f.joy>=4.4?'Fast, friendly and a fair price. See you soon!':`The ${D[f.wish].name.toLowerCase()} was good.`});return q}
}
/* Gus's one tip for the next plan: the biggest gap between the plan and what the day needs, and only then a price */
function tip({style,kind,rep,plan,last}){const D=STYLES[style].dishes,n=crowd(kind,rep),w=DAYS[kind].want,seen=last&&last.gone,gaps=D.map((d,i)=>{const need=pack(n*w[i]*1.04);return {i,need,gap:need-plan.make[i]}}).sort((a,b)=>Math.abs(b.gap)*D[b.i].fair-Math.abs(a.gap)*D[a.i].fair),g=gaps[0];
 const set=(k,i,v)=>{const p={make:[...plan.make],price:[...plan.price]};p[k][i]=v;return p};
 const high=D.findIndex((d,i)=>feel(d,plan.price[i])>=2);
 if(seen&&seen.dear>=3&&high>=0)return {say:`${seen.dear} people left because of a price. Try ${D[high].many} at ${cash(D[high].fair)}.`,plan:set('price',high,D[high].fair)};
 if(g.gap)return {say:`About ${Math.round(n*w[g.i])} people may want ${D[g.i].many}. Try making ${g.need} instead of ${plan.make[g.i]}.`,plan:set('make',g.i,g.need)};
 const cheap=D.findIndex((d,i)=>plan.price[i]<d.fair);if(cheap>=0)return {say:`${D[cheap].many[0].toUpperCase()+D[cheap].many.slice(1)} are a bargain. People expect to pay about ${cash(D[cheap].fair)}.`,plan:set('price',cheap,D[cheap].fair)};
 return {say:'This plan fits the day well. Open up, and help the people who wait longest.',plan:null}}
const api={OPEN,DT,SEATS,SLOTS,PACK,STEP,START,STAFF,BILLS,REP,LOW,HOURS,STYLES,DAYS,WEEK,Day,tip,crowd,foodCost,feel,first,cash,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DAY=api;
})(typeof window!=='undefined'?window:globalThis);
