#!/usr/bin/env node
/* Builds geo/maps.js: SVG paths for the Geography map quizzes.
   Data: us-atlas@3.0.1 (US Census Bureau cartographic boundaries 2017, public domain; packaging ISC)
         world-atlas@2.0.2 (Natural Earth 1:110m, public domain; packaging ISC).
   Run: npm i --no-save us-atlas@3.0.1 world-atlas@2.0.2 topojson-client@3 d3-geo@3 && node tools/build-geo.js */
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

/* ---------- World (Natural Earth projection, 960 x 500) ---------- */
const W=960,H=500;
const wa=require('world-atlas/countries-110m.json');
const wF=topo.feature(wa,wa.objects.countries).features;
const proj=d3.geoNaturalEarth1().fitSize([W,H],{type:'Sphere'});const wp=d3.geoPath(proj);
/* Full names for Natural Earth's short labels. */
const FULL={'Dem. Rep. Congo':'Democratic Republic of the Congo','Central African Rep.':'Central African Republic','Dominican Rep.':'Dominican Republic','Eq. Guinea':'Equatorial Guinea','Solomon Is.':'Solomon Islands','Bosnia and Herz.':'Bosnia and Herzegovina',Macedonia:'North Macedonia','S. Sudan':'South Sudan',eSwatini:'Eswatini','United States of America':'United States','Falkland Is.':'Falkland Islands','Fr. S. Antarctic Lands':'French Southern Lands','W. Sahara':'Western Sahara','N. Cyprus':'Northern Cyprus'};
/* Drawn but not quizzed: territories, disputed areas and Antarctica. Quizzes ask only about UN member states. */
const NOQ=new Set(['W. Sahara','Falkland Is.','Fr. S. Antarctic Lands','Greenland','Puerto Rico','New Caledonia','Palestine','Taiwan','N. Cyprus','Somaliland','Kosovo','Antarctica']);
/* Continents (7-continent model taught in US schools). Countries that span two continents are listed in both. */
const CT={
 AF:'Algeria Angola Benin Botswana Burkina_Faso Burundi Cameroon Central_African_Rep. Chad Congo Côte_d\'Ivoire Dem._Rep._Congo Djibouti Egypt Eq._Guinea Eritrea eSwatini Ethiopia Gabon Gambia Ghana Guinea Guinea-Bissau Kenya Lesotho Liberia Libya Madagascar Malawi Mali Mauritania Morocco Mozambique Namibia Niger Nigeria Rwanda Senegal Sierra_Leone Somalia South_Africa S._Sudan Sudan Tanzania Togo Tunisia Uganda Zambia Zimbabwe W._Sahara Somaliland',
 AS:'Afghanistan Armenia Azerbaijan Bangladesh Bhutan Brunei Cambodia China Cyprus Georgia India Indonesia Iran Iraq Israel Japan Jordan Kazakhstan Kuwait Kyrgyzstan Laos Lebanon Malaysia Mongolia Myanmar Nepal North_Korea Oman Pakistan Philippines Qatar Russia Saudi_Arabia South_Korea Sri_Lanka Syria Tajikistan Thailand Timor-Leste Turkey Turkmenistan United_Arab_Emirates Uzbekistan Vietnam Yemen Palestine Taiwan N._Cyprus',
 EU:'Albania Austria Belarus Belgium Bosnia_and_Herz. Bulgaria Croatia Cyprus Czechia Denmark Estonia Finland France Germany Greece Hungary Iceland Ireland Italy Latvia Lithuania Luxembourg Macedonia Moldova Montenegro Netherlands Norway Poland Portugal Romania Russia Serbia Slovakia Slovenia Spain Sweden Switzerland Turkey Ukraine United_Kingdom Kosovo',
 NA:'Bahamas Belize Canada Costa_Rica Cuba Dominican_Rep. El_Salvador Guatemala Haiti Honduras Jamaica Mexico Nicaragua Panama Trinidad_and_Tobago United_States_of_America Greenland Puerto_Rico',
 SA:'Argentina Bolivia Brazil Chile Colombia Ecuador Guyana Paraguay Peru Suriname Uruguay Venezuela Falkland_Is.',
 OC:'Australia Fiji New_Zealand Papua_New_Guinea Solomon_Is. Vanuatu New_Caledonia',
 AN:'Antarctica Fr._S._Antarctic_Lands'};
