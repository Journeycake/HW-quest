// The 3D view of the pigeon catapult test: rooftops, cork, portals, catapult, effects and camera.
import * as T from './lib/three.min.js';
import {MAKE as FIRST} from './birds.js?v=25';
import {MAKE as LATER} from './birds2.js?v=25';
import {THEMES,rooftop,weld} from './themes.js?v=25';
import {breakable,bake,wreck as wreckOf} from './things.js?v=25';
const MAKE={...FIRST,...LATER};
const {frame,inRange,carry,holeOf,PIVOT,ARM,NEST,CUCKOO,v3}=window.SIM;
const V=(x,y,z)=>new T.Vector3(x,y,z),arr=a=>V(a[0],a[1],a[2]);
const SKY=['#5fb9c4','#ffe3a6','#f7b98a'],SUN='#ffb81c',MOON='#7b8cff',INK='#2a2140';
const rnd=n=>{const s=Math.sin(n*127.1+3.3)*43758.5;return s-Math.floor(s)};
let gl,scene,cam,cv,W=1,H=1,ratio=1,level=null,stat=null,ports=[],cork=[],calm=false;
const birdPlanes=[new T.Plane(),new T.Plane()];let birds,cat,cans=[],dots,arc,bits,ring,sunLight;

/* ---- painted textures ---- */
function tex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const TX={};
function textures(){
 TX.brick=tex(256,256,(g,w,h)=>{g.fillStyle='#7d3340';g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let i=-1;i<4;i++){const n=rnd(r*7+((i+4)%4));g.fillStyle=`hsl(${350+n*10} ${42+n*8}% ${43+n*9}%)`;g.fillRect(i*64+(r&1?32:0)+2,r*32+2,60,28)}},true);
 TX.roof=tex(256,256,(g,w,h)=>{g.fillStyle='#6a5887';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=rnd(i)>.5?'#725f91':'#614f7d';g.fillRect(rnd(i+.3)*w,rnd(i+.7)*h,3,3)}g.strokeStyle='#57466f';g.lineWidth=4;g.strokeRect(0,0,w,h)},true);
 TX.wood=tex(256,256,(g,w,h)=>{for(let r=0;r<4;r++){g.fillStyle=['#c58e58','#b98150','#cc975f','#bd8653'][r];g.fillRect(0,r*64,w,64);g.fillStyle='#8a5a38';g.fillRect(0,r*64,w,4);g.strokeStyle='#a8713f';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,r*64+14+i*12);g.bezierCurveTo(80,r*64+8+i*12+rnd(i+r)*10,170,r*64+20+i*12-rnd(i*r)*8,256,r*64+14+i*12);g.stroke()}}},true);
 TX.hay=tex(256,256,(g,w,h)=>{g.fillStyle='#dcab45';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.strokeStyle=['#f3d077','#b98427','#e9bd5a'][i%3];g.lineWidth=2;const x=rnd(i)*w,y=rnd(i+.5)*h,a=(rnd(i+.2)-.5)*1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*34,y+Math.sin(a)*34);g.stroke()}g.fillStyle='#ff6f59';g.fillRect(56,0,8,h);g.fillRect(192,0,8,h)},true);
 const cork=(base,a,b)=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<800;i++){g.fillStyle=i%3?a:b;g.beginPath();g.ellipse(rnd(i)*w,rnd(i+.4)*h,2+rnd(i+.1)*4,1.5+rnd(i+.6)*2.5,rnd(i+.8)*3,0,7);g.fill()}},true);
 TX.cork=cork('#e6b06c','#c98d49','#f3cb92');TX.corkNew=cork('#f4c33c','#d39a1c','#ffe48f');TX.corkFar=cork('#9d93a3','#877c90','#aea6b3');
 TX.win=tex(128,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let i=0;i<4;i++){g.fillStyle=rnd(r*4+i)>.62?'#fff0bd':'#b9aec4';g.fillRect(i*32+8,r*32+7,16,19)}},true);
 const swirl=(c1,c2,moon)=>tex(256,256,(g,w)=>{g.translate(w/2,w/2);const r=g.createRadialGradient(0,0,8,0,0,128);r.addColorStop(0,'#170f2b');r.addColorStop(.5,c2);r.addColorStop(1,c1);g.fillStyle=r;g.beginPath();g.arc(0,0,127,0,7);g.fill();g.strokeStyle='#ffffff66';g.lineWidth=7;g.lineCap='round';for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<36;i++){const a=k*2.094+i*.13*(moon?-1:1),q=22+i*2.7;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.stroke()}});
 TX.sun=swirl('#ffc93c','#d9601f');TX.moon=swirl('#93a2ff','#3a35a8',true);
 TX.sky=tex(8,512,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#3f9db0');s.addColorStop(.42,SKY[0]);s.addColorStop(.6,'#bfe0c4');s.addColorStop(.72,SKY[1]);s.addColorStop(.84,SKY[2]);s.addColorStop(1,'#c98a8a');g.fillStyle=s;g.fillRect(0,0,w,h)});
}
const std=o=>new T.MeshStandardMaterial({roughness:.85,...o});
const KIT={T,tex,std,box:(...a)=>box(...a),cyl:(...a)=>cyl(...a),rnd,V};
let M={},BASE={},look=null,place=null,scenery=null;const looks={};
function box(x0,y0,z0,x1,y1,z1,mat,uv){const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m=new T.Mesh(g,mat);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
 if(uv){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)+m.position.x,y=p.getY(i)+m.position.y,z=p.getZ(i)+m.position.z;if(Math.abs(n.getY(i))>.5)u.setXY(i,x/uv,z/uv);else if(Math.abs(n.getX(i))>.5)u.setXY(i,z/uv,y/uv);else u.setXY(i,x/uv,y/uv)}}
 m.castShadow=m.receiveShadow=true;return m}
