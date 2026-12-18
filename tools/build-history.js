/* Builds history/lessons.js from tools/history/*.js and checks every lesson.
   Run: node tools/build-history.js   (exits 1 on an error)
   A lesson: {n title, w date line, era, reg region, y [from,to], cards [place card ids], hh? hard-history text,
     q [3–5, 6–12] big question, steps [{t title, b [[3–5, 6–12], …] up to 4}], tl [[year,[3–5,6–12]], …] up to 8,
     views [[label,[3–5,6–12]], …] up to 4, words [[word,[3–5,6–12]], …], check [[[q35,q612],[a35,a612]], …] 3–5,
     src [...], more [...] places to find primary sources}
   Text markup: [[cardId]] or [[cardId|label]] links to a Geography place card. */
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'history'),root=path.join(__dirname,'..');
global.window={};require(path.join(root,'geo/cards.js'));const C=window.GEOCARDS.C;
const L={};for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort()){const m=require(path.join(dir,f));for(const [id,l] of Object.entries(m)){if(L[id])throw new Error('duplicate lesson '+id);L[id]=l}}
const errs=[],ERAS=['Ancient','Medieval','Early modern','Modern'];
const text=(id,w,t)=>{if(typeof t!=='string'||!t.trim())return errs.push(`${id} ${w}: empty text`);
  for(const m of t.matchAll(/\[\[([\w-]+)(?:\|[^\]]+)?\]\]/g))if(!C[m[1]])errs.push(`${id} ${w}: no place card "${m[1]}"`);
  if(/\[\[[^\]]*$/.test(t)||/\{|\}/.test(t))errs.push(`${id} ${w}: bad markup`)};
const pair=(id,w,b)=>{if(!Array.isArray(b)||b.length!==2)return errs.push(`${id} ${w}: needs [3–5 text, 6–12 text]`);text(id,w+' (3–5)',b[0]);text(id,w+' (6–12)',b[1])};
for(const [id,l] of Object.entries(L)){
  if(!l.n||!l.w||!ERAS.includes(l.era)||!l.reg)errs.push(`${id}: needs n, w, era (${ERAS.join('/')}) and reg`);
  if(!Array.isArray(l.y)||l.y.length!==2)errs.push(`${id}: needs years`);
  if(!l.cards?.length)errs.push(`${id}: needs linked place cards`);for(const c of l.cards||[])if(!C[c])errs.push(`${id}: place card ${c} is missing`);
  pair(id,'question',l.q);
  if(!(l.steps?.length>=3))errs.push(`${id}: needs at least 3 steps`);
  (l.steps||[]).forEach((s,i)=>{if(!s.t)errs.push(`${id} step ${i}: title`);if(!s.b?.length||s.b.length>4)errs.push(`${id} step ${i}: 1–4 bullets`);(s.b||[]).forEach((b,j)=>pair(id,`step ${i}.${j}`,b))});
  if(!(l.tl?.length>=3)||l.tl.length>8)errs.push(`${id}: timeline needs 3–8 entries`);
  (l.tl||[]).forEach((x,i)=>{if(!Number.isFinite(x[0]))errs.push(`${id} tl ${i}: year`);if(i&&x[0]<l.tl[i-1][0])errs.push(`${id}: timeline out of order`);pair(id,`tl ${i}`,x[1])});
  if(!(l.views?.length>=2)||l.views.length>4)errs.push(`${id}: needs 2–4 viewpoints`);(l.views||[]).forEach((v,i)=>{if(!v[0])errs.push(`${id} view ${i}: label`);pair(id,`view ${i}`,v[1])});
  (l.words||[]).forEach((v,i)=>{if(!v[0])errs.push(`${id} word ${i}`);pair(id,`word ${i}`,v[1])});
  if(!(l.check?.length>=3)||l.check.length>5)errs.push(`${id}: needs 3–5 check questions`);(l.check||[]).forEach((v,i)=>{pair(id,`check ${i} q`,v[0]);pair(id,`check ${i} a`,v[1])});
  if(!l.src?.length)errs.push(`${id}: needs sources`)}
console.log(`${Object.keys(L).length} lessons`);
if(errs.length){errs.forEach(e=>console.log('ERROR:',e));process.exit(1)}
fs.mkdirSync(path.join(root,'history'),{recursive:true});
const out=`/* HW-quest History lessons. Built by tools/build-history.js from tools/history/. Written for kids at two reading levels; see geo/SOURCES.md. */\nwindow.HISTORY=${JSON.stringify({v:1,L})};\n`;
fs.writeFileSync(path.join(root,'history/lessons.js'),out);console.log('wrote history/lessons.js',(out.length/1024).toFixed(0)+' KB');
