// The 3D view of Far Flung: the course, the things on it, the landmark arches, effects and the camera. It never changes the physics.
import * as T from '../game/lib/three.min.js';
import {MAKE as FIRST} from '../game/birds.js?v=28';
import {MAKE as LATER} from '../game/birds2.js?v=28';
import {MAKE as LAST} from '../game/birds3.js?v=28';
import {bake} from '../game/things.js?v=28';
const {THINGS,MARKS,FT,HALF,CHUNK,AIR}=window.FLING,{PIVOT,ARM}=window.SIM;
const MAKE={...FIRST,...LATER,...LAST},V=(x,y,z)=>new T.Vector3(x,y,z),rnd=n=>{const s=Math.sin(n*127.1+3.3)*43758.5;return s-Math.floor(s)};
let SEE=230;const ZONE=192,BEHIND=48; // how long each kind of country lasts, how far ahead and behind things are drawn, in metres
let gl,scene,cam,cv,W=1,H=1,ratio=1,calm=false,sun,dome,hills,cat,ring,bird,birds={},bits,smoke,dots,glow;
const std=o=>new T.MeshStandardMaterial({roughness:.85,...o}),mats={},mat=(c,o)=>mats[c+(o||1)]=mats[c+(o||1)]||(o?new T.MeshStandardMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide}):std({color:c}));
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const FONT='"Baloo 2",ui-rounded,system-ui,sans-serif';

/* ---- little building blocks ---- */
const at=(m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m};
const box=(w,h,d,c,x=0,y=0,z=0)=>at(new T.Mesh(new T.BoxGeometry(w,h,d),mat(c)),x,y,z);
const cyl=(a,b,h,c,x=0,y=0,z=0,s=14)=>at(new T.Mesh(new T.CylinderGeometry(a,b,h,s),mat(c)),x,y,z);
const ball=(r,c,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const m=at(new T.Mesh(new T.SphereGeometry(r,14,10),mat(c)),x,y,z);m.scale.set(sx,sy,sz);return m};
const cone=(r,h,c,x=0,y=0,z=0,s=12)=>at(new T.Mesh(new T.ConeGeometry(r,h,s),mat(c)),x,y,z);
const turn=(m,x=0,y=0,z=0)=>{m.rotation.set(x,y,z);return m};
const torus=(r,t,c,x=0,y=0,z=0)=>turn(at(new T.Mesh(new T.TorusGeometry(r,t,8,28),mat(c)),x,y,z),Math.PI/2);
const coil=(r,h,turns,t,c)=>{const k=new T.Curve();k.getPoint=(u,o)=>(o||V()).set(Math.cos(u*turns*6.283)*r,u*h,Math.sin(u*turns*6.283)*r);const m=new T.Mesh(new T.TubeGeometry(k,turns*12,t,6),mat(c));m.castShadow=true;return m};
// one of each model is made and baked into a single mesh; every copy shares it
const shelf={},stock=(k,make)=>{let g=shelf[k];if(!g){g=shelf[k]=bake({T,std},make());g.traverse(m=>{if(m.geometry)m.geometry.userData.keep=true})}return g.clone()};
const group=(...m)=>{const g=new T.Group();if(m.length)g.add(...m);return g};

/* ---- boosters are warm and bright on a yellow disc, slow-downs are dull and have none, so colour is never the only clue ---- */
const pad=(r,c)=>[cyl(r,r+.12,.08,c,0,.04,0,30),torus(r-.12,.07,'#fff6dc',0,.09,0)];
const MODEL={
 spring:()=>group(...pad(1.35,'#ffc93c'),coil(.62,1.2,4,.1,'#e8503f'),cyl(.95,.95,.18,'#ff6f59',0,1.3,0,24),cyl(.6,.6,.05,'#fff6dc',0,1.41,0,24)),
 trampoline:()=>{const g=group(cyl(2.35,2.35,.08,'#3a4f9a',0,.78,0,32),torus(2.45,.17,'#ffc93c',0,.78,0));for(let i=0;i<8;i++){const a=i*.785;g.add(cyl(.07,.07,.8,'#c3ccd4',Math.cos(a)*2.4,.4,Math.sin(a)*2.4,8))}g.add(cyl(.75,.75,.03,'#fff6dc',0,.83,0,5));return g},
 bomb:()=>group(...pad(1.45,'#ffc93c'),ball(.88,'#33304a',0,.95,0),ball(.17,'#8f8bb0',-.42,1.36,-.35),cyl(.24,.24,.24,'#5b5678',0,1.86,0),turn(cyl(.05,.05,.5,'#e6d3a6',.12,2.14,0,8),0,0,-.5),ball(.15,'#ff9d2e',.26,2.38,0),ball(.09,'#ffe45c',.26,2.42,0),
  ball(.17,'#ffffff',-.76,1.14,-.27),ball(.17,'#ffffff',-.76,1.14,.27),ball(.08,'#15201c',-.91,1.14,-.25),ball(.08,'#15201c',-.91,1.14,.25)),
 dynamite:()=>{const g=group(...pad(1.65,'#ffc93c'));[[0,-.55],[0,0],[0,.55],[.02,-.28,1],[.02,.28,1]].forEach(([x,z,up])=>g.add(turn(cyl(.29,.29,1.9,'#e23d35',x,up?.86:.38,z),0,0,Math.PI/2),turn(cyl(.3,.3,.14,'#ffd9b0',x-.92,up?.86:.38,z),0,0,Math.PI/2)));g.add(box(.2,1.2,1.85,'#3d9c98',-.35,.66,0),box(.2,1.2,1.85,'#3d9c98',.35,.66,0),turn(cyl(.04,.04,.8,'#e6d3a6',0,1.5,0,8),0,0,.35),ball(.14,'#ff9d2e',-.16,1.92,0));return g},
 cannon:()=>{const g=group(...pad(1.9,'#ffc93c')),b=turn(group(cyl(.72,.88,2.5,'#4a5f8f',0,.35,0,20),torus(.76,.12,'#ffc93c',0,1.55,0),torus(.84,.1,'#ffc93c',0,.3,0),cyl(.6,.6,.06,'#1c1830',0,1.62,0,20),ball(.86,'#4a5f8f',0,-.9,0)),0,0,-.62);b.position.set(.1,1.35,0);g.add(b);for(const z of [-1,1])g.add(turn(cyl(.72,.72,.22,'#b8713a',-.1,.72,z*.98,16),Math.PI/2),turn(cyl(.2,.2,.3,'#ffc93c',-.1,.72,z*.98,12),Math.PI/2));return g},
 fan:()=>group(...pad(2.5,'#7fd6e0'),cyl(1.9,2.1,.5,'#5b4875',0,.3,0,24),torus(1.9,.16,'#ffc93c',0,.58,0),box(3.7,.06,.1,'#c3ccd4',0,.75,0),box(.1,.06,3.7,'#c3ccd4',0,.75,0)),
 blades:()=>{const g=group(cyl(.3,.3,.2,'#ff6f59'));for(let i=0;i<4;i++){const a=turn(box(1.3,.05,.5,'#fff6dc',.9,0,0),.35),p=group(a);p.rotation.y=i*1.571;g.add(p)}return g},
 mud:()=>{const g=group();[[0,0,2.3],[1.2,.9,1.5],[-1.3,.7,1.6],[.7,-1.3,1.5],[-1,-1.1,1.6]].forEach(([x,z,r],i)=>g.add(cyl(r,r+.1,.07,'#6d4a33',x,.035+i*.004,z,22),cyl(r*.7,r*.7,.03,'#83593c',x+.1,.09+i*.004,z,18)));for(const [x,z] of [[.6,.5],[-.8,-.4],[.1,-1.2]])g.add(ball(.24,'#83593c',x,.1,z,1,.6,1));return g},
 hay:()=>{const g=group(cyl(.5,1.75,1.9,'#d9ab4c',0,.95,0,18),ball(.55,'#e8c26a',0,1.85,0,1,.6,1));for(let i=0;i<40;i++){const a=rnd(i)*6.28,y=rnd(i+.3)*1.6,r=1.72-y*.62;g.add(turn(box(.05,.55,.05,i%2?'#f0d285':'#b98a35',Math.cos(a)*r,y+.15,Math.sin(a)*r),rnd(i+.5)-.5,0,rnd(i+.7)-.5))}return g},
 pillows:()=>{const g=group();[[-.9,.35,-.7,'#a9c7e8'],[-.9,.35,.8,'#e8b7c8'],[.7,.35,0,'#c9b6e4'],[.5,.35,1.3,'#a9c7e8'],[.4,.35,-1.3,'#b9dcc4'],[-.4,.95,0,'#f3e7cf'],[.4,.95,.6,'#e8b7c8']].forEach(([x,y,z,c],i)=>{const b=ball(.85,c,x,y,z,1,.42,.8);b.rotation.y=i;g.add(b)});return g},
 scorch:()=>group(cyl(1.7,1.7,.03,'#5b4a3c',0,.02,0,20),cyl(1,1,.03,'#3b3029',0,.035,0,16))};
