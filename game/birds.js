// Noodle and Mop in 3D, following the project's approved concept model. Scrap is in pigeon.js, the later birds are in birds2.js and share the parts below.
// To change their looks, edit this file only; the physics never reads it.
// Both are built facing +z at the concept model's size, then turned and shrunk to fit the balls in sim.js.
import * as T from './lib/three.min.js';
import {kit,makePigeon} from './pigeon.js?v=15';
const {BIRDS}=window.SIM,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1,0),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SIZE=.7; // concept units to metres
const shell=k=>{const q=[];for(let i=0;i<=18;i++){const t=i/18;q.push(new T.Vector2(.5*Math.pow(1-t,.58),t*k))}return new T.LatheGeometry(q,28).rotateX(Math.PI/2)};
const BEAK=shell(1.05),JAW=shell(.85),BONE=new T.CylinderGeometry(.05,.045,1,8).translate(0,.5,0);

/* ---- parts both birds share ---- */
export function parts(plane){const k=kit(plane),{root,mat,add,orb,group}=k;
 // a group that follows the physics (x forward) holding one drawn the concept's way (z forward)
 const part=s=>{const g=group(root),in_=group(g);in_.rotation.y=Math.PI/2;in_.scale.setScalar(s||SIZE);return {g,in_}};
 const eye=(p,x,y,z,r,px,py,pr,lid)=>{const g=group(p,x,y,z);orb(g,'#ffffff',0,0,0,r,r,r*.8,.25);const pu=group(g);orb(pu,'#15201c',0,0,r*.62,r*pr,r*pr,r*.3,.15);orb(pu,'#ffffff',-.13*r,.16*r,r*.86,r*.12,r*.12,r*.12,.2);
  const sw=add(new T.TorusGeometry(r*.5,r*.1,6,18,5),mat('#15201c',.15),g);sw.position.z=r*.86;
  let shut=null;if(lid){shut=add(new T.SphereGeometry(1.08,24,12,0,Math.PI*2,0,Math.PI*lid[0]),mat(lid[1]),g);shut.scale.set(r,r,r*.86);shut.rotation.set(.25,0,lid[2]||0)}
  return {g,pu,sw,shut,r,px:px*r,py:py*r}};
 const beak=(p,x,y,z,s,c,open)=>{const g=group(p,x,y,z),up=group(g),lo=group(g,0,-.14,0),a=add(BEAK,mat(c,.42),up),b=add(JAW,mat(c,.42),lo);a.scale.set(1.05,.62,1);b.scale.set(.86,.4,1);up.rotation.x=.1;lo.rotation.x=open+.1;[-1,1].forEach(q=>orb(up,'#a9520f',q*.16,.235,.42,.035,.02,.06,.8));g.scale.setScalar(s);return {g,up,lo,open:open+.1}};
 const legs=c=>[0,1].map(()=>{const a=add(BONE,mat(c,.6),root),b=add(BONE,mat(c,.6),root),kn=orb(root,c,0,0,0,.058,.058,.058,.6),f=group(root);[-.6,0,.6,Math.PI].forEach((r,i)=>{const L=i===3?.11:.2,t=orb(f,c,Math.cos(r)*L*.85,-.05,-Math.sin(r)*L*.85,L,.05,.058,.6);t.rotation.y=r});return {a,b,kn,f}});
 return {...k,part,eye,beak,legs}}
