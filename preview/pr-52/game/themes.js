// The look of each world after the first: sky, materials, far scenery and props. Nothing here changes the physics.
// A theme gets drawing helpers from scene.js and returns {sky, fog, mats, far, decor(level, add), can(i)}.
// mats replaces the usual materials by name, so a level can keep saying 'brick' or 'beam' in any place.
const skyTex=(h,stops)=>h.tex(8,512,(g,w,H)=>{const s=g.createLinearGradient(0,0,0,H);stops.forEach(([a,c])=>s.addColorStop(a,c));g.fillStyle=s;g.fillRect(0,0,w,H)});
// rows of cut stone; lines are kept soft so cork and portals stand out in front
const blocks=(h,base,line,rows,cols,vary)=>h.tex(256,256,(g,w,H)=>{g.fillStyle=line;g.fillRect(0,0,w,H);const bh=H/rows,bw=w/cols;for(let r=0;r<rows;r++)for(let i=-1;i<cols;i++){const n=h.rnd(r*11+((i+cols)%cols)*3+rows);g.fillStyle=`hsl(${base[0]} ${base[1]}% ${base[2]+(n-.5)*vary}%)`;g.fillRect(i*bw+(r&1?bw/2:0)+1.5,r*bh+1.5,bw-3,bh-3)}},true);

// joins everything in a group into one mesh per material, so far scenery costs a handful of draws instead of hundreds
export function weld(T,g,shadow){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map();g.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q)});
 const out=new T.Group();out.position.copy(g.position);out.rotation.copy(g.rotation);out.scale.copy(g.scale);
 for(const [m,list] of by){const geo=new T.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['uv',2]]){const a=new Float32Array(list.reduce((t,q)=>t+q.attributes[k].array.length,0));let i=0;for(const q of list){a.set(q.attributes[k].array,i);i+=q.attributes[k].array.length}geo.setAttribute(k,new T.BufferAttribute(a,n))}const x=new T.Mesh(geo,m);x.castShadow=x.receiveShadow=!!shadow;out.add(x)}
 return out}

/* ---- things to knock over. Each world draws three kinds: small ones for piles, big heavy ones, and ones that hang on a rope. Middle at 0,0,0; radius .25 for small, .5 for the others ---- */
const barrel=(h,wood,band)=>{const {T,cyl}=h,g=new T.Group();g.add(cyl(.36,.46,.5,wood,0,.25,0,10),cyl(.46,.36,.5,wood,0,-.25,0,10));for(const y of [-.36,0,.36])g.add(cyl(y?.42:.48,y?.42:.48,.07,band,0,y,0,10));return g};
const basket=(h,weave,fill,band)=>{const {T,cyl}=h,g=new T.Group();g.add(cyl(.48,.34,.56,weave,0,-.18,0,14),cyl(.5,.5,.08,band,0,.1,0,14));for(let i=0;i<5;i++){const b=new T.Mesh(new T.SphereGeometry(.2,10,7),fill),a=i*1.257;b.position.set(Math.cos(a)*.22,.18,Math.sin(a)*.22);g.add(b)}for(const k of [0,1,2]){const a=k*2.094,r=cyl(.02,.02,.56,band,Math.cos(a)*.24,.32,Math.sin(a)*.24,5);r.rotation.set(Math.sin(a)*-.95,0,Math.cos(a)*.95,'YXZ');g.add(r)}return g};
const once=(h,key,make)=>{const k=h.kept=h.kept||{};return k[key]=k[key]||make()};
// World 1 has no theme of its own, so its things are drawn here: drink cans, dustbins and moving boxes, and hanging flower baskets
export function rooftop(h,i,kind){const {T,std,cyl,box}=h,M=once(h,'rooftop',()=>({tin:std({color:'#c3ccd4',roughness:.35,metalness:.4}),coral:std({color:'#ff6f59',roughness:.55}),teal:std({color:'#3d9c98'}),card:std({color:'#c99a62'}),tape:std({color:'#ead9b0'}),bin:std({color:'#7f8c9a',roughness:.45,metalness:.3}),weave:std({color:'#a8703f'}),leaf:std({color:'#5fa35a'}),pink:std({color:'#ff8fa3'})})),g=new T.Group();
 if(kind==='small')g.add(cyl(.19,.19,.5,M.tin,0,0,0),cyl(.196,.196,.3,i%2?M.teal:M.coral,0,0,0));
 else if(kind==='hang'){g.add(basket(h,M.weave,M.leaf,M.tape));for(let k=0;k<4;k++){const f=new T.Mesh(new T.SphereGeometry(.09,8,6),M.pink);f.position.set(Math.cos(k*1.6)*.3,.36,Math.sin(k*1.6)*.3);g.add(f)}}
 else if(i%2)g.add(box(-.45,-.5,-.45,.45,.4,.45,M.card),box(-.1,-.51,-.46,.1,.41,.46,M.tape));
 else{g.add(cyl(.42,.35,.84,M.bin,0,-.08,0,14),cyl(.47,.47,.1,M.teal,0,.38,0,14),cyl(.09,.09,.1,M.teal,0,.46,0,8));for(const y of [-.3,0])g.add(cyl(.42,.42,.05,M.teal,0,y,0,14))}
 return weld(T,g,true)}