const cyl=(r0,r1,h,mat,x,y,z,s)=>{const m=new T.Mesh(new T.CylinderGeometry(r0,r1,h,s||16),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m};

/* ---- set-up ---- */
export function init(canvas,reduced){cv=canvas;calm=reduced;
 gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.localClippingEnabled=true;gl.toneMapping=T.NoToneMapping;
 textures();scene=new T.Scene();scene.fog=new T.Fog('#f3cfa0',55,150);cam=new T.PerspectiveCamera(50,1,.1,320);
 const dome=new T.Mesh(new T.SphereGeometry(200,24,16),new T.MeshBasicMaterial({map:TX.sky,side:T.BackSide,fog:false,depthWrite:false}));dome.renderOrder=-1;scene.add(dome);scene.userData.dome=dome;
 scene.add(new T.HemisphereLight('#dff3ff','#b77d7a',1.55));sunLight=new T.DirectionalLight('#ffe2ae',2.5);sunLight.castShadow=true;sunLight.shadow.mapSize.set(2048,2048);sunLight.shadow.bias=-.0006;sunLight.shadow.normalBias=.04;const sc=sunLight.shadow.camera;sc.left=sc.bottom=-26;sc.right=sc.top=26;sc.far=90;scene.add(sunLight,sunLight.target);
 M={brick:std({map:TX.brick}),roof:std({map:TX.roof}),wood:std({map:TX.wood}),hay:std({map:TX.hay,roughness:1}),cork:std({map:TX.cork,roughness:1}),corkNew:std({map:TX.corkNew,roughness:1}),gold:std({color:'#ffc93c',roughness:.4,metalness:.25}),corkFar:std({map:TX.corkFar,roughness:1}),trim:std({color:'#fff1d0'}),plum:std({color:'#5b4875'}),steel:std({color:'#c3ccd4',roughness:.35,metalness:.4}),coral:std({color:'#ff6f59',roughness:.55}),teal:std({color:'#3d9c98'}),spoon:std({color:'#f0c987'}),wall:std({color:'#d98f6c',map:TX.win}),glass:new T.MeshStandardMaterial({color:'#d8f7f4',transparent:true,opacity:.2,roughness:.05,metalness:.1,depthWrite:false,side:T.DoubleSide}),jelly:new T.MeshStandardMaterial({color:'#e8508f',transparent:true,opacity:.82,roughness:.12,emissive:'#7a1f58',emissiveIntensity:.35}),moss:['#3e5238','#6c8450','#97a865'].map(c=>std({color:c})),egg:std({color:'#8fd0cf',roughness:.4}),speck:std({color:'#5a3b2a'}),blue:std({color:'#6f86a6'}),pale:std({color:'#e9e6da'}),straw:['#8f6130','#cf9640','#ecc66b'].map(c=>std({color:c}))};
 BASE=M;scenery=new T.Group();scene.add(scenery);city(scenery);catapult();effects();
 setBird('scrap');
}
// each bird is modelled the first time it is picked, then kept
const flock={};
export function setBird(k){if(birds)birds.forEach(b=>b.root.visible=false);birds=flock[k]=flock[k]||birdPlanes.map(p=>{const b=MAKE[k](p);b.root.visible=false;scene.add(b.root);return b})}
// each world can bring its own sky, materials, far scenery and props (themes.js); without one it is today's city
function dress(L){const w=(window.WORLDS||[]).find(w=>w.id===L.world),k=w&&THEMES[w.theme]?w.theme:'';if(k===place)return;place=k;look=null;M=BASE;if(k){look=looks[k]=looks[k]||THEMES[k](KIT);M={...BASE,...look.mats}}
 for(const q in looks)if(looks[q].far)looks[q].far.visible=false;scenery.visible=!look;if(look){if(!look.far.parent)scene.add(look.far);look.far.visible=true}
 scene.userData.dome.material.map=look?look.sky:TX.sky;scene.fog.color.set(look?look.fog:'#f3cfa0')}
function city(scene){ // far-off buildings and street, one instanced mesh each
 const n=170,g=new T.BoxGeometry(1,1,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2,u.getY(i)*2);
 const m=new T.InstancedMesh(g,std({map:TX.win}),n),d=new T.Object3D(),c=new T.Color(),cols=['#d98f7a','#c97a86','#8f86b8','#7fb3a8','#e6b27a','#a98cb0'];let k=0;
 for(let i=0;k<n&&i<900;i++){const a=rnd(i)*6.283,r=30+rnd(i+.5)*85,x=16+Math.cos(a)*r*1.15,z=Math.sin(a)*r;if(x>-16&&x<54&&Math.abs(z)<19)continue;const w=6+rnd(i+.2)*7,h=9+rnd(i+.8)*(r>60?26:13)*(x>50?1.15:.8);d.position.set(x,-14+h/2,z);d.scale.set(w,h,6+rnd(i+.4)*7);d.rotation.y=0;d.updateMatrix();m.setMatrixAt(k,d.matrix);m.setColorAt(k,c.set(cols[i%6]));k++}
 m.count=k;scene.add(m);
 const st=new T.Mesh(new T.PlaneGeometry(400,400),std({color:'#6d6280'}));st.rotation.x=-Math.PI/2;st.position.y=-14;scene.add(st);
 for(let i=0;i<9;i++){const g=new T.Group();for(let j=0;j<4;j++){const s=new T.Mesh(new T.SphereGeometry(3+rnd(i*4+j)*3,12,8),new T.MeshBasicMaterial({color:'#fff3d8',fog:false,transparent:true,opacity:.85}));s.scale.y=.5;s.position.set(j*4.5-7,rnd(i+j)*1.5,rnd(i*j)*3);g.add(s)}const a=rnd(i+40)*6.283;g.position.set(20+Math.cos(a)*120,34+rnd(i+60)*28,Math.sin(a)*120);g.lookAt(20,g.position.y,0);scene.add(g)}}
function catapult(){cat=new T.Group();scene.add(cat);cat.position.set(PIVOT[0],0,PIVOT[2]);const add=(m,p)=>{(p||cat).add(m);return m},y=PIVOT[1];
 [-.55,.55].forEach(z=>{for(const s of [-1,1]){const l=add(cyl(.09,.11,1.5,M.wood,s*.38,.52,z));l.rotation.z=s*.58}});
 const ax=add(cyl(.1,.1,1.5,M.steel,0,y,0));ax.rotation.x=Math.PI/2;[-.78,.78].forEach(z=>{const n=add(cyl(.2,.2,.12,M.coral,0,y,z,6));n.rotation.x=Math.PI/2});
 add(box(-1.1,0,-.75,1,.16,-.45,M.wood,1.5));add(box(-1.1,0,.45,1,.16,.75,M.wood,1.5));
 const arm=new T.Group();arm.position.y=y;cat.add(arm);const s=add(cyl(.075,.1,ARM+.4,M.spoon,(ARM-.4)/2-.15,0,0),arm);s.rotation.z=-Math.PI/2;
 const bowl=new T.Mesh(new T.SphereGeometry(.62,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),std({color:'#e2b36c',side:T.DoubleSide}));bowl.scale.y=.42;bowl.castShadow=true;bowl.position.set(ARM,.12,0);
 const hold=new T.Group();hold.add(bowl);hold.scale.y=-1;arm.add(hold);
 const band=add(cyl(.05,.05,1,M.coral,0,0,0,8));
 // the stronger catapult: a big spring on each side, a second beam and gold straps on the arm
 const boost=new T.Group(),strap=new T.Group();[-.98,.98].forEach(z=>{const c=coil(.24,1.05,5,.05);c.position.set(-.1,.12,z);boost.add(c,cyl(.3,.3,.08,M.gold,-.1,.1,z),cyl(.3,.3,.08,M.gold,-.1,1.2,z))});
 {const beam=cyl(.06,.08,ARM,M.gold,ARM/2-.2,-.17,0,8);beam.rotation.z=-Math.PI/2;strap.add(beam);for(const x of [.15,.6,1.05]){const r=cyl(.2,.2,.12,M.gold,x,-.07,0,10);r.rotation.z=-Math.PI/2;strap.add(r)}arm.add(strap)}
 cat.add(boost);cat.userData={arm,band,boost:{set visible(v){boost.visible=strap.visible=v}}}}
// a coil spring standing on y = 0
function coil(r,h,turns,thick){const at=new T.Curve();at.getPoint=(t,o)=>(o||V()).set(Math.cos(t*turns*6.283)*r,t*h,Math.sin(t*turns*6.283)*r);const m=new T.Mesh(new T.TubeGeometry(at,turns*10,thick,5),M.gold);m.castShadow=true;return m}
// the bouncier bird: a little spring under each foot
const feet={on:false,list:[]},UP=new T.Vector3(0,1,0);
function springs(s){if(feet.on&&!feet.list.length)feet.list=[0,1].map(()=>{const m=coil(.13,.34,3,.035);scene.add(m);return m});
 feet.list.forEach((m,i)=>{const q=s.feet&&s.feet[i];m.visible=!!(feet.on&&q&&s.hole===null);if(!m.visible)return;const [knee,foot]=q;tmp.fromArray(foot).sub(tmp2.fromArray(knee)).normalize();m.quaternion.setFromUnitVectors(UP,tmp);m.position.fromArray(foot);const push=Math.min(1,Math.abs(s.vel[1])/12);m.scale.set(1,calm?1:.75+.6*push,1)})}
// the bird whose own quirk is upgraded has a gold star turning over his head
let crown=null;
function star(s){if(s.star&&!crown){const p=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.1:.23;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();crown=new T.Mesh(new T.ExtrudeGeometry(p,{depth:.07,bevelEnabled:false}),std({color:'#ffc93c',emissive:'#ffb81c',emissiveIntensity:.45,roughness:.4}));crown.castShadow=true;scene.add(crown)}
 if(!crown)return;crown.visible=!!s.star&&s.hole===null;if(crown.visible){crown.position.fromArray(s.star);crown.rotation.y=calm?Math.PI/2:s.t*2.2}}
// the bigger nest wears a gold ribbon and little flags
function ribbon(where,R,add){const g=new T.Group(),r=new T.Mesh(new T.TorusGeometry(R+.3,.1,8,48),M.gold);g.position.copy(arr(where));r.rotation.x=Math.PI/2;r.position.y=.5;r.castShadow=true;g.add(r);
 for(let i=0;i<10;i++){const a=i*.6283,f=new T.Mesh(new T.ConeGeometry(.2,.42,3),i%2?M.coral:M.teal);f.position.set(Math.cos(a)*(R+.42),.22,Math.sin(a)*(R+.42));f.rotation.set(Math.PI,-a,0);g.add(f)}add(g)}
function effects(){
 const mk=(n,r,c,o)=>{const m=new T.InstancedMesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,fog:false}),n);m.count=0;m.frustumCulled=false;scene.add(m);return m};
 dots=mk(160,.075,'#fffdf0',.9);arc=mk(24,.13,'#fff6dc',1);
 bits=new T.InstancedMesh(new T.SphereGeometry(1,8,6),std({}),70);bits.count=0;bits.frustumCulled=false;bits.castShadow=true;scene.add(bits)}

