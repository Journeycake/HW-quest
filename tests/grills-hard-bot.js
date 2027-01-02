// A made-up player who runs the diner on Hard for some weeks. Used by grills-hard-test.js. Alone: node tests/grills-hard-bot.js <way> <first seed> <how many> <weeks> <style>
const D=require('../grills/day.js'),C=require('../grills/crew.js'),V=require('../grills/level.js'),{sum}=require('./grills-medium-bot.js');
const avg=(a,f)=>a.length?a.reduce((x,r)=>x+f(r),0)/a.length:0,L='hard',team=n=>Object.entries(n).flatMap(([k,x])=>Array(x).fill(k)),good=team({cook:5,server:6,prep:2,dish:2,host:1,lead:1});
// rules: what is picked. fit: schedules to the crowd. mend: the building. ans: which answer to every event. hire: who should be on the team. fresh: buys new machines
const base={hire:good,fit:1,mend:1,hands:1},WAYS={careful:{...base,fresh:1},'old machines':base,farms:{...base,fresh:1,rules:{food:2}},'full cover':{...base,fresh:1,rules:{cover:2}},'full care':{...base,fresh:1,rules:{care:2}},'best of all':{...base,fresh:1,rules:{food:2,pay:2,care:1}},'cheap food':{...base,fresh:1,rules:{food:0}},'pay cut':{...base,fresh:1,rules:{pay:0}},'no care':{...base,rules:{care:0}},'no insurance':{...base,fresh:1,rules:{cover:0}},'all shortcuts':{...base,mend:0,rules:{food:0,pay:0,care:0,cover:0},ans:1},'everyone every day':{...base,fresh:1,fit:0},'hands off':{hire:[],ans:9}};
function run(b,seed,weeks,style='burgers'){let rep=D.REP,money=D.LEVELS.hard.start,plan=D.first(style,L),last=null,crew=V.bigTeam(seed),B=C.building(),M=V.fresh(L),recent=[],quits=0,dead='',open8=0;V.fill(crew,1,L);Object.assign(M.rules,b.rules);const o=[],W=[];let wk=0;
 for(let n=1;n<=weeks*7&&!dead;n++){const kind=D.WEEK[(n-1)%7],X=V.HARD,payQ=X.pay.q,up=V.market(style,L,seed,n).up;
  for(let j=0;j<4;j++){const t=D.tip({style,kind,rep,plan,last:j?null:last,level:L,stock:M.stock});if(!t.plan)break;plan=t.plan}
  const sales=o.length?avg(o.slice(-7),r=>r.took):6500,T=Array.from({length:7},(_,i)=>D.crowd(D.WEEK[(n-1+i)%7],rep,[],style,L));let spent0=0,spent=V.daily(M);
  for(const c of crew)if(c.raise&&b.hire.length){const t=C.raiseTalk(c);t.offer(t.usual);if(t.state==='open')t.agree();C.endRaise(c,t)}
  for(const role of new Set(b.hire))if(crew.filter(c=>c.role===role).length<b.hire.filter(x=>x===role).length&&crew.length<C.LIMITS.hard){const a=C.applicants(role,seed,n,[],crew)[1];if(!a)continue;const t=new C.Talk(a),x=V.of(M).start;t.offer(t.usual);if(t.state==='open')t.agree();if(C.afford(crew,t.wage,sales,money-x-V.owed(M),L).ok){crew.push(C.join(t,n));V.fill(crew,n,L);spent0+=x}}
  for(const role of ['cook','server'])if(!crew.some(c=>c.on&&c.role===role)){let c=crew.find(c=>c.role===role);if(!c){const t=new C.Talk(C.applicants(role,seed,n,[],crew)[1]);t.agree();crew.push(c=C.join(t,n));V.fill(crew,n,L)}c.on=true}
  if(b.fit)for(let i=1;i<7;i++)V.trim(crew,i,T[i]);
  if(b.mend){const k=V.checkup(B,M,'',[],b.fresh?money-V.owed(M)+9000:Math.min(money,9000));if(k.act&&V.price(k.way,k.k,M)<=money){spent+=V.price(k.way,k.k,M);if(k.k==='clean')B.clean=100;else V.mend(k.way,k.k,B,M)}}
  const cod=V.upFront(M),d=new D.Day({style,kind,plan,rep,level:L,stock:M.stock,q:X.food.q[M.rules.food],flaky:X.food.flaky[M.rules.food],up,owner:X.cover.claim[M.rules.cover],taste:M.taste,patched:M.patched,seed:seed*100+n,crew:crew.filter(c=>c.on).map(c=>({...c,wage:c.wage*payQ[M.rules.pay]})),building:B,recent});d.spare=crew.filter(c=>!c.on);let g=0;
  while(!d.done&&g++<20000){d.step();d.look();if(d.problem)d.answer(Math.min(b.ans||0,d.problem.choices.length-1));if(b.hands&&g%70===0){const r=d.ready[0]?.c||d.people.find(c=>!c.hi&&(c.at==='line'||c.at==='wait'));if(r)d.tap(r.id)}}
  const r=d.result();rep=r.rep;r.kept-=spent+spent0;r.fixes=spent+spent0;money+=r.kept;wk+=r.kept;last=r;recent=[...r.log.map(x=>x[0]),...recent].slice(0,12);M.stock=r.stock;M.taste=V.taste(M.taste,M.rules.food);M.claims+=r.claims;money+=V.addDay(M,r,cod);V.older(M);o.push(r);
  for(const x of r.log)if(x[0].startsWith('bust-')&&x[1]===0)M.patched=M.patched.filter(k=>k!==x[0].slice(5));
  const x=C.overnight(crew,B,r,n,[],{pay:payQ[M.rules.pay],wear:k=>V.wear(k,M),...V.feel(crew,r,'hard')});quits+=crew.length-x.crew.length;B=x.building;
  if(n%7===0){money-=V.billDay(M,n/7);for(const k of V.KINDS)if(M.late[k]&&money>=M.late[k].owed)money-=V.payOff(M,k);
   for(const k of ['food','tax','bills','rent','pay']){if(money>=0)break;if(V.canWait(M,k))money+=V.wait(M,k)}
   dead=V.shut(M,money);V.settle(M,x.crew,wk);if(!open8&&M.good>=8)open8=n/7;W.push({money:money-V.owed(M),late:Object.keys(M.late).length});wk=0}
  crew=V.turn(x.crew,n+1,L)}
 return {o,W,money,quits,dead,loan:false,weeks:W.length,crew:crew.length,claims:M.claims,open8,M}}
module.exports={WAYS,run,sum};
if(require.main===module){const [way,s,k,w,style]=process.argv.slice(2),R=Array.from({length:+k},(_,i)=>run(WAYS[way],+s+i,+w,style));console.log(way.padEnd(19),style||'',JSON.stringify({...sum(R),claims:avg(R,x=>x.claims),second:R.map(x=>x.open8).join(),why:R.map(x=>x.dead).filter(x=>x)[0]}))}
