// The 3D view of Flip Tide: the lagoon, the sky, the dolphin and the camera behind him. It never changes how he swims.
import * as T from '../game/lib/three.min.js';
const {BED,AREA}=window.SWIM,V=(x,y,z)=>new T.Vector3(x,y,z),rnd=n=>{const s=Math.sin(n*127.1+3.3)*43758.5;return s-Math.floor(s)},TAU=Math.PI*2,FLOOR=BED-1.6;
let goldM,whiteM,hoopM0,bandM0,gl,scene,cam,cv,W=1,H=1,calm=false,sun,dome,sea,hero,hoops=[],beams,fish,tails,drops,ring,dots,foam=[],dust,buoys,boats=[],time=0,cur=null;
const std=o=>new T.MeshStandardMaterial({roughness:.7,...o}),flat=(c,o)=>new T.MeshBasicMaterial({color:c,fog:false,...o});
const DRY=[new T.Plane(new T.Vector3(0,1,0),.4)],land=(c,o)=>flat(c,{clippingPlanes:DRY,...o}); // land and boats are only drawn above the water
const WAVE='float wave(float x,float z,float t){return sin(x*.33+t*1.5)*.16+sin(x*.83-t*1.9+z*.3)*.09+sin(z*.5+t*1.2)*.12;}';
const put=(m,x,y,z)=>{m.position.set(x,y,z);return m},ball=(r,c,x,y,z,sx=1,sy=1,sz=1,mt)=>{const m=put(new T.Mesh(new T.SphereGeometry(r,16,12),mt||std({color:c})),x,y,z);m.scale.set(sx,sy,sz);return m};

/* ---- the dolphin: one smooth body that bends, with fins. He faces +x, his back is +y ---- */
// from the tip of his beak to his tail: how far along (0 to 1), half height, half width, middle
const LINE=[[0,.02,.02,-.13],[.03,.075,.08,-.13],[.1,.1,.105,-.12],[.135,.15,.15,-.09],[.17,.27,.25,-.02],[.23,.36,.33,.02],[.33,.44,.4,.02],[.45,.46,.41,.01],[.58,.39,.34,.02],[.7,.28,.23,.05],[.81,.17,.13,.07],[.9,.1,.075,.08],[.97,.07,.05,.08],[1,.02,.02,.08]],LONG=3.7,NOSE=1.75,RIM=18;
let body,rest,flukes,fins,skin,coat='ocean',along=[];
// his looks. up, side, low: back, sides and belly. fin: his fins. mark(along, height, angle): another color for some places, or nothing
const COATS={ocean:{up:'#3b82ab',side:'#6fb3cf',low:'#f6f1e4'},sunset:{up:'#e2513c',side:'#ffa64f',low:'#fff0b8'},
 orca:{up:'#1a222d',side:'#1f2936',low:'#ffffff',mark:(x,h)=>x>.27&&x<.4&&h>-.05&&h<.42?'#ffffff':x>.56&&x<.66&&h>.45&&h<.92?'#9fb0bd':0},
 tiger:{up:'#f08a24',side:'#ffb650',low:'#fff3da',fin:'#d97413',mark:(x,h)=>x>.3&&h>-.25&&Math.sin(x*62+h*1.6)>.45?'#40230f':0},
 galaxy:{up:'#33226e',side:'#7b4cc4',low:'#f0c8ff',mark:(x,h,q)=>h>-.2&&rnd(Math.round(x*90)*7.3+Math.round(q*6)*3.1)>.86?'#ffffff':0}};
export function wear(k){coat=COATS[k]?k:'ocean';if(!body)return;const o=COATS[coat],up=new T.Color(o.up),side=new T.Color(o.side),low=new T.Color(o.low),c=new T.Color(),A=body.geometry.attributes.color;
 along.forEach(([x,h,q],i)=>{const m=o.mark&&o.mark(x,h,q);if(m)c.set(m);else if(h<-.35)c.copy(low);else if(h<.25)c.copy(low).lerp(side,Math.min(1,(h+.35)/.22));else c.copy(side).lerp(up,Math.min(1,(h-.25)/.3));c.toArray(A.array,i*3)});A.needsUpdate=true;skin.color.set(o.fin||o.up)}