/* ---- building a level ---- */
// takes something out of the scene and frees its graphics memory, which removing alone doesn't do
function drop(o){scene.remove(o);o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.isInstancedMesh)m.dispose()})}
export function build(L){level=L;dress(L);if(stat)drop(stat);stat=new T.Group();scene.add(stat);const add=m=>{stat.add(m);return m};
 for(const s of L.solids){const [x0,y0,z0,x1,y1,z1,k]=s;
  if(k==='roof'||k==='roof2'){add(box(x0,y1-.35,z0,x1,y1,z1,M.roof,2));add(box(x0+.15,y0,z0+.15,x1-.15,y1-.35,z1-.15,M.brick,3));
   for(const [a,b,c,d] of [[x0,z0-.02,x1,z0+.1],[x0,z1-.1,x1,z1+.02]])add(box(a,y1-.4,b,c,y1+.02,d,M.trim)).castShadow=false}
  else if(k==='glass'){const g=add(box(x0,y0,z0,x1,y1,z1,M.glass));g.castShadow=false;g.renderOrder=3;for(let z=z0;z<=z1+.01;z+=(z1-z0)/4)add(box(x0,y0,z-.09,x1,y1,z+.09,M.teal));for(const y of [0,8,y1])add(box(x0,Math.max(0,y-.09),z0,x1,y+.09,z1,M.teal))}
  else if(k==='beam')add(box(...s.slice(0,6),M.teal));
  else if(k==='board')add(box(...s.slice(0,6),M.plum));
  else if(k==='crate')add(box(...s.slice(0,6),M.wood,1.6));
  else if(k==='jelly'){const m=add(box(...s.slice(0,6),M.jelly));m.userData.jelly=0;m.userData.y=m.position.y}
  else if(k==='hay')add(box(...s.slice(0,6),M.hay,2.4));
  else {add(box(...s.slice(0,6),M.brick,3));add(box(x0-.12,y1-.02,z0-.12,x1+.12,y1+.14,z1+.12,M.trim))}}
 (look?look.decor:decor)(L,add);nest(L.nest,L.nestR||NEST.r,add);if(L.nestR>NEST.r)ribbon(L.nest,L.nestR+NEST.wall/2,add);if(L.cuckoo)nest(L.cuckoo,CUCKOO,add,true);
 // cork: a framed board; tiles out of the portals' reach are grey
 cork=L.cork.map((k,ci)=>{const f=frame(L,{c:ci,a:0,b:0}),g=new T.Group();g.position.copy(arr(f.o));g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(arr(f.r),arr(f.u),arr(f.n)));add(g);
  const tiles=new T.Group(),nx=Math.round(k.hr*2),ny=Math.round(k.hu*2),tw=k.hr*2/nx,th=k.hu*2/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=-k.hr+tw*(i+.5),b=-k.hu+th*(j+.5),t=box(a-tw/2,b-th/2,0,a+tw/2,b+th/2,.035,!inRange(L,{c:ci,a,b})?M.corkFar:L.near&&!inRange({...L,range:L.near},{c:ci,a,b})?M.corkNew:M.cork,2);tiles.add(t)}g.add(weld(T,tiles)); // one mesh for each colour of tile
  for(const [a,b,c,d] of [[-k.hr-.12,-k.hu-.12,k.hr+.12,-k.hu],[-k.hr-.12,k.hu,k.hr+.12,k.hu+.12],[-k.hr-.12,-k.hu,-k.hr,k.hu],[k.hr,-k.hu,k.hr+.12,k.hu]])g.add(box(a,b,0,c,d,.08,M.coral));
  const hit=new T.Mesh(new T.PlaneGeometry(k.hr*2+1,k.hu*2+1),new T.MeshBasicMaterial({visible:false}));hit.position.z=.05;hit.userData.c=ci;g.add(hit);return hit});
 cat.userData.boost.visible=L.power>1;feet.on=!!L.bouncy;
 ports.forEach(p=>drop(p.g));ports=(L.portals||[]).map((_,i)=>portal(i));
 cans.forEach(drop);cans=(L.cans||[]).map((c,i)=>{const kind=c[3]||'small',g=window.SIM.THINGS[kind].breaks?breakable(KIT,place,kind,i,window.SIM.thing(c)):bake(KIT,look?look.can(i,kind):rooftop(KIT,i,kind));
  scene.add(g);return g});
 const xs=L.solids.filter(s=>/roof/.test(s[6])).flatMap(s=>[s[0],s[3]]);sunLight.target.position.set((Math.min(...xs)+Math.max(...xs))/2,0,0);sunLight.position.copy(sunLight.target.position).add(V(-16,34,-19))}
