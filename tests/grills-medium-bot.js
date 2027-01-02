// A made-up player who runs the diner on Medium for some weeks. Used by grills-medium-test.js. Alone: node tests/grills-medium-bot.js <way> <first seed> <how many> <weeks>
const D=require('../grills/day.js'),C=require('../grills/crew.js'),V=require('../grills/level.js');
const avg=(a,f)=>a.length?a.reduce((x,r)=>x+f(r),0)/a.length:0,good=['cook','cook','cook','server','server','server','server','dish','prep'];
// rules: what is picked once it is open. fit: gives people the day off when it is quiet. mend: the building. ans: which answer to every event. hire: who should be on the team
const WAYS={careful:{hire:good,fit:1,mend:1,hands:1},best:{hire:good,fit:1,mend:1,hands:1,rules:{food:2,pay:2,care:1}},'cheap food':{hire:good,fit:1,mend:1,hands:1,rules:{food:0}},'pay cut':{hire:good,fit:1,mend:1,hands:1,rules:{pay:0}},'no care':{hire:good,fit:1,hands:1,rules:{care:0},ans:1},patches:{hire:good,fit:1,mend:'patch',hands:1},'all shortcuts':{hire:good,fit:1,hands:1,rules:{food:0,pay:0,care:0},ans:1},'everyone every day':{hire:[...good,'host','lead','server'],mend:1,hands:1},'hands off':{hire:[],ans:9}};
function run(b,seed,weeks,style='burgers'){const L='medium';let rep=D.REP,money=D.LEVELS.medium.start,plan=D.first(style,L),last=null,crew=V.fill(V.TEAM(),1),B=C.building(),M=V.fresh(),recent=[],quits=0,dead='';const o=[],W=[];
 for(let n=1;n<=weeks*7&&!dead;n++){const kind=D.WEEK[(n-1)%7],q=()=>V.RULES.food.q[M.rules.food],payQ=V.RULES.pay.q;for(const k in b.rules||{})if(V.isOpen(k,n))M.rules[k]=b.rules[k];
  for(let j=0;j<4;j++){const t=D.tip({style,kind,rep,plan,last:j?null:last,level:L,stock:M.stock});if(!t.plan)break;plan=t.plan}
  const sales=o.length?avg(o.slice(-7),r=>r.took):2600,T=[0,1,2].map(i=>D.crowd(D.WEEK[(n-1+i)%7],rep,[],style,L));let spent0=0,spent=V.RULES.care.q[M.rules.care];
  for(const c of crew)if(c.raise&&b.hire.length){const t=C.raiseTalk(c);t.offer(t.usual);if(t.state==='open')t.agree();C.endRaise(c,t)}
  for(const role of new Set(b.hire))if(crew.filter(c=>c.role===role).length<b.hire.filter(x=>x===role).length&&crew.length<C.LIMITS.medium){const a=C.applicants(role,seed,n,[],crew)[1],t=new C.Talk(a);t.offer(t.usual);if(t.state==='open')t.agree();if(C.afford(crew,t.wage,sales,money,L).ok){crew.push(C.join(t,n));V.fill(crew,n);money-=V.START;spent0+=V.START}}
  if(!crew.some(c=>c.on&&c.role==='cook')){const c=crew.find(c=>c.role==='cook');if(c)c.on=true}
  if(!crew.some(c=>c.role==='cook')){const t=new C.Talk(C.applicants('cook',seed,n,[],crew)[1]);t.agree();crew.push(C.join(t,n));V.fill(crew,n);crew[crew.length-1].on=true}
  if(b.fit)for(const i of [1,2])V.trim(crew,i,T[i]);
  if(b.mend){const k=V.checkup(B,M,'',[],money);if(k.act){const way=b.mend==='patch'&&k.k!=='clean'?'patch':k.way;spent+=V.price(way,k.k);if(k.k==='clean')B.clean=100;else V.mend(way,k.k,B,M)}}
  const cod=V.upFront(M),d=new D.Day({style,kind,plan,rep,level:L,stock:M.stock,q:q(),taste:M.taste,patched:M.patched,seed:seed*100+n,crew:crew.filter(c=>c.on).map(c=>({...c,wage:c.wage*payQ[M.rules.pay]})),building:B,recent});d.spare=crew.filter(c=>!c.on);let g=0;
  while(!d.done&&g++<20000){d.step();d.look();if(d.problem)d.answer(Math.min(b.ans||0,d.problem.choices.length-1));if(b.hands&&g%70===0){const r=d.ready[0]?.c||d.people.find(c=>!c.hi&&(c.at==='line'||c.at==='wait'));if(r)d.tap(r.id)}}
  const r=d.result();rep=r.rep;r.kept-=spent+spent0;r.fixes=spent+spent0;money+=r.kept+spent0;last=r;recent=[...r.log.map(x=>x[0]),...recent].slice(0,12);M.stock=r.stock;M.taste=V.taste(M.taste,M.rules.food);V.addDay(M,r,cod);o.push(r);
  for(const x of r.log)if(x[0].startsWith('bust-')&&x[1]===0)M.patched=M.patched.filter(k=>k!==x[0].slice(5));
  const x=C.overnight(crew,B,r,n,[],{pay:payQ[M.rules.pay],wear:k=>V.wear(k,M),...V.feel(crew,r,'medium')});quits+=crew.length-x.crew.length;B=x.building;
  if(n%7===0){money-=V.billDay(M);for(const k of V.KINDS)if(M.late[k]&&money>=M.late[k].owed)money-=V.payOff(M,k);
   for(const k of ['food','loan','rent','pay']){if(money>=0)break;if(k==='loan'){if(!M.hadLoan)money+=V.borrow(M)}else if(V.canWait(M,k))money+=V.wait(M,k)}
   dead=V.shut(M,money);V.settle(M,x.crew);W.push({money,late:Object.keys(M.late).length})}
  crew=V.turn(x.crew,n+1)}
 return {o,W,money,quits,dead,loan:M.hadLoan,weeks:W.length,crew:crew.length}}
const sum=R=>{const a=R.flatMap(x=>x.o),s=k=>avg(a,r=>r[k]),T=s('took'),p=x=>Math.round(x/T*1000)/10;return {end:Math.round(avg(R,x=>x.money)),took:Math.round(T),kept:Math.round(s('kept')),share:p(s('kept')),food:p(s('food')),staff:p(s('staff')+s('tax')),bills:p(s('bills')),extra:p(s('extra')+s('fixes')),waste:Math.round(s('waste')/Math.max(1,s('food'))*100),stars:+s('stars').toFixed(2),fed:Math.round(s('served')*4),left:Math.round((1-s('served')/s('came'))*100),on:+avg(a,r=>r.staff/8/17).toFixed(1),quits:+avg(R,x=>x.quits).toFixed(1),closed:R.filter(x=>x.dead).length/R.length,weeks:+avg(R,x=>x.weeks).toFixed(1),loan:R.filter(x=>x.loan).length/R.length,wk:[1,2,3,4,6,8,10].filter(w=>R.some(x=>x.o.length>=w*7)).map(w=>Math.round(avg(R.filter(x=>x.o.length>=w*7).flatMap(x=>x.o.slice(w*7-7,w*7)),r=>r.kept))).join(' ')}};
module.exports={WAYS,run,sum};
if(require.main===module){const [way,s,k,w,style]=process.argv.slice(2);console.log(JSON.stringify(sum(Array.from({length:+k},(_,i)=>run(WAYS[way],+s+i,+w,style)))))}