export const worn=()=>coat;
function dolphin(){const g=new T.Group(),n=LINE.length,sub=5,rows=(n-1)*sub+1,pos=[],col=[],idx=[];along=[];
 for(let i=0;i<rows;i++){const k=Math.min(n-2,Math.floor(i/sub)),f=i/sub-k,a=LINE[k],b=LINE[k+1],e=f*f*(3-2*f),L=[a[0]+(b[0]-a[0])*f,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*e)];
  for(let j=0;j<=RIM;j++){const q=j/RIM*TAU,s=Math.sin(q);pos.push(NOSE-L[0]*LONG,L[3]+s*L[1],Math.cos(q)*L[2]);
   const h=s+(L[0]<.14?.15:0)-(L[0]>.6?(L[0]-.6)*1.8:0);along.push([L[0],h,q]);col.push(1,1,1)}}
 for(let i=0;i<rows-1;i++)for(let j=0;j<RIM;j++){const a=i*(RIM+1)+j,b=a+RIM+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();rest=Float32Array.from(pos);
 body=new T.Mesh(geo,std({vertexColors:true,roughness:.35,side:T.DoubleSide}));body.frustumCulled=false;g.add(body);
 skin=std({roughness:.4,side:T.DoubleSide});const dark='#16303f',fin=(pts,thick)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i+=2)s.quadraticCurveTo(...pts[i],...pts[i+1]);const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1,curveSegments:6}),skin);m.geometry.translate(0,0,-thick/2);return m};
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
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),C=new T.Color(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),q2=new T.Quaternion(),pv=V(),sv=V();
const inst=(m,i,x,y,z,sx,sy,sz,rx,ry,rz)=>{M.compose(pv.set(x,y,z),Q.setFromEuler(E.set(rx||0,ry||0,rz||0)),sv.set(sx,sy,sz));m.setMatrixAt(i,M)};
const CORAL=['#ff7f6b','#ffb14e','#e56aa0','#9a7be0','#ffd36b'];
const ripples=()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#e0c98f';g.fillRect(0,0,256,256);g.lineCap='round';for(let i=0;i<46;i++){const x=rnd(i)*256,y=rnd(i+.4)*256,l=20+rnd(i+.7)*46;g.strokeStyle=i%2?'#f2e2b4':'#cdb47a';g.lineWidth=2+rnd(i+.2)*4;for(const [ox,oy] of [[0,0],[-256,0],[0,-256],[256,0],[0,256]]){g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+l/2+ox,y-9+oy,x+l+ox,y+oy);g.stroke()}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(46,46);t.anisotropy=4;return t};
export function init(canvas,reduced){cv=canvas;calm=reduced;
 gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});gl.toneMapping=T.NoToneMapping;gl.localClippingEnabled=true;
 scene=new T.Scene();scene.fog=new T.Fog('#13698f',12,120);cam=new T.PerspectiveCamera(62,1,.3,1200);
 scene.add(new T.HemisphereLight('#f2fbff','#3b7f9c',2.2));sun=new T.DirectionalLight('#fff0cc',2);sun.position.set(-40,90,30);scene.add(sun);
 // sky above, and the deep blue all round when the camera is under water
 dome=new T.Mesh(new T.SphereGeometry(900,32,20),new T.ShaderMaterial({uniforms:{under:{value:0}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float under;varying vec3 vD;void main(){float h=normalize(vD).y;vec3 c;
  if(under<.5){c=mix(vec3(1.,.80,.60),vec3(.98,.90,.78),smoothstep(0.,.1,h));c=mix(c,vec3(.56,.82,.86),smoothstep(.06,.32,h));c=mix(c,vec3(.16,.47,.68),smoothstep(.3,.9,h));}
  else{c=mix(vec3(.02,.17,.31),vec3(.075,.41,.56),smoothstep(-.5,.05,h));c=mix(c,vec3(.25,.72,.80),smoothstep(.05,.8,h));}
  gl_FragColor=vec4(pow(c,vec3(2.2)),1.);\n#include <colorspace_fragment>\n}`}));dome.renderOrder=-3;dome.frustumCulled=false;scene.add(dome);
 // the surface follows the camera. Close by it is clear, so the dolphin shows through; far away it is solid
 sea=new T.Mesh(new T.RingGeometry(.001,1,72,46).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{t:{value:0},eye:{value:V()}},transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:'uniform float t;varying vec3 vW;'+WAVE+'void main(){vec3 q=position;float r=length(q.xz);q.xz*=r*r*850.;vec4 w=modelMatrix*vec4(q,1.);w.y+=wave(w.x,w.z,t)*(1.-smoothstep(60.,200.,r*r*r*850.));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float t;uniform vec3 eye;varying vec3 vW;void main(){float d=distance(vW.xz,eye.xz),r=sin(vW.x*.55+sin(vW.z*.45+t)*1.6+t*1.3)*sin(vW.z*.7+vW.x*.13-t*.9),k=1.-smoothstep(50.,190.,d),s=smoothstep(.70,.95,r)*k;
  if(eye.y<0.){float up=clamp(-eye.y/(d+.01),0.,1.);vec3 c=mix(vec3(.10,.48,.62),vec3(.62,.94,.94),smoothstep(.15,1.1,up))+vec3(.22)*s;gl_FragColor=vec4(pow(c,vec3(2.2)),mix(.96,.6,up));}
  else{vec3 c=mix(vec3(.06,.55,.64),vec3(.62,.80,.78),smoothstep(60.,520.,d))+vec3(.28,.30,.25)*s;float steep=clamp(eye.y/(d+.01),0.,1.);gl_FragColor=vec4(pow(c,vec3(2.2)),mix(mix(.9,.45,steep),1.,smoothstep(20.,90.,d)));}
  #include <colorspace_fragment>
  }`}));sea.renderOrder=1;sea.frustumCulled=false;scene.add(sea);
 const bed=new T.Mesh(new T.PlaneGeometry(700,700).rotateX(-Math.PI/2),std({map:ripples()}));bed.position.y=FLOOR;scene.add(bed);
 const many=(geo,mat,n)=>{const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;scene.add(m);return m};
 // coral gardens, sea grass and rocks all over the bed, and a ring of big rocks past the buoys
 const spot=(i,k)=>{const a=rnd(i*1.7+k)*TAU,d=Math.sqrt(rnd(i*2.9+k*3.1))*(AREA+22);return [Math.cos(a)*d,Math.sin(a)*d]};
 const rocks=many(new T.IcosahedronGeometry(1,1),std({color:'#6d7f8f',flatShading:true}),170),coral=many(new T.ConeGeometry(.5,1,7),std({flatShading:true}),330),kelp=many(new T.BoxGeometry(.3,1,.1).translate(0,.5,0),std({color:'#2f9a74'}),240);
 for(let i=0;i<110;i++){const [x,z]=spot(i,5),a=rnd(i+.6),s=1+a*3.4;inst(rocks,i,x,FLOOR+s*.25,z,s*1.3,s*(.6+a*.7),s,a,a*5,0)}for(let i=110;i<170;i++){const a=(i-110)/60*TAU,s=11+rnd(i)*8,d=AREA+44+rnd(i+.3)*12;inst(rocks,i,Math.cos(a)*d,FLOOR+4+rnd(i+.8)*7,Math.sin(a)*d,s,s*1.25,s,a,a*3,0)}
 for(let i=0;i<330;i++){const g=Math.floor(i/6),[x,z]=spot(g,9),a=rnd(i+.15),h=1.6+a*3.6;coral.setColorAt(i,C.set(CORAL[g%5]));inst(coral,i,x+(rnd(i+.5)-.5)*6,FLOOR+h/2-.1,z+(rnd(i+.9)-.5)*6,1.3+a,h,1.3+a,(a-.5)*.5,a*6,(rnd(i+.35)-.5)*.8)}
 for(let i=0;i<240;i++){const g=Math.floor(i/6),[x,z]=spot(g,14),a=rnd(i+.25);inst(kelp,i,x+(rnd(i+.5)-.5)*5,FLOOR,z+(rnd(i+.7)-.5)*5,1.2,6+a*11,1,(a-.5)*.2,a*3,(rnd(i+.1)-.5)*.25)}
 buoys=many(new T.SphereGeometry(1.1,12,9),new T.MeshBasicMaterial({fog:false}),40);for(let i=0;i<40;i++)buoys.setColorAt(i,C.set(i%2?'#fff6e6':'#ff6f59'));
 // islands, a lighthouse and hills all round, far enough away never to be reached
 for(let i=0;i<13;i++){const k=[0,3,1,0,3,2,0,3,0,1,3,0,2][i],m=FARS[k](),a=i/13*TAU+.2,d=k===3?430:k===2?235:300,s=k===3?2.6:k===2?1.5:1.9;m.position.set(Math.cos(a)*d,0,Math.sin(a)*d);m.rotation.y=Math.PI/2-a+Math.PI;m.scale.setScalar(s);scene.add(m);if(k===2)boats.push(m)}
 for(let i=0;i<14;i++){const m=new T.Group(),w=flat(i%2?'#fff7ea':'#ffffff'),a=i/14*TAU+rnd(i)*.3;for(let k=0;k<5;k++)m.add(ball(1,'',(k-2)*4.2,rnd(i*7+k)*2.4,0,4.6-Math.abs(k-2)*.9,2.5-Math.abs(k-2)*.5,1.5,w));m.scale.setScalar(4);m.position.set(Math.cos(a)*560,120+rnd(i+.5)*150,Math.sin(a)*560);m.rotation.y=Math.PI/2-a;scene.add(m)}
 fish=many(new T.SphereGeometry(.5,10,8).scale(1.35,.75,.45),std({color:'#ffb347',roughness:.4}),70);tails=many(new T.ConeGeometry(.36,.6,4).rotateZ(-Math.PI/2).scale(1,1,.3),std({color:'#ff7e5f'}),70);
 dust=many(new T.SphereGeometry(.05,5,4),flat('#c9f2f0',{transparent:true,opacity:.6}),90);
 drops=many(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({fog:false}),260);drops.renderOrder=4;drops.count=0;
 dots=many(new T.SphereGeometry(.17,7,5),flat('#ffffff',{transparent:true,opacity:.8}),16);dots.renderOrder=4;dots.count=0;
 ring=new T.Mesh(new T.TorusGeometry(2.1,.19,8,36).rotateX(Math.PI/2),flat('#ffffff',{depthTest:false,transparent:true}));ring.renderOrder=3;ring.add(new T.Mesh(new T.CircleGeometry(1.8,30).rotateX(-Math.PI/2),flat('#ffdc7c',{transparent:true,opacity:.6,depthTest:false})));ring.children[0].renderOrder=3;ring.visible=false;scene.add(ring);
 const hoopG=new T.TorusGeometry(4,.34,10,40),bandG=new T.TorusGeometry(4,.38,10,6,TAU/14),hoopM=std({color:'#ffc93c',emissive:'#7a4b00',roughness:.35,fog:false}),bandM=std({color:'#ff6f59',fog:false});goldM=std({color:'#ffd84a',emissive:'#c98a00',roughness:.2,fog:false});whiteM=std({color:'#ffffff',emissive:'#8a8a7a',fog:false});hoopM0=hoopM;bandM0=bandM;const haloG=new T.TorusGeometry(5,.16,8,40); // a golden hoop has white bands and a second ring around it
 for(let i=0;i<16;i++){const g=new T.Group();g.add(new T.Mesh(hoopG,hoopM));for(let k=0;k<6;k++){const b=new T.Mesh(bandG,bandM);b.rotation.z=k*TAU/6;g.add(b)}g.add(new T.Mesh(haloG,goldM));scene.add(g);hoops.push(g)}
 // a pale beam of light hangs under each hoop, so that it can be found from below
 beams=many(new T.CylinderGeometry(1.1,2,1,14,1,true).translate(0,-.5,0),flat('#ffe9a0',{transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide}),16);beams.renderOrder=2;
 for(let i=0;i<6;i++){const m=new T.Mesh(new T.RingGeometry(.86,1,40).rotateX(-Math.PI/2),flat('#ffffff',{transparent:true,depthWrite:false,side:T.DoubleSide}));m.renderOrder=2;m.visible=false;scene.add(m);foam.push({m,t:9})}
 hero=dolphin();hero.scale.setScalar(1.2);wear(coat);scene.add(hero);cut()}

/* ---- the camera, behind him. It turns with his course but never rolls or tumbles, which is easier on the stomach ---- */
let zoom=0;export const near=d=>{zoom=d}; // for pictures taken close up
export function cut(){cur=null}
const wrap=a=>a-TAU*Math.round(a/TAU);
function follow(s,dt){const [x,y,z]=s.p,tall=W/H<1,sp=Math.hypot(s.v[0],s.v[1]),air=y>.2,back=zoom||(tall?13.5:10.5)+(air?Math.min(12,y*.55):0)+(calm?0:Math.max(0,sp-15)*.09),pitch=Math.atan2(s.v[1],Math.max(4,s.v[0]));
 // in the air it stays above the water and looks a little down, so that the landing ring is in view
 const want={yaw:s.yaw,back,up:air?3.2+y*.12:3-pitch*2.6,look:air?-y*.34:pitch*4.4,ahead:air?6+Math.min(8,y*.3):8,p:[x,y,z]};
 if(!cur)cur={...want,p:want.p.slice()};const k=1-Math.exp(-dt*4.2),q=1-Math.exp(-dt*3.2);cur.yaw+=wrap(want.yaw-cur.yaw)*q;for(const n of ['back','up','look','ahead'])cur[n]+=(want[n]-cur[n])*k;cur.p=want.p;
 const c=Math.cos(cur.yaw),n=Math.sin(cur.yaw);let cy=y+cur.up;if(air)cy=Math.max(cy,1.6);else if(y<-1.2)cy=Math.min(cy,-.7);cy=Math.max(cy,FLOOR+1.4);if(cur.y===undefined)cur.y=cy;cur.y+=(cy-cur.y)*(1-Math.exp(-dt*11));
 // straight through the surface: never half in, half out
 let ey=cur.y;if(Math.abs(ey)<.45)ey=ey<0?-.45:.45;cam.position.set(x-c*cur.back,ey,z-n*cur.back);if(s.shake&&!calm)cam.position.y+=Math.sin(time*70)*s.shake;cam.lookAt(x+c*cur.ahead,y+cur.look+.6,z+n*cur.ahead)}
export function splash(x,z,k){const f=foam.reduce((a,b)=>a.t>b.t?a:b);f.t=0;f.k=k;f.m.position.set(x,.14,z);f.m.visible=true}
/* s: the picture to draw. p, v, a, yaw: the dolphin. beat, amp, curl, roll: how he bends and banks. hoops, fish: what is there. bits: drops and bubbles. ring, dots: where he will land */
export function draw(s,dt){time+=dt;follow(s,dt);const e=cam.position,under=e.y<0;scene.fog.color.set(under?'#13698f':'#2a9db0');scene.fog.near=under?10:14;scene.fog.far=under?105:70;
 dome.position.copy(e);dome.material.uniforms.under.value=under?1:0;sea.position.set(e.x,0,e.z);sea.material.uniforms.t.value=time;sea.material.uniforms.eye.value.copy(e);
 hero.position.set(...s.p);hero.quaternion.setFromAxisAngle(Y,-s.yaw+(s.turn||0)).multiply(q2.setFromAxisAngle(Z,s.a)).multiply(q2.setFromAxisAngle(X,s.roll));pose(s.beat,s.amp,s.curl);
 let n=0;hoops.forEach((g,i)=>{const h=s.hoops[i];g.visible=!!h;if(h){if(g.gold!==!!h.gold){g.gold=!!h.gold;g.children.forEach((m,k)=>{if(k===7)m.visible=g.gold;else m.material=k?(g.gold?whiteM:bandM0):g.gold?goldM:hoopM0})}const y=h.y+Math.sin(time*1.4+i)*.2;g.position.set(h.x,y,h.z);g.scale.setScalar(h.pop?1+h.pop*.6:1);g.rotation.set(0,Math.atan2(e.x-h.x,e.z-h.z)+.35*Math.sin(h.yaw),0);if(!h.pop)inst(beams,n++,h.x,y-4,h.z,1,y-4-FLOOR,1)}});beams.count=n;beams.instanceMatrix.needsUpdate=true;
 n=0;for(const f of s.fish){if(n>=70)break;const y=f.y+Math.sin(time*2+f.x)*.25,w=Math.sin(time*9+f.x*2)*.35,c=Math.cos(f.yaw),q=Math.sin(f.yaw);inst(fish,n,f.x,y,f.z,1,1,1,0,-f.yaw+w*.4,0);inst(tails,n++,f.x-c*.8,y,f.z-q*.8,1,1,1,0,-f.yaw+w,0)}fish.count=tails.count=n;fish.instanceMatrix.needsUpdate=tails.instanceMatrix.needsUpdate=true;
 // specks in the water drift past, which shows how fast he goes
 const box=(v,c)=>c+((v-c)%36+54)%36-18;dust.visible=under;if(under){for(let i=0;i<90;i++){const y=box(rnd(i+.4)*36,e.y);inst(dust,i,box(rnd(i)*36,e.x),Math.min(-.3,Math.max(FLOOR,y)),box(rnd(i+.8)*36,e.z),1,1,1)}dust.instanceMatrix.needsUpdate=true}
 for(let i=0;i<40;i++){const a=i/40*TAU;inst(buoys,i,Math.cos(a)*(AREA+4),.25+Math.sin(time*1.6+i)*.22,Math.sin(a)*(AREA+4),1,1.1,1)}buoys.instanceMatrix.needsUpdate=true;
 boats.forEach((b,i)=>{b.position.y=Math.sin(time*1.1+i)*.4;b.rotation.z=Math.sin(time*.9+i)*.04});
 n=0;for(const b of s.bits){if(n>=260)break;drops.setColorAt(n,C.set(b.col));inst(drops,n++,b.p[0],b.p[1],b.p[2],b.r,b.r,b.r)}drops.count=n;drops.instanceMatrix.needsUpdate=true;if(drops.instanceColor)drops.instanceColor.needsUpdate=true;
 ring.visible=!!s.ring;if(s.ring){ring.position.set(s.ring[0],.2,s.ring[2]);const g=s.good;ring.material.color.set(g?'#ffdc7c':'#ffffff');ring.children[0].visible=g;ring.scale.setScalar(g?1.3+.08*Math.sin(time*9):.95)}
 dots.count=s.dots.length;s.dots.forEach((p,i)=>inst(dots,i,p[0],p[1],p[2],1,1,1));dots.instanceMatrix.needsUpdate=true;
 for(const f of foam){f.t+=dt;const k=f.t/1.3;f.m.visible=k<1;if(k<1){f.m.scale.setScalar(1+k*5*f.k);f.m.material.opacity=(1-k)*.8}}
 gl.render(scene,cam)}
let qual=1;export function quality(q){qual=q;gl.setPixelRatio(Math.min(devicePixelRatio||1,2)*q);gl.setSize(W,H,false)}
export function resize(){W=cv.clientWidth||1;H=cv.clientHeight||1;cam.fov=W/H<1?74:62;cam.aspect=W/H;cam.updateProjectionMatrix();quality(qual);cut()}
export function toScreen(p){const v=V(...p).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H,v.z<1]}
export const info=()=>({calls:gl.info.render.calls,tris:gl.info.render.triangles,geos:gl.info.memory.geometries,tex:gl.info.memory.textures,eye:cam.position.toArray()});
export function end(){gl.dispose();gl.forceContextLoss&&gl.forceContextLoss()}