/* ---- Great Pyramid of Giza, about 4,500 years ago, half built. The other Giza pyramids and the Sphinx came later, so they are not here. ---- */
function pyramid(h){const {T,tex,std,box,cyl,rnd}=h;
 const lime=blocks(h,[42,30,84],'#c9bb9c',6,3,8),mud=blocks(h,[20,34,42],'#5d3f30',10,5,9);
 const bark=tex(128,128,(g,w,H)=>{g.fillStyle='#7d5436';g.fillRect(0,0,w,H);for(let i=0;i<60;i++){g.fillStyle=i%2?'#694428':'#93663f';g.fillRect(rnd(i)*w,rnd(i+.4)*H,16+rnd(i+.7)*30,3)}},true);
 const sandTop=tex(256,256,(g,w,H)=>{g.fillStyle='#d9c39a';g.fillRect(0,0,w,H);for(let i=0;i<900;i++){g.fillStyle=rnd(i)>.5?'#e2cfa9':'#cbb388';g.fillRect(rnd(i+.3)*w,rnd(i+.7)*H,3,3)}g.strokeStyle='#bda679';g.lineWidth=3;g.strokeRect(0,0,w,H)},true);
 const M={brick:std({map:lime}),roof:std({map:sandTop}),board:std({map:mud}),plum:std({map:mud}),teal:std({map:bark}),trim:std({color:'#f6eedb'}),pot:std({color:'#b5583a',roughness:.7}),band:std({color:'#2f6f8f'}),leaf:std({color:'#4f8a4a',side:T.DoubleSide}),trunk:std({color:'#8c6a48'}),sand:std({color:'#e3c48d',roughness:1}),reed:std({color:'#c9b46a'}),loaf:std({color:'#c98a4b'})};
 const palm=(x,y,z,s)=>{const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);const t=cyl(.16,.26,4.6,M.trunk,0,2.3,0,8);g.add(t);for(let i=0;i<9;i++){const a=i*.698,f=new T.Mesh(new T.SphereGeometry(1,8,4),M.leaf);f.scale.set(1.35,.07,.26);f.position.set(Math.cos(a)*1.15,4.5-.25*(i%2),Math.sin(a)*1.15);f.rotation.set(0,-a,-.42,'YXZ');f.castShadow=true;g.add(f)}return g};
 const jar=(x,y,z,s)=>{const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.3,14,10),M.pot);b.scale.y=1.15;b.position.y=.33;b.castShadow=true;g.add(b,cyl(.17,.12,.16,M.pot,0,.72,0,12),cyl(.285,.285,.07,M.band,0,.42,0,14));g.position.set(x,y,z);g.scale.setScalar(s||1);return g};
 const far=new T.Group();
 {const d=new T.Mesh(new T.PlaneGeometry(420,420),M.sand);d.rotation.x=-Math.PI/2;d.position.y=-14;far.add(d);
  const n=new T.Mesh(new T.PlaneGeometry(420,26),std({color:'#4f9fae',roughness:.35}));n.rotation.x=-Math.PI/2;n.position.set(16,-13.9,-98);far.add(n);
  for(const z of [-83,-113]){const b=new T.Mesh(new T.PlaneGeometry(420,6),std({color:'#7fa35c'}));b.rotation.x=-Math.PI/2;b.position.set(16,-13.85,z);far.add(b)}
  for(let i=0;i<26;i++)far.add(palm(-90+i*8.4+rnd(i)*4,-14,-82+rnd(i+.5)*5,1.3+rnd(i+.2)*.7));
  // dunes
  for(let i=0;i<22;i++){const a=rnd(i)*6.283,r=62+rnd(i+.5)*65,m=new T.Mesh(new T.SphereGeometry(1,16,8),M.sand),x=16+Math.cos(a)*r,z=Math.sin(a)*r;if(z<-60)continue;m.position.set(x,-15,z);m.scale.set(16+rnd(i+.1)*16,3+rnd(i+.8)*5,10+rnd(i+.4)*9);far.add(m)}
  // the pyramid so far: courses of stone, flat on top where work goes on, with a supply ramp up one side
  const P=new T.Group();P.position.set(96,-14,30);const N=13,half=38,st=2.7;for(let i=0;i<N;i++){const w=half-i*2.25;P.add(box(-w,i*st,-w,w,(i+1)*st,w,M.brick,9))}
  const top=N*st;for(let i=0;i<9;i++)P.add(box(-7+(i%3)*4.6,top,-6+Math.floor(i/3)*4.6,-3.6+(i%3)*4.6,top+2,-2.6+Math.floor(i/3)*4.6,M.brick,9));
  const L=74,ramp=new T.Mesh(new T.BoxGeometry(L,1.6,7),M.roof);ramp.position.set(-half-20,top*.42,-6);ramp.rotation.z=Math.atan2(top*.86,L);P.add(ramp);
  const under=new T.Shape();under.moveTo(-half-54,0);under.lineTo(-half+16,0);under.lineTo(-half+16,top*.84);under.closePath();const u=new T.Mesh(new T.ExtrudeGeometry(under,{depth:6,bevelEnabled:false}),std({color:'#a9805a'}));u.position.z=-9;P.add(u);
  P.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=false});far.add(P);
  // workers' town: low mud-brick houses
  for(let i=0;i<34;i++){const x=-34+rnd(i)*96,z=34+rnd(i+.5)*34,w=4+rnd(i+.2)*4,hh=2.6+rnd(i+.7)*2.2;if(x>46)continue;const b=box(x,-14,z,x+w,-14+hh,z+4+rnd(i+.9)*3,M.board,4);b.castShadow=false;far.add(b)}
  // stone waiting to be moved
  for(let i=0;i<20;i++){const x=-20+rnd(i+.6)*70,z=-26-rnd(i+.1)*22,b=box(x,-14,z,x+3,-12,z+2.4,M.brick,4);b.castShadow=false;far.add(b)}}
 return {fog:'#f0d9ae',mats:M,far:weld(T,far),
  sky:skyTex(h,[[0,'#2f86bd'],[.42,'#6fbbd6'],[.6,'#bfe0dc'],[.74,'#f8e3b4'],[.86,'#efc58d'],[1,'#d8a878']]),
  can:(i,kind)=>{const g=new T.Group();g.add(kind==='hang'?basket(h,M.reed,M.loaf,M.trunk):kind==='big'?jar(0,-.5,0,1.22):jar(0,-.27,0,.68));return weld(T,g,true)},
  decor(L,put){const G=new T.Group(),add=m=>G.add(m),e=L.solids[0][3];add(palm(-3.6,0,-5.6,.85));add(jar(-1.8,0,-6));add(jar(-1,0,-5.7,.8));add(jar(-4.6,0,5.8,1.1));
   // a stone block on a wooden sledge
   if(e>3){const g=new T.Group();g.position.set(1.6,0,5.9);g.add(box(-1.2,0,-.65,1.4,.18,-.42,M.teal,1),box(-1.2,0,.42,1.4,.18,.65,M.teal,1),box(-.9,.18,-.6,.9,1.1,.6,M.brick,2.4));add(g)}put(weld(T,G,true))}}}

