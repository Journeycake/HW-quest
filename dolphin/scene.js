// The 3D view of Flip Tide: the sea, the sky, the dolphin and the camera. It never changes how he swims.
// Everything has a place in full 3D. Only VIEWS below knows that the game is seen from the side, so another camera can be added there.
import * as T from '../game/lib/three.min.js';
const {BED,GAP}=window.SWIM,V=(x,y,z)=>new T.Vector3(x,y,z),rnd=n=>{const s=Math.sin(n*127.1+3.3)*43758.5;return s-Math.floor(s)},TAU=Math.PI*2;
const FAR=-150,FRONT=7;
let gl,scene,cam,cv,W=1,H=1,calm=false,sun,back,sea,glass,hero,hoops=[],fish,tails,drops,ring,dots,foam=[],far=[],rocks,kelp,coral,here=1e9,time=0,cur=null,mode='side';
const std=o=>new T.MeshStandardMaterial({roughness:.7,...o}),flat=(c,o)=>new T.MeshBasicMaterial({color:c,fog:false,...o}),DRY=[new T.Plane(new T.Vector3(0,1,0),.4)],land=(c,o)=>flat(c,{clippingPlanes:DRY,...o}); // land and boats are only drawn above the water
const WAVE='float wave(float x,float z,float t){return sin(x*.33+t*1.5)*.16+sin(x*.83-t*1.9+z*.3)*.09+sin(z*.5+t*1.2)*.1;}';
const shader=(o,vs,fs)=>new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'uniform float t;varying vec3 vW;'+WAVE+'void main(){'+vs+'vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float t;varying vec3 vW;'+WAVE+'void main(){'+fs+'\n#include <colorspace_fragment>\n}',...o});
const put=(m,x,y,z)=>{m.position.set(x,y,z);return m},ball=(r,c,x,y,z,sx=1,sy=1,sz=1,mt)=>{const m=put(new T.Mesh(new T.SphereGeometry(r,16,12),mt||std({color:c})),x,y,z);m.scale.set(sx,sy,sz);return m};

/* ---- the dolphin: one smooth body that bends, with fins. He faces +x, his back is +y ---- */
// from the tip of his beak to his tail: how far along (0 to 1), half height, half width, middle
const LINE=[[0,.02,.02,-.13],[.03,.075,.08,-.13],[.1,.1,.105,-.12],[.135,.15,.15,-.09],[.17,.27,.25,-.02],[.23,.36,.33,.02],[.33,.44,.4,.02],[.45,.46,.41,.01],[.58,.39,.34,.02],[.7,.28,.23,.05],[.81,.17,.13,.07],[.9,.1,.075,.08],[.97,.07,.05,.08],[1,.02,.02,.08]],LONG=3.7,NOSE=1.75,RIM=18;
let body,rest,flukes,fins;
function dolphin(){const g=new T.Group(),n=LINE.length,sub=3,rows=(n-1)*sub+1,pos=[],col=[],idx=[],up=new T.Color('#3b82ab'),side=new T.Color('#6fb3cf'),low=new T.Color('#f6f1e4'),c=new T.Color();
 for(let i=0;i<rows;i++){const k=Math.min(n-2,Math.floor(i/sub)),f=i/sub-k,a=LINE[k],b=LINE[k+1],e=f*f*(3-2*f),L=[a[0]+(b[0]-a[0])*f,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*e)];
  for(let j=0;j<=RIM;j++){const q=j/RIM*TAU,s=Math.sin(q);pos.push(NOSE-L[0]*LONG,L[3]+s*L[1],Math.cos(q)*L[2]);
   const h=s+(L[0]<.14?.15:0)-(L[0]>.6?(L[0]-.6)*1.8:0);if(h<-.35)c.copy(low);else if(h<.25)c.copy(low).lerp(side,Math.min(1,(h+.35)/.22));else c.copy(side).lerp(up,Math.min(1,(h-.25)/.3));c.toArray(col,col.length)}}
 for(let i=0;i<rows-1;i++)for(let j=0;j<RIM;j++){const a=i*(RIM+1)+j,b=a+RIM+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();rest=Float32Array.from(pos);
 body=new T.Mesh(geo,std({vertexColors:true,roughness:.35,side:T.DoubleSide}));body.frustumCulled=false;g.add(body);
 const skin=std({color:'#3b82ab',roughness:.4,side:T.DoubleSide}),dark='#16303f',fin=(pts,thick)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i+=2)s.quadraticCurveTo(...pts[i],...pts[i+1]);const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1,curveSegments:6}),skin);m.geometry.translate(0,0,-thick/2);return m};
 const top=fin([[.38,0],[.12,.45],[-.42,.68],[-.3,.3],[-.32,0]],.05);top.position.set(-.05,.4,0);g.add(top);
 fins=[1,-1].map(s=>{const p=new T.Group(),m=fin([[.2,0],[.12,-.4],[-.38,-.78],[-.32,-.3],[-.16,0]],.04);p.position.set(.55,-.24,s*.3);p.rotation.x=-s*.7;p.add(m);g.add(p);return p});
 flukes=new T.Group();for(const s of [1,-1]){const m=fin([[.12,0],[.05,.4],[-.42,.78],[-.3,.35],[-.22,0]],.04);m.rotation.x=s*Math.PI/2;flukes.add(m)}g.add(flukes);
 for(const s of [1,-1]){g.add(ball(.105,'#ffffff',1.0,.06,s*.275,1,1,.6),ball(.066,dark,1.035,.06,s*.325,1,1,.6),ball(.022,'#ffffff',1.055,.09,s*.36));
  const k=new T.CatmullRomCurve3([V(1.62,-.13,s*.09),V(1.38,-.15,s*.112),V(1.2,-.13,s*.17),V(1.06,-.04,s*.262)]);g.add(new T.Mesh(new T.TubeGeometry(k,12,.014,5),std({color:dark})))}
 return g}