/* ---- roadside country ---- */
const tree=(c,h)=>()=>group(cyl(.25,.35,h,'#8a5f3e',0,h/2,0,8),ball(1.7,c,0,h+.9,0),ball(1.2,c,1,h+.3,.5),ball(1.2,c,-.8,h+.4,-.6));
const house=(c,r)=>()=>{const roof=turn(cone(4.6,2.6,r,0,5.2,0,4),0,Math.PI/4);const g=group(box(6,4,6,c,0,2,0),roof,box(1.1,2,.1,'#5b4875',0,1,-3.02),box(1.1,2,.1,'#5b4875',0,1,3.02),box(.8,1.6,.8,'#a9604e',1.6,5.6,1));for(const z of [-3.02,3.02])for(const x of [-1.9,1.9])g.add(box(1.1,1.1,.1,'#fff0bd',x,2.4,z));return g};
const PROP={treeA:tree('#5fae62',2.2),treeB:tree('#86bd54',1.8),houseA:house('#f3d9b0','#c65b4b'),houseB:house('#bcd9dc','#5b6fa3'),
 barn:()=>{const g=group(box(7,4.2,9,'#c2453a',0,2.1,0),turn(box(4.6,.3,9.4,'#6c5a66',-1.9,5.2,0),0,0,.55),turn(box(4.6,.3,9.4,'#6c5a66',1.9,5.2,0),0,0,-.55),box(5,1.7,8.8,'#c2453a',0,4.6,0));for(const z of [-4.55,4.55])g.add(box(2.6,2.8,.1,'#fff1d0',0,1.4,z),box(2,2.4,.14,'#a5362d',0,1.2,z));return g},
 silo:()=>group(cyl(1.4,1.4,7,'#cfd6da',0,3.5,0,16),ball(1.4,'#8fa0ab',0,7,0,1,.8,1)),
 sheep:()=>group(ball(.7,'#fbf7ec',0,.95,0,1.25,.95,1),ball(.33,'#4a4350',.95,1.15,0,1.1,1,.9),cyl(.08,.08,.6,'#4a4350',.4,.3,.3,6),cyl(.08,.08,.6,'#4a4350',.4,.3,-.3,6),cyl(.08,.08,.6,'#4a4350',-.4,.3,.3,6),cyl(.08,.08,.6,'#4a4350',-.4,.3,-.3,6)),
 palm:()=>{const g=group(turn(cyl(.18,.3,5,'#a57d52',.25,2.5,0,8),0,0,-.1));for(let i=0;i<7;i++){const p=group(turn(ball(1,'#4fa55f',1.3,0,0,1.5,.08,.35),0,0,-.35));p.position.set(.5,5,0);p.rotation.y=i*.9;g.add(p)}g.add(ball(.2,'#8a5a38',.6,4.8,.2),ball(.2,'#8a5a38',.3,4.8,-.2));return g},
 brolly:()=>group(cyl(.06,.06,2.6,'#fff1d0',0,1.3,0,8),cone(1.7,.9,'#ff6f59',0,2.7,0,10),cone(1.1,.6,'#fff1d0',0,2.92,0,10),box(2,.08,.9,'#3d9c98',1.7,.05,0)),
 castle:()=>group(box(1.6,.8,1.6,'#e2bd7c',0,.4,0),...[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]].flatMap(([x,z])=>[cyl(.32,.36,1.3,'#d8b06c',x,.65,z,10),cone(.4,.5,'#ecca8d',x,1.5,z,10)])),
 pine:()=>group(cyl(.22,.3,1.2,'#6f4f3a',0,.6,0,8),cone(1.9,2.4,'#3f7d6b',0,2.2,0),cone(1.5,2.1,'#4b8c78',0,3.5,0),cone(1,1.8,'#eef6fa',0,4.8,0)),
 snowman:()=>group(ball(.9,'#fbfdff',0,.8,0),ball(.65,'#fbfdff',0,2,0),ball(.45,'#fbfdff',0,2.95,0),turn(cone(.09,.5,'#f58a1f',-.6,2.95,0,8),0,0,Math.PI/2),cyl(.36,.36,.5,'#33304a',0,3.5,0),cyl(.55,.55,.07,'#33304a',0,3.27,0),torus(.5,.12,'#e8503f',0,2.5,0),ball(.06,'#15201c',-.42,3.07,-.15),ball(.06,'#15201c',-.42,3.07,.15)),
 igloo:()=>group(ball(2.2,'#e3eff7',0,.1,0,1,.9,1),cyl(.9,.9,1.2,'#cfe0ec',-2.1,.5,0,14)),
 bush:()=>group(ball(.9,'#5fae62',0,.5,0),ball(.7,'#77bf5f',.8,.4,.2),ball(.6,'#5fae62',-.7,.35,-.2))};
