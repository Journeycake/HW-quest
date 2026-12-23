// Dumpling, Duchess and Zip in 3D, following the project's second set of approved concept models.
// To change their looks, edit this file only; the physics never reads it.
// Built facing +z at the concept model's size, then turned and shrunk to fit the balls in sim.js.
import * as T from './lib/three.min.js';
import {parts,face,stick,pose,spring,knock,gaze,GAPE,fuzz,V,Y,clamp} from './birds.js?v=15';
const {BIRDS}=window.SIM,SIZE=.7,A=V(),B=V(),C=V(),D=V();

/* ---- shared by the birds here ---- */
// squash: flatten along whichever of the bird's own sides faces up, so a landing always looks like a landing
const axis=V();function squash(g,d,j){const s=1-j,w=1/Math.sqrt(s);axis.set(Math.abs(d.fwd.y),Math.abs(d.up.y),Math.abs(d.right.y));axis.multiplyScalar(1/(axis.x+axis.y+axis.z));g.scale.set(w+(s-w)*axis.x,w+(s-w)*axis.y,w+(s-w)*axis.z)}
// a stubby wing sits on its wingtip ball and points away from the body
function stubs(d,wings){['L','R'].forEach((k,i)=>{const g=wings[i].g,f=d.g('tip'+k);g.position.copy(f);A.subVectors(d.g('side'+k),f).normalize();B.copy(d.fwd).addScaledVector(A,-d.fwd.dot(A));if(B.lengthSq()<1e-3)B.copy(d.up);B.normalize();C.copy(d.up).addScaledVector(B,-d.up.dot(B)).normalize();face(g,B,C,D.crossVectors(B,C))})}
// many copies of one shape in one go, which keeps an iPad quick
function many(p,geo,mat,n){const m=new T.InstancedMesh(geo,mat,n);m.castShadow=true;m.frustumCulled=false;p.add(m);return m}
const EGG=new T.SphereGeometry(1,16,12);

/* ---- Dumpling: a steamed bun with a beak, fast asleep ---- */
function makeDumpling(plane){const {root,mat,orb,group,part,eye,beak,legs}=parts(plane),K=BIRDS.dumpling,DO='#f6e7c8',DARK='#e3c898';
 const body=part(.64),g=body.in_;orb(g,DO,0,0,0,1.12,.98,1.05);orb(g,'#fbf0d8',0,-.14,.14,.9,.78,.95);
 const twist=group(g,0,.9,0);for(let i=0;i<9;i++){const h=group(twist);h.rotation.y=i/9*Math.PI*2;const f=orb(h,i%2?DO:'#efdcb6',.16,0,0,.24,.075,.1);f.rotation.set(0,.5,-.42)}orb(twist,DO,0,.12,0,.13,.15,.13);const knot=orb(twist,DARK,.05,.27,0,.07,.12,.07);knot.rotation.z=-.5;
 const eyes=[-1,1].map(q=>{orb(g,'#f4a48c',q*.58,-.02,.84,.13,.08,.05);const e=eye(g,q*.33,.27,.82,.23,-q*.1,-.35,.42,[.6,DARK,-q*.1]);e.wake=.2;return e}),bk=beak(g,0,.05,.98,.42,'#f0932b',.1);
 const tail=group(g,0,-.2,-.92);[-.3,0,.3].forEach(a=>{const h=group(tail);h.rotation.set(-.2,a,0);orb(h,DARK,0,0,-.25,.09,.036,.3)});
 const wings=[-1,1].map(q=>{const w=part(.64),i=w.in_;orb(i,DARK,-q*.06,0,0,.1,.33,.24).rotation.z=q*.15;for(let f=0;f<3;f++){const x=orb(i,'#cfae78',0,-.22+f*.05,-.02-f*.09,.055,.19,.08);x.rotation.x=.3+f*.22}return w}),lg=legs('#f0742a');
 const d=pose(K.ix,K.names.length),bump=knock(),see=gaze(),jelly=spring(150,5,.3),flop=spring(80,3.5,1);
 function update(balls,mood,t,vel,dt){d.read(balls);const s=Math.min(dt,.03),[n]=bump(vel);if(n>1.2){jelly.v+=n*.65;flop.v+=n*(Math.sin(t*37)>0?1.3:-1.3)}
  body.g.position.copy(d.mid);face(body.g,d.fwd,d.up,d.right);const calm=mood==='calm'||mood==='smug',snore=calm?Math.sin(t*1.6)*.02:0;squash(body.g,d,jelly.step(s)-snore);
  const w=flop.step(s);twist.rotation.z=w*.5;tail.rotation.x=w*.5;stubs(d,wings);d.legs(lg,.42);root.updateWorldMatrix(true,true);see(eyes,g,mood,t,vel,dt);
  const o=GAPE[mood]*.8+(calm?.08+snore*4:0);bk.up.rotation.x=.1-o*.4;bk.lo.rotation.x=bk.open+o}
 return {root,update}}

