/* HW-quest math engine: practice-problem helpers, answer checking, problem-type recognition and offline search.
   Runs entirely on the device. Nothing here sends data anywhere. Loaded before math/library.js. */
(function(root){
'use strict';
const M=root.HWQMath=root.HWQMath||{};

/* ---------- random numbers (seeded, so a problem can be rebuilt from its seed) ---------- */
function rng(seed){let a=(seed>>>0)||1;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  f.int=(lo,hi)=>lo+Math.floor(f()*(hi-lo+1));
  f.nz=(lo,hi)=>{let v=0;while(v===0)v=f.int(lo,hi);return v};
  f.pick=arr=>arr[Math.floor(f()*arr.length)];
  f.sign=()=>f()<.5?-1:1;
  return f}

/* ---------- number helpers ---------- */
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
const lcm=(a,b)=>Math.abs(a*b)/gcd(a,b);
function fr(n,d){if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):`${n}/${d}`}
function mixed(n,d){if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;if(d===1)return String(n);const s=n<0?'-':'',a=Math.abs(n),w=Math.floor(a/d),r=a%d;return w?`${s}${w} ${r}/${d}`:`${s}${r}/${d}`}
function num(x){if(!Number.isFinite(x))return String(x);const r=Math.round(x*1e6)/1e6;let s=String(r);if(/e/.test(s))s=r.toFixed(8).replace(/0+$/,'').replace(/\.$/,'');return s.replace('-','−')}
const neg=s=>String(s).replace(/-/g,'−');
/* signed term helpers for writing equations: ' + 5', ' − 5' */
const pm=v=>v<0?` − ${Math.abs(v)}`:` + ${v}`;
const co=(c,v='x')=>c===1?v:c===-1?'−'+v:neg(c)+v;          // coefficient times variable
const pmx=(c,v='x')=>c<0?` − ${co(-c,v)}`:` + ${co(c,v)}`;
function poly(cs,v='x'){ /* cs = [a_n,...,a_0], highest power first */
  const n=cs.length-1;let s='';cs.forEach((c,i)=>{if(!c)return;const p=n-i;const body=p===0?String(Math.abs(c)):(Math.abs(c)===1?'':Math.abs(c))+v+(p===2?'\u00b2':p===3?'\u00b3':p>1?'^'+p:'');
    s+=s?(c<0?' − ':' + ')+body:(c<0?'−':'')+body});return s||'0'}
function factors(n){const out=[];for(let i=1;i<=Math.abs(n);i++)if(n%i===0)out.push(i);return out}
const isPrime=n=>n>1&&factors(n).length===2;
function sqfree(n){let o=1,r=n;for(let k=2;k*k<=r;k++)while(r%(k*k)===0){o*=k;r/=k*k}return[o,r]}  // n = o^2 * r

/* ---------- reading what the student typed ---------- */
const SUPS='⁰¹²³⁴⁵⁶⁷⁸⁹';
function norm(s){return String(s??'').replace(/[−‒–—]/g,'-').replace(/[×·⋅]/g,'*').replace(/[÷⁄∕]/g,'/').replace(/°/g,' ')
  .replace(/⁻?[⁰¹²³⁴-⁹]+/g,x=>'^'+[...x].map(c=>c==='⁻'?'-':SUPS.indexOf(c)).join('')).replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/\s+/g,' ').trim()}
/* a plain number: 12, -3.5, 3/4, 1 1/2, 25%, $4.50, 1,250, "x = 5", "12 miles" */
function parseNum(raw){let s=norm(raw).replace(/^[a-z]\s*=\s*/i,'').replace(/^(-?)\s*\$\s*/,'$1').replace(/\s*\$$/,'')
  .replace(/\s*\b(?:mm|cm|dm|km|m|in|ft|yd|mi|inches|feet|yards|miles|meters|metres|units?)\.?\s*\^[23]$/i,'').replace(/(\d)(?:mm|cm|dm|km|m|in|ft|yd|mi|inches|feet|yards|miles|meters|metres|units?)\.?\s*\^[23]$/i,'$1');
  s=s.replace(/^(-?\s*\$?\s*[\d.,\/ ]+?)\s*[a-z][a-z .]*$/i,'$1').trim();   // drop a trailing unit word
  let pct=false;if(/%$/.test(s)){pct=true;s=s.slice(0,-1).trim()}
  s=s.replace(/^\$/,'').replace(/(\d),(?=\d{3}(\D|$))/g,'$1').replace(/^-\s+/,'-');
  let m,v=null;
  if((m=s.match(/^(\d+)\s*(?::|to)\s*(\d+)$/i))){if(+m[2]===0)return null;v=+m[1]/+m[2]}
  else if((m=s.match(/^(-?)(\d+) (\d+)\s*\/\s*(\d+)$/))){if(+m[4]===0)return null;v=(m[1]?-1:1)*(+m[2]+ +m[3]/+m[4])}
  else if((m=s.match(/^(-?\d*\.?\d+)\s*\/\s*(-?\d*\.?\d+)$/))){if(+m[2]===0)return null;v=+m[1]/+m[2]}
  else if(/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s))v=parseFloat(s);
  if(v===null&&/[π√]|pi|sqrt/i.test(s)){try{const e=parseExpr(s.replace(/π|\bpi\b/gi,'(3.141592653589793)'));const r=evalAst(e,{});if(Number.isFinite(r))v=r}catch(e){}}
  if(v===null||!Number.isFinite(v))return null;return{v,pct}}
const close=(a,b,tol)=>Math.abs(a-b)<=(tol??1e-9*Math.max(1,Math.abs(b)));

