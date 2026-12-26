// Levels for the pigeon catapult test. Metres: x runs away from the catapult, y up, z to the right.
// solids: [x0,y0,z0, x1,y1,z1, look]. cork: the only places a portal sticks.
//   o: middle of the patch, n: the way it faces, u: its "up", hr/hu: half its width and height.
(function(root){
const ROOF=-14; // buildings run down to the street
const LEVELS=[
 {name:'Rooftop hop',tip:'Pull back and let go to launch. Slide a finger sideways to turn.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-8,23,-1,10,'roof2'],[10,-1,.4,11.8,1.5,2.4,'brick'],[13.2,-1,1.2,16.8,-.4,4.8,'crate'],[16.7,-1,.4,18,2.6,5.6,'hay'],[19,-1,-1,23,4,8,'brick']],
  cans:[[10.4,1.5,.9],[10.9,1.5,1.5],[11.4,1.5,2]],
  cork:[],nest:[15,-.4,3]},
 {name:'Through the glass',tip:'Pick the sun or moon portal, then tap or drag on cork. In one, straight out the other.',birds:5,range:17.8,
  solids:[[-6,ROOF,-10,23,0,10,'roof'],[9,0,-10,9.3,18,10,'glass'],[11.5,9,-6,19,9.6,6,'beam'],[18.4,0,5.4,19,9,6,'beam'],[18.4,0,-6,19,9,-5.4,'beam'],[21.5,0,-10,23,7,10,'brick'],[13.2,0,1.2,16.8,.6,4.8,'crate']],
  cans:[],
  cork:[{o:[9,3.4,-2],n:[-1,0,0],u:[0,1,0],hr:3.4,hu:2.2},{o:[15.2,9,0],n:[0,-1,0],u:[1,0,0],hr:4.6,hu:2.6},{o:[21.5,3.6,-4],n:[-1,0,0],u:[0,1,0],hr:3,hu:2}],
  portals:[[0,2,-.6],[1,3,0]],nest:[15,.6,3]},
 {name:'Round and round',tip:'New trick: portals can move while Scrap is flying. Pick one, then tap some cork mid-flight.',birds:5,range:17,mid:true,
  solids:[[-6,ROOF,-7,14.5,0,7,'roof'],[4.6,10,-2.6,12.6,10.6,2.6,'beam'],[12,0,-3.6,12.6,10.6,3.6,'board'],[30,ROOF,-7,42,0,7,'roof2'],[31.6,0,-1.9,35.2,1,1.9,'crate'],[35.25,0,-3,36.6,6,3,'hay'],[36.6,0,-4,42,8,4,'brick']],
  cans:[],
  cork:[{o:[8,0,0],n:[0,1,0],u:[1,0,0],hr:2.6,hu:2.6},{o:[8,10,0],n:[0,-1,0],u:[1,0,0],hr:2.2,hu:2.6},{o:[12.6,6.7,0],n:[1,0,0],u:[0,1,0],hr:3.2,hu:2.4}],
  portals:[[0,0,0],[2,0,0]],loopView:{at:[10.6,5.2,0],from:[22,10,19]},nest:[33.65,1,0]}
];
if(typeof module!=='undefined')module.exports=LEVELS;else root.LEVELS=LEVELS;
})(this);