export const wreck=kind=>wreckOf(place,kind);
function decor(L,add){ // scenery out of the way of play
 const at=(x,z,y)=>{const g=new T.Group();g.position.set(x,y||0,z);add(g);return g};
 const R=L.solids.find(s=>s[6]==='roof')||[0,0,-7,6,0,7],v=at(Math.min(4.9,R[3]-.9),Math.min(6.1,R[5]-.9));v.add(cyl(.32,.32,1.1,M.steel,0,.55,0),cyl(.5,.5,.12,M.steel,0,1.25,0));
 // washing line with odd socks
 const line=at(1,-5.6);line.add(cyl(.05,.05,2.6,M.wood,-2.2,1.3,0),cyl(.05,.05,2.6,M.wood,2.2,1.3,0));const r=cyl(.015,.015,4.4,M.trim,0,2.5,0,5);r.rotation.z=Math.PI/2;line.add(r);['coral','teal','trim','plum','coral'].forEach((c,i)=>{const s=new T.Group();s.position.set(-1.6+i*.8,2.45,0);s.add(box(-.13,-.7,-.05,.13,0,.05,M[c]),box(-.13,-.8,-.05,.34,-.58,.05,M[c]));s.rotation.x=.1*Math.sin(i*2);line.add(s)})}
function nest(where,r0,add,hidden){const g=new T.Group(),mats=hidden?M.moss:M.straw;g.position.copy(arr(where));add(g);const R=r0+NEST.wall/2;
 const base=new T.Mesh(new T.CylinderGeometry(r0+.1,r0-.1,.12,24),mats[0]);base.position.y=.06;base.receiveShadow=true;g.add(base);
 const tw=new T.CylinderGeometry(.045,.035,1.5,5),d=new T.Object3D();mats.forEach((m,j)=>{const n=90,im=new T.InstancedMesh(tw,m,n);for(let i=0;i<n;i++){const q=i+j*200,a=rnd(q)*6.283,y=.06+rnd(q+.3)*(NEST.h-.08),r=R+(rnd(q+.6)-.5)*NEST.wall*1.1;d.position.set(Math.cos(a)*r,y,Math.sin(a)*r);d.rotation.set(Math.PI/2+(rnd(q+.1)-.5)*.5,0,a+(rnd(q+.9)-.5)*.5,'YXZ');d.rotation.set(0,0,0);d.lookAt(d.position.x-Math.sin(a+(rnd(q+.9)-.5)*.7),d.position.y+(rnd(q+.1)-.5)*.6,d.position.z+Math.cos(a+(rnd(q+.9)-.5)*.7));d.rotateX(Math.PI/2);d.updateMatrix();im.setMatrixAt(i,d.matrix)}im.castShadow=im.receiveShadow=true;g.add(im)});
 if(hidden){cuckooBird(g,R);return} // no flag: this one has to be spotted
 // flag, so the goal is easy to find from far away
 const p=cyl(.05,.05,3.4,M.trim,0,1.7,R+.1);g.add(p);const s=new T.Shape();s.moveTo(0,0);s.lineTo(1.3,-.42);s.lineTo(0,-.85);const f=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false}),M.coral);f.position.set(0,3.4,R+.1);f.castShadow=true;g.add(f);g.userData.flag=f;stat.userData.flag=f}