/* ---------- a small expression parser (numbers, one-letter variables, + - * / ^, sqrt, brackets) ---------- */
function tokenize(raw){const s=norm(raw).toLowerCase().replace(/\s+/g,'');const T=[];let i=0;
  while(i<s.length){const c=s[i];
    if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;const t=s.slice(i,j);if((t.match(/\./g)||[]).length>1||t==='.')throw new Error('number');T.push({t:'n',v:parseFloat(t)});i=j;continue}
    if(s.startsWith('sqrt',i)){T.push({t:'f'});i+=4;continue}
    if(c==='√'){T.push({t:'f'});i++;continue}
    if(/[a-z]/.test(c)){T.push({t:'v',v:c});i++;continue}
    if('+-*/^()'.includes(c)){T.push({t:c});i++;continue}
    if('[{'.includes(c)){T.push({t:'('});i++;continue}
    if(']}'.includes(c)){T.push({t:')'});i++;continue}
    throw new Error('symbol '+c)}
  const out=[];for(const t of T){const p=out[out.length-1];if(p&&['n','v',')'].includes(p.t)&&['n','v','(','f'].includes(t.t)&&!(p.t==='n'&&t.t==='n'))out.push({t:'*',imp:true});out.push(t)}
  return out}
function parseExpr(raw){const T=tokenize(raw);let i=0;const peek=()=>T[i],eat=t=>{if(T[i]&&T[i].t===t){i++;return true}return false};
  function expr(){let a=term();for(;;){if(eat('+'))a=['+',a,term()];else if(eat('-'))a=['-',a,term()];else return a}}
  function term(){let a=unary();for(;;){if(eat('*'))a=['*',a,unary()];else if(eat('/'))a=['/',a,unary()];else return a}}
  function unary(){if(eat('-'))return['neg',unary()];if(eat('+'))return unary();return power()}
  function power(){const b=primary();if(eat('^'))return['^',b,unary()];return b}
  function primary(){const t=peek();if(!t)throw new Error('end');i++;
    if(t.t==='n')return['n',t.v];if(t.t==='v')return['v',t.v];
    if(t.t==='f'){const a=peek()&&peek().t==='('?primary():power();return['sqrt',a]}
    if(t.t==='('){const a=expr();if(!eat(')'))throw new Error('bracket');return['p',a]}
    throw new Error('unexpected')}
  const a=expr();if(i<T.length)throw new Error('extra');return a}
function evalAst(n,env){switch(n[0]){case'n':return n[1];case'v':return env[n[1]]??NaN;case'p':return evalAst(n[1],env);case'neg':return-evalAst(n[1],env);
  case'sqrt':return Math.sqrt(evalAst(n[1],env));case'+':return evalAst(n[1],env)+evalAst(n[2],env);case'-':return evalAst(n[1],env)-evalAst(n[2],env);
  case'*':return evalAst(n[1],env)*evalAst(n[2],env);case'/':return evalAst(n[1],env)/evalAst(n[2],env);case'^':return Math.pow(evalAst(n[1],env),evalAst(n[2],env))}return NaN}
function varsOf(n,set=new Set()){if(n[0]==='v')set.add(n[1]);for(const c of n.slice(1))if(Array.isArray(c))varsOf(c,set);return set}
const PTS=[1.37,-2.21,0.61,3.09,-0.47,2.53,4.17,-3.3];
function equiv(a,b){const vs=[...new Set([...varsOf(a),...varsOf(b)])];let ok=0;
  for(let k=0;k<PTS.length;k++){const env={};vs.forEach((v,j)=>env[v]=PTS[(k+3*j)%PTS.length]+j*.29);const x=evalAst(a,env),y=evalAst(b,env);
    if(!Number.isFinite(x)&&!Number.isFinite(y))continue;if(!Number.isFinite(x)||!Number.isFinite(y))return false;if(Math.abs(x-y)>1e-7*Math.max(1,Math.abs(y)))return false;ok++}
  return ok>=3}
const strip=n=>n[0]==='p'?strip(n[1]):n;
function topTerms(n){n=strip(n);if(n[0]==='+'||n[0]==='-')return topTerms(n[1])+topTerms(n[2]);return 1}
function isProduct(n){n=strip(n);if(n[0]==='neg')return isProduct(n[1]);if(n[0]==='*')return true;if(n[0]==='^'&&strip(n[1])[0]!=='v'&&strip(n[1])[0]!=='n')return true;return false}
function hasSum(n){if(n[0]==='+'||n[0]==='-')return true;return n.slice(1).some(c=>Array.isArray(c)&&hasSum(c))}
function countVar(n,v){let c=n[0]==='v'&&n[1]===v?1:0;for(const x of n.slice(1))if(Array.isArray(x))c+=countVar(x,v);return c}
function sqrtArgs(n,out=[]){if(n[0]==='sqrt')out.push(n[1]);for(const x of n.slice(1))if(Array.isArray(x))sqrtArgs(x,out);return out}

/* ---------- checking an answer against a problem's answer spec ----------
   kinds: num, choice, expr (form: factored|expanded|terms|mono|radical), pair, set, ineq, rem, sci, line */
function parseVals(raw){const s=norm(raw).toLowerCase().replace(/^(?:[a-z]\s*=\s*)?\{([^{}]*)\}$/,'$1').replace(/\band\b|\bor\b|;/g,',').replace(/(^|,)\s*[a-z]\s*=\s*/g,'$1');
  return s.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{const p=parseNum(x);if(p)return p;try{const a=parseExpr(x);if(varsOf(a).size)return null;const v=evalAst(a,{});return Number.isFinite(v)?{v}:null}catch(e){return null}})}
function parseCplx(raw){const s=norm(raw).toLowerCase().replace(/\s/g,'').replace(/^z=/,'');if(!s||/[^0-9.\/i+-]/.test(s))return null;
  const terms=s.match(/[+-]?[^+-]+/g);if(!terms||terms.join('')!==s.replace(/^\+/,'')&&terms.join('')!==s)return null;let re=0,im=0;
  for(const t of terms){if(/i$/.test(t)){const c=t.slice(0,-1);const v=c===''||c==='+'?1:c==='-'?-1:parseNum(c)?.v;if(v===undefined||!Number.isFinite(v))return null;im+=v}
    else if(/^[+-]?i\d/.test(t)){const v=parseNum(t.replace('i',''))?.v;if(v===undefined)return null;im+=v}
    else{const v=parseNum(t)?.v;if(v===undefined||!Number.isFinite(v))return null;re+=v}}
  return[re,im]}