const M4=new T.Matrix4(),A=V(),B=V(),C=V(),Q=new T.Quaternion();
const face=(o,x,y,z)=>o.quaternion.setFromRotationMatrix(M4.makeBasis(x,y,z));
const stick=(o,p,r)=>{A.subVectors(r,p);const l=A.length()||1e-4;o.position.copy(p);o.quaternion.setFromUnitVectors(Y,A.divideScalar(l));o.scale.set(1,l,1)};
// where the body is and which way it points, worked out from the balls
function pose(ix,count){const P=Array.from({length:count},()=>V()),d={P,g:n=>P[ix[n]],mid:V(),fwd:V(1),right:V(0,0,1),up:V(0,1),
 read(balls){balls.forEach((p,i)=>P[i].fromArray(p));const g=d.g;d.fwd.subVectors(g('chest'),g('rump')).normalize();d.right.subVectors(g('sideR'),g('sideL'));d.right.addScaledVector(d.fwd,-d.right.dot(d.fwd)).normalize();d.up.crossVectors(d.right,d.fwd);d.mid.addVectors(g('chest'),g('rump')).multiplyScalar(.5)},
 legs(list,drop){['L','R'].forEach((s,i)=>{const l=list[i],k=d.g('knee'+s),f=d.g('foot'+s);C.copy(d.g('side'+s)).addScaledVector(d.up,-drop).addScaledVector(d.right,i?.05:-.05);stick(l.a,C,k);stick(l.b,k,f);l.kn.position.copy(k);
  const u=V().subVectors(k,f).normalize(),x=d.fwd.clone().addScaledVector(u,-d.fwd.dot(u));if(x.lengthSq()<.02)x.copy(d.up);x.normalize();l.f.position.copy(f);face(l.f,x,u,V().crossVectors(x,u))})}};return d}
// a wobble that is kicked by every bump and dies away
const spring=(k,c,max)=>({x:0,v:0,step(h){this.v+=(-this.x*k-this.v*c)*h;this.x=clamp(this.x+this.v*h,-max,max);return this.x}});
// how hard the bird was knocked since the last frame: total, and upwards
function knock(){let was=null;return vel=>{const r=was?[clamp(Math.hypot(vel[0]-was[0],vel[1]-was[1],vel[2]-was[2]),0,9),clamp(vel[1]-was[1],-9,9)]:[0,0];was=vel.slice();return r}}
const GAPE={ouch:.6,fly:.32,dizzy:.12,calm:0,smug:0};
// pupils: they lag behind the motion, shrink at a bump and turn into swirls when he is dizzy
function gaze(){const look=V();return (eyes,head,mood,t,vel,dt)=>{A.set(-vel[0],-vel[1],-vel[2]).multiplyScalar(.09).clampLength(0,1).applyQuaternion(Q.copy(head.getWorldQuaternion(Q)).invert());if(mood==='calm'||mood==='smug')A.set(Math.sin(t*.8)*.35,Math.sin(t*1.3)*.2,0);look.lerp(A,Math.min(1,dt*9));
 eyes.forEach((e,i)=>{const dizzy=mood==='dizzy',lim=e.r*(1-.1)*.45;e.pu.visible=!dizzy;e.sw.visible=dizzy;e.sw.rotation.z=t*6*(i?1:-1);e.pu.position.set(clamp(e.px+look.x*e.r*.3,-lim,lim),clamp(e.py+look.y*e.r*.3,-lim,lim),0);e.pu.scale.setScalar(mood==='ouch'?.72:1);if(e.shut)e.shut.rotation.x=.25-(mood==='ouch'?1.1:mood==='fly'?e.wake||0:0)})}}