// speckled eggs along the rim and a small round cuckoo keeping watch
function cuckooBird(g,R){const ball=(r,m,x,y,z,sx,sy)=>{const o=new T.Mesh(new T.SphereGeometry(r,14,10),m);o.position.set(x,y,z);o.scale.set(sx||1,sy||1,1);o.castShadow=true;return o};
 for(const a of [2.2,2.55,2.9]){const e=ball(.19,M.egg,Math.cos(a)*R,NEST.h+.08,Math.sin(a)*R,1,1.3);g.add(e);for(let k=0;k<5;k++){const b=k*1.3+a,y=(rnd(k+a)-.5)*.24;g.add(ball(.035,M.speck,e.position.x+Math.cos(b)*.17,e.position.y+y,e.position.z+Math.sin(b)*.17))}}
 const b=new T.Group();b.position.set(R*.75,NEST.h+.3,R*.66);b.rotation.y=2.4;b.add(ball(.32,M.blue,0,0,0,1.25),ball(.24,M.pale,.1,-.07,0,1.2),ball(.21,M.blue,.28,.36,0));
 for(const z of [-1,1])b.add(ball(.07,M.pale,.43,.42,z*.11),ball(.035,M.speck,.49,.42,z*.12));const k=new T.Mesh(new T.ConeGeometry(.06,.22,8),M.spoon);k.position.set(.56,.34,0);k.rotation.z=-Math.PI/2;b.add(k);b.add(box(-.95,-.06,-.1,-.3,.02,.1,M.blue));g.add(b)}
