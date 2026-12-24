// World 3: the Colosseum in Rome in AD 80, the year it opened. The level format is explained in ../levels.js.
// 'jelly' is drawn here as the canvas awning that shaded the crowd, so birds bounce off it (see ../themes.js).
(function(root){
const ROOF=-14;
const loaves=(x,y,z,n)=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([x,y+r*.5,z+(i-(n-r-1)/2)*.52]);return o};
// things in the way: see `cans` in levels.js
const stack=(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y+i,z,'big']);
const pair=(x,y,z,n)=>[[x,y,z-.52,'big'],[x,y,z+.52,'big'],...(n>1?[[x,y+.95,z,'big']]:[])];
const hang=(x,y,z)=>[x,y,z,'hang'];
const win=(x,y,z)=>[x,y,z,'pane'],swing=(x,y,z)=>[x,y,z,'pane',1];
const row=(kind,gap)=>(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y,z+(i-(n-1)/2)*gap,kind]),bottles=row('bottle',.6),pies=row('pie',1.1);
const sill=(x,y,z)=>[x-.55,y,z-1.3,x+.3,y+.9,z+1.3,'brick']; // the bit of wall under a window: pies cool on its front edge
const world={id:3,name:'Colosseum',theme:'colosseum',levels:[
 {id:'w3-1',name:'The tall column',tip:'Drop your bird onto the column. Portals send birds straight out, so line it up.',birds:5,range:26,
  solids:[[-6,ROOF,-8,27,0,8,'roof'],[17.8,0,-2.2,22.2,8,2.2,'brick'],[16,17,-6.2,24,17.6,6.2,'beam'],[10.6,0,-6,11.4,11,6,'brick'],sill(23.7,0,4.8)],
  cans:[swing(5.2,6,0.6),hang(7.4,5.3,-0.7),hang(13.5,11.8,0),win(23.82,0.9,4.8),...pies(23.43,0.9,4.8,2),...bottles(22.7,0,-3.7,4),...loaves(16.9,0,6.1,3),...pair(26.1,0,0.3,2),...bottles(16.2,0,-6.3,2)],cork:[{o:[10.6,4.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:3.6},{o:[20,17,0],n:[0,-1,0],u:[1,0,0],hr:5.8,hu:3.6}],
  portals:[[0,-2.6,-2],[1,2.4,-2.4]],nest:[20,8,0],cuckoo:[20,0,4.6],opens:'w3-s1',far:{at:[12,6,0],dist:38}},
 {id:'w3-2',name:'Side entrance',tip:'Fly through the arch on the right. Turning alone won\'t do it.',birds:5,range:18,
  solids:[[-6,ROOF,-9,16,0,5,'roof'],[11.6,0,-5,12.8,7.6,5,'brick'],[2,0,-6,11.6,8,-5,'brick'],...[[2.4,0,2.6,4.8,8,3.4],[9.2,0,2.6,11.6,8,3.4],[4.8,0,2.6,9.2,1,3.4],[4.8,6,2.6,9.2,8,3.4]].map(s=>[...s,'brick']),[1,ROOF,6,14,-3,20,'roof2'],[5.2,-3,8.2,8.8,-2.4,11.8,'crate'],[4.6,-3,12,9.4,1.4,13.3,'hay'],sill(6.2,-3,15.3)],
  cans:[swing(6.7,5.6,0.7),hang(5.7,2.6,-0.7),hang(7.9,-1,6.7),win(6.32,-2.1,15.3),...pies(5.93,-2.1,15.3,2),...bottles(13.1,-3,11.9,4),...loaves(15.3,0,2.7,3),...pair(12.3,-3,18.9,2),...bottles(10.8,-3,8.9,2)],cork:[{o:[11.6,3.6,0],n:[-1,0,0],u:[0,1,0],hr:2.4,hu:2.6},{o:[6.6,4,-5],n:[0,0,1],u:[0,1,0],hr:3.8,hu:3}],
  portals:[[0,-1.2,.4],[1,-2.4,1.6]],nest:[7,-2.4,10],far:{at:[7,2,4],dist:32,yaw:-2.5,pitch:.35}},
 {id:'w3-3',name:'Bounce off the awning',tip:'That striped cloth is springy. Bounce off it to reach the nest behind the wall.',birds:5,
  solids:[[-6,ROOF,-8,20.5,0,8,'roof'],[11,0,-4.4,11.8,4.6,4.4,'brick'],[11.8,3.8,-4.4,15,4.6,4.4,'brick'],[11.8,0,-4.4,15,3.8,-3.7,'brick'],[11.8,0,3.7,15,3.8,4.4,'brick'],[11.8,0,-3,12.6,3,3,'hay'],[19.5,0,-8,20.5,13,8,'jelly'],sill(18,0,-6.4)],
  cans:[swing(16,9.9,0.3),hang(5.7,7.6,0.3),hang(6.7,9.4,-0.5),win(18.12,0.9,-6.4),...pies(17.73,0.9,-6.4,2),...bottles(12.3,0,6.8,4),...loaves(10.3,0,-5.3,3),...pair(17.7,0,5.6,2),...bottles(19.2,0,2.1,2)],cork:[],nest:[15.2,0,0],far:{at:[12,3,0],dist:30}},
 {id:'w3-4',name:'Portal, bounce, nest',tip:'Come out high above the awning and let it throw you over the wall.',birds:5,range:19,
  solids:[[-6,ROOF,-8,10,0,8,'roof'],[10,ROOF,-8,11,13,8,'brick'],[11,ROOF,-8,21,-4,8,'roof2'],[11,-4,-8,21,-3.4,8,'jelly'],[21,ROOF,-8,22,3,8,'brick'],[22,ROOF,-8,38,-2,8,'roof2'],[26.2,-2,-1.8,29.8,-1.4,1.8,'crate'],[30.4,-2,-7.4,31.8,3,4,'hay'],sill(33.2,-2,-2.3)],
  cans:[swing(7.7,5.4,0.1),hang(23.1,5.8,0.3),hang(21.3,7.4,-5),...stack(24.9,-2,-5.7,3),win(33.32,-1.1,-2.3),...pies(32.93,-1.1,-2.3,2),...bottles(32.7,-2,7,4),...loaves(27.9,-2,3.6,3),...pair(16.3,-3.4,6.3,2),...bottles(32.6,-2,2.3,2)],cork:[{o:[10,3.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.8},{o:[11,8.6,0],n:[1,0,0],u:[0,1,0],hr:6.4,hu:3.8}],
  portals:[[0,-2,-.6],[1,2.6,-2.4]],nest:[28,-1.4,0],cuckoo:[28,-2,-5.2],opens:'w3-s2',far:{at:[14,3,0],dist:38}},
 {id:'w3-5',name:'Encore',tip:'Once is not enough. Catch your bird at the bottom and send it out again, faster.',birds:5,range:18,
  solids:[[-6,ROOF,-8,8,0,8,'roof'],[8,ROOF,-8,9,14,8,'brick'],[9,ROOF,-2,13.6,-6,2,'roof2'],[9,ROOF,-2.8,13.6,9.3,-2,'brick'],[9,ROOF,2,13.6,9.3,2.8,'brick'],[13.6,ROOF,-2.8,14.4,9.3,2.8,'brick'],[28,ROOF,-6,44,-3,6,'roof2'],[34.2,-3,-1.8,37.8,-2.4,1.8,'crate'],[38,-3,-4,39.4,3,4,'hay'],sill(41.6,-3,-2.5)],
  cans:[swing(10.5,-0.5,0.2),hang(12.6,8.5,-1.2),...pair(33.3,-3,0,1),win(41.72,-2.1,-2.5),...pies(41.33,-2.1,-2.5,2),...bottles(41.2,-3,5,4),...loaves(37.4,-3,-4.9,3),...pair(30.8,-3,4.8,2),...bottles(36.3,-3,3.7,2)],cork:[{o:[8,8.2,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.6},{o:[9,10.7,0],n:[1,0,0],u:[0,1,0],hr:1.9,hu:1.5},{o:[11.3,-6,0],n:[0,1,0],u:[1,0,0],hr:2,hu:2.3}],
  portals:[[0,0,0],[1,0,0]],catchView:{cork:2,at:[11.3,0,0],from:[12.6,23,0]},nest:[36,-2.4,0],far:{at:[16,2,0],dist:42}},
 {id:'w3-s1',secret:true,name:'All awning',tip:'Secret level! Awnings everywhere. Hold on to your beak.',birds:8,maxT:24,
  solids:[[-6,ROOF,-7,5,0,7,'roof'],[7,ROOF,-9,30,-3,9,'roof2'],[7,-3,-9,30,-2.4,9,'jelly'],[30,-3,-9,30.6,9,9,'jelly'],[7,-2.4,-9.6,30.6,7,-9,'jelly'],[7,-2.4,9,30.6,7,9.6,'jelly'],[17.4,-2.4,-2.2,21.8,2,2.2,'brick'],sill(21.5,-2.4,-4.4)],
  cans:[...loaves(12,-2.4,-5,3),...loaves(12,-2.4,5,3),...loaves(25,-2.4,0,3),swing(10.1,7.5,-0.4),hang(14.7,2.2,-0.7),hang(13.8,3.2,-0.7),...pair(27.1,-2.4,1.1,2),win(21.62,-1.5,-4.4),...pies(21.23,-1.5,-4.4,2),...bottles(19.3,-2.4,7,4),...loaves(11.5,-2.4,7.5,3)],cork:[],nest:[19.6,2,0],far:{at:[15,1,0],dist:32}},
 {id:'w3-s2',secret:true,name:'Bread and games',tip:'Secret level! Free bread for everyone. Knock down as many loaves as you like.',birds:8,grav:6,maxT:30,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-9,34,-2,9,'roof2'],[13,-2,-4,14.6,2,-1,'brick'],[18,-2,1,19.6,4,4,'brick'],[23,-2,-4,24.6,6,-1,'brick'],[28.2,-2,-1.8,31.8,-1.4,1.8,'crate'],[32,-2,-5,33.6,4,5,'hay'],sill(29.7,-2,6.5)],
  cans:[...loaves(13.8,2,-2.5,4),...loaves(18.8,4,2.5,4),...loaves(23.8,6,-2.5,4),swing(22,7.2,-0.1),hang(21.4,2.3,-0.3),hang(13.1,7.6,-0.6),win(29.82,-1.1,6.5),...pies(29.43,-1.1,6.5,2),...bottles(31.5,-2,-5.7,4),...loaves(27.4,-2,1.2,3)],cork:[],nest:[30,-1.4,0],far:{at:[15,2,0],dist:36}}
]};
if(typeof module!=='undefined')module.exports=world;else(root.WORLDS=root.WORLDS||[]).push(world);
})(this);