const LANDS=[{name:'town',grass:'#8fcf6d',lane:['#b4e07f','#a7d875'],hedge:'#4f9a58',props:['treeA','treeB','houseA','houseB','bush','treeA'],sky:'#ffe3a6',hill:'#8cc487'},
 {name:'farm',grass:'#d9c465',lane:['#c5dc7c','#b9d271'],hedge:'#7da64a',props:['barn','silo','sheep','sheep','treeB','sheep'],sky:'#ffdca0',hill:'#c9b968'},
 {name:'beach',grass:'#f1d9a0',lane:['#f8e6b8','#f3deaa'],hedge:'#e2b978',props:['palm','palm','brolly','brolly','castle','palm'],sky:'#d9f2ea',hill:'#5fb9c4'},
 {name:'snow',grass:'#e8f1f7',lane:['#f7fbfe','#e9f3fa'],hedge:'#b9d2e2',props:['pine','pine','snowman','pine','igloo','pine'],sky:'#e9e6f6',hill:'#c6d6e8'}];
const landAt=x=>LANDS[Math.floor(Math.max(0,x)/ZONE)%LANDS.length];

/* ---- set-up ---- */
export function init(canvas,reduced){cv=canvas;calm=reduced;
 gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NoToneMapping;
 scene=new T.Scene();scene.fog=new T.Fog('#ffe3a6',90,SEE-15);cam=new T.PerspectiveCamera(56,1,.3,3000);
 dome=new T.Mesh(new T.SphereGeometry(400,24,16),new T.MeshBasicMaterial({map:tex(8,512,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h);[[0,'#2f8fb5'],[.3,'#5fb9c4'],[.44,'#bfe4d8'],[.5,'#ffffff']].forEach(([a,c])=>s.addColorStop(a,c));g.fillStyle=s;g.fillRect(0,0,w,h)}),side:T.BackSide,fog:false,depthWrite:false}));dome.renderOrder=-2;dome.scale.setScalar(6);scene.add(dome);highSky();land();
 scene.add(new T.HemisphereLight('#e6f6ff','#b7987a',1.7));sun=new T.DirectionalLight('#ffeac0',2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;{const c=sun.shadow.camera;c.left=c.bottom=-34;c.right=c.top=34;c.far=130}scene.add(sun,sun.target);
 // hills and clouds travel with the bird, so they always look far away
 hills=new T.Group();const hm=new T.MeshBasicMaterial({color:'#8cc487',fog:false}),hm2=new T.MeshBasicMaterial({color:'#a9d3a4',fog:false});hills.userData={hm,hm2};for(let i=0;i<26;i++){const m=new T.Mesh(new T.SphereGeometry(1,18,10),i%2?hm:hm2),z=(i-12.5)*24;m.position.set(i%2?330:350,-14,z);m.scale.set(20,22+rnd(i)*26,24+rnd(i+.4)*18);m.renderOrder=-1;hills.add(m)}
 {const m=new T.Mesh(new T.BoxGeometry(4,34,900),hm2);m.position.set(352,-14,0);m.renderOrder=-1;hills.add(m)}
 const cm=new T.MeshBasicMaterial({color:'#ffffff',fog:false,transparent:true,opacity:.9});for(let i=0;i<13;i++){const g=new T.Group();for(let j=0;j<4;j++){const s=new T.Mesh(new T.SphereGeometry(6+rnd(i*4+j)*6,12,8),cm);s.scale.y=.5;s.position.set(0,rnd(i+j)*3,j*9-13);g.add(s)}g.position.set(300,62+rnd(i+60)*70,(i-6)*46+rnd(i)*20);hills.add(g)}scene.add(hills);
 catapult();effects()}
// the three rigs stand on the same spot, and one shows at a time. The trebuchet swings the catapult's arm with a weight on its short end; the cannon turns with the angle
let rigs={},gun;
export function setRig(k){for(const n in rigs)rigs[n].visible=n===k||n==='arm'&&k!=='cannon'||n==='weight'&&k==='trebuchet'}
const flag=(x,y,z,c)=>group(cyl(.035,.035,.9,'#fff1d0',x,y+.45,z,6),box(.5,.28,.03,c,x-.27,y+.74,z));
function trebuchet(){const y=PIVOT[1],g=group();for(const z of [-.8,.8]){for(const s of [-1,1])g.add(turn(cyl(.13,.17,2.7,'#7c5237',s*.5,1.1,z,10),0,0,s*.42),turn(cyl(.42,.42,.16,'#b8713a',s*1.15,.42,z*1.3,16),Math.PI/2),turn(cyl(.12,.12,.22,'#ffc93c',s*1.15,.42,z*1.3,10),Math.PI/2));g.add(box(3,.2,.3,'#7c5237',0,.42,z),box(1.1,.14,.2,'#9a6a46',0,.95,z),ball(.17,'#ffc93c',0,2.36,z),flag(0,2.4,z,z<0?'#ff6f59':'#3d9c98'))}
 g.add(turn(cyl(.12,.12,2,'#c3ccd4',0,y,0,10),Math.PI/2),box(.24,.18,1.7,'#7c5237',1.3,.42,0),box(.24,.18,1.7,'#7c5237',-1.3,.42,0));
 const w=group(box(.8,.8,1,'#5b5678',-.95,0,0),box(.84,.14,1.04,'#ffc93c',-.95,.2,0),box(.84,.14,1.04,'#ffc93c',-.95,-.2,0),turn(cyl(.12,.12,.9,'#f0c987',-.4,0,0,10),0,0,Math.PI/2));return [g,w]}