/* ---- The Colosseum, Rome, AD 80, brand new. The rooms and lifts under its floor were added later, so nothing here goes below it. ---- */
function colosseum(h){const {T,tex,std,box,cyl,rnd}=h;
 const trav=blocks(h,[34,34,80],'#c4ae90',6,3,8);
 const tiles=tex(256,256,(g,w,H)=>{g.fillStyle='#a9664f';g.fillRect(0,0,w,H);for(let r=0;r<4;r++)for(let i=0;i<4;i++){const n=rnd(r*4+i+9);g.fillStyle=`hsl(${14+n*6} ${34+n*8}% ${54+n*7}%)`;g.fillRect(i*64+2,r*64+2,60,60)}},true);
 const roofs=tex(128,128,(g,w,H)=>{g.fillStyle='#b9553a';g.fillRect(0,0,w,H);for(let i=0;i<8;i++){g.fillStyle='#8f3f2c';g.fillRect(i*16,0,3,H);g.fillStyle='#cf6b4b';g.fillRect(i*16+6,0,5,H)}},true);
 const cloth=tex(256,64,(g,w,H)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#fff1d6':'#c8323c';g.fillRect(i*32,0,32,H)}},true);
 // one bay of the outside wall: an arch between two half columns; the top floor has a small window instead
 const bay=(c,x,y,w,H,top)=>{c.fillStyle='#ecdcbd';c.fillRect(x,y,w,H);c.fillStyle='#4c3a3d';if(top)c.fillRect(x+w*.4,y+H*.36,w*.2,H*.24);else{c.beginPath();c.arc(x+w/2,y+H*.46,w*.26,Math.PI,0);c.lineTo(x+w*.76,y+H*.9);c.lineTo(x+w*.24,y+H*.9);c.fill()}
  c.fillStyle='#fff3d9';c.fillRect(x,y+H*.12,w*.1,H*.88);c.fillRect(x+w*.9,y+H*.12,w*.1,H*.88);c.fillStyle='#cdb794';c.fillRect(x,y,w,H*.05);c.fillRect(x,y+H*.95,w,H*.05);c.fillStyle='#fdf0d3';c.fillRect(x,y+H*.05,w,H*.06)};
 const wall=tex(512,512,(g,w,H)=>{for(let r=0;r<4;r++)for(let i=0;i<4;i++)bay(g,i*128,r*128,128,128,r===0)},true);
 const M={brick:std({map:trav}),roof:std({map:tiles}),board:std({map:trav}),plum:std({map:trav}),teal:std({color:'#8a5a38'}),jelly:std({map:cloth,roughness:1}),trim:std({color:'#fff4de'}),cask:std({color:'#a8733f'}),hoop:std({color:'#5b5350'}),paint:std({color:'#b8322f'}),tile:std({map:roofs}),plaster:std({color:'#f0d3a6'}),plaster2:std({color:'#e5b98d'}),clay:std({color:'#c07148'}),pine:std({color:'#4d7a4b'}),trunk:std({color:'#7a5a44'}),crust:std({color:'#c98a3f'}),cut:std({color:'#8a5522'}),grass:std({color:'#a3ad72',roughness:1})};
 const far=new T.Group();
 {const d=new T.Mesh(new T.PlaneGeometry(420,420),M.grass);d.rotation.x=-Math.PI/2;d.position.y=-14;far.add(d);
  // the amphitheatre: an oval, wider than deep, four floors high, with masts and a ring of awning on top
  const C=new T.Group();C.position.set(104,-14,16);C.scale.set(.83,1,1);const R=42,H=27;
  const u=(m,k)=>{const a=m.geometry.attributes.uv;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)*k);return m};
  const o=u(new T.Mesh(new T.CylinderGeometry(R,R,H,80,1,true),std({map:wall})),20),q=new T.Mesh(new T.CylinderGeometry(R-1.2,R-14,H-3,64,1,true),std({color:'#dcc6a2',side:T.BackSide}));o.position.y=H/2;q.position.y=H/2+1.5;C.add(o,q);
  const rim=new T.Mesh(new T.RingGeometry(R-1.4,R+.7,80),M.trim);rim.rotation.x=-Math.PI/2;rim.position.y=H;C.add(rim);
  const aw=u(new T.Mesh(new T.CylinderGeometry(R-15,R-.6,3.2,64,1,true),std({map:cloth,side:T.DoubleSide})),6);aw.scale.y=-1;aw.position.y=H+1.4;C.add(aw);
  for(let i=0;i<60;i++){const a=i*Math.PI/30;C.add(cyl(.16,.16,6,M.trunk,Math.cos(a)*(R+.3),H+1.4,Math.sin(a)*(R+.3),5))}far.add(C);
  // the city: plastered houses with tiled roofs
  const gable=(x,z,w,l,hh,i)=>{const m=i%3?M.plaster:M.plaster2;far.add(box(x,-14,z,x+w,-14+hh,z+l,m));const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(l+.5,0);s.lineTo(l/2,l*.24);s.closePath();const r=new T.Mesh(new T.ExtrudeGeometry(s,{depth:w+1,bevelEnabled:false}),M.tile);const a=r.geometry.attributes.uv;for(let k=0;k<a.count;k++)a.setXY(k,a.getX(k)/3,a.getY(k)/3);r.rotation.y=-Math.PI/2;r.position.set(x+w+.5,-14+hh,z);far.add(r)};
  let n=0;for(let i=0;i<260&&n<86;i++){const x=-40+rnd(i)*150,z=-74+rnd(i+.5)*148;if(x>-16&&x<52&&Math.abs(z)<21||Math.hypot((x-100)/.83,z-16)<54)continue;gable(x,z,6+rnd(i+.2)*6,6+rnd(i+.6)*5,4+rnd(i+.8)*6,i);n++}
  // umbrella pines
  for(let i=0;i<34;i++){const x=-44+rnd(i+.15)*140,z=(rnd(i+.35)>.5?1:-1)*(23+rnd(i+.55)*46);if(Math.hypot((x-100)/.83,z-16)<50)continue;const hh=8+rnd(i+.75)*5;far.add(cyl(.3,.45,hh,M.trunk,x,-14+hh/2,z,6));for(let k=0;k<3;k++){const m=new T.Mesh(new T.SphereGeometry(1,10,6),M.pine);m.scale.set(3-.5*k,.95,3-.5*k);m.position.set(x+(rnd(i+k)-.5)*2,-14+hh+k*.65,z+(rnd(i*k+.3)-.5)*2);far.add(m)}}
  for(let i=0;i<9;i++){const a=.35+i*.72,m=new T.Mesh(new T.SphereGeometry(1,18,8),M.grass);m.position.set(16+Math.cos(a)*132,-15,Math.sin(a)*132);m.scale.set(40,9+rnd(i)*9,30);far.add(m)}}
 const amphora=(x,y,z,s)=>{const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.27,14,10),M.clay);b.scale.y=1.9;b.position.y=.56;g.add(b,cyl(.08,.13,.4,M.clay,0,1.14,0,10),cyl(.14,.1,.07,M.clay,0,1.36,0,12));for(const k of [-1,1]){const t=new T.Mesh(new T.TorusGeometry(.15,.03,6,10),M.clay);t.position.set(k*.15,1.1,0);g.add(t)}g.position.set(x,y,z);g.scale.setScalar(s);return g};
 const column=(x,z,hh)=>{const g=new T.Group();g.add(box(-.5,0,-.5,.5,.2,.5,M.trim),cyl(.32,.36,hh,M.trim,0,.2+hh/2,0,18),box(-.48,hh+.2,-.48,.48,hh+.44,.48,M.trim));g.position.set(x,0,z);return g};
 return {fog:'#f3dcc0',mats:M,far:weld(T,far),
  sky:skyTex(h,[[0,'#3a7fc0'],[.42,'#7fb8dc'],[.6,'#cfe3e4'],[.73,'#fde2bf'],[.85,'#f3bd97'],[1,'#c99a86']]),
  // a round Roman loaf, cut to break into eight
  can:(i,kind)=>{const g=new T.Group();
   if(kind==='big'){g.add(barrel(h,M.cask,M.hoop));return weld(T,g,true)}
   if(kind==='hang'){const b=new T.Mesh(new T.SphereGeometry(.46,16,12),M.cask);g.add(b,cyl(.475,.475,.14,M.paint,0,0,0,18),cyl(.07,.07,.12,M.hoop,0,.48,0,8));return weld(T,g,true)}
   g.add(cyl(.2,.26,.34,M.crust,0,0,0,16));for(let k=0;k<4;k++){const b=box(-.24,.13,-.018,.24,.185,.018,M.cut);b.rotation.y=k*Math.PI/4;g.add(b)}return weld(T,g,true)},
  decor(L,put){const G=new T.Group(),e=L.solids[0][3],w=Math.min(-L.solids[0][2],L.solids[0][5]);G.add(column(3.6,-w+.9,2.4),column(3.6,w-.9,2.4),amphora(-1.9,0,-w+1,1),amphora(-1.2,0,-w+1.3,.8));if(e>4&&w>5)G.add(amphora(1.4,0,w-1,1),amphora(2.1,0,w-1.1,.85));put(weld(T,G,true))}}}