// he bends like a real one: his tail beats up and down, and he curls the way he turns
function pose(beat,amp,curl){const P=body.geometry.attributes.position,a=P.array,y=x=>{const k=Math.max(0,(1.1-x)/3.1);return amp*k*k*Math.sin(beat+x*1.1)+curl*(x*x*.13)*(x<0?1.25:.7)};for(let i=0;i<a.length;i+=3)a[i+1]=rest[i+1]+y(rest[i]);P.needsUpdate=true;
 const x=NOSE-LONG+.12,d=(y(x+.1)-y(x-.1))/.2;flukes.position.set(x,.08+y(x),0);flukes.rotation.z=d+Math.cos(beat+x*1.1)*amp*.7;for(const p of fins)p.rotation.z=-.15+.12*Math.sin(beat*.5)-curl*.4}

/* ---- far things ---- */
const palm=(x,z,h)=>{const g=new T.Group(),t=put(new T.Mesh(new T.CylinderGeometry(.25,.45,h,7),land('#8f6a4a')),0,h/2,0);g.add(t);for(let i=0;i<7;i++){const p=new T.Group(),m=ball(1,'',1.9,-.35,0,2.2,.16,.55,land(i%2?'#3f9a68':'#2f8560'));m.rotation.z=-.3;p.add(m);p.position.y=h;p.rotation.y=i*.9;g.add(p)}g.position.set(x,1.4,z);g.rotation.z=(rnd(x+h)-.5)*.3;return g};
const FARS=[()=>{const g=new T.Group();g.add(ball(1,'',0,-1,0,17,4.6,7,land('#e8cf95')),ball(1,'',-3,0,-2,10,6.5,5,land('#68b27a')),ball(1,'',5,0,-3,8,9,5,land('#4f9e74')),palm(-9,3,7),palm(-5,4,9),palm(9,3,8));return g},
 ()=>{const g=new T.Group();g.add(ball(1,'',0,-1,0,8,4,6,land('#8a7f8f')),ball(1,'',4,-1,1,5,2.6,4,land('#75697c')));for(let i=0;i<5;i++)g.add(put(new T.Mesh(new T.CylinderGeometry(1.9-i*.18,2.05-i*.18,3,16),land(i%2?'#fff6e6':'#e8604f')),0,4+i*3,0));g.add(put(new T.Mesh(new T.CylinderGeometry(1,1,1.6,12),land('#ffdc7c')),0,20,0),put(new T.Mesh(new T.ConeGeometry(1.7,1.6,14),land('#e8604f')),0,21.6,0));return g},
 ()=>{const g=new T.Group(),s=(pts,c,z)=>{const h=new T.Shape(pts.map(p=>new T.Vector2(...p)));const m=new T.Mesh(new T.ShapeGeometry(h),land(c,{side:T.DoubleSide}));m.position.z=z;return m};g.add(s([[-5,1.6],[5.6,1.6],[3.8,-.6],[-4,-.6]],'#7a4a3a',0),s([[-.2,2.2],[-.2,13],[-5,2.6]],'#fff6e6',.1),s([[.3,2.2],[.3,12],[5,2.6]],'#ff9a76',.1),put(new T.Mesh(new T.CylinderGeometry(.12,.12,13,6),land('#5b3b30')),0,7,0));g.userData.boat=true;return g},
 ()=>{const g=new T.Group();g.add(ball(1,'',-6,0,0,13,10,6,land('#7fb6a6')),ball(1,'',8,0,-1,12,15,6,land('#6da79c')),ball(1,'',20,0,0,9,7,5,land('#7fb6a6')));return g}];