function cannon(){const g=group(),b=group(cyl(.8,.95,2.5,'#4a5f8f',0,.75,0,24),torus(.84,.13,'#ffc93c',0,1.95,0),torus(.92,.1,'#ffc93c',0,.6,0),cyl(.7,.7,.06,'#1c1830',0,2.0,0,24),ball(.93,'#4a5f8f',0,-.5,0),ball(.2,'#ffc93c',0,-1.45,0));b.position.set(-.6,1.35,0);for(const z of [-1.12,1.12])g.add(turn(cyl(.85,.85,.22,'#b8713a',-.6,.85,z,20),Math.PI/2),turn(cyl(.24,.24,.3,'#ffc93c',-.6,.85,z,12),Math.PI/2));g.add(box(1.5,.3,2,'#7c5237',-.7,.7,0));g.add(b);gun=b;return g}
// where he sits in the cannon: the middle of its mouth. main.js asks
export const muzzle=a=>[PIVOT[0]-.6+Math.cos(a)*1.75,1.35+Math.sin(a)*1.75,PIVOT[2]];
function catapult(){cat=new T.Group();scene.add(cat);cat.position.set(PIVOT[0],0,PIVOT[2]);const y=PIVOT[1],own=rigs.catapult=group();
 for(const z of [-.55,.55])for(const s of [-1,1])own.add(turn(cyl(.09,.11,1.5,'#b98150',s*.38,.52,z,10),0,0,s*.58));own.add(turn(cyl(.1,.1,1.5,'#c3ccd4',0,y,0,10),Math.PI/2),box(2.1,.16,.3,'#b98150',-.05,.08,-.6),box(2.1,.16,.3,'#b98150',-.05,.08,.6));for(const z of [-.78,.78])own.add(turn(cyl(.2,.2,.12,'#ff6f59',0,y,z,6),Math.PI/2));
 const arm=new T.Group();arm.position.y=y;cat.add(arm);arm.add(turn(cyl(.075,.1,ARM+.4,'#f0c987',(ARM-.4)/2-.15,0,0,10),0,0,-Math.PI/2));const bowl=new T.Mesh(new T.SphereGeometry(.62,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),std({color:'#e2b36c',side:T.DoubleSide}));bowl.scale.y=.42;bowl.position.set(ARM,.12,0);bowl.castShadow=true;const hold=new T.Group();hold.add(bowl);hold.scale.y=-1;arm.add(hold);cat.userData.arm=arm;const [frame,weight]=trebuchet();rigs.cannon=cannon();cat.add(own,frame,rigs.cannon);arm.add(weight);rigs.trebuchet=frame;rigs.weight=weight;rigs.arm=arm;setRig('catapult');
 cat.add(box(.5,.03,HALF*2,'#ff6f59',2.6,.03,0),box(.5,.03,HALF*2,'#fff6dc',3.1,.03,0))}
function effects(){const inst=(g,m,n,sh)=>{const x=new T.InstancedMesh(g,m,n);x.count=0;x.frustumCulled=false;x.castShadow=!!sh;scene.add(x);return x};
 bits=inst(new T.SphereGeometry(1,8,6),std({}),90,true);smoke=inst(new T.SphereGeometry(1,12,9),new T.MeshLambertMaterial({transparent:true,opacity:.82,depthWrite:false}),60);dots=inst(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:'#fff6dc',fog:false}),24);
 ring=new T.Group();const flat=(a,b,c,o)=>{const m=new T.Mesh(new T.RingGeometry(a,b,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.renderOrder=2;ring.add(m);return m};flat(1.15,1.5,'#2a2140',.8);flat(.98,1.15,'#fff6dc',.95).position.y=.01;flat(0,.28,'#fff6dc',.95).position.y=.01;scene.add(ring);
 glow=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:.7,depthWrite:false}));glow.visible=false;scene.add(glow);fire()}
// writing on a board, facing the catapult
function sign(text,x,y,z,w,h,bg,small){const px=128,t=tex(Math.round(px*w/h),px,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=bg==='#fff6dc'?'#2a2140':'#fff';g.textAlign='center';g.textBaseline='middle';let s=small?46:86;g.font=`800 ${s}px ${FONT}`;while(s>16&&Math.max(...[text,small||''].map(q=>g.measureText(q).width))>W*.92){s-=2;g.font=`800 ${s}px ${FONT}`}g.fillText(text,W/2,small?H*.3:H*.55);if(small)g.fillText(small,W/2,H*.74)});
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=-Math.PI/2;m.userData.own=true;return m}
const drop=o=>{scene.remove(o);o.traverse(m=>{if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose();if(m.userData.own){m.material.map.dispose();m.material.dispose()}})};

