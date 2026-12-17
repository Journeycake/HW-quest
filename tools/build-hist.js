/* Builds geo/hist/<year>.json from historical-basemaps (A. Ourednik, GPL-3.0) snapshots, 3000 BC to 2010.
   Get the source: https://github.com/aourednik/historical-basemaps (geojson/world_*.geojson, index.json), put them in RAW.
   Run: npm i --no-save topojson-server@3 topojson-simplify@3 topojson-client@3 d3-geo@3 && node tools/build-hist.js <outdir> [minWeight]
   Rings are rewound to d3's spherical winding (some source rings are reversed and would cover the whole globe). */
const fs=require('fs'),path=require('path');const d3=require('d3-geo');
const rewindPoly=rings=>d3.geoArea({type:'Polygon',coordinates:rings})>2*Math.PI?rings.map(r=>r.slice().reverse()):rings;
const rewind=g=>g.type==='Polygon'?{type:'Polygon',coordinates:rewindPoly(g.coordinates)}:g.type==='MultiPolygon'?{type:'MultiPolygon',coordinates:g.coordinates.map(rewindPoly)}:g;const TS=require('topojson-server'),TP=require('topojson-simplify'),TC=require('topojson-client');
const raw=process.env.RAW||'/tmp/hist/raw',out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const idx=JSON.parse(fs.readFileSync(path.join(raw,'..','index.json'))).years.filter(y=>y.year>=-3000);let tot=0;const years=[];
for(const y of idx){const g=JSON.parse(fs.readFileSync(path.join(raw,y.filename)));
  const feats=g.features.filter(f=>f.geometry&&f.properties&&String(f.properties.NAME||'').trim()).map(f=>({type:'Feature',geometry:rewind(f.geometry),properties:{n:String(f.properties.NAME).trim(),...(f.properties.SUBJECTO&&f.properties.SUBJECTO!==f.properties.NAME?{s:String(f.properties.SUBJECTO).trim()}:{}),p:f.properties.BORDERPRECISION||1}}));
  let t=TS.topology({b:{type:'FeatureCollection',features:feats}},5e3);t=TP.simplify(TP.presimplify(t,TP.sphericalTriangleArea),+(process.argv[3]||2e-5));
  t=TP.filter(t,TP.filterWeight(t,1e-7,TP.sphericalRingArea));
  t=TC.quantize(t,1e4);const s=JSON.stringify(t);fs.writeFileSync(path.join(out,`${y.year}.json`),s);tot+=s.length;years.push(y.year)}
fs.writeFileSync(path.join(out,'index.json'),JSON.stringify({years,source:'historical-basemaps (A. Ourednik), GPL-3.0, commit 2bc211e'}));
console.log(years.length,'snapshots',(tot/1048576).toFixed(1)+' MB');