function parsePair(raw){const s=norm(raw).toLowerCase();let m;const xs=s.match(/x\s*=\s*([^,;a-z]+)/),ys=s.match(/y\s*=\s*([^,;a-z]+)/);
  if(xs&&ys){const x=parseNum(xs[1]),y=parseNum(ys[1]);return x&&y?[x.v,y.v]:null}
  if((m=s.replace(/[()\s]/g,'').split(',')).length===2){const x=parseNum(m[0]),y=parseNum(m[1]);return x&&y?[x.v,y.v]:null}return null}
const OPS={'<':[0,0],'<=':[0,1],'>':[1,0],'>=':[1,1]};
function parseIneq(raw){const two=norm(raw).toLowerCase().split(/\band\b|&/);
  if(two.length===2){const [a,b]=two.map(parseIneq),v=t=>(t.match(/[a-z]/)||[])[0];if(!a||!b||v(two[0])!==v(two[1]))return null; // both must hold: x > -2 and x <= 4
    const lo=a.lo>b.lo||a.lo===b.lo&&!a.loInc?a:b,hi=a.hi<b.hi||a.hi===b.hi&&!a.hiInc?a:b;return lo.lo<hi.hi?{lo:lo.lo,loInc:lo.loInc,hi:hi.hi,hiInc:hi.hiInc}:null}
  const s=norm(raw).toLowerCase().replace(/\s+/g,'').replace(/=</,'<=').replace(/=>/,'>=');let m;
  const N='(-?\\d*\\.?\\d+(?:/\\d+)?)',O='(<=|>=|<|>)';
  if((m=s.match(new RegExp('^'+N+O+'([a-z])'+O+N+'$')))){const a=parseNum(m[1]),b=parseNum(m[5]);if(!a||!b)return null;
    if(m[2][0]==='<'&&m[4][0]==='<')return{lo:a.v,loInc:m[2]==='<=',hi:b.v,hiInc:m[4]==='<='};
    if(m[2][0]==='>'&&m[4][0]==='>')return{lo:b.v,loInc:m[4]==='>=',hi:a.v,hiInc:m[2]==='>='};return null}
  if((m=s.match(new RegExp('^([a-z])'+O+N+'$')))){const v=parseNum(m[3]);if(!v)return null;const [up,inc]=OPS[m[2]];return up?{lo:v.v,loInc:!!inc,hi:Infinity,hiInc:false}:{lo:-Infinity,loInc:false,hi:v.v,hiInc:!!inc}}
  if((m=s.match(new RegExp('^'+N+O+'([a-z])$')))){const v=parseNum(m[1]);if(!v)return null;const [up,inc]=OPS[m[2]];return up?{lo:-Infinity,loInc:false,hi:v.v,hiInc:!!inc}:{lo:v.v,loInc:!!inc,hi:Infinity,hiInc:false}}
  return null}
function sameIv(a,b){const e=(x,y)=>x===y||(Number.isFinite(x)&&Number.isFinite(y)&&close(x,y));return e(a.lo,b.lo)&&e(a.hi,b.hi)&&(!Number.isFinite(a.lo)||a.loInc===b.loInc)&&(!Number.isFinite(a.hi)||a.hiInc===b.hiInc)}

