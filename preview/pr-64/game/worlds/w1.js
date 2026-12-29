// World 1: the rooftops. The format is described in ../levels.js.
(function(root){
const ROOF=-14; // buildings run down to the street
const chimney=(x,z,h,k)=>{const a=1.72,b=2.02;return [[x-b,0,z-b,x-a,h,z+b,k],[x+a,0,z-b,x+b,h,z+b,k],[x-a,0,z-b,x+a,h,z-a,k],[x-a,0,z+a,x+a,h,z+b,k]]};
// things in the way: see `cans` in levels.js
const stack=(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y+i,z,'big']);
const pair=(x,y,z,n)=>[[x,y,z-.52,'big'],[x,y,z+.52,'big'],...(n>1?[[x,y+.95,z,'big']]:[])];
const row=(kind,gap)=>(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y,z+(i-(n-1)/2)*gap,kind]),bottles=row('bottle',.6),pies=row('pie',1.1),potted=row('pot',1);
const win=(x,y,z,w,h)=>[x,y,z,'pane',w,h];
// a piece of wall with a window in it, s above the ground, and what goes in it: the window, with pies cooling on the sill
const wall=(x,y,z,s)=>[[x-.55,y,z-1.8,x+.3,y+s,z+1.8,'brick'],[x-.1,y+s,z-1.8,x+.3,y+s+1.8,z-1.2,'brick'],[x-.1,y+s,z+1.2,x+.3,y+s+1.8,z+1.8,'brick'],[x-.1,y+s+1.8,z-1.8,x+.3,y+s+2.3,z+1.8,'brick']];
const inWall=(x,y,z,s)=>[win(x+.1,y+s,z),...pies(x-.32,y+s,z,2)];
const ledge=(x,y,z,h)=>[x-.4,y,z-1.1,x+.4,y+h,z+1.1,'brick']; // a low wall for pots to stand on
const pile=(x,y,z,n)=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([x,y+r*.5,z+(i-(n-r-1)/2)*.52]);return o};
const world={id:1,name:'Rooftops',theme:'rooftops',levels:[
 {id:'w1-1',name:'Rooftop hop',tip:'Pull back and let go to launch. Slide a finger sideways to turn.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-8,23,-1,10,'roof2'],[10,-1,.4,11.8,1.5,2.4,'brick'],[13.2,-1,1.2,16.8,-.4,4.8,'crate'],[16.7,-1,.4,18,2.6,5.6,'hay'],[19,-1,-1,23,4,8,'brick'],...wall(21.1,-1,-4,0.9),ledge(9.6,-1,1.4,2.9)],
  cans:[[10.4,1.5,.9],[10.9,1.5,1.5],[11.4,1.5,2],...inWall(21.1,-1,-4,0.9),...bottles(18.7,-1,7.3,4),...pile(11.6,-1,-5.6,3),...pair(18.5,-1,1.1,2),...bottles(13.7,-1,7.8,2),...potted(9.6,1.9,1.4,2),...potted(22,4,1,2)],
  cork:[],nest:[15,-.4,3]},
 {id:'w1-2',name:'Through the glass',tip:'Pick the sun or moon portal, then tap or drag on cork. In one, straight out the other.',birds:5,range:17.8,
  solids:[[-6,ROOF,-10,23,0,10,'roof'],[9,0,-10,9.3,18,10,'glass'],[11.5,9,-6,19,9.6,6,'beam'],[18.4,0,5.4,19,9,6,'beam'],[18.4,0,-6,19,9,-5.4,'beam'],[21.5,0,-10,23,7,10,'brick'],[13.2,0,1.2,16.8,.6,4.8,'crate'],...chimney(15.2,-3.3,3,'brick'),...wall(14.7,0,7.1,0.9),ledge(4.7,0,0,2.5),ledge(6.2,0,0.3,1.4)],
  cans:[...inWall(14.7,0,7.1,0.9),...bottles(19.1,0,-0.8,4),...pile(13.7,0,-7.9,3),...pair(12.2,0,-1.1,2),...bottles(21.2,0,5.3,2),...potted(4.7,2.5,0,2),...potted(6.2,1.4,0.3,2)],
  cork:[{o:[9,3.4,-2],n:[-1,0,0],u:[0,1,0],hr:3.4,hu:2.2},{o:[15.2,9,0],n:[0,-1,0],u:[1,0,0],hr:4.6,hu:2.6},{o:[21.5,3.6,-4],n:[-1,0,0],u:[0,1,0],hr:3,hu:2}],
  portals:[[0,2,-.6],[1,0,0]],nest:[15,.6,3],cuckoo:[15.2,0,-3.3],opens:'w1-s1'},
 {id:'w1-3',name:'Around the corner',tip:'The nest is too far round to aim at. Come out of the side wall instead.',birds:5,range:17,
  solids:[[-6,ROOF,-7,15,0,5,'roof'],[11,0,-4.4,12.4,7.4,4.4,'brick'],[3.6,0,-6.3,10.4,7.2,-5.5,'brick'],[1,ROOF,7.5,14,-3,18,'roof2'],[5.2,-3,8.7,8.8,-2.4,12.3,'crate'],[4.6,-3,12.4,9.4,1.2,13.8,'hay'],...wall(13.9,0,-3.7,0.9),ledge(8.4,0,-0.6,1.4)],
  cans:[[2.4,-3,9],[2.9,-3,9.5],[2.4,-2.5,9],...inWall(13.9,0,-3.7,0.9),...bottles(3.8,-3,8.5,4),...pile(5.8,-3,17,3),...pair(10.9,-3,16.6,2),...bottles(12.9,-3,8.5,2),...potted(8.4,1.4,-0.6,2)],
  cork:[{o:[11,3.6,0],n:[-1,0,0],u:[0,1,0],hr:3.6,hu:2.4},{o:[7,3.6,-5.5],n:[0,0,1],u:[0,1,0],hr:3,hu:2.6}],
  portals:[[0,-1.6,.4],[1,-1.6,-1]],nest:[7,-2.4,10.5],far:{at:[6,1.5,3],dist:27,yaw:2.45,pitch:.4}},
 {id:'w1-4',name:'The long drop',tip:'The faster he falls in, the faster he flies out. Look around: there is cork behind the wall.',birds:5,range:18,
  solids:[[-6,ROOF,-8,21,0,8,'roof'],[13,0,-8,13.6,14,8,'board'],[24.5,ROOF,-6,37,3,6,'roof2'],[26.2,3,-1.8,29.8,3.6,1.8,'crate'],[29.9,3,-2.6,31.2,7,2.6,'hay'],...wall(34,3,-0.4,0.9),ledge(25,3,0.1,2)],
  cans:[...inWall(34,3,-0.4,0.9),...bottles(20,0,6.6,4),...pile(30.3,3,4.2,3),...pair(18.7,0,-6,2),...bottles(14.4,0,5.5,2),...potted(25,5,0.1,2)],
  cork:[{o:[8.6,0,0],n:[0,1,0],u:[1,0,0],hr:3.4,hu:3},{o:[13.6,6,0],n:[1,0,0],u:[0,1,0],hr:3,hu:4.6}],
  portals:[[0,0,0],[1,0,-1]],nest:[28,3.6,0],cuckoo:[18.4,0,2.6],opens:'w1-s2',far:{at:[14,4.5,0],dist:34,yaw:-1.2,pitch:.24}},
 {id:'w1-5',name:'Round and round',tip:'New trick: portals can move while your bird is flying. Pick one, then tap some cork mid-flight.',birds:5,range:17,mid:true,
  solids:[[-6,ROOF,-7,14.5,0,7,'roof'],[4.6,10,-2.6,12.6,10.6,2.6,'beam'],[12,0,-3.6,12.6,10.6,3.6,'board'],[31.1,ROOF,-7,42,0,7,'roof2'],[31.6,0,-1.9,35.2,1,1.9,'crate'],[35.25,0,-3,36.6,6,3,'hay'],[36.6,0,-4,42,8,4,'brick'],...wall(34.2,0,4.8,0.9),ledge(11.5,0,-1.1,1.3),ledge(5,0,-1.2,1.9)],
  cans:[...inWall(34.2,0,4.8,0.9),...bottles(34.3,0,-5.8,4),...pile(41.3,0,-5.8,3),...pair(41,0,6.1,2),...bottles(32.1,0,-3.6,2),...potted(11.5,1.3,-1.1,2),...potted(5,1.9,-1.2,2)],
  cork:[{o:[8,0,0],n:[0,1,0],u:[1,0,0],hr:2.6,hu:2.6},{o:[8,10,0],n:[0,-1,0],u:[1,0,0],hr:2.2,hu:2.6},{o:[12.6,6.7,0],n:[1,0,0],u:[0,1,0],hr:3.2,hu:2.4}],
  portals:[[0,0,0],[2,0,0]],loopView:{at:[10.6,5.2,0],from:[22,10,19]},nest:[33.65,1,0]},
 {id:'w1-s1',secret:true,name:'Jelly roof',tip:'Secret level! This whole roof is jelly. Good luck stopping.',birds:8,maxT:24,
  solids:[[-6,ROOF,-7,4,0,7,'roof'],[4,ROOF,-11,30,-.6,11,'roof2'],[5,-.6,-10,12.5,.4,10,'jelly'],[13.5,-.6,-10,19,1.4,-1,'jelly'],[13.5,-.6,1,19,1.4,10,'jelly'],[20,-.6,-10,28,2.4,-2.1,'jelly'],[20,-.6,2.1,28,2.4,10,'jelly'],[25.2,-.6,-2.1,28,6,2.1,'hay'],[21,-.6,-1.9,24.9,0,1.9,'crate'],...wall(29.4,-0.6,5.2,0.9),...wall(13.2,-0.6,-0.3,1.4),ledge(20,-0.6,-0.1,1.5)],
  cans:[[14.2,-.6,-.5],[14.2,-.6,0],[14.2,-.6,.5],[14.2,-.1,-.25],[14.2,-.1,.25],[14.2,.4,0],[17,1.4,4],[17,1.4,4.5],[17,1.9,4.25],[17,1.4,-4],[17,1.4,-4.5],[17,1.9,-4.25],...stack(6.9,0.4,0.2,3),...inWall(29.4,-0.6,5.2,0.9),...bottles(29.1,-0.6,-5.8,4),...pile(21.5,2.4,-7.4,3),...inWall(13.2,-0.6,-0.3,1.4),...potted(20,0.9,-0.1,2)],
  cork:[],nest:[23,0,0],far:{at:[14,1,0],dist:30}},
 {id:'w1-s2',secret:true,name:'Featherweight',tip:'Secret level! Your bird weighs almost nothing up here. Go gently.',birds:8,grav:2.4,maxT:50,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[14,ROOF,-6,18,4,-3,'brick'],[20,ROOF,3,24,6,6,'brick'],[28,ROOF,-7,42,0,7,'roof2'],[32.2,0,-1.8,35.8,.6,1.8,'crate'],[36,0,-3.4,38,9,3.4,'hay'],[31,0,-3.4,36,1.6,-2.2,'hay'],[31,0,2.2,36,1.6,3.4,'hay'],...wall(32.6,0,5.5,0.9),...wall(29,0,0.1,2.6),ledge(5.3,0,0.5,3.3)],
  cans:[[15.5,4,-4.5],[16,4,-4.5],[15.75,4.5,-4.5],[21.5,6,4.5],[22,6,4.5],[21.75,6.5,4.5],...inWall(32.6,0,5.5,0.9),...bottles(34,0,-5.2,4),...pile(41.1,0,1.7,3),...pair(30.8,0,-0.4,2),...bottles(41.3,0,-4.9,2),...inWall(29,0,0.1,2.6),...potted(5.3,3.3,0.5,2)],
  cork:[],nest:[34,.6,0],far:{at:[17,4,0],dist:38}}
]};
if(typeof module!=='undefined')module.exports=world;else(root.WORLDS=root.WORLDS||[]).push(world);
})(this);