/* ---- Duchess: a white fantail, chin up ---- */
function makeDuchess(plane){const {root,mat,add,orb,group,part,eye,beak,legs}=parts(plane),K=BIRDS.duchess,W='#fbf7f4',L='#b79be0',DK='#8a6cc4';
 const body=part(),b=body.in_;orb(b,W,0,0,0,.6,.62,.68);orb(b,'#efe6f7',0,-.02,.17,.47,.48,.55);
 // the fan: 13 feathers of three pieces each. It folds as she climbs and opens as she falls
 const F=13,fan=part(),plumes=many(fan.in_,EGG,mat('#fefefe',.8),F*3),o=new T.Object3D(),q=new T.Quaternion(),turn=V(0,0,1),PIECE=[[.98,0,.2,.62,.035,W],[1.32,.012,.15,.26,.035,L],[1.38,.03,.07,.12,.03,DK]];
 for(let i=0;i<F;i++)PIECE.forEach((p,j)=>plumes.setColorAt(i*3+j,new T.Color(p[5])));
 const spread=k=>{for(let i=0;i<F;i++){const a=(i-6)*.235*k,s=Math.sin(a),c=Math.cos(a);q.setFromAxisAngle(turn,-a);PIECE.forEach(([y,z,x1,y1,z1],j)=>{o.position.set(s*y,c*y,z-.02*Math.abs(i-6)*(i%2?1:.6));o.quaternion.copy(q);o.scale.set(x1,y1,z1);o.updateMatrix();plumes.setMatrixAt(i*3+j,o.matrix)})}plumes.instanceMatrix.needsUpdate=true};
 const throat=add(new T.CylinderGeometry(.185,.23,1,18),mat(W),root),collar=part();
 const ruff=(y,rad,len,wid,c,out)=>{const n=16,m=many(collar.in_,EGG,mat(c),n),h=new T.Object3D(),f=new T.Object3D();h.add(f);f.position.set(0,-len*.55,rad);f.scale.set(wid,len,.055);f.rotation.x=-out;h.position.y=y;for(let i=0;i<n;i++){h.rotation.y=i/n*Math.PI*2;h.updateMatrixWorld(true);m.setMatrixAt(i,f.matrixWorld)}};ruff(0,.33,.17,.11,L,.55);ruff(.08,.29,.14,.1,'#d9c8f2',.6);
 const head=part(),h=group(head.in_);h.rotation.x=-.2;orb(h,W,0,0,0,.4,.38,.39);
 const lash=(a,z)=>{const P=V(...a),Q=V(...z),m=orb(h,'#3a2b55',0,0,0,.016,P.distanceTo(Q)/2+.008,.016);m.position.copy(P).lerp(Q,.5);m.quaternion.setFromUnitVectors(Y,Q.sub(P).normalize())};
 const eyes=[-1,1].map(s=>{for(let i=0;i<3;i++)lash([s*(.25+i*.045),.08+i*.045,.44-i*.035],[s*(.36+i*.06),.13+i*.085,.47-i*.05]);const e=eye(h,s*.18,.05,.3,.17,-s*.1,-.3,.5,[.52,L,-s*.12]);e.wake=.25;return e}),bk=beak(h,0,-.1,.34,.36,'#f3a03a',.02);
 const crest=group(h,0,.34,0);[-.3,0,.3].forEach(a=>{const f=orb(crest,a?W:L,a*.35,.13,-.02,.045,.17,.04);f.rotation.z=-a*1.6;orb(crest,DK,a*.72,.3-Math.abs(a)*.16,-.02,.05)});
 const wings=[-1,1].map(s=>{const w=part(),i=w.in_;orb(i,'#ece4f3',0,-.32,0,.09,.4,.24);for(let f=0;f<3;f++){const x=orb(i,L,.02*s,-.58+f*.05,-.02-f*.09,.055,.2,.08);x.rotation.x=.3+f*.22}return w}),lg=legs('#e2808f');
 const d=pose(K.ix,K.names.length),bump=knock(),see=gaze(),wag=spring(120,5,.6),whip=spring(120,5,1);let open=1;const hu=V(),hf=V(),hr=V(),p=V(),r=V();
 function update(balls,mood,t,vel,dt){d.read(balls);const s=Math.min(dt,.03),[n,up]=bump(vel),calm=mood==='calm'||mood==='smug'||mood==='dizzy';if(n>1.2){wag.v+=up*2;whip.v+=up*3}
  body.g.position.copy(d.mid);face(body.g,d.fwd,d.up,d.right);{const l=clamp(d.g('chest').distanceTo(d.g('rump'))/.3705,.72,1.25);body.g.scale.set(l,1/Math.sqrt(l),1/Math.sqrt(l))}
  open+=((calm||vel[1]<-1.5?1:.34)-open)*Math.min(1,dt*9);spread(open+wag.step(s)*.25);
  // the fan stands on her rump and leans to wherever her tail ball has got to
  p.copy(d.mid).addScaledVector(d.fwd,-.29);A.subVectors(d.g('tail'),p).normalize();B.copy(d.right).addScaledVector(A,-d.right.dot(A));if(B.lengthSq()<1e-3)B.copy(d.up);B.normalize();fan.g.position.copy(p);face(fan.g,C.crossVectors(A,B),A,B);
  hu.subVectors(d.g('head'),d.g('neck')).normalize();hf.copy(d.fwd).addScaledVector(hu,-d.fwd.dot(hu));if(hf.lengthSq()<.02)hf.copy(d.up).negate().addScaledVector(hu,d.up.dot(hu));hf.normalize();hr.crossVectors(hf,hu);
  head.g.position.copy(d.g('head'));face(head.g,hf,hu,hr);p.copy(d.mid).addScaledVector(d.up,.2).addScaledVector(d.fwd,.1);r.copy(d.g('head')).addScaledVector(hu,-.1);stick(throat,p,r);{const thin=clamp(Math.sqrt(.55/Math.max(.1,throat.scale.y)),.7,1.1);throat.scale.x=throat.scale.z=thin}
  collar.g.position.copy(d.g('neck'));A.copy(hu).add(d.up).normalize();B.copy(d.fwd).addScaledVector(A,-d.fwd.dot(A));if(B.lengthSq()<1e-3)B.copy(hf);B.normalize();face(collar.g,B,A,C.crossVectors(B,A));
  crest.rotation.x=whip.step(s);
  ['L','R'].forEach((k,i)=>{const w=wings[i],f=d.g('tip'+k);C.copy(d.g('side'+k)).addScaledVector(d.right,i?.12:-.12);A.subVectors(C,f).normalize();B.copy(d.fwd).addScaledVector(A,-d.fwd.dot(A));if(B.lengthSq()<1e-3)B.copy(d.up);B.normalize();w.g.position.copy(C).lerp(d.g('elbow'+k),.15);face(w.g,B,A,D.crossVectors(B,A))});
  d.legs(lg,.22);root.updateWorldMatrix(true,true);see(eyes,h,mood,t,vel,dt);
  const g=GAPE[mood]+(mood==='fly'?.1*Math.sin(t*20):0);bk.up.rotation.x=.1-g*.5;bk.lo.rotation.x=bk.open+g}
 return {root,update}}

