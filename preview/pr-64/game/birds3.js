// Pip, Boots and Major in 3D, following the project's second set of approved concept models.
// To change their looks, edit this file only; the physics never reads it.
// Built facing +z at the concept model's size, then turned and shrunk to fit the balls in sim.js.
import * as T from './lib/three.min.js';
import {parts,face,stick,pose,spring,knock,gaze,GAPE,fuzz,V,Y,clamp} from './birds.js?v=28';
const {BIRDS}=window.SIM,A=V(),B=V(),C=V(),D=V(),hu=V(),hf=V(),hr=V();

/* ---- shared by the birds here ---- */
// a ring of rounded feathers round a neck
const PLUME=new T.SphereGeometry(1,14,10);
function ruff(p,m,y,n,rad,len,wid,out){const f=new T.InstancedMesh(PLUME,m,n),h=new T.Object3D(),q=new T.Object3D();h.add(q);q.position.set(0,-len*.55,rad);q.scale.set(wid,len,.055);q.rotation.x=-out;h.position.y=y;f.castShadow=true;f.frustumCulled=false;
 for(let i=0;i<n;i++){h.rotation.y=i/n*Math.PI*2;h.updateMatrixWorld(true);f.setMatrixAt(i,q.matrixWorld)}p.add(f);return f}
// a head sits on its ball, stands away from what is under it, and looks the way the body points
function headOn(d,g,from){hu.subVectors(d.g('head'),from).normalize();hf.copy(d.fwd).addScaledVector(hu,-d.fwd.dot(hu));if(hf.lengthSq()<.02)hf.copy(d.up).negate().addScaledVector(hu,d.up.dot(hu));hf.normalize();hr.crossVectors(hf,hu);g.position.copy(d.g('head'));face(g,hf,hu,hr)}
// long wings hang from the shoulder and point at the wingtip
function wings(k,c,tip,len){const {part,orb}=k;return [-1,1].map(q=>{const w=part(),i=w.in_;orb(i,c,-q*.02,-len*.45,0,.09,len*.52,.23);for(let f=0;f<3;f++){const x=orb(i,tip,.02*q,-len*.82+f*.05,-.02-f*.09,.055,.2,.08);x.rotation.x=.3+f*.22}return w})}
function hang(d,list,out){['L','R'].forEach((k,i)=>{const w=list[i],f=d.g('tip'+k);C.copy(d.g('side'+k)).addScaledVector(d.right,i?out:-out);A.subVectors(C,f).normalize();B.copy(d.fwd).addScaledVector(A,-d.fwd.dot(A));if(B.lengthSq()<1e-3)B.copy(d.up);B.normalize();w.g.position.copy(C);face(w.g,B,A,D.crossVectors(B,A))})}
function tail(k,p,y,z,s,c){const t=k.group(p,0,y,z);[-.3,0,.3].forEach(a=>{const h=k.group(t);h.rotation.set(-.2,a,0);k.orb(h,c,0,0,-.42*s,.13*s,.05*s,.45*s)});return t}

