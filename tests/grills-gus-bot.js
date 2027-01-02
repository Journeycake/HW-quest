// What Gus's ideas ("Use his idea") are worth. A made-up player follows every idea, then plays the same days again ignoring one kind of idea at a time.
// Used by grills-gus-test.js. Alone: node tests/grills-gus-bot.js <level> <seeds> <weeks>
const D=require('../grills/day.js'),C=require('../grills/crew.js'),V=require('../grills/level.js');
const avg=(a,f=x=>x)=>a.length?a.reduce((x,r)=>x+f(r),0)/a.length:0;
// food: how much to make. price: lower or raise a price. plan: who works when. talk: answer a raise request. hire. fix: repairs. check. clean. new: replace an old machine
const KINDS={easy:['food','price','hire','talk','fix','clean'],medium:['food','price','hire','talk','plan','fix','check','clean'],hard:['food','price','hire','talk','plan','fix','check','clean','new']};
// skip: kinds of ideas that are ignored. prices: what the player first does to every price (1 = fair). Returns each day, and any idea that could not be followed
function run({level,seed,weeks,busy=false,skip=[],prices=1,style='burgers'}){const easy=level==='easy',hard=level==='hard',no=new Set(skip),L=D.LEVELS[level],cal=hard?7:3,M=V.fresh(easy?'medium':level),RL=V.rulesOf(easy?'medium':level);
 let rep=D.REP,money=L.start,plan=D.first(style,level),last=null,crew=easy?C.day1():V.fill(hard?V.bigTeam(seed):V.TEAM(),1,level),B=C.building(),recent=[],quits=0,dead='';plan.price=plan.price.map(p=>Math.max(1,Math.round(p*prices*2)/2));
 const o=[],used={},bad=[],use=k=>{used[k]=(used[k]||0)+1};
 for(let n=1;n<=weeks*7&&!dead;n++){const kind=D.WEEK[(n-1)%7],up=V.market(style,level,seed,n).up,q=easy?1:RL.food.q[1],owed=hard?V.owed(M):0,free=money-owed,sales=o.length?avg(o.slice(-5),r=>r.took):hard?6000:easy?1600:2600,can=easy?money:Math.max(0,money)+(V.upFront(M)?0:hard?6000:4000);let spent=easy?0:V.daily(M),start=0;
  if(easy)C.fairWeek(crew,n);
  // busy: the player first plans everyone for every new day, as an eager kid might
  if(busy)for(const c of crew){if(easy)c.on=true;else c.next=c.next.map((x,i,L)=>n===1||i===L.length-1||x)}
  // food, one idea after the other until there are no more
  for(let j=0;j<12;j++){const t=D.tip({style,level,kind,rep,plan,last,stock:easy?[]:M.stock,can,q,up});if(!t.plan)break;const k=JSON.stringify(t.plan.price)!==JSON.stringify(plan.price)?'price':'food';if(no.has(k)){if(k==='price'){const s=plan.price,d=D.tip({style,level,kind,rep,plan:{make:plan.make,price:D.menu(style,level).map(x=>x.fair)},last,stock:easy?[]:M.stock,can,q,up});if(d.plan&&!no.has('food')){plan={make:d.plan.make,price:s};use('food');continue}}break}use(k);plan=t.plan;if(j===11)bad.push('food ideas never end')}
  const cost=D.foodCost(style,plan.make,{level,stock:easy?[]:M.stock,q,up});if(cost>can+.01){bad.push(`food for ${Math.round(cost)} with ${Math.round(can)} to spend`);while(D.foodCost(style,plan.make,{level,stock:M.stock,q,up})>can&&plan.make.some(x=>x>=20))plan={...plan,make:plan.make.map(x=>Math.max(0,x-20))}}
  // the team
  if(!easy||n>=2){const was=crew.map(c=>[c,c.on,[...(c.next||[])],c.raise]),T=Array.from({length:cal},(_,i)=>D.crowd(D.WEEK[(n-1+i)%7],rep,[],style,level));if(no.has('talk'))for(const c of crew)c.raise=false;
   for(let j=0;j<30;j++){const a=easy?C.advice(crew,n,{last,sales,money}):V.advice(crew,n,T,{last,sales,money:free});if(!a.act)break;if(j===29){bad.push('team ideas never end: '+a.say);break}
    if(a.act==='put'){if(!no.has('plan'))use('plan');a.go()}else if(a.act==='rest'){use('plan');C.fairWeek(crew,n)}else if(a.act==='talk'){use('talk');const c=crew.find(c=>c.raise),t=C.raiseTalk(c);t.offer(t.usual);if(t.state==='open')t.agree();C.endRaise(c,t)}
    else{const must=a.role==='cook'&&!crew.some(c=>c.role==='cook');if(no.has('hire')&&!must)break;const A=C.applicants(a.role,seed,n,[],crew)[1],t=new C.Talk(A);t.offer(t.usual);if(t.state==='open')t.agree();const x=easy?0:V.of(M).start,ok=C.afford(crew,t.wage,sales,free-start-x,level);if(!ok.ok&&!must){bad.push('hire: '+ok.why);break}if(crew.length>=C.LIMITS[level]&&!must){bad.push('hire over the limit');break}use('hire');crew.push(C.join(t,n));if(!easy)V.fill(crew,n,level);start+=x;if(must)crew[crew.length-1].on=true}}
   if(no.has('talk'))for(const [c,,,r] of was)c.raise=r;if(no.has('plan'))for(const [c,on,next] of was){c.on=on;c.next=next}
   for(const role of ['cook','server'])if(!crew.some(c=>c.on&&c.role===role)){const c=crew.find(c=>c.role===role);if(c)c.on=true}}
  // the building, one job a morning
  if(!easy||n>=3){const a=easy?C.checkup(B,'',money):V.checkup(B,M,'',[],hard?Math.min(money,free+8000):money),k=a.act&&(a.k==='clean'?'clean':a.way==='check'?'check':a.way==='new'?'new':'fix');if(k){const p=easy?(a.k==='clean'?C.CLEAN:C.GEAR[a.k].fix):V.price(a.way,a.k,M);if(p>money)bad.push(`${k} for ${p} with ${Math.round(money)}`);else if(!no.has(k)){use(k);spent+=p;if(a.k==='clean')B.clean=100;else if(easy)B[a.k]=100;else V.mend(a.way,a.k,B,M)}
    // who will not buy a new one repairs the old one
    else if(k==='new'){const f=V.price('fix',a.k,M);if(f<=money){spent+=f;V.mend('fix',a.k,B,M)}}}}
  const cod=V.upFront(M),d=new D.Day({level,style,kind,plan,rep,stock:M.stock,q,taste:M.taste,patched:M.patched,...(hard?{up,owner:RL.cover.claim[1],flaky:RL.food.flaky[1]}:{}),seed:seed*100+n,crew:crew.filter(c=>c.on).map(c=>({...c})),building:easy&&n<3?D.FINE:B,recent});d.spare=crew.filter(c=>!c.on);let g=0;
  while(!d.done&&g++<20000){d.step();d.look();if(d.problem)d.answer(0);if(g%70===0){const r=d.ready[0]?.c||d.people.find(c=>!c.hi&&(c.at==='line'||c.at==='wait'));if(r)d.tap(r.id)}}
  const r=d.result();rep=r.rep;r.kept-=spent+start;money+=r.kept;last=r;recent=[...r.log.map(x=>x[0]),...recent].slice(0,12);M.stock=r.stock;o.push(r);
  for(const x of r.log)if(x[0].startsWith('bust-')&&x[1]===0)M.patched=M.patched.filter(k=>k!==x[0].slice(5));
  const x=C.overnight(crew,B,r,n,[],easy?{}:{wear:k=>V.wear(k,M),...V.feel(crew,r,level)});quits+=crew.length-x.crew.length;if(!easy||n>2)B=x.building;
  if(easy){if(money<D.LOW)money=Math.max(money,600);crew=x.crew;if(!crew.some(c=>c.role==='server'))crew.push(...C.day1().filter(c=>c.id===2).map(c=>({...c,id:n*1000})))}
  else{if(hard)M.claims+=r.claims;money+=V.addDay(M,r,cod);V.older(M);if(n%7===0){money-=V.billDay(M,n/7);for(const k of V.KINDS)if(M.late[k]&&money>=M.late[k].owed)money-=V.payOff(M,k);for(const k of ['food','loan','tax','bills','rent','pay']){if(money>=0)break;if(k==='loan'){if(!M.hadLoan&&!hard)money+=V.borrow(M)}else if(V.canWait(M,k))money+=V.wait(M,k)}dead=V.shut(M,money);V.settle(M,x.crew,1)}crew=V.turn(x.crew,n+1,level)}}
 return {o,used,bad,quits,dead,money,crew:crew.length}}
