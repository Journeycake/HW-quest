// Grills and Bills: weeks. A goal for seven days, a review, a prize to pick, and keeping it all when the game closes. No page access, so it is tested in Node.
(function(root){
const node=typeof module!=='undefined'&&module.exports,D=node?require('./day.js'):root.DAY,C=node?require('./crew.js'):root.CREW,V=node?require('./level.js'):root.LEVEL,{cash,rng}=D;
const DAYS=7,HAPPY=62,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),to=(n,s)=>Math.round(n/s)*s,sum=(a,k)=>a.reduce((x,d)=>x+d[k],0);
/* ---- goals. target: from last week, so that each is a small step up, but never more than steady, fair play reaches (see the week test). now: how far along. lost: it can no longer work out this week ---- */
// the lowest and highest target on each level
const RANGE={easy:{save:[500,2900],serve:[800,1450],waste:[450,650]},medium:{save:[700,2400],serve:[1700,2500],waste:[450,700]},hard:{save:[800,3200],serve:[3700,5200],waste:[600,1000]}};
const GOALS={
 save:{pair:0,name:g=>`Keep ${cash(g.target)}`,say:'After every bill is paid.',target:(w,R)=>clamp(to(w.kept*1.05,50),...R.save),now:w=>sum(w.days,'kept'),show:n=>cash(Math.round(n))+' so far'},
 serve:{pair:0,name:g=>`Feed ${g.target.toLocaleString('en-US')} people`,say:'All week together.',target:(w,R)=>clamp(to(w.fed*1.05,50),...R.serve),now:w=>sum(w.days,'fed'),show:n=>n.toLocaleString('en-US')+' so far'},
 stars:{pair:1,name:g=>`Get 4 stars on ${g.target} days`,say:'Fast, friendly, clean and fair.',target:w=>clamp(w.good+1,2,5),now:w=>w.days.filter(d=>d.stars>=3.75).length,lost:(g,w,n)=>n+DAYS-w.days.length<g.target,show:n=>n+(n===1?' day':' days')+' so far'},
 happy:{pair:1,name:()=>'Everyone on the team is happy',say:'Green on Sunday night, and nobody quits.',target:()=>1,now:(w,crew)=>crew.length?crew.filter(c=>c.mood>=HAPPY).length/crew.length:0,lost:(g,w)=>sum(w.days,'quits')>0,end:1,show:(n,crew)=>`${crew.filter(c=>c.mood>=HAPPY).length} of ${crew.length} happy`},
 waste:{pair:2,name:g=>`Throw out less than ${cash(g.target)} of food`,say:'Make about what people will eat.',target:(w,R)=>clamp(to(w.waste*.9,50),...R.waste),now:w=>sum(w.days,'waste'),lost:(g,w,n)=>n>=g.target,under:1,end:1,show:n=>`${cash(Math.round(n))} so far`},
 fix:{pair:2,name:()=>'No machine breaks down',say:'Fix things before the light turns red.',target:()=>1,now:w=>sum(w.days,'bust'),lost:(g,w,n)=>n>0,under:1,end:1,show:n=>n?`${n} broke down`:'All working'}};
const start=goal=>({goal,days:[],prize:''}),first=(level='easy')=>start({id:'save',target:level==='hard'?1000:700});
// one line about a day, kept until the week is over
const entry=(r,spent,quits)=>({kept:r.kept-spent,fed:r.served*r.people,stars:r.stars,waste:r.waste,bust:(r.log||[]).filter(x=>x[0].startsWith('bust-')).length,quits});
// where the goal stands. done is only final when the week is over, except for goals that can't slip back
function progress(w,crew){const g=w.goal,G=GOALS[g.id],n=G.now(w,crew),over=w.days.length>=DAYS,lost=!!(G.lost&&G.lost(g,w,n)),hit=G.under?!lost:g.id==='happy'?n===1&&!lost:n>=g.target;
 return {name:G.name(g),say:G.say,show:G.show(n,crew),part:G.under?(lost?0:w.days.length/DAYS):clamp(n/g.target,0,1),lost:lost||over&&!hit,done:hit&&(over||!G.end&&g.id!=='save')}}
const totals=w=>({kept:sum(w.days,'kept'),fed:sum(w.days,'fed'),waste:sum(w.days,'waste'),quits:sum(w.days,'quits'),bust:sum(w.days,'bust'),good:w.days.filter(d=>d.stars>=3.75).length,stars:sum(w.days,'stars')/Math.max(1,w.days.length)});
// three goals to pick from, one of each pair, and the one Gus would take: whatever went worst
function offers(w,crew,seed,n,level='easy'){const t=totals(w),R=rng(seed*31+n*7),worst=t.bust?'fix':t.quits||crew.some(c=>c.mood<HAPPY)?'happy':t.good<4?'stars':t.waste>RANGE[level].waste[1]?'waste':'save',L=[0,1,2].map(p=>{const k=Object.keys(GOALS).filter(k=>GOALS[k].pair===p),i=Math.floor(R()*2);return k.includes(worst)?worst:k[i]});
 return L.map(id=>({id,target:GOALS[id].target(t,RANGE[level]),gus:id===worst}))}
/* ---- prizes: one after each goal that is met. They stay ---- */
const PRIZES={
 sign:{name:'Sign on the sidewalk',say:'A few more people come in each day.'},
 bench:{name:'Bench by the door',say:'People can sit, so they wait longer.'},
 flowers:{name:'Flowers on the tables',say:'Everyone who eats here is a bit happier.'},
 radio:{name:'Radio in the kitchen',say:'The team feels better every day.'},
 parts:{name:'Better machine parts',say:'Machines wear out more slowly.'},
 freezer:{name:'Big freezer',say:'More of the leftovers keep until tomorrow.'}},BONUS=200;
function prizes(have,seed,n){const R=rng(seed*17+n*5),L=Object.keys(PRIZES).filter(k=>!have.includes(k)),o=[];while(L.length&&o.length<3)o.push(L.splice(Math.floor(R()*L.length),1)[0]);return o}
/* ---- keeping it. Anything odd in a saved game means it is not used, so a broken one can never stop the game ---- */
const FIELDS=['level','M','style','n','seed','page','cash','rep','plan','last','crew','build','gone','took','spent','job','thanks','week','perks','recent','all','spot','other'];
const pack=G=>{const o={v:3};for(const k of FIELDS)o[k]=G[k];o.level=o.level||'easy';o.M=o.M||V.fresh();if(!o.other){delete o.other;delete o.spot}return o}
// what one place needs to be usable. many: how many dishes it cooks
const num=(x,a=-1e7,b=1e7)=>typeof x==='number'&&x>=a&&x<=b,arr=(x,f)=>Array.isArray(x)&&x.every(f),crewOk=(L,days)=>arr(L,c=>num(c.id)&&/^[A-Z][a-z]+$/.test(c.name)&&Object.hasOwn(C.ROLES,c.role)&&[1,2,3].includes(c.skill)&&num(c.wage,0,200)&&num(c.mood,0,100)&&num(c.look,0,1e9)&&num(c.off,0,6)&&/^[a-z ]+$/.test(c.why)&&num(c.streak)&&num(c.idle)&&num(c.days)&&(c.wait===undefined||num(c.wait))&&(c.next===undefined||Array.isArray(c.next)&&c.next.length<=days)),
 placeOk=(o,many,days)=>num(o.rep,0,100)&&num(o.spent)&&arr(o.plan.make,x=>num(x,0,1000))&&o.plan.make.length===many&&arr(o.plan.price,x=>num(x,0,100))&&o.plan.price.length===many&&arr(o.took,x=>num(x))&&arr(o.gone,x=>num(x))&&arr(o.thanks,x=>num(x))&&crewOk(o.crew,days)&&['stove','fridge','dish','clean'].every(k=>num(o.build[k],0,100))&&['','stove','fridge','dish','clean'].includes(o.job)&&(o.last===null||num(o.last.stars)&&num(o.last.people)&&['out','dear','wait'].every(k=>num(o.last.gone[k]))),
 recent=x=>arr(x,y=>typeof y==='string'&&/^[a-z-]{2,12}$/.test(y))?x.slice(0,20):[];;
function unpack(o){
 try{if(!o||![1,2,3].includes(o.v)||!Object.hasOwn(D.STYLES,o.style)||o.v===3&&!Object.hasOwn(D.LEVELS,o.level)||!Number.isInteger(o.n)||o.n<1||!num(o.seed)||!['plan','close'].includes(o.page)||!num(o.cash))return null;
  const level=o.v===3?o.level:'easy',many=D.menu(o.style,level).length,M=o.v===3?V.clean(o.M):V.fresh();if(!M)return null;
  const days=V.of(M).ahead;if(!placeOk(o,many,days)||!arr(o.perks,k=>Object.hasOwn(PRIZES,k)))return null;
  const w=o.week;if(!Object.hasOwn(GOALS,w.goal.id)||!num(w.goal.target,0)||typeof w.prize!=='string'||!arr(w.days,d=>['kept','fed','stars','waste','bust','quits'].every(k=>num(d[k])))||w.days.length>DAYS)return null;
  const r={};for(const k of FIELDS)r[k]=o[k];r.level=level;r.M=M;r.all=!!o.all;if(level!=='easy')V.fill(r.crew,o.n,level);if(o.v===1)r.plan={make:[...o.plan.make],price:D.STYLES[o.style].dishes.map(d=>d.fair)}; // prices were lower before
  r.recent=recent(o.recent);
  // the second restaurant
  r.other=null;r.spot=0;if(level==='hard'&&o.other){const x=o.other,m=V.clean({...M,...x.M});if(!Object.hasOwn(D.STYLES,x.style)||![0,1].includes(o.spot)||!placeOk(x,D.menu(x.style,level).length,days)||!m)return null;r.spot=o.spot;r.other={recent:recent(x.recent),M:{stock:m.stock,patched:m.patched,checked:m.checked,age:m.age,taste:m.taste}};for(const k of ['style','rep','plan','last','crew','build','gone','took','spent','job','thanks'])r.other[k]=x[k];V.fill(r.other.crew,o.n,level)}return r}catch(e){return null}}
const api={RANGE,DAYS,HAPPY,GOALS,PRIZES,BONUS,start,first,entry,progress,totals,offers,prizes,pack,unpack};
if(node)module.exports=api;else root.WEEKS=api;
})(typeof window!=='undefined'?window:globalThis);
