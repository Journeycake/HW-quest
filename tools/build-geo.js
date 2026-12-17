#!/usr/bin/env node
/* Builds geo/maps.js: SVG paths for the Geography map quizzes.
   Data: us-atlas@3.0.1 (US Census Bureau cartographic boundaries 2017, public domain; packaging ISC)
         world-atlas@2.0.2 (Natural Earth 1:50m, public domain; packaging ISC), flag-icons@7.9.0 (MIT),
         world-countries@5 (ODbL; only to look up ISO codes and cross-check capitals, nothing copied).
   Run: npm i --no-save us-atlas@3.0.1 world-atlas@2.0.2 topojson-client@3 topojson-simplify@3 topojson-server@3 d3-geo@3 flag-icons@7.9.0 world-countries@5 && node tools/build-geo.js */
const fs=require('fs'),path=require('path');
const topo=require('topojson-client'),d3=require('d3-geo');
const r1=s=>s.replace(/-?\d+\.\d+/g,x=>(Math.round(+x*10)/10).toString());

/* ---------- United States (pre-projected Albers USA, 975 x 610) ---------- */
const AB={Alabama:'AL',Alaska:'AK',Arizona:'AZ',Arkansas:'AR',California:'CA',Colorado:'CO',Connecticut:'CT',Delaware:'DE','District of Columbia':'DC',Florida:'FL',Georgia:'GA',Hawaii:'HI',Idaho:'ID',Illinois:'IL',Indiana:'IN',Iowa:'IA',Kansas:'KS',Kentucky:'KY',Louisiana:'LA',Maine:'ME',Maryland:'MD',Massachusetts:'MA',Michigan:'MI',Minnesota:'MN',Mississippi:'MS',Missouri:'MO',Montana:'MT',Nebraska:'NE',Nevada:'NV','New Hampshire':'NH','New Jersey':'NJ','New Mexico':'NM','New York':'NY','North Carolina':'NC','North Dakota':'ND',Ohio:'OH',Oklahoma:'OK',Oregon:'OR',Pennsylvania:'PA','Rhode Island':'RI','South Carolina':'SC','South Dakota':'SD',Tennessee:'TN',Texas:'TX',Utah:'UT',Vermont:'VT',Virginia:'VA',Washington:'WA','West Virginia':'WV',Wisconsin:'WI',Wyoming:'WY'};
/* State capitals (checked against each state's official site list, Dec 2026). */
const CAP={AL:'Montgomery',AK:'Juneau',AZ:'Phoenix',AR:'Little Rock',CA:'Sacramento',CO:'Denver',CT:'Hartford',DE:'Dover',FL:'Tallahassee',GA:'Atlanta',HI:'Honolulu',ID:'Boise',IL:'Springfield',IN:'Indianapolis',IA:'Des Moines',KS:'Topeka',KY:'Frankfort',LA:'Baton Rouge',ME:'Augusta',MD:'Annapolis',MA:'Boston',MI:'Lansing',MN:'Saint Paul',MS:'Jackson',MO:'Jefferson City',MT:'Helena',NE:'Lincoln',NV:'Carson City',NH:'Concord',NJ:'Trenton',NM:'Santa Fe',NY:'Albany',NC:'Raleigh',ND:'Bismarck',OH:'Columbus',OK:'Oklahoma City',OR:'Salem',PA:'Harrisburg',RI:'Providence',SC:'Columbia',SD:'Pierre',TN:'Nashville',TX:'Austin',UT:'Salt Lake City',VT:'Montpelier',VA:'Richmond',WA:'Olympia',WV:'Charleston',WI:'Madison',WY:'Cheyenne'};
/* US regions as the Census Bureau groups them. */
const UREG={Northeast:'CT ME MA NH RI VT NJ NY PA',Midwest:'IL IN MI OH WI IA KS MN MO NE ND SD',South:'DE FL GA MD NC SC VA DC WV AL KY MS TN AR LA OK TX',West:'AZ CO ID MT NV NM UT WY AK CA HI OR WA'};
const us=require('us-atlas/states-albers-10m.json');
const usp=d3.geoPath();
const usF=topo.feature(us,us.objects.states).features;
const usShapes=usF.map(f=>{const n=f.properties.name,id=AB[n];if(!id)throw new Error('no abbr '+n);
  const a=usp.area(f),c=usp.centroid(f),b=usp.bounds(f);
  return {id,n,d:r1(usp(f)),c:c.map(v=>Math.round(v)),b:b.flat().map(v=>Math.round(v)),small:a<400,q:id!=='DC',cap:CAP[id]||'',rg:Object.keys(UREG).find(k=>UREG[k].split(' ').includes(id))}}).sort((x,y)=>x.n.localeCompare(y.n));
