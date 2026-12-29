// Things that break: windows, pots, bottles and pies, drawn to suit each world's place and time.
// Middle of each at 0,0,0. A window is as big as sim.js says; pots are about .35 round, bottles and pies are about .25 round.
const ODDS={ // window: frame and pane colours, how see-through. bits: what flies off. sound: see smash() in sound.js
 '':{frame:'#fff1d0',pane:'#bfeef0',clear:.38,crossed:1,snd:'glass',bottle:['#4f9d63','#a8683a','#5aa7c7'],jug:0,pie:'#d99a4e',filling:'#b8344a',pot:'#c8693f',plant:'#ff8fa3'},
 pyramid:{frame:'#7d5436',pane:'#d2b86a',clear:1,weave:'#a88c45',snd:'soft',bottle:['#b5583a','#c56f48','#9c4a32'],jug:1,pie:'#c98a4b',filling:'#e0b04a',pot:'#b5583a',bands:['#2f6f8f']}, // reed mats
 colosseum:{frame:'#8a5a38',pane:'#9fd8c4',clear:.5,crossed:2,snd:'glass',bottle:['#5fb39a','#7cc0c4','#c9a24e'],jug:0,pie:'#d9a45c',filling:'#f3dfa8',pot:'#c07148',handles:1,bands:['#3a2f2c']}, // Romans had window glass by now, thick and greenish
 machupicchu:{frame:'#8a6238',pane:'#c43f4a',clear:1,stripes:['#f0c052','#3f6f8f'],snd:'soft',bottle:['#a8583a','#8a4630','#c98a4b'],jug:1,pie:'#e0b04a',filling:'#f3dc8a',pot:'#a8583a',bands:['#f1e6d2','#3b2d2a']}, // woven cloth
 greatwall:{frame:'#a8342f',pane:'#fbf3df',clear:.6,crossed:2,snd:'soft',bottle:['#eef3f6'],band:'#2f5fa8',jug:1,pie:'#d9a45c',filling:'#a85f2e',pot:'#eef3f6',bands:['#2f5fa8','#2f5fa8']}, // paper on a wooden lattice; blue and white porcelain
 goldengate:{frame:'#f4efe4',pane:'#cfeaf0',clear:.38,crossed:1,snd:'glass',bottle:['#f7f5ee'],band:'#7fa9c4',jug:0,pie:'#d99a4e',filling:'#c9803a',pot:'#c8693f',plant:'#f0c052'}}; // milk bottles
const of=place=>ODDS[place]||ODDS[''];
// what a broken thing leaves behind: colours of the bits, and its noise
export const wreck=(place,kind)=>{const o=of(place);return kind==='pie'?{cols:[o.pie,o.filling,o.filling],snd:'splat'}:kind==='pane'?{cols:[o.pane,o.pane,o.frame],snd:o.snd}:kind==='pot'?{cols:[o.pot,o.pot,o.plant?'#5fa35a':o.bands[0]],snd:'clay'}:{cols:o.bottle,snd:o.jug?'clay':'glass'}};
// joins a thing into one mesh with its colours baked in, so a level full of them stays cheap to draw. See-through parts stay apart
export function bake({T,std},g){g.updateMatrixWorld(true);const m=bake.m=bake.m||std({vertexColors:true,roughness:.7}),out=new T.Group(),list=[];
 g.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);if(o.material.transparent){const x=new T.Mesh(q,o.material);x.renderOrder=3;out.add(x)}else list.push([q,o.material.color])});
 const n=list.reduce((t,[q])=>t+q.attributes.position.count,0),pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let i=0;
 for(const [q,c] of list){pos.set(q.attributes.position.array,i*3);nor.set(q.attributes.normal.array,i*3);for(let k=0;k<q.attributes.position.count;k++,i++)col.set([c.r,c.g,c.b],i*3)}
 const geo=new T.BufferGeometry();for(const [k,a] of [['position',pos],['normal',nor],['color',col]])geo.setAttribute(k,new T.BufferAttribute(a,3));
 const x=new T.Mesh(geo,m);x.castShadow=x.receiveShadow=true;out.add(x);return out}
