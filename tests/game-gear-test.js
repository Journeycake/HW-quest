// Pigeon catapult game: what each upgrade does, and that basic gear is untouched. No browser needed.
// Whether levels can still be won with upgrades is checked by game-sim-test.js and game-worlds-test.js, given the upgrade names.
const S=require('../game/sim.js'),ALL=require('../game/levels.js');
let pass=0,fail=0;const check=(name,ok,info)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++};
const EVERY=S.UPGRADES,BIRDS=Object.keys(S.BIRDS),P=a=>(a||[]).map(([c,a,b])=>({c,a,b}));
const fly=(L,turn,angle,power,bird,p)=>{const s=new S.Sim(L,p||P(L.portals),turn,angle,power,bird);while(!s.done&&s.t<16)s.step();return s},where=s=>JSON.stringify([s.t,s.done,s.b.map(q=>q.p)]);
{const bad=[];for(const l of ALL)for(const bird of BIRDS)for(const g of [[],['power'],['dots']])if(where(fly(l,5,50,.7,bird))!==where(fly(S.equip(l,g),5,50,.7,bird)))bad.push([l.id,bird,g]);check('basic gear, a stronger catapult and longer aiming dots never change a shot that was already possible',!bad.length,bad)}
{const before=JSON.stringify(ALL);ALL.forEach(l=>S.equip(l,EVERY));check('putting upgrades on never changes the level itself',JSON.stringify(ALL)===before)}
{const L={solids:[[-50,-5,-50,200,0,50,'roof']],nest:[150,0,45]},far=(g,p)=>{const s=new S.Sim(S.equip(L,g),[],0,45,p);let x=0;while(!s.done&&!x){s.step();if(s.t>.3&&s.mid()[1]<1)x=s.mid()[0]}return x};
 const a=far([],1),b=far(['power'],S.GEAR.power.v);check('the stronger catapult throws at least 30% farther at full power',b>a*1.3&&b<a*2,[a,b]);
 const up=(g,b)=>{const s=new S.Sim(S.equip(L,g),[],0,60,.8,b);let down=false,top=0;while(!s.done&&s.t<20){s.step();const y=s.mid()[1];if(!down)down=s.t>.5&&y<1.2&&s.vel()[1]>0;else top=Math.max(top,y)}return top-.6};
 const o=BIRDS.map(b=>[b,up([],b),up(['bounce'],b)]);check('the bouncier bird springs higher, whichever bird it is, but not wildly',o.every(([,x,y])=>y>x+.4&&y<6.5),o)}
{const bad=[];let n=0;for(const l of ALL){const L=S.equip(l,EVERY);for(const c of L.cork)if(c.hr<L.hole||c.hu<L.hole)bad.push([l.id,'cork too small']);
  const ps=P(L.portals).reduce((o,p)=>[...o,S.snap(L,p.c,p.a,p.b,o[0])],[]);if(ps.some(p=>!p))bad.push([l.id,'no room']);else if(ps.length===2&&ps[0].c===ps[1].c&&Math.hypot(ps[0].a-ps[1].a,ps[0].b-ps[1].b)<L.hole*2)bad.push([l.id,'overlap']);n+=ps.length}
 check('bigger portals fit on every cork patch, apart from each other',!bad.length&&n>30,[n,bad])}
{const bad=[];for(const l of ALL){const L=S.equip(l,['nest']);for(const c of L.cans){const q=S.thing(c),r=Math.hypot(q.p[0]-l.nest[0],q.p[2]-l.nest[2]);if(q.kind!=='pane'&&r<L.nestR+.3&&c[1]<l.nest[1]+.7&&q.p[1]+q.r>l.nest[1])bad.push([l.id,'inside',...c]);
   const under=l.solids.some(s=>Math.abs(s[4]-c[1])<.06&&q.p[0]>s[0]-.05&&q.p[0]<s[3]+.05&&q.p[2]>s[2]-.05&&q.p[2]<s[5]+.05)||L.cans.some(d=>d!==c&&d[1]<c[1]&&Math.hypot(d[0]-c[0],d[2]-c[2])<.8&&c[1]-d[1]<1.05);
   if(q.kind!=='pane'&&!under&&!(l.secret&&q.kind==='small'))bad.push([l.id,'floating',...c])}if(L.cans.length<l.cans.length/2)bad.push([l.id,'lost too many',l.cans.length-L.cans.length])}
 check('nothing sits in the bigger nest, and nothing is left hanging in mid-air',!bad.length,bad)}
{const at=id=>ALL.find(l=>l.id===id);
 const N=S.equip(at('w1-2'),EVERY);check('the hidden nest stays its own size',new S.Sim(N,[],0,45,.5).nests.map(n=>n.r).join()===[S.GEAR.nest.v,S.CUCKOO].join())}