// jelly blocks shiver when he lands on them
export function wobble(p){let near=null,bd=1.2;stat.children.forEach(m=>{if(m.userData.jelly===undefined)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();const d=m.geometry.boundingBox.distanceToPoint(tmp.fromArray(p).sub(m.position));if(d<bd){bd=d;near=m}});if(near)near.userData.jelly=1}
function shiver(t,dt){stat.children.forEach(m=>{const u=m.userData;if(!u.jelly)return;u.jelly=u.jelly<.02?0:u.jelly*Math.exp(-3*dt);const k=1+u.jelly*.07*Math.sin(t*26);m.scale.set(2-k,k,2-k)})}
// sun has rays, moon is a crescent, so colour is never the only clue
function portal(i){const HOLE=holeOf(level),g=new T.Group(),col=i?MOON:SUN,face=new T.Mesh(new T.CircleGeometry(HOLE,40),new T.MeshBasicMaterial({map:i?TX.moon:TX.sun}));face.position.z=.06;
 const rm=std({color:col,emissive:col,emissiveIntensity:.35,roughness:.4}),rim=new T.Mesh(new T.TorusGeometry(HOLE,.1,10,44),rm);rim.position.z=.08;g.add(face,rim);
 if(i){const s=new T.Shape();s.absarc(0,0,.44,.75,Math.PI*2-.75,false);s.quadraticCurveTo(-.12,0,Math.cos(.75)*.44,Math.sin(.75)*.44);const c=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),rm);c.position.set(HOLE*.78,HOLE*.78,.08);c.rotation.z=.6;g.add(c)}
 else for(let k=0;k<12;k++){const a=k*Math.PI/6,c=new T.Mesh(new T.ConeGeometry(.12,.32,4),rm);c.position.set(Math.cos(a)*(HOLE+.24),Math.sin(a)*(HOLE+.24),.08);c.rotation.z=a-Math.PI/2;g.add(c)}
 const sel=new T.Group();for(let k=0;k<16;k++){const a=k*Math.PI/8,m=new T.Mesh(new T.SphereGeometry(.06,8,6),new T.MeshBasicMaterial({color:'#fffdf0'}));m.position.set(Math.cos(a)*(HOLE+.52),Math.sin(a)*(HOLE+.52),.1);sel.add(m)}g.add(sel);
 // arrow showing which way Scrap comes out
 const ar=new T.Group(),am=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.85});const st=new T.Mesh(new T.CylinderGeometry(.05,.05,1.1,8),am),hd=new T.Mesh(new T.ConeGeometry(.17,.4,12),am);st.rotation.x=hd.rotation.x=Math.PI/2;st.position.z=.7;hd.position.z=1.4;ar.add(st,hd);g.add(ar);
 scene.add(g);return {g,face,sel,ar}}

/* ---- camera ---- */
const C={pos:V(-8,5,0),at:V(8,2,0),head:V(1,0,0),hold:0,orbit:{yaw:-2.6,pitch:.5,dist:24,at:V(11,3.2,0)},mode:''};
export const orbit=(dx,dy,z)=>{const o=C.orbit;o.yaw+=dx*.007;o.pitch=Math.max(-.6,Math.min(1.45,o.pitch+dy*.006));if(z)o.dist=Math.max(5,Math.min(50,o.dist*z))};
// slide the view sideways and up, by screen pixels
export function pan(dx,dy){const o=C.orbit,k=o.dist*.0016,z=level.solids.filter(s=>/roof/.test(s[6]));o.at.x+=Math.sin(o.yaw)*-dx*k;o.at.z+=Math.cos(o.yaw)*dx*k;o.at.y+=dy*k;const n=level.nest;o.at.set(Math.max(-6,Math.min(n[0]+6,o.at.x)),Math.max(Math.min(0,n[1]),Math.min(14,o.at.y)),Math.max(Math.min(...z.map(s=>s[2])),Math.min(Math.max(...z.map(s=>s[5])),o.at.z)))}
export function resetOrbit(){lookFrom('all')}
// ready-made views for Look around
export function lookFrom(name,f){const L=level.far||{},far=level.nest[0]>25,o={yaw:L.yaw||-2.3,pitch:L.pitch||.16,dist:L.dist||(far?34:26),at:L.at?arr(L.at):V(far?15:11,3.2,0)};
 if(name==='top')Object.assign(o,{yaw:Math.PI,pitch:1.45,dist:Math.max(32,o.dist*1.25)});
 else if(name==='nest')Object.assign(o,{yaw:-2.5,pitch:.5,dist:8.5,at:arr(level.nest).add(V(0,.6,0))});
 else if(name==='start')Object.assign(o,{yaw:-2.45,pitch:.3,dist:7,at:V(0,1.8,0)});
 else if(name==='portal'&&f){const n=f.n;Object.assign(o,{yaw:Math.abs(n[1])>.5?-2.3:Math.atan2(n[2],n[0])+.35,pitch:n[1]>.5?.75:n[1]<-.5?-.45:.15,dist:8.5,at:arr(f.o)})}
 C.orbit=o}
function blocked(from,to){ // how much of the way from Scrap to the camera is clear of walls
 let best=1;for(const s of level.solids){if(s[6]==='glass')continue;let t0=0,t1=1;for(let a=0;a<3;a++){const o=from.getComponent(a),d=to.getComponent(a)-o,lo=s[a]-.35,hi=s[a+3]+.35;if(Math.abs(d)<1e-6){if(o<lo||o>hi){t0=2;break}continue}let u=(lo-o)/d,v=(hi-o)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}if(t0<=t1&&t0>.001&&t0<best)best=t0}return best}
