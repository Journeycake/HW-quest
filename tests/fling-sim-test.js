// Far Flung's flights: thousands of steps with every bird, looking for crashes, stuck birds, unfair courses and quirks that don't work. Run: node tests/fling-sim-test.js [flights per bird]
const F=require('../fling/run.js'),N=+process.argv[2]||40;let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
const mid=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)],good=o=>F.THINGS[o.type].good;
// smart: steers for the nearest booster and flaps when he runs out of speed. Otherwise the player does nothing
function fly(seed,who,smart,angle=42,power=.85){const r=new F.Run(seed,angle,power,who);let n=0,far=0,odd=false;
 while(!r.done&&n++<30000){if(smart&&n%12===0){const L=r.landing(),g=r.course.near(L.p[0],3,5).filter(o=>good(o)&&!r.used.has(o.id)).sort((a,b)=>Math.abs(a.z-L.p[2])-Math.abs(b.z-L.p[2]))[0];r.steer=g?Math.max(-1,Math.min(1,(g.z-L.p[2])/2)):0;if(r.flaps&&r.vel()[0]<7&&r.mid()[1]<2.5&&r.t>2)r.flap()}
  r.hits.length=0;r.step();far=Math.max(far,Math.abs(r.mid()[2]));if(!r.mid().every(Number.isFinite))odd=true}
 return {ft:r.feet(),t:r.t,done:r.done,far,odd,r}}