/* ---- Noodle: clueless, teal, mostly neck ---- */
function makeNoodle(plane){const {root,mat,add,orb,group,part,eye,beak,legs}=parts(plane),K=BIRDS.noodle,C1='#24aca1',D='#127a75';
 const body=part(),b=body.in_;orb(b,C1,0,0,0,.52,.55,.66);orb(b,'#8fded2',0,-.05,.14,.4,.43,.56);
 const tail=group(b,0,0,-.54);for(let i=0;i<3;i++){const h=group(tail);h.rotation.set(-.2,(i-1)*.3,0);orb(h,D,0,0,-.3,.108,.045,.36)}
 // neck: one smooth bendy tube, reshaped every frame
 const N=22,S=16,tube=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((N+1)*(S+1)*3),3),nor=new T.BufferAttribute(new Float32Array((N+1)*(S+1)*3),3),idx=[];for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=i*(S+1)+j,c=a+S+1;idx.push(a,c,a+1,c,c+1,a+1)}
 tube.setAttribute('position',pos);tube.setAttribute('normal',nor);tube.setIndex(idx);const neck=add(tube,mat(C1),root);neck.frustumCulled=false;
 const rings=['#f6e3b4','#ffd257','#f6e3b4'].map(c=>add(new T.TorusGeometry(.262*SIZE,.045*SIZE,10,28),mat(c),root));
 const head=part(),h=head.in_;orb(h,C1,0,.0,.04,.36,.34,.4);
 const eyes=[-1,1].map(q=>{const e=eye(h,q*.27,.13,.12,.31,-q*.2,q<0?.06:-.04,q<0?.66:.27);e.g.rotation.y=q*.92;return e}),bk=beak(h,0,-.09,.4,.52,'#ffb52e',.12);
 const tuft=group(h,0,.28,-.05);[-.35,0,.35].forEach(a=>{const m=orb(tuft,'#168a86',a*.28,.14,0,.035,.15,.03);m.rotation.z=-a*1.6});
 const wings=[-1,1].map(q=>{const w=part(),i=w.in_,m=orb(i,'#1a948d',0,-.3,0,.09,.36,.21);for(let f=0;f<3;f++){const x=orb(i,D,.02*q,-.52+f*.05,-.02-f*.08,.05,.17,.07);x.rotation.x=.3+f*.22}return w}),lg=legs('#ff7f3f');
 const d=pose(K.ix,K.names.length),bump=knock(),see=gaze(),wag=spring(130,4,1),whip=spring(120,5,1.1);
 const pts=[V(),V(),V(),V(),V()],curve=new T.CatmullRomCurve3(pts),tan=V(),side=V(),out=V(),p=V(),hu=V(),hf=V(),hr=V();
 function update(balls,mood,t,vel,dt){d.read(balls);const s=Math.min(dt,.03),[n,up]=bump(vel);if(n>1.2){wag.v+=up*3;whip.v+=up*3}
  body.g.position.copy(d.mid);face(body.g,d.fwd,d.up,d.right);tail.rotation.x=wag.step(s);{const l=clamp(d.g('chest').distanceTo(d.g('rump'))/.3007,.7,1.25);body.g.scale.set(l,1/Math.sqrt(l),1/Math.sqrt(l))}
  pts[0].copy(d.mid).addScaledVector(d.up,.12).addScaledVector(d.fwd,.1);['neck','neck2','neck3','head'].forEach((k,i)=>pts[i+1].copy(d.g(k)));
  const long=pts.reduce((a,q,i)=>i?a+q.distanceTo(pts[i-1]):0,0),rad=.235*SIZE*clamp(Math.sqrt(1.17/long),.72,1.1);side.copy(d.right);
  for(let i=0;i<=N;i++){curve.getPoint(i/N,p);curve.getTangent(i/N,tan);side.addScaledVector(tan,-side.dot(tan));if(side.lengthSq()<1e-4)side.copy(d.fwd).addScaledVector(tan,-d.fwd.dot(tan));side.normalize();out.crossVectors(tan,side);
   for(let j=0;j<=S;j++){const a=j/S*Math.PI*2,c=Math.cos(a),e=Math.sin(a),k=i*(S+1)+j,x=side.x*c+out.x*e,y=side.y*c+out.y*e,z=side.z*c+out.z*e;pos.setXYZ(k,p.x+x*rad,p.y+y*rad,p.z+z*rad);nor.setXYZ(k,x,y,z)}}
  pos.needsUpdate=nor.needsUpdate=true;
  rings.forEach((r,i)=>{const u=.3+i*.045;curve.getPoint(u,r.position);r.quaternion.setFromUnitVectors(V(0,0,1),curve.getTangent(u,tan));r.scale.setScalar(rad/(.235*SIZE))});
  hu.subVectors(d.g('head'),d.g('neck3')).normalize();hf.copy(d.fwd).addScaledVector(hu,-d.fwd.dot(hu));if(hf.lengthSq()<.02)hf.copy(d.up).negate().addScaledVector(hu,d.up.dot(hu));hf.normalize();hr.crossVectors(hf,hu);
  head.g.position.copy(d.g('head'));face(head.g,hf,hu,hr);tuft.rotation.x=whip.step(s);
  ['L','R'].forEach((k,i)=>{const w=wings[i],e=d.g('elbow'+k),f=d.g('tip'+k);C.copy(d.g('side'+k)).addScaledVector(d.right,i?.12:-.12);out.subVectors(C,f).normalize();side.copy(d.fwd).addScaledVector(out,-d.fwd.dot(out));if(side.lengthSq()<1e-3)side.copy(d.up);side.normalize();w.g.position.copy(C).lerp(e,.15);face(w.g,side,out,tan.crossVectors(side,out))});
  d.legs(lg,.2);root.updateWorldMatrix(true,true);see(eyes,h,mood,t,vel,dt);
  const g=GAPE[mood]+(mood==='fly'?.12*Math.sin(t*20):0);bk.up.rotation.x=.1-g*.5;bk.lo.rotation.x=bk.open+g}
 return {root,update}}