if(usShapes.filter(s=>s.q).length!==50)throw new Error('expected 50 states');

/* ---------- World (Natural Earth 1:50m, Natural Earth projection, 960 x 500) ---------- */
const W=960,H=500;
const ROWS=require('./geo-countries.js'),{OTHER,DISPUTED,PNOTE}=ROWS;
const REF=require('world-countries');/* used only to look up ISO codes for flags and to cross-check capitals */
const wa0=require('world-atlas/countries-50m.json');
/* Simplify to about 450 KB; places that would vanish keep their full shape. */
const TS=require('topojson-simplify');const wa=TS.simplify(TS.presimplify(JSON.parse(JSON.stringify(wa0)),TS.sphericalTriangleArea),1e-6);
const wF0=topo.feature(wa0,wa0.objects.countries).features;
const wF=topo.feature(wa,wa.objects.countries).features.map((f,i)=>{const p=d3.geoPath(d3.geoNaturalEarth1().fitSize([960,500],{type:'Sphere'}));return p.area(f)>0.02?f:wF0[i]});
const proj=d3.geoNaturalEarth1().fitSize([W,H],{type:'Sphere'});const wp=d3.geoPath(proj);
const row=Object.fromEntries(ROWS.map(r=>[r.ne,r]));const oct={};for(const [k,v] of Object.entries(OTHER))for(const n of v.split('|'))oct[n]=[k];
const iso2=(id,ne)=>ne==='Kosovo'?'XK':ne==='Tuvalu'?'TV':(REF.find(x=>x.ccn3===id)||{}).cca2||'';
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/gi,'').toLowerCase();
const report=[],todayF=[];
const wShapes=wF.map((f,i)=>{const nm=f.properties.name,r=row[nm];if(!r&&!oct[nm])throw new Error('no row '+nm);
  const a=wp.area(f);let cc=wp.centroid(f);
  if(f.geometry.type==='MultiPolygon'){const big=f.geometry.coordinates.map(p=>({type:'Polygon',coordinates:p})).sort((x,y)=>wp.area(y)-wp.area(x))[0];cc=wp.centroid(big)}
  const o={id:r?iso2(f.id,nm)||('x'+i):'o'+i,n:r?r.n:(nm.replace(/ Is\.$/,' Islands').replace(/^N\. /,'Northern ').replace(/^W\. /,'Western ').replace(/^Br\. /,'British ').replace(/^Fr\. /,'French ').replace(/^S\. Geo\. and the Is\./,'South Georgia and the South Sandwich Islands').replace(/^St-/,'Saint-').replace(/^St\. /,'Saint ').replace(/ I\. and /,' Island and ').replace(/^U\.S\. /,'U.S. ').replace('Ter.','Territory')),d:r1(wp(f)),c:cc.map(v=>Math.round(v)),a:Math.round(a*10)/10,ct:r?r.ct:oct[nm]};
  if(r){o.q=1;o.cap=r.cap;if(r.note)o.cn=r.note;if(r.x)o.nocap=1;if(r.p){o.pn=PNOTE[nm]}
    const ref=REF.find(x=>x.ccn3===f.id)||REF.find(x=>x.cca2===o.id);if(ref&&!(ref.capital||[]).some(k=>norm(k)===norm(r.cap)))report.push(`${r.n}: ${r.cap} (reference lists ${(ref.capital||[]).join(' / ')})`)}
  else{o.t=1;if(DISPUTED[nm]){o.dz=DISPUTED[nm]}}
  todayF.push({type:'Feature',geometry:f.geometry,properties:{id:o.id}});
  return o});