/* ---- Pip: tiny, with somebody else's goggles ---- */
const WEE=.6; // concept units to metres; the other birds use .7
function makePip(plane){const k=parts(plane),{root,mat,add,orb,group,part,eye,beak,legs}=k,K=BIRDS.pip,P='#f49ab5',DK='#d86f93';
 const body=part(WEE),b=body.in_;orb(b,P,0,0,0,.42,.4,.43);orb(b,'#ffd9e3',0,-.04,.14,.31,.3,.32);const tl=tail(k,b,-.04,-.34,.42,DK);
 const head=part(WEE),h=head.in_;orb(h,P,0,0,0,.62,.56,.56);
 const eyes=[-1,1].map(q=>eye(h,q*.25,.04,.42,.2,-q*.12,.12,.55)),bk=beak(h,0,-.22,.48,.34,'#ffb52e',.45);
 const gog=group(h,0,.08,0),glass=new T.MeshStandardMaterial({color:'#d9f4ff',transparent:true,opacity:.28,roughness:.05,clippingPlanes:plane?[plane]:null});
 [-1,1].forEach(q=>{const r=add(new T.TorusGeometry(.29,.07,12,32),mat('#7a4a2b',.5),gog);r.position.set(q*.3,-.02,.5);r.rotation.y=q*.3;const l=new T.Mesh(new T.SphereGeometry(.27,22,8,0,Math.PI*2,0,Math.PI/2),glass);l.scale.y=.45;l.rotation.set(Math.PI/2,0,-q*.3);l.position.set(q*.3,-.02,.5);gog.add(l)});
 orb(gog,'#d9a441',0,0,.56,.07,.05,.05,.35);const strap=add(new T.TorusGeometry(.6,.055,8,40),mat('#a8693d',.7),gog);strap.rotation.x=Math.PI/2;strap.scale.set(1,.93,1.6);
 const tuft=group(h,0,.53,-.02);[-.5,0,.5].forEach((a,i)=>{const f=orb(tuft,i===1?P:DK,a*.12,.1,0,.04,.16,.035);f.rotation.z=-a*1.2});
 const wing=[-1,1].map(q=>{const w=part(WEE);orb(w.in_,DK,0,0,0,.3,.15,.21);for(let f=0;f<3;f++)orb(w.in_,DK,-q*.16,-.03,-.06-f*.08,.16,.05,.06);return w}),lg=legs('#f0742a');lg.forEach(l=>l.f.scale.setScalar(.72));
 const d=pose(K.ix,K.names.length),bump=knock(),see=gaze(),slide=spring(90,5,.3),whip=spring(120,5,1.2),wag=spring(120,5,.9);
 function update(balls,mood,t,vel,dt){d.read(balls);const s=Math.min(dt,.03),[n,up]=bump(vel);if(n>1.2){slide.v+=n*(Math.sin(t*37)>0?.5:-.5);whip.v+=up*3;wag.v+=up*2.5}
  body.g.position.copy(d.mid);face(body.g,d.fwd,d.up,d.right);tl.rotation.x=wag.step(s);headOn(d,head.g,d.mid);
  // the goggles are far too big, so every bump knocks them crooked and they slip down in the air
  const x=slide.step(s);gog.rotation.z=.07+x*1.3;gog.position.y+=((mood==='fly'||mood==='ouch'?-.02:.08)-Math.abs(x)*.3-gog.position.y)*Math.min(1,dt*10);tuft.rotation.x=whip.step(s);
  ['L','R'].forEach((q,i)=>{const w=wing[i].g,f=d.g('tip'+q);w.position.copy(f).lerp(d.g('side'+q),.3);A.subVectors(d.g('side'+q),f).normalize();B.copy(d.fwd).addScaledVector(A,-d.fwd.dot(A));if(B.lengthSq()<1e-3)B.copy(d.up);B.normalize();C.copy(A).multiplyScalar(i?-1:1);face(w,B,D.crossVectors(C,B),C)});
  d.legs(lg,.14);root.updateWorldMatrix(true,true);see(eyes,h,mood,t,vel,dt);
  const g=GAPE[mood]+(mood==='fly'?.14*Math.sin(t*26):0);bk.up.rotation.x=.1-g*.5;bk.lo.rotation.x=bk.open+g}
 return {root,update}}