export function init(canvas,reduced){cv=canvas;calm=reduced;
 gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});gl.toneMapping=T.NoToneMapping;gl.localClippingEnabled=true;
 scene=new T.Scene();scene.fog=new T.Fog('#0b466c',40,130);cam=new T.PerspectiveCamera(42,1,.5,700);
 scene.add(new T.HemisphereLight('#f2fbff','#3b7f9c',2.1));sun=new T.DirectionalLight('#fff0cc',2);sun.position.set(-20,60,45);scene.add(sun);
 // one far wall: sky above the waterline, deep water below it
 back=new T.Mesh(new T.PlaneGeometry(1600,900),shader({depthWrite:false},'vec4 w=modelMatrix*vec4(position,1.);',`
  vec3 c;if(vW.y>0.){float h=vW.y;c=mix(vec3(1.,.80,.60),vec3(.98,.90,.78),smoothstep(0.,22.,h));c=mix(c,vec3(.56,.82,.86),smoothstep(14.,70.,h));c=mix(c,vec3(.16,.47,.68),smoothstep(60.,190.,h));}
  else{float d=-vW.y;c=mix(vec3(.12,.56,.66),vec3(.045,.30,.46),smoothstep(0.,26.,d));c=mix(c,vec3(.02,.14,.28),smoothstep(24.,80.,d));float s=sin(vW.x*.05+vW.y*.035+t*.1)*sin(vW.x*.023+vW.y*.035-t*.07);c+=vec3(.05,.09,.08)*smoothstep(.25,.9,s)*(1.-smoothstep(0.,46.,d));}
  gl_FragColor=vec4(pow(c,vec3(2.2)),1.);`));back.renderOrder=-3;back.frustumCulled=false;scene.add(back);
 // the surface, from the far wall to the front edge
 sea=new T.Mesh(new T.PlaneGeometry(1000,FRONT-FAR,160,30).rotateX(-Math.PI/2),shader({transparent:true,side:T.DoubleSide,depthWrite:false},'vec4 w=modelMatrix*vec4(position,1.);w.y+=wave(w.x,w.z,t);',`
  float f=smoothstep(${FAR}.,${FRONT}.,vW.z);vec3 c=mix(vec3(.62,.80,.78),vec3(.10,.60,.68),smoothstep(.1,.85,f));float r=sin(vW.x*.7+sin(vW.z*.55+t)*1.6+t*1.3)*sin(vW.z*1.1+vW.x*.13-t*.9);c+=vec3(.30,.32,.26)*smoothstep(.72,.95,r);
  if(!gl_FrontFacing)c=vec3(.35,.80,.86)+vec3(.25)*smoothstep(.6,.95,r);gl_FragColor=vec4(pow(c,vec3(2.2)),gl_FrontFacing?.93:.55);`));sea.renderOrder=1;sea.frustumCulled=false;scene.add(sea);
 // the front of the water, like the glass of an aquarium: it tints what is under water and carries the foam line
 glass=new T.Mesh(new T.PlaneGeometry(1000,120,400,1),shader({transparent:true,depthWrite:false},`vec4 w=modelMatrix*vec4(position,1.);if(position.y>0.)w.y=wave(w.x,w.z,t);`,`
  float top=wave(vW.x,vW.z,t)-vW.y,line=1.-smoothstep(.10,.2,top),k=smoothstep(0.,34.,top);vec3 c=mix(vec3(.16,.62,.72),vec3(.02,.16,.32),k);gl_FragColor=vec4(pow(mix(c,vec3(.93,1.,.98),line),vec3(2.2)),mix(mix(.16,.34,k),.95,line));`));glass.position.set(0,-60,FRONT);glass.renderOrder=6;glass.frustumCulled=false;scene.add(glass);
 // the sea bed
 const bed=new T.Mesh(new T.PlaneGeometry(900,190,1,1).rotateX(-Math.PI/2),std({color:'#e6cf9c'}));bed.position.set(0,BED-1.6,-60);bed.userData.follow=true;scene.add(bed);far.push({m:bed});
 const many=(geo,mat,n)=>{const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;scene.add(m);return m};
 rocks=many(new T.IcosahedronGeometry(1,1),std({color:'#6d7f8f',flatShading:true}),60);coral=many(new T.ConeGeometry(.5,1,7),std({flatShading:true}),130);kelp=many(new T.BoxGeometry(.28,1,.1,1,1).translate(0,.5,0),std({color:'#2f9a74'}),90);
 fish=many(new T.SphereGeometry(.42,10,8).scale(1.35,.75,.45),std({color:'#ffb347',roughness:.4}),60);tails=many(new T.ConeGeometry(.3,.5,4).rotateZ(-Math.PI/2).scale(1,1,.3),std({color:'#ff7e5f'}),60);
 drops=many(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({fog:false}),260);drops.renderOrder=7;drops.count=0;
 dots=many(new T.SphereGeometry(.16,7,5),flat('#ffffff',{transparent:true,opacity:.75}),16);dots.count=0;
 ring=new T.Mesh(new T.TorusGeometry(1.9,.16,8,36).rotateX(Math.PI/2),flat('#ffffff',{depthTest:false,transparent:true}));ring.renderOrder=8;ring.add(new T.Mesh(new T.CircleGeometry(1.6,30).rotateX(-Math.PI/2),flat('#ffdc7c',{transparent:true,opacity:.55,depthTest:false})));ring.children[0].renderOrder=8;ring.visible=false;scene.add(ring);
 for(let i=0;i<9;i++){const g=new T.Group();g.add(new T.Mesh(new T.TorusGeometry(2.7,.24,10,40),std({color:'#ffc93c',emissive:'#7a4b00',roughness:.35,fog:false})));for(let k=0;k<6;k++){const b=new T.Mesh(new T.TorusGeometry(2.7,.27,10,6,TAU/14),std({color:'#ff6f59',fog:false}));b.rotation.z=k*TAU/6;g.add(b)}g.rotation.y=.95;scene.add(g);hoops.push(g)}
 for(let i=0;i<6;i++){const m=new T.Mesh(new T.RingGeometry(.86,1,40).rotateX(-Math.PI/2),flat('#ffffff',{transparent:true,depthWrite:false,side:T.DoubleSide}));m.renderOrder=2;m.visible=false;scene.add(m);foam.push({m,t:9})}
 for(let i=0;i<8;i++){const m=FARS[i%4]();scene.add(m);far.push({m,i,gap:105,z:-96-rnd(i)*30,slow:i%4===3})}
 for(let i=0;i<9;i++){const m=new T.Group(),w=flat(i%2?'#fff7ea':'#ffffff');for(let k=0;k<5;k++)m.add(ball(1,'',(k-2)*4.2,rnd(i*7+k)*2.4,0,4.6-Math.abs(k-2)*.9,2.5-Math.abs(k-2)*.5,1.5,w));scene.add(m);far.push({m,i,gap:58,z:-135,y:34+rnd(i+.5)*46,cloud:true})}
 hero=dolphin();hero.scale.setScalar(1.35);scene.add(hero);cut()}