/* ---- laying out the course as the bird goes ---- */
/* ---- the fireball: a glowing shell in front of him and flames streaming off behind, all one drop shape. Bright at its edge and clear in the middle, so the bird always shows ---- */
let blaze;const FLAME=`varying vec3 vP;varying vec3 vN;varying vec3 vE;uniform float t;uniform float heat;uniform float part;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float back=clamp(-vP.x/7.,0.,1.),rim=1.-abs(dot(normalize(vN),normalize(vE)));
 float n=noise(vec3(vP.x*1.1+t*11.,vP.y*2.4,vP.z*2.4))*.6+noise(vec3(vP.x*2.4+t*19.,vP.y*5.5,vP.z*5.5))*.4;
 float edge=.2+back*.62+(part<.9?.16:0.);float lick=smoothstep(edge,edge+.2,n+.06);float front=smoothstep(.1,1.1,vP.x);
 float a=(mix(.3,.95,smoothstep(.15,.75,rim))+front*.3+back*.5)*max(lick,front*.75)*(1.-back*back*back);
 vec3 c=mix(vec3(.8,.025,.004),vec3(1.,.17,.008),smoothstep(.3,.55,n));c=mix(c,vec3(1.,.5,.03),smoothstep(.55,.8,n+front*.25));c=mix(c,vec3(1.,.86,.35),smoothstep(.72,1.,n*.5+front*.6));
 gl_FragColor=vec4(c,clamp(a*heat*part,0.,.96));
 #include <colorspace_fragment>
}`;
function fire(){blaze=new T.Group();blaze.visible=false;const shape=k=>{const p=[];for(let i=0;i<=40;i++){const u=i/40,x=1.15-u*8.15;p.push(new T.Vector2(Math.max(.001,k*1.2*(u<.16?Math.sqrt(1-Math.pow(1-u/.16,2)):Math.pow(1-(u-.16)/.84,.7))),x))}return new T.LatheGeometry(p,26).rotateZ(-Math.PI/2)};
 for(const [k,part] of [[1.02,1],[1.4,.8]]){const m=new T.Mesh(shape(k),new T.ShaderMaterial({uniforms:{t:{value:0},heat:{value:0},part:{value:part}},vertexShader:'varying vec3 vP;varying vec3 vN;varying vec3 vE;void main(){vP=position;vec4 q=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vE=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:FLAME,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.NormalBlending}));m.renderOrder=3;m.frustumCulled=false;blaze.add(m)}scene.add(blaze)}
const FWD=V(1,0,0),way=V();
function burning(s){const h=s.follow&&s.balls?s.heat||0:0;blaze.visible=h>.02;if(!blaze.visible)return;blaze.position.fromArray(s.follow);way.fromArray(s.vel).normalize();way.y-=.55;way.normalize(); // the tail streams a little upwards, or on a flat fall it would point straight at the camera
 blaze.quaternion.setFromUnitVectors(FWD,way);blaze.scale.setScalar(.75+.45*h);for(const m of blaze.children){m.material.uniforms.t.value=calm?0:s.t%1000;m.material.uniforms.heat.value=Math.min(1,h*1.25)}}

/* ---- high up: the country all the way to the horizon, a sky that darkens to stars, clouds to fly past, and the top of the air (AIR in run.js) ---- */
let far,laneFar,night,puffy,skin,high=0;const LAP=ZONE*LANDS.length,DEEP=1152,BIG=6000; // the lands come round again every LAP metres, so one picture of them covers the whole course
const shade=(c,k)=>'#'+new T.Color(c).offsetHSL(0,0,k).getHexString();
function land(){
 const t=tex(2048,2048,(g,W,H)=>{const zw=W/LANDS.length;LANDS.forEach((L,i)=>{const x0=i*zw;g.fillStyle=L.grass;g.fillRect(x0,0,zw,H);
   const N=i*400,tone=L.name==='town'?['#7cc163','#9bd97a','#b4dc78','#6fb562']:L.name==='farm'?['#e6cf62','#b9c65a','#c79f4c','#9fbf5c','#efdf8e']:L.name==='beach'?['#f7e6b6','#e9cc8c','#8fd6d4','#74c6cf']:['#d6e6f1','#f6fbfe','#bfd8ea','#cbdfe9'];
   g.save();g.beginPath();g.rect(x0,0,zw,H);g.clip();
   // fields, water or ice, in rows with lanes between them; the middle stays plain, because the course runs there
   for(let r=0;r<16;r++)for(let c=0;c<4;c++){const n=N+r*9+c,y=r*H/16,mid=Math.abs(y+H/32-H/2)<H/11;if(mid)continue;g.fillStyle=tone[Math.floor(rnd(n)*tone.length)];const x=x0+c*zw/4,w=zw/4-6,h=H/16-6;
    if(L.name==='farm'||L.name==='town'){g.fillRect(x+3,y+3,w,h);g.strokeStyle='rgba(90,70,30,.16)';g.lineWidth=3;if(rnd(n+.2)>.4){g.beginPath();for(let u=8;u<w;u+=11){g.moveTo(x+u,y+5);g.lineTo(x+u,y+h)}g.stroke()}}
    else{g.beginPath();g.ellipse(x+zw/8,y+H/32,zw/8*(.6+rnd(n+.3)*.6),H/32*(.5+rnd(n+.4)*.7),rnd(n+.5)*3,0,7);g.fill()}}
   for(let j=0;j<520;j++){const a=N+j*3.7,y=rnd(a)*H,x=x0+rnd(a+.4)*zw;if(Math.abs(y-H/2)<H/40)continue;const s=2+rnd(a+.6)*5;g.fillStyle='rgba(30,40,60,.18)';g.beginPath();g.arc(x+2,y+2,s,0,7);g.fill();g.fillStyle=L.name==='snow'?(j%3?'#5d9583':'#eaf4fa'):L.name==='beach'?(j%3?'#6fb36a':'#fff4d2'):j%4?'#5a9f58':'#86bd54';g.beginPath();g.arc(x,y,s,0,7);g.fill()}
   if(L.name==='town')for(let j=0;j<70;j++){const a=N+j*5.1,y=rnd(a+9)*H,x=x0+rnd(a+8)*zw;if(Math.abs(y-H/2)<H/20)continue;g.fillStyle=j%2?'#c65b4b':'#5b6fa3';g.fillRect(x,y,9,8)}
   g.restore()});
  // a river winds across all of it, on both sides of the course, and meets itself where the picture repeats
  for(const [y,w] of [[H*.2,26],[H*.8,20]]){g.strokeStyle='#5fb4d0';g.lineWidth=w;g.beginPath();for(let x=-20;x<=W+20;x+=16)g.lineTo(x,y+Math.sin(x/W*Math.PI*6)*H*.045);g.stroke()}});
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(BIG/LAP,BIG/DEEP);t.anisotropy=8;far=new T.Mesh(new T.PlaneGeometry(BIG,BIG).rotateX(-Math.PI/2),std({map:t}));far.receiveShadow=true;far.position.y=-.06;scene.add(far);
 const l=tex(1024,16,(g,W,H)=>LANDS.forEach((L,i)=>{const w=W/LANDS.length;g.fillStyle=L.hedge;g.fillRect(i*w,0,w,H);g.fillStyle=L.lane[0];g.fillRect(i*w,1,w,H-2)}));l.wrapS=T.RepeatWrapping;l.repeat.set(BIG/LAP,1);laneFar=new T.Mesh(new T.PlaneGeometry(BIG,HALF*2+4).rotateX(-Math.PI/2),std({map:l}));laneFar.position.y=-.035;scene.add(laneFar);
 // behind the start it is town as well
 const back=new T.Mesh(new T.PlaneGeometry(500,900).rotateX(-Math.PI/2),mat(LANDS[0].grass));back.position.set(-250,-.03,0);back.receiveShadow=true;scene.add(back)}
function highSky(){
 night=new T.Mesh(new T.SphereGeometry(2350,32,20),new T.MeshBasicMaterial({side:T.BackSide,transparent:true,opacity:0,fog:false,depthWrite:false,map:tex(2048,1024,(g,W,H)=>{const s=g.createLinearGradient(0,0,0,H*.53);[[0,'rgba(18,16,66,1)'],[.6,'rgba(26,26,96,1)'],[.8,'rgba(38,48,140,.97)'],[.88,'rgba(62,92,190,.85)'],[.94,'rgba(120,170,230,.5)'],[1,'rgba(150,200,240,0)']].forEach(([a,c])=>s.addColorStop(a,c));g.fillStyle=s;g.fillRect(0,0,W,H*.53);
  for(let i=0;i<1500;i++){const y=rnd(i+.1)*H*.475;g.globalAlpha=Math.min(1,(H*.49-y)/(H*.05))*(.5+rnd(i+.7)*.5);g.fillStyle=['#ffffff','#fff1c9','#cfe4ff'][i%3];g.beginPath();g.arc(rnd(i)*W,y,.8+rnd(i+.4)*1.8,0,7);g.fill()}g.globalAlpha=1;
  // the way he flies is the middle of the picture: a moon to one side, a ringed planet to the other
  g.fillStyle='#fff3cf';g.beginPath();g.arc(W*.56,H*.435,24,0,7);g.fill();g.fillStyle='#ecd9a6';for(const [x,y,r] of [[-8,-6,5],[7,5,6],[4,-12,3]]){g.beginPath();g.arc(W*.56+x,H*.435+y,r,0,7);g.fill()}
  g.fillStyle='#ff9d7a';g.beginPath();g.arc(W*.43,H*.445,13,0,7);g.fill();g.strokeStyle='#ffdc7c';g.lineWidth=4;g.beginPath();g.ellipse(W*.43,H*.445,25,6,-.35,0,7);g.stroke()})}));night.renderOrder=-1;scene.add(night);
 puffy=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshLambertMaterial({color:'#ffffff',emissive:'#8fa4c4',emissiveIntensity:.55}),240);puffy.frustumCulled=false;scene.add(puffy);
 const s=tex(512,512,(g,W,H)=>{for(let i=0;i<46;i++){const y=rnd(i+.2)*H,x=rnd(i)*W,w=60+rnd(i+.5)*150,h=5+rnd(i+.8)*13;for(const dx of [-W,0,W])for(const dy of [-H,0,H]){const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,i%3?'rgba(255,255,255,.75)':'rgba(140,235,255,.8)');r.addColorStop(1,'rgba(200,240,255,0)');g.save();g.translate(x+dx,y+dy);g.scale(w,h);g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore()}}});
 s.wrapS=s.wrapT=T.RepeatWrapping;s.repeat.set(26,26);skin=new T.Mesh(new T.PlaneGeometry(1560,1560).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:s,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,fog:false}));skin.visible=false;scene.add(skin)}
// clouds stand still in the air, a few for every 40 metres, never right above the course
function clouds(x){let n=0;const o=obj;o.rotation.set(0,0,0);for(let k=Math.floor((x-60)/40);n<puffy.instanceMatrix.count;k++)for(let c=0;c<2;c++){const s=k*7.3+c*3.1,z=(c?1:-1)*(17+rnd(s)*75),y=30+rnd(s+.2)*38,w=3.5+rnd(s+.4)*4;for(let i=0;i<4;i++){if(n>=puffy.instanceMatrix.count)break;o.position.set(k*40+rnd(s+.6)*40+(i-1.5)*w*.9,y+(i%2)*w*.25,z+(rnd(s+i)-.5)*w);o.scale.set(w*(.8+rnd(s+i+.3)*.4),w*.5,w*.75);o.updateMatrix();puffy.setMatrixAt(n++,o.matrix)}}puffy.instanceMatrix.needsUpdate=true}
function sky(x,y,t){const X=Math.round(x),off=(m)=>{m.position.x=X;m.material.map.offset.x=((X-BIG/2)/LAP)%1};off(far);off(laneFar);far.material.map.offset.y=.5-BIG/DEEP/2;clouds(x);
 const u=Math.max(0,Math.min(1,(y-35)/130));high=u*u*(3-2*u);night.material.opacity=high;night.position.set(x,0,0);
 const s=1+Math.min(5,Math.max(0,y-15)/45);hills.scale.set(s,1+(s-1)*.22,s);
 skin.visible=!!AIR&&y>AIR.y*.45;if(skin.visible){skin.position.set(x,AIR.y,0);skin.material.map.offset.set(((x*26/1560)+(calm?0:t*.02))%1,0);skin.material.opacity=.38*Math.min(1,(y-AIR.y*.45)/(AIR.y*.4))}}

let course=null,chunks=new Map(),marks={};const laneTex={},G2=new T.PlaneGeometry(CHUNK,HALF*2+1).rotateX(-Math.PI/2),HG=new T.BoxGeometry(CHUNK,1.3,1.4);
const ground=(m,geo,x,y,z)=>{const g=new T.Mesh(geo,m);g.position.set(x,y,z);g.receiveShadow=true;return g};
export function setCourse(c,best,last){course=c;chunks.forEach(g=>drop(g));chunks.clear();marks={best,last}}
function chunk(k){const g=new T.Group(),x0=k*CHUNK,mid=x0+CHUNK/2,L=landAt(mid);g.userData.things=[];
 const lt=laneTex[L.name]=laneTex[L.name]||std({map:tex(64,16,(c,w,h)=>{c.fillStyle=L.lane[0];c.fillRect(0,0,w/2,h);c.fillStyle=L.lane[1];c.fillRect(w/2,0,w/2,h)})});
 g.add(ground(lt,G2,mid,0,0));for(const s of [-1,1]){const h=ground(mat(L.hedge),HG,mid,.5,s*(HALF+1.2));h.castShadow=true;g.add(h)}
 for(let i=0;i<7;i++){const n=k*31+i*7.7,s=i%2?1:-1,kind=L.props[i%L.props.length],p=stock('p-'+kind,PROP[kind]),off=i<4?4:20;p.position.set(x0+rnd(n)*CHUNK,0,s*(HALF+3+off*.9+rnd(n+.5)*(i<4?7:26)));p.rotation.y=rnd(n+.9)*6.28;p.scale.setScalar(.85+rnd(n+.3)*.35);g.add(p)}
 if(k>=0)for(const o of course.at(k)){const m=new T.Group();m.position.set(o.x,0,o.z);m.add(stock(o.type,MODEL[o.type]));if(o.type==='fan'){const b=stock('blades',MODEL.blades);b.position.y=.62;m.add(b);m.userData.blades=b;const w=new T.Mesh(wind,mat('#eafcff',.16));w.position.y=6.6;m.add(w);m.userData.wind=[0,1,2,3,4].map(i=>{const s=new T.Mesh(streak,mat('#ffffff',.5));m.add(s);return s})}m.userData.o=o;g.add(m);g.userData.things.push(m)}
 // a small sign every 100 feet (every 500 once past 10,000, where he flies by fast), and an arch at each landmark's length
 for(let f=Math.ceil(x0*FT/100)*100;f<(x0+CHUNK)*FT;f+=100)if(f>0&&(f<=10000||f%500===0)&&!MARKS.some(m=>Math.abs(m.ft-f)<34)){g.add(cyl(.07,.07,2.4,'#fff1d0',f/FT,1.2,-HALF-.3,8),sign(f.toLocaleString('en-US')+' ft',f/FT-.1,2.5,-HALF-.3,2.6,.9,'#5b4875'))}
 for(const m of MARKS){const x=m.ft/FT;if(x<x0||x>=x0+CHUNK)continue;for(const z of [-HALF-.4,HALF+.4])g.add(cyl(.35,.45,11,'#3d9c98',x,5.5,z,14),ball(.6,'#ffc93c',x,11.2,z));g.add(box(.3,3.1,17,'#2a2140',x+.2,10.2,0),sign(m.name,x,10.2,0,16.6,2.8,'#ff6f59',m.ft.toLocaleString('en-US')+' ft'))}
 for(const [v,t,c,z] of [[marks.best,'Best','#ffc93c',HALF-.2],[marks.last,'Last flight','#fff6dc',-HALF+.4]]){const x=(v||0)/FT;if(!v||x<x0||x>=x0+CHUNK)continue;g.add(cyl(.09,.09,4.6,'#fff1d0',x,2.3,z,8),sign(t,x-.1,4.2,z,c==='#ffc93c'?2.4:3.6,1.1,'#fff6dc'),box(.1,.03,HALF*2,c,x,.03,0))}
 scene.add(g);return g}
const wind=new T.CylinderGeometry(2.7,2.1,12,22,1,true),streak=new T.BoxGeometry(.07,1.6,.07);for(const g of [G2,HG,wind,streak])g.userData.keep=true;
function layout(x){const a=Math.floor((x-BEHIND)/CHUNK),b=Math.floor((x+SEE)/CHUNK);for(const [k,g] of chunks)if(k<a-1||k>b+1){drop(g);chunks.delete(k)}let made=0;for(let k=Math.floor(x/CHUNK)-2;k<=b;k++)if(!chunks.has(k)){chunks.set(k,chunk(k));if(++made>1&&chunks.size>8)break}
 for(let k=a;k<Math.floor(x/CHUNK)-2;k++)if(!chunks.has(k))chunks.set(k,chunk(k))}
function things(s){for(const g of chunks.values())for(const m of g.userData.things){const o=m.userData.o,when=s.used&&s.used.get(o.id),q=THINGS[o.type],age=when===undefined?-1:s.now-when,body=m.children[0];
  if(m.userData.blades){m.userData.blades.rotation.y=calm?0:s.t*9;m.userData.wind.forEach((w,i)=>{const a=i*1.257+s.t*(calm?0:1.4),u=((calm?0:s.t*.55)+i*.2)%1;w.position.set(Math.cos(a)*1.7,1.4+u*10.5,Math.sin(a)*1.7)})}
  if(s.kicked&&s.kicked.has(o.id)){body.position.set(age*16,age*13-12*age*age,Math.sign(o.z||1)*age*7);body.rotation.z=calm?0:-age*7;body.visible=age<1.2;continue}
  if(age<0){if(!calm&&(o.type==='bomb'||o.type==='dynamite'))body.scale.setScalar(1+.035*Math.sin(s.t*6+o.x));continue}
  if(o.type==='bomb'||o.type==='dynamite'){if(!m.userData.gone){m.userData.gone=true;m.remove(body);m.add(stock('scorch',MODEL.scorch))}}
  else if(q.once)body.scale.y=Math.max(.4,1-age*3);
  else if(o.type==='spring'||o.type==='trampoline')body.scale.y=1+(calm?0:.45*Math.exp(-age*3)*Math.sin(age*22+1.2));
  else if(o.type==='cannon')body.scale.setScalar(1+(age<q.hold?(calm?0:.05*Math.sin(age*50)*age):.18*Math.exp(-(age-q.hold)*5)))}}

/* ---- the bird, and the soot that wears off in a few seconds. His eyes stay clean ---- */
const SOOT=new T.Color('#2e2a33');
export function setBird(k){if(bird)bird.root.visible=false;bird=birds[k];if(!bird){bird=birds[k]=MAKE[k](null);const seen=new Set(),skip=/^(ffffff|15201c)$/;bird.root.traverse(o=>{const m=o.material;if(m&&m.color&&!seen.has(m)&&!skip.test(m.color.getHexString()))seen.add(m)});bird.paint=[...seen].map(m=>[m,m.color.clone()]);bird.soot=0;scene.add(bird.root)}bird.root.visible=true}
function soot(n){const k=Math.min(1,n/1.5)*.8;if(Math.abs(k-bird.soot)<.01&&!(k===0&&bird.soot))return;bird.soot=k;for(const [m,c] of bird.paint)m.color.copy(c).lerp(SOOT,k)}

/* ---- camera: behind and above him, far enough up to see where he will come down. High in the air it looks more ahead than down, so the sky shows ---- */
const C={pos:V(-9,5,0),at:V(6,2,0),cut:true},want=V(),look=V();
export const cut=()=>{C.cut=true};
function camera(s,dt){const tall=W/H<1;let fov=tall?72:56,rate=5;
 if(s.follow){const [x,y,z]=s.follow,h=Math.max(0,y-1),sp=Math.min(1,Math.abs(s.vel[0])/30);
  if(s.ended){const a=calm?.7:.7+Math.min(.5,s.ended*.12);want.set(x-Math.cos(a)*6.4,y+2.6,z*.9-Math.sin(a)*6.4);look.set(x,y+.5,z);rate=2.6}
  else{const hc=Math.min(h,40),u=Math.max(0,Math.min(1,(h-40)/35)),back=(tall?11:9.2)+hc*.22*(1-.6*u)+sp*2;want.set(x-back,y+3.4+hc*.3*(1-.8*u),z*.82);look.set(x+7+hc*.35,Math.max(.5,y-.4-hc*.34*(1-.75*u)),z*.88);rate=7}}
 else{want.set(tall?-8.5:-6.4,tall?4.6:3.9,tall?6:6.2);look.set(tall?3:5.4,tall?1.2:.9,-1);if(s.big){want.x-=1.6;want.y+=.7;look.x-=tall?0:2.4;look.y+=.7}rate=4}
 const k=C.cut?1:1-Math.exp(-rate*dt),kx=C.cut?1:s.follow&&!s.ended?1-Math.exp(-12*Math.max(1,Math.abs(s.vel[0])/44)*dt):k;C.cut=false;C.pos.y+=(want.y-C.pos.y)*k;C.pos.z+=(want.z-C.pos.z)*k;C.pos.x+=(want.x-C.pos.x)*kx;C.at.y+=(look.y-C.at.y)*k;C.at.z+=(look.z-C.at.z)*k;C.at.x+=(look.x-C.at.x)*kx;
 C.pos.y=Math.max(1.2,C.pos.y);cam.position.copy(C.pos);if(s.shake>.02&&!calm){cam.position.y+=Math.sin(s.t*71)*s.shake;cam.position.z+=Math.cos(s.t*83)*s.shake}cam.lookAt(C.at);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}}