/* ---- Machu Picchu, Peru, about 1450: granite fitted without mortar, farm terraces, thatched roofs and grass rope bridges above the clouds. ---- */
function machupicchu(h){const {T,tex,std,box,cyl,rnd}=h;
 // stones of many sizes, cut to fit each other
 const stone=tex(256,256,(g,w,H)=>{g.fillStyle='#6f7470';g.fillRect(0,0,w,H);let y=0,r=0;for(const bh of [48,36,52,40,44,36]){let x=0,i=0;while(x<w){const bw=Math.min(w-x,28+Math.round(rnd(r*13+i)*46)),e=w-x-bw<20?w-x:bw,n=rnd(r*7+i*3+1);g.fillStyle=`hsl(${70+n*40} ${5+n*5}% ${62+n*13}%)`;g.beginPath();g.roundRect(x+1.5,y+1.5,e-3,bh-3,6);g.fill();x+=e;i++}y+=bh;r++}},true);
 const grass=tex(256,256,(g,w,H)=>{g.fillStyle='#7fa552';g.fillRect(0,0,w,H);for(let i=0;i<1500;i++){g.fillStyle=['#8db45d','#6f9447','#9abd68'][i%3];g.fillRect(rnd(i+.3)*w,rnd(i+.7)*H,2,5)}},true);
 const rope=tex(256,64,(g,w,H)=>{g.fillStyle='#b98f4e';g.fillRect(0,0,w,H);for(let i=0;i<32;i++){g.fillStyle=i%2?'#d9b56c':'#8d6632';g.fillRect(i*8,0,6,H)}g.fillStyle='#6f4d27';for(const y of [6,29,52])g.fillRect(0,y,w,5)},true);
 const rock=std({color:'#6f9457',roughness:1}),cliff=std({color:'#8b9484',roughness:1}),blue=std({color:'#7fa38f',roughness:1});
 const M={brick:std({map:stone}),roof:std({map:grass}),board:std({map:stone}),plum:std({map:stone}),teal:std({color:'#8a6238'}),jelly:std({map:rope,roughness:1}),trim:std({color:'#c9cdc2'}),thatch:std({color:'#b79a55',roughness:1}),wool:std({color:'#f1e6d2',roughness:1}),wool2:std({color:'#a8744a',roughness:1}),dark:std({color:'#3b2d2a'}),red:std({color:'#c43f4a'}),sack:std({color:'#cdb185',roughness:1}),spud:std({color:'#b5854c'}),spud2:std({color:'#7c4a78'}),mist:new T.MeshBasicMaterial({color:'#f4f6f1',transparent:true,opacity:.62,depthWrite:false})};
 const far=new T.Group();
 const peak=(x,z,r,hh,m,k)=>{let g=new T.ConeGeometry(r,hh,13,7);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.round(Math.atan2(Z,X)*100),t=(Y/hh+.5),q=1+(rnd(a*.37+Math.round(Y)*1.7+k)-.5)*.42,b=1+.9*t*(1-t);p.setXYZ(i,X*q*b,Y+(t<.99&&t>.01?(rnd(a+Y+k)-.5)*hh*.05:0),Z*q*b)}g=g.toNonIndexed();g.computeVertexNormals();const o=new T.Mesh(g,m);o.position.set(x,-26+hh/2,z);far.add(o)};
 // the steep peak behind the town, its smaller neighbour, and the ranges around
 peak(112,12,34,92,rock,1);peak(98,-26,20,48,rock,2);
 for(let i=0;i<15;i++){const a=i*.419+.2,d=118+rnd(i)*26;if(Math.cos(a)>.86)continue;peak(16+Math.cos(a)*d,Math.sin(a)*d,34+rnd(i+.4)*20,52+rnd(i+.8)*44,i%3?rock:blue,i+5)}
 // a sea of cloud down in the valley
 {const v=new T.Mesh(new T.PlaneGeometry(420,420),std({color:'#e4ebe3',roughness:1}));v.rotation.x=-Math.PI/2;v.position.y=-14;far.add(v)}
 for(let i=0;i<46;i++){const a=rnd(i)*6.283,d=30+rnd(i+.5)*75,x=16+Math.cos(a)*d*1.2,z=Math.sin(a)*d;if(x>-22&&x<62&&Math.abs(z)<17)continue;const m=new T.Mesh(new T.SphereGeometry(1,12,6),M.mist);m.position.set(x,-13+rnd(i+.2)*3,z);m.scale.set(9+rnd(i+.7)*10,1.6+rnd(i+.9)*1.6,6+rnd(i+.3)*6);far.add(m)}
 // the town on its ridge: farm terraces with thatched houses above
 const town=(x,z,dir)=>{for(let i=0;i<7;i++)far.add(box(x,-16+i*2.1,dir>0?z+i*3:z-30,x+44-i*2,-13.9+i*2.1,dir>0?z+30:z-i*3,M.brick,5),box(x,-13.9+i*2.1,dir>0?z+i*3:z-30,x+44-i*2,-13.7+i*2.1,dir>0?z+30:z-i*3,M.roof,4));
  for(let i=0;i<9;i++){const hx=x+2+(i%5)*6.6,hz=dir>0?z+19.5+(i>4?6:0):z-23.5-(i>4?6:0);far.add(box(hx,.8,hz,hx+5,3.6,hz+4,M.brick,4));const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(4.5,0);s.lineTo(2,3.4);s.closePath();const r=new T.Mesh(new T.ExtrudeGeometry(s,{depth:5.8,bevelEnabled:false}),M.thatch);r.rotation.y=-Math.PI/2;r.position.set(hx+5.4,3.6,hz);far.add(r)}};
 town(30,26,1);town(-6,-28,-1);
 const ball=(m,x,y,z,a,b,c)=>{const o=new T.Mesh(new T.SphereGeometry(1,12,9),m);o.position.set(x,y,z);o.scale.set(a,b,c);return o};
 const llama=(x,z,turn,m,s)=>{const g=new T.Group();g.add(ball(m,0,1.15,0,.62,.4,.36),ball(m,.62,1.75,0,.17,.62,.17),ball(m,.78,2.32,0,.27,.17,.16),ball(m,-.62,1.3,0,.16,.2,.13));for(const [a,b] of [[.36,.17],[.36,-.17],[-.36,.17],[-.36,-.17]])g.add(cyl(.09,.07,.95,m,a,.47,b,7));for(const k of [-1,1]){const e=ball(m,.66,2.55,k*.1,.05,.17,.05);g.add(e,ball(M.dark,.93,2.38,k*.115,.035,.035,.03),cyl(.03,.03,.18,M.red,.66,2.38,k*.17,6))}g.add(ball(M.dark,1.04,2.3,0,.04,.03,.05),box(-.4,1.44,-.38,.36,1.58,.38,M.red));g.position.set(x,0,z);g.rotation.y=turn;g.scale.setScalar(s);return g};
 return {fog:'#dfe9e2',mats:M,far:weld(T,far),
  sky:skyTex(h,[[0,'#2f7fc4'],[.4,'#74b6dc'],[.6,'#c4e2e6'],[.74,'#eef3e6'],[.86,'#f6e9cf'],[1,'#dfe6da']]),
  can:(i,kind)=>{const g=new T.Group();
   if(kind==='big')g.add(ball(M.sack,0,-.08,0,.47,.44,.47),cyl(.2,.13,.2,M.sack,0,.42,0,10),cyl(.15,.15,.05,M.red,0,.34,0,10));
   else if(kind==='hang'){g.add(cyl(.42,.42,.8,M.wool,0,0,0,14));for(const [y,m] of [[-.24,M.red],[0,M.teal],[.24,M.red]])g.add(cyl(.435,.435,.12,m,0,y,0,14));g.add(cyl(.05,.05,.12,M.dark,0,.45,0,6))}
   else g.add(ball(i%3?M.spud:M.spud2,0,0,0,.24,.25,.28));return weld(T,g,true)},
  decor(L,put){const G=new T.Group(),w=Math.min(-L.solids[0][2],L.solids[0][5]);G.add(llama(1.6,-w+1.3,-.7,M.wool,1),llama(-.6,-w+1.2,.4,M.wool2,.72),llama(2.6,w-1.4,2.4,M.wool,.95));put(weld(T,G,true))}}}

