// World 2: the Great Pyramid of Giza while it is being built, about 2560 BC. The level format is explained in levels.js.
// The looks keep their usual names so the physics stays the same; themes.js draws them for this place: 'brick' and the roofs as limestone, 'board' as mud brick, 'beam' as logs, cans as clay pots.
(function(root){
const ROOF=-14;
// four walls around a square hole: x and z of the middle, half the inside width, wall thickness, bottom, top
const shaft=(x,z,a,t,y0,y1,k)=>[[x-a-t,y0,z-a-t,x-a,y1,z+a+t,k],[x+a,y0,z-a-t,x+a+t,y1,z+a+t,k],[x-a,y0,z-a-t,x+a,y1,z-a,k],[x-a,y0,z+a,x+a,y1,z+a+t,k]];
// a triangle of pots standing across the way
const pots=(x,y,z,n)=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([x,y+r*.5,z+(i-(n-r-1)/2)*.52]);return o};
// things in the way: see `cans` in levels.js
const stack=(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y+i,z,'big']);
const pair=(x,y,z,n)=>[[x,y,z-.52,'big'],[x,y,z+.52,'big'],...(n>1?[[x,y+.95,z,'big']]:[])];
const hang=(x,y,z)=>[x,y,z,'hang'];
const win=(x,y,z)=>[x,y,z,'pane'],swing=(x,y,z)=>[x,y,z,'pane',1];
const row=(kind,gap)=>(x,y,z,n)=>Array.from({length:n},(_,i)=>[x,y,z+(i-(n-1)/2)*gap,kind]),bottles=row('bottle',.6),pies=row('pie',1.1);
const sill=(x,y,z)=>[x-.55,y,z-1.3,x+.3,y+.9,z+1.3,'brick']; // the bit of wall under a window: pies cool on its front edge
const world={id:2,name:'The Great Pyramid',theme:'pyramid',levels:[
 {id:'w2-1',name:'Up the ramp',tip:'The nest is up high this time. Send your bird over the log.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[12.5,ROOF,-7,22,4.6,3,'roof2'],[9,6.4,-8,9.6,7,8,'beam'],[9,ROOF,-8,9.6,6.4,-7.4,'beam'],[9,ROOF,7.4,9.6,6.4,8,'beam'],[15.2,4.6,-4.3,18.8,5.2,-.7,'crate'],[18.9,4.6,-5,20.2,8,0,'hay'],sill(15.9,4.6,1.5)],
  cans:[[9.3,7,-3],[9.3,7,-2.4],[9.3,7,-1.8],[9.3,7.5,-2.7],[9.3,7.5,-2.1],swing(7.5,13.1,-1.5),hang(7.1,10.3,-1.3),hang(5.9,11.7,-1.1),win(16.02,5.5,1.5),...pies(15.63,5.5,1.5,2),...bottles(21.2,4.6,-4.6,4),...pots(13.2,4.6,-5.8,3),...pair(20.3,4.6,1.4,2),...bottles(13.2,4.6,-1.1,2)],
  cork:[],nest:[17,5.2,-2.5],far:{at:[11,4,0],dist:28}},
 {id:'w2-2',name:'Special delivery',tip:'The only way in is from the top. Look for cork up there.',birds:5,range:24,
  solids:[[-6,ROOF,-8,24,0,8,'roof'],...shaft(18,2,2.2,.5,0,12,'brick'),[13.6,15,-3,22.4,15.6,6,'beam'],[7,0,-7,7.6,5,7,'board'],sill(22.4,0,0.1)],
  cans:[swing(11.8,9.6,0.6),hang(10.6,7.8,0.7),hang(12.5,7,-0.7),win(22.52,0.9,0.1),...pies(22.13,0.9,0.1,2),...bottles(18.8,0,6.1,4),...pots(18,0,-6.1,3),...pair(13.9,0,5.5,2),...bottles(5.2,0,-6,2)],
  cork:[{o:[11.6,0,-1],n:[0,1,0],u:[1,0,0],hr:3,hu:2.4},{o:[18,15,1.5],n:[0,-1,0],u:[1,0,0],hr:4,hu:4}],
  portals:[[0,1.2,0],[1,2.8,-2.85]],nest:[18,0,2],far:{at:[11,6,0],dist:36}},
 {id:'w2-3',name:'Back door',tip:'The builders\' hut only opens at the back. Find a way to fly in from behind.',birds:5,range:32,
  solids:[[-6,ROOF,-8,30,0,8,'roof'],[14,0,-4,14.6,7.2,4,'board'],[14.6,5,-4,23,5.6,4,'board'],[14.6,0,-4,23,5,-3.4,'board'],[14.6,0,3.4,23,5,4,'board'],[14.7,0,-2.4,16.1,2.4,2.4,'hay'],[30,ROOF,-8,31,11,8,'brick'],sill(17.7,0,6)],
  cans:[swing(5.4,5,0.5),hang(11.3,3.8,-0.3),...pair(5.9,0,1.1,1),win(17.82,0.9,6),...pies(17.43,0.9,6,2),...bottles(19.8,0,-5.6,4),...pots(27.3,0,4,3),...pair(24.2,0,-1.4,2),...bottles(17.2,0,-2.3,2)],
  cork:[{o:[14,2.8,0],n:[-1,0,0],u:[0,1,0],hr:3.6,hu:2.6},{o:[30,4.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:3.8}],
  portals:[[0,-1.6,-.4],[1,-2.4,2]],nest:[18.6,0,0],cuckoo:[18.6,5.6,0],opens:'w2-s1',far:{at:[14,3,0],dist:32}},
 {id:'w2-4',name:'The deep shaft',tip:'Look around first. A long fall makes a fast bird, so aim for the window.',birds:5,range:22,
  solids:[[-6,ROOF,-8,6.5,0,8,'roof'],[6.5,ROOF,-8,14,-8,8,'roof2'],[14,ROOF,-8,15,15,8,'brick'],[27,ROOF,-7,27.6,3.6,7,'board'],[27,8,-7,27.6,12,7,'board'],[27,3.6,-7,27.6,8,-2.6,'board'],[27,3.6,2.6,27.6,8,7,'board'],[33,ROOF,-7,46,-3,7,'roof2'],[36.2,-3,-1.8,39.8,-2.4,1.8,'crate'],[39.9,-3,-2.6,41.2,1.4,2.6,'hay'],sill(37.8,-3,-3.9)],
  cans:[swing(13.2,6.5,-0.7),hang(3.5,4.8,-2.3),...stack(5.7,0,0,1),...stack(4.5,0,-0.2,1),win(37.92,-2.1,-3.9),...pies(37.53,-2.1,-3.9,2),...bottles(36.1,-3,5,4),...pots(44.6,-3,1.4,3),...pair(13,-8,-6,2),...bottles(7.6,-8,-6.4,2)],
  cork:[{o:[10.2,-8,0],n:[0,1,0],u:[1,0,0],hr:3,hu:3},{o:[15,8,0],n:[1,0,0],u:[0,1,0],hr:4,hu:5}],
  portals:[[0,0,0],[1,-2,-3]],nest:[38,-2.4,0],cuckoo:[10.2,-8,-5.6],opens:'w2-s2',far:{at:[18,1,0],dist:46}},
 {id:'w2-5',name:'Count the loops',tip:'Each loop makes your bird faster. Too slow falls short, too fast flies past.',birds:5,range:19,
  solids:[[-6,ROOF,-7,14.5,0,7,'roof'],[5.2,7.5,-2.6,12.6,8.1,2.6,'beam'],[12,0,-3.6,12.6,14,3.6,'board'],[28,ROOF,-4,36,0,4,'roof2'],[30.2,0,-1.8,33.8,.6,1.8,'crate'],sill(35.2,0,2.4)],
  cans:[swing(4.9,6.2,0.8),hang(27.8,3.6,1),...stack(28.9,0,0.4,2),win(35.32,0.9,2.4),...pies(34.93,0.9,2.4,2),...bottles(34.4,0,-3,4),...pots(31.1,0,-3.1,3),...pair(13.8,0,0.9,2),...bottles(31.6,0,2.8,2)],
  cork:[{o:[8.6,0,0],n:[0,1,0],u:[1,0,0],hr:2.6,hu:2.6},{o:[8.8,7.5,0],n:[0,-1,0],u:[1,0,0],hr:2.2,hu:2.6},{o:[12.6,7,0],n:[1,0,0],u:[0,1,0],hr:3.2,hu:2}],
  portals:[[0,0,0],[2,0,0]],loopView:{at:[10.6,4.4,0],from:[22,9,18]},nest:[32,.6,0],far:{at:[14,3,0],dist:36}},
 {id:'w2-s1',secret:true,name:'Pot bowling',tip:'Secret level! Knock down every pot. The nest can wait.',birds:8,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-7,26,-1,7,'roof2'],[17.2,-1,-1.8,20.8,-.4,1.8,'crate'],[21,-1,-7,22.4,3,7,'hay'],sill(24.2,-1,-1.3)],
  cans:[...pots(11.5,-1,0,5),...pots(13.2,-1,-4,4),...pots(13.2,-1,4,4),swing(13.2,0.8,0.1),hang(10.7,6,-0.5),hang(7.1,14,-0.5),win(24.32,-0.1,-1.3),...pies(23.93,-0.1,-1.3,2),...bottles(19.7,-1,5.9,4),...pots(18.6,-1,-3.3,3)],
  cork:[],nest:[19,-.4,0],far:{at:[11,1,0],dist:26}},
 {id:'w2-s2',secret:true,name:'Big lunch',tip:'Secret level! Your bird ate all the builders\' bread and is very heavy now.',birds:8,grav:28,
  solids:[[-6,ROOF,-7,3.4,0,7,'roof'],[3.4,ROOF,-7,18,-2.4,7,'roof2'],[7.2,-2.4,-1.8,10.8,-1.8,1.8,'crate'],[11,-2.4,-3,12.4,1,3,'hay'],sill(13.2,-2.4,-5.2)],
  cans:[...pots(6,-2.4,-3.6,3),...pots(6,-2.4,3.6,3),swing(4.7,-0.3,-0.5),hang(6.7,4.2,0.7),win(13.32,-1.5,-5.2),...pies(12.93,-1.5,-5.2,2),...bottles(13.6,-2.4,4.4,4),...pots(6.9,-2.4,-5.9,3)],
  cork:[],nest:[9,-1.8,0],far:{at:[6,0,0],dist:20}}
]};
if(typeof module!=='undefined')module.exports=world;else(root.WORLDS=root.WORLDS||[]).push(world);
})(this);