const ctOf={};for(const [k,v] of Object.entries(CT))for(const n of v.split(' ').map(x=>x.replace(/_/g,' ')))(ctOf[n]=ctOf[n]||[]).push(k);
const wShapes=wF.map((f,i)=>{const nm=f.properties.name;if(!ctOf[nm])throw new Error('no continent '+nm);
  const a=wp.area(f),c=wp.centroid(f);
  /* Russia and Fiji cross the date line: use the biggest piece for the label point. */
  let cc=c;if(f.geometry.type==='MultiPolygon'){const big=f.geometry.coordinates.map(p=>({type:'Polygon',coordinates:p})).sort((x,y)=>wp.area(y)-wp.area(x))[0];cc=wp.centroid(big)}
  return {id:f.id||('x'+i),n:FULL[nm]||nm,d:r1(wp(f)),c:cc.map(v=>Math.round(v)),a:Math.round(a),small:a<60,q:!NOQ.has(nm),ct:ctOf[nm]}}).sort((x,y)=>x.n.localeCompare(y.n));
for(const n of Object.keys(ctOf))if(!wF.some(f=>f.properties.name===n))throw new Error('unknown name in continents: '+n);
/* Region views: project a lon/lat box and take its extent on the map, plus a margin. */
const box=(x0,y0,x1,y1)=>{const pts=[];for(let i=0;i<=20;i++)for(let j=0;j<=20;j++)pts.push(proj([x0+(x1-x0)*i/20,y0+(y1-y0)*j/20]));
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),m=8;const a=Math.max(0,Math.min(...xs)-m),b=Math.max(0,Math.min(...ys)-m);return [a,b,Math.min(W,Math.max(...xs)+m)-a,Math.min(H,Math.max(...ys)+m)-b].map(Math.round)};
const VIEW={AF:box(-20,-36,53,38),AS:box(25,-11,180,78),EU:box(-25,34,45,71),NA:box(-170,5,-50,75),SA:box(-83,-57,-33,14),OC:box(110,-48,180,0)};
/* Oceans: a label point in each (Name it mode only). */
const OCEAN=[['Pacific Ocean',[-140,0]],['Atlantic Ocean',[-35,15]],['Indian Ocean',[80,-25]],['Arctic Ocean',[0,84]],['Southern Ocean',[60,-62]]].map(([n,ll])=>({n,c:proj(ll).map(Math.round)}));
const sphere=r1(wp({type:'Sphere'}));

const out=`/* Generated by tools/build-geo.js. Do not edit by hand.
   US map: US Census Bureau cartographic boundaries (2017), public domain, via us-atlas@3.0.1 (ISC).
   World map: Natural Earth 1:110m (public domain), via world-atlas@2.0.2 (ISC). */
window.GEO=${JSON.stringify({us:{w:975,h:610,shapes:usShapes,regions:Object.fromEntries(Object.entries(UREG).map(([k,v])=>[k,v.split(' ')]))},world:{w:W,h:H,sphere,shapes:wShapes,views:VIEW,oceans:OCEAN}})};
`;
fs.mkdirSync(path.join(__dirname,'..','geo'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'..','geo','maps.js'),out);
console.log('geo/maps.js',(out.length/1024).toFixed(0)+' KB','states',usShapes.length,'countries',wShapes.length,'quizzed',wShapes.filter(s=>s.q).length,'small US',usShapes.filter(s=>s.small).map(s=>s.id).join(','),'small world',wShapes.filter(s=>s.small).length);