/* ---- The Great Wall of China, about 1570: brick watchtowers along the ridges, with smoke and drums to pass on a signal. ---- */
function greatwall(h){const {T,tex,std,box,cyl,rnd}=h;
 const brick=blocks(h,[36,13,63],'#8b8272',8,4,9),pave=blocks(h,[38,15,70],'#a09684',4,4,6);
 const skin=tex(256,256,(g,w,H)=>{g.fillStyle='#f2dfb6';g.fillRect(0,0,w,H);for(let i=0;i<120;i++){g.fillStyle='#e6cd9a55';g.beginPath();g.arc(rnd(i)*w,rnd(i+.5)*H,6+rnd(i+.2)*22,0,7);g.fill()}g.strokeStyle='#b8322f';g.lineWidth=26;g.strokeRect(0,0,w,H);g.fillStyle='#f0c052';for(let i=0;i<16;i++)for(const [x,y] of [[i*16+8,7],[i*16+8,H-7],[7,i*16+8],[w-7,i*16+8]]){g.beginPath();g.arc(x,y,3.4,0,7);g.fill()}g.strokeStyle='#c4483d';g.lineWidth=5;g.beginPath();g.arc(w/2,H/2,50,0,7);g.stroke()});
 const hill=tex(256,256,(g,w,H)=>{g.fillStyle='#7f9a55';g.fillRect(0,0,w,H);for(let i=0;i<900;i++){g.fillStyle=['#8fa85f','#6d8a4b','#b59a4c','#96a85a'][i%4];g.beginPath();g.arc(rnd(i+.3)*w,rnd(i+.7)*H,2+rnd(i)*5,0,7);g.fill()}},true);
 const M={brick:std({map:brick}),roof:std({map:pave}),board:std({map:brick}),plum:std({map:brick}),teal:std({color:'#a8342f'}),jelly:std({map:skin,roughness:.7}),trim:std({color:'#d9cfb8'}),hill:std({map:hill,roughness:1}),leaf:[ '#c8552f','#d98b34','#6f8f45','#a83c30'].map(c=>std({color:c,roughness:1})),lamp:std({color:'#e23c30',emissive:'#c22a18',emissiveIntensity:.45}),gold:std({color:'#f2c14e'}),dark:std({color:'#3a3238'}),smoke:new T.MeshBasicMaterial({color:'#f1ece6',transparent:true,opacity:.55,depthWrite:false})};
 const far=new T.Group(),ease=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 // the hills, flat under the play area, with a high ridge for the wall to run along
 const lineZ=x=>16*Math.sin((x-40)/19)+9,ground=(x,z)=>{const d=Math.hypot((x-18)/1.25,z),up=ease(26,78,d),n=Math.sin(x*.061+1.3)*Math.cos(z*.073)+.55*Math.sin(x*.131-z*.097),r=Math.exp(-Math.pow((z-lineZ(x))/13,2))*ease(48,82,x);return -14+up*(9+7*n)+r*(13+6*Math.sin(x*.12))};
 {const g=new T.PlaneGeometry(340,340,56,56);g.rotateX(-Math.PI/2);g.translate(30,0,0);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){p.setY(i,ground(p.getX(i),p.getZ(i)));u.setXY(i,p.getX(i)/14,p.getZ(i)/14)}g.computeVertexNormals();far.add(new T.Mesh(g,M.hill))}
 // the wall itself, climbing and dropping with the ridge
 const dir=(a,b,y0,y1,w,m,uv)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),o=box(-l/2,y0,-w/2,l/2,y1,w/2,m,uv),g=new T.Group();g.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);g.rotation.set(0,-Math.atan2(b[2]-a[2],b[0]-a[0]),Math.asin((b[1]-a[1])/l),'YXZ');g.add(o);far.add(g);return [g,l]};
 const tower=(x,y,z,s)=>{const g=new T.Group();g.add(box(-3,-5,-3,3,5.4,3,M.brick,3),box(-3.3,5.4,-3.3,3.3,5.9,3.3,M.trim));for(let i=0;i<4;i++)for(const k of [-1,1]){g.add(box(-3.3+i*1.9,5.9,k*3-.3,-2.4+i*1.9,7,k*3+.3,M.brick,3),box(k*3-.3,5.9,-3.3+i*1.9,k*3+.3,7,-2.4+i*1.9,M.brick,3))}for(const q of [-1.7,0,1.7])g.add(box(-3.06,2,q-.42,-3,3.7,q+.42,M.dark),box(q-.42,2,-3.06,q+.42,3.7,-3,M.dark),box(q-.42,2,3,q+.42,3.7,3.06,M.dark));g.position.set(x,y,z);g.scale.setScalar(s);far.add(g)};
 const pt=x=>[x,ground(x,lineZ(x))+1.5,lineZ(x)];
 for(let x=56;x<150;x+=4){const a=pt(x),b=pt(x+4),[g,l]=dir(a,b,-4,2,4,M.brick,3);for(const k of [-1,1])for(let q=-l/2+.4;q<l/2-.5;q+=1.7)g.add(box(q,2,k*1.8-.2,q+.95,3,k*1.8+.2,M.trim))}
 for(const [i,x] of [60,78,96,116,138].entries()){const p=pt(x);tower(p[0],p[1]+.6,p[2],1.05);
  if(i===1||i===3)for(let k=0;k<9;k++){const m=new T.Mesh(new T.SphereGeometry(1,9,7),M.smoke),q=.8+k*.34;m.scale.set(q,q*.9,q);m.position.set(p[0]+k*k*.12,p[1]+9+k*1.9,p[2]-k*.5+(rnd(k+i)-.5));far.add(m)}}
 // autumn trees
 for(let i=0;i<165;i++){const x=-60+rnd(i)*190,z=-95+rnd(i+.5)*190;if(x>-18&&x<58&&Math.abs(z)<18||Math.abs(z-lineZ(x))<5&&x>52)continue;const q=1.3+rnd(i+.2)*1.7,m=new T.Mesh(new T.IcosahedronGeometry(1,1),M.leaf[Math.floor(rnd(i+.8)*4)]);m.scale.set(q,q*1.15,q);m.position.set(x,ground(x,z)+q*.8,z);far.add(m)}
 const lantern=()=>{const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.25,12,8),M.lamp);b.scale.y=.86;g.add(b,cyl(.12,.12,.07,M.gold,0,.22,0,8),cyl(.12,.12,.07,M.gold,0,-.22,0,8),cyl(.025,.05,.2,M.gold,0,-.34,0,6));return g};
 return {fog:'#e9e0cf',mats:M,far:weld(T,far),
  sky:skyTex(h,[[0,'#4a8fc6'],[.4,'#8fc2dc'],[.6,'#d3e4e0'],[.74,'#f8e6c4'],[.86,'#f2c79c'],[1,'#d9b08c']]),
  can:(i,kind)=>{const g=new T.Group();if(kind==='big')g.add(barrel(h,M.teal,M.gold));else{const l=lantern();if(kind==='hang')l.scale.setScalar(1.8);g.add(l)}return weld(T,g,true)},
  decor(L,put){const G=new T.Group(),[x0,,z0,e,,z1]=L.solids[0];
   // battlements along both sides, kept behind the catapult so they never touch a flight
   for(const z of [z0+.25,z1-.25])for(let x=x0+.2;x<Math.min(e,3.4)-1;x+=1.7)G.add(box(x,0,z-.22,x+1,.95,z+.22,M.brick,2));
   for(const [x,z] of [[-4.6,z0+1.3],[-4.6,z1-1.3]]){G.add(cyl(.06,.06,2.6,M.teal,x,1.3,z,8),box(x-.04,2.5,z-.04,x+.7,2.58,z+.04,M.teal));const l=lantern();l.scale.setScalar(1.5);l.position.set(x+.6,2.08,z);G.add(l)}
   put(weld(T,G,true))}}}

