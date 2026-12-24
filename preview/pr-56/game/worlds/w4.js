// World 4: Machu Picchu, high in the Andes in Peru, about 1450. The level format is explained in ../levels.js.
// 'jelly' is drawn here as a grass rope bridge, so birds bounce off it (see ../themes.js).
(function(root){
const ROOF=-14;
const heap=(x,y,z,n)=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([x,y+r*.5,z+(i-(n-r-1)/2)*.52]);return o};
// things in the way: see `cans` in levels.js
const stack=(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y+i,z,'big']);
const pair=(x,y,z,n)=>[[x,y,z-.52,'big'],[x,y,z+.52,'big'],...(n>1?[[x,y+.95,z,'big']]:[])];
const row=(kind,gap)=>(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y,z+(i-(n-1)/2)*gap,kind]),bottles=row('bottle',.6),pies=row('pie',1.1),potted=row('pot',1);
const win=(x,y,z,w,h)=>[x,y,z,'pane',w,h];
// a piece of wall with a window in it, s above the ground, and what goes in it: the window, with pies cooling on the sill
const wall=(x,y,z,s)=>[[x-.55,y,z-1.8,x+.3,y+s,z+1.8,'brick'],[x-.1,y+s,z-1.8,x+.3,y+s+1.8,z-1.2,'brick'],[x-.1,y+s,z+1.2,x+.3,y+s+1.8,z+1.8,'brick'],[x-.1,y+s+1.8,z-1.8,x+.3,y+s+2.3,z+1.8,'brick']];
const inWall=(x,y,z,s)=>[win(x+.1,y+s,z),...pies(x-.32,y+s,z,2)];
const ledge=(x,y,z,h)=>[x-.4,y,z-1.1,x+.4,y+h,z+1.1,'brick']; // a low wall for pots to stand on
const world={id:4,name:'Machu Picchu',theme:'machupicchu',levels:[
 {id:'w4-1',name:'Up the terraces',tip:'Farm steps climb the mountain. Miss the nest and your bird tumbles back down.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-8,13.4,.6,8,'roof2'],[13.4,ROOF,-8,17.8,2.8,8,'roof2'],[17.8,ROOF,-8,22.4,5,8,'roof2'],[22.4,ROOF,-8,27,8.6,8,'roof2'],[14,2.8,-3,14.8,6.4,8,'brick'],...wall(23.3,8.6,1.5,0.9),...wall(11.7,0.6,2.7,1.4),ledge(16.4,2.8,3,3.1)],
  cans:[...inWall(23.3,8.6,1.5,0.9),...bottles(18.4,5,-6.4,4),...heap(17.1,2.8,6.6,3),...pair(16.9,2.8,-1,2),...bottles(23.3,8.6,6.6,2),...inWall(11.7,0.6,2.7,1.4),...potted(16.4,5.9,3,2),...potted(14.4,6.4,1.7,2)],cork:[],nest:[20,5,4],far:{at:[13,3,0],dist:30}},
 {id:'w4-2',name:'Rope bridge',tip:'It is a very long throw. The rope bridge is bouncy, so use it.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[6,-3,-2.6,30,-2.6,2.6,'jelly'],[30,ROOF,-7,42,-4.6,7,'roof2'],[33.2,-4.6,-1.8,36.8,-4,1.8,'crate'],[36.9,-4.6,-5,38.3,1.6,5,'hay'],...wall(35.2,-4.6,-5,0.9),ledge(4.8,0,0.6,2.9)],
  cans:[...stack(20.5,-2.6,1,2),...inWall(35.2,-4.6,-5,0.9),...bottles(32.2,-4.6,3.3,4),...heap(41.2,-4.6,2.8,3),...pair(31.3,-4.6,-1.3,2),...bottles(39.1,-4.6,-1.4,2),...potted(4.8,2.9,0.6,2)],cork:[],nest:[35,-4,0],far:{at:[17,1,0],dist:42}},
 {id:'w4-3',name:'Three windows',tip:'The nest is behind one of these windows. Slide a portal sideways to line up.',birds:5,range:22,
  solids:[[-6,ROOF,-8,9,0,8,'roof'],[9,ROOF,-8,10,12,8,'brick'],[17,ROOF,-9,33,-3,9,'roof2'],
   [17,-3,-9,17.8,2.4,9,'brick'],[17,6.6,-9,17.8,9,9,'brick'],[17,2.4,-9,17.8,6.6,-7.2,'brick'],[17,2.4,-3.2,17.8,6.6,-2,'brick'],[17,2.4,2,17.8,6.6,3.2,'brick'],[17,2.4,7.2,17.8,6.6,9,'brick'],
   [17.8,-3,-2,33,5,-1.4,'brick'],[17.8,-3,1.4,33,5,2,'brick'],[29.6,-3,2,31,3,9,'hay'],...wall(32.4,-3,4.8,0.9),ledge(22.3,-3,-4.8,2.7),ledge(20.7,-3,-6.6,3.9)],
  cans:[win(17.4,2.4,0,4,4.2),...stack(21,-3,4.8,3),...inWall(32.4,-3,4.8,0.9),...bottles(31.2,-3,-4.7,4),...heap(25.9,-3,-0.3,3),...pair(29,-3,6.8,2),...bottles(20.9,-3,-2.6,2),...potted(22.3,-0.3,-4.8,2),...potted(20.7,0.9,-6.6,2)],cork:[{o:[9,3.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.8},{o:[10,6.6,0],n:[1,0,0],u:[0,1,0],hr:7.2,hu:3.4}],
  portals:[[0,-1.6,0],[1,0,0]],nest:[26,-3,5.4],cuckoo:[26,-3,-5.4],opens:'w4-s1',far:{at:[16,2,0],dist:38}},
 {id:'w4-4',name:'The peak',tip:'No throw goes that high. Go in low and come out near the top.',birds:5,range:26,
  solids:[[-6,ROOF,-8,14,0,8,'roof'],[14,ROOF,-8,15,21,8,'brick'],[20,ROOF,-4,30,11,4,'roof2'],[22.2,11,-1.8,25.8,11.6,1.8,'crate'],[26.2,11,-3,27.6,16,3,'hay'],[15,ROOF,4.4,31,-7,8,'roof2'],[29.2,-7,4.4,30.6,9,8,'hay'],...wall(23.7,-7,6.5,0.9),...wall(7.7,0,-0.8,0.9),ledge(21.5,11,0.4,2.7),ledge(5.1,0,1.2,2.7)],
  cans:[...pair(9.9,0,0.8,1),...inWall(23.7,-7,6.5,0.9),...bottles(20.7,11,-2.3,4),...heap(29.1,11,-2,3),...pair(15.8,-7,6.6,2),...bottles(13.3,0,-7,2),...inWall(7.7,0,-0.8,0.9),...potted(21.5,13.7,0.4,2),...potted(5.1,2.7,1.2,2)],cork:[{o:[14,3.6,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:3},{o:[15,15.6,0],n:[1,0,0],u:[0,1,0],hr:7.4,hu:4.4},{o:[26.2,13.5,0],n:[-1,0,0],u:[0,1,0],hr:2.8,hu:2.3}],
  portals:[[0,0,-.6],[1,2.6,-3]],nest:[24,11.6,0],cuckoo:[27.4,-7,6.2],opens:'w4-s2',far:{at:[14,7,0],dist:42}},
 {id:'w4-5',name:'Loop, leap, bounce',tip:'Build up speed, let go, and trust the bridge.',birds:5,range:17,
  solids:[[-6,ROOF,-7,14.5,0,7,'roof'],[4.6,9,-2.6,12.6,9.6,2.6,'beam'],[12,0,-3.6,12.6,13,3.6,'brick'],[14.5,-6.4,-2.8,36,-6,2.8,'jelly'],[36,ROOF,-7,37,0,7,'brick'],[37,ROOF,-7,56,-5,7,'roof2'],[44.2,-5,-1.8,47.8,-4.4,1.8,'crate'],[48.2,-5,-5,49.6,2,5,'hay'],...wall(45.4,-5,-4.6,0.9),ledge(39.7,-5,-0.7,3.5)],
  cans:[...inWall(45.4,-5,-4.6,0.9),...bottles(52.1,-5,2.4,4),...heap(41.3,-5,2.5,3),...pair(46.7,-5,4.9,2),...bottles(52.3,-5,-5.2,2),...potted(36.6,0,0.4,2),...potted(39.7,-1.5,-0.7,2)],cork:[{o:[8,0,0],n:[0,1,0],u:[1,0,0],hr:2.6,hu:2.6},{o:[8,9,0],n:[0,-1,0],u:[1,0,0],hr:2.2,hu:2.6},{o:[12.6,6.4,0],n:[1,0,0],u:[0,1,0],hr:3.2,hu:2.4}],
  portals:[[0,0,0],[2,0,0]],loopView:{at:[10.6,4.8,0],from:[22,9.6,19]},nest:[46,-4.4,0],far:{at:[21,2,0],dist:50}},
 {id:'w4-s1',secret:true,name:'Potato slide',tip:'Secret level! The harvest is in. Send every potato down the mountain.',birds:8,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-8,14,-1,8,'roof2'],[14,ROOF,-8,19,1,8,'roof2'],[19,ROOF,-8,24,3,8,'roof2'],[24,ROOF,-8,25,7,8,'brick'],...wall(22.8,3,4.3,0.9),...wall(11.1,-1,0.3,2),ledge(17.2,1,-1,3.9),ledge(14.6,1,0.5,4.1)],
  cans:[...heap(12.4,-1,-4,4),...heap(12.4,-1,4,4),...heap(15.4,1,0,5),...heap(20,3,-4,3),...heap(20,3,4,3),...inWall(22.8,3,4.3,0.9),...bottles(21.3,3,-4.6,4),...heap(15.5,1,6.9,3),...inWall(11.1,-1,0.3,2),...potted(17.2,4.9,-1,2),...potted(14.6,5.1,0.5,2)],cork:[],nest:[21.6,3,0],far:{at:[12,1,0],dist:28}},
 {id:'w4-s2',secret:true,name:'Bridge party',tip:'Secret level! So many bridges. Bounce from one to the next.',birds:8,maxT:24,
  solids:[[-6,ROOF,-7,5,0,7,'roof'],[6,-4,-7,13,-3.6,7,'jelly'],[14.2,-3,-7,21,-2.6,7,'jelly'],[22.2,-4,-7,29,-3.6,7,'jelly'],[30,ROOF,-7,41,-4.4,7,'roof2'],[37,-4.4,-7,38.4,6,7,'hay'],...wall(30.8,-4.4,-3.3,0.9),ledge(31.9,-4.4,0.1,0.8)],
  cans:[...heap(18,-2.6,-4,3),...heap(18,-2.6,4,3),...pair(16.4,-2.6,1.5,2),...inWall(30.8,-4.4,-3.3,0.9),...bottles(30.7,-4.4,5.2,4),...heap(39.2,-4.4,5,3),...potted(31.9,-3.6,0.1,2)],cork:[],nest:[35,-4.4,0],far:{at:[17,0,0],dist:42}}
]};
if(typeof module!=='undefined')module.exports=world;else(root.WORLDS=root.WORLDS||[]).push(world);
})(this);
