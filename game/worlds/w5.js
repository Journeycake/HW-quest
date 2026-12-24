// World 5: the Great Wall of China around 1570, when hundreds of brick watchtowers were going up. The level format is explained in ../levels.js.
// 'jelly' is drawn here as a big signal drum, so birds bounce off it (see ../themes.js).
(function(root){
const ROOF=-14;
// a wall across the way (x0 to x1) with a window in it: z and y of the opening
const pane=(x0,x1,z0,z1,y0,y1,oz0,oz1,oy0,oy1,k)=>[[x0,y0,z0,x1,y1,oz0,k],[x0,y0,oz1,x1,y1,z1,k],[x0,y0,oz0,x1,oy0,oz1,k],[x0,oy1,oz0,x1,y1,oz1,k]];
const pile=(x,y,z,n)=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([x,y+r*.5,z+(i-(n-r-1)/2)*.52]);return o};
const ring=(x,y,z,r,n)=>Array.from({length:n},(_,i)=>[x,y+Math.sin(i*2*Math.PI/n)*r,z+Math.cos(i*2*Math.PI/n)*r]);
// things in the way: see `cans` in levels.js
const stack=(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y+i,z,'big']);
const pair=(x,y,z,n)=>[[x,y,z-.52,'big'],[x,y,z+.52,'big'],...(n>1?[[x,y+.95,z,'big']]:[])];
const row=(kind,gap)=>(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y,z+(i-(n-1)/2)*gap,kind]),bottles=row('bottle',.6),pies=row('pie',1.1),potted=row('pot',1);
const win=(x,y,z,w,h)=>[x,y,z,'pane',w,h];
// a piece of wall with a window in it, s above the ground, and what goes in it: the window, with pies cooling on the sill
const wall=(x,y,z,s)=>[[x-.55,y,z-1.8,x+.3,y+s,z+1.8,'brick'],[x-.1,y+s,z-1.8,x+.3,y+s+1.8,z-1.2,'brick'],[x-.1,y+s,z+1.2,x+.3,y+s+1.8,z+1.8,'brick'],[x-.1,y+s+1.8,z-1.8,x+.3,y+s+2.3,z+1.8,'brick']];
const inWall=(x,y,z,s)=>[win(x+.1,y+s,z),...pies(x-.32,y+s,z,2)];
const ledge=(x,y,z,h)=>[x-.4,y,z-1.1,x+.4,y+h,z+1.1,'brick']; // a low wall for pots to stand on
const world={id:5,name:'Great Wall',theme:'greatwall',levels:[
 {id:'w5-1',name:'Watchtower window',tip:'The nest is inside the watchtower. The window is the only way in.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[15,ROOF,-4,24,2,4,'roof2'],...pane(15,15.8,-4,4,2,8.6,-2.4,2.4,3.4,7.4,'brick'),[15.8,2,-4,24,8.6,-3.3,'brick'],[15.8,2,3.3,24,8.6,4,'brick'],[23.2,2,-3.3,24,8.6,3.3,'brick'],[15,8.6,-4,24,9.3,4,'brick'],[21.6,2,-3.3,23.2,6,3.3,'hay'],...wall(5.1,0,5.1,0.9),ledge(4.3,0,0.5,3.3),ledge(16.4,2,-0.8,1.2)],
  cans:[win(15.4,3.4,0,4.8,4),...inWall(5.1,0,5.1,0.9),...bottles(17.3,2,-2,4),...pile(20.9,2,2.5,3),...pair(16.7,2,1.5,2),...bottles(21.3,2,-1.6,2),...potted(4.3,3.3,0.5,2),...potted(16.4,3.2,-0.8,2)],cork:[],nest:[19.4,2,0],far:{at:[12,3,0],dist:28}},
 {id:'w5-2',name:'Drum roll',tip:'Come out of the wall, hit the big drum, and drop back to the nest.',birds:5,range:20,
  solids:[[-6,ROOF,-8,11,0,8,'roof'],[11,ROOF,-8,12,14,8,'brick'],[12,ROOF,-8,24,-4,8,'roof2'],[23,-4,-8,24,14,8,'jelly'],[12,1.8,-5,15.4,2.5,5,'beam'],...wall(13.3,-4,4.5,0.9),...wall(12.9,-4,-1.4,0.9),ledge(21.4,-4,0.3,3),ledge(5,0,1,2.2)],
  cans:[...stack(15.3,-4,-5.5,3),...pair(20.5,-4,-2,2),...inWall(13.3,-4,4.5,0.9),...bottles(20.2,-4,6.8,4),...pile(7.6,0,-1.3,3),...pair(14.6,-4,-1.4,2),...bottles(21.8,-4,2.9,2),...inWall(12.9,-4,-1.4,0.9),...potted(21.4,-1,0.3,2),...potted(5,2.2,1,2)],cork:[{o:[11,3.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.8},{o:[12,8.6,0],n:[1,0,0],u:[0,1,0],hr:6.6,hu:3.6}],
  portals:[[0,-1.8,.4],[1,2.6,-2.4]],nest:[18.4,-4,0],cuckoo:[18.4,-4,-5],opens:'w5-s1',far:{at:[13,3,0],dist:34}},
 {id:'w5-3',name:'The far tower',tip:'The next tower is a long way off. A deep fall gives your bird the speed.',birds:5,range:22,
  solids:[[-6,ROOF,-8,6.5,0,8,'roof'],[6.5,ROOF,-8,13,-7,8,'roof2'],[13,ROOF,-8,14,16,8,'brick'],[33,ROOF,-3.6,42,3,3.6,'roof2'],[41,3,-3.6,42,8,3.6,'brick'],[39.6,3,-3.2,41,7,3.2,'hay'],...wall(12,-7,6.2,0.9),ledge(5.8,0,-1,2.6),ledge(4.7,0,1.1,2.4)],
  cans:[...pile(34.6,3,0,3),...inWall(12,-7,6.2,0.9),...bottles(39.2,3,-2.7,4),...pile(34.6,3,2.6,3),...pair(39,3,2.6,2),...bottles(35,3,-2.5,2),...potted(5.8,2.6,-1,2),...potted(4.7,2.4,1.1,2)],cork:[{o:[9.8,-7,0],n:[0,1,0],u:[1,0,0],hr:3,hu:3},{o:[14,8.6,0],n:[1,0,0],u:[0,1,0],hr:4,hu:5}],
  portals:[[0,1.8,0],[1,2.4,-3]],nest:[37.4,3,0],far:{at:[18,2,0],dist:44}},
 {id:'w5-4',name:'Straight through',tip:'In one window and out the other. Fly fast and level.',birds:5,range:18.6,
  solids:[[-6,ROOF,-8,10,0,8,'roof'],[10,ROOF,-8,11,13,8,'brick'],[13.4,ROOF,-5,18.8,-2,5,'roof2'],...pane(13.4,14.2,-5,5,-2,9,-2.4,2.4,3.6,8.2,'brick'),...pane(18,18.8,-5,5,-2,9,-2.4,2.4,1.2,6.6,'brick'),[14.2,-2,-5,18,9,-4.3,'brick'],[14.2,-2,4.3,18,9,5,'brick'],[13.4,9,-5,18.8,9.7,5,'brick'],[22,ROOF,-6,35,-5,6,'roof2'],[30.4,-5,-4,31.8,2,4,'hay'],...wall(17.2,-2,1.9,0.9)],
  cans:[...stack(25.3,-5,-1.8,1),...inWall(17.2,-2,1.9,0.9),...bottles(25.2,-5,4.7,4),...pile(32.1,-5,-4.8,3),...pair(28.3,-5,-3.7,2),...bottles(29.3,-5,3.5,2),...potted(18.4,1.2,-1.2,2),...potted(13.8,3.6,1.3,2)],cork:[{o:[10,3.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.8},{o:[11,5.6,0],n:[1,0,0],u:[0,1,0],hr:4,hu:4.4},{o:[18.8,-.45,0],n:[1,0,0],u:[0,1,0],hr:4,hu:1.5}],
  portals:[[0,1.8,.4],[1,-2.4,-3]],nest:[27.6,-5,0],far:{at:[15,1,0],dist:36}},
 {id:'w5-5',name:'The signal run',tip:'Every tower passes the signal on. Keep looping until your bird is fast enough to thread them.',birds:5,range:17,
  solids:[[-6,ROOF,-7,14.5,0,7,'roof'],[4.6,10,-2.6,12.6,10.6,2.6,'beam'],[12,0,-4.8,12.6,14,4.8,'brick'],...pane(22,23,-4,4,ROOF,10,-2.4,2.4,3.6,8.4,'brick'),...pane(31,32,-4,4,ROOF,8,-2.4,2.4,.6,6,'brick'),[14.5,ROOF,-5.4,22,-7,5.4,'roof2'],[37,ROOF,-6,52,-4,6,'roof2'],[46,-4,-5,47.4,4,5,'hay'],...wall(48.9,-4,-0.8,0.9),ledge(4.4,0,0,2.1),ledge(40,-4,0.6,1.4)],
  cans:[win(22.5,3.6,0,4.8,4.8),...pair(38.9,-4,0.4,2),...inWall(48.9,-4,-0.8,0.9),...bottles(44.7,-4,4.5,4),...pile(21,-7,-4.5,3),...pair(18.8,-7,-0.6,2),...bottles(42.5,-4,-4.5,2),...potted(4.4,2.1,0,2),...potted(40,-2.6,0.6,2)],cork:[{o:[8,0,0],n:[0,1,0],u:[1,0,0],hr:2.6,hu:2.6},{o:[8,10,0],n:[0,-1,0],u:[1,0,0],hr:2.2,hu:2.6},{o:[12.6,6.9,0],n:[1,0,0],u:[0,1,0],hr:4.4,hu:2.6}],
  portals:[[0,0,0],[2,0,0]],loopView:{at:[10.6,5.2,0],from:[22,10,19]},nest:[44,-4,0],cuckoo:[19.6,-7,3.4],opens:'w5-s2',far:{at:[20,2,0],dist:46}},
 {id:'w5-s1',secret:true,name:'Lantern festival',tip:'Secret level! The lanterns are floating. Bump as many as you can.',birds:8,grav:7,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-9,32,-3,9,'roof2'],[22.2,-3,-1.8,25.8,-2.4,1.8,'crate'],[27,-3,-6,28.4,4,6,'hay'],...wall(25.3,-3,4.6,0.9),...wall(14,-3,0.7,1.4),ledge(5.4,0,-0.4,3.4),ledge(12.8,-3,0.9,1.5)],
  cans:[...ring(11,5,0,2.4,8),...ring(15,6,-3,1.8,7),...ring(15,6,3,1.8,7),...ring(20,4,0,2.6,9),...inWall(25.3,-3,4.6,0.9),...bottles(24,-3,-4.5,4),...pile(30.4,-3,-0.8,3),...inWall(14,-3,0.7,1.4),...potted(5.4,3.4,-0.4,2),...potted(12.8,-1.5,0.9,2)],cork:[],nest:[24,-2.4,0],far:{at:[13,2,0],dist:32}},
 {id:'w5-s2',secret:true,name:'Drum solo',tip:'Secret level! The whole floor is a drum. So are the walls.',birds:8,grav:5,maxT:26,
  solids:[[-6,ROOF,-7,5,0,7,'roof'],[7,-5,-7,34,-4,7,'jelly'],[34,-5,-7,35,10,7,'jelly'],[7,-4,-8,35,9,-7,'jelly'],[7,-4,7,35,9,8,'jelly'],[18.2,-4,-2.2,22.6,0,2.2,'brick'],...wall(25,-4,0.3,0.9),ledge(4.4,0,-0.5,3.2)],
  cans:[...pile(12,-4,-4,3),...pile(12,-4,4,3),...pile(28,-4,0,4),...inWall(25,-4,0.3,0.9),...bottles(19.7,-4,-5,4),...pile(19,-4,5.4,3),...potted(4.4,3.2,-0.5,2)],cork:[],nest:[20.4,0,0],far:{at:[16,0,0],dist:36}}
]};
if(typeof module!=='undefined')module.exports=world;else(root.WORLDS=root.WORLDS||[]).push(world);
})(this);