export function jumpCut(last){ // out of a portal: put the camera to one side of the exit, looking back at him
 if(loopy()||lastS&&catching(lastS))return;const o=arr(last.g.o),n=arr(last.g.n);if(Math.abs(n.y)>.5){const p=o.clone().addScaledVector(n,Math.min(3,Math.abs(n.y)*3)).addScaledVector(C.head,-6.5);p.y=Math.max(p.y,o.y+(n.y<0?-3.4:3));C.pos.copy(p)}else{const r=arr(last.g.r);C.pos.copy(o).addScaledVector(n,4.2).addScaledVector(r,3.6);C.pos.y+=1.4;C.head.copy(n)}C.at.copy(o).addScaledVector(n,1);C.hold=.4}
let lastS=null;
// one portal above the other makes an endless fall, so the camera steps back to show both, and the cork to escape by
function loopy(){const s=lastS;if(!s||!s.fr||s.fr.length<2||!level.loopView)return false;const [a,b]=s.fr;return Math.abs(a.n[1])+Math.abs(b.n[1])>1.9&&a.n[1]*b.n[1]<0&&Math.hypot(a.o[0]-b.o[0],a.o[2]-b.o[2])<2.6}
// a level where he falls down a hole after the first portal: look at the cork at the bottom until a portal is there to catch him
function catching(s){const w=level.catchView;return !!w&&s.moves.every(p=>p.c!==w.cork)}
const tmp=V(),tmp2=V();
function moveCamera(s,dt){const port=W/H<1,aimFov=port?2*Math.atan(Math.tan(33*Math.PI/180)/(W/H))*180/Math.PI:52;let fov=Math.min(82,aimFov),rate=5,look=8;
 // a tall, narrow phone screen steps back so the whole level still fits across
 if(s.look){const o=C.orbit,c=tmp2.copy(o.at);tmp.set(Math.cos(o.yaw)*Math.cos(o.pitch),Math.sin(o.pitch),Math.sin(o.yaw)*Math.cos(o.pitch)).multiplyScalar(o.dist*Math.max(1,Math.min(1.7,.75*H/W))).add(c);tmp.y=Math.max(.6,tmp.y);rate=9}
 else if(s.follow){const p=tmp2.fromArray(s.follow),v=s.vel,h=Math.hypot(v[0],v[2]);
  if(s.jumps&&catching(s)){tmp.fromArray(level.catchView.from);p.lerp(arr(level.catchView.at),.8);rate=5}
  else if(s.jumps&&loopy()){tmp.fromArray(level.loopView.from);p.lerp(arr(level.loopView.at),.75);rate=4}
  // down in a hidden nest, look in from above: walls around it would block any other view
  else if(level.cuckoo&&Math.hypot(p.x-level.cuckoo[0],p.z-level.cuckoo[2])<1.7&&p.y<level.cuckoo[1]+3){tmp.set(level.cuckoo[0]-1.5,level.cuckoo[1]+6.8,level.cuckoo[2]+.9);rate=5}
  else if(s.hook){ // dangling from a nest: step round to whichever side has a clear view, and stay there
   if(!C.perch){let best=-1;const a0=Math.atan2(C.pos.z-p.z,C.pos.x-p.x);for(const d of [0,.6,-.6,1.2,-1.2,1.8,-1.8,2.4,-2.4,3.1]){const q=V(p.x+Math.cos(a0+d)*4.2,p.y+2.3,p.z+Math.sin(a0+d)*4.2),k=blocked(p,q);if(k>best+.01){best=k;C.perch=q}}}
   tmp.copy(C.perch);rate=6;look=14}
  else{if(h>1.5)C.head.lerp(tmp.set(v[0]/h,0,v[2]/h),1-Math.exp(-2.2*dt)).normalize();const far=s.settled?4.6:6.2,side=s.settled?.5:.18;
   tmp.copy(p).addScaledVector(C.head,-far);tmp.x+=-C.head.z*far*side;tmp.z+=C.head.x*far*side;tmp.y+=s.settled?2:2.5;if(s.fallen)tmp.y+=5;
   const k=blocked(p,tmp);
   // landed right by a wall: step round to a side with room, so his act can be seen
   if(s.settled&&!s.fallen&&(C.perch||k<.8)){if(!C.perch){let best=-1;const a0=Math.atan2(tmp.z-p.z,tmp.x-p.x);for(const d of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const q=V(p.x+Math.cos(a0+d)*4.4,p.y+2.1,p.z+Math.sin(a0+d)*4.4),f=blocked(p,q);if(f>best+.01){best=f;C.perch=q}}}tmp.copy(C.perch)}
   else if(k<1)tmp.lerpVectors(p,tmp,Math.max(.3,k));rate=C.hold>0?.6:s.settled?2.5:5;look=14}}
 else{const t=s.turn*Math.PI/180*.75,b=port?11:9.6;tmp.set(-Math.cos(t)*b,port?7:5.7,-Math.sin(t)*b);tmp2.set(Math.cos(t)*7,1.7,Math.sin(t)*7);rate=4;look=6;C.head.set(Math.cos(t),0,Math.sin(t))}
 if(!s.hook&&!s.settled||s.fallen)C.perch=null;if(C.hold>0)C.hold-=dt;
 const jump=C.mode==='';C.mode='on';C.pos.lerp(tmp,jump?1:1-Math.exp(-rate*dt));C.at.lerp(tmp2,jump?1:1-Math.exp(-look*dt));
 cam.position.copy(C.pos);if(s.shake>.02){cam.position.x+=Math.sin(s.t*71)*s.shake;cam.position.y+=Math.cos(s.t*83)*s.shake}cam.lookAt(C.at);if(Math.abs(cam.fov-fov)>.1){cam.fov=fov;cam.updateProjectionMatrix()}
 scene.userData.dome.position.copy(cam.position)}

