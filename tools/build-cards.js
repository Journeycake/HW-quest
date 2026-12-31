/* Builds geo/cards.js from tools/cards/*.js and checks every card.
   Run: node tools/build-cards.js   (exits 1 on an error; prints warnings for names that have no card yet) */
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'cards'),root=path.join(__dirname,'..');
const W=require(path.join(dir,'words.js')),C={};
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='words.js').sort()){const m=require(path.join(dir,f));for(const [id,c] of Object.entries(m)){if(C[id])throw new Error('duplicate card '+id);C[id]=c}}
const errs=[],warns=[],missing=new Map();
const hist=new Set();for(const f of fs.readdirSync(path.join(root,'geo/hist'))){if(f==='index.json')continue;const j=JSON.parse(fs.readFileSync(path.join(root,'geo/hist',f)));for(const g of Object.values(j.objects)[0].geometries)if(g.properties.n)hist.add(g.properties.n)}
global.window={};require(path.join(root,'geo/maps.js'));const today=new Set(window.GEO.world.shapes.map(s=>s.n));
const TABS={topic:['ov','tl','nb','why'],civ:['ov','tl','nb','why'],people:['ov','tl','nb','why'],person:['who','did','where'],dispute:['ov','sides','tl','why']};
const text=(id,where,t)=>{if(typeof t!=='string'||!t.trim())return errs.push(`${id} ${where}: empty text`);
  for(const m of t.matchAll(/\[\[([\w-]+)(?:\|[^\]]+)?\]\]/g))if(!C[m[1]]){missing.set(m[1],(missing.get(m[1])||0)+1)}
  for(const m of t.matchAll(/\{([^}|]+)(?:\|[^}]+)?\}/g))if(!W[m[1].toLowerCase()])errs.push(`${id} ${where}: no word "${m[1]}"`);
  if(/\[\[[^\]]*$|\{[^}]*$/.test(t))errs.push(`${id} ${where}: unclosed markup`)};
const pair=(id,where,b)=>{if(!Array.isArray(b)||b.length!==2)return errs.push(`${id} ${where}: needs [3–5 text, 6–12 text]`);text(id,where+' (3–5)',b[0]);text(id,where+' (6–12)',b[1])};
for(const [id,c] of Object.entries(C)){
  if(!c.n||!TABS[c.k])errs.push(`${id}: needs a name and a kind`);
  if(!c.src?.length)errs.push(`${id}: needs sources`);
  if(c.k!=='person'&&c.k!=='topic'&&!(c.m||[]).length)errs.push(`${id}: needs map names`);
  for(const n of c.m||[])if(!(c.k==='dispute'?today:hist).has(n))errs.push(`${id}: map name "${n}" is not on the ${c.k==='dispute'?"today's":'historical'} maps`);
  if(!Array.isArray(c.c)||c.c.length!==2)errs.push(`${id}: needs a [lon,lat] center`);
  if(c.k!=='dispute'&&!Array.isArray(c.y))errs.push(`${id}: needs years`);
  for(const t of TABS[c.k]||[]){const v=c[t];if(!Array.isArray(v)||!v.length){errs.push(`${id}: empty tab ${t}`);continue}if(v.length>4)errs.push(`${id}: tab ${t} has ${v.length} bullets (max 4)`);
    v.forEach((b,i)=>{if(t==='tl'){if(!Number.isFinite(b[0]))errs.push(`${id} tl ${i}: year`);pair(id,`tl ${i}`,b[1])}
      else if(t==='nb'){if(!Number.isFinite(b[0])||!b[2])errs.push(`${id} nb ${i}: year and relation`);if(b[1]&&!C[b[1]])missing.set(b[1],(missing.get(b[1])||0)+1);pair(id,`nb ${i}`,b[3])}
      else if(t==='sides'){if(!b[0])errs.push(`${id} sides ${i}: party`);pair(id,`sides ${i}`,b[1])}
      else pair(id,`${t} ${i}`,b)})}
  for(const r of c.rel||[])if(!C[r])errs.push(`${id}: related card ${r} is missing`);
  if(c.k==='civ'||c.k==='people'||c.k==='topic'){const tl=c.tl.map(x=>x[0]);if(tl.some((y,i)=>i&&y<tl[i-1]))errs.push(`${id}: timeline out of order`)}}
