// Checks the math word glossary (math/glossary.js) and real-life uses (math/uses.js).
// Run: node tests/glossary-test.js
global.window=global;for(const f of ['engine','library','library2','glossary','uses'])require('../math/'+f+'.js');
const M=window.HWQMath;let pass=0,fail=0;const R=[];function check(n,ok,info){R.push((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(info)));ok?pass++:fail++}
const ids=new Set(M.CARDS.map(c=>c.id)),strands=Object.keys(M.STRANDS);
check('glossary has 100+ words',M.GLOSS.length>=100,M.GLOSS.length);
check('word ids are unique',new Set(M.GLOSS.map(w=>w.id)).size===M.GLOSS.length);
check('every word links to a real guide',M.GLOSS.every(w=>ids.has(w.g)),M.GLOSS.filter(w=>!ids.has(w.g)).map(w=>w.id));
const badL=M.GLOSS.filter(w=>{const ks=Object.keys(w.L);return!ks.length||ks.some(k=>!/^[0-3]$/.test(k)||!Array.isArray(w.L[k])||w.L[k].length!==3||w.L[k].some(x=>typeof x!=='string'||x.trim().length<8))});
check('every level has a meaning, a picture and a use',!badL.length,badL.map(w=>w.id));
check('"only" names real strands',M.GLOSS.every(w=>!w.only||w.only.every(s=>strands.includes(s))));
const forms=new Map();const dup=[];for(const w of M.GLOSS)for(const f of w.f){const k=f.toLowerCase();if(forms.has(k)&&forms.get(k)!==w.id)dup.push(k);forms.set(k,w.id)}
check('no word form belongs to two entries',!dup.length,dup);
check('every guide has a real-life use and why it matters',M.CARDS.every(c=>Array.isArray(M.USES[c.id])&&M.USES[c.id].length===2&&M.USES[c.id].every(x=>x.length>10)),M.CARDS.filter(c=>!M.USES[c.id]).map(c=>c.id));
check('no uses for guides that do not exist',Object.keys(M.USES).every(k=>ids.has(k)));
// level picking
const w=M.term('quotient');
check('a K–2 student gets the lowest level a word has',M.termLevel(w,0)===1);
check('a 6–8 student gets the 6–8 level',M.termLevel(w,2)===2);
check('a high school student gets the nearest lower level',M.termLevel(w,3)===2);
check('Algebra 2 maps to the high school level',M.bandLevel(4)===3&&M.bandLevel(0)===0);
// marking words in text
const h=M.markTerms('Divide by the divisor. The divisor &amp; the quotient.','A');
check('marks words as buttons',/data-w="divisor"/.test(h)&&/data-w="quotient"/.test(h),h);
check('marks each word once per block',(h.match(/data-w="divisor"/g)||[]).length===1,h);
check('keeps HTML entities intact',h.includes('&amp;'),h);
check('never marks inside a tag',!/<[^>]*<button/.test(M.markTerms('<b title="sum">x</b> sum','A')));
check('does not mark part of a word (summer, prime-time is fine, "sums" counts)',!/data-w/.test(M.markTerms('summer','A'))&&/data-w="sum"/.test(M.markTerms('two sums','A')));
check('"mean" is only marked in statistics',!/data-w/.test(M.markTerms('what does it mean','E'))&&/data-w="mean"/.test(M.markTerms('find the mean','S')));
check('longer phrases win ("square root" over "root")',/data-w="square-root"/.test(M.markTerms('take the square root','A')));
check('is case-insensitive and keeps the original case',/>Quotient</.test(M.markTerms('Quotient first','A')));
// every guide's text marks cleanly
let bad=[];for(const c of M.CARDS){const txt=[...(c.steps||[]),...(c.methods||[]).flatMap(m=>m.steps),...(c.mistakes||[])];
 for(const t of txt){const e=t.replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));const o=M.markTerms(e,c.s);if(o.replace(/<button[^>]*>|<\/button>/g,'')!==e)bad.push(c.id)}}
check('marking never changes the guide text itself',!bad.length,bad.slice(0,5));
check('search finds a word from a question',M.findTerm('What does slope mean?')?.id==='slope'&&M.findTerm('what is a prime number')?.id==='prime'&&!M.findTerm('sum it'));
console.log(R.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
