// Levels for the pigeon catapult game. Metres: x runs away from the catapult, y up, z to the right.
// solids: [x0,y0,z0, x1,y1,z1, look]. cork: the only places a portal sticks.
//   o: middle of the patch, n: the way it faces, u: its "up", hr/hu: half its width and height.
// cuckoo: where a hidden cuckoo nest sits; opens: the id of the secret level it leads to.
// far: camera centre and distance for "Whole level". grav: gravity, if not the usual 10.
// Every world has five main levels and two secret ones.
(function(root){
const ROOF=-14; // buildings run down to the street
const chimney=(x,z,h,k)=>{const a=1.72,b=2.02;return [[x-b,0,z-b,x-a,h,z+b,k],[x+a,0,z-b,x+b,h,z+b,k],[x-a,0,z-b,x+a,h,z-a,k],[x-a,0,z+a,x+a,h,z+b,k]]};
const LEVELS=[
 {id:'w1-1',world:1,name:'Rooftop hop',tip:'Pull back and let go to launch. Slide a finger sideways to turn.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-8,23,-1,10,'roof2'],[10,-1,.4,11.8,1.5,2.4,'brick'],[13.2,-1,1.2,16.8,-.4,4.8,'crate'],[16.7,-1,.4,18,2.6,5.6,'hay'],[19,-1,-1,23,4,8,'brick']],
  cans:[[10.4,1.5,.9],[10.9,1.5,1.5],[11.4,1.5,2]],
  cork:[],nest:[15,-.4,3]},
 {id:'w1-2',world:1,name:'Through the glass',tip:'Pick the sun or moon portal, then tap or drag on cork. In one, straight out the other.',birds:5,range:17.8,
  solids:[[-6,ROOF,-10,23,0,10,'roof'],[9,0,-10,9.3,18,10,'glass'],[11.5,9,-6,19,9.6,6,'beam'],[18.4,0,5.4,19,9,6,'beam'],[18.4,0,-6,19,9,-5.4,'beam'],[21.5,0,-10,23,7,10,'brick'],[13.2,0,1.2,16.8,.6,4.8,'crate'],...chimney(15.2,-3.3,3,'brick')],
  cans:[],
  cork:[{o:[9,3.4,-2],n:[-1,0,0],u:[0,1,0],hr:3.4,hu:2.2},{o:[15.2,9,0],n:[0,-1,0],u:[1,0,0],hr:4.6,hu:2.6},{o:[21.5,3.6,-4],n:[-1,0,0],u:[0,1,0],hr:3,hu:2}],
  portals:[[0,2,-.6],[1,0,0]],nest:[15,.6,3],cuckoo:[15.2,0,-3.3],opens:'w1-s1'},
 {id:'w1-3',world:1,name:'Around the corner',tip:'The nest is too far round to aim at. Come out of the side wall instead.',birds:5,range:17,
  solids:[[-6,ROOF,-8,15,0,7,'roof'],[11,0,-4.4,12.4,7.4,4.4,'brick'],[3.6,0,-7.8,10.4,7.2,-7,'brick'],[1,ROOF,10,14,-2,21,'roof2'],[5,-2,12.7,8.6,-1.4,16.3,'crate'],[4.4,-2,16.7,9.2,2,18,'hay']],
  cans:[[2.4,-2,12],[2.9,-2,12.5],[2.4,-1.5,12]],
  cork:[{o:[11,3.6,0],n:[-1,0,0],u:[0,1,0],hr:3.6,hu:2.4},{o:[7,3.6,-7],n:[0,0,1],u:[0,1,0],hr:3,hu:2.6}],
  portals:[[0,-1.6,.4],[1,-1.6,-1]],nest:[6.8,-1.4,14.5],far:{at:[6,2,5],dist:32,yaw:-2.5,pitch:.35}},
 {id:'w1-4',world:1,name:'The long drop',tip:'The faster he falls in, the faster he flies out.',birds:5,range:18,
  solids:[[-6,ROOF,-8,21,0,8,'roof'],[13,0,-8,13.6,14,8,'board'],[24.5,ROOF,-6,37,3,6,'roof2'],[26.2,3,-1.8,29.8,3.6,1.8,'crate'],[29.9,3,-2.6,31.2,7,2.6,'hay']],
  cans:[],
  cork:[{o:[8.6,0,0],n:[0,1,0],u:[1,0,0],hr:3.4,hu:3},{o:[13.6,6,0],n:[1,0,0],u:[0,1,0],hr:3,hu:4.6}],
  portals:[[0,0,0],[1,0,-1]],nest:[28,3.6,0],cuckoo:[18.4,0,0],opens:'w1-s2',far:{at:[14,4,0],dist:36}},
 {id:'w1-5',world:1,name:'Round and round',tip:'New trick: portals can move while Scrap is flying. Pick one, then tap some cork mid-flight.',birds:5,range:17,mid:true,
  solids:[[-6,ROOF,-7,14.5,0,7,'roof'],[4.6,10,-2.6,12.6,10.6,2.6,'beam'],[12,0,-3.6,12.6,10.6,3.6,'board'],[30,ROOF,-7,42,0,7,'roof2'],[31.6,0,-1.9,35.2,1,1.9,'crate'],[35.25,0,-3,36.6,6,3,'hay'],[36.6,0,-4,42,8,4,'brick']],
  cans:[],
  cork:[{o:[8,0,0],n:[0,1,0],u:[1,0,0],hr:2.6,hu:2.6},{o:[8,10,0],n:[0,-1,0],u:[1,0,0],hr:2.2,hu:2.6},{o:[12.6,6.7,0],n:[1,0,0],u:[0,1,0],hr:3.2,hu:2.4}],
  portals:[[0,0,0],[2,0,0]],loopView:{at:[10.6,5.2,0],from:[22,10,19]},nest:[33.65,1,0]},
 {id:'w1-s1',world:1,secret:true,name:'Jelly roof',tip:'Secret level! This whole roof is jelly. Good luck stopping.',birds:8,maxT:24,
  solids:[[-6,ROOF,-7,4,0,7,'roof'],[4,ROOF,-11,34,-.6,11,'roof2'],[5,-.6,-10,12.5,.4,10,'jelly'],[13.5,-.6,-10,20,1.4,-1,'jelly'],[13.5,-.6,1,20,1.4,10,'jelly'],[21,-.6,-10,33,.4,-3.4,'jelly'],[21,-.6,3.4,33,.4,10,'jelly'],[30,-.6,-3.2,33,6,3.2,'jelly'],[22.7,-.6,-1.8,26.3,0,1.8,'crate']],
  cans:[[14.2,-.6,-.5],[14.2,-.6,0],[14.2,-.6,.5],[14.2,-.1,-.25],[14.2,-.1,.25],[14.2,.4,0],[17,1.4,4],[17,1.4,4.5],[17,1.9,4.25],[17,1.4,-4],[17,1.4,-4.5],[17,1.9,-4.25]],
  cork:[],nest:[24.5,0,0],far:{at:[16,1,0],dist:32}},
 {id:'w1-s2',world:1,secret:true,name:'Featherweight',tip:'Secret level! Scrap weighs almost nothing up here. Go gently.',birds:8,grav:2.4,maxT:50,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[16,ROOF,-5,21,4,-1,'brick'],[24,ROOF,2,29,7,6,'brick'],[34,ROOF,-7,48,2,7,'roof2'],[39.2,2,-1.8,42.8,2.6,1.8,'crate'],[43,2,-3,44.4,6,3,'hay']],
  cans:[[17,4,-3],[17.5,4,-3],[17.25,4.5,-3],[26,7,4],[26.5,7,4],[26.25,7.5,4]],
  cork:[],nest:[41,2.6,0],far:{at:[20,4,0],dist:44}}
];
if(typeof module!=='undefined')module.exports=LEVELS;else root.LEVELS=LEVELS;
})(this);
