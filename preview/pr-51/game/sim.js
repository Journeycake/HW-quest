// Physics for the pigeon catapult test: no drawing and no page access, so it also runs in Node for tests.
// Scrap is 14 small balls held at set distances from each other, which is what makes him so floppy.
// Every launch steps at a fixed rate from the same pose, so the same aim always gives the same flight.
(function(root){
const DT=1/120,SUB=4,GRAV=10,VMAX=17,TOP=26,HOLE=1.15,PIVOT=[0,1.1,0],ARM=1.6;
const NEST={r:1.55,wall:.4,h:.75}; // inside radius, rim thickness, rim height
const CUCKOO=1.25; // the hidden cuckoo nest is a little smaller
const nestsOf=L=>[{p:L.nest,r:NEST.r,win:'nest'},...(L.cuckoo?[{p:L.cuckoo,r:CUCKOO,win:'cuckoo'}]:[])];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const len=a=>Math.hypot(a[0],a[1],a[2]);

/* ---- portals: a portal is {c:cork index, a:across, b:up} measured from the middle of that cork ---- */
function frame(L,p){const k=L.cork[p.c],r=cross(k.u,k.n);return {o:mix(mix(k.o,r,p.a),k.u,p.b),r,u:k.u,n:k.n}}
const inRange=(L,p)=>len(sub(frame(L,p).o,PIVOT))<=L.range+1e-6;
// the closest allowed spot on one cork patch: inside its edges, in reach, not on top of the other portal
function snap(L,c,a,b,other){const k=L.cork[c],ma=Math.max(0,k.hr-HOLE),mb=Math.max(0,k.hu-HOLE),fit=p=>inRange(L,p)&&!(other&&other.c===c&&Math.hypot(other.a-p.a,other.b-p.b)<HOLE*2+.1);
 const first={c,a:Math.max(-ma,Math.min(ma,a)),b:Math.max(-mb,Math.min(mb,b))};if(fit(first))return first;
 let best=null,bd=1e9;for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){const p={c,a:-ma+ma*i/8,b:-mb+mb*j/8},d=Math.hypot(p.a-a,p.b-b);if(d<bd&&fit(p)){bd=d;best=p}}return best}
// rigid move from portal f to portal g: what goes in facing one way comes out facing away from the other wall
function carry(f,g){const vec=v=>{const r=-dot(v,f.r),u=dot(v,f.u),n=-dot(v,f.n);return [g.r[0]*r+g.u[0]*u+g.n[0]*n,g.r[1]*r+g.u[1]*u+g.n[1]*n,g.r[2]*r+g.u[2]*u+g.n[2]*n]};
 return {vec,pt:p=>mix(vec(sub(p,f.o)),g.o,1)}}

/* ---- Scrap: balls in his standing pose, facing +x ---- */
const BALLS={ // position, radius, weight
 chest:[[.2,0,0],.46,3],rump:[[-.24,-.03,0],.42,3],sideL:[[0,.1,-.26],.2,1.5],sideR:[[0,.1,.26],.2,1.5],
 neck:[[.34,.45,0],.16,.4],head:[[.45,.87,0],.33,.9],
 elbowL:[[-.12,.12,-.8],.09,.3],tipL:[[-.34,.06,-1.36],.09,.2],elbowR:[[-.12,.12,.8],.09,.3],tipR:[[-.34,.06,1.36],.09,.2],
 kneeL:[[0,-.57,-.2],.07,.25],footL:[[.05,-.98,-.21],.11,.35],kneeR:[[0,-.57,.2],.07,.25],footR:[[.05,-.98,.21],.11,.35]};
const NAMES=Object.keys(BALLS),IX={};NAMES.forEach((n,i)=>IX[n]=i);
// the last number is how springy the link is: 1 is a stick, small numbers stretch and snap back like elastic
const RODS=[['chest','rump',.022],['chest','sideL',.12],['chest','sideR',.12],['rump','sideL',.12],['rump','sideR',.12],['sideL','sideR',.12],['chest','neck',.035],['neck','head',.012],
 ['sideL','elbowL',.05],['elbowL','tipL',.02],['sideR','elbowR',.05],['elbowR','tipR',.02],['sideL','kneeL',.05],['kneeL','footL',.02],['sideR','kneeR',.05],['kneeR','footR',.02]]
 .map(([a,b,k])=>[IX[a],IX[b],len(sub(BALLS[a][0],BALLS[b][0])),k]);
const WIND=[['head',2.6,0],['tipL',5,1],['tipR',5,2.3],['footL',4,3.1],['footR',4,4.2]]; // who trails, how much, and when each one flutters
const STRETCH=1.6; // no link may ever get longer than this many times its length
const KEEP=[['chest','rump',.27],['head','rump',.62],['head','chest',.5],['neck','rump',.36],['neck','chest',.3],['kneeL','chest',.4],['kneeL','rump',.4],['kneeR','chest',.4],['kneeR','rump',.4],['footL','rump',.44],['footR','rump',.44],['tipL','chest',.45],['tipR','chest',.45],['footL','footR',.2]] // closest these may get
 .map(([a,b,d])=>[IX[a],IX[b],d]);

const dirOf=(turn,angle)=>{const t=turn*Math.PI/180,a=angle*Math.PI/180;return [Math.cos(a)*Math.cos(t),Math.sin(a),Math.cos(a)*Math.sin(t)]};
const speedFor=power=>VMAX*Math.sqrt(.06+.94*power*power);
// k 0..1: the spoon swings from pulled back to letting go
function spoon(turn,angle,power,k){const t=turn*Math.PI/180,rest=Math.PI*(.93+.12*power),rel=angle*Math.PI/180+Math.PI/2,arm=rest+(rel-rest)*k,h=ARM*Math.cos(arm);
 return {arm,p:[PIVOT[0]+h*Math.cos(t),PIVOT[1]+ARM*Math.sin(arm),PIVOT[2]+h*Math.sin(t)]}}

function Sim(L,portals,turn,angle,power){
 this.L=L;this.g=L.grav||GRAV;this.nests=nestsOf(L);this.t=0;this.portals=portals.map(p=>({...p}));this.pending=[null,null];this.hits=[];this.jumps=0;this.nestT=0;this.stillT=0;this.done=null;
 const at=mix(spoon(turn,angle,power,1).p,[0,1,0],.5),d=dirOf(turn,angle),v=speedFor(power),ct=Math.cos(turn*Math.PI/180),st=Math.sin(turn*Math.PI/180);
 const spin=-(1.5+2.5*power),side=[-st,0,ct];
 this.b=NAMES.map((n,i)=>{const [q,r,m]=BALLS[n],o=[q[0]*ct-q[2]*st,q[1],q[0]*st+q[2]*ct],w=cross(side,o);
  // a lopsided tumble looks funnier than a clean one, and it is the same every time
  return {p:mix(at,o,1),v:mix(mix(v0(d,v),w,spin),cross([0,1,0],o),.8),r,w:1/m,m,hole:null}});
 this.cans=(L.cans||[]).map(c=>({p:[c[0],c[1]+.25,c[2]],v:[0,0,0],r:.25,w:1/.5,m:.5,rot:0,wake:false}));
 this.mark()}
const v0=(d,v)=>[d[0]*v,d[1]*v,d[2]*v];
Sim.prototype={
 mid(){return mix(mix([0,0,0],this.b[0].p,.5),this.b[1].p,.5)},
 vel(){return mix(mix([0,0,0],this.b[0].v,.5),this.b[1].v,.5)},
 flapping(){return this.t%1.05<.38&&len(this.vel())>4},
 frames(){return this.portals.map(p=>frame(this.L,p))},
 straddling(){return this.b.some(q=>q.hole!==null)},
 movePortal(i,p){this.pending[i]={...p}}, // if Scrap is halfway through, the move waits until he is clear
 applyMoves(){if(this.straddling())return;this.pending.forEach((p,i)=>{if(p){this.portals[i]=p;this.pending[i]=null}})},
 // once his middle is lined up with the hole, trailing wings and feet fold in instead of catching the edge
 // balls inside a portal opening pass through whatever the portal is stuck to
 mark(){if(!this.portals.length)return;const F=this.frames(),c=this.mid(),off=(p,f)=>{const d=sub(p,f.o);return Math.hypot(dot(d,f.r),dot(d,f.u))},on=F.map(f=>off(c,f)<HOLE);for(const q of this.b){
  if(q.hole!==null&&dot(sub(q.p,F[q.hole].o),F[q.hole].n)>q.r+.06)q.hole=null;
  if(q.hole===null)F.forEach((f,i)=>{const n=dot(sub(q.p,f.o),f.n);if(n<q.r+.05&&n>-.5&&off(q.p,f)<(on[i]?HOLE+.7:HOLE))q.hole=i})}},
 jump(){const i=this.b[0].hole!==null?this.b[0].hole:this.b[1].hole;if(i===null||!this.portals.length)return;
  const F=this.frames(),f=F[i],g=F[1-i],c=this.mid(),v=this.vel();if(dot(sub(c,f.o),f.n)>0||dot(v,f.n)>=0)return;
  const T=carry(f,g),o=T.vec(v),off=sub(T.pt(c),g.o),lat=mix(o,g.n,-dot(o,g.n)),flat=mix(off,g.n,-dot(off,g.n));
  // speed in is speed out, but nearly straight away from the wall, so a portal is something you can aim
  const keep=.2,sp=Math.max(4,len(v)),lk=[lat[0]*keep,lat[1]*keep,lat[2]*keep],want=mix(lk,g.n,Math.sqrt(Math.max(1,sp*sp-dot(lk,lk)))),dv=sub(want,o);
  for(const q of this.b){q.p=mix(T.pt(q.p),flat,-.6);q.v=mix(T.vec(q.v),dv,1);q.hole=dot(sub(q.p,g.o),g.n)<q.r+.06?1-i:null}
  this.jumps++;this.last={from:i,to:1-i,f,g,t:this.t}},
 // portals tug gently at a bird that is right beside them, so a near miss still goes in
 tug(h){if(!this.portals.length||this.straddling()&&this.jumps)return;const c=this.mid(),v=this.vel();for(const f of this.frames()){const d=sub(c,f.o),n=dot(d,f.n);if(n<0||n>1.7||dot(v,f.n)>1.5)continue;const lat=mix(d,f.n,-n),l=len(lat);if(l>HOLE+.75||l<.15)continue;for(const q of this.b)q.v=mix(q.v,lat,-(22*h)/l)}},
 // push a ball out of the walls and the nest; returns the direction it was pushed
 collide(q){let hit=null;
  for(const s of this.L.solids){const p=q.p,cx=Math.max(s[0],Math.min(s[3],p[0])),cy=Math.max(s[1],Math.min(s[4],p[1])),cz=Math.max(s[2],Math.min(s[5],p[2]));
   const dx=p[0]-cx,dy=p[1]-cy,dz=p[2]-cz,d2=dx*dx+dy*dy+dz*dz;if(d2>=q.r*q.r)continue;
   if(d2>1e-12){const d=Math.sqrt(d2),k=(q.r-d)/d;q.p=[p[0]+dx*k,p[1]+dy*k,p[2]+dz*k];hit=[dx/d,dy/d,dz/d]}
   else{let best=1e9,n=null;for(let a=0;a<3;a++)for(const e of [-1,1]){const g=e<0?p[a]-s[a]:s[a+3]-p[a];if(g<best){best=g;n=[0,0,0];n[a]=e}}q.p=mix(p,n,best+q.r);hit=n}if(s[6]==='hay')hit.soft=true;if(s[6]==='jelly')hit.jelly=true}
  for(const W of this.nests){const N=W.p,dx=q.p[0]-N[0],dz=q.p[2]-N[2],y=q.p[1]-N[1],rho=Math.hypot(dx,dz)||1e-6;
  if(y<NEST.h+q.r&&y>-.3&&rho<W.r+NEST.wall+q.r){ // the rim is a ring with a rounded top
   const m=W.r+NEST.wall/2,h=NEST.h-NEST.wall/2,e=rho-m,u=y-h;let nr,ny,g;
   if(u>0){g=Math.hypot(e,u)||1e-6;nr=e/g;ny=u/g}else{g=Math.abs(e);nr=e<0?-1:1;ny=0}
   const push=NEST.wall/2+q.r-g;if(push>0){const n=[nr*dx/rho,ny,nr*dz/rho];q.p=mix(q.p,n,push);hit=n;hit.nest=hit.soft=true}}}
  return hit},
 // more: keep flopping after the shot is decided, so he never freezes mid-air
 step(more){if(this.done&&!more)return;const h=DT/SUB,B=this.b;
  for(let s=0;s<SUB;s++){
   // panic flapping: the wings push off his own chest, so it never changes where he is headed
   // it comes in short bursts, one wing out of time with the other, and in between he goes completely limp
   if(this.flapping()){const f=sub(B[0].p,B[1].p),r=sub(B[3].p,B[2].p),up=cross(r,f),l=len(up)||1;
    for(const n of ['tipL','tipR','elbowL','elbowR']){const q=B[IX[n]],c=B[0],e=Math.sin(this.t*34+(n.endsWith('L')?0:1.9))*330*h/l*(n[0]==='t'?1:.5);q.v=mix(q.v,up,e);c.v=mix(c.v,up,-e*q.m/c.m)}}
   // wind: his head, wingtips and feet trail behind and flutter like laundry; the body takes the equal push back
   {const v=this.vel(),sp=len(v);if(sp>3&&!this.straddling()){const side=B[3],k=Math.min(sp,14)*h;
    for(const [n,drag,ph] of WIND){const q=B[IX[n]],w=Math.sin(this.t*(13+ph)+ph*2),across=sub(side.p,B[2].p),e=mix(mix([0,0,0],v,-drag*k/sp),n==='head'?across:[0,1,0],w*drag*k*.8);for(const c of [B[0],B[1]])c.v=mix(c.v,e,-q.m/(B[0].m+B[1].m));q.v=mix(q.v,e,1)}}}
   this.tug(h);
   for(const q of B){q.v[1]-=this.g*h;q.old=q.p;q.p=mix(q.p,q.v,h)}
   for(let it=0;it<2;it++){
    for(const [a,b,d,k] of RODS){const l=len(sub(B[a].p,B[b].p));rod(B[a],B[b],l>d*STRETCH?d*STRETCH:l+(d-l)*k)}
    for(const [a,b,d] of KEEP)if(len(sub(B[a].p,B[b].p))<d)rod(B[a],B[b],d)}
   for(const q of B){const n=q.hole===null?this.collide(q):null;const was=q.v;q.v=[(q.p[0]-q.old[0])/h,(q.p[1]-q.old[1])/h,(q.p[2]-q.old[2])/h];if(n)this.bounce(q,n,was)}
   for(const c of this.cans)this.can(c,h);
   this.t+=h;this.jump();this.applyMoves();this.mark()}
  this.rules()},
 bounce(q,n,was){const into=dot(was,n),vn=dot(q.v,n),e=n.soft?.05:n.jelly?(into<-.8?.97:0):into<-1.2?(q.r>.25?.62:.55):0;let t=mix(q.v,n,-vn);const grip=n.soft?.93:.985;t=[t[0]*grip,t[1]*grip,t[2]*grip];
  q.v=mix(t,n,Math.max(vn>0&&into<0?0:vn,-into*e));if(into<-2.2)this.hits.push({n:-into*q.m,p:q.p.slice(),on:n.nest?'nest':n.soft?'hay':n.jelly?'jelly':'solid'})},
 can(c,h){for(const q of this.b){const d=sub(c.p,q.p),l=len(d),r=c.r+q.r;if(l<r&&l>1e-6){const n=[d[0]/l,d[1]/l,d[2]/l],rel=dot(sub(c.v,q.v),n);c.p=mix(c.p,n,r-l);c.wake=true;if(rel<0){const j=-1.5*rel/(c.w+q.w);c.v=mix(c.v,n,j*c.w);q.v=mix(q.v,n,-j*q.w);if(rel<-1.5)this.hits.push({n:-rel,p:c.p.slice(),on:'can'})}}}
  if(!c.wake)return;c.v[1]-=this.g*h;const was=c.v;c.p=mix(c.p,c.v,h);c.hole=null;const n=this.collide(c);if(n){const vn=dot(was,n),t=mix(was,n,-vn);c.v=mix([t[0]*.985,t[1]*.985,t[2]*.985],n,vn<-.8?-vn*.45:0);if(vn<-2)this.hits.push({n:-vn,p:c.p.slice(),on:'can'})}c.rot+=len(c.v)*h*2.5},
 rules(){let v=this.vel(),sp=len(v);
  if(sp>TOP)for(const q of this.b)q.v=mix(q.v,v,TOP/sp-1);
  const c=this.mid(),W=this.nests.find(({p:N,r})=>Math.hypot(c[0]-N[0],c[2]-N[2])<r&&c[1]>N[1]&&c[1]<N[1]+1.15),inside=!!W;
  // straw is soft: once he is down inside the nest it slows him instead of bouncing him out
  for(const q of this.b){const k=inside?.92:sp<2?.993:.9997,d=inside?[0,0,0]:v;q.v=[d[0]+(q.v[0]-d[0])*k,d[1]+(q.v[1]-d[1])*k,d[2]+(q.v[2]-d[2])*k]}
  sp=len(this.vel());this.nestT=inside&&sp<2.5?this.nestT+DT:0;this.stillT=sp<.6?this.stillT+DT:0;
  if(this.done)return;
  if(this.nestT>.35)this.done=W.win;else if(c[1]<-10)this.done='gone';else if(this.stillT>.6)this.done='still';else if(this.t>(this.L.maxT||40))this.done='time'}
};
function rod(A,B,d){const x=B.p[0]-A.p[0],y=B.p[1]-A.p[1],z=B.p[2]-A.p[2],l=Math.hypot(x,y,z)||1e-6,k=(l-d)/l/(A.w+B.w),a=k*A.w,b=k*B.w;
 A.p=[A.p[0]+x*a,A.p[1]+y*a,A.p[2]+z*a];B.p=[B.p[0]-x*b,B.p[1]-y*b,B.p[2]-z*b]}
const api={Sim,frame,snap,inRange,carry,spoon,dirOf,speedFor,BALLS,NAMES,IX,DT,HOLE,PIVOT,ARM,NEST,CUCKOO,GRAV,v3:{dot,sub,cross,mix,len}};
if(typeof module!=='undefined')module.exports=api;else root.SIM=api;
})(this);
