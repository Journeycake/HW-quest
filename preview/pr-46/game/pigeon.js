// Scrap in 3D: a disgruntled grey-green city pigeon with one head feather that never lies flat.
// Follows the project's concept model, with fewer, simpler feathers so an iPad keeps up.
// Each frame his parts are placed on the balls that sim.js moves around.
import * as T from './lib/three.min.js';
const {IX}=window.SIM;
const V=(x,y,z)=>new T.Vector3(x,y,z),X=V(1,0,0),Y=V(0,1,0);
const GREY=['#879e94','#82998f','#8ca399'],PALE=['#d3dbca','#cfd8c6','#d6ddcd'],BIB=['#1f9a86','#25a590','#1b8f80'],WING=['#7b948a','#6f887e','#657e74'];
const ball=new T.SphereGeometry(1,20,14),leaf=new T.SphereGeometry(1,8,5).translate(0,.8,0),quill=new T.SphereGeometry(1,10,8).translate(1,0,0);

export function makePigeon(plane){ // plane: cuts him off at a portal
 let seed=7;const R=()=>(seed=seed*16807%2147483647)/2147483647; // same feathers every time
 const root=new T.Group(),clip=plane?[plane]:null,mats={};
 const mat=(c,r=.8)=>mats[c+r]=mats[c+r]||new T.MeshStandardMaterial({color:c,roughness:r,clippingPlanes:clip,clipShadows:true,side:clip?T.DoubleSide:T.FrontSide});
 const add=(g,m,p)=>{const o=new T.Mesh(g,m);o.castShadow=true;p.add(o);return o};
 const orb=(p,c,x,y,z,sx,sy=sx,sz=sx,r)=>{const m=add(ball,mat(c,r),p);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m};
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 // smooth overlapping feathers laid flat over an egg shape, swept back towards the tail; skip(d) leaves gaps
 const fluff=(p,n,x,y,z,rx,ry,rz,len,wid,cols,lift,skip,sweep=V(-.75,-.65,0))=>{const m=new T.InstancedMesh(leaf,mat('#ffffff',.7),n),mx=new T.Matrix4(),c=new T.Color();let k=0;
  for(let i=0;i<n;i++){const yy=1-2*(i+.5)/n,rr=Math.sqrt(1-yy*yy),a=i*2.39996,d=V(Math.cos(a)*rr,yy,Math.sin(a)*rr);if(skip&&skip(d))continue;
   const nr=V(d.x/rx,d.y/ry,d.z/rz).normalize(),dir=sweep.clone().addScaledVector(nr,-sweep.dot(nr));if(dir.length()<.05)dir.set(-1,0,0);dir.normalize().addScaledVector(nr,lift).normalize();
   const side=dir.clone().cross(nr).normalize(),up=side.clone().cross(dir);mx.makeBasis(side,dir,up).scale(V(wid,len,wid*.14));mx.setPosition(x+d.x*rx*.985,y+d.y*ry*.985,z+d.z*rz*.985);
   m.setMatrixAt(k,mx);m.setColorAt(k,c.set(cols[Math.floor(R()*cols.length)]));k++}
  m.count=k;m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;p.add(m)};
 /* body, facing +x */
 const body=group(root);
 orb(body,'#84998f',-.02,0,0,.62,.53,.52);fluff(body,430,-.02,0,0,.62,.53,.52,.105,.072,GREY,.045,d=>d.x>.7&&Math.abs(d.y)<.5);
 orb(body,'#cfd8c6',.17,-.05,0,.46,.45,.44);fluff(body,240,.17,-.05,0,.465,.455,.445,.09,.062,PALE,.04,d=>d.x<.12);
 const plume=(p,c,l,w,t)=>{const m=add(quill,mat(c,.85),p);m.scale.set(l/2,t||.03,w);return m};
 const tail=group(body,-.5,-.02,0);for(let i=0;i<5;i++){const f=plume(tail,WING[i%3],.68-.05*Math.abs(i-2),.11);f.rotation.set(0,Math.PI+(i-2)*.27,.16-.04*Math.abs(i-2));f.position.y=.01*i}
 /* neck: a bib of teal and orange feathers around a short bendy tube */
 const neck=group(root);orb(neck,'#1f9a86',0,0,0,.27,.26,.27);fluff(neck,130,0,-.02,0,.32,.2,.32,.1,.07,BIB,.12,null,V(0,-1,0));
 const throat=add(new T.CylinderGeometry(.2,.22,1,14),mat('#1f9a86'),root);
 /* head */
 const head=group(root),in_=group(head);
 orb(in_,'#879e94',0,0,0,.35,.335,.35,.7);
 const beak=group(in_,.33,-.13,0),cone=new T.ConeGeometry(.5,1.25,16).rotateZ(-Math.PI/2).translate(.45,0,0),up=add(cone,mat('#f58a1f',.5),beak),lo=add(cone,mat('#e2761a',.5),beak);
 beak.rotation.z=-.32;up.scale.set(.31,.17,.32);lo.scale.set(.25,.11,.25);lo.position.y=-.05;orb(beak,'#fff3e2',.01,.075,0,.08,.065,.11);
 const eye=(z,r,y)=>{const g=group(in_,.27,y,z);g.rotation.y=-Math.sign(z)*.35;orb(g,'#ffffff',0,0,0,r*.8,r,r,.25);const pu=group(g);orb(pu,'#15201c',r*.62,0,0,r*.3,r*.47,r*.47,.15);orb(pu,'#ffffff',r*.88,r*.17,r*.12,r*.1,r*.13,r*.13,.2);
  const lid=add(new T.SphereGeometry(1.1,18,9,0,Math.PI*2,0,Math.PI/2),mat('#6e867d'),g);lid.scale.set(r*.84,r,r);const sw=add(new T.TorusGeometry(r*.5,r*.1,6,18,5),mat('#15201c',.15),g);sw.rotation.y=Math.PI/2;sw.position.x=r*.86;
  return {pu,lid,sw}};
 const eyes=[eye(-.15,.175,.06),eye(.165,.125,.04)];
 const brow=(z,y,w,t)=>{const b=orb(in_,'#4d615a',.35,y,z,.045,.033,w);b.rotation.x=t;return b},brows=[brow(-.165,.225,.15,-.24),brow(.175,.205,.13,.3)];
 [-1,1].forEach(q=>{const m=orb(in_,'#5f776e',.29,-.2,q*.15,.02,.016,.06);m.rotation.x=q*.9}); // the frown
 const tuft=group(in_,0,.28,0),big=orb(tuft,'#6e867d',-.02,.31,0,.04,.34,.065);big.rotation.z=.14;const sm=orb(tuft,'#8ba398',-.06,.1,-.08,.035,.15,.05);sm.rotation.x=-.7;
 /* wings and legs */
 const wing=()=>{const u=group(root),l=group(root),fan=(p,n,x0,dx,len,a0,da,w)=>{for(let i=0;i<n;i++){const f=plume(p,WING[i%3],len-i*.04,w);f.position.set(x0+dx*i,-.012*i,0);f.userData.a=a0+da*i}};
  const pad=add(ball,mat('#7b948a'),u);pad.scale.set(.36,.09,.24);pad.position.x=.2;fan(u,4,.08,.13,.55,.95,-.1,.12);fan(l,6,.02,.035,.72,.1,.24,.1);return {u,l}};
 const wings=[wing(),wing()];wings.forEach((w,i)=>[w.u,w.l].forEach(g=>g.children.forEach(f=>{if(f.userData.a!==undefined)f.rotation.y=(i?-1:1)*f.userData.a})));
 const bone=new T.CylinderGeometry(.05,.045,1,8).translate(0,.5,0),FEET='#f0742a';
 const leg=()=>{const a=add(bone,mat(FEET,.6),root),b=add(bone,mat(FEET,.6),root),k=orb(root,FEET,0,0,0,.06,.06,.06,.6),f=group(root);[-.6,0,.6,Math.PI].forEach((r,i)=>{const L=i===3?.11:.2,t=orb(f,FEET,Math.cos(r)*L*.85,-.05,-Math.sin(r)*L*.85,L,.05,.058,.6);t.rotation.y=r});return {a,b,k,f}};
 const legs=[leg(),leg()];

 const m=new T.Matrix4(),q=new T.Quaternion(),a=V(),b=V(),c=V(),fwd=V(),right=V(),upv=V(),hip=V(),lf=V(),lu=V(),lr=V(),look=V(1,0,0),P=[];for(let i=0;i<14;i++)P.push(V());let whip=0,whipV=0,last=null;
 const basis=(o,x,y,z)=>{m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(m)};
 const rod=(o,p,r)=>{a.subVectors(r,p);const l=a.length()||1e-4;o.position.copy(p);o.quaternion.setFromUnitVectors(Y,a.divideScalar(l));o.scale.set(1,l,1)};
 const plank=(o,p,r)=>{a.subVectors(r,p).normalize();b.copy(upv).addScaledVector(a,-upv.dot(a));if(b.lengthSq()<1e-4)b.copy(fwd);b.normalize();c.crossVectors(a,b);o.position.copy(p);basis(o,a,b,c)};
 // balls: positions; mood: calm, fly, ouch, dizzy, smug
 function update(balls,mood,t,vel,dt){
  balls.forEach((p,i)=>P[i].fromArray(p));const g=n=>P[IX[n]];
  fwd.subVectors(g('chest'),g('rump')).normalize();right.subVectors(g('sideR'),g('sideL'));right.addScaledVector(fwd,-right.dot(fwd)).normalize();upv.crossVectors(right,fwd);
  body.position.addVectors(g('chest'),g('rump')).multiplyScalar(.5);basis(body,fwd,upv,right);
  lu.subVectors(g('head'),g('neck')).normalize();lf.copy(fwd).addScaledVector(lu,-fwd.dot(lu));if(lf.lengthSq()<.02)lf.copy(upv).negate();lf.normalize();lr.crossVectors(lf,lu);
  head.position.copy(g('head'));basis(head,lf,lu,lr);
  neck.position.copy(g('neck'));a.copy(lu).add(upv).normalize();b.copy(fwd).addScaledVector(a,-fwd.dot(a)).normalize();basis(neck,b,a.clone(),c.crossVectors(b,a));
  rod(throat,a.copy(g('chest')).addScaledVector(upv,.2),hip.copy(g('head')).addScaledVector(lu,-.12));
  // the tall feather whips about after his head
  const hv=last?a.subVectors(g('head'),last).divideScalar(Math.max(dt,.004)).clampLength(0,20).dot(lf):0;last=(last||V()).copy(g('head'));whipV+=(-whip*140-whipV*7+hv*22)*Math.min(dt,.03);whip=Math.max(-1.2,Math.min(1.2,whip+whipV*Math.min(dt,.03)));tuft.rotation.z=whip;
  ['L','R'].forEach((s,i)=>{const w=wings[i],l=legs[i];hip.copy(g('side'+s)).addScaledVector(right,i?.18:-.18);plank(w.u,hip,g('elbow'+s));plank(w.l,g('elbow'+s),g('tip'+s));
   const k=g('knee'+s),f=g('foot'+s);hip.copy(g('side'+s)).addScaledVector(upv,-.4);rod(l.a,hip,k);rod(l.b,k,f);l.k.position.copy(k);
   b.subVectors(k,f).normalize();c.copy(fwd).addScaledVector(b,-fwd.dot(b));if(c.lengthSq()<.02)c.copy(upv);c.normalize();l.f.position.copy(f);lr.crossVectors(c,b);basis(l.f,c,b,lr)});
  // face: pupils lag behind the motion, beak gapes when things go wrong, his brows shoot up
  q.copy(head.quaternion).invert();a.set(-vel[0],-vel[1],-vel[2]).multiplyScalar(.09).clampLength(0,1).applyQuaternion(q);if(mood==='calm'||mood==='smug')a.set(0,-.45+Math.sin(t*1.3)*.1,Math.sin(t*.8)*.5);look.lerp(a,Math.min(1,dt*9));
  const scared=mood==='ouch'||mood==='fly',gape=mood==='ouch'?.75:mood==='fly'?.4+.12*Math.sin(t*22):mood==='dizzy'?.16:0;up.rotation.z=gape*.4;lo.rotation.z=-gape;
  brows[0].position.y=scared?.3:.225;brows[1].position.y=scared?.28:.205;brows[0].rotation.x=scared?.3:-.24;brows[1].rotation.x=scared?-.3:.3;
  eyes.forEach((e,i)=>{e.pu.rotation.set(0,-look.z*.55,look.y*.55);e.pu.scale.setScalar(mood==='ouch'?.72:1);e.pu.visible=mood!=='dizzy';e.sw.visible=mood==='dizzy';e.sw.rotation.x=t*6*(i?1:-1);
   const blink=(mood==='calm'||mood==='smug')&&t%3.7<.13;e.lid.visible=!scared;e.lid.rotation.z=blink?-1.35:mood==='smug'?-.3:mood==='dizzy'?.35:-.08})}
 return {root,update}}