for(const w of F.BIRDS){const lazy=[],smart=[];for(let s=1;s<=N;s++){lazy.push(fly(s,w,false,20+s*7%45,.35+s%7/10.5));smart.push(fly(s,w,true))}const all=[...lazy,...smart],m=k=>mid(k.map(o=>o.ft));
 check(w+': every flight ends by itself',all.every(o=>o.done==='still'),all.filter(o=>o.done!=='still').map(o=>o.done));check(w+': no broken numbers',!all.some(o=>o.odd));check(w+': stays between the hedges',all.every(o=>o.far<F.HALF+1.5),Math.max(...all.map(o=>o.far)));
 check(w+': steering well at least doubles the distance',m(smart)>2*m(lazy),[m(lazy),m(smart)]);check(w+': even a weak launch goes somewhere',Math.min(...all.map(o=>o.ft))>40,Math.min(...all.map(o=>o.ft)));check(w+': a usual flight takes under a minute and a half',mid(smart.map(o=>o.t))<90,mid(smart.map(o=>o.t)));
 console.log(`     ${w}: hands off ${m(lazy)} ft, steering well ${m(smart)} ft, longest ${Math.max(...all.map(o=>o.ft))} ft`)}
{const a=fly(9,'scrap',true),b=fly(9,'scrap',true);check('the same course and moves give the same flight',a.ft===b.ft&&a.t===b.t,[a.ft,b.ft])}
{let bad=0,types=new Set();for(let s=1;s<200;s++){const c=F.course(s);for(let k=0;k<40;k++){const L=c.at(k);L.forEach((o,i)=>{types.add(o.type);if(Math.abs(o.z)+o.r>F.HALF||o.x<22||L.some((q,j)=>j>i&&Math.hypot(q.x-o.x,q.z-o.z)<q.r+o.r))bad++})}}check('nothing overlaps or stands outside the course',bad===0,bad);check('all six boosters and three slow-downs turn up',types.size===9,[...types])}
// each thing on its own, met by a falling bird
const empty=list=>({at:()=>[],near:()=>list});
const meet=(type,who='scrap',dz=0)=>{const r=new F.Run(empty([{id:'a',type,x:30,z:dz,r:F.THINGS[type].r}]),42,.7,who);const c=r.mid();for(const q of r.b){q.p=[q.p[0]-c[0]+29,q.p[1]-c[1]+2.2,q.p[2]-c[2]];q.v=[10,-4,0]}let top=0,fast=0,slow=99;for(let i=0;i<200&&!r.done;i++){r.step();top=Math.max(top,r.vel()[1]);fast=Math.max(fast,r.vel()[0]);if(r.used.size)slow=Math.min(slow,r.vel()[0])}return {top,fast,slow,hit:r.used.size,soot:r.soot>0,r}};
for(const t in F.THINGS){const m=meet(t);if(F.THINGS[t].good)check(t+' sends him up',m.hit===1&&m.top>(t==='fan'?5:8),[m.hit,m.top]);else check(t+' slows him down',m.hit===1&&m.slow<6,[m.hit,m.slow])}
check('bombs, dynamite and cannons leave soot, springs do not',meet('bomb').soot&&meet('dynamite').soot&&!meet('spring').soot);
{const z=F.THINGS.bomb.r+.75;check('Noodle\'s neck reaches a booster the others just miss',meet('bomb','noodle',z).hit===1&&meet('bomb','mop',z).hit===0,[meet('bomb','noodle',z).hit,meet('bomb','mop',z).hit])}
{const end=w=>{const r=new F.Run(empty([]),42,.9,w);let hops=0;while(!r.done){r.step();hops+=r.hits.filter(h=>h.on==='huff').length;r.hits.length=0}return [r.feet(),hops]},s=end('scrap'),m=end('mop');check('Scrap stomps on twice after he stops',s[1]===2&&m[1]===0,[s,m]);console.log('     empty course: scrap',s[0],'noodle',end('noodle')[0],'mop',m[0])}
{const go=(w,f)=>{const r=new F.Run(empty([]),42,.9,w),n={};let air=0;while(!r.done){if(f)f(r);r.step();if(r.mid()[1]>1.5)air=r.t;for(const h of r.hits)n[h.on]=(n[h.on]||0)+1;r.hits.length=0}return {ft:r.feet(),air,n}};
 const first=w=>{const r=new F.Run(empty([]),42,.9,w);while(r.mid()[1]>1.2||r.t<.5)r.step();return r.t},s=first('scrap'),d=first('duchess');check('Duchess floats down slower',d>s*1.12,[s,d]);
 const dv=new F.Run(empty([]),42,.9,'duchess');while(dv.mid()[1]>1.2||dv.t<.5){dv.dive=dv.vel()[1]<0;dv.step()}check('and drops fast when she dives',dv.t<d*.85,[dv.t,d]);
 {const r=new F.Run(empty([]),42,.9,'duchess');while(r.vel()[1]>0)r.step();const L=r.landing(),t=r.t;while(r.mid()[1]>1)r.step();check('her ring on the grass is right',Math.abs(r.mid()[0]-L.p[0])<4,[r.mid()[0],L.p[0]])}
 check('Dumpling rolls farther than Scrap flies',go('dumpling').ft>go('scrap').ft,[go('dumpling').ft,go('scrap').ft]);
 {const L=[24,29].map((x,i)=>({id:'m'+i,type:'pillows',x,z:0,r:6})),run=w=>{const r=new F.Run(empty(L),42,.2,w);let k=0;while(!r.done){for(const q of r.b)q.v[2]=0;r.step();k+=r.hits.filter(h=>h.on==='kick').length;r.hits.length=0}return [k,r.feet(),r.kicks]},b=run('boots'),s=run('scrap');check('Boots kicks one slow-down away per flight',b[0]===1&&b[2]===0&&s[0]===0,[b,s])}
 {const up=w=>{const r=new F.Run(empty([]),42,.7,w);while(r.vel()[1]>-2)r.step();r.flap();return [r.vel()[1],r.flaps]},m=up('major'),s=up('scrap');check('Major flaps harder and has one more',m[0]>s[0]+1.5&&m[1]===s[1]+1,[m,s])}
 const pull=type=>{const r=new F.Run(empty([{id:'a',type,x:42,z:type==='bomb'?4:1,r:F.THINGS[type].r}]),42,.5,'zip'),c=r.mid();for(const q of r.b){q.p=[q.p[0]-c[0]+28,q.p[1]-c[1]+3,q.p[2]-c[2]];q.v=[14,4,0]}while(r.mid()[0]<38&&!r.done)r.step();return r.mid()[2]};check('Zip is drawn to a bomb and pushed off mud',pull('bomb')>.4&&pull('mud')<-.2,[pull('bomb'),pull('mud')]);
 const z=F.THINGS.mud.r*.75+.4;check('Pip slips past mud that catches the others',meet('mud','pip',z).hit===0&&meet('mud','scrap',z).hit===1);
 check('nine birds',F.BIRDS.length===9)}
{const r=new F.Run(empty([]),42,.7,'mop');let n=0;for(let i=0;i<5;i++)if(r.flap())n++;check('three flaps per flight',n===F.FLAPS,n)}
check('landmarks run from near to far',F.MARKS.every((m,i)=>!i||m.ft>F.MARKS[i-1].ft)&&F.passed(500).name==='Great Pyramid'&&F.passed(10)===null&&F.ahead(9999)===null);
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