/* Tuvalu is too small for the 1:50m map: a point at Funafuti. */
for(const r of ROWS)if(!wF.some(f=>f.properties.name===r.ne)){const ll={Tuvalu:[179.19,-8.52]}[r.ne];if(!ll)throw new Error('no shape or point for '+r.ne);
  const c=proj(ll).map(v=>Math.round(v*10)/10);wShapes.push({id:iso2(null,r.ne),n:r.n,d:'',pt:c,c:c.map(Math.round),a:0,ct:r.ct,q:1,cap:r.cap,...(r.note?{cn:r.note}:{})})}
wShapes.sort((x,y)=>x.n.localeCompare(y.n));
if(wShapes.filter(s=>s.q).length!==197)throw new Error('expected 197 quiz countries');
const box=(x0,y0,x1,y1)=>{const pts=[];for(let i=0;i<=20;i++)for(let j=0;j<=20;j++)pts.push(proj([x0+(x1-x0)*i/20,y0+(y1-y0)*j/20]));
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),m=8;const a=Math.max(0,Math.min(...xs)-m),b=Math.max(0,Math.min(...ys)-m);return [a,b,Math.min(W,Math.max(...xs)+m)-a,Math.min(H,Math.max(...ys)+m)-b].map(Math.round)};
const VIEW={AF:box(-20,-36,53,38),AS:box(25,-11,180,78),EU:box(-25,34,45,71),NA:box(-170,5,-50,75),SA:box(-83,-57,-33,14),OC:box(110,-48,180,0)};
const OCEAN=[['Pacific Ocean',[-140,0]],['Atlantic Ocean',[-35,15]],['Indian Ocean',[80,-25]],['Arctic Ocean',[0,84]],['Southern Ocean',[60,-62]]].map(([n,ll])=>({n,c:proj(ll).map(Math.round)}));
const sphere=r1(wp({type:'Sphere'}));

/* Today's borders in longitude/latitude for the globe (same ids as the quiz map). */
{const TSV=require('topojson-server');const t=topo.quantize(TSV.topology({b:{type:'FeatureCollection',features:todayF}}),1e4);fs.writeFileSync(path.join(__dirname,'..','geo','today.json'),JSON.stringify(t))}
/* ---------- Flags (flag-icons, MIT): one small SVG per quiz country ---------- */
const flags={};for(const s of wShapes.filter(s=>s.q)){const f=path.join(path.dirname(require.resolve('flag-icons/package.json')),'flags','4x3',s.id.toLowerCase()+'.svg');
  if(!fs.existsSync(f))throw new Error('no flag for '+s.n);flags[s.id]=fs.readFileSync(f,'utf8').replace(/<\?xml[^>]*>/,'').replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').replace(/> </g,'><').trim()}
fs.writeFileSync(path.join(__dirname,'..','geo','flags.js'),`/* Generated by tools/build-geo.js. Flags from flag-icons 7.9.0 (MIT License, Copyright (c) 2013 Panayiotis Lipiridis). */\nwindow.GEOFLAGS=${JSON.stringify(flags)};\n`);
const out=`/* Generated by tools/build-geo.js. Do not edit by hand.
   US map: US Census Bureau cartographic boundaries (2017), public domain, via us-atlas@3.0.1 (ISC).
   World map: Natural Earth 1:50m (public domain), via world-atlas@2.0.2 (ISC). Countries, continents and capitals: tools/geo-countries.js. */
window.GEO=${JSON.stringify({us:{w:975,h:610,shapes:usShapes,regions:Object.fromEntries(Object.entries(UREG).map(([k,v])=>[k,v.split(' ')]))},world:{w:W,h:H,sphere,shapes:wShapes,views:VIEW,oceans:OCEAN}})};
`;
fs.mkdirSync(path.join(__dirname,'..','geo'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'..','geo','maps.js'),out);
console.log('Capital cross-check differences:\n  '+report.join('\n  '));console.log('geo/maps.js',(out.length/1024).toFixed(0)+' KB','states',usShapes.length,'places',wShapes.length,'quiz countries',wShapes.filter(s=>s.q).length,'small US',usShapes.filter(s=>s.small).map(s=>s.id).join(','));
