// Checks every Common Core standard from K–8 and Algebra 1 against the guides' `cc` tags,
// and lists which high-school standards beyond Algebra 1 the guides touch.
// Run: node tools/standards-audit.js            (prints a summary)
//      node tools/standards-audit.js --md       (rewrites math/COVERAGE.md)
const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'..');
for(const f of ['engine','library','library2'])require(path.join(R,'math',f+'.js'));
const M=globalThis.HWQMath;const DB=JSON.parse(fs.readFileSync(path.join(R,'math/standards.json'),'utf8'));
const byId=new Map(DB.standards.map(s=>[s.id,s]));
// Algebra 1 as listed in the Common Core Appendix A course (high-school standards only), at the level of detail Appendix A gives.
const ALG1=['N-Q.A.1','N-Q.A.2','N-Q.A.3','N-RN.B.3','A-SSE.A.1','A-SSE.A.2','A-SSE.B.3','A-CED.A.1','A-CED.A.2','A-CED.A.3','A-CED.A.4','A-REI.A.1','A-REI.B.3','A-REI.B.4','A-REI.C.5','A-REI.C.6','A-REI.D.10','A-REI.D.11','A-REI.D.12','A-APR.A.1','A-APR.B.3','F-IF.A.1','F-IF.A.2','F-IF.A.3','F-IF.B.4','F-IF.B.5','F-IF.B.6','F-IF.C.7a','F-IF.C.7b','F-IF.C.8a','F-IF.C.9','F-BF.A.1a','F-BF.B.3','F-LE.A.1','F-LE.A.2','F-LE.A.3','F-LE.B.5','S-ID.A.1','S-ID.A.2','S-ID.A.3','S-ID.B.5','S-ID.B.6','S-ID.C.7','S-ID.C.8','S-ID.C.9'];
// standards that ask students to explain or justify: the guides show the reasoning, but the app cannot check an explanation
const EXPLAIN={'2.NBT.B.9':['add-regroup','sub-regroup']};
const cited=new Map();for(const c of M.CARDS)for(const k of c.cc)(cited.get(k)||cited.set(k,[]).get(k)).push(c.id);
const unknown=[...cited.keys()].filter(k=>!byId.has(k));
function status(id){const s=byId.get(id);if(cited.has(id))return{st:'covered',by:cited.get(id)};
  const kids=(s.children||[]).filter(k=>byId.has(k)),hit=kids.filter(k=>cited.has(k));
  if(kids.length&&hit.length===kids.length)return{st:'covered',by:[...new Set(hit.flatMap(k=>cited.get(k)))]};
  if(EXPLAIN[id])return{st:'partly',by:EXPLAIN[id],note:'asks for an explanation; the guides show the reasoning but cannot check one'};
  if(hit.length)return{st:'partly',by:[...new Set(hit.flatMap(k=>cited.get(k)))],note:'missing parts '+kids.filter(k=>!cited.has(k)).join(', ')};
  return{st:'missing',by:[]}}
const K8=DB.standards.filter(s=>s.level==='Standard'&&/^[K1-8]\./.test(s.id)).map(s=>s.id);
const scope=[...K8,...ALG1],res=scope.map(id=>({id,...status(id)}));
const grade=id=>/^[K1-8]\./.test(id)?id.split('.')[0]:'Algebra 1';
const groups=[...new Set(scope.map(grade))];
const tally=g=>{const r=res.filter(x=>grade(x.id)===g);return{n:r.length,c:r.filter(x=>x.st==='covered').length,p:r.filter(x=>x.st==='partly').length,m:r.filter(x=>x.st==='missing').length}};
const beyond=[...cited.keys()].filter(k=>/^[A-Z]-/.test(k)&&!ALG1.some(a=>k===a||k.startsWith(a)||a.startsWith(k))).sort();
const beyondDomains={};for(const k of beyond){const d=k.split('.')[0];(beyondDomains[d]=beyondDomains[d]||[]).push(k)}
module.exports={res,unknown,ALG1,EXPLAIN,tally,groups};
if(require.main===module){
  const tot={c:res.filter(x=>x.st==='covered').length,p:res.filter(x=>x.st==='partly').length,m:res.filter(x=>x.st==='missing').length};
  if(!process.argv.includes('--md')){console.log(`${scope.length} standards (K–8: ${K8.length}, Algebra 1: ${ALG1.length}): ${tot.c} covered, ${tot.p} partly, ${tot.m} missing. Unknown codes in guides: ${unknown.length}`);
    for(const x of res.filter(x=>x.st!=='covered'))console.log(`  ${x.st} ${x.id}: ${byId.get(x.id)?.d?.slice(0,90)}${x.note?' ('+x.note+')':''}`);return}
  const strandN=Object.entries(M.STRANDS).map(([k,s])=>`| ${s.n} | ${M.CARDS.filter(c=>c.s===k).length} |`).join('\n');
  const md=`# Math help: what the guides cover

*This file is made by \`node tools/standards-audit.js --md\`. Do not edit it by hand.*

Math help has **${M.CARDS.length} guides**, from counting (K) to Algebra 2.

| Strand | Guides |
|---|---|
${strandN}

## Audit against the Common Core standards

Every Common Core standard for K–8 is checked against the guides' \`cc\` tags, along with every Algebra 1 standard as listed in the Common Core Appendix A course. A standard counts as covered when a guide is tagged with it, or with all of its parts.

**Result: ${tot.c} of ${scope.length} covered, ${tot.p} partly covered, ${tot.m} missing.**

| Grade | Standards | Covered | Partly | Missing |
|---|---|---|---|---|
${groups.map(g=>{const t=tally(g);return `| ${g} | ${t.n} | ${t.c} | ${t.p} | ${t.m} |`}).join('\n')}

${res.filter(x=>x.st!=='covered').length?`### Not fully covered\n\n${res.filter(x=>x.st!=='covered').map(x=>`- **${x.id}** (${x.st}): ${byId.get(x.id).d}${x.note?` *${x.note}.*`:''}${x.by.length?` Guides: ${x.by.join(', ')}.`:''}`).join('\n')}\n`:''}
## Beyond Algebra 1

These high-school standards from Geometry, Algebra 2 and Statistics are also covered by at least one guide. This is a selection of topics, not a full course.

${Object.entries(beyondDomains).map(([d,ks])=>`- **${d}**: ${ks.join(', ')}`).join('\n')}

These are **not covered**: geometry proofs and constructions (G-CO), circle theorems (G-C), trig graphs and identities, matrices, vectors, conic sections and calculus. Searching for one of these says so.

## How the guides are checked

- \`node tests/math-test.js\` generates practice problems for every guide from 400 seeds. It checks that the app accepts the right answer and rejects a wrong one, and it recomputes most answers independently from the problem itself. It also checks that every standard code a guide cites exists, and that this audit finds nothing missing outside the known list.
- \`node tests/math-ui-test.js\` runs Math help in a browser on an iPad Pro 11 screen size, in light and dark mode, and offline.
- The standards list in \`math/standards.json\` comes from Achieve the Core, through the [allenai/achieve-the-core](https://huggingface.co/datasets/allenai/achieve-the-core) dataset (ODC-BY 1.0). The Algebra 1 list follows Common Core Appendix A.
`;fs.writeFileSync(path.join(R,'math/COVERAGE.md'),md);console.log('wrote math/COVERAGE.md')}
