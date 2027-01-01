// Grills and Bills: hiring, pay talks, how staff feel, the building, and computer players who run three weeks each. Run: node tests/grills-crew-test.js
const D=require('../grills/day.js'),C=require('../grills/crew.js');let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
const avg=(a,f)=>a.reduce((x,r)=>x+f(r),0)/a.length,roles=Object.keys(C.ROLES),apps=[];for(let s=1;s<=40;s++)for(const r of roles)for(let n=1;n<5;n++)apps.push(...C.applicants(r,s,n));
/* pay talks */
check('three people apply for each job, and the same day brings the same people',C.applicants('cook',5,2).length===3&&JSON.stringify(C.applicants('cook',5,2))===JSON.stringify(C.applicants('cook',5,2)));
check('someone who left the talk does not come back that day',C.applicants('cook',5,2,[C.applicants('cook',5,2)[0].id]).length===2);
check('everyone asks for close to the usual pay for the job and skill',apps.every(a=>a.ask>=C.usual(a.role,a.skill)*1.03&&a.ask<=C.usual(a.role,a.skill)*1.17&&a.low<a.ask),apps.find(a=>a.ask<=a.low));
check('every wage is in quarter dollars and above the lowest legal pay',apps.every(a=>a.ask*4%1===0&&a.low*4%1===0&&a.low>C.FLOOR));
check('saying yes to what they ask always works',apps.every(a=>{const t=new C.Talk(a);t.agree();return t.state==='yes'&&t.wage===a.ask}));
const fairTalk=a=>{const t=new C.Talk(a);t.offer(t.usual);if(t.state==='open')t.agree();return t};
check('a fair offer, then agreeing, never costs more than they asked',apps.every(a=>{const t=fairTalk(a);return t.state==='yes'&&t.wage<=a.ask}));
check('talking pays: a fair first offer saves money on average',avg(apps,a=>a.ask-fairTalk(a).wage)>.4);
check('three very low offers, and they walk away',apps.every(a=>{const t=new C.Talk(a);for(let i=0;i<3;i++)t.offer(a.low*.7);return t.state==='no'}));
check('a talk ends after three offers at most, and nobody works for less than their lowest pay',apps.every((a,i)=>{const t=new C.Talk(a);let n=0;while(t.state==='open'&&n++<9)t.offer(a.low*(.75+(i*7+n*3)%30/100));return n<=3&&(t.state==='no'||t.wage>=a.low)}));
check('a day off that is kept free lowers what they need',apps.every(a=>{const t=new C.Talk(a),w=t.low;t.perk('off');return t.low<w}));
check('a low wage starts them off unhappy',C.startMood(16,'cook',2)<C.startMood(18,'cook',2)-15);
{const big=Array.from({length:5},()=>({wage:20})),a=C.afford(big,20,1200,9000),b=C.afford(C.day1(),18,1600,100),c=C.afford(C.day1(),18,1600,1500);check('a hire the restaurant can not carry is stopped, with the reason',!a.ok&&/\$100/.test(a.why)&&!b.ok&&/bank/.test(b.why)&&c.ok,[a,b,c])}
{const n=new Set(apps.map(a=>a.name)),scarf=apps.filter(a=>(a.look>>6)%8===6).length/apps.length;check('many different names apply, and head scarves are rare',n.size>=20&&scarf<.03,[n.size,scarf])}
/* how staff feel */
const calm={gone:{wait:0},stars:4},cook=o=>({...C.day1()[0],...o});
function nights(c,n,f){let crew=[c];const out=[];for(let i=1;i<=n&&crew.length;i++){f(crew[0],i);const x=C.overnight(crew,{...C.building(),clean:90},calm,i);crew=x.crew;out.push(...x.news)}return {c:crew[0],out}}
{const x=nights(cook(),30,(c,i)=>{c.on=C.dow(i)!==c.off&&c.streak<5;if(c.raise){const t=C.raiseTalk(c);t.agree();C.endRaise(c,t)}});check('fair pay and days off keep someone happy for a month',x.c&&x.c.mood>=65,x)}
{const x=nights(cook({wage:14}),30,c=>{c.on=true});check('low pay and no days off: they leave, but say so the day before',!x.c&&/will leave after tomorrow/.test(x.out.join())&&/left for another job/.test(x.out[x.out.length-1]),x.out)}
{const c=cook({mood:17,quit:true});C.thank(c);check('kind words can change the mind of someone who is about to leave',!c.quit)}
{const c=cook({raise:true}),t=C.raiseTalk(c);t.agree();C.endRaise(c,t);check('a raise is paid and makes them happier',c.wage>18&&c.mood>72&&!c.raise)}
{const crew=[cook(),cook({id:5,off:4}),C.day1()[1],{...C.day1()[1],id:6,off:5}],bad=[];for(let n=1;n<=21;n++){C.fairWeek(crew,n);if(!crew.some(c=>c.on&&c.role==='cook')||crew.some(c=>c.on&&c.off===C.dow(n)))bad.push(n);for(const c of crew)c.streak=c.on?c.streak+1:0}check('with two of each, nobody has to work on their day off',!bad.length,bad)}
/* the building */
{let b=C.building(),n=0;while(C.light(b.stove)&&n++<30)b=C.overnight(C.day1(),b,calm,1).building;check('a machine takes at least five days to turn red',n>=5&&n<15,n)}
{const d=new D.Day({kind:'sunny',plan:D.first('burgers'),building:{stove:10,fridge:90,dish:90,clean:90},seed:3});let hit=0,n=0;while(!d.done&&n++<20000){d.step();d.look();if(d.problem){if(d.problem.id==='bust-stove'){hit++;d.answer(1)}else d.answer(0)}}check('a machine with a red light stops during the day, and stays broken until it is fixed',hit===1&&d.result().building.stove===0&&d.slots.length===1)}
check('fixing early is much cheaper than in a hurry',Object.values(C.GEAR).every(g=>g.bust>=g.fix*3));
{const d=new D.Day({kind:'sunny',plan:D.first('burgers'),crew:[C.day1()[0]],seed:3});let n=0;while(!d.done&&n++<20000){d.step();d.look();if(d.problem)d.answer(0)}check('a day with no server and no help still ends',d.done&&d.t<250,d.t)}
/* Gus */
{const day=o=>C.advice(C.day1().map(c=>({...c,...o})),1,{last:null,sales:1600,money:1500}),T=[day({on:false}),day({raise:true}),day({})];check('Gus speaks about the biggest thing first',T[0].act==='rest'&&T[1].act==='talk'&&T[2].act==='hire'&&T[2].role==='cook',T)}
{const b=(stove,clean)=>C.checkup({stove,fridge:80,dish:80,clean},'');check('and about the building',b(10,80).k==='stove'&&b(90,30).k==='clean'&&!b(90,90).act)}
/* three weeks with different ways of running the place */
function weeks(b,seed){let rep=D.REP,cash=D.START,plan=D.first('burgers'),last=null,crew=C.day1(),B=C.building(),quits=0;const o=[];
 for(let n=1;n<=21;n++){const kind=D.WEEK[(n-1)%7];for(let j=0;j<4;j++){const t=D.tip({style:'burgers',kind,rep,plan,last:j?null:last});if(!t.plan)break;plan=t.plan}
  const sales=o.length?avg(o.slice(-5),r=>r.took):1600;let spent=0;if(n>2&&b.build){const x=C.checkup(B,'');if(x.act){B[x.k]=100;spent=x.k==='clean'?C.CLEAN:C.GEAR[x.k].fix;cash-=spent}}
  if(n>1){for(const c of crew)if(c.raise){const t=C.raiseTalk(c);if(b.low)for(let i=0;i<3;i++)t.offer(t.low*.7);else{t.offer(t.usual);if(t.state==='open')t.agree()}C.endRaise(c,t)}
   for(const role of new Set(b.hire))while(crew.filter(c=>c.role===role).length<b.hire.filter(x=>x===role).length&&crew.length<C.LIMIT){const a=C.applicants(role,seed,n,[],crew)[1];let t;if(b.low){t=new C.Talk(a);t.offer(a.low*.98);while(t.state==='open')t.offer(a.low)}else t=fairTalk(a);if(t.state!=='yes'||!C.afford(crew,t.wage,sales,cash).ok)break;crew.push(C.join(t,n))}}
  if(b.grind)crew.forEach(c=>{c.on=true});else C.fairWeek(crew,n);
  if(!crew.some(c=>c.role==='cook')){cash-=D.BILLS;last=null;o.push({took:0,kept:-D.BILLS,stars:1});continue}
  const d=new D.Day({kind,plan,rep,stock:last?last.stock:[],seed:seed*100+n,crew:crew.filter(c=>c.on),building:n>2?B:D.FINE});d.spare=crew.filter(c=>!c.on);let g=0;
  while(!d.done&&g++<20000){d.step();d.look();if(d.problem)d.answer(Math.min(b.ans||0,d.problem.choices.length-1));if(g%100===0){const r=d.ready[0]?.c||d.people.find(c=>!c.hi&&(c.at==='line'||c.at==='wait'));if(r)d.tap(r.id)}}
  const r=d.result();rep=r.rep;cash+=r.kept;last=r;r.kept-=spent;o.push(r);const x=C.overnight(crew,B,r,n);quits+=crew.length-x.crew.length;crew=x.crew;if(n>2)B=x.building}
 return {o,cash,quits}}
