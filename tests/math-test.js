/* Unit tests for the Math tab's library and engine. Run: node tests/math-test.js
   Every practice generator is run with many seeds. Each answer is checked three ways:
   1. the app's own checker accepts the canonical answer;
   2. an independent evaluation (plain JavaScript) of the problem's machine form agrees with it;
   3. a wrong answer is rejected. */
const path=require('path');
require(path.join(__dirname,'..','math','engine.js'));require(path.join(__dirname,'..','math','library.js'));require(path.join(__dirname,'..','math','library2.js'));require(path.join(__dirname,'..','math','examples.js'));
const M=globalThis.HWQMath;
let pass=0,fail=0;const fails=[];
function ok(name,cond,info){if(cond)pass++;else{fail++;if(fails.length<60)fails.push('FAIL '+name+(info!==undefined?'  -> '+JSON.stringify(info).slice(0,300):''))}}
const SEEDS=+process.env.SEEDS||400;

/* ---------- independent evaluator (JavaScript, not the app's parser) ---------- */
function js(expr,vars){const src=expr.replace(/\^/g,'**').replace(/(?<!\.)abs\(/g,'Math.abs(').replace(/(?<!\.)sqrt\(/g,'Math.sqrt(');
  return Function(...Object.keys(vars),'return ('+src+')')(...Object.values(vars))}
const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(b));
function canon(a){switch(a.k){case'num':return a.ratio?`${Math.round(a.v*1e6)}:1000000`:String(a.v);
  case'cplx':return `${a.v[0]} ${a.v[1]<0?'-':'+'} ${Math.abs(a.v[1])}i`;case'choice':return a.v;case'expr':return a.v;case'line':return 'y = '+a.v;case'pair':return `(${a.v[0]}, ${a.v[1]})`;case'set':return a.v.join(', ');
  case'rem':return a.r?`${a.q} R ${a.r}`:String(a.q);case'sci':{const e=Math.floor(Math.log10(Math.abs(a.v)));return `${+(a.v/10**e).toFixed(10)} × 10^${e}`}
  case'ineq':{const v=a.v;if(Number.isFinite(v.lo)&&Number.isFinite(v.hi))return `${v.lo} ${v.loInc?'<=':'<'} x ${v.hiInc?'<=':'<'} ${v.hi}`;return Number.isFinite(v.lo)?`x ${v.loInc?'>=':'>'} ${v.lo}`:`x ${v.hiInc?'<=':'<'} ${v.hi}`}}}
/* a canonical answer in the form the check asks for (simplest fraction, mixed number, ratio …) */
function formatted(a){if(a.k!=='num')return canon(a);const v=a.v;
  const asFrac=()=>{for(let d=1;d<=10000;d++){const n=Math.round(v*d);if(Math.abs(n/d-v)<1e-9){return [n,d]}}return null};
  if(a.ratio){const [n,d]=asFrac();return `${n}:${d}`}
  if(a.form==='mixed'){const [n,d]=asFrac();if(d===1)return String(n);return `${Math.trunc(n/d)} ${Math.abs(n%d)}/${d}`}
  if(a.form==='improper'||a.frac||a.simplest){const f=asFrac();if(f&&f[1]!==1)return `${f[0]}/${f[1]}`}
  return String(v)}
const OPF={'<':(a,b)=>a<b,'>':(a,b)=>a>b,'≤':(a,b)=>a<=b,'≥':(a,b)=>a>=b};
const inIv=(x,v)=>(x>v.lo||(v.loInc&&x===v.lo))&&(x<v.hi||(v.hiInc&&x===v.hi));
function independent(p,card){const s=p.src||'',a=p.a;if(!s)return null;
  if(s.startsWith('pair:')){const v=Function('return '+s.slice(5))();return near(v[0],a.v[0])&&near(v[1],a.v[1])}
  if(s.startsWith('cplx:')){const v=Function('return '+s.slice(5))();return near(v[0],a.v[0])&&near(v[1],a.v[1])}
  if(s.startsWith('choice:')){return String(Function('return '+s.slice(7))())===String(a.v)}
  if(s.startsWith('eq:')){const [L,R]=s.slice(3).split('=');return near(js(L,{x:a.v}),js(R,{x:a.v}),1e-9)}
  if(s.startsWith('set:')){const [L,R]=s.slice(4).split('=');return a.v.every(x=>near(js(L,{x}),js(R,{x}),1e-6))&&new Set(a.v.map(x=>x.toFixed(6))).size>=1}
  if(s.startsWith('sys:')){return s.slice(4).split(';').every(e=>{const [L,R]=e.split('=');const env={x:a.v[0],y:a.v[1]};return near(L.trim()==='y'?a.v[1]:js(L,env),js(R,env),1e-9)})}
  if(s.startsWith('ineq:')){const m=s.slice(5).match(/^(.*?)(<|>|≤|≥)(.*)$/);for(let x=-30;x<=30;x+=.25){if(OPF[m[2]](js(m[1],{x}),js(m[3],{x}))!==inIv(x,a.v))return false}return true}
  if(s.startsWith('ineq3:')){const m=s.slice(6).match(/^(.*?)(<|≤)(.*?)(<|≤)(.*)$/);for(let x=-30;x<=30;x+=.25){const mid=js(m[3],{x});if((OPF[m[2]](js(m[1],{x}),mid)&&OPF[m[4]](mid,js(m[5],{x})))!==inIv(x,a.v))return false}return true}
  if(s.startsWith('expr:')){const e=s.slice(5);try{return M.equiv(M.parseExpr(e),M.parseExpr(a.v))}catch(err){return false}}
  if(a.k==='num')return a.tol?Math.abs(js(s,{})-a.v)<=a.tol:near(js(s,{}),a.v,1e-9);
  if(a.k==='rem'){const [x,d]=s.split('/').map(Number);return Math.floor(x/d)===a.q&&x%d===a.r}
  if(a.k==='sci')return near(js(s,{}),a.v,1e-9);
  return null}
function wrong(a){switch(a.k){case'num':return String(a.v+1+(a.tol||0)*3);case'cplx':return `${a.v[0]+1} + ${a.v[1]}i`;case'choice':return a.opts.find(o=>o!==a.v)||'zzz';case'expr':return a.v+'+1';case'line':return 'y = '+a.v+'+1';
  case'pair':return `(${a.v[0]+1}, ${a.v[1]})`;case'set':return a.v.map(x=>x+1).join(', ');case'rem':return `${a.q+1} R ${a.r}`;case'sci':return `${a.v*10}`;case'ineq':{const v={...a.v};if(Number.isFinite(v.lo))v.lo+=1;else v.hi+=1;return canon({k:'ineq',v})}}}

/* ---------- 1. card structure ---------- */
const ids=new Set();
for(const c of M.CARDS){ok(`unique id ${c.id}`,!ids.has(c.id));ids.add(c.id);
  ok(`${c.id}: strand`,!!M.STRANDS[c.s]);ok(`${c.id}: grades`,Array.isArray(c.g)&&c.g[0]>=0&&c.g[1]<=10&&c.g[0]<=c.g[1],c.g);
  ok(`${c.id}: title`,typeof c.t==='string'&&c.t.length>3);
  ok(`${c.id}: steps or methods`,(c.steps&&c.steps.length>=2)||(c.methods&&c.methods.length>=2&&c.methods.every(m=>m.steps.length>=2)));
  ok(`${c.id}: mistakes`,c.mistakes&&c.mistakes.length>=1);ok(`${c.id}: words`,c.words&&c.words.length>=1&&c.words.every(w=>w.length===2));
  ok(`${c.id}: search words`,c.aka&&c.aka.length>=2);ok(`${c.id}: see-as`,c.see&&c.see.length>=1);
  ok(`${c.id}: standards`,c.cc&&c.cc.length>=1);ok(`${c.id}: generator`,typeof c.gen==='function')}
for(const c of M.CARDS)for(const p of c.pre||[])ok(`${c.id}: prerequisite ${p} exists`,ids.has(p));
/* prerequisites never form a loop */
{const seen={};const visit=(id,stack)=>{if(stack.includes(id))return false;const c=M.CARDS.find(x=>x.id===id);return (c.pre||[]).every(p=>visit(p,[...stack,id]))};for(const c of M.CARDS)ok(`${c.id}: no prerequisite loop`,visit(c.id,[]))}

/* ---------- 2. every generator, many seeds ---------- */
const bad=/NaN|undefined|Infinity|\[object|null/;
for(const c of M.CARDS){let indep=0;
  for(let s=1;s<=SEEDS;s++){let p;try{p=M.problem(c,s*2654435761>>>0)}catch(e){ok(`${c.id} seed ${s}: generator runs`,false,String(e));continue}
    const text=[p.q,...p.steps].join(' | ');
    if(!(typeof p.q==='string'&&p.q.length&&Array.isArray(p.steps)&&p.steps.length)){ok(`${c.id} seed ${s}: shape`,false,p);continue}
    if(bad.test(text)){ok(`${c.id} seed ${s}: no NaN/undefined in text`,false,text);continue}
    if(/\d-\d|[ (]-\d/.test(p.q.replace(/\d+-\d+-\d+/g,''))&&!/\^/.test(p.q)){ok(`${c.id} seed ${s}: uses − for negatives in the question`,false,p.q);continue}
    const r=M.check(p.a,formatted(p.a));if(!r.ok){ok(`${c.id} seed ${s}: canonical answer accepted`,false,{q:p.q,a:p.a,sent:formatted(p.a),msg:r.msg});continue}
    const w=M.check(p.a,wrong(p.a));if(w.ok){ok(`${c.id} seed ${s}: wrong answer rejected`,false,{q:p.q,a:p.a,sent:wrong(p.a)});continue}
    const iv=independent(p,c);if(iv===false){ok(`${c.id} seed ${s}: independent check`,false,{q:p.q,src:p.src,a:p.a});continue}if(iv)indep++;
    if(p.a.k==='choice'&&!p.a.opts.includes(p.a.v)){ok(`${c.id}: choice in options`,false,p.a);continue}
    if(p.a.k==='set'&&p.a.v.some(x=>!Number.isFinite(x))){ok(`${c.id}: finite set`,false,p.a);continue}
    pass++}
  ok(`${c.id}: worked example (seed 7) builds`,!!M.problem(c,7).q);
  c._indep=indep}
const noIndep=M.CARDS.filter(c=>!c._indep).map(c=>c.id);
console.log(`Cards with no machine-checkable form (checked by the app's checker only): ${noIndep.join(', ')||'none'}`);
ok('at least 85% of cards have an independent check',noIndep.length<=M.CARDS.length*.15,noIndep);

/* ---------- 2b. every extra problem form (math/examples.js), many seeds ---------- */
for(const c of M.CARDS){const fs=M.forms(c);ok(`${c.id}: at least 3 problem forms or shapes`,fs.length>=3||new Set(M.examples(c,3).map(p=>p.q.replace(/−?\d+(\.\d+)?/g,'#'))).size>=3,fs.map(f=>f.f));
  const ex=M.examples(c,3);ok(`${c.id}: 3 different worked examples`,ex.length===3&&new Set(ex.map(p=>p.q)).size===3,ex.map(p=>p.q));
  const more=M.examples(c,1,3);ok(`${c.id}: "another example" gives a new one`,more.length===1&&!ex.some(p=>p.q===more[0].q),more.map(p=>p.q));
  fs.forEach((fm,i)=>{if(fm.base)return;let made=0;
    for(let s=1;s<=Math.min(SEEDS,150);s++){const p=M.formProblem(c,i,s*2654435761>>>0);if(!p)continue;made++;
      const text=[p.q,...p.steps].join(' | ');
      if(!(typeof p.q==='string'&&p.q.length&&Array.isArray(p.steps)&&p.steps.length>=2)){ok(`${c.id}/${fm.f} seed ${s}: shape`,false,p);continue}
      if(bad.test(text)){ok(`${c.id}/${fm.f} seed ${s}: no NaN/undefined in text`,false,text);continue}
      if(/(^|[ (,:])-\d/.test(p.q)&&!/\^/.test(p.q)){ok(`${c.id}/${fm.f} seed ${s}: uses − for negatives`,false,p.q);continue}
      const r=M.check(p.a,formatted(p.a));if(!r.ok){ok(`${c.id}/${fm.f} seed ${s}: canonical answer accepted`,false,{q:p.q,a:p.a,sent:formatted(p.a),msg:r.msg});continue}
      const w=M.check(p.a,wrong(p.a));if(w.ok){ok(`${c.id}/${fm.f} seed ${s}: wrong answer rejected`,false,{q:p.q,a:p.a});continue}
      if(p.a.k==='choice'&&!p.a.opts.includes(p.a.v)){ok(`${c.id}/${fm.f}: choice in options`,false,p.a);continue}
      const iv=independent(p,c);if(iv===false){ok(`${c.id}/${fm.f} seed ${s}: independent check`,false,{q:p.q,src:p.src,a:p.a});continue}
      pass++}
    ok(`${c.id}/${fm.f}: form makes problems`,made>=100,made)})}

/* ---------- 3. answer checker edge cases ---------- */
const C=(spec,s)=>M.check(spec,s).ok;
ok('fraction for decimal answer',C({k:'num',v:.75},'3/4'));ok('decimal for fraction answer',C({k:'num',v:.75},'0.75'));
ok('mixed number',C({k:'num',v:2.5},'2 1/2'));ok('negative mixed',C({k:'num',v:-2.5},'-2 1/2'));ok('unicode minus',C({k:'num',v:-4},'−4'));
ok('x = prefix',C({k:'num',v:7},'x = 7'));ok('unit word',C({k:'num',v:12},'12 miles'));ok('dollars',C({k:'num',v:45},'$45.00'));ok('commas',C({k:'num',v:16000},'16,000'));
ok('percent with sign',C({k:'num',v:25,pct:true},'25%'));ok('percent without sign',C({k:'num',v:25,pct:true},'25'));
ok('ratio needs colon',!C({k:'num',v:2/3,ratio:true,simplest:true},'0.667'));ok('ratio simplest',C({k:'num',v:2/3,ratio:true,simplest:true},'2:3'));ok('ratio not simplest',!C({k:'num',v:2/3,ratio:true,simplest:true},'4:6'));
ok('simplest needed',!C({k:'num',v:.75,frac:true,simplest:true},'6/8'));ok('fraction needed',!C({k:'num',v:.75,frac:true},'0.75'));
ok('mixed form needed',!C({k:'num',v:3.4,form:'mixed'},'17/5'));ok('mixed form ok',C({k:'num',v:3.4,form:'mixed'},'3 2/5'));ok('improper ok',C({k:'num',v:2.75,form:'improper'},'11/4'));
ok('sign slip message',/sign/.test(M.check({k:'num',v:5},'-5').msg));
ok('factored form required',!C({k:'expr',v:'(x+2)(x+3)',form:'factored'},'x^2+5x+6'));ok('factored any order',C({k:'expr',v:'(x+2)(x+3)',form:'factored'},'(x + 3)(x + 2)'));
ok('expanded required',!C({k:'expr',v:'3x+12',form:'expanded'},'3(x+4)'));ok('implicit multiplication',C({k:'expr',v:'2x^2+x-10',form:'expanded'},'2x² + x − 10'));
ok('like terms not combined',!C({k:'expr',v:'5x+4',form:'terms'},'3x+2x+4'));ok('mono',!C({k:'expr',v:'x^7',form:'mono'},'x^3*x^4'));ok('mono ok',C({k:'expr',v:'x^7',form:'mono'},'x^7'));
ok('radical simplest',!C({k:'expr',v:'6*sqrt(2)',form:'radical'},'2√18'));ok('radical ok',C({k:'expr',v:'6*sqrt(2)',form:'radical'},'6√2'));ok('radical sqrt word',C({k:'expr',v:'6*sqrt(2)',form:'radical'},'6sqrt(2)'));
ok('pair x=,y=',C({k:'pair',v:[2,-1]},'x = 2, y = -1'));ok('pair swapped message',/Swapped/.test(M.check({k:'pair',v:[2,5]},'(5, 2)').msg));
ok('set any order',C({k:'set',v:[3,-7]},'x = -7 or x = 3'));ok('set partial message',/more/.test(M.check({k:'set',v:[3,-7]},'3').msg));
ok('set exact expression',C({k:'set',v:[(-3+Math.sqrt(5))/2,(-3-Math.sqrt(5))/2],tol:.006},'(-3+√5)/2, (-3-√5)/2'));
ok('ineq',C({k:'ineq',v:{lo:4,loInc:true,hi:Infinity,hiInc:false}},'x ≥ 4'));ok('ineq reversed',C({k:'ineq',v:{lo:4,loInc:true,hi:Infinity,hiInc:false}},'4 <= x'));
ok('ineq flip message',/wrong way/.test(M.check({k:'ineq',v:{lo:4,loInc:true,hi:Infinity,hiInc:false}},'x <= 4').msg));
ok('ineq compound',C({k:'ineq',v:{lo:-3,loInc:true,hi:3,hiInc:false}},'-3 <= x < 3'));
ok('remainder',C({k:'rem',q:12,r:3,d:4},'12 R 3'));ok('remainder words',C({k:'rem',q:12,r:3,d:4},'12 remainder 3'));ok('remainder too big',/smaller/.test(M.check({k:'rem',q:12,r:3,d:4},'11 R 7').msg));
ok('sci',C({k:'sci',v:45000},'4.5 × 10^4'));ok('sci not normalized',!C({k:'sci',v:45000},'45 × 10^3'));
ok('line',C({k:'line',v:'2*x+(4)'},'y = 2x + 4'));ok('line wrong',!C({k:'line',v:'2*x+(4)'},'y = 4x + 2'));
ok('empty answer',!C({k:'num',v:1},''));ok('garbage',!C({k:'expr',v:'x'},'x$$'));

/* ---------- 4. recognizer: typed problems open the right card ---------- */
const REC=[['3/5 = x/20','proportion-missing'],['2/7 = 8/x','proportion-missing'],['3x + 5 = 20','two-step'],['x + 7 = 15','one-step-add'],['4x = 28','one-step-mult'],
  ['5x + 3 = 2x + 18','vars-both-sides'],['3(x - 2) + 4 = 19','multi-step'],['x/3 + 2 = 6','fractions-in-equations'],['2x - 5 > 7','two-step-ineq'],['-3 < 2x + 1 <= 7','compound-ineq'],
  ['|x - 3| = 5','abs-value-eq'],['x^2 + 5x + 6 = 0','quadratic-factoring'],['x^2 = 49','quadratic-sqrt'],['x^2 + 7x + 12','factor-trinomial'],['2x^2 + 7x + 3','factor-trinomial-a'],
  ['x^2 - 49','factor-diff-squares'],['(x + 3)(x - 5)','polynomials-mult'],['3(x + 4)','distributive'],['3x + 5 + 2x - 1','combine-like-terms'],['y = 2x + 1 and 3x + y = 16','systems-substitution'],
  ['y = -2x + 5','slope-intercept'],['(2, 3) and (6, 11)','slope-two-points'],['f(x) = 2x^2 - 3','functions'],['x^3 * x^4','exponent-rules'],['3^4','exponents'],['√72','radicals-simplify'],['√144','square-roots'],
  ['4.5 x 10^4','sci-notation'],['35% of 80','percent-of'],['12 is what percent of 48','find-percent'],['2/3 + 1/4','add-unlike'],['2 1/4 / 3/8','div-fractions'],['2 1/4/3/8','div-fractions'],['divide 2 1/4 by 3/8','div-fractions'],['2 1/4 divided by 3/8','div-fractions'],['3/8 + 2/8','add-like'],['3/4 × 2/5','mult-fractions'],['3/4 ÷ 2/5','div-fractions'],
  ['2 1/3 + 1 3/4','add-mixed'],['18/24','simplify-fractions'],['-7 + 3','integers-add'],['-6 × 4','integers-mult'],['3.75 + 12.6','add-decimals'],['2.4 × 0.35','mult-decimals'],['7.2 ÷ 0.3','div-decimals'],
  ['736 ÷ 4','long-div'],['864 ÷ 24','long-div-2'],['46 × 37','mult-2digit'],['347 × 6','mult-1digit'],['47 + 38','add-regroup'],['72 - 38','sub-regroup'],['400 - 167','sub-zeros'],['8 + 5','make-ten'],
  ['3 + 4 × 5','order-ops'],['3 + ? = 8','missing-number'],['Solve 2x + 3y = 12 for y','literal-equations'],['3:5','ratio-meaning']];
for(const [q,id] of REC){const r=M.recognize(q);ok(`recognize "${q}" -> ${id}`,r[0]?.id===id,r.map(x=>x.id))}
for(const r of REC)ok(`recognized card ${r[1]} exists`,ids.has(r[1]));

/* ---------- 5. search: everyday words, typos, synonyms ---------- */
const S=[['cross multiply','proportion-missing'],['missing number','missing-number'],['solve for x','one-step-add|two-step|one-step-mult'],['borrowing','sub-regroup|sub-zeros'],['carrying','add-regroup'],
  ['times tables','mult-facts'],['long division','long-div'],['pemdas','order-ops'],['keep change flip','div-fractions'],['reduce fractions','simplify-fractions'],['common denominator','add-unlike'],
  ['percent increase','percent-change'],['sale price','discount-tax'],['negative numbers','integers-add'],['slope','slope-two-points|slope-rate|slope-intercept'],['foil','polynomials-mult'],
  ['quadratic formula','quadratic-formula'],['factoring trinomials','factor-trinomial'],['systems of equations','systems-substitution|systems-elimination|systems-graphing'],['scientific notation','sci-notation'],
  ['fracshuns','fraction-meaning|equivalent-fractions|simplify-fractions|compare-fractions|add-like'],['divsion','div-meaning|long-div'],['multiplcation','mult-meaning|mult-facts|mult-1digit'],['equasion','two-step|one-step-add|one-step-mult|multi-step'],
  ['how many more','compare-groups'],['ratio','ratio-meaning|equivalent-ratios'],['unit rate','unit-rate'],['round to nearest ten','rounding'],['place value','place-value'],['gcf','gcf-lcm'],['lcm','gcf-lcm'],
  ['absolute value','absolute-value|abs-value-eq'],['inequalities','one-step-ineq|two-step-ineq'],['exponent rules','exponent-rules'],['square root','square-roots'],['vertex','quadratic-graphs'],
  ['convert feet to inches','unit-conversion'],['input output table','patterns-tables'],['even or odd','even-odd'],['skip count by 5','skip-count'],['word problems','ops-word-problems|word-problems-eq'],
  ['mixed numbers','mixed-numbers|add-mixed'],['bar graph','picture-bar-graphs'],['coordinate plane','coordinate-plane'],['exponential growth','exponential'],['completing the square','complete-square'],
  ['difference of squares','factor-diff-squares|special-products'],['simple interest','simple-interest'],['compare fractions','compare-fractions'],['decimals','decimals-place|add-decimals|mult-decimals|div-decimals'],
  ['sequences','sequences'],['shift graph','transformations'],['teen numbers','teen-numbers'],['count','count-objects|count-on|skip-count']];
for(const [q,want] of S){const r=M.search(q).slice(0,3).map(x=>x.c.id);ok(`search "${q}" finds ${want} in top 3`,want.split('|').some(w=>r.includes(w)),r)}
{const A=require('../tools/standards-audit.js');ok('every standard code a guide cites is a real Common Core code',!A.unknown.length,A.unknown);
 const gaps=A.res.filter(x=>x.st==='missing'||(x.st==='partly'&&!A.EXPLAIN[x.id]));ok('K–8 and Algebra 1 standards are all covered (see tools/standards-audit.js)',!gaps.length,gaps.map(x=>x.id))}
ok('a story with a number is not read as algebra',!M.recognize('split the pizza equally between 4 friends').some(r=>/combine|equation|two-step/.test(r.id)),M.recognize('split the pizza equally between 4 friends'));
{require('../math/semantic.js');const E=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'../math/embeddings.json'),'utf8'));
 ok('embeddings.json matches the guides (rebuild with tools/build-embeddings.js)',E.fp===M.sem.fingerprint(M.CARDS)&&new Set(E.owner).size===M.CARDS.length,[E.fp,M.sem.fingerprint(M.CARDS)]);
 const ids=new Set(M.CARDS.map(c=>c.id)),seen=new Set();let bad=[];for(const n of Object.values(M.STUCK))for(const o of n.o){if(Array.isArray(o[2]))o[2].forEach(i=>{seen.add(i);if(!ids.has(i))bad.push(i)});else if(!M.STUCK[o[2]])bad.push(o[2])}
 ok("every \"I'm stuck\" path leads to real guides",!bad.length,bad);ok("\"I'm stuck\" reaches every guide",seen.size===ids.size,[...ids].filter(i=>!seen.has(i)))}
ok('empty search returns nothing',M.search('').length===0);ok('nonsense search returns nothing',M.search('zzqqxx').length===0,M.search('zzqqxx').map(x=>x.c.id));
ok('band filter boosts the chosen band',M.search('fractions',{band:3}).length>0);
/* every card can be found by its own title */
/* stories must fit their numbers: no negative or fractional counts, nobody shares with 1 friend, prices show cents */
for(const c of M.CARDS)M.forms(c).forEach((fm,i)=>{for(let s=0;s<60;s++){const p=M.formProblem(c,i,s*7919+3);if(!p)continue;const t=[p.q,...p.steps].join(' ');
  if(/stickers|cards|chairs|seats|cans|pages/.test(p.q)&&p.a.k==='num')ok(`${c.id} / ${fm.f}: whole, non-negative count`,Number.isInteger(p.a.v)&&p.a.v>=0,p.q);
  ok(`${c.id} / ${fm.f}: no "by 1 friends" or "1 rows"`,!/\b1 (friends|rows|stickers|cards|tens|ones|dimes|feet|inches longer)\b/.test(t),t);
  ok(`${c.id} / ${fm.f}: money shows cents`,!/\$\d[\d,]*\.\d(?!\d)/.test(t),t);
  ok(`${c.id} / ${fm.f}: a number cube has 6 sides`,!/\d+-sided number cube/.test(t)||/6-sided/.test(t),t)}});

for(const c of M.CARDS){const r=M.search(c.t).slice(0,3).map(x=>x.c.id);ok(`title search finds ${c.id}`,r.includes(c.id),r)}

console.log(`\n${pass} passed, ${fail} failed (${M.CARDS.length} cards, ${SEEDS} seeds each)`);
if(fails.length)console.log(fails.join('\n'));
process.exit(fail?1:0);