/* ---- Zip: every feather on end ---- */
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function makeZip(plane){const {root,mat,add,orb,group,part,eye,beak,legs}=parts(plane),K=BIRDS.zip,C1='#8d55d6',DK='#6a35b4';
 const body=part(),g=body.in_,skin=v=>v.z>0&&(v.x/.55)**2+((v.y-.12)/.45)**2<1;orb(g,'#7a42c6',0,0,0,.72,.72,.72,1);fuzz(g,mat('#ffffff',1),1900,0,0,0,.68,.26,.055,'#9a63e2',DK,skin);
 const spots=[];for(let i=0;i<64;i++){const y=1-2*(i+.5)/64,r=Math.sqrt(1-y*y),t=i*2.39996,v=V(Math.cos(t)*r,y,Math.sin(t)*r);if(!(skin(v)||v.z>.55&&v.y>-.5&&Math.abs(v.x)<.6))spots.push({v,i,at:rnd()*6,long:.5+rnd()*.34,q:new T.Quaternion().setFromUnitVectors(Y,v.clone().add(V((rnd()-.5)*.35,.12,(rnd()-.5)*.35)).normalize())})}
 const spikes=many(g,new T.ConeGeometry(.055,1,7),mat('#fefefe',.75),spots.length),o=new T.Object3D();spots.forEach((s,k)=>spikes.setColorAt(k,new T.Color(s.i%5?(s.i%2?'#a873ee':C1):'#ffe45c')));
 // they shiver all the time, and jump out at every bump and every portal
 const bristle=(t,k)=>{spots.forEach((s,i)=>{o.position.copy(s.v).multiplyScalar(.98+k*.2+Math.sin(t*9+s.at)*.018);o.quaternion.copy(s.q);o.scale.set(1,s.long*(1+k*.5),1);o.updateMatrix();spikes.setMatrixAt(i,o.matrix)});spikes.instanceMatrix.needsUpdate=true};
 orb(g,'#b98af2',0,.05,.36,.48,.4,.42,1);const eyes=[eye(g,-.24,.2,.7,.27,.05,.05,.26),eye(g,.25,.16,.72,.2,-.05,.05,.62)],ring=add(new T.TorusGeometry(.15,.016,10,30),mat('#15201c',.2),g);ring.position.set(-.24,.2,.905);
 const bk=beak(g,0,-.12,.72,.46,'#ffb52e',.3),wings=[-1,1].map(q=>{const w=part();[-.5,0,.5].forEach((a,i)=>{orb(w.in_,i===1?C1:DK,-q*.02,a*.34,0,.28,.06,.1).rotation.z=q*a*.9});return w}),lg=legs('#f58a1f');
 const d=pose(K.ix,K.names.length),bump=knock(),see=gaze(),jelly=spring(220,6,.25),zap=spring(60,7,1);
 function update(balls,mood,t,vel,dt){d.read(balls);const s=Math.min(dt,.03),[n]=bump(vel);if(n>1.2){jelly.v+=n*.6;zap.v+=n*1.6}
  body.g.position.copy(d.mid);face(body.g,d.fwd,d.up,d.right);squash(body.g,d,jelly.step(s)+Math.sin(t*31)*.004);bristle(t,Math.abs(zap.step(s))+(mood==='fly'?.12:0));
  stubs(d,wings);d.legs(lg,.4);root.updateWorldMatrix(true,true);ring.visible=mood!=='dizzy';see(eyes,g,mood,t,vel,dt);
  const o_=GAPE[mood]*.9+(mood==='fly'?.1*Math.sin(t*24):0);bk.up.rotation.x=.1-o_*.5;bk.lo.rotation.x=bk.open+o_}
 return {root,update}}
export const MAKE={dumpling:makeDumpling,duchess:makeDuchess,zip:makeZip};