/* ---- Boots: a worrier with feathery feet ---- */
function makeBoots(plane){const k=parts(plane),{root,mat,add,orb,group,part,eye,beak}=k,K=BIRDS.boots,BR='#8a5a3c',DK='#6a4129',W='#fff4e0';
 const body=part(),b=body.in_;orb(b,BR,0,0,0,.66,.7,.68);orb(b,'#e9c9a0',0,-.06,.18,.5,.55,.55);const tl=tail(k,b,-.24,-.5,.8,DK);
 const throat=add(new T.CylinderGeometry(.2,.26,1,16),mat(BR),root),head=part(),h=head.in_;orb(h,BR,0,0,0,.46,.43,.44);ruff(h,mat(DK),-.3,16,.36,.18,.115,.5);
 const eyes=[-1,1].map(q=>eye(h,q*.19,.08,.34,.2,-q*.3,.18,.34)),brows=[-1,1].map(q=>{const m=orb(h,'#3f2617',q*.22,.36,.39,.15,.035,.045);m.rotation.set(0,q*.35,-q*.42);return m}),bk=beak(h,0,-.13,.37,.44,'#f0a13a',.22);
 const tuft=group(h,0,.4,0);orb(tuft,DK,.03,.08,0,.05,.16,.045).rotation.z=-.35;orb(tuft,BR,-.05,.06,0,.04,.12,.04).rotation.z=.5;
 const wing=wings(k,'#7a4d32',DK,.85),down=mat('#ffffff',1);
 // each boot: a fluffy shin on the knee and an enormous fluffy foot with long feathers sweeping out to the side
 const shoe=[-1,1].map(q=>{const shin=part(),foot=part(),f=foot.in_,leg=add(new T.CylinderGeometry(.085,.1,1,10),mat(W,1),root),thigh=add(new T.CylinderGeometry(.13,.1,1,10),mat(BR,1),root);
  orb(shin.in_,W,0,-.02,0,.18,.24,.18,1);fuzz(shin.in_,down,320,0,-.02,0,.16,.15,.034,'#fff8ea','#ecd9b8');orb(f,W,0,0,.04,.27,.22,.36,1);fuzz(f,down,850,0,0,.03,.24,.2,.036,'#fff8ea','#ecd9b8',v=>v.y<-.55);
  const fan=group(f,0,-.1,0);for(let i=0;i<6;i++){const x=group(fan);x.rotation.y=-q*(.35+i*.36);orb(x,i%2?'#f3e2c4':W,0,0,.42,.095,.05,.27).rotation.x=.08}
  [-.28,0,.28].forEach(a=>{const c=orb(f,'#f0742a',Math.sin(a)*.44,-.17,Math.cos(a)*.44+.03,.06,.05,.1);c.rotation.y=a});return {shin,foot,leg,thigh,fan}});
 const d=pose(K.ix,K.names.length),bump=knock(),see=gaze(),wag=spring(120,5,.9),whip=spring(120,5,1.1),flare=spring(90,5,.7),p=V(),u=V(),x=V();
 function update(balls,mood,t,vel,dt){d.read(balls);const s=Math.min(dt,.03),[n,up]=bump(vel);if(n>1.2){wag.v+=up*3;whip.v+=up*3;flare.v+=n*.8}
  body.g.position.copy(d.mid);face(body.g,d.fwd,d.up,d.right);{const l=clamp(d.g('chest').distanceTo(d.g('rump'))/.3712,.72,1.25);body.g.scale.set(l,1/Math.sqrt(l),1/Math.sqrt(l))}tl.rotation.x=wag.step(s);
  headOn(d,head.g,d.g('neck'));p.copy(d.mid).addScaledVector(d.up,.25).addScaledVector(d.fwd,.04);A.copy(d.g('head')).addScaledVector(hu,-.12);x.copy(A);stick(throat,p,x);tuft.rotation.x=whip.step(s);
  // his brows shoot up at everything
  const fret=mood==='ouch'?.09:mood==='fly'?.05:.015*Math.sin(t*3);brows.forEach((m,i)=>{m.position.y=.36+fret;m.rotation.z=(i?-1:1)*(.42+fret*2.5)});
  hang(d,wing,.14);const fl=flare.step(s);
  ['L','R'].forEach((q,i)=>{const o=shoe[i],kn=d.g('knee'+q),f=d.g('foot'+q);C.copy(d.g('side'+q)).addScaledVector(d.up,-.3).addScaledVector(d.right,i?.05:-.05);stick(o.thigh,C,kn);stick(o.leg,kn,f);
   u.subVectors(kn,f).normalize();x.copy(d.fwd).addScaledVector(u,-d.fwd.dot(u));if(x.lengthSq()<.02)x.copy(d.up);x.normalize();o.foot.g.position.copy(f);face(o.foot.g,x,u,D.crossVectors(x,u));o.shin.g.position.copy(kn);o.shin.g.quaternion.copy(o.foot.g.quaternion);o.fan.rotation.x=fl*.5;o.fan.scale.setScalar(1+Math.abs(fl)*.35)});
  root.updateWorldMatrix(true,true);see(eyes,h,mood,t,vel,dt);if(mood==='calm'||mood==='smug')eyes.forEach(e=>{e.pu.position.x+=Math.sin(t*2.6)>.2?.03:-.03}); // checks left, checks right
  const g=GAPE[mood]+(mood==='fly'?.1*Math.sin(t*22):0);bk.up.rotation.x=.1-g*.5;bk.lo.rotation.x=bk.open+g}
 return {root,update}}