/* ---- the camera. Another view (behind him, for full 3D) is another function here ---- */
const VIEWS={side(s){const wide=W/H,[x,y,z]=s.p,tall=wide<1,low=tall?46:wide<1.2?33:26,dist=zoom||Math.max(low,Math.min(56,(Math.max(0,y)*.5+6.5)/.384)),lead=Math.max(-1,Math.min(1,s.v[0]/26))*dist*.384*wide*(tall?.35:.3);
 return {at:[x+lead,y>0?y*.52+.6:Math.max(BED+dist*.3,y*.86+.6),0],from:[x+lead,(y>0?y*.52:y*.86)+dist*.13+1.5,dist]}}};
let zoom=0;export const near=d=>{zoom=d}; // for pictures taken close up
export const setView=k=>{if(VIEWS[k])mode=k};
export function cut(){cur=null}
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),C=new T.Color(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),q2=new T.Quaternion(),none=M.clone().makeScale(0,0,0);
const inst=(m,i,x,y,z,sx,sy,sz,rx,ry,rz)=>{M.compose(V(x,y,z),Q.setFromEuler(E.set(rx||0,ry||0,rz||0)),V(sx,sy,sz));m.setMatrixAt(i,M)};
const CORAL=['#ff7f6b','#ffb14e','#e56aa0','#9a7be0','#ffd36b'];
function bottom(cx){const k0=Math.round(cx/12);if(k0===here)return;here=k0;let r=0,c=0,w=0;const y=BED-1.6;
 for(let k=k0-9;k<=k0+9;k++){for(let j=0;j<3&&r<60;j++){const a=rnd(k*3.1+j),s=.8+a*2.6;inst(rocks,r++,k*12+rnd(k+j*.3)*12,y+s*.25,-3-rnd(k*.7+j)*34,s*1.3,s*(.6+a*.6),s,a,a*5,0)}
  const n=rnd(k*5.3),bx=k*12+n*10,bz=-2-n*12;for(let j=0;j<6&&c<130;j++){const a=rnd(k*9+j),h=1.2+a*2.6;coral.setColorAt(c,C.set(CORAL[Math.floor(n*4.99)]));inst(coral,c++,bx+(a-.5)*3.4,y+h/2-.1,bz+(rnd(k+j*2.2)-.5)*2.4,1+a,h,1+a,(a-.5)*.5,a*6,(rnd(j+k*.4)-.5)*.8)}
  for(let j=0;j<4&&w<90;j++){const a=rnd(k*2.3+j*.7);inst(kelp,w++,k*12+5+a*4,y,-6-a*9-j,1,5+a*9,1,0,a*3,(a-.5)*.25)}}
 rocks.count=r;coral.count=c;kelp.count=w;for(const m of [rocks,coral,kelp])m.instanceMatrix.needsUpdate=true;if(coral.instanceColor)coral.instanceColor.needsUpdate=true}
