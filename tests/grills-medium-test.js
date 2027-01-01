// Grills and Bills on Medium: shortcuts, repairs, late bills, the loan, closing, three-day plans, stars and saves. Made-up players run eight weeks each way. Run: node tests/grills-medium-test.js
const D=require('../grills/day.js'),C=require('../grills/crew.js'),V=require('../grills/level.js'),W7=require('../grills/week.js'),{WAYS,run,sum}=require('./grills-medium-bot.js');
let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
/* bills */
const late=()=>{const M=V.fresh();V.billDay(M);M.due={pay:5000,rent:1400,food:4000};return M};
{const M=late();let m=-1000;m+=V.wait(M,'food');check('a bill can wait, and its money comes back for now',m===3000&&M.late.food.owed===4000&&M.due.food===0);V.unwait(M,'food',4000);check('and that can be undone',!M.late.food&&M.due.food===4000)}
{const M=late();V.wait(M,'pay');check('one missed payday does not close it',!V.shut(M,0));const crew=V.TEAM(),m0=crew[0].mood,s=V.settle(M,crew);check('but the team is upset',crew[0].mood<m0-20&&s.news.length===1&&!s.good);V.billDay(M);check('still unpaid at the next payday, it closes',/paydays in a row/.test(V.shut(M,0)),V.shut(M,0));V.payOff(M,'pay');check('unless it is paid first',!V.shut(M,0))}
{const M=late();V.wait(M,'rent');const w=[];for(let i=1;i<=6;i++){V.settle(M,[]);V.billDay(M);w.push(!!V.shut(M,10))}check('rent closes it after 6 weeks, not before',w.join()==='false,false,false,false,false,true',w)}
{const M=late();V.wait(M,'food');check('suppliers do not ask for cash at once',!V.upFront(M));V.settle(M,[]);V.billDay(M);check('after a week they want it up front',V.upFront(M)&&!V.shut(M,0));V.addDay(M,{staff:1,tax:0,food:900},true);check('food paid in cash is not set aside again',M.due.food===0)}
{const M=late(),m=V.borrow(M);let paid=0;for(let i=0;i<12;i++)paid+=V.billDay(M);check('the loan is $3,000, paid back as $3,300 over ten weeks',m===3000&&paid===3300,[m,paid])}
{const M=late();M.hadLoan=true;for(const k of V.KINDS)V.wait(M,k);check('nothing left to put off and no money closes it',/no money left/.test(V.shut(M,-50)))}
/* building */
{const b=C.building(),M=V.fresh();b.stove=20;V.mend('patch','stove',b,M);const p=V.days('stove',b.stove,M,[]);check('a patch works for some days',p>0&&M.patched.includes('stove'),p);V.mend('fix','stove',b,M);check('a proper repair lasts more than twice as long',V.days('stove',b.stove,M,[])>2*p,[p,V.days('stove',b.stove,M,[])]);b.stove=60;V.mend('check','stove',b,M);check('a checkup says exactly how long',/^Good for \d+ days$/.test(V.guess('stove',b.stove,M,[],3,4)),V.guess('stove',b.stove,M,[],3,4));
 const w=i=>{M.rules.care=i;return V.wear('fridge',M)};check('skipping care wears machines out faster',w(0)>1.8*w(1)&&w(1)>w(2))}
/* three days */
{const crew=V.fill(V.TEAM(),1);check('the next two days are planned, with a cook and a server on each',crew.every(c=>c.next.length===2)&&[0,1,2].every(i=>['cook','server'].every(r=>crew.some(c=>V.at(c,i)&&c.role===r))));const plan=crew.map(c=>c.next[0]);V.turn(crew,2);check('tomorrow comes as planned',crew.every((c,i)=>c.on===plan[i]))}
/* stars */
{const c={...C.day1()[0],skill:1,xp:0};check('12 days of work for the second star, 28 more for the third',C.toStar(c)===12&&C.toStar({...c,skill:2})===28,[C.toStar(c)]);const t=s=>new D.Day({style:'burgers',kind:'sunny',plan:D.first('burgers'),rep:D.REP,seed:1,crew:[...C.day1(),{...C.day1()[0],id:20,role:'dish',skill:s},{...C.day1()[0],id:21,role:'host',skill:s}],building:C.building()}),x=[1,2,3].map(t);check('a dishwasher with more stars clears tables sooner',x[0].wipe>x[1].wipe&&x[1].wipe>x[2].wipe,x.map(d=>d.wipe));check('a host with more stars keeps people patient longer',x[0].calm<x[1].calm&&x[1].calm<x[2].calm,x.map(d=>d.calm))}
/* saves */
{const G={level:'medium',M:V.fresh(),style:'burgers',n:9,cash:3000.5,rep:60,plan:D.first('burgers','medium'),crew:V.fill(V.TEAM(),9),build:C.building(),perks:[],seed:5,week:W7.start({id:'save',target:900}),took:[3000],recent:[],ideas:{},last:null,page:'plan',thanks:[],spent:0,job:'',gone:[]};G.M.late.rent={owed:900,weeks:2};const u=W7.unpack(JSON.parse(JSON.stringify(W7.pack(G))));check('a Medium restaurant survives saving, late rent and all',!!u&&u.level==='medium'&&u.M.late.rent.weeks===2&&u.plan.make.length===6&&u.crew.length===6,W7.pack(G));const bad=JSON.parse(JSON.stringify(W7.pack(G)));bad.M.rules.food=7;check('a save with a made-up rule is refused',W7.unpack(bad)===null)}
/* eight weeks each way */
const K=4,R={};for(const w in WAYS)R[w]=sum(Array.from({length:K},(_,i)=>run(WAYS[w],11+i,8)));
for(const w in R){const r=R[w];console.log(`     ${w.padEnd(19)} keeps $${r.kept} a day, $${r.share} of every $100, ${r.stars} stars, ${r.quits} quit, closes in ${Math.round(r.closed*100)}%, by week ${r.wk}`)}
const wk=w=>R[w].wk.split(' ').map(Number);
check('careful play keeps $7 to $13 of every $100 and never closes',R.careful.share>=7&&R.careful.share<=13&&!R.careful.closed,R.careful);
for(const w in WAYS)if(w!=='careful')check(`${w}: ends behind careful play`,R[w].kept<R.careful.kept,[R[w].kept,R.careful.kept]);
check('cheap food is ahead in week 1 and behind by week 6',wk('cheap food')[0]>wk('careful')[0]&&wk('cheap food')[4]<wk('careful')[4],[wk('cheap food'),wk('careful')]);
check('a pay cut is ahead in week 2 and behind by week 6',wk('pay cut')[1]>wk('careful')[1]&&wk('pay cut')[4]<wk('careful')[4],[wk('pay cut'),wk('careful')]);
check('every shortcut at once closes the restaurant in most games',R['all shortcuts'].closed>=.5,R['all shortcuts']);check('so does letting it run by itself',R['hands off'].closed>=.5);
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