// each bird's own upgrade: stronger than his usual quirk, only for him, and never pulls anyone apart
{const flat={solids:[[-50,-5,-50,200,0,50,'roof']],nest:[150,0,45]},two=(b,f)=>[f(S.equip(flat,[]),b),f(S.equip(flat,[b]),b)],go=(L,b,a,q,each)=>{const s=new S.Sim(L,[],0,a,q,b);while(!s.done&&s.t<40){s.step();if(each)each(s)}return s};
 check('every bird has a named upgrade of his own',BIRDS.every(b=>S.QUIRK[b]&&S.BIRDS[b].more)&&Object.keys(S.QUIRK).length===BIRDS.length);
 {const bad=[];for(const l of ALL.slice(0,7))for(const b of BIRDS)if(where(fly(l,5,50,.7,b))!==where(fly(S.equip(l,Object.keys(S.QUIRK).filter(k=>k!==b)),5,50,.7,b)))bad.push([l.id,b]);check('one bird\'s upgrade never changes another bird',!bad.length,bad)}
 {const near=n=>({solids:[[-50,-5,-50,200,0,50,'roof']],nest:[n,0,0]}),rest=go(S.equip(flat,[]),'scrap',45,.6).mid()[0],stop=(n,g)=>{const s=go(S.equip(near(n),g),'scrap',45,.6);return [Math.abs(s.mid()[0]-n),s.huffs,s.done]},a=stop(rest+4,[]),b=stop(rest+4,['scrap']);check('Scrap stamps three times and ends up nearer to the nest, or in it',a[1]===2&&b[1]>=1&&b[0]<a[0]-.8,[a,b]);
  const c=go(S.equip(flat,['scrap']),'scrap',45,.6);check('but far from the nest he only stamps on the spot',c.huffs===3&&Math.abs(c.mid()[0]-rest)<1.5,[c.huffs,c.mid()[0],rest])}
 {const [x,y]=two('mop',(L,b)=>{let down=false,top=0;go(L,b,60,.8,s=>{const y=s.mid()[1];if(!down)down=s.t>.5&&y<1.2&&s.vel()[1]>0;else top=Math.max(top,y)});return top});check('Mop bounces higher still, but not wildly',y>x*1.2&&y<7,[x,y])}
 {const [x,y]=two('dumpling',(L,b)=>{const s=go(L,b,60,.8);return [s.mid()[0],s.done]});check('Dumpling rolls farther, and still stops by himself',y[0]>x[0]+3&&y[1]==='still',[x,y])}
 {const [x,y]=two('duchess',(L,b)=>{let top=0,down=0;go(L,b,60,.8,s=>{if(!top&&s.t>.2&&s.vel()[1]<0)top=s.t;if(top&&!down&&s.mid()[1]<1.3)down=s.t});return down-top});check('Duchess floats down slower still',y>x*1.1,[x,y])}
 {const L={solids:[[20,-9,-9,21,20,9,'roof']],nest:[45,0,45],range:40,cork:[{o:[20,6,0],n:[-1,0,0],u:[0,1,0],hr:6,hu:6}]},n=two('zip',(_,b)=>0)&&[[],['zip']].map(g=>{let n=0;for(let t=0;t<=16;t+=.5){const s=new S.Sim(S.equip(L,g),P([[0,0,0],[0,-4,3]]),t,45,.95,'zip');while(!s.done&&s.t<4&&!s.jumps)s.step();if(s.jumps)n++}return n});check('a portal catches Zip from farther away still',n[1]>n[0],n)}
 {const n=[[],['noodle']].map(g=>{let n=0;for(let q=.4;q<=1;q+=.04)for(let a=20;a<=76;a+=8)for(const [l,t] of [[ALL[0],0],[ALL[1],0]])if(fly(S.equip(l,g),t,a,q,'noodle').hooked)n++;return n});check('Noodle hooks the nest more often',n[1]>n[0]*1.2,n)}
 {const L={solids:[[-50,-5,-50,90,0,50,'roof'],[9,0,-20,10,30,-.6,'roof'],[9,0,.6,10,30,20,'roof']],nest:[80,0,45]},n=[[],['pip']].map(g=>{let n=0;for(let t=-7;t<=7;t+=.5)for(const a of [25,35,45]){const s=new S.Sim(S.equip(L,g),[],t,a,.8,'pip');while(!s.done&&s.t<4&&s.mid()[0]<10.6)s.step();if(s.mid()[0]>=10.6)n++}return n});check('Pip slips through a narrow gap more often still',n[1]>n[0],n)}
 {const [x,y]=two('boots',(L,b)=>{let at=0;const s=go(L,b,45,.7,s=>{if(!at&&s.touched)at=s.mid()[0]});return s.mid()[0]-at});check('Boots slides less still',y<x*.8,[x,y])}
 {const [x,y]=two('major',(L,b)=>{let at=0;const s=go(L,b,45,.7,s=>{if(!at&&s.touched)at=s.mid()[0]});return [s.puffed,at]});check('Major puffs twice and flies farther',x[0]===1&&y[0]===2&&y[1]>x[1]+1,[x,y])}
 {let gap=0,ok=true;for(const b of BIRDS)for(const g of [[b],EVERY])for(const [t,a,q] of [[11,54,.75],[0,40,1],[-20,70,.8]]){const s=new S.Sim(S.equip(ALL[0],g),[],t,a,q,b);while(!s.done&&s.t<15){s.step();const c=s.mid();for(const o of s.b){gap=Math.max(gap,Math.hypot(...o.p.map((v,i)=>v-c[i])));ok=ok&&o.p.every(Number.isFinite)}}}check('and nothing stretches off anyone',ok&&gap<2.7,gap)}}
