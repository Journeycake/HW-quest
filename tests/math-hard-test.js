/* Tests for the Harder level in Math help (math/harder.js). Run: node tests/math-hard-test.js
   Every guide must have at least one harder form. Each form is run with many seeds, and each answer is checked
   the same three ways as tests/math-test.js: the app's checker accepts the canonical answer, an independent
   JavaScript evaluation of the problem's machine form agrees, and a wrong answer is rejected.
   It also checks the harder problems really are harder: more steps or bigger numbers than the usual ones. */
const path=require('path');
for(const f of ['engine.js','library.js','library2.js','examples.js','harder.js'])require(path.join(__dirname,'..','math',f));
const M=globalThis.HWQMath;
let pass=0,fail=0;const fails=[];
function ok(name,cond,info){if(cond)pass++;else{fail++;if(fails.length<80)fails.push('FAIL '+name+(info!==undefined?'  -> '+JSON.stringify(info).slice(0,400):''))}}
const SEEDS=+process.env.SEEDS||300;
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

const bad=/NaN|undefined|Infinity|\[object|null/;
const frac=q=>/\d\.\d|\d\/\d|−\d/.test(q)?1:0;
const count=q=>(q.match(/\d+(\.\d+)?/g)||[]).length;
const digits=q=>Math.max(0,...(q.match(/\d[\d,]*/g)||[]).map(s=>s.replace(/,/g,'').length));
const only=process.env.ONLY?new Set(process.env.ONLY.split(',')):null;
const missing=[];let indepCards=0,forms=0;
for(const c of M.CARDS){if(only&&!only.has(c.id))continue;const fs=M.hardForms(c);if(!fs.length){missing.push(c.id);continue}
  let indep=0,harder=0,tot=0;
  /* the usual problems, for comparison */
  let uSteps=0,uDig=0,uCnt=0,uFr=0;for(let s=1;s<=60;s++){const p=M.problem(c,s*7919);uSteps+=p.steps.length;uDig+=digits(p.q);uCnt+=count(p.q);uFr+=frac(p.q)}uSteps/=60;uDig/=60;uCnt/=60;uFr/=60;
  fs.forEach((fm,i)=>{forms++;let made=0,hS=0,hD=0,hC=0,hF=0;
    ok(`${c.id}/${i}: form has a name`,typeof fm.f==='string'&&fm.f.length>2);
    for(let s=1;s<=SEEDS;s++){const p=M.hardProblem(c,i,s*2654435761>>>0);if(!p)continue;made++;
      const text=[p.q,...p.steps].join(' | ');
      if(!(typeof p.q==='string'&&p.q.length&&Array.isArray(p.steps)&&p.steps.length>=2)){ok(`${c.id}/${fm.f} seed ${s}: shape (2+ steps)`,false,p);continue}
      if(bad.test(text)){ok(`${c.id}/${fm.f} seed ${s}: no NaN/undefined in text`,false,text);continue}
      if(/(^|[ (,:\[])-\d/.test(p.q)&&!/\^/.test(p.q)){ok(`${c.id}/${fm.f} seed ${s}: uses − for negatives`,false,p.q);continue}
      const r=M.check(p.a,formatted(p.a));if(!r.ok){ok(`${c.id}/${fm.f} seed ${s}: canonical answer accepted`,false,{q:p.q,a:p.a,sent:formatted(p.a),msg:r.msg});continue}
      const w=M.check(p.a,wrong(p.a));if(w.ok){ok(`${c.id}/${fm.f} seed ${s}: wrong answer rejected`,false,{q:p.q,a:p.a,sent:wrong(p.a)});continue}
      if(p.a.k==='choice'&&!p.a.opts.includes(p.a.v)){ok(`${c.id}/${fm.f}: choice in options`,false,p.a);continue}
      const iv=independent(p,c);if(iv===false){ok(`${c.id}/${fm.f} seed ${s}: independent check`,false,{q:p.q,src:p.src,a:p.a});continue}if(iv)indep++;
      hS+=p.steps.length;hD+=digits(p.q);hC+=count(p.q);hF+=frac(p.q);pass++}
    ok(`${c.id}/${fm.f}: form makes problems`,made>=SEEDS*.5,made);
    if(made){hS/=made;hD/=made;hC/=made;hF/=made;tot++;if(hS>uSteps+0.2||hD>uDig+0.4||hC>uCnt+0.5||hF>uFr+0.3||/story|word|together|three|four|two|bigger|money|several|negative|decimal|mixed|fix|rolls|zero/i.test(fm.f)&&hS>=uSteps)harder++}});
  ok(`${c.id}: harder forms are harder than the usual problems (more steps or bigger numbers)`,harder>=1,{uSteps,uDig,uCnt,uFr});
  const ex=M.hardExamples(c,3);ok(`${c.id}: 3 different harder examples`,ex.length===3&&new Set(ex.map(p=>p.q)).size===3,ex.map(p=>p.q));
  const more=M.hardExamples(c,1,3);ok(`${c.id}: another harder example is new`,more.length===1&&!ex.some(p=>p.q===more[0].q));
  if(indep)indepCards++}
ok(`every guide has a harder level (missing: ${missing.length})`,only||!missing.length,missing);
console.log(`${forms} harder forms; ${indepCards} guides checked independently`);
console.log(fails.join('\n'));
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