export function splash(x,z,k){const f=foam.reduce((a,b)=>a.t>b.t?a:b);f.t=0;f.k=k;f.m.position.set(x,.12,z);f.m.visible=true}
/* s: the picture to draw. p, v, a, yaw: the dolphin. beat, amp, curl, roll: how he bends. hoops, fish: what is near. bits: drops and bubbles. ring, dots: where he will land */
export function draw(s,dt){time+=dt;const want=VIEWS[mode](s),k=cur?1-Math.exp(-dt*5.5):1;if(!cur)cur={at:want.at.slice(),from:want.from.slice()};for(let i=0;i<3;i++){cur.at[i]+=(want.at[i]-cur.at[i])*k;cur.from[i]+=(want.from[i]-cur.from[i])*k}
 cam.position.set(...cur.from);if(s.shake&&!calm)cam.position.y+=Math.sin(time*70)*s.shake;cam.lookAt(...cur.at);const cx=cur.at[0],d=cur.from[2];scene.fog.near=d+8;scene.fog.far=d+88;
 back.position.set(cx,0,FAR);sea.position.set(cx,0,(FRONT+FAR)/2);glass.position.x=cx;for(const m of [back,sea,glass])m.material.uniforms.t.value=time;bottom(cx);
 for(const f of far){if(f.i===undefined){f.m.position.x=cx;continue}const n=f.cloud?9:8,span=f.gap*n,off=f.cloud?cx*.55+time*.6:cx*(f.slow?.8:.45),b=f.i*f.gap+rnd(f.i+.2)*f.gap*.4;let x=(b-(cx-off))%span;if(x<-span/2)x+=span;if(x>span/2)x-=span;f.m.position.set(cx+x,f.cloud?f.y:f.m.userData.boat?Math.sin(time*1.1+f.i)*.25:0,f.z);if(f.m.userData.boat)f.m.rotation.z=Math.sin(time*.9+f.i)*.04}
 hero.position.set(...s.p);hero.quaternion.setFromAxisAngle(Y,-s.yaw).multiply(q2.setFromAxisAngle(Z,s.a)).multiply(q2.setFromAxisAngle(X,s.roll));pose(s.beat,s.amp,s.curl);
 hoops.forEach((g,i)=>{const h=s.hoops[i];g.visible=!!h;if(h){g.position.set(h.x,h.y+Math.sin(time*1.4+h.x)*.18,h.z);g.scale.setScalar(h.pop?1+h.pop*.6:1);g.rotation.z=time*.5}});
 let n=0;for(const f of s.fish){if(n>=60)break;const y=f.y+Math.sin(time*2+f.x)*.25,w=Math.sin(time*9+f.x*2)*.35;inst(fish,n,f.x,y,f.z,1,1,1,0,w*.4,0);inst(tails,n++,f.x-.68,y,f.z,1,1,1,0,w,0)}fish.count=tails.count=n;fish.instanceMatrix.needsUpdate=tails.instanceMatrix.needsUpdate=true;
 n=0;for(const b of s.bits){if(n>=260)break;drops.setColorAt(n,C.set(b.col));inst(drops,n++,b.p[0],b.p[1],b.p[2],b.r,b.r*(b.long||1),b.r,0,0,b.spin||0)}drops.count=n;drops.instanceMatrix.needsUpdate=true;if(drops.instanceColor)drops.instanceColor.needsUpdate=true;
 ring.visible=!!s.ring;if(s.ring){ring.position.set(s.ring[0],.15,s.ring[2]);const g=s.good;ring.material.color.set(g?'#ffdc7c':'#ffffff');ring.children[0].visible=g;ring.scale.setScalar(g?1.25+.08*Math.sin(time*9):.9)}
 dots.count=s.dots.length;s.dots.forEach((p,i)=>inst(dots,i,p[0],p[1],p[2],1,1,1));dots.instanceMatrix.needsUpdate=true;
 for(const f of foam){f.t+=dt;const k=f.t/1.3;f.m.visible=k<1;if(k<1){f.m.scale.setScalar(1+k*5*f.k);f.m.material.opacity=(1-k)*.8}}
 gl.render(scene,cam)}
export function resize(){const w=cv.clientWidth||1,h=cv.clientHeight||1;W=w;H=h;gl.setPixelRatio(Math.min(devicePixelRatio||1,2)*qual);gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();cut()}
let qual=1;export function quality(q){qual=q;gl.setPixelRatio(Math.min(devicePixelRatio||1,2)*q);gl.setSize(W,H,false)}
export function toScreen(p){const v=V(...p).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H]}
export const info=()=>({calls:gl.info.render.calls,tris:gl.info.render.triangles,geos:gl.info.memory.geometries,tex:gl.info.memory.textures,mode});
export function end(){gl.dispose();gl.forceContextLoss&&gl.forceContextLoss()}
