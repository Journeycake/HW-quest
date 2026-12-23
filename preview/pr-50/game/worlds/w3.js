// World 3: the Colosseum in Rome in AD 80, the year it opened. The level format is explained in ../levels.js.
// 'jelly' is drawn here as the canvas awning that shaded the crowd, so birds bounce off it (see ../themes.js).
(function(root){
const ROOF=-14;
const loaves=(x,y,z,n)=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([x,y+r*.5,z+(i-(n-r-1)/2)*.52]);return o};
const world={id:3,name:'Colosseum',theme:'colosseum',levels:[
 {id:'w3-1',name:'The tall column',tip:'Drop your bird onto the column. Portals send birds straight out, so line it up.',birds:5,range:26,
  solids:[[-6,ROOF,-8,27,0,8,'roof'],[17.8,0,-2.2,22.2,8,2.2,'brick'],[16,17,-6.2,24,17.6,6.2,'beam'],[10.6,0,-6,11.4,11,6,'brick']],
  cans:[],cork:[{o:[10.6,4.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:3.6},{o:[20,17,0],n:[0,-1,0],u:[1,0,0],hr:5.8,hu:3.6}],
  portals:[[0,-2.6,-2],[1,2.4,-2.4]],nest:[20,8,0],cuckoo:[20,0,4.6],opens:'w3-s1',far:{at:[12,6,0],dist:38}},
 {id:'w3-2',name:'Side entrance',tip:'Fly through the arch on the right. Turning alone won\'t do it.',birds:5,range:18,
  solids:[[-6,ROOF,-9,16,0,5,'roof'],[11.6,0,-5,12.8,7.6,5,'brick'],[2,0,-6,11.6,8,-5,'brick'],...[[2.4,0,2.6,4.8,8,3.4],[9.2,0,2.6,11.6,8,3.4],[4.8,0,2.6,9.2,1,3.4],[4.8,6,2.6,9.2,8,3.4]].map(s=>[...s,'brick']),[1,ROOF,6,14,-3,20,'roof2'],[5.2,-3,8.2,8.8,-2.4,11.8,'crate'],[4.6,-3,12,9.4,1.4,13.3,'hay']],
  cans:[],cork:[{o:[11.6,3.6,0],n:[-1,0,0],u:[0,1,0],hr:2.4,hu:2.6},{o:[6.6,4,-5],n:[0,0,1],u:[0,1,0],hr:3.8,hu:3}],
  portals:[[0,-1.2,.4],[1,-2.4,1.6]],nest:[7,-2.4,10],far:{at:[7,2,4],dist:32,yaw:-2.5,pitch:.35}},
 {id:'w3-3',name:'Bounce off the awning',tip:'That striped cloth is springy. Bounce off it to reach the nest behind the wall.',birds:5,
  solids:[[-6,ROOF,-8,20.5,0,8,'roof'],[11,0,-4.4,11.8,4.6,4.4,'brick'],[11.8,3.8,-4.4,15,4.6,4.4,'brick'],[11.8,0,-4.4,15,3.8,-3.7,'brick'],[11.8,0,3.7,15,3.8,4.4,'brick'],[11.8,0,-3,12.6,3,3,'hay'],[19.5,0,-8,20.5,13,8,'jelly']],
  cans:[],cork:[],nest:[15.2,0,0],far:{at:[12,3,0],dist:30}},
 {id:'w3-4',name:'Portal, bounce, nest',tip:'Come out high above the awning and let it throw you over the wall.',birds:5,range:19,
  solids:[[-6,ROOF,-8,10,0,8,'roof'],[10,ROOF,-8,11,13,8,'brick'],[11,ROOF,-8,21,-4,8,'roof2'],[11,-4,-8,21,-3.4,8,'jelly'],[21,ROOF,-8,22,3,8,'brick'],[22,ROOF,-8,38,-2,8,'roof2'],[26.2,-2,-1.8,29.8,-1.4,1.8,'crate'],[30.4,-2,-7.4,31.8,3,4,'hay']],
  cans:[],cork:[{o:[10,3.4,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.8},{o:[11,8.6,0],n:[1,0,0],u:[0,1,0],hr:6.4,hu:3.8}],
  portals:[[0,-2,-.6],[1,2.6,-2.4]],nest:[28,-1.4,0],cuckoo:[28,-2,-5.2],opens:'w3-s2',far:{at:[14,3,0],dist:38}},
 {id:'w3-5',name:'Encore',tip:'Once is not enough. Catch your bird at the bottom and send it out again, faster.',birds:5,range:18,
  solids:[[-6,ROOF,-8,8,0,8,'roof'],[8,ROOF,-8,9,14,8,'brick'],[9,ROOF,-2,13.6,-6,2,'roof2'],[9,ROOF,-2.8,13.6,9.3,-2,'brick'],[9,ROOF,2,13.6,9.3,2.8,'brick'],[13.6,ROOF,-2.8,14.4,9.3,2.8,'brick'],[28,ROOF,-6,44,-3,6,'roof2'],[34.2,-3,-1.8,37.8,-2.4,1.8,'crate'],[38,-3,-4,39.4,3,4,'hay']],
  cans:[],cork:[{o:[8,8.2,0],n:[-1,0,0],u:[0,1,0],hr:4,hu:2.6},{o:[9,10.7,0],n:[1,0,0],u:[0,1,0],hr:1.9,hu:1.5},{o:[11.3,-6,0],n:[0,1,0],u:[1,0,0],hr:2,hu:2.3}],
  portals:[[0,0,0],[1,0,0]],catchView:{cork:2,at:[11.3,0,0],from:[12.6,23,0]},nest:[36,-2.4,0],far:{at:[16,2,0],dist:42}},
 {id:'w3-s1',secret:true,name:'All awning',tip:'Secret level! Awnings everywhere. Hold on to your beak.',birds:8,maxT:24,
  solids:[[-6,ROOF,-7,5,0,7,'roof'],[7,ROOF,-9,30,-3,9,'roof2'],[7,-3,-9,30,-2.4,9,'jelly'],[30,-3,-9,30.6,9,9,'jelly'],[7,-2.4,-9.6,30.6,7,-9,'jelly'],[7,-2.4,9,30.6,7,9.6,'jelly'],[17.4,-2.4,-2.2,21.8,2,2.2,'brick']],
  cans:[...loaves(12,-2.4,-5,3),...loaves(12,-2.4,5,3),...loaves(25,-2.4,0,3)],cork:[],nest:[19.6,2,0],far:{at:[15,1,0],dist:32}},
 {id:'w3-s2',secret:true,name:'Bread and games',tip:'Secret level! Free bread for everyone. Knock down as many loaves as you like.',birds:8,grav:6,maxT:30,
  solids:[[-6,ROOF,-7,6,0,7,'roof'],[9,ROOF,-9,34,-2,9,'roof2'],[13,-2,-4,14.6,2,-1,'brick'],[18,-2,1,19.6,4,4,'brick'],[23,-2,-4,24.6,6,-1,'brick'],[28.2,-2,-1.8,31.8,-1.4,1.8,'crate'],[32,-2,-5,33.6,4,5,'hay']],
  cans:[...loaves(13.8,2,-2.5,4),...loaves(18.8,4,2.5,4),...loaves(23.8,6,-2.5,4)],cork:[],nest:[30,-1.4,0],far:{at:[15,2,0],dist:36}}
]};
if(typeof module!=='undefined')module.exports=world;else(root.WORLDS=root.WORLDS||[]).push(world);
})(this);