/* ---- Mop: silly, red, a ball of fluff with his tongue out ---- */
const HAIR=new T.ConeGeometry(1,1,3,1,true).translate(0,.5,0);for(let i=0,n=HAIR.attributes.normal;i<n.count;i++)n.setXYZ(i,0,1,0);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
// soft down: many fine strands shaded as one round surface. The strands cast no shadow, the ball under them does
function fuzz(p,m,n,x,y,z,rad,len,wid,a,b,skip){const f=new T.InstancedMesh(HAIR,m,n),o=new T.Object3D(),c1=new T.Color(a),c2=new T.Color(b),dir=V(),q=V();let k=0;
 for(let i=0;i<n;i++){const yy=1-2*(i+.5)/n,r=Math.sqrt(1-yy*yy),t=i*2.39996;dir.set(Math.cos(t)*r,yy,Math.sin(t)*r);if(skip&&skip(dir))continue;o.position.set(x+dir.x*rad,y+dir.y*rad,z+dir.z*rad);q.set((rnd()-.5)*.22,(rnd()-.5)*.22-.05,(rnd()-.5)*.22).add(dir).normalize();o.quaternion.setFromUnitVectors(Y,q);o.scale.set(wid,len*(.88+rnd()*.18),wid);o.updateMatrix();f.setMatrixAt(k,o.matrix);
  const c=.5+.5*Math.sin(dir.x*3.1+1)*Math.cos(dir.y*2.7)*Math.cos(dir.z*3.3+.5);f.setColorAt(k++,c1.clone().lerp(c2,Math.min(1,c*.75+rnd()*.2)))}
 f.count=k;p.add(f);return f}
// one bendy strip: rooted in the mouth, lies on the lower beak, hangs over its tip
function tongue(p,m1,m2){const N=18,M=10,make=m=>{const g=new T.BufferGeometry(),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array((N+1)*(M+1)*3),3));for(let i=0;i<N;i++)for(let k=0;k<M;k++){const a=i*(M+1)+k,b=a+M+1;ix.push(a,a+1,b,b,a+1,b+1)}g.setIndex(ix);const o=new T.Mesh(g,m);o.frustumCulled=false;p.add(o);return g},a=make(m1),b=make(m2),P=V(),t=V(),X=V(),N_=V();
 const set=(g,cv,an,wd,th,lift,u0,u1)=>{const q=g.attributes.position;let n=0;for(let i=0;i<=N;i++){const f=i/N,u=u0+(u1-u0)*f,sw=an*Math.max(0,(u-.45)/.55);cv.getPoint(u,P);cv.getTangent(u,t);X.set(Math.cos(sw),Math.sin(sw),0);X.addScaledVector(t,-X.dot(t)).normalize();N_.crossVectors(t,X).normalize();const e=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(f-.72)/.28),2)));
   for(let k=0;k<=M;k++){const w=k/M*Math.PI*2,x=Math.cos(w)*wd*e*(.86+.2*f),y=Math.sin(w)*th*e+lift;q.setXYZ(n++,P.x+X.x*x+N_.x*y,P.y+X.y*x+N_.y*y,P.z+X.z*x+N_.z*y)}}q.needsUpdate=true;g.computeVertexNormals()};
 return (w,lift)=>{const an=.16+w*1.05,c=Math.cos(an),s=Math.sin(an),h=(y,z)=>V(-y*s,-.6+y*c,.79+z),cv=new T.CatmullRomCurve3([V(0,-.02,.16),V(0,-.21,.43),V(0,-.42,.67),V(0,-.6,.79),h(-.2+lift*.5,.04+lift*.5),h(-.36+lift,.01+lift)]);set(a,cv,an,.19,.045,0,0,1);set(b,cv,an,.013,.012,.042,.1,.84)}}
