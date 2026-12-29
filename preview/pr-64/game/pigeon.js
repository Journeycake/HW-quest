// Scrap in 3D: a disgruntled grey-green city pigeon with one head feather that never lies flat.
// Follows the project's concept model: smooth body, clean belly patch, two-layer teal collar.
// To change his look, edit this file only; the physics never reads it.
// Each frame his parts are placed on the balls that sim.js moves around.
import * as T from './lib/three.min.js';
const {IX}=window.SIM;
const V=(x,y,z)=>new T.Vector3(x,y,z),X=V(1,0,0),Y=V(0,1,0);
const C='#8aa197',D='#6c857b',WING='#7c948a',TEAL='#1f9a86';
const ball=new T.SphereGeometry(1,30,22),small=new T.SphereGeometry(1,14,10),quill=new T.SphereGeometry(1,10,8).translate(1,0,0);

// the parts every bird is made of. plane: cuts the bird off at a portal
export function kit(plane){
 const root=new T.Group(),clip=plane?[plane]:null,mats={};
 const mat=(c,r=.8)=>mats[c+r]=mats[c+r]||new T.MeshStandardMaterial({color:c,roughness:r,clippingPlanes:clip,clipShadows:true,side:clip?T.DoubleSide:T.FrontSide});
 const add=(g,m,p)=>{const o=new T.Mesh(g,m);o.castShadow=true;p.add(o);return o};
 const orb=(p,c,x,y,z,sx,sy=sx,sz=sx,r)=>{const m=add(Math.max(sx,sy,sz)>.24?ball:small,mat(c,r),p);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m};
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 return {root,mat,add,orb,group}}
export function makePigeon(plane){
 const {root,mat,add,orb,group}=kit(plane);
 /* body, facing +x */
 const body=group(root);
 orb(body,C,-.02,0,0,.63,.54,.53);orb(body,'#dbe3d3',.16,-.05,0,.48,.45,.42);
 const plume=(p,c,l,w,t)=>{const m=add(quill,mat(c),p);m.scale.set(l/2,t||.04,w);return m};
 const tail=group(body,-.5,0,0);for(let i=0;i<3;i++){const f=plume(tail,D,.62-.05*Math.abs(i-1),.12,.045);f.rotation.set(0,Math.PI+(i-1)*.3,.14)}
 /* neck: a short bendy tube under two tidy rings of rounded feathers */
 const neck=group(root);orb(neck,TEAL,0,-.01,0,.3,.17,.31);
 const ruff=(n,y,rad,len,wid,c,out)=>{for(let i=0;i<n;i++){const h=group(neck,0,y,0);h.rotation.y=i/n*Math.PI*2;const f=add(small,mat(c),h);f.position.set(rad,-len*.55,0);f.scale.set(.036,len,wid);f.rotation.z=out}};
 ruff(16,.05,.3,.13,.08,TEAL,.5);ruff(16,.11,.265,.11,.073,'#35b8a2',.6);
 const throat=add(new T.CylinderGeometry(.19,.21,1,16),mat(TEAL),root);
 /* head */
 const head=group(root),in_=group(head);
 orb(in_,C,0,0,0,.35,.33,.35);
 const shell=k=>{const q=[];for(let i=0;i<=18;i++){const t=i/18;q.push(new T.Vector2(.5*Math.pow(1-t,.58),t*k))}return new T.LatheGeometry(q,28).rotateZ(-Math.PI/2)};
 const beak=group(in_,.25,-.1,0),up=group(beak),lo=group(beak,0,-.045,0),b1=add(shell(1.05),mat('#f58a1f',.42),up),b2=add(shell(.85),mat('#ee7f17',.42),lo);
 beak.rotation.z=-.26;b1.scale.set(.37,.23,.39);b2.scale.set(.37,.15,.32);[-1,1].forEach(q=>orb(up,'#a9520f',.155,.086,q*.06,.022,.008,.013));
 const eye=(z,r,y)=>{const g=group(in_,.27,y,z);g.rotation.y=-Math.sign(z)*.35;orb(g,'#ffffff',0,0,0,r*.8,r,r,.25);const pu=group(g);orb(pu,'#15201c',r*.62,0,0,r*.3,r*.47,r*.47,.15);orb(pu,'#ffffff',r*.88,r*.17,r*.12,r*.1,r*.13,r*.13,.2);
  const lid=add(new T.SphereGeometry(1.1,18,9,0,Math.PI*2,0,Math.PI/2),mat(D),g);lid.scale.set(r*.84,r,r);const sw=add(new T.TorusGeometry(r*.5,r*.1,6,18,5),mat('#15201c',.15),g);sw.rotation.y=Math.PI/2;sw.position.x=r*.86;
  return {pu,lid,sw}};
 const eyes=[eye(-.15,.175,.06),eye(.165,.125,.04)];
 const brow=(z,y,w,t)=>{const b=orb(in_,'#4d615a',.35,y,z,.045,.033,w);b.rotation.x=t;return b},brows=[brow(-.165,.225,.15,.26),brow(.175,.205,.13,-.32)];
 const tuft=group(in_,0,.28,0),big=orb(tuft,D,-.02,.31,0,.04,.34,.065);big.rotation.z=.14;const sm=orb(tuft,C,-.06,.1,-.08,.035,.15,.05);sm.rotation.x=-.7;
 /* wings and legs */
 const wing=()=>{const u=group(root),l=group(root),pad=orb(u,WING,.26,0,0,.36,.075,.23);[0,1,2].forEach(i=>{const f=plume(l,i===1?WING:D,.7-.07*Math.abs(i-1),.13,.05);f.position.set(-.08,-.01*i,0);f.userData.a=-.24+.24*i});return {u,l,pad}};
 const wings=[wing(),wing()];wings.forEach((w,i)=>w.l.children.forEach(f=>{f.rotation.y=(i?-1:1)*f.userData.a}));
 const bone=new T.CylinderGeometry(.05,.045,1,8).translate(0,.5,0),FEET='#f0742a';
 const leg=()=>{const a=add(bone,mat(FEET,.6),root),b=add(bone,mat(FEET,.6),root),k=orb(root,FEET,0,0,0,.06,.06,.06,.6),f=group(root);[-.6,0,.6,Math.PI].forEach((r,i)=>{const L=i===3?.11:.2,t=orb(f,FEET,Math.cos(r)*L*.85,-.05,-Math.sin(r)*L*.85,L,.05,.058,.6);t.rotation.y=r});return {a,b,k,f}};
 const legs=[leg(),leg()];

 const m=new T.Matrix4(),q=new T.Quaternion(),a=V(),b=V(),c=V(),fwd=V(),right=V(),upv=V(),hip=V(),lf=V(),lu=V(),lr=V(),look=V(1,0,0),P=[];for(let i=0;i<14;i++)P.push(V());let whip=0,whipV=0,last=null,jig=0,jigV=0,wag=0,wagV=0,lastV=null;const clampS=(v,a,b)=>Math.max(a,Math.min(b,v));
 const basis=(o,x,y,z)=>{m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(m)};
 const rod=(o,p,r)=>{a.subVectors(r,p);const l=a.length()||1e-4;o.position.copy(p);o.quaternion.setFromUnitVectors(Y,a.divideScalar(l));o.scale.set(1,l,1)};
 const plank=(o,p,r)=>{a.subVectors(r,p).normalize();b.copy(upv).addScaledVector(a,-upv.dot(a));if(b.lengthSq()<1e-4)b.copy(fwd);b.normalize();c.crossVectors(a,b);o.position.copy(p);basis(o,a,b,c)};
 // balls: positions; mood: calm, fly, ouch, dizzy, smug
 function update(balls,mood,t,vel,dt){
  balls.forEach((p,i)=>P[i].fromArray(p));const g=n=>P[IX[n]];
  fwd.subVectors(g('chest'),g('rump')).normalize();right.subVectors(g('sideR'),g('sideL'));right.addScaledVector(fwd,-right.dot(fwd)).normalize();upv.crossVectors(right,fwd);
  body.position.addVectors(g('chest'),g('rump')).multiplyScalar(.5);basis(body,fwd,upv,right);
  // jelly: his body squashes with the physics, then his belly keeps wobbling and his tail keeps wagging after every bump
  {const h=Math.min(dt,.03),kick=lastV?clampS(Math.hypot(vel[0]-lastV[0],vel[1]-lastV[1],vel[2]-lastV[2]),0,9):0,up_=lastV?clampS(vel[1]-lastV[1],-9,9):0;lastV=[vel[0],vel[1],vel[2]];
   if(kick>1.2){jigV-=kick*.9;wagV+=up_*3.2}jigV+=(-jig*320-jigV*6)*h;jig=clampS(jig+jigV*h,-.3,.3);wagV+=(-wag*150-wagV*5)*h;wag=clampS(wag+wagV*h,-1.1,1.1);
   const long=clampS(1+(g('chest').distanceTo(g('rump'))/.441-1)*1.3+jig,.66,1.32),fat=1/Math.sqrt(long);body.scale.set(long,fat,fat);tail.rotation.z=wag;tail.rotation.y=wag*.4}
  lu.subVectors(g('head'),g('neck')).normalize();lf.copy(fwd).addScaledVector(lu,-fwd.dot(lu));if(lf.lengthSq()<.02)lf.copy(upv).negate();lf.normalize();lr.crossVectors(lf,lu);
  head.position.copy(g('head'));basis(head,lf,lu,lr);
  neck.position.copy(g('neck'));a.copy(lu).add(upv).normalize();b.copy(fwd).addScaledVector(a,-fwd.dot(a)).normalize();basis(neck,b,a.clone(),c.crossVectors(b,a));
  rod(throat,lr.copy(g('neck')),hip.copy(g('head')).addScaledVector(lu,-.12));{const thin=clampS(Math.sqrt(.3/Math.max(.1,throat.scale.y)),.62,1.1);throat.scale.x=throat.scale.z=thin}
  // the tall feather whips about after his head
  const hv=last?a.subVectors(g('head'),last).divideScalar(Math.max(dt,.004)).clampLength(0,20).dot(lf):0;last=(last||V()).copy(g('head'));whipV+=(-whip*140-whipV*7+hv*22)*Math.min(dt,.03);whip=Math.max(-1.2,Math.min(1.2,whip+whipV*Math.min(dt,.03)));tuft.rotation.z=whip;
  ['L','R'].forEach((s,i)=>{const w=wings[i],l=legs[i];hip.copy(g('side'+s)).addScaledVector(right,i?.18:-.18);plank(w.u,hip,g('elbow'+s));plank(w.l,g('elbow'+s),g('tip'+s));w.l.scale.x=clampS(g('elbow'+s).distanceTo(g('tip'+s))/.6,.75,1.45);
   const k=g('knee'+s),f=g('foot'+s);hip.copy(g('side'+s)).addScaledVector(upv,-.4);rod(l.a,hip,k);rod(l.b,k,f);l.k.position.copy(k);
   b.subVectors(k,f).normalize();c.copy(fwd).addScaledVector(b,-fwd.dot(b));if(c.lengthSq()<.02)c.copy(upv);c.normalize();l.f.position.copy(f);lr.crossVectors(c,b);basis(l.f,c,b,lr)});
  // face: pupils lag behind the motion, beak gapes when things go wrong, his brows shoot up
  q.copy(head.quaternion).invert();a.set(-vel[0],-vel[1],-vel[2]).multiplyScalar(.09).clampLength(0,1).applyQuaternion(q);if(mood==='calm'||mood==='smug')a.set(0,-.45+Math.sin(t*1.3)*.1,Math.sin(t*.8)*.5);look.lerp(a,Math.min(1,dt*9));
  const scared=mood==='ouch'||mood==='fly',gape=mood==='ouch'?.75:mood==='fly'?.4+.12*Math.sin(t*22):mood==='dizzy'?.16:0;up.rotation.z=gape*.4;lo.rotation.z=-gape;
  brows[0].position.y=scared?.3:.225;brows[1].position.y=scared?.28:.205;brows[0].rotation.x=scared?-.3:.26;brows[1].rotation.x=scared?.3:-.32;
  eyes.forEach((e,i)=>{e.pu.rotation.set(0,-look.z*.55,look.y*.55);e.pu.scale.setScalar(mood==='ouch'?.72:1);e.pu.visible=mood!=='dizzy';e.sw.visible=mood==='dizzy';e.sw.rotation.x=t*6*(i?1:-1);
   const blink=(mood==='calm'||mood==='smug')&&t%3.7<.13;e.lid.visible=!scared;e.lid.rotation.z=blink?-1.35:mood==='smug'?-.3:mood==='dizzy'?.35:-.08})}
 return {root,update}}