const small=['cook','cook','server','server'],full=[...small,'prep','dish'],R={};
const ways={'team of 4':{hire:small,build:1},'team of 6':{hire:full,build:1},'nobody hired':{hire:['cook','server'],build:1},'low pay':{hire:full,low:1,build:1},'no days off':{hire:small,grind:1,build:1},'no repairs':{hire:small,ans:1},'too many, one cook':{hire:['cook','server','server','server','host','lead'],build:1}};
for(const [n,b] of Object.entries(ways)){const w=Array.from({length:14},(_,i)=>weeks(b,i+1)),a=w.flatMap(x=>x.o);R[n]={cash:avg(w,x=>x.cash),share:avg(a,r=>r.kept)/avg(a,r=>r.took)*100,stars:avg(a,r=>r.stars),quits:avg(w,x=>x.quits),late:avg(w.flatMap(x=>x.o.slice(14)),r=>r.kept)};console.log(`     ${n.padEnd(19)} ends with $${R[n].cash.toFixed(0)}, keeps $${R[n].share.toFixed(0)} of every $100, ${R[n].stars.toFixed(1)} stars, ${R[n].quits.toFixed(1)} people quit, week 3: $${R[n].late.toFixed(0)} a day`)}
const best=R['team of 4'],six=R['team of 6'];
check('a well-run team keeps $14 to $26 of every $100, and nobody quits',[best,six].every(x=>x.share>=14&&x.share<=26&&x.quits<.3),[best,six]);
check('hiring pays off: by week 3 both teams earn much more than nobody hired',Math.min(best.late,six.late)>R['nobody hired'].late*1.25,[best.late,six.late,R['nobody hired'].late]);
check('a full team gives the best service',six.stars>best.stars+.1);
check('low pay ends with less money than fair pay',R['low pay'].cash<six.cash-400);check('so does giving no days off',R['no days off'].cash<best.cash-400);
check('by week 3, skipping every repair loses money every day',R['no repairs'].late<-50&&R['no repairs'].cash<best.cash/2);check('so many people and only one cook earns less than half',R['too many, one cook'].cash<best.cash/2);
check('people quit over low pay and no days off',R['low pay'].quits>.5&&R['no days off'].quits>2,[R['low pay'].quits,R['no days off'].quits]);
{const bad=[],n=new Set();for(let s=1;s<=60;s++)for(let d=1;d<=5;d++)for(const role of Object.keys(C.ROLES))for(const a of C.applicants(role,s,d)){n.add(a.name);const hair=(a.look>>6)%8,w=C.drawn(a.name)==='w';if(w!==[1,2,3,6,7].includes(hair))bad.push([a.name,hair])}check('everyone who applies looks the way their name suggests',!bad.length&&n.size===C.NAMES.length&&C.drawn('Rosa')==='w'&&C.drawn('Ben')==='m',bad.slice(0,5))}
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
