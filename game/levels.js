// Levels for the pigeon catapult game, one file per world in worlds/. This file joins them into one flat list.
// Metres: x runs away from the catapult, y up, z to the right.
// A world: {id, name, theme, levels}: five main levels, then two marked secret:true.
// A level: id ('w1-1', secrets 'w1-s1'), name, tip, birds, nest: [x,y,z].
// solids: [x0,y0,z0, x1,y1,z1, look]. Looks: roof, roof2, brick, crate, beam, board, glass, hay (no bounce), jelly (all bounce).
// cork: the only places a portal sticks. o: middle of the patch, n: the way it faces, u: its "up", hr/hu: half its width and height.
// portals: where the two start, as [cork, across, up]. range: how far from the catapult portals can go.
// mid: teaches moving a portal in flight. It works in every level after that one, without a word.
// cuckoo: where a hidden cuckoo nest sits. opens: the id of the secret level it leads to.
// cans: things to knock over, as [x, y underneath, z, kind]. Small ones hardly slow a bird; 'big' ones are heavy, and a 'pot', 'bottle', 'pie' or 'pane' (a window; add its width and height) breaks. Stand every one on something: windows go in walls, pots on ledges.
// Put some across the way to the nest, but never so that a bird can't get there: tests/game-worlds-test.js and game-sim-test.js check.
// floor: how far down a lost bird keeps falling, if not -14 (the street).
// far: camera for "Whole level". loopView: camera for an endless fall. catchView: {cork, at, from}, camera after the first portal until one is on that cork. grav: gravity, if not 10. maxT: longest flight in seconds.
(function(root){
const WORLDS=typeof module!=='undefined'?[require('./worlds/w1.js'),require('./worlds/w2.js'),require('./worlds/w3.js'),require('./worlds/w4.js'),require('./worlds/w5.js'),require('./worlds/w6.js')]:root.WORLDS;
const LEVELS=WORLDS.flatMap(w=>w.levels.map(l=>Object.assign(l,{world:w.id})));
if(typeof module!=='undefined')module.exports=LEVELS;else root.LEVELS=LEVELS;
})(this);
