// Grills and Bills: a second restaurant, on Hard, after eight good weeks. You run one of the two each day. The other one is run by its shift leader, and both share one bank account, one set of choices and the same bills. No page access, so it is tested in Node.
(function(root){
const node=typeof module!=='undefined'&&module.exports,D=node?require('./day.js'):root.DAY,C=node?require('./crew.js'):root.CREW,V=node?require('./level.js'):root.LEVEL;
const NEED=8,COST=20000,NAMES=['Main Street','River Street'];
// what belongs to one place. Everything else is shared
const OWN=['style','rep','plan','last','crew','build','gone','took','spent','job','thanks','recent'],OWNM=['stock','patched','checked','age','taste'];
const canOpen=G=>G.level==='hard'&&!G.other&&G.M.good>=NEED,free=G=>G.cash-V.owed(G.M);
function swap(G){const o=G.other;if(!o)return G;for(const k of OWN)[G[k],o[k]]=[o[k],G[k]];for(const k of OWNM)[G.M[k],o.M[k]]=[o.M[k],G.M[k]];G.spot=1-G.spot;return G}
// a new team, new machines, and people who have to get to know the place
function openSecond(G,style){if(!canOpen(G)||free(G)<COST)return false;const m=V.fresh('hard');G.cash-=COST;G.spot=0;
 G.other={style,rep:42,plan:D.first(style,'hard'),last:null,crew:V.fill(V.bigTeam(G.seed+900,G.crew.map(c=>c.name)),G.n,'hard'),build:C.building(),gone:[],took:[],spent:0,job:'',thanks:[],recent:[],M:{stock:m.stock,patched:[],checked:[],age:{stove:0,fridge:0,dish:0},taste:0}};
 // days off are counted from today, not from the first Monday
 const d=C.dow(G.n);for(const c of G.other.crew)c.on=c.off!==d;for(const role of ['cook','server','lead'])if(!G.other.crew.some(c=>c.on&&c.role===role)){const c=G.other.crew.find(c=>c.role===role);if(c)c.on=true}return true}
const boss=crew=>crew.find(c=>c.on&&c.role==='lead'),WANT={cook:5,server:6,prep:1,dish:1,lead:1};
/* one day at the place where you are not. Its shift leader plans, hires and fixes, and answers what comes up. Without one, nobody decides anything and it goes badly */
function away(G){swap(G);const {M,n,level}=G,X=V.HARD,pay=X.pay.q[M.rules.pay],names=G.other.crew.map(c=>({name:c.name})),kind=i=>D.WEEK[(n-1+i)%7],up=V.market(G.style,level,G.seed,n).up,seed=G.seed*17+n+50021;
 for(const role of ['cook','server'])if(!G.crew.some(c=>c.on&&c.role===role)){const c=G.crew.find(c=>c.role===role);if(c)c.on=true}
 const lead=boss(G.crew),spend=x=>{G.cash-=x;G.spent+=x},avg=G.took.length?G.took.slice(-5).reduce((a,b)=>a+b,0)/Math.min(5,G.took.length):5000;
 if(lead||!G.crew.some(c=>c.role==='lead')||!G.crew.some(c=>c.role==='cook')){for(const role of Object.keys(WANT))if(G.crew.filter(c=>c.role===role).length<WANT[role]&&G.crew.length<C.LIMITS.hard){const a=C.applicants(role,G.seed+77,n,[],[...G.crew,...names])[1],t=a&&new C.Talk(a);if(!t)continue;t.offer(t.usual);if(t.state==='open')t.agree();if(role==='cook'&&!G.crew.some(c=>c.role==='cook')||C.afford(G.crew,t.wage,avg,free(G)-V.of(M).start,level).ok){const c=C.join(t,n);c.id=1+Math.max(0,...G.crew.map(x=>x.id));G.crew.push(c);V.fill(G.crew,n,level);spend(V.of(M).start);if(role==='cook'&&!G.crew.some(x=>x.on&&x.role==='cook'))c.on=true}}}
 if(lead){for(const c of G.crew)if(c.raise){const t=C.raiseTalk(c);t.offer(t.usual);if(t.state==='open')t.agree();C.endRaise(c,t)}
  for(let j=0;j<4;j++){const t=D.tip({style:G.style,level,kind:kind(0),rep:G.rep,plan:G.plan,last:j?null:G.last,stock:M.stock,perks:G.perks});if(!t.plan)break;G.plan=t.plan}
  for(let i=1;i<7;i++)V.trim(G.crew,i,D.crowd(kind(i),G.rep,G.perks,G.style,level));
  if(!G.job){const k=V.checkup(G.build,M,'',G.perks,free(G));if(k.act&&k.way!=='new'&&V.price(k.way,k.k,M)<=G.cash){spend(V.price(k.way,k.k,M));if(k.k==='clean')G.build.clean=100;else V.mend(k.way,k.k,G.build,M)}}}
 spend(V.daily(M));const cod=V.upFront(M),d=new D.Day({level,style:G.style,kind:kind(0),plan:G.plan,rep:G.rep,stock:M.stock,q:X.food.q[M.rules.food],flaky:X.food.flaky[M.rules.food],up,owner:X.cover.claim[M.rules.cover],taste:M.taste,patched:M.patched,seed,crew:G.crew.filter(c=>c.on).map(c=>({...c,wage:c.wage*pay})),building:G.build,perks:G.perks,recent:G.recent});
 d.spare=G.crew.filter(c=>!c.on);let g=0,q=seed;while(!d.done&&g++<20000){d.step();if(!lead){if(d.problem)d.answer(d.problem.choices.length-1);continue}d.look();
  // a shift leader gets most things right: two stars, one wrong answer in six
  if(d.problem){q=(q*16807+11)%2147483647;const L=d.problem.choices.length;d.answer(q%(lead.skill*3)===0?1%L:0)}if(g%110===0){const r=d.ready[0]&&d.ready[0].c;if(r)d.tap(r.id)}}
 const r=d.result(),kept=r.kept-G.spent,was=G.crew.length;G.last=r;G.rep=r.rep;G.took=[...G.took.slice(-9),r.took];G.recent=[...r.log.map(x=>x[0]),...G.recent].slice(0,12);M.stock=r.stock;M.taste=V.taste(M.taste,M.rules.food);M.claims+=r.claims;G.cash+=r.kept+V.addDay(M,r,cod);V.older(M);for(const x of r.log)if(x[0].startsWith('bust-')&&x[1]===0)M.patched=M.patched.filter(k=>k!==x[0].slice(5));
 const night=C.overnight(G.crew,G.build,r,n,G.perks,{pay,wear:k=>V.wear(k,M,G.perks),...V.feel(G.crew,r,level)});G.crew=night.crew;G.build=night.building;
 const o={kept,took:r.took,fed:r.served*r.people,stars:r.stars,quits:was-G.crew.length,lead:lead?lead.name:'',name:NAMES[G.spot],waste:r.waste,claims:r.claims};swap(G);return o}
// the next morning at the other place
const turn=G=>{const o=G.other;if(o){o.crew=V.turn(o.crew,G.n,'hard');Object.assign(o,{spent:0,job:'',thanks:[],gone:[]});}};
const api={NEED,COST,NAMES,OWN,OWNM,canOpen,free,swap,openSecond,away,boss,turn};
if(node)module.exports=api;else root.PLACES=api;
})(typeof window!=='undefined'?window:globalThis);