/* ---- The Golden Gate Bridge, about 1936: towers up, main cables spun, and the road still being hung, with a safety net below. ---- */
function goldengate(h){const {T,tex,std,box,cyl,rnd}=h;
 const plate=tex(256,256,(g,w,H)=>{g.fillStyle='#c4502f';g.fillRect(0,0,w,H);for(let i=0;i<70;i++){g.fillStyle=i%2?'#cb5835':'#bb4a2b';g.fillRect(rnd(i)*w,rnd(i+.5)*H,10+rnd(i+.2)*30,40)}for(const q of [0,128]){g.fillStyle='#a53f24';g.fillRect(q,0,16,H);g.fillRect(0,q,w,16);g.fillStyle='#e07a55';for(let k=0;k<16;k++){g.beginPath();g.arc(q+8,k*16+8,3.4,0,7);g.fill();g.beginPath();g.arc(k*16+8,q+8,3.4,0,7);g.fill()}}},true);
 const deck=tex(256,256,(g,w,H)=>{g.fillStyle='#a9a59c';g.fillRect(0,0,w,H);for(let i=0;i<700;i++){g.fillStyle=rnd(i)>.5?'#b3afa6':'#9e9a91';g.fillRect(rnd(i+.3)*w,rnd(i+.7)*H,4,3)}g.fillStyle='#858178';g.fillRect(0,0,w,4);g.fillRect(0,0,4,H)},true);
 const net=tex(128,128,(g,w,H)=>{g.clearRect(0,0,w,H);g.strokeStyle='#8a5a22';g.lineWidth=30;g.strokeRect(0,0,w,H);g.strokeStyle='#e8b252';g.lineWidth=20;g.strokeRect(0,0,w,H);g.fillStyle='#8a5a22';for(const x of [0,w])for(const y of [0,H]){g.beginPath();g.arc(x,y,15,0,7);g.fill()}},true);net.repeat.set(11,9);
 const orange=std({color:'#c4502f'}),hillA=std({color:'#8f9a5c',roughness:1}),hillB=std({color:'#a89a63',roughness:1});
 const M={brick:std({map:plate}),roof:std({map:deck}),board:std({map:plate}),plum:std({map:plate}),teal:orange,jelly:std({map:net,transparent:true,alphaTest:.12,side:T.DoubleSide,roughness:1}),trim:std({color:'#d8703f'}),wood:std({color:'#9a6f45'}),dark:std({color:'#4a4a50'}),hat:std({color:'#8a5a34',roughness:.6}),hat2:std({color:'#e9d7a8',roughness:.6}),white:std({color:'#f4efe4'}),pail:std({color:'#8f9aa3',roughness:.4,metalness:.35}),mist:new T.MeshBasicMaterial({color:'#f6f3ee',transparent:true,opacity:.6,depthWrite:false})};
 const far=new T.Group(),SEA=-30,A=92,B=-76,Z=10.5,TOP=46;
 {const w=new T.Mesh(new T.PlaneGeometry(460,460),std({color:'#3f8a9b',roughness:.45}));w.rotation.x=-Math.PI/2;w.position.set(20,SEA,0);far.add(w)}
 // the two towers: legs that get thinner in steps, with cross-pieces between them
 for(const x of [A,B]){const lv=[[SEA,-2,3.4],[-2,14,3],[14,26,2.6],[26,37,2.2],[37,TOP,1.8]];
  for(const [y0,y1,q] of lv)for(const k of [-1,1])far.add(box(x-q,y0,k*Z-q*.72,x+q,y1,k*Z+q*.72,M.brick,5));
  for(const y of [12,24,35,44])far.add(box(x-1.4,y,-Z,x+1.4,y+2.8,Z,M.brick,5));far.add(box(x-6,SEA,-Z-6,x+6,SEA+5,Z+6,M.roof,6))}
 // the main cables, and the thin ropes that hold up the finished stretches of road
 const mid=(A+B)/2,hgt=x=>x>A?TOP-(x-A)*.62:x<B?TOP-(B-x)*.62:9+(TOP-9)*Math.pow((x-mid)/((A-B)/2),2);
 for(const k of [-1,1]){const pts=[];for(let i=0;i<=40;i++){const x=B-60+i*(A-B+120)/40;pts.push(new T.Vector3(x,hgt(x),k*Z))}far.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.42,6),orange));
  for(let x=B-54;x<A+60;x+=6){if(x>-14&&x<64||Math.abs(x-A)<4||Math.abs(x-B)<4)continue;const y=hgt(x);if(y>0)far.add(cyl(.09,.09,y+1,orange,x,(y-1)/2,k*Z,5))}}
 for(const [a,b] of [[66,154],[-140,-14]]){far.add(box(a,-2,-9.6,b,-1,9.6,M.roof,6));for(const k of [-1,1])for(let x=a;x<b-5;x+=6){far.add(box(x,-6.4,k*9.6-.25,x+6,-5.9,k*9.6+.25,orange),box(x,-6,k*9.6-.22,x+.5,-2,k*9.6+.22,orange));const d=new T.Mesh(new T.BoxGeometry(7,.36,.36),orange);d.position.set(x+3,-4,k*9.6);d.rotation.z=(x/6&1?1:-1)*.6;far.add(d)}}
 // the hills on the north side, fog coming in from the ocean, and a ferry
 for(let i=0;i<20;i++){const m=new T.Mesh(new T.SphereGeometry(1,18,9),i%3?hillA:hillB);m.position.set(166+rnd(i)*40,SEA-3,-120+i*12.5);m.scale.set(26+rnd(i+.3)*16,26+rnd(i+.6)*32,18+rnd(i+.9)*10);far.add(m)}
 for(let i=0;i<34;i++){const a=rnd(i)*6.283,d=48+rnd(i+.5)*85,x=20+Math.cos(a)*d*1.2,z=Math.sin(a)*d;if(Math.abs(z)<26)continue;const m=new T.Mesh(new T.SphereGeometry(1,12,6),M.mist);m.position.set(x,SEA+2+rnd(i+.2)*5,z);m.scale.set(12+rnd(i+.7)*14,1.8+rnd(i+.9)*2,7+rnd(i+.3)*7);far.add(m)}
 {const g=new T.Group();g.add(box(-9,0,-2.6,9,2,2.6,M.white),box(-7,2,-2.2,7,4,2.2,M.white),box(-6.6,2.7,-2.26,6.6,3.3,2.26,M.dark),box(-3,4,-1.4,3,5.2,1.4,M.white),cyl(.7,.7,3,M.dark,0,6.4,0,10));g.position.set(62,SEA,-46);g.rotation.y=.5;far.add(g)}
 const hat=m=>{const g=new T.Group(),d=new T.Mesh(new T.SphereGeometry(.23,14,8,0,Math.PI*2,0,Math.PI/2),m);d.scale.y=1.05;d.position.y=-.13;g.add(d,cyl(.31,.31,.05,m,0,-.13,0,16),box(-.23,-.1,-.03,.23,.13,.03,m));return g};
 return {fog:'#e6e4dc',mats:M,far:weld(T,far),
  sky:skyTex(h,[[0,'#3f86bf'],[.4,'#86b9d6'],[.6,'#c9dfe3'],[.74,'#f4ead6'],[.86,'#f3d3b0'],[1,'#c9cfd0']]),
  can:(i,kind)=>{const g=new T.Group();if(kind==='big')g.add(barrel(h,M.wood,M.dark));
   else if(kind==='hang')g.add(cyl(.46,.33,.76,M.pail,0,-.1,0,16),cyl(.48,.48,.07,M.dark,0,.26,0,16),cyl(.4,.4,.05,M.white,0,.3,0,14),cyl(.02,.02,.5,M.dark,.18,.36,0,5),cyl(.02,.02,.5,M.dark,-.18,.36,0,5));
   else g.add(hat(i%3?M.hat:M.hat2));return weld(T,g,true)},
  decor(L,put){const G=new T.Group(),z=Math.min(-L.solids[0][2],L.solids[0][5])-1.2;
   // a drum of cable, a barrel of rivets and a hard hat somebody left behind
   for(const k of [-.55,.55])G.add(new T.Mesh(new T.CylinderGeometry(.95,.95,.12,22).rotateX(Math.PI/2).translate(-3.4,.95,-z+k),M.wood));G.add(new T.Mesh(new T.CylinderGeometry(.62,.62,1,18).rotateX(Math.PI/2).translate(-3.4,.95,-z),M.dark));
   G.add(cyl(.42,.42,1,M.wood,-1.2,.5,-z,14),cyl(.44,.44,.08,M.dark,-1.2,.25,-z,14),cyl(.44,.44,.08,M.dark,-1.2,.78,-z,14),cyl(.42,.42,1,M.wood,-2.6,.5,z,14),cyl(.44,.44,.08,M.dark,-2.6,.78,z,14));const c=hat(M.hat);c.position.set(-2.6,1.16,z);G.add(c);
   put(weld(T,G,true))}}}

export const THEMES={pyramid,colosseum,machupicchu,greatwall,goldengate};