/* ---- picking ---- */
const ray=new T.Raycaster(),ndc=new T.Vector2();
export function pick(x,y){ // which cork is under the finger, and where on it
 ndc.set(x/W*2-1,1-y/H*2);ray.setFromCamera(ndc,cam);const front=cork.filter(h=>{h.getWorldDirection(tmp);return tmp.dot(ray.ray.direction)<0});const h=ray.intersectObjects(front,false)[0];if(!h)return null;
 // ignore cork hidden behind a solid wall
 if(blocked(ray.ray.origin,h.point)<.97&&solidBetween(ray.ray.origin,h.point))return null;const p=h.object.worldToLocal(h.point.clone());return {c:h.object.userData.c,a:p.x,b:p.y}}
function solidBetween(a,b){const d=tmp.subVectors(b,a),l=d.length();ray.far=l-.6;const m=stat.children.filter(o=>o.isMesh&&o.material!==M.glass),r=ray.intersectObjects(m,false).length>0;ray.far=Infinity;return r}
export function toScreen(p){tmp.fromArray(p).project(cam);return [(tmp.x+1)/2*W,(1-tmp.y)/2*H,tmp.z<1]}

/* ---- each frame ---- */
export function resize(){const r=cv.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);gl.setPixelRatio(Math.min(window.devicePixelRatio||1,2)*ratio);gl.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
export function quality(q){ratio=q;resize()}
const obj=new T.Object3D(),col=new T.Color(),FAR=new T.Plane(V(0,1,0),1e4);
const spots=(m,list,f)=>{const n=Math.min(list.length,m.instanceMatrix.count);for(let i=0;i<n;i++){obj.position.fromArray(list[i]);obj.rotation.set(0,0,0);obj.scale.setScalar(f?f(i,n):1);obj.updateMatrix();m.setMatrixAt(i,obj.matrix)}m.count=n;m.instanceMatrix.needsUpdate=true};
export function draw(s,dt){if(!calm)shiver(s.t,dt);
 s.fr=s.portals.map(p=>frame(level,p));lastS=s;
 ports.forEach((p,i)=>{const f=s.fr[i];p.g.position.copy(arr(f.o));p.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(arr(f.r),arr(f.u),arr(f.n)));if(!calm)p.face.rotation.z=s.t*(i?-1.4:1.4);p.sel.visible=s.selected===i;if(!calm)p.sel.rotation.z=s.t*.5;p.ar.visible=s.aiming||s.look});
 // catapult
 const {arm,band}=cat.userData;cat.rotation.y=-s.turn*Math.PI/180;arm.rotation.z=s.arm;const e=tmp.set(Math.cos(s.arm)*-.45,PIVOT[1]+Math.sin(s.arm)*-.45,0),f=tmp2.set(.75,.15,0);band.position.copy(e).add(f).multiplyScalar(.5);band.scale.set(1,e.distanceTo(f),1);band.quaternion.setFromUnitVectors(V(0,1,0),f.clone().sub(e).normalize());
 // Scrap, drawn twice while he is halfway through a portal
 birds.forEach(b=>b.root.visible=false);
 if(s.balls){birds[0].root.visible=true;birds[0].update(s.balls,s.mood,s.t,s.vel,dt);birdPlanes[0].copy(FAR);
  if(s.hole!==null&&s.fr.length){const a=s.fr[s.hole],b=s.fr[1-s.hole],K=carry(a,b);birdPlanes[0].setFromNormalAndCoplanarPoint(arr(a.n),arr(a.o));birdPlanes[1].setFromNormalAndCoplanarPoint(arr(b.n),arr(b.o));birds[1].root.visible=true;birds[1].update(s.balls.map(K.pt),s.mood,s.t,K.vec(s.vel),dt)}}
 springs(s);star(s);
 cans.forEach((c,i)=>{const q=s.cans[i];if(!q)return;c.visible=!q.gone;c.position.fromArray(q.p);c.rotation.set(q.rot*.7,0,q.rot)});
 const near=s.follow?5:2.5;spots(dots,s.trail.filter(p=>!(s.follow&&Math.hypot(p[0]-s.follow[0],p[1]-s.follow[1],p[2]-s.follow[2])<1.4)&&Math.hypot(p[0]-C.pos.x,p[1]-C.pos.y,p[2]-C.pos.z)>near));spots(arc,s.arc,(i,n)=>1-.6*i/n);
 const n=Math.min(70,s.bits.length);for(let i=0;i<n;i++){const b=s.bits[i],k=Math.min(1,b.life*2);obj.position.fromArray(b.p);obj.rotation.set(b.a,b.a*1.3,0);b.star?obj.scale.setScalar(.12*k):obj.scale.set(.2*k,.02,.075*k);obj.updateMatrix();bits.setMatrixAt(i,obj.matrix);bits.setColorAt(i,col.set(b.col))}bits.count=n;bits.instanceMatrix.needsUpdate=true;if(bits.instanceColor)bits.instanceColor.needsUpdate=true;
 if(stat.userData.flag&&!calm)stat.userData.flag.rotation.y=Math.sin(s.t*2.4)*.25;
 moveCamera(s,dt);gl.render(scene,cam)}
export const info=()=>({calls:gl.info.render.calls,tris:gl.info.render.triangles,cam:C.pos.toArray()});
