// World 6: the Golden Gate Bridge in San Francisco while it is being built, about 1936. The level format is explained in ../levels.js.
// 'jelly' is drawn here as the safety net that hung under the bridge, so birds bounce off it (see ../themes.js).
(function(root){
const heap=(x,y,z,n)=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([x,y+r*.5,z+(i-(n-r-1)/2)*.52]);return o};
const ring=(x,y,z,r,n)=>Array.from({length:n},(_,i)=>[x,y+r*Math.sin(i*2*Math.PI/n),z+r*Math.cos(i*2*Math.PI/n)]);
// things in the way: see `cans` in levels.js
const stack=(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y+i,z,'big']);
const pair=(x,y,z,n)=>[[x,y,z-.52,'big'],[x,y,z+.52,'big'],...(n>1?[[x,y+.95,z,'big']]:[])];
const hang=(x,y,z)=>[x,y,z,'hang'];
const win=(x,y,z)=>[x,y,z,'pane'],swing=(x,y,z)=>[x,y,z,'pane',1];
const row=(kind,gap)=>(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y,z+(i-(n-1)/2)*gap,kind]),bottles=row('bottle',.6),pies=row('pie',1.1);
const sill=(x,y,z)=>[x-.55,y,z-1.3,x+.3,y+.9,z+1.3,'brick']; // the bit of wall under a window: pies cool on its front edge
const world={id:6,name:'Golden Gate',theme:'goldengate',levels:[
 {id:'w6-1',name:'Under the girder',tip:'A steel plate blocks the high road. Go under it and trust the safety net.',birds:5,
  solids:[[-6,-2,-7,6,0,7,'roof'],[13,.6,-7,13.8,16,7,'brick'],[7,-6.4,-7,25,-6,7,'jelly'],[25.6,-13,-7,40,-9,7,'roof2'],[34.6,-9,-6,36,0,6,'hay'],sill(33.4,-9,3.1)],
  cans:[swing(8.6,3.7,-0.5),hang(6.8,3.9,-0.3),...pair(4,0,0.2,2),...stack(19.4,-6,-1.1,1),win(33.52,-8.1,3.1),...pies(33.13,-8.1,3.1,2),...bottles(29.6,-9,-5.7,4),...heap(37.8,-9,-1.9,3),...pair(26.9,-9,2.6,2),...bottles(33.1,-9,-2.8,2)],cork:[],nest:[31.4,-9,0],far:{at:[16,-1,0],dist:40}},
 {id:'w6-2',name:'Crane drop',tip:'The crane holds a portal up high. Slide it until it hangs over the nest.',birds:5,range:31,
  solids:[[-6,-2,-8,10,0,8,'roof'],[10,-2,-8,11,13,8,'brick'],[13,9,-8,29,9.6,8,'beam'],[11,-7,-8,30,-4,8,'roof2'],[17.4,-4,-8,18,-2,8,'brick'],[24,-4,-8,24.6,-2,8,'brick'],[29.4,-4,-8,30,-1,8,'brick'],sill(21.3,-4,0.1)],
  cans:[swing(6.2,4.9,-0.8),hang(3.6,6.3,0.4),...pair(4.8,0,0.8,1),win(21.42,-3.1,0.1),...pies(21.03,-3.1,0.1,2),...bottles(16.6,-4,-6.9,4),...heap(28.4,-4,-6.2,3),...pair(13.6,-4,3.4,2),...bottles(28.6,-4,6.8,2)],cork:[{o:[10,3.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.8},{o:[23.2,9,0],n:[0,-1,0],u:[1,0,0],hr:6.2,hu:5.4}],
  portals:[[0,0,0],[1,0,-4]],nest:[21.3,-4,-3.5],cuckoo:[27.3,-4,4.5],opens:'w6-s1',far:{at:[15,1.5,0],dist:36,yaw:-.75,pitch:-.03}},
 {id:'w6-3',name:'Down, out and up',tip:'Drop into the deck, shoot out of the tower, and let the net throw you up.',birds:5,range:22,
  solids:[[-6,-2,-7,14,0,7,'roof'],[14,-9,-5,15,14,5,'brick'],[15,-7.4,-6,32,-7,6,'jelly'],[32.6,-14,-6,46,-10,6,'roof2'],[42,-10,-5,43.4,0,5,'hay'],sill(44.7,-10,4.3)],
  cans:[win(36.4,-10,-1.8),hang(7.6,2,-0.5),hang(26.6,0,-1.1),...pair(29.4,-7,2.2,2),win(44.82,-9.1,4.3),...pies(44.43,-9.1,4.3,2),...bottles(44.8,-10,-3.8,4),...heap(38,-10,4.7,3),...pair(40.5,-10,-4.1,2),...bottles(34.9,-10,2.2,2)],cork:[{o:[9,0,0],n:[0,1,0],u:[1,0,0],hr:3,hu:3.4},{o:[15,1,0],n:[1,0,0],u:[0,1,0],hr:3.6,hu:6}],
  portals:[[0,0,0],[1,0,-4]],nest:[38.6,-10,0],far:{at:[20,0,0],dist:46}},
 {id:'w6-4',name:'Two nets',tip:'One net is not enough. Bounce, bounce, nest.',birds:5,maxT:24,
  solids:[[-6,-2,-7,6,0,7,'roof'],[7,-6.4,-7,18,-6,7,'jelly'],[19,-7,-7,20,-3,7,'brick'],[21,-8.4,-7,34,-8,7,'jelly'],[35,-12,-7,48,-8,7,'roof2'],[43.6,-8,-6,45,1,6,'hay'],[20,-6,-14,30,-3,-7.4,'roof2'],[20,-3,-14,20.6,.3,-7.4,'brick'],[28.6,-3,-14,30,5,-7.4,'hay'],sill(22.2,-3,-10.4)],
  cans:[swing(11.6,3.2,-0.5),hang(4.5,6.2,-2.4),hang(23.4,-1.2,3.4),...stack(23.8,-8,4.6,3),win(22.32,-2.1,-10.4),...pies(21.93,-2.1,-10.4,2),...bottles(43.2,-8,-2.8,4),...heap(39,-8,5.3,3),...pair(47.2,-8,6,2),...bottles(28.3,-3,-12.6,2)],cork:[],nest:[40.6,-8,0],cuckoo:[26,-3,-9.8],opens:'w6-s2',far:{at:[20,-2,0],dist:50}},
 {id:'w6-5',name:'The last gap',tip:'The two halves are not joined yet. Get up to speed, then cross in one go.',birds:5,range:17,
  solids:[[-6,-2,-7,14.5,0,7,'roof'],[4.6,10,-2.6,12.6,10.6,2.6,'beam'],[12,0,-3.6,12.6,14,3.6,'brick'],[24,-1,-6,24.8,3.6,6,'brick'],[24,9.4,-6,24.8,14,6,'brick'],[16,-9.4,-6,36,-9,6,'jelly'],[37,-8,-7,56,-5,7,'roof2'],[48,-5,-6,49.4,4,6,'hay'],sill(45.7,-5,-4.7)],
  cans:[swing(11.5,5.5,0.4),hang(4.8,1.8,0.4),...stack(39.2,-5,0.7,1),win(45.82,-4.1,-4.7),...pies(45.43,-4.1,-4.7,2),...bottles(46.9,-5,5.8,4),...heap(54.6,-5,0.6,3),...pair(50.2,-5,-2.2,2),...bottles(41.8,-5,4.6,2)],cork:[{o:[8,0,0],n:[0,1,0],u:[1,0,0],hr:2.6,hu:2.6},{o:[8,10,0],n:[0,-1,0],u:[1,0,0],hr:2.2,hu:2.6},{o:[12.6,6.9,0],n:[1,0,0],u:[0,1,0],hr:3.2,hu:2.6}],
  portals:[[0,0,0],[2,0,0]],loopView:{at:[10.6,5.2,0],from:[22,10,19]},nest:[46,-5,0],far:{at:[21,1,0],dist:50}},
 {id:'w6-s1',secret:true,name:'Hard hat rain',tip:'Secret level! Hard hats everywhere. Knock down as many as you can.',birds:8,grav:7,
  solids:[[-6,-2,-7,6,0,7,'roof'],[8,-6.4,-9,30,-6,9,'jelly'],[31,-8,-8,42,-5,8,'roof2'],[37.6,-5,-6,39,4,6,'hay'],sill(40.1,-5,3.2)],
  cans:[...ring(11,4,0,2.2,8),...ring(16,3,-3.4,1.8,7),...ring(16,3,3.4,1.8,7),...ring(22,1,0,2.8,10),swing(13.7,7.8,-0.8),hang(30.1,-3.2,-0.6),hang(17.5,11.8,0.2),win(40.22,-4.1,3.2),...pies(39.83,-4.1,3.2,2),...bottles(36.5,-5,-5,4),...heap(32.3,-5,6.5,3)],cork:[],nest:[34.6,-5,0],far:{at:[17,1,0],dist:40}},
 {id:'w6-s2',secret:true,name:'Halfway home',tip:'Secret level! It is nets all the way down.',birds:8,grav:5,maxT:28,
  solids:[[-6,-2,-7,5,0,7,'roof'],[6,-3.4,-7,13,-3,7,'jelly'],[14,-5.4,-7,21,-5,7,'jelly'],[22,-7.4,-7,29,-7,7,'jelly'],[30,-11,-7,42,-8,7,'roof2'],[37.6,-8,-7,39,3,7,'hay'],sill(34.5,-8,-4.1)],
  cans:[...heap(17.5,-5,-4,3),...heap(17.5,-5,4,3),swing(17.2,4.9,0.3),hang(23,-4.5,0.6),hang(20.4,-1.6,-0.1),...pair(12.2,-3,1,1),win(34.62,-7.1,-4.1),...pies(34.23,-7.1,-4.1,2),...bottles(36.7,-8,4.4,4),...heap(30.8,-8,2,3)],cork:[],nest:[34.4,-8,0],far:{at:[18,-2,0],dist:44}}
]};
world.levels.forEach(l=>l.floor=-32); // open water a long way down
if(typeof module!=='undefined')module.exports=world;else(root.WORLDS=root.WORLDS||[]).push(world);
})(this);
