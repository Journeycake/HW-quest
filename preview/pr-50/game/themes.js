// The look of each world after the first: sky, materials, far scenery and props. Nothing here changes the physics.
// A theme gets drawing helpers from scene.js and returns {sky, fog, mats, far, decor(level, add), can(i)}.
// mats replaces the usual materials by name, so a level can keep saying 'brick' or 'beam' in any place.
const skyTex=(h,stops)=>h.tex(8,512,(g,w,H)=>{const s=g.createLinearGradient(0,0,0,H);stops.forEach(([a,c])=>s.addColorStop(a,c));g.fillStyle=s;g.fillRect(0,0,w,H)});
// rows of cut stone; lines are kept soft so cork and portals stand out in front
const blocks=(h,base,line,rows,cols,vary)=>h.tex(256,256,(g,w,H)=>{g.fillStyle=line;g.fillRect(0,0,w,H);const bh=H/rows,bw=w/cols;for(let r=0;r<rows;r++)for(let i=-1;i<cols;i++){const n=h.rnd(r*11+((i+cols)%cols)*3+rows);g.fillStyle=`hsl(${base[0]} ${base[1]}% ${base[2]+(n-.5)*vary}%)`;g.fillRect(i*bw+(r&1?bw/2:0)+1.5,r*bh+1.5,bw-3,bh-3)}},true);

// joins everything in a group into one mesh per material, so far scenery costs a handful of draws instead of hundreds
function weld(T,g,shadow){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map();g.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q)});
 const out=new T.Group();out.position.copy(g.position);out.rotation.copy(g.rotation);out.scale.copy(g.scale);
 for(const [m,list] of by){const geo=new T.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['uv',2]]){const a=new Float32Array(list.reduce((t,q)=>t+q.attributes[k].array.length,0));let i=0;for(const q of list){a.set(q.attributes[k].array,i);i+=q.attributes[k].array.length}geo.setAttribute(k,new T.BufferAttribute(a,n))}const x=new T.Mesh(geo,m);x.castShadow=x.receiveShadow=!!shadow;out.add(x)}
 return out}

/* ---- Great Pyramid of Giza, about 4,500 years ago, half built. The other Giza pyramids and the Sphinx came later, so they are not here. ---- */
function pyramid(h){const {T,tex,std,box,cyl,rnd}=h;
 const lime=blocks(h,[42,30,84],'#c9bb9c',6,3,8),mud=blocks(h,[20,34,42],'#5d3f30',10,5,9);
 const bark=tex(128,128,(g,w,H)=>{g.fillStyle='#7d5436';g.fillRect(0,0,w,H);for(let i=0;i<60;i++){g.fillStyle=i%2?'#694428':'#93663f';g.fillRect(rnd(i)*w,rnd(i+.4)*H,16+rnd(i+.7)*30,3)}},true);
 const sandTop=tex(256,256,(g,w,H)=>{g.fillStyle='#d9c39a';g.fillRect(0,0,w,H);for(let i=0;i<900;i++){g.fillStyle=rnd(i)>.5?'#e2cfa9':'#cbb388';g.fillRect(rnd(i+.3)*w,rnd(i+.7)*H,3,3)}g.strokeStyle='#bda679';g.lineWidth=3;g.strokeRect(0,0,w,H)},true);
 const M={brick:std({map:lime}),roof:std({map:sandTop}),board:std({map:mud}),plum:std({map:mud}),teal:std({map:bark}),trim:std({color:'#f6eedb'}),pot:std({color:'#b5583a',roughness:.7}),band:std({color:'#2f6f8f'}),leaf:std({color:'#4f8a4a',side:T.DoubleSide}),trunk:std({color:'#8c6a48'}),sand:std({color:'#e3c48d',roughness:1}),reed:std({color:'#c9b46a'})};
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
  can:()=>{const g=new T.Group(),j=jar(0,-.27,0,.68);g.add(j);return weld(T,g,true)},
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
 const M={brick:std({map:trav}),roof:std({map:tiles}),board:std({map:trav}),plum:std({map:trav}),teal:std({color:'#8a5a38'}),jelly:std({map:cloth,roughness:1}),trim:std({color:'#fff4de'}),tile:std({map:roofs}),plaster:std({color:'#f0d3a6'}),plaster2:std({color:'#e5b98d'}),clay:std({color:'#c07148'}),pine:std({color:'#4d7a4b'}),trunk:std({color:'#7a5a44'}),crust:std({color:'#c98a3f'}),cut:std({color:'#8a5522'}),grass:std({color:'#a3ad72',roughness:1})};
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
  can:()=>{const g=new T.Group();g.add(cyl(.2,.26,.34,M.crust,0,0,0,16));for(let k=0;k<4;k++){const b=box(-.24,.13,-.018,.24,.185,.018,M.cut);b.rotation.y=k*Math.PI/4;g.add(b)}return weld(T,g,true)},
  decor(L,put){const G=new T.Group(),e=L.solids[0][3],w=Math.min(-L.solids[0][2],L.solids[0][5]);G.add(column(3.6,-w+.9,2.4),column(3.6,w-.9,2.4),amphora(-1.9,0,-w+1,1),amphora(-1.2,0,-w+1.3,.8));if(e>4&&w>5)G.add(amphora(1.4,0,w-1,1),amphora(2.1,0,w-1.1,.85));put(weld(T,G,true))}}}

export const THEMES={pyramid,colosseum};