/* returns {ok:true} or {ok:false,msg} — msg says what kind of slip it looks like, never the answer */
function check(spec,raw){const s=String(raw??'').trim();if(!s)return{ok:false,msg:'Type an answer first.'};
  try{switch(spec.k){
  case'num':{const p=parseNum(s);if(!p)return{ok:false,msg:spec.pct?'Type just the number, like 25 or 25%.':'Type a number, like 12, 3.5 or 3/4.'};
    let v=p.v;if(p.pct&&!spec.pct)v=v/100;
    if(spec.whole&&!Number.isInteger(v)&&close(v,spec.v,spec.tol))return{ok:false,msg:'Close: give a whole number.'};
    if(close(v,spec.v,spec.tol)){const t=norm(s).replace(/^[a-z]\s*=\s*/i,'');
      if(spec.ratio&&!/:|to/i.test(t))return{ok:false,msg:'Right value. Write it as a ratio, like 2:3.'};
      if(spec.frac&&!Number.isInteger(spec.v)&&!/\/|:/.test(t))return{ok:false,msg:'Right value. Now write it as a fraction, like 3/4.'};
      if(spec.form==='mixed'&&!Number.isInteger(spec.v)&&!/^-?\d+ \d+\s*\/\s*\d+$/.test(t))return{ok:false,msg:'Right value. Write it as a mixed number, like 2 1/3.'};
      if(spec.form==='improper'&&!/^-?\d+\s*\/\s*\d+$/.test(t)&&!Number.isInteger(spec.v))return{ok:false,msg:'Right value. Write it as one fraction, like 7/3.'};
      return spec.simplest&&/\/|:/.test(t)&&!simplestFrac(t)?{ok:false,msg:'Right value. Now simplify it.'}:{ok:true}}
    if(close(-v,spec.v,spec.tol)&&spec.v!==0)return{ok:false,msg:'Check the sign (+ or −).'};
    if(spec.tol===undefined&&Math.abs(spec.v)>0&&Math.abs(v-spec.v)/Math.abs(spec.v)<0.02)return{ok:false,msg:'Very close. Check your rounding or the last step.'};
    return{ok:false,msg:'Not quite. Check each step again.'}}
  case'choice':return norm(s).toLowerCase()===norm(String(spec.v)).toLowerCase()?{ok:true}:{ok:false,msg:'Not quite. Look at the steps again.'};
  case'expr':{const want=parseExpr(spec.v);let got;try{got=parseExpr(s.replace(/^[a-z]\s*\(\s*x\s*\)\s*=|^[a-z]\s*=(?!=)/i,''))}catch(e){return{ok:false,msg:'I could not read that. Use x, numbers, + − * / ^ and brackets.'}}
    if(!equiv(got,want))return{ok:false,msg:'That is not equal to the starting expression. Check the signs and each term.'};
    const f=spec.form;
    if(f==='factored'&&(!isProduct(got)||!hasSum(got)))return{ok:false,msg:'Equal, but not factored yet. Write it as a product, like (x + 2)(x + 3).'};
    if(f==='expanded'&&/\(/.test(s))return{ok:false,msg:'Equal, but multiply out the brackets.'};
    if(f==='terms'&&(/\(/.test(s)||topTerms(got)>topTerms(want)))return{ok:false,msg:'Equal, but you can still combine like terms.'};
    if(f==='mono'){for(const v of varsOf(got))if(countVar(got,v)>1)return{ok:false,msg:'Equal, but write each letter only once, using one exponent.'};if(topTerms(got)>1||/\(/.test(s))return{ok:false,msg:'Equal, but simplify it to a single term.'}}
    if(f==='radical'){for(const a of sqrtArgs(got)){const r=evalAst(a,{});if(Number.isInteger(r)&&sqfree(r)[0]>1)return{ok:false,msg:'Equal, but the number under the root still has a square factor.'}}
      if(!/sqrt|√/i.test(s)&&!Number.isInteger(evalAst(want,{})))return{ok:false,msg:'Keep the root in your answer, like 3√2.'}}
    return{ok:true}}
  case'line':{let r=norm(s).toLowerCase().replace(/\s/g,'');if(!/^y=/.test(r))return{ok:false,msg:'Start with y = …'};r=r.slice(2);let got;try{got=parseExpr(r)}catch(e){return{ok:false,msg:'I could not read that. Try y = 2x + 3.'}}
    return equiv(got,parseExpr(spec.v))?{ok:true}:{ok:false,msg:'Not that line. Check the slope first, then the y-intercept.'}}
  case'cplx':{const z=parseCplx(s);if(!z)return{ok:false,msg:'Write it as a + bi, like 3 − 2i.'};if(close(z[0],spec.v[0])&&close(z[1],spec.v[1]))return{ok:true};
    if(close(z[0],spec.v[0]))return{ok:false,msg:'The real part is right. Check the i part (remember i² = −1).'};if(close(z[1],spec.v[1]))return{ok:false,msg:'The i part is right. Check the real part (remember i² = −1).'};return{ok:false,msg:'Not quite. Remember i² = −1.'}}
  case'pair':{const p=parsePair(s);if(!p)return{ok:false,msg:'Write it as (x, y), like (2, -1).'};if(close(p[0],spec.v[0])&&close(p[1],spec.v[1]))return{ok:true};
    if(close(p[0],spec.v[1])&&close(p[1],spec.v[0]))return{ok:false,msg:'Swapped: x comes first, then y.'};
    return{ok:false,msg:close(p[0],spec.v[0])||close(p[1],spec.v[1])?'One part is right. Check the other one.':'Not quite. Check by putting your numbers back into both equations.'}}
  case'set':{const vals=parseVals(s);if(!vals.length||vals.some(v=>!v))return{ok:false,msg:'List the answers with commas, like 2, -3.'};
    const want=[...new Set(spec.v.map(x=>Math.round(x*1e6)/1e6))],got=[...new Set(vals.map(x=>Math.round(x.v*1e6)/1e6))];
    const tl=spec.tol??1e-6,hit=got.filter(g=>want.some(w=>close(g,w,tl))).length;
    if(hit===want.length&&got.length===want.length)return{ok:true};
    if(hit&&got.length<want.length)return{ok:false,msg:`Right so far. There ${want.length-hit===1?'is':'are'} ${want.length-hit} more.`};
    return{ok:false,msg:hit?'Some are right, some are not.':'Not quite. Check by putting each answer back in.'}}
  case'ineq':{const p=parseIneq(s);if(!p)return{ok:false,msg:'Write it like x > 3 or -2 < x <= 5.'};if(sameIv(p,spec.v))return{ok:true};
    const flip={lo:spec.v.hi===Infinity?-Infinity:spec.v.hi,hi:spec.v.lo===-Infinity?Infinity:spec.v.lo,loInc:spec.v.hiInc,hiInc:spec.v.loInc};
    if(Number.isFinite(spec.v.lo)!==Number.isFinite(spec.v.hi)&&sameIv(p,flip))return{ok:false,msg:'Right number, but the sign points the wrong way. Did you divide by a negative?'};
    if((close(p.lo,spec.v.lo)||p.lo===spec.v.lo)&&(close(p.hi,spec.v.hi)||p.hi===spec.v.hi))return{ok:false,msg:'Check < versus ≤ (is the end point included?).'};
    return{ok:false,msg:'Not quite. Check each step, and test a number in the original.'}}
  case'rem':{const m=norm(s).toLowerCase().match(/^(\d+)\s*,?\s*(?:r\.?|rem\.?|remainder)\s*(\d+)$/)||norm(s).match(/^(\d+)$/);if(!m)return{ok:false,msg:'Write it like 12 R 3.'};
    const q=+m[1],r=m[2]===undefined?0:+m[2];if(q===spec.q&&r===spec.r)return{ok:true};if(r>=spec.d)return{ok:false,msg:'The remainder must be smaller than the number you divide by.'};
    return{ok:false,msg:q===spec.q?'Quotient is right. Check the remainder.':'Not quite. Check each divide, multiply, subtract step.'}}
  case'sci':{const t=norm(s).toLowerCase().replace(/\s/g,'').replace(/x10/,'*10');const m=t.match(/^(-?\d*\.?\d+)(?:\*10\^\(?(-?\d+)\)?|e(-?\d+))$/);if(!m)return{ok:false,msg:'Write it like 3.2 × 10^5.'};
    const a=+m[1],e=+(m[2]??m[3]),v=a*Math.pow(10,e);if(!close(v,spec.v,1e-9*Math.abs(spec.v)))return{ok:false,msg:'The value is not the same. Count how far the decimal point moves.'};
    if(Math.abs(a)<1||Math.abs(a)>=10)return{ok:false,msg:'Same value, but the first number must be at least 1 and less than 10.'};return{ok:true}}
  }}catch(e){return{ok:false,msg:'I could not read that answer.'}}
  return{ok:false,msg:'Not quite.'}}
function simplestFrac(s){const m=norm(s).match(/(-?\d+)\s*(?:\/|:|to)\s*(\d+)$/i);return!m||gcd(+m[1],+m[2])===1}

/* ---------- recognizing a typed problem ---------- */
function recognize(raw){
  // Words a kid types before the problem ("solve", "factor", "graph", "solve for x") are not variables: keep them aside.
  const cmdM=String(raw||'').match(/^\s*(?:please\s+)?(solve|simplify|evaluate|calculate|compute|work out|find|graph|factor|expand)\b(?:\s+for\s+[a-z]\b)?\s*:?\s*(?=\S*[\d(√|-])/i),cmd=cmdM?cmdM[1].toLowerCase():'';
  const raw1=String(raw||'').slice(cmdM?cmdM[0].length:0).replace(/(\d)\s+x\s+(?=\d)/gi,'$1 × ');   // "8 x 7" means times
  const kw=String(raw||'').toLowerCase();
  { const o=[],ad=(id,why)=>{if(!o.some(q=>q.id===id))o.push({id,why})};
    if(/\b(gcf|gcd|greatest common|lcm|least common)\b/.test(kw)&&/\d/.test(kw))ad('gcf-lcm','GCF or LCM');
    else if(/\b(mean|median|mode|average)\b/.test(kw)&&/\d\D+\d/.test(kw))ad('mean-median-mode','mean, median or mode');
    else if(/\bprime\b|\bfactors of \d|\bmultiples of \d/.test(kw))ad('factors-multiples','factors and primes');
    else if(/\bsimplify\b/.test(kw)&&/^\s*simplify\s+\d+\s*\/\s*\d+\s*$/.test(kw))ad('simplify-fractions','simplify a fraction');
    else if(/\d\s*\/\s*\d+\s+of\s+\d/.test(kw))ad('mult-fractions','fraction of a number');
    else if(/\d.*\b(as|into|to) an? (fraction|decimal|percent)\b/.test(kw))ad('frac-dec-pct','change the form');
    else if(/\b(hours?|minutes?|hrs?|mins?)\b.*\b(after|before|later|until|from)\b|\b(after|before|until)\b.*\d:\d\d|elapsed/.test(kw))ad('tell-time','elapsed time');
    else if(/\b(inch|inches|feet|foot|yards?|miles?|cm|mm|meters?|metres?|km|grams?|kg|pounds?|ounces?|liters?|litres?|ml|cups?|quarts?|gallons?)\b.*\b(in|to|into) (an? |one )?(inch|inches|feet|foot|yards?|miles?|cm|mm|meters?|metres?|km|grams?|kg|pounds?|ounces?|liters?|litres?|ml|cups?|quarts?|gallons?)\b|\bhow many (inch|inches|feet|yards?|cm|mm|meters?|grams?|ounces?|cups?|ml)\b/.test(kw))ad('unit-conversion','change units');
    else if(/\bsquare root\b/.test(kw)&&/\d/.test(kw))ad('square-roots','square root');
    else if(/\babsolute value\b/.test(kw)&&/\d/.test(kw)&&!/[a-z]|=/.test(kw.replace(/absolute value( of)?/,'')))ad('absolute-value','absolute value');
    else if(/\blog\b|\blogarithm/.test(kw)&&/\d/.test(kw))ad('logarithms','logarithm');
    else if(/^\s*\d+\s+\/\s+\d+\s*$/.test(kw)){ad('long-div','divide');ad('div-meaning','divide');ad('simplify-fractions','a fraction')}
    else if(/^\s*\d*\.\d+\s*\/\s*\d*\.?\d+\s*$/.test(kw))ad('div-decimals','divide decimals');
    else if(/a\s*\^\s*2\s*\+\s*b\s*\^\s*2|a²\s*\+\s*b²/.test(kw))ad('pythagorean','Pythagorean theorem');
    if(o.length)return o }
  if(cmd==='graph'&&/^\s*y\s*=/.test(raw1)&&!/\^|²/.test(raw1))return[{id:'slope-intercept',why:'graph a line'},{id:'graph-linear',why:'graph a line'}].filter(o=>(M.CARDS||[]).some(c=>c.id===o.id));
  if(cmd==='factor'&&/\^2|²/.test(raw1)&&/[+-]\s*\d+\s*[a-z]/.test(raw1))return[{id:'quadratic-factoring',why:'factor'},{id:'factor-trinomial',why:'factor'},{id:'factor-trinomial-a',why:'factor'}].filter(o=>(M.CARDS||[]).some(c=>c.id===o.id));
  const r0=raw1
    .replace(/\bdivide\s+([\d\s\/.]*\d)\s+by\s+(?=\d)/gi,'$1 ÷ ').replace(/(\d)\s+divided\s+by\s+(?=\d)/gi,'$1 ÷ ')   // "divide 2 1/4 by 3/8", "2 1/4 divided by 3/8"
    .replace(/(\d\/\d+)\s+\/\s+(?=\d)|(\d)\s+\/\s+(?=(?:\d+\s+)?\d+\/\d)/g,'$1$2 ÷ ')   // 2 1/4 / 3/8: a slash with spaces around it divides
    .replace(/(\b\d+\s+\d+\/\d+|\b\d+\/\d+)\/(?=\d+\/\d+\b)/g,'$1 ÷ ');   // 2 1/4/3/8 or 3/4/2/5: a fraction, a slash, then another fraction
  if(!r0.trim())return[];
  if(!/\d|[=^√|()+*\/<>÷×²≤≥:_□?-]/.test(r0))return[];   // plain words: leave it to text search
  const div=/÷|\)\s*\d/.test(r0),times=/×|\*/.test(r0);
  const s=norm(r0).toLowerCase().replace(/\s+/g,''),out=[],add=(id,why)=>{if(!out.some(o=>o.id===id))out.push({id,why})};
  const words=norm(r0).toLowerCase();
  const eqs=(s.match(/=/g)||[]).length,hasX=/[a-z]/.test(s.replace(/sqrt|of|and|or|what|percent|is/g,''));
  const sq=/\^2|²/.test(r0)||/\^2/.test(s);
  if(/%|percent/.test(words)){if(/increase|decrease|change|went (up|down)/.test(words))add('percent-change','percent change');
    else if(/off|discount|sale|tax|tip/.test(words))add('discount-tax','price with a percent');
    else if(/whatpercent|whatpercentof|is\?%|=\?%/.test(s)||/what percent/.test(words))add('find-percent','what percent');
    else if(/^\d+(\.\d+)?%of\?|of(what|\?)/.test(s)||/of what/.test(words))add('find-whole','whole from a percent');
    else add('percent-of','percent of a number');
    if(/interest/.test(words))add('simple-interest','interest');return out}
  if(/\|/.test(s)&&hasX)return add('abs-value-eq','absolute value'),out;
  if(/(sqrt|√)/.test(r0+s)&&!/[a-z]/.test(s.replace(/sqrt/g,''))){const m=s.match(/(?:sqrt|√)\(?(\d+)/);const n=m?+m[1]:0;if(n&&Number.isInteger(Math.sqrt(n)))add('square-roots','square root');else{add('radicals-simplify','simplify a root');add('square-roots','square root')}return out}
  if(/\d(\.\d+)?(\*|x)10\^|\de[-+]?\d/.test(s))return add('sci-notation','scientific notation'),out;
  if(/\(-?\d+,-?\d+\).*\(-?\d+,-?\d+\)/.test(s)){add('slope-two-points','slope from two points');add('write-line','equation of a line');return out}
  if(/f\(/.test(s))return add('functions','function notation'),out;
  if(/[<>]|<=|>=/.test(s)&&hasX){const n=(s.match(/<=|>=|<|>/g)||[]).length;add(n>1?'compound-ineq':(/[-+]\d*x|\dx[-+]|\(/.test(s)?'two-step-ineq':'one-step-ineq'),'inequality');add('one-step-ineq','inequality');return out}
  if(/[<>]/.test(s)||/\?|_|□/.test(s)&&/[<>=]/.test(s)&&!hasX&&/compare/.test(words)){add('compare-numbers','compare')}
  if(eqs>=2&&/x/.test(s)&&/y/.test(s)||/(,|and)/.test(s)&&eqs===2){add('systems-substitution','two equations');add('systems-elimination','two equations');add('systems-graphing','two equations');return out}
  if(/^y=/.test(s)&&/x/.test(s)&&!sq){add('slope-intercept','line in y = mx + b form');add('write-line','line');return out}
  if(sq&&/[a-z]/.test(s)){if(eqs){const lin=/[+-]\d*x(?!\^)|^\d*x(?!\^)/.test(s.split('=')[0].replace(/x\^2/,'Q'));if(!lin)add('quadratic-sqrt','x² = number');add('quadratic-factoring','quadratic equation');add('quadratic-formula','quadratic equation');add('complete-square','quadratic equation');return out}
    if(/\)\(/.test(s)||/\)\^2/.test(s)){add('polynomials-mult','multiply brackets');add('special-products','special product');return out}
    const terms=s.replace(/^-/,'').split(/[+-]/).length;
    if(terms===2&&/-/.test(s)){add('factor-diff-squares','difference of squares');return out}
    if(/^-?\d*[a-z]\^2/.test(s)){const a=s.match(/^(\d*)[a-z]\^2/);add(a&&a[1]&&a[1]!=='1'?'factor-trinomial-a':'factor-trinomial','quadratic expression');add('polynomials-add','polynomials');return out}}
  if(/\^/.test(s)){if(/[a-z]/.test(s))add('exponent-rules','exponents with letters');else{add('exponents','powers');add('order-ops','order of operations')}return out}
  const wordy=(r0.match(/[a-z]{3,}/gi)||[]).filter(w=>!/^(sqrt|solve|simplify|factor|expand|evaluate|find|for|and|the|what|is)$/i.test(w)).length>=2;
  if(eqs===1&&/[a-z]/.test(s)&&!wordy){
    const [L,R]=s.split('=');
    if(/^\d+\/[a-z]$|^[a-z]\/\d+$/.test(L)&&/^\d+\/[a-z]$|^[a-z]\/\d+$|^\d+\/\d+$/.test(R)||/^\d+\/\d+$/.test(L)&&/^[a-z]\/\d+$|^\d+\/[a-z]$/.test(R)){add('proportion-missing','proportion');add('one-step-mult','equation');return out}
    const letters=new Set(s.match(/[a-z]/g));if(letters.size>1&&!/^[a-z]=/.test(s)||/solvefor/.test(s)){add('literal-equations','formula');return out}
    if(/^[a-z]\/\d+$/.test(L)&&/^-?\d+(\.\d+)?$/.test(R)||/^-?\d+(\.\d+)?$/.test(L)&&/^[a-z]\/\d+$/.test(R)){add('one-step-mult','one-step equation');add('evaluate-expressions','check your answer');return out}
    if(/\d\/\d|[a-z]\/\d|\)\/\d/.test(s)){add('fractions-in-equations','fractions in an equation');add('two-step','two-step equation')}
    if(/\(/.test(s))add('multi-step','brackets in an equation');
    if(/[a-z]/.test(L)&&/[a-z]/.test(R))add('vars-both-sides','x on both sides');
    const ops=(L.replace(/^-/,'').match(/[-+*/]/g)||[]).length+(R.replace(/^-/,'').match(/[-+*/]/g)||[]).length,coef=/\d[a-z]|[a-z]\/\d/.test(s);
    if(!out.length){if(ops===0&&coef||ops===1&&/[a-z]\/\d/.test(s)&&!/[-+]/.test(s))add('one-step-mult','one-step equation');else if(ops<=1&&!coef)add('one-step-add','one-step equation');else add('two-step','two-step equation')}
    add('evaluate-expressions','check your answer');return out}
  if(/[a-z]/.test(s)&&!eqs&&!wordy&&!/what|how|ratio/.test(words)){if(/\)\(/.test(s)){add('polynomials-mult','multiply brackets');return out}if(/\(/.test(s)&&/\d\(|\)\d|-\(/.test(s))add('distributive','distribute');add('combine-like-terms','simplify');return out}
  if(/\?|_|□/.test(s)&&eqs){add('missing-number','missing number');return out}
  if(/:/.test(s)||/\bratio\b|\bto\b \d/.test(words)){add('ratio-meaning','ratio');add('equivalent-ratios','ratio');return out}
  const nums=(s.match(/\d+(\.\d+)?/g)||[]);
  if(/÷/.test(r0)&&!/[a-z]/.test(s)){const raw2=norm(r0);
    if(/\d\/\d/.test(raw2))add('div-fractions','divide fractions');
    else if(/\d\.\d/.test(raw2))add('div-decimals','divide decimals');
    else{const m=raw2.match(/(\d+)\s*\/\s*(\d+)/);add(m&&+m[2]>=10?'long-div-2':'long-div','division')}
    return out}
  if(/\d\/\d/.test(s)&&!/\d\/\d+\)?$/.test(s.replace(/\s/g,''))||/\d\/\d.*[-+*]|[-+*].*\d\/\d/.test(s)||/\d+\/\d+÷|÷\d+\/\d+/.test(norm(r0).replace(/\s/g,''))){
    const fr=s.match(/(\d+)\/(\d+)/g)||[];const mixedN=/\d \d+\/\d/.test(norm(r0));
    if(div&&fr.length)add('div-fractions','divide fractions');else if(times||/\*/.test(s))add('mult-fractions','multiply fractions');
    else if(mixedN)add('add-mixed','mixed numbers');
    else if(fr.length>=2){const d=fr.map(f=>f.split('/')[1]);add(d.every(x=>x===d[0])?'add-like':'add-unlike','add or subtract fractions')}
    else add('equivalent-fractions','fractions');
    return out}
  if(/^\d+\/\d+$/.test(s)){add('simplify-fractions','simplify');add('frac-dec-pct','fraction to decimal');return out}
  if(/(^|[-+*\/(=])-\d/.test(s)){add(times||div||/[*/]/.test(s)?'integers-mult':'integers-add','negative numbers');return out}
  if(/\d\.\d/.test(s)){add(div||/\//.test(s)?'div-decimals':times||/\*/.test(s)?'mult-decimals':'add-decimals','decimals');return out}
  const opn=(s.match(/[-+*/]/g)||[]).length+(div?1:0);
  if(opn>=2||/\(/.test(s)){add('order-ops','order of operations');return out}
  if(div||/\//.test(s)){const m=s.match(/(\d+)\/(\d+)/)||norm(r0).match(/(\d+)\s*÷\s*(\d+)/)||norm(r0).match(/(\d+)\s*\)\s*(\d+)/);const d=m?(/\)/.test(norm(r0))?+m[1]:+m[2]):0;add(d>=10?'long-div-2':'long-div','division');return out}
  if(times||/\*|x/.test(s)&&nums.length===2){const b=nums.map(n=>n.length).sort();add(b[0]>=2?'mult-2digit':nums.some(n=>n.length>1)?'mult-1digit':'mult-facts','multiplication');return out}
  if(/\+/.test(s)){const big=nums.some(n=>n.length>1);add(big?'add-regroup':'make-ten','addition');return out}
  if(/-/.test(s)){add(nums.some(n=>/0/.test(n)&&n.length>=3)?'sub-zeros':nums.some(n=>n.length>1)?'sub-regroup':'sub-count-up','subtraction');return out}
  return out}

/* ---------- offline word search with everyday words and typo tolerance ---------- */
const STOP=new Set('how do i to the a an my with help me what is are can you does on in for find get it this that work'.split(' '));
const SYN={times:['multiply','multiplication','product'],multiply:['multiplication','times','product'],multiplying:['multiply'],plus:['add','addition','sum'],add:['addition','plus','sum'],adding:['add'],sum:['add'],
  minus:['subtract','subtraction','difference'],subtract:['subtraction','minus'],subtracting:['subtract'],take:['subtract'],borrow:['regroup','borrowing'],borrowing:['regroup'],carry:['regroup','carrying'],carrying:['regroup'],
  divide:['division','divided','quotient'],dividing:['divide'],division:['divide'],share:['division'],split:['division'],
  fraction:['fractions'],fractions:['fraction'],decimal:['decimals'],percentage:['percent'],percents:['percent'],
  cross:['proportion'],proportion:['proportions','missing'],proportions:['proportion'],ratio:['ratios'],ratios:['ratio'],rate:['rates','unit'],
  solve:['equation','solving'],solving:['solve','equation'],equation:['equations'],equations:['equation'],unknown:['variable','missing'],letter:['variable'],letters:['variable'],
  x:['equation','variable'],negative:['negatives','integers'],negatives:['negative'],integer:['integers'],integers:['negative'],
  power:['exponent','powers'],powers:['exponent'],exponent:['exponents','power'],squared:['square','exponent'],root:['roots','square'],roots:['root'],
  graph:['graphing','graphs','plot'],graf:['graphing','graphs','plot'],plot:['graph','coordinate'],line:['slope','linear'],slope:['line','rise','run'],
  bigger:['greater','compare'],smaller:['less','compare'],larger:['greater'],compare:['comparing'],
  foil:['multiply','binomials'],brackets:['parentheses','distributive'],parentheses:['brackets'],expand:['distributive','multiply'],factor:['factoring','factors'],factoring:['factor'],
  quadratic:['quadratics'],formula:['formulas'],simplify:['simplifying','simplest'],reduce:['simplify','simplest'],lowest:['simplest'],
  mean:['average'],average:['mean'],word:['story'],story:['word'],discount:['sale','off'],tax:['percent'],tip:['percent'],
  pemdas:['order','operations'],bodmas:['order','operations'],gems:['order','operations'],gcf:['greatest','common','factor'],lcm:['least','common','multiple'],lcd:['common','denominator'],
  remainder:['division','long'],long:['division'],timetable:['multiplication','facts'],tables:['facts'],
  half:['fraction','halves'],halves:['fraction'],quarter:['fourths','fraction'],
  system:['systems','two','equations'],systems:['system'],inequality:['inequalities'],inequalities:['inequality'],
  scientific:['notation'],function:['functions'],functions:['function'],
  convert:['conversion','change'],units:['unit','conversion'],miles:['units'],
  interest:['simple'],growth:['exponential'],decay:['exponential'],parabola:['quadratic','vertex'],vertex:['parabola']};
const sound=s=>s.replace(/shuns?\b/g,m=>m.endsWith('s')?'tions':'tion').replace(/ph/g,'f').replace(/kw/g,'qu').replace(/ck\b/g,'c');
function words(s){return norm(s).toLowerCase().replace(/[^a-z0-9%]+/g,' ').split(' ').filter(Boolean).map(sound)}
const stem=w=>w.length>4&&/ies$/.test(w)?w.slice(0,-3)+'y':w.length>3&&/s$/.test(w)&&!/ss$/.test(w)?w.slice(0,-1):w;
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));mn=Math.min(mn,c[j])}if(mn>max)return max+1;p=c}return p[b.length]}
let IDX=null;
function buildIndex(cards){IDX=cards.map(c=>{const f={};const put=(txt,w)=>{for(const t of words(txt)){const k=stem(t);f[k]=Math.max(f[k]||0,w)}};
  put(c.t,3);(c.aka||[]).forEach(a=>put(a,2.5));(c.ask||[]).forEach(a=>put(a,1.2));(c.see||[]).forEach(a=>put(a,1.5));(c.words||[]).forEach(w=>put(w[0],1.5));
  (c.steps||[]).forEach(a=>put(a,.6));(c.methods||[]).forEach(m=>{put(m.n,1.5);m.steps.forEach(a=>put(a,.6))});(c.mistakes||[]).forEach(a=>put(a,.4));put(M.STRANDS[c.s]?.n||'',1);
  return{c,f,keys:Object.keys(f)}});return IDX}
function search(q,opt={}){q=String(q??'').slice(0,200);const cards=M.CARDS;if(!IDX||IDX.length!==cards.length)buildIndex(cards);
  const qt=words(q).filter(w=>!STOP.has(w));const out=new Map();
  const phrase=words(q).join(' ');
  const rec=recognize(q);rec.forEach((r,i)=>{const c=cards.find(x=>x.id===r.id);if(c)out.set(c.id,{c,score:100-i,why:'Looks like: '+r.why})});
  if(qt.length){for(const e of IDX){let total=0,hit=0;
      for(const raw of qt){const t=stem(raw);const alts=[t,...(SYN[raw]||SYN[t]||[]).map(stem)];let best=0;
        for(const [ai,a] of alts.entries()){const mult=ai?0.8:1;
          if(e.f[a])best=Math.max(best,e.f[a]*mult);
          if(a.length>=3)for(const k of e.keys){if(k.length>a.length&&k.startsWith(a))best=Math.max(best,e.f[k]*.8*mult);
            else if(a.length>=4&&!/\d/.test(a)){const d=lev(a,k,a.length>=7?2:1);if(d<=(a.length>=7?2:1))best=Math.max(best,e.f[k]*.6*mult)}}}
        if(best>0){hit++;total+=best}}
      if(!hit)continue;let score=total*Math.pow(hit/qt.length,2);
      if(phrase.length>=5&&[e.c.t,...(e.c.aka||[])].some(a=>words(a).join(' ')===phrase))score+=3;if(opt.band!=null&&inBand(e.c,opt.band))score*=1.25;
      const prev=out.get(e.c.id);if(prev)prev.score+=score;else if(score>=1)out.set(e.c.id,{c:e.c,score})}}
  return[...out.values()].sort((a,b)=>b.score-a.score||a.c.g[0]-b.c.g[0]).slice(0,opt.limit||12)}

/* ---------- bands and grade labels ---------- */
M.BANDS=[{id:0,n:'K–2',lo:0,hi:2},{id:1,n:'3–5',lo:3,hi:5},{id:2,n:'6–8',lo:6,hi:8},{id:3,n:'Algebra 1',lo:9,hi:9},{id:4,n:'Algebra 2',lo:10,hi:10}];
function inBand(c,b){const B=M.BANDS[b];return B&&c.g[0]<=B.hi&&c.g[1]>=B.lo}
const gname=g=>g===0?'K':g===9?'Algebra 1':g===10?'Algebra 2':String(g);
function grades(c){const [a,b]=c.g;if(a===b)return a>=9?gname(a):'Grade '+gname(a);if(a>=9)return `${gname(a)} to ${gname(b)}`;return b>=9?`Grade ${gname(a)} to ${gname(b)}`:`Grades ${gname(a)}–${gname(b)}`}

/* problem for a card and seed; every generator returns {q, a (answer spec), steps} */
function problem(card,seed){const R=rng(seed);return card.gen(R)}

Object.assign(M,{rng,gcd,lcm,fr,mixed,num,neg,pm,co,pmx,poly,factors,isPrime,sqfree,norm,parseNum,parseExpr,evalAst,equiv,check,recognize,search,buildIndex,inBand,grades,problem,lev});
})(typeof window!=='undefined'?window:globalThis);