export function toScreen(p){const v=V(...p).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H]}
export function resize(){const r=cv.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);gl.setPixelRatio(Math.min(window.devicePixelRatio||1,2)*ratio);gl.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
export function quality(q){ratio=q;resize()}

/* ---- each frame ---- */
const obj=new T.Object3D(),col=new T.Color(),fogTo=new T.Color(),HAZE=new T.Color('#a9d0ee');
function spots(m,list,f){const n=Math.min(list.length,m.instanceMatrix.count);for(let i=0;i<n;i++){obj.rotation.set(0,0,0);obj.position.fromArray(list[i].p||list[i]);f(list[i],i);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(list[i].col)m.setColorAt(i,col.set(list[i].col))}m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
export function draw(s,dt){const x=s.follow?s.follow[0]:0,z=s.follow?s.follow[2]:0;
 {const fast=s.follow&&!s.ended?Math.max(0,Math.min(1,(s.vel[0]-44)/80)):0;SEE+=(230+80*fast-SEE)*(C.cut?1:Math.min(1,dt*1.5))} // the faster he goes, the farther ahead the course is drawn
 layout(x);things(s);
 cat.userData.arm.rotation.z=s.arm;gun.rotation.z=s.angle-Math.PI/2;cat.visible=x<60;
 bird.root.visible=!!s.balls&&!s.hidden;if(s.balls){bird.update(s.balls,s.mood,s.t,s.vel,dt);soot(s.soot)}
 ring.visible=!!s.ring;if(s.ring){ring.position.set(s.ring[0],.06,s.ring[2]);ring.scale.setScalar(1+Math.min(1.2,s.ringT*.4))}
 spots(dots,s.dots,(d,i)=>obj.scale.setScalar(1-.5*i/s.dots.length));
 spots(bits,s.bits,b=>{const k=Math.min(1,b.life*2);obj.rotation.set(b.a,b.a*1.3,0);b.star?obj.scale.setScalar(.13*k):obj.scale.set(.22*k,.025,.08*k)});
 spots(smoke,s.puffs,b=>obj.scale.setScalar(b.r*Math.min(1,b.life*1.6)));
 burning(s);
 glow.visible=s.glow>0;if(s.glow>0){glow.position.fromArray(s.glowAt);glow.scale.setScalar(1.2+3.2*(1-s.glow));glow.material.opacity=.6*s.glow}
 const L=landAt(x+40);fogTo.set(L.sky).lerp(HAZE,high*.75);const k=C.cut?1:Math.min(1,dt*.8);scene.fog.color.lerp(fogTo,k);hills.userData.hm.color.lerp(fogTo.set(L.hill),k);hills.userData.hm2.color.copy(hills.userData.hm.color).lerp(scene.fog.color,.4);
 {const h=s.follow?Math.max(0,s.follow[1]-15):0;scene.fog.near=90+h*4;scene.fog.far=Math.min(2300,SEE-15+h*11)} // the haze moves off as he climbs, or the ground would lose its colours
 camera(s,dt);dome.position.copy(cam.position);dome.position.y=0;sky(cam.position.x,s.follow?s.follow[1]:0,s.t);hills.position.x=cam.position.x;
 sun.target.position.set(x+12,0,z);sun.position.set(x-10,46,z-26);gl.render(scene,cam)}
// hands the graphics memory back at once when the app closes the game
export function end(){gl.dispose();gl.forceContextLoss()}
export const info=()=>({calls:gl.info.render.calls,tris:gl.info.render.triangles,geos:gl.info.memory.geometries,tex:gl.info.memory.textures,cam:C.pos.toArray(),chunks:chunks.size});
