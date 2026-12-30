// Wording, search and read-aloud checks from the Dec 30 Math tab check.
// Run: node tests/math-check-test.js
global.window=global;for(const f of ['engine','library','library2','examples','harder'])require('../math/'+f+'.js');
const M=HWQMath,fs=require('fs'),path=require('path');let pass=0,fail=0;const R=[];
function check(name,ok,info){R.push((ok?'PASS ':'FAIL ')+name+(ok?'':'  -> '+JSON.stringify(info).slice(0,300)));ok?pass++:fail++}
// 1. Wording in every problem the app shows (usual, other forms, harder forms)
const bad={'"1x" for x':/(^|[^\d.\/,⁰-⁹])1[a-z](?![a-z])/,'"a" before a vowel sound':/\b[Aa] (8\d{0,2}|11|18)(?!\d|,\d)\b|\b[Aa] (octagon|angle|acute|obtuse|hour|inch|eight)\b/,'plain hyphen for minus':/(^|[\s(=])-\d/,'"− −" or "+ −" without brackets':/[−+] −\d/,'double period':/\.\.(\s|$)/,'undefined or NaN':/undefined|NaN/};
const hits={};for(const k in bad)hits[k]=[];
const scan=(id,p)=>{if(!p)return;for(const t of [p.q,...(p.steps||[])])for(const k in bad)if(bad[k].test(t)&&hits[k].length<3)hits[k].push(id+': '+t)};
for(const c of M.CARDS){for(let s=1;s<=60;s++)scan(c.id,M.problem(c,s));
  M.forms(c).forEach((f,i)=>{for(let s=1;s<=25;s++)scan(c.id,M.formProblem(c,i,s))});
  M.hardForms(c).forEach((f,i)=>{for(let s=1;s<=25;s++)scan(c.id,M.hardProblem(c,i,s))})}
for(const k in bad)check('no '+k+' in any problem',!hits[k].length,hits[k]);
check('tidy keeps 11x, 0.1x and 1/1x',M.tidy('11x + 0.1x = 1/1x')==='11x + 0.1x = 1/1x');
check('tidy fixes 1x, a 8 and − −',M.tidy('2x + 1x is a 8 m wall, 3 − −4')==='2x + x is an 8 m wall, 3 − (−4)');
// 2. Search finds the right guide in the top 2 for kid-style questions
const want={'8 x 7':'mult-facts','3.4 x 2.1':'mult-decimals','2 1/3 x 1 1/2':'mult-fractions','0.75 as a fraction':'frac-dec-pct','turn 3/8 into a decimal':'frac-dec-pct','a^2+b^2=c^2':'pythagorean','solve 3x - 7 = 11':'two-step','solve for x 2(x+3)=14':'multi-step','graph y=2x+1':'slope-intercept','factor x^2+5x+6':'quadratic-factoring','average of 4 7 9':'mean-median-mode','median of 3 8 2 9 5':'mean-median-mode','simplify 12/18':'simplify-fractions','2/3 of 12':'mult-fractions','gcf of 12 and 18':'gcf-lcm','lcm of 4 and 6':'gcf-lcm','is 51 prime':'factors-multiples','how many cm in a meter':'unit-conversion','convert 5 feet to inches':'unit-conversion','what time is 2 hours after 10:30':'tell-time','36 / 4':'long-div','0.6 / 0.2':'div-decimals','square root of 81':'square-roots','absolute value of -7':'absolute-value','log base 2 of 8':'logarithms','x/4 = 3':'one-step-mult','2 1/4 / 3/8':'div-fractions','2 1/4/3/8':'div-fractions','3x + 2x':'combine-like-terms','|x - 3| = 5':'abs-value-eq','x^2 - 9':'factor-diff-squares','what is 15% of 60':'percent-of'};
for(const [q,id] of Object.entries(want)){const r=M.search(q).map(o=>o.c.id);check(`search "${q}" finds ${id}`,r.slice(0,2).includes(id),r.slice(0,3))}
// 3. Read-aloud says math symbols in words
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');const src=html.slice(html.indexOf('function spoken(t)'));
const spoken=new Function(src.slice(0,src.indexOf('\nfunction mSay'))+';return spoken')();
const say={'3/4 + 1/6':/3 over 4 \+ 1 over 6/,'2 1/4 ÷ 3/8':/2 and 1 over 4 divided by 3 over 8/,'−7 − (−9)':/negative 7 minus \(negative 9\)/,'x² − 9':/x squared minus 9/,'10^−3':/10 to the power of negative 3/,'√49':/square root of 49/,'x ≤ 5':/x is less than or equal to 5/};
for(const [t,re] of Object.entries(say))check(`read-aloud of "${t}"`,re.test(spoken(t)),spoken(t));
console.log(R.join('\n'));console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
