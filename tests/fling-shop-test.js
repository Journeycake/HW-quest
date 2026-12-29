// Far Flung's shop: credits, prices, and what each upgrade does to a flight. Run: node tests/fling-shop-test.js [flights]
const S=require('../fling/shop.js'),F=require('../fling/run.js'),N=+process.argv[2]||20;let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
const mid=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
const quest=(cr,s='ok',kid)=>({id:'q',done:1,chunks:1,kid,conf:{s,cr}}),buy=(g,l,c,kid,at=1)=>({id:'e'+Math.random(),kind:'gbuy',g,l,c,pts:0,kid,at}),save=(quests,events)=>({days:{a:{quests,events}}});
{const w=S.wallet(save([quest(3),quest(3,'part'),quest(3,'none'),{id:'x',done:1,chunks:1}],[]),'k0');check('confirmed quests earn, unchecked and taken-back ones do not',w.credits===6,w)}
{const w=S.wallet(save([quest(8,'ok','a'),quest(3,'ok','b')],[buy('power',1,2,'b')]),'a');check('each kid has their own credits',w.credits===8&&!w.own.power,w)}
{const w=S.wallet({days:{a:{quests:[quest(8)],events:[buy('power',1,2)]},b:{events:[buy('power',1,2,undefined,5)]}}},'k0');check('the same step bought on two devices costs once',w.credits===6&&w.own.power===1,w)}
{const w=S.wallet(save([quest(3)],[buy('power',2,4)]),'k0');check('a later step without the first does not count yet',!w.own.power&&w.credits===0,w)}
{const w=S.wallet(save([quest(999),quest(-5),quest('9')],[buy('nope',1,1),buy('power',99,1),buy('toString',1,1),null]),'k0');check('odd saved values are ignored',w.credits===8&&!Object.keys(w.own).length,w)}
check('nothing saved yet is fine',S.wallet(null,'k0').credits===0);
{const xp=n=>S.wallet(save([],[{pts:n},{pts:-500}]),'k0');check('Major comes with 750 points, spent or not',!S.canFly(xp(749),'major')&&S.canFly(xp(750),'major'));const w=S.wallet(save([quest(8)],[]),'k0');check('Major has no price',S.price(w,'major')===null&&!S.canBuy(w,'major'));check('three birds are free, five are not',F.BIRDS.filter(b=>S.canFly(w,b)).join()==='scrap,noodle,mop')}
check('each step costs more than the one before',Object.values(S.ITEMS).every(o=>o.cost.every((c,i)=>!i||c>o.cost[i-1])));
{const c=S.ITEMS;check('as many steps as agreed: 5 power, 7 angle, 4 flaps, 3 boosters',c.power.cost.length===5&&c.angle.cost.length===7&&c.flaps.cost.length===4&&c.boosts.cost.length===3)}
{const w={credits:2,own:{}};check('too few credits, or all steps bought: no sale',S.canBuy(w,'power')&&!S.canBuy(w,'flaps')&&!S.canBuy({credits:99,own:{power:5}},'power'))}
// flights
const empty={at:()=>[],near:()=>[]},throwOf=p=>{const r=new F.Run(empty,42,.8,'scrap',{power:p});while(r.mid()[1]>1.2||r.t<.5)r.step();return r.mid()[0]},base=throwOf(0),T=[1,2,3,4,5].map(p=>throwOf(p)/base);console.log('     first throw at each power step:',T.map(x=>x.toFixed(2)).join(' '));
check('each power step carries the throw about 25% farther',T.every((x,i)=>Math.abs(x-(1+.25*(i+1)))<.15),T);
check('angles widen by 2 degrees a step, 14 in all',[0,1,7].map(a=>{const [x,y]=F.ANGLES({angle:a});return y-x-45}).join()==='0,2,14');
check('flaps: 3, up to 7, and one more for Major',new F.Run(1,42,.8,'mop',{flaps:4}).flaps===7&&new F.Run(1,42,.8,'major',{flaps:4}).flaps===8&&new F.Run(1,42,.8,'mop').flaps===3);
{const n=m=>{let k=0;for(let s=1;s<400;s++){const c=F.course(s,m);for(let i=1;i<40;i++)k+=c.at(i).filter(o=>F.THINGS[o.type].good).length}return k},b=n(0),r=[1,2,3].map(m=>n(m)/b);console.log('     boosters on the course:',r.map(x=>x.toFixed(2)).join(' '));check('10% more boosters a step',r.every((x,i)=>Math.abs(x-1-.1*(i+1))<.03),r)}
{let bad=0;for(let s=1;s<100;s++){const c=F.course(s,3);for(let k=0;k<40;k++){const L=c.at(k);L.forEach((o,i)=>{if(L.some((q,j)=>j>i&&Math.hypot(q.x-o.x,q.z-o.z)<q.r+o.r))bad++})}}check('still nothing overlaps with the most boosters',bad===0,bad)}
function fly(seed,who,gear,angle=42,power=.85,smart=true){const r=new F.Run(F.course(seed,gear.boosts),angle,power,who,gear);let n=0,odd=false,far=0;
 while(!r.done&&n++<40000){if(smart&&n%12===0){const L=r.landing(),g=r.course.near(L.p[0],3,5).filter(o=>F.THINGS[o.type].good&&!r.used.has(o.id)).sort((a,b)=>Math.abs(a.z-L.p[2])-Math.abs(b.z-L.p[2]))[0];r.steer=g?Math.max(-1,Math.min(1,(g.z-L.p[2])/2)):0;if(r.flaps&&r.vel()[0]<7&&r.mid()[1]<2.5&&r.t>2)r.flap()}r.hits.length=0;r.step();far=Math.max(far,Math.abs(r.mid()[2]));if(!r.mid().every(Number.isFinite))odd=true}return {ft:r.feet(),t:r.t,time:r.done==='time',ok:(r.done==='still'||r.done==='time')&&!odd&&far<F.HALF+1.5}}
const run=(who,g,a,p)=>Array.from({length:N},(_,i)=>fly(i+1,who,g,a,p)),M=L=>mid(L.map(o=>o.ft)),all={power:5,angle:7,flaps:4,boosts:3},b0=M(run('scrap',{}));
{const avg=g=>{let t=0;for(let i=1;i<=150;i++)t+=fly(i,'scrap',g,42,.85,false).ft;return Math.round(t/150)},a=avg({}),b=avg({power:5});console.log(`     Scrap, hands off, average: ${a} ft, with all power ${b} ft`);check('power makes whole flights longer',b>a*1.2,[a,b])}
for(const [n,g] of [['flaps',{flaps:4}],['boosters',{boosts:3}]]){const m=M(run('scrap',g));console.log(`     Scrap, all ${n}: ${m} ft (none: ${b0})`);check(n+' help',m>b0,[b0,m])}
for(const w of F.BIRDS){const L=run(w,all);console.log(`     ${w}, everything: ${M(L)} ft, ${mid(L.map(o=>o.t)).toFixed(0)} s, longest ${Math.max(...L.map(o=>o.ft))} ft`);check(w+': every flight with everything on ends well',L.every(o=>o.ok)&&L.filter(o=>o.time).length<=N*.1,L.filter(o=>!o.ok||o.time))}
for(const a of [13,72])check(a+' degrees flies',run('scrap',all,a,.35).every(o=>o.ok&&o.ft>30));
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