function makeMop(plane){const {root,mat,add,orb,group,part,eye,beak,legs}=parts(plane),K=BIRDS.mop,R1='#ff5a4c',R2='#e0353a',down=mat('#ffffff',1);
 const body=part(),b=body.in_;orb(b,'#c92a30',0,0,0,.86,.86,.86,1);fuzz(b,down,5200,0,0,0,.84,.27,.036,R1,R2,d=>d.z>0&&(d.x/.56)**2+((d.y-.14)/.44)**2<1);orb(b,'#e0453f',0,.04,.44,.56,.42,.5,1);
 const eyes=[eye(b,-.27,.27,.86,.27,.34,-.2,.42),eye(b,.27,.23,.88,.2,-.3,.28,.45)],bk=beak(b,0,-.2,.84,.82,'#ff9d2e',.5);
 const lin=add(JAW,mat('#8e2233',.7),bk.g);lin.scale.set(.7,.45,.93);lin.position.y=-.14;lin.rotation.x=.6;const lick=tongue(bk.g,mat('#ff7f9f',.45),mat('#e8648a',.55));
 const tuft=group(b,0,.98,0);fuzz(tuft,down,420,0,-.02,0,.1,.26,.03,R1,R2,d=>d.y<-.1);
 const wings=[-1,1].map(()=>{const w=part();orb(w.in_,'#a81a28',0,0,0,.16,.26,.2,1);fuzz(w.in_,down,650,0,0,0,.17,.17,.034,R2,'#b3202c');return w}),lg=legs('#f58a1f');
 const d=pose(K.ix,K.names.length),bump=knock(),see=gaze(),jelly=spring(240,6,.3),flop=spring(90,3.4,1.1),curl=spring(110,4,.35),axis=V();
 function update(balls,mood,t,vel,dt){d.read(balls);const s=Math.min(dt,.03),[n,up]=bump(vel);if(n>1.2){jelly.v+=n*.75;flop.v+=n*(Math.sin(t*37)>0?1.6:-1.6);curl.v+=Math.abs(up)*.8}
  body.g.position.copy(d.mid);face(body.g,d.fwd,d.up,d.right);
  // squash: he flattens along whichever of his own sides faces up, so a landing always looks like a landing
  const j=jelly.step(s),sq=1-j,wide=1/Math.sqrt(sq);axis.set(Math.abs(d.fwd.y),Math.abs(d.up.y),Math.abs(d.right.y));axis.multiplyScalar(1/(axis.x+axis.y+axis.z));body.g.scale.set(wide+(sq-wide)*axis.x,wide+(sq-wide)*axis.y,wide+(sq-wide)*axis.z);
  const w=flop.step(s);tuft.rotation.z=w*1.1;lick(clamp(w+(mood==='calm'?.12*Math.sin(t*1.7):0),-1.1,1.1),Math.max(0,curl.step(s)));
  ['L','R'].forEach((k,i)=>{const g=wings[i].g,f=d.g('tip'+k);g.position.copy(f);A.subVectors(d.g('side'+k),f).normalize();B.copy(d.fwd).addScaledVector(A,-d.fwd.dot(A));if(B.lengthSq()<1e-3)B.copy(d.up);B.normalize();C.crossVectors(B,A);const up=d.up.clone().addScaledVector(B,-d.up.dot(B)).normalize();face(g,B,up,C.crossVectors(B,up))});
  d.legs(lg,.5);root.updateWorldMatrix(true,true);see(eyes,b,mood,t,vel,dt);
  const g=GAPE[mood]*.5+(mood==='fly'?.08*Math.sin(t*20):0);bk.up.rotation.x=.1-g*.8}
 return {root,update}}
export const MAKE={scrap:makePigeon,noodle:makeNoodle,mop:makeMop};
export {face,stick,pose,spring,knock,gaze,GAPE,HAIR,fuzz,V,Y,clamp};
