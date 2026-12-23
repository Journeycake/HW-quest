// World 4: Machu Picchu, high in the Andes in Peru, about 1450. The level format is explained in ../levels.js.
// 'jelly' is drawn here as a grass rope bridge, so birds bounce off it (see ../themes.js).
(function(root){
const ROOF=-14;
const heap=(x,y,z,n)=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([x,y+r*.5,z+(i-(n-r-1)/2)*.52]);return o};
const world={id:4,name:'Machu Picchu',theme:'machupicchu',levels:[
 {id:'w4-1',name:'Up the terraces',tip:'Farm steps climb the mountain. Miss the nest and your bird tumbles back down.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-8,13.4,.6,8,'roof2'],[13.4,ROOF,-8,17.8,2.8,8,'roof2'],[17.8,ROOF,-8,22.4,5,8,'roof2'],[22.4,ROOF,-8,27,8.6,8,'roof2'],[14,2.8,-3,14.8,6.4,8,'brick']],
  cans:[],cork:[],nest:[20,5,4],far:{at:[13,3,0],dist:30}},
 {id:'w4-2',name:'Rope bridge',tip:'It is a very long throw. The rope bridge is bouncy, so use it.',birds:5,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[6,-3,-2.6,30,-2.6,2.6,'jelly'],[30,ROOF,-7,42,-4.6,7,'roof2'],[33.2,-4.6,-1.8,36.8,-4,1.8,'crate'],[36.9,-4.6,-5,38.3,1.6,5,'hay']],
  cans:[],cork:[],nest:[35,-4,0],far:{at:[17,1,0],dist:42}},
 {id:'w4-3',name:'Three windows',tip:'The nest is behind one of these windows. Slide a portal sideways to line up.',birds:5,range:22,
  solids:[[-6,ROOF,-8,9,0,8,'roof'],[9,ROOF,-8,10,12,8,'brick'],[17,ROOF,-9,33,-3,9,'roof2'],
   [17,-3,-9,17.8,2.4,9,'brick'],[17,6.6,-9,17.8,9,9,'brick'],[17,2.4,-9,17.8,6.6,-7.2,'brick'],[17,2.4,-3.2,17.8,6.6,-2,'brick'],[17,2.4,2,17.8,6.6,3.2,'brick'],[17,2.4,7.2,17.8,6.6,9,'brick'],
   [17.8,-3,-2,33,5,-1.4,'brick'],[17.8,-3,1.4,33,5,2,'brick'],[29.6,-3,2,31,3,9,'hay']],
  cans:[],cork:[{o:[9,3.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.8},{o:[10,6.6,0],n:[1,0,0],u:[0,1,0],hr:7.2,hu:3.4}],
  portals:[[0,-1.6,0],[1,0,0]],nest:[26,-3,5.4],cuckoo:[26,-3,-5.4],opens:'w4-s1',far:{at:[16,2,0],dist:38}},
 {id:'w4-4',name:'The peak',tip:'No throw goes that high. Go in low and come out near the top.',birds:5,range:26,
  solids:[[-6,ROOF,-8,14,0,8,'roof'],[14,ROOF,-8,15,21,8,'brick'],[20,ROOF,-4,30,11,4,'roof2'],[22.2,11,-1.8,25.8,11.6,1.8,'crate'],[26.2,11,-3,27.6,16,3,'hay'],[15,ROOF,4.4,31,-7,8,'roof2'],[29.2,-7,4.4,30.6,9,8,'hay']],
  cans:[],cork:[{o:[14,3.6,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:3},{o:[15,15.6,0],n:[1,0,0],u:[0,1,0],hr:7.4,hu:4.4}],
  portals:[[0,0,-.6],[1,2.6,-3]],nest:[24,11.6,0],cuckoo:[27.4,-7,6.2],opens:'w4-s2',far:{at:[14,7,0],dist:42}},
 {id:'w4-5',name:'Loop, leap, bounce',tip:'Build up speed, let go, and trust the bridge.',birds:5,range:17,
  solids:[[-6,ROOF,-7,14.5,0,7,'roof'],[4.6,9,-2.6,12.6,9.6,2.6,'beam'],[12,0,-3.6,12.6,13,3.6,'brick'],[14.5,-6.4,-2.8,36,-6,2.8,'jelly'],[36,ROOF,-7,37,0,7,'brick'],[37,ROOF,-7,56,-5,7,'roof2'],[44.2,-5,-1.8,47.8,-4.4,1.8,'crate'],[48.2,-5,-5,49.6,2,5,'hay']],
  cans:[],cork:[{o:[8,0,0],n:[0,1,0],u:[1,0,0],hr:2.6,hu:2.6},{o:[8,9,0],n:[0,-1,0],u:[1,0,0],hr:2.2,hu:2.6},{o:[12.6,6.4,0],n:[1,0,0],u:[0,1,0],hr:3.2,hu:2.4}],
  portals:[[0,0,0],[2,0,0]],loopView:{at:[10.6,4.8,0],from:[22,9.6,19]},nest:[46,-4.4,0],far:{at:[21,2,0],dist:50}},
 {id:'w4-s1',secret:true,name:'Potato slide',tip:'Secret level! The harvest is in. Send every potato down the mountain.',birds:8,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-8,14,-1,8,'roof2'],[14,ROOF,-8,19,1,8,'roof2'],[19,ROOF,-8,24,3,8,'roof2'],[24,ROOF,-8,25,7,8,'brick']],
  cans:[...heap(12.4,-1,-4,4),...heap(12.4,-1,4,4),...heap(15.4,1,0,5),...heap(20,3,-4,3),...heap(20,3,4,3)],cork:[],nest:[21.6,3,0],far:{at:[12,1,0],dist:28}},
 {id:'w4-s2',secret:true,name:'Bridge party',tip:'Secret level! So many bridges. Bounce from one to the next.',birds:8,maxT:24,
  solids:[[-6,ROOF,-7,5,0,7,'roof'],[6,-4,-7,13,-3.6,7,'jelly'],[14.2,-3,-7,21,-2.6,7,'jelly'],[22.2,-4,-7,29,-3.6,7,'jelly'],[30,ROOF,-7,41,-3,7,'roof2'],[33.2,-3,-1.8,36.8,-2.4,1.8,'crate'],[37,-3,-7,38.4,6,7,'hay']],
  cans:[...heap(18,-2.6,-4,3),...heap(18,-2.6,4,3)],cork:[],nest:[35,-2.4,0],far:{at:[17,0,0],dist:42}}
]};
if(typeof module!=='undefined')module.exports=world;else(root.WORLDS=root.WORLDS||[]).push(world);
})(this);