export function breakable(h,place,kind,i,size){const {T,std,box,cyl}=h,o=of(place),K=h.odds=h.odds||{},mat=(c,op)=>K[c+(op||'')]=K[c+(op||'')]||(op&&op<1?std({color:c,transparent:true,opacity:op,depthWrite:false,roughness:.15,side:T.DoubleSide}):std({color:c})),g=new T.Group(),pick=a=>a[i%a.length];
 if(kind==='pane'){const {hw,hh}=size,f=mat(o.frame),bar=(y0,z0,y1,z1,m,t)=>g.add(box(-(t||.06),y0,z0,t||.06,y1,z1,m||f));
  bar(-hh,-hw,-hh+.13,hw);bar(hh-.13,-hw,hh,hw);bar(-hh,-hw,hh,-hw+.13);bar(-hh,hw-.13,hh,hw);
  bar(-hh+.1,-hw+.1,hh-.1,hw-.1,mat(o.pane,o.clear),.015);
 const bars=(half,put)=>{const n=Math.round((o.crossed||0)*half/1.05);for(let k=1;k<=n;k++)put((k/(n+1)*2-1)*half)}; // a wider window gets more bars
  bars(hw,z=>bar(-hh,z-.035,hh,z+.035,f,.04));bars(hh,y=>bar(y-.035,-hw,y+.035,hw,f,.04));
  if(o.weave)for(let k=0;k<9;k++){const y=-hh+.2+k*(hh*2-.4)/8;bar(y-.02,-hw+.1,y+.02,hw-.1,mat(o.weave),.03)}
  (o.stripes||[]).forEach((c,k)=>{for(const s of [-1,1])bar(s*(.25+k*.32)*hh-.07,-hw+.1,s*(.25+k*.32)*hh+.07,hw-.1,mat(c),.025)})}
 else if(kind==='pot'){const c=mat(o.pot);
  if(o.plant){g.add(cyl(.3,.22,.4,c,0,-.15,0,12),cyl(.34,.34,.1,c,0,.06,0,12));const ball=(m,x,y,z,s)=>{const b=new T.Mesh(new T.SphereGeometry(s,8,6),m);b.position.set(x,y,z);g.add(b)};for(let k=0;k<4;k++){const a=k*1.57+i;ball(mat('#5fa35a'),Math.cos(a)*.15,.2,Math.sin(a)*.15,.17);ball(mat(o.plant),Math.cos(a+.7)*.2,.34,Math.sin(a+.7)*.2,.075)}}
  else{const b=new T.Mesh(new T.SphereGeometry(.31,10,8),c);b.position.y=-.05;b.scale.y=.95;g.add(b,cyl(.15,.2,.16,c,0,.25,0,8),cyl(.2,.16,.06,c,0,.34,0,8));o.bands.forEach((q,k)=>{const y=k*.13;g.add(cyl(.305-k*.03,.315-k*.02,.05,mat(q),0,y,0,14))});
   if(o.handles)for(const s of [-1,1]){const t=new T.Mesh(new T.TorusGeometry(.11,.03,5,10),c);t.position.set(0,.2,s*.24);t.rotation.y=Math.PI/2;g.add(t)}}}
 else if(kind==='pie'){g.add(cyl(.27,.2,.16,mat('#cfd4d6'),0,-.15,0,12),cyl(.29,.29,.05,mat(o.pie),0,-.05,0,12),cyl(.24,.24,.06,mat(o.filling),0,-.03,0,12));
  for(const a of [0,1]){const b=box(-.27,-.01,-.035,.27,.03,.035,mat(o.pie));b.rotation.y=a*Math.PI/2+.4;g.add(b)}}
 else{const c=mat(pick(o.bottle));if(o.jug){const b=new T.Mesh(new T.SphereGeometry(.17,8,6),c);b.position.y=-.09;b.scale.y=.95;g.add(b,cyl(.055,.09,.2,c,0,.12,0,10),cyl(.09,.06,.05,c,0,.22,0,10))}
  else g.add(cyl(.13,.13,.28,c,0,-.11,0,12),cyl(.05,.13,.1,c,0,.08,0,12),cyl(.05,.05,.12,c,0,.18,0,10),cyl(.06,.06,.03,mat('#fff1d0'),0,.24,0,10));
  if(o.band)g.add(cyl(o.jug?.172:.134,o.jug?.172:.134,.07,mat(o.band),0,-.1,0,12))}
 const out=bake(h,g);if(kind!=='pane')out.children.forEach(m=>m.castShadow=false);return out} // such small shadows aren't worth an iPad's time