for(const [w,v] of Object.entries(W))if(!Array.isArray(v)||v.length<2||!v[0]||!v[1])errs.push(`word ${w}: needs two meanings`);
/* the same map name must not pick two cards for the same years */
const by=new Map();for(const [id,c] of Object.entries(C))if(c.k!=='person')for(const n of c.m||[])(by.get(n)||by.set(n,[]).get(n)).push(id);
for(const [n,ids] of by)if(ids.length>1)warns.push(`map name "${n}" is on ${ids.join(', ')}`);
if(missing.size)warns.push('names with no card yet (shown as plain text): '+[...missing.keys()].sort().join(', '));
/* Read more: longer paragraphs from tools/cards-more/*.js, written to geo/more.js. 2 to 10 parts per card, each at two reading levels and naming two sources from different sites. nationsencyclopedia.com counts as encyclopedia.com, because their country pages share one text. */
const NOCOUNT=/wikipedia|wikiwand|kiddle|grokipedia|infogalactic|alchetron|fandom|newworldencyclopedia/;
const M={},mdir=path.join(__dirname,'cards-more');let parts=0;
for(const f of fs.readdirSync(mdir).filter(f=>f.endsWith('.js')).sort())for(const [id,m] of Object.entries(require(path.join(mdir,f)))){
  if(M[id])errs.push(`more ${id}: written twice`);M[id]=m;const c=C[id];if(!c){errs.push(`more ${id}: no such card`);continue}
  if(!Array.isArray(m.p)||m.p.length<2||m.p.length>10)errs.push(`more ${id}: needs 2 to 10 parts`);
  const host=i=>{try{return new URL(m.src[i][1]).hostname.toLowerCase().replace(/^(www|en)\./,'').replace(/^nationsencyclopedia\.com$/,'encyclopedia.com')}catch(e){errs.push(`more ${id}: source ${i} needs a title and a web address`);return ''}};
  m.src.forEach((s,i)=>{host(i);if(!m.p.some(x=>x.s.includes(i)))errs.push(`more ${id}: source ${i} is never used`)});
  m.p.forEach((x,i)=>{if(!x.h)errs.push(`more ${id} ${i}: heading`);pair(id,`more ${i}`,x.t);if(new Set(x.s.map(host).filter(h=>!NOCOUNT.test(h))).size<2)errs.push(`more ${id} ${i}: needs two sources from different sites, not counting Wikipedia or its copies`);
    for(const t of x.t)for(const l of t.matchAll(/\[\[([\w-]+)/g))if(!C[l[1]])errs.push(`more ${id} ${i}: no card ${l[1]}`)});
  c.mo=m.p.length;if(m.hh){if(c.hh)errs.push(`more ${id}: the card is already tagged hard history`);c.mhh=m.hh}parts+=m.p.length;delete m.hh}
const kinds={};for(const c of Object.values(C))kinds[c.k]=(kinds[c.k]||0)+1;
console.log(`${Object.keys(C).length} cards`,kinds,`${Object.keys(W).length} words`);
warns.forEach(w=>console.log('warn:',w));
if(errs.length){errs.forEach(e=>console.log('ERROR:',e));process.exit(1)}
const out=`/* HW-quest Geography place cards. Built by tools/build-cards.js from tools/cards/. Written for kids at two reading levels; see geo/SOURCES.md. */\nwindow.GEOCARDS=${JSON.stringify({v:1,W,C})};\n`;
fs.writeFileSync(path.join(root,'geo/cards.js'),out);console.log('wrote geo/cards.js',(out.length/1024).toFixed(0)+' KB');
const mout=`/* HW-quest Geography place cards: Read more paragraphs. Built by tools/build-cards.js from tools/cards-more/. See geo/SOURCES.md. */\nwindow.GEOMORE=${JSON.stringify(M)};\n`;
fs.writeFileSync(path.join(root,'geo/more.js'),mout);console.log('wrote geo/more.js',(mout.length/1024).toFixed(0)+' KB,',Object.keys(M).length,'cards,',parts,'parts');
