// Flip Tide's swimming and scoring, without a browser. Run: node tests/dolphin-sim-test.js
const S=require('../dolphin/swim.js');let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
// a made-up player: dives, swims up, turns over as often as the leap allows (skill 0 to 1) and lets go in time
function play(seed,skill,o={}){const g=new S.Swim(seed);let n=0,plan=0,dir=1,down=true,was=false;const R=()=>{const x=Math.sin(seed*99+n++*7.7)*1e4;return x-Math.floor(x)},kinds={};
 while(!g.done&&g.t<200){if(g.air){if(!was){was=true;plan=Math.floor((2*g.v[1]/S.GRAV-.35)*7.4/6.283*skill);dir=o.dir||(R()<.5?1:-1)}g.turn=o.stiff?1:plan>0&&Math.abs(g.rel)<plan*6.283-.35?dir:0;down=true}
  else{was=false;const up=Math.cos(g.a)>=0?1:-1,go=w=>Math.max(-1,Math.min(1,(w-Math.asin(Math.sin(g.a)))*3))*up;if(down){g.turn=go(-1.1);if(g.p[1]<-9-g.s*.35)down=false}else g.turn=go(.95+.2*skill)}
  g.lean=o.lean||0;g.step();for(const e of g.events)if(e.on==='land')kinds[e.how]=(kinds[e.how]||0)+1;if(!o.keep)g.events.length=0}
 return {g,kinds,score:g.score}}
const avg=k=>[1,2,3,4,5,6].map(s=>play(s,k).score).reduce((a,b)=>a+b)/6,A=[0,.5,.8,1].map(avg);console.log('     average score with no flips, single, double and triple flips:',A.map(Math.round).join(', '));
check('more flips score more',A[0]<A[1]&&A[1]<A[2]&&A[2]<A[3],A);
{const a=play(3,.8),b=play(3,.8);check('the same moves always give the same score',a.score===b.score&&a.g.p[0]===b.g.p[0])}
{const {g}=play(2,1);check('a round lasts two minutes, plus the end of the last leap',g.t>=120&&g.t<125,g.t)}
{const g=new S.Swim(1);let low=9;while(!g.done){g.step();low=Math.min(low,g.p[1])}check('with no hands on it he just swims, and stays off the sea bed',g.score===0&&low>=S.BED,[g.score,low])}
const leap=(up,s,ctl)=>{const g=new S.Swim(1);g.p=[0,-2,0];g.a=up;g.s=s;g.v=[Math.cos(up)*s,Math.sin(up)*s];let e=null,n=0;while(!e&&n++<2000){g.turn=g.air?ctl(g):0;g.step();e=g.events.find(e=>e.on==='land'||e.on==='hop')}return {e,g}};
{const {e,g}=leap(1.1,26,()=>0);check('letting him fall lands nose first, and he goes in faster',e.how==='perfect'&&e.n===0&&g.s>26,[e,g.s])}
for(const [d,name] of [[1,'back'],[-1,'front']]){const {e,g}=leap(1.2,26,g=>Math.abs(g.rel)<5.6?d:0);check(`one ${name} flip, let go in time: clean, 100 points and the height`,e.clean&&e.n===1&&e.back===(d>0)&&e.pts===100+Math.round(e.ft)&&g.chain===2,e)}
{const {e,g}=leap(1.2,26,g=>Math.abs(g.rel)<2.6?1:0);check('half a flip is a belly flop: slow, and the chain is gone',e.how==='flop'&&!e.clean&&g.chain===1&&g.s<14,[e,g.s])}
{const {e}=leap(.25,15,()=>0);check('a little hop changes nothing',e.on==='hop',e)}
{let bad=0,n=0;const g=new S.Swim(5);let k=0;while(!g.done){g.turn=Math.sin(g.t*2.3+k)>.2?1:Math.sin(g.t*1.7)>.4?-1:0;const L=g.air&&g.landing();if(L&&L.t<.25&&L.t>.12&&L.good&&!g.look){g.look=true;g.free=true}if(g.free)g.turn=0;g.step();for(const e of g.events)if(e.on==='land'){if(g.free){n++;if(!e.clean)bad++}g.free=g.look=false;k+=.7}g.events.length=0}check('letting go while the ring is gold always lands him clean',n>5&&!bad,[n,bad])}
{const g=play(4,.8,{lean:.4}).g;check('leaning swings him round, for a view in full 3D',Math.abs(g.p[2])>3&&Math.abs(g.yaw)>1,[g.p,g.yaw]);check('without it he stays in his lane',play(4,.8).g.p[2]===0)}
{let ok=true;for(let i=1;i<=300;i++){const g=new S.Swim(i);let n=0,s=i;const R=()=>(s=(s*16807)%2147483647)/2147483647;while(!g.done&&n++<20000){if(R()<.02)g.turn=R()*2-1;if(R()<.02)g.lean=R()*2-1;if(R()<.01)g.turn=0;g.step();if(!Number.isFinite(g.p[0]+g.p[1]+g.p[2]+g.score+g.s)||g.p[1]<S.BED-.5||g.s>S.TOP)ok=false}if(!g.done)ok=false}check('300 wild players: nothing breaks and every round ends',ok)}
{const c=[...Array(200)].map((_,i)=>S.chunk(7,i+1)).map(c=>c.hoop.y),f=[...Array(200)].flatMap((_,i)=>S.chunk(7,i+1).fish);check('hoops hang within reach, fish swim in the water',Math.min(...c)>=4&&Math.max(...c)<=21&&f.every(f=>f.y<=-3&&f.y>=-24),[Math.min(...c),Math.max(...c)])}
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