/* ---- Major: a pouter with a chest like a balloon ---- */
function makeMajor(plane){const k=parts(plane),{root,mat,add,orb,group,part,eye,beak,legs}=k,K=BIRDS.major,N='#34508a',DK='#243a68',O='#f59a45';
 const hull=part(),b=hull.in_;orb(b,N,0,0,0,.5,.58,.56);const tl=tail(k,b,-.2,-.42,.8,DK);
 const chest=part(),c=chest.in_;orb(c,O,0,0,0,.84,.8,.78,.45);orb(c,'#ffc27d',-.2,.22,.5,.3,.26,.24,.35);[0,1,2].forEach(i=>orb(c,'#ffe08a',0,.28-i*.3,.765-Math.abs(i-1)*.045,.06,.06,.035,.3));
 const throat=add(new T.CylinderGeometry(.2,.28,1,16),mat(N),root),head=part(),h=head.in_;orb(h,N,0,0,0,.4,.38,.38);ruff(h,mat(DK),-.2,18,.37,.18,.12,.75);
 const eyes=[-1,1].map(q=>eye(h,q*.17,.14,.28,.165,-q*.1,-.2,.44,[.42,DK,q*.1])),ring=add(new T.TorusGeometry(.2,.026,10,36),mat('#f3c54b',.3),h);ring.position.set(.17,.14,.38);const cord=orb(h,'#f3c54b',.4,-.08,.3,.012,.17,.012);cord.rotation.z=.15;
 const bk=beak(h,0,-.21,.33,.36,'#f0932b',.04);
 // the moustache sits on top of the beak, under the eyes
 const tash=[-1,1].map(q=>{const g=group(h,q*.02,-.065,.5),a=orb(g,'#fffaf0',q*.12,-.02,0,.155,.075,.075);a.rotation.set(0,q*.35,-q*.38);const e=orb(g,'#fffaf0',q*.29,-.035,-.08,.12,.045,.045);e.rotation.set(0,q*.5,q*.6);return g});
 const tuft=group(h,0,.34,-.04);[0,1,2].forEach(i=>{const f=orb(tuft,i===1?O:DK,0,.1-i*.02,-i*.09+.06,.045,.17,.05);f.rotation.x=-.25-i*.3});
 const wing=wings(k,'#2c457a',DK,.85),lg=legs('#f0742a'),d=pose(K.ix,K.names.length),bump=knock(),see=gaze(),jelly=spring(150,6,.2),whip=spring(120,5,1.1),wag=spring(120,5,.9),curl=spring(140,5,.8),p=V(),q=V();let full=1;
 // air: 1 is a chest full of air, 0 is just after the puff
 function update(balls,mood,t,vel,dt,air){d.read(balls);const s=Math.min(dt,.03),[n,up]=bump(vel);if(n>1.2){jelly.v+=n*.4;whip.v+=up*3;wag.v+=up*2.5;curl.v+=n*.8}
  const want=air===undefined?1:air;full+=(want-full)*Math.min(1,dt*(want<full?26:9));const size=(.6+.4*full)*(1+Math.sin(t*1.8)*.02),j=jelly.step(s);
  p.copy(d.g('rump')).lerp(d.mid,.35);hull.g.position.copy(p);face(hull.g,d.fwd,d.up,d.right);tl.rotation.x=wag.step(s);
  chest.g.position.copy(d.g('chest')).addScaledVector(d.fwd,-.12*(1-full)).addScaledVector(d.up,-.1*(1-full));face(chest.g,d.fwd,d.up,d.right);const wide=size*(1+j*.5)*(full<.5?1+.05*Math.sin(t*70)*(1-full):1);chest.g.scale.set(wide,size*(1-j),wide);
  headOn(d,head.g,d.g('neck'));p.copy(d.mid).addScaledVector(d.up,.22);q.copy(d.g('head')).addScaledVector(hu,-.1);stick(throat,p,q);tuft.rotation.x=whip.step(s);const w=curl.step(s);tash.forEach((g,i)=>g.rotation.z=(i?1:-1)*(w*.8+(mood==='fly'?.25:0)));
  hang(d,wing,.2);d.legs(lg,.22);root.updateWorldMatrix(true,true);see(eyes,h,mood,t,vel,dt);
  const g=Math.max(GAPE[mood],(1-full)*.55)+(mood==='fly'?.08*Math.sin(t*20):0);bk.up.rotation.x=.1-g*.5;bk.lo.rotation.x=bk.open+g}
 return {root,update}}
export const MAKE={pip:makePip,boots:makeBoots,major:makeMajor};