// the aiming dots must be the bird's own path: fly each shot for real and compare
{const bad=[];let n=0,met=0;for(const l of ALL)for(const bird of BIRDS)for(const g of [[],['dots'],EVERY])for(const [t,a,q] of [[0,45,.75],[12,65,1],[-20,30,.5]]){const L=S.equip(l,g),o=S.path(L,P(L.portals),t,a,q,bird),s=new S.Sim(L,P(L.portals),t,a,q,bird);let i=0;
  if(o.length>L.dots)bad.push([l.id,bird,'too many']);while(i<o.length&&!s.done){s.step();if(s.met()){if(i!==o.length-1)bad.push([l.id,bird,'runs on']);met++;i++;break}if(s.t>=(i+1)*.055-1e-9){n++;if(Math.hypot(...s.mid().map((v,k)=>v-o[i][k]))>1e-9)bad.push([l.id,bird,g.length,i]);i++}}if(i<o.length||s.jumps>1)bad.push([l.id,bird,'end']);
  // no dot inside a wall, or on the far side of a portal
  if(o.some(p=>L.solids.some(w=>p.every((v,k)=>v>w[k]&&v<w[k+3])))||L.portals&&P(L.portals).some(r=>{const f=S.frame(L,r);return o.some(p=>{const d=S.v3.sub(p,f.o),k=S.v3.dot(d,f.n);return k<0&&k>-.6&&Math.hypot(S.v3.dot(d,f.r),S.v3.dot(d,f.u))<S.HOLE})}))bad.push([l.id,bird,'through'])}
 check('the aiming dots are exactly where each bird flies ('+n+' dots), and end at the first wall or portal ('+met+' lines)',n>9000&&met>300&&!bad.length,bad.slice(0,8))}
console.log(`\n${pass} passed, ${fail} failed`);process.exitCode=fail?1:0;