const sum=R=>{const a=R.flatMap(x=>x.o),t=avg(a,r=>r.took);return {kept:Math.round(avg(a,r=>r.kept)),took:Math.round(t),share:+(avg(a,r=>r.kept)/t*100).toFixed(1),stars:+avg(a,r=>r.stars).toFixed(2),left:Math.round((1-avg(a,r=>r.served)/avg(a,r=>r.came))*100),quits:+avg(R,x=>x.quits).toFixed(1),closed:R.filter(x=>x.dead).length/R.length,used:R.reduce((m,x)=>{for(const k in x.used)m[k]=+((m[k]||0)+x.used[k]/R.length).toFixed(1);return m},{}),bad:R.flatMap(x=>x.bad)}};
const many=(o,k)=>sum(Array.from({length:k},(_,i)=>run({...o,seed:31+i})));
module.exports={run,sum,many,KINDS};
if(require.main===module){const [level,k,w]=process.argv.slice(2),show=(n,r)=>console.log(n.padEnd(26),`$${r.kept}/day (${r.share}%) stars ${r.stars} left ${r.left}% quits ${r.quits} closed ${Math.round(r.closed*100)}%`,JSON.stringify(r.used),r.bad.length?`BAD ${r.bad.length}: ${[...new Set(r.bad)].slice(0,3).join(' | ')}`:'');
 const all={level,weeks:+w};show(level+' every idea',many(all,+k));for(const x of KINDS[level])if(x!=='price')show('  without '+x,many({...all,skip:[x]},+k));show('  no ideas at all',many({...all,skip:KINDS[level]},+k));for(const p of [1.3,.75]){show(`  prices x${p}, every idea`,many({...all,prices:p},+k));show(`  prices x${p}, no price idea`,many({...all,prices:p,skip:['price']},+k))}}
