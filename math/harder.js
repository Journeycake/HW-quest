/* HW-quest math: a "Harder" level for every guide.
   Each guide gets one or more harder problem forms that stay inside the guide's own topic:
   bigger or less friendly numbers, more steps, mixed numbers, longer word problems.
   The usual problems stay the default; the kid picks "Harder" in Worked examples or Try one.
   M.hardForms(card) lists a guide's harder forms; M.hardProblem(card, i, seed) builds one;
   M.hardExamples(card, n, k) picks n different harder worked examples.
   Every generator returns {q, a, steps, src}, like the guides' own: src is a plain machine form
   that tests/math-hard-test.js checks independently of the app's checker.
   Runs on the device; loaded after the libraries and examples.js. */
(function(root){
'use strict';
const M=root.HWQMath;if(!M)return;
const {fr,mixed,num,gcd,lcm,factors,isPrime,sqfree}=M;
const n=v=>num(v),comma=v=>Number(v).toLocaleString('en-US').replace('-','−');
const N=(k,v,x)=>({k,v,...x});
const NAMES=['Maya','Leo','Ava','Sam','Noah','Zoe','Eli','Mia','Omar','Lily','Kai','Rosa'];
const two=R=>{const a=R.pick(NAMES);let b=R.pick(NAMES);while(b===a)b=R.pick(NAMES);return[a,b]};
const fs=(a,b)=>fr(a,b).replace('-','−');
const ms=(a,b)=>mixed(a,b).replace('-','−');
const paren=v=>v<0?`(${n(v)})`:n(v);
const usd=v=>'$'+(Number.isInteger(v)?comma(v):Number(v).toFixed(2));
const r6=v=>Math.round(v*1e6)/1e6;
const sum=a=>a.reduce((x,y)=>x+y,0);
const sup=k=>String(k).replace(/-/g,'⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const PL=['ones','tens','hundreds','thousands','ten-thousands','hundred-thousands'];
const cap=s=>s[0].toUpperCase()+s.slice(1);
const GCD=`((x,y)=>{x=Math.abs(x);y=Math.abs(y);while(y)[x,y]=[y,x%y];return x})`;   // for src strings
function colAdd(a,b){const A=String(a).split('').reverse(),B=String(b).split('').reverse(),out=[];let c=0;
  for(let i=0;i<Math.max(A.length,B.length);i++){const x=+(A[i]||0),y=+(B[i]||0),s=x+y+c,t=`${cap(PL[i])}: ${x} + ${y}${c?' + 1 carried':''} = ${s}.`;
    if(s>=10){out.push(t+` Write ${s%10} and carry 1 to the ${PL[i+1]}.`);c=1}else{out.push(t+` Write ${s}.`);c=0}}
  if(c)out.push('Write the carried 1 at the front.');return out}
function colSub(a,b){const A=String(a).split('').reverse().map(Number),B=String(b).split('').reverse().map(Number),out=[];
  for(let i=0;i<A.length;i++){const y=B[i]||0;
    if(A[i]<y){A[i+1]-=1;out.push(`${cap(PL[i])}: ${A[i]} is less than ${y}, so borrow 1 from the ${PL[i+1]}. ${A[i]+10} − ${y} = ${A[i]+10-y}.`);A[i]+=10}
    else if(i<B.length)out.push(`${cap(PL[i])}: ${A[i]} − ${y} = ${A[i]-y}.`);
    else out.push(`${cap(PL[i])}: bring down ${A[i]}.`)}
  return out}
function longDiv(nm,d){const ds=String(nm).split('').map(Number),out=[];let cur=0,q='',started=false;
  for(let i=0;i<ds.length;i++){cur=cur*10+ds[i];
    if(!started&&cur<d&&i<ds.length-1){out.push(`${d} does not go into ${cur}, so use the first ${i+2} digits.`);continue}
    started=true;const k=Math.floor(cur/d),m=k*d,r=cur-m;q+=k;
    out.push(`Divide: ${cur} ÷ ${d} = ${k}. Multiply: ${k} × ${d} = ${m}. Subtract: ${cur} − ${m} = ${r}.`);
    if(i<ds.length-1)out.push(`Bring down the ${ds[i+1]} to make ${r*10+ds[i+1]}.`);cur=r}
  out.push(cur?`Answer: ${+q} R ${cur}`:`Answer: ${+q}`);return out}

const H={};

/* ================= A. Whole numbers and operations ================= */
H['count-on']=[
 {f:'Count on from a bigger number',gen(R){const a=R.int(21,89),b=R.int(2,5),seq=Array.from({length:b},(_,i)=>a+i+1).join(', ');
   return{q:`${b} + ${a} = ?`,a:N('num',a+b),src:`${b}+${a}`,steps:[`Start with the bigger number: ${a}. (You can add in any order.)`,`Count up ${b}: ${seq}.`,`${b} + ${a} = ${a+b}`]}}},
 {f:'Missing number',gen(R){const a=R.int(12,40),b=R.int(2,5),seq=Array.from({length:b},(_,i)=>a+i+1).join(', ');
   return{q:`${a} + ? = ${a+b}`,a:N('num',b),src:`${a+b}-${a}`,steps:[`Start at ${a} and count up to ${a+b}: ${seq}.`,`That is ${b} counts, so ? = ${b}.`,`Check: ${a} + ${b} = ${a+b}.`]}}}];
H['make-ten']=[
 {f:'Make the next ten',gen(R){const o=R.int(6,9),a=R.int(1,8)*10+o,k=10-o,b=R.int(k+1,9),t=a+k;
   return{q:`${a} + ${b} = ?`,a:N('num',a+b),src:`${a}+${b}`,steps:[`${a} needs ${k} to make the next ten, ${t}.`,`Split ${b} into ${k} and ${b-k}.`,`${a} + ${k} = ${t}.`,`${t} + ${b-k} = ${a+b}.`]}}},
 {f:'Three numbers',gen(R){const a=R.int(6,9),b=R.int(11-a,9),c=R.int(2,9),k=10-a;
   return{q:`${a} + ${b} + ${c} = ?`,a:N('num',a+b+c),src:`${a}+${b}+${c}`,steps:[`${a} needs ${k} to make 10, so split ${b} into ${k} and ${b-k}.`,`${a} + ${b} = 10 + ${b-k} = ${a+b}.`,`Now add ${c}: ${a+b} + ${c} = ${a+b+c}.`]}}}];
H['sub-count-up']=[
 {f:'Two-digit numbers',gen(R){const b=R.int(1,6)*10+R.int(1,9),t1=Math.ceil(b/10)*10,a=R.int(t1+11,99),t2=Math.floor(a/10)*10;if(a%10===0)return null;
   const j1=t1-b,j2=t2-t1,j3=a-t2;
   return{q:`${a} − ${b} = ?`,a:N('num',a-b),src:`${a}-${b}`,steps:[`Start at ${b}.`,`From ${b} to ${t1} is ${j1}.`,`From ${t1} to ${t2} is ${j2}.`,`From ${t2} to ${a} is ${j3}.`,`${j1} + ${j2} + ${j3} = ${a-b}, so ${a} − ${b} = ${a-b}.`]}}},
 {f:'Story',gen(R){const b=R.int(2,5)*10+R.int(1,9),t1=Math.ceil(b/10)*10,a=t1+R.int(1,4)*10+R.int(1,9),[p]=two(R),t2=Math.floor(a/10)*10,j1=t1-b,j2=t2-t1,j3=a-t2;
   return{q:`${p} has read ${b} pages of a ${a}-page book. How many pages are left?`,a:N('num',a-b),src:`${a}-${b}`,steps:[`"How many are left" means ${a} − ${b}. Count up from ${b}.`,`${b} to ${t1} is ${j1}, ${t1} to ${t2} is ${j2}, ${t2} to ${a} is ${j3}.`,`${j1} + ${j2} + ${j3} = ${a-b} pages.`]}}}];
H['skip-count']=[
 {f:'Count back',gen(R){const k=R.pick([2,5,10,25,100]),s0=k*R.int(8,20),seq=[0,1,2].map(i=>s0-i*k);
   return{q:`Count back by ${k}s: ${seq.map(comma).join(', ')}, ?`,a:N('num',s0-3*k),src:`${seq[2]}-${k}`,steps:[`Each number is ${k} less than the one before.`,`${comma(seq[2])} − ${k} = ${comma(s0-3*k)}.`]}}},
 {f:'Start in the middle',gen(R){const k=R.pick([5,10,25,100]),s0=k*R.int(3,12)+(k===100?R.pick([30,50]):k===10?R.int(1,9):0),seq=[0,1,2].map(i=>s0+i*k);
   return{q:`Count by ${k}s: ${seq.map(comma).join(', ')}, ?, ?. What is the second missing number?`,a:N('num',s0+4*k),src:`${s0}+4*${k}`,steps:[`Each number is ${k} more than the one before.`,`${comma(seq[2])} + ${k} = ${comma(s0+3*k)}.`,`${comma(s0+3*k)} + ${k} = ${comma(s0+4*k)}.`]}}}];
H['even-odd']=[
 {f:'Even or odd product',gen(R){const a=R.int(11,99),b=R.int(11,99),ev=(a*b)%2===0;
   return{q:`Without multiplying, is ${a} × ${b} even or odd?`,a:N('choice',ev?'even':'odd',{opts:['even','odd']}),src:`choice:(${a}*${b})%2===0?'even':'odd'`,steps:[`${a} is ${a%2?'odd':'even'} and ${b} is ${b%2?'odd':'even'}.`,ev?'If either number is even, the product is even.':'Odd × odd is always odd.',`So ${a} × ${b} is ${ev?'even':'odd'}.`]}}},
 {f:'Sum of three',gen(R){const xs=[R.int(101,999),R.int(101,999),R.int(101,999)],odd=xs.filter(x=>x%2).length,ev=odd%2===0;
   return{q:`Is ${xs.join(' + ')} even or odd?`,a:N('choice',ev?'even':'odd',{opts:['even','odd']}),src:`choice:(${xs.join('+')})%2===0?'even':'odd'`,steps:[`Look at the ones digits: ${xs.map(x=>x%10).join(', ')}. ${odd} of the numbers ${odd===1?'is':'are'} odd.`,`Each pair of odd numbers makes an even sum, so ${odd===0?'no':odd} odd number${odd===1?'':'s'} ${ev?'gives':'leaves'} an ${ev?'even':'odd'} total.`,`The sum is ${ev?'even':'odd'}.`]}}}];
H['place-value']=[
 {f:'Six-digit number',gen(R){let ds;do{ds=[R.int(1,9),R.int(0,9),R.int(0,9),R.int(0,9),R.int(0,9),R.int(0,9)]}while(new Set(ds).size<6);const x=+ds.join(''),i=R.int(2,5),d=ds[5-i];if(!d)return null;
   return{q:`What is the value of the digit ${d} in ${comma(x)}?`,a:N('num',d*10**i),src:`${d}*10^${i}`,steps:[`Place names from the right: ones, tens, hundreds, thousands, ten-thousands, hundred-thousands.`,`${d} is in the ${PL[i]} place.`,`${d} × ${comma(10**i)} = ${comma(d*10**i)}.`]}}},
 {f:'Regroup the parts',gen(R){const t=R.int(1,8),h=R.int(11,19),te=R.int(1,9),o=R.int(1,9),v=t*1000+h*100+te*10+o;
   return{q:`What number is ${t} thousands, ${h} hundreds, ${te} tens and ${o} ones?`,a:N('num',v),src:`${t}*1000+${h}*100+${te}*10+${o}`,steps:[`${h} hundreds is ${h*100}, which is 1 thousand and ${h-10} hundreds.`,`So it is ${t+1} thousands, ${h-10} hundreds, ${te} tens and ${o} ones.`,`${comma(t*1000)} + ${comma(h*100)} + ${te*10} + ${o} = ${comma(v)}.`]}}}];
H['compare-numbers']=[
 {f:'Six-digit numbers',gen(R){const a=R.int(100000,999999),s=String(a).split(''),i=R.int(2,5);let d=R.int(0,9);if(d===+s[i])d=(d+1)%10;s[i]=String(d);const b=+s.join(''),r=a>b?'>':'<';
   return{q:`${comma(a)} ? ${comma(b)}`,a:N('choice',r,{opts:['<','>','=']}),src:`choice:${a}>${b}?'>':${a}<${b}?'<':'='`,steps:[`Both have 6 digits, so compare from the left.`,`The digits match until the ${PL[5-i]} place: ${String(a)[i]} and ${d}.`,`${String(a)[i]} ${r} ${d}, so ${comma(a)} ${r} ${comma(b)}.`]}}},
 {f:'Compare sums',gen(R){const a=R.int(200,800),b=R.int(100,500),c=a+R.int(-30,30),d=a+b-c+R.pick([-10,-1,0,1,10]),L=a+b,Rr=c+d,r=L>Rr?'>':L<Rr?'<':'=';if(d<1)return null;
   return{q:`${a} + ${b} ? ${c} + ${d}`,a:N('choice',r,{opts:['<','>','=']}),src:`choice:(${a}+${b})>(${c}+${d})?'>':(${a}+${b})<(${c}+${d})?'<':'='`,steps:[`Work out each side: ${a} + ${b} = ${L}.`,`${c} + ${d} = ${Rr}.`,`${L} ${r} ${Rr}, so the answer is ${r}.`]}}}];
H['add-regroup']=[
 {f:'Four-digit numbers',gen(R){let a,b,c;do{a=R.int(1000,8999);b=R.int(1000,9999-a);c=[0,1,2,3].filter(i=>Math.floor(a/10**i)%10+Math.floor(b/10**i)%10>=9).length}while(c<2);
   return{q:`${comma(a)} + ${comma(b)} = ?`,a:N('num',a+b),src:`${a}+${b}`,steps:[...colAdd(a,b),`Answer: ${comma(a+b)}`]}}},
 {f:'Three numbers',gen(R){const xs=[R.int(100,999),R.int(100,999),R.int(10,99)],s1=xs[0]+xs[1];
   return{q:`${xs.join(' + ')} = ?`,a:N('num',sum(xs)),src:xs.join('+'),steps:[`Add the first two: ${xs[0]} + ${xs[1]}.`,...colAdd(xs[0],xs[1]),`So ${xs[0]} + ${xs[1]} = ${comma(s1)}. Now add ${xs[2]}.`,...colAdd(s1,xs[2]),`Answer: ${comma(sum(xs))}`]}}}];
H['sub-regroup']=[
 {f:'Four-digit numbers',gen(R){let a,b,k;do{a=R.int(2000,9999);b=R.int(1000,a-500);k=0;const A=String(a),B=String(b).padStart(4,'0');for(let i=0;i<4;i++)if(+A[3-i]<+B[3-i])k++}while(/0/.test(String(a))||k<2);
   return{q:`${comma(a)} − ${comma(b)} = ?`,a:N('num',a-b),src:`${a}-${b}`,steps:[...colSub(a,b),`Answer: ${comma(a-b)}. Check: ${comma(a-b)} + ${comma(b)} = ${comma(a)}.`]}}},
 {f:'Story',gen(R){let a,b;do{a=R.int(301,999);b=R.int(101,a-50)}while(/0/.test(String(a))||(a%10)>=(b%10));const [p]=two(R);
   return{q:`${p}'s school needs ${a} points to win a pizza party. They have ${b}. How many more points do they need?`,a:N('num',a-b),src:`${a}-${b}`,steps:[`"How many more" means take away: ${a} − ${b}.`,...colSub(a,b),`They need ${a-b} more points.`]}}}];
H['sub-zeros']=[
 {f:'Two zeros in a row',gen(R){const th=R.int(3,9),o=R.int(0,5),a=th*1000+o,bt=R.int(1,th-1),bh=R.int(1,9),bte=R.int(1,9),bo=R.int(o+1,9),b=bt*1000+bh*100+bte*10+bo;
   return{q:`${comma(a)} − ${comma(b)} = ?`,a:N('num',a-b),src:`${a}-${b}`,steps:[`The ones need to borrow, but the hundreds and tens are both 0.`,`Borrow from the ${th} thousands: ${th} becomes ${th-1}, the hundreds become 9, the tens become 9, and the ones become ${o+10}.`,`Ones: ${o+10} − ${bo} = ${o+10-bo}. Tens: 9 − ${bte} = ${9-bte}.`,`Hundreds: 9 − ${bh} = ${9-bh}. Thousands: ${th-1} − ${bt} = ${th-1-bt}.`,`Answer: ${comma(a-b)}`]}}},
 {f:'Making change',gen(R){const P=R.pick([10,20,50,100]),c=R.int(101,P*100-1);if(c%10===0||c%100<10)return null;const v=P*100-c;
   return{q:`Something costs ${usd(c/100)}. You pay with a $${P} bill. How much change do you get, in cents?`,a:N('num',v),src:`${P*100}-${c}`,steps:[`$${P} is ${comma(P*100)} cents, and the price is ${c} cents.`,`${comma(P*100)} − ${c}: the zeros mean you borrow across them. Every 0 becomes 9 and the ones become 10.`,`${comma(P*100)} − ${c} = ${comma(v)} cents (${usd(v/100)}).`]}}}];
H['ops-word-problems']=[
 {f:'Three steps',gen(R){const k=R.int(3,8),p=R.int(6,12),g=R.int(3,6),left=g*R.int(3,9),u=k*p-left;if(u<2)return null;
   return{q:`A class buys ${k} packs of ${p} pencils. They use ${u} pencils. Then they share the rest equally among ${g} tables. How many pencils does each table get?`,a:N('num',left/g),src:`(${k}*${p}-${u})/${g}`,steps:[`Packs of the same size means multiply: ${k} × ${p} = ${k*p} pencils.`,`Use some means take away: ${k*p} − ${u} = ${left}.`,`Share equally means divide: ${left} ÷ ${g} = ${left/g}.`,`Each table gets ${left/g} pencils.`]}}},
 {f:'Money story',gen(R){const [p]=two(R),s=R.int(20,60),w=R.int(3,6),e=R.int(4,9),c=R.int(15,s+w*e-5),v=s+w*e-c;
   return{q:`${p} has $${s}. ${p} earns $${e} a week for ${w} weeks, then buys a game for $${c}. How much money is left?`,a:N('num',v),src:`${s}+${w}*${e}-${c}`,steps:[`Earnings: ${w} weeks × $${e} = $${w*e}.`,`Total before buying: $${s} + $${w*e} = $${s+w*e}.`,`After the game: $${s+w*e} − $${c} = $${v}.`]}}}];
H['mult-meaning']=[
 {f:'Rows added',gen(R){const r=R.int(3,8),c=R.int(4,9),s=R.int(2,5),it=R.pick(['plants','chairs','desks','stamps']);
   return{q:`A garden has ${r} rows with ${c} ${it} in each row. ${s} more rows of ${c} are added. How many ${it} are there now?`,a:N('num',(r+s)*c),src:`(${r}+${s})*${c}`,steps:[`Rows now: ${r} + ${s} = ${r+s}.`,`Each row has ${c}, so ${r+s} × ${c}.`,`${r+s} × ${c} = ${(r+s)*c}.`]}}},
 {f:'Two arrays',gen(R){const a=R.int(2,6),b=R.int(3,9),c=R.int(2,6),d=R.int(3,9);
   return{q:`One box of eggs has ${a} rows of ${b}. Another has ${c} rows of ${d}. How many eggs in both boxes?`,a:N('num',a*b+c*d),src:`${a}*${b}+${c}*${d}`,steps:[`First box: ${a} × ${b} = ${a*b}.`,`Second box: ${c} × ${d} = ${c*d}.`,`Both: ${a*b} + ${c*d} = ${a*b+c*d}.`]}}}];
H['mult-facts']=[
 {f:'Elevens and twelves',gen(R){const a=R.pick([11,12]),b=R.int(3,12),p=a*b;
   return{q:`${a} × ${b} = ?`,a:N('num',p),src:`${a}*${b}`,steps:[`Split ${a} into 10 and ${a-10}.`,`10 × ${b} = ${10*b} and ${a-10} × ${b} = ${(a-10)*b}.`,`${10*b} + ${(a-10)*b} = ${p}.`]}}},
 {f:'Three numbers',gen(R){const t=R.pick([[2,5],[4,5],[5,2],[5,4],[2,3],[3,4]]),c=R.int(3,9),v=t[0]*t[1]*c;
   return{q:`${t[0]} × ${c} × ${t[1]} = ?`,a:N('num',v),src:`${t[0]}*${c}*${t[1]}`,steps:[`You can multiply in any order. Start with the easy pair: ${t[0]} × ${t[1]} = ${t[0]*t[1]}.`,`Then ${t[0]*t[1]} × ${c} = ${v}.`]}}}];
H['div-meaning']=[
 {f:'Twelves story',gen(R){const b=R.pick([11,12]),q=R.int(3,12),T=b*q;
   return{q:`${T} students are put into teams of ${b}. How many teams are there?`,a:N('num',q),src:`${T}/${b}`,steps:[`Teams of ${b} means ${T} ÷ ${b}.`,`Ask: ${b} × ? = ${T}.`,`${b} × ${q} = ${T}, so there are ${q} teams.`]}}},
 {f:'Two shares',gen(R){const a=R.int(2,5),b=R.int(2,5),q=R.int(2,6),T=a*b*q;
   return{q:`${T} ÷ ${a} ÷ ${b} = ?`,a:N('num',q),src:`${T}/${a}/${b}`,steps:[`Work left to right. ${T} ÷ ${a} = ${b*q}.`,`${b*q} ÷ ${b} = ${q}.`,`Check: ${q} × ${b} × ${a} = ${T}.`]}}}];
H['rounding']=[
 {f:'Bigger numbers',gen(R){const x=R.int(10000,999999),p=R.pick([100,1000,10000]),r=Math.round(x/p)*p,nxt=Math.floor(x/(p/10))%10,nm={100:'hundred',1000:'thousand',10000:'ten thousand'}[p];
   return{q:`Round ${comma(x)} to the nearest ${nm}.`,a:N('num',r),src:`Math.round(${x}/${p})*${p}`,steps:[`Look at the digit just right of the ${nm}s place: ${nxt}.`,`${nxt} is ${nxt>=5?'5 or more, so round up':'4 or less, so keep it'}. Every digit after it becomes 0.`,`Answer: ${comma(r)}`]}}},
 {f:'It rolls over',gen(R){const p=R.pick([10,100]),hi=R.int(1,9)*p*10+(p*10-p),x=hi+R.int(p/2,p-1),r=Math.round(x/p)*p;
   return{q:`Round ${comma(x)} to the nearest ${p===10?'ten':'hundred'}.`,a:N('num',r),src:`Math.round(${x}/${p})*${p}`,steps:[`The digit right of the ${p===10?'tens':'hundreds'} place is 5 or more, so round up.`,`The ${p===10?'tens':'hundreds'} digit is 9, so rounding up carries into the next place.`,`Answer: ${comma(r)}`]}}}];
H['powers-of-10']=[
 {f:'Decimals and thousands',gen(R){const k=R.pick([100,1000]),z=String(k).length-1,mul=R()<.5,x=mul?R.int(11,999)/1000:R.int(11,999)/10,v=r6(mul?x*k:x/k);
   return{q:`${n(x)} ${mul?'×':'÷'} ${comma(k)} = ?`,a:N('num',v),src:`${x}${mul?'*':'/'}${k}`,steps:[`${comma(k)} has ${z} zeros, so move the decimal point ${z} places to the ${mul?'right':'left'}.`,mul?'Fill empty places with zeros if you need to.':'Put zeros in front if you run out of digits.',`Answer: ${n(v)}`]}}},
 {f:'Two steps',gen(R){const x=R.int(2,99),a=R.pick([10,100,1000]),b=R.pick([10,100]),v=r6(x*a/b);
   return{q:`${x} × ${comma(a)} ÷ ${b} = ?`,a:N('num',v),src:`${x}*${a}/${b}`,steps:[`× ${comma(a)}: ${x} → ${comma(x*a)}.`,`÷ ${b}: move the point ${String(b).length-1} place${b>10?'s':''} left.`,`Answer: ${comma(v)}`]}}}];
H['mult-1digit']=[
 {f:'Four-digit number',gen(R){const a=R.int(1023,9899),b=R.int(3,9),parts=String(a).split('').map((d,i,s)=>+d*10**(s.length-1-i)).filter(Boolean);if(parts.length<3)return null;
   return{q:`${comma(a)} × ${b} = ?`,a:N('num',a*b),src:`${a}*${b}`,steps:[`Break apart: ${comma(a)} = ${parts.map(comma).join(' + ')}.`,...parts.map(p=>`${comma(p)} × ${b} = ${comma(p*b)}`),`Add: ${parts.map(p=>comma(p*b)).join(' + ')} = ${comma(a*b)}.`]}}},
 {f:'Story',gen(R){const a=R.int(125,875),b=R.int(4,9),parts=String(a).split('').map((d,i,s)=>+d*10**(s.length-1-i)).filter(Boolean);
   return{q:`A school bus drives ${a} miles a week. How many miles does it drive in ${b} weeks?`,a:N('num',a*b),src:`${a}*${b}`,steps:[`${b} weeks of ${a} miles means ${a} × ${b}.`,...parts.map(p=>`${p} × ${b} = ${comma(p*b)}`),`Add: ${parts.map(p=>comma(p*b)).join(' + ')} = ${comma(a*b)} miles.`]}}}];
H['mult-2digit']=[
 {f:'Three-digit by two-digit',gen(R){const a=R.int(102,989),b=R.int(12,98),o=b%10,t=b-o;if(!o)return null;
   return{q:`${a} × ${b} = ?`,a:N('num',a*b),src:`${a}*${b}`,steps:[`Multiply by the ones: ${a} × ${o} = ${comma(a*o)}.`,`Multiply by the tens: ${a} × ${t} = ${comma(a*t)}.`,`Add: ${comma(a*o)} + ${comma(a*t)} = ${comma(a*b)}.`]}}},
 {f:'Story',gen(R){const r=R.int(14,48),c=R.int(16,39),o=c%10,t=c-o;if(!o)return null;
   return{q:`A stadium section has ${r} rows with ${c} seats in each row. How many seats is that?`,a:N('num',r*c),src:`${r}*${c}`,steps:[`Equal rows means multiply: ${r} × ${c}.`,`${r} × ${o} = ${r*o} and ${r} × ${t} = ${r*t}.`,`${r*o} + ${r*t} = ${comma(r*c)} seats.`]}}}];
H['long-div']=[
 {f:'Five-digit number',gen(R){const d=R.int(3,9),nm=R.int(10000,99999);return{q:`${comma(nm)} ÷ ${d} = ?`,a:N('rem',null,{q:Math.floor(nm/d),r:nm%d,d}),src:`${nm}/${d}`,steps:longDiv(nm,d)}}},
 {f:'Zero in the answer',gen(R){const d=R.int(3,9),q=R.int(1,9)*100+R.int(1,9),r=R.int(0,d-1),nm=d*q+r;if(nm>=10000)return null;
   return{q:`${comma(nm)} ÷ ${d} = ?`,a:N('rem',null,{q:Math.floor(nm/d),r:nm%d,d}),src:`${nm}/${d}`,steps:[...longDiv(nm,d).slice(0,-1),`When ${d} does not go in, write 0 in the answer and keep going.`,longDiv(nm,d).slice(-1)[0]]}}}];
H['long-div-2']=[
 {f:'Bigger numbers',gen(R){const d=R.int(23,89),q=R.int(102,999),r=R.int(0,d-1),nm=d*q+r;return{q:`${comma(nm)} ÷ ${d} = ?`,a:N('rem',null,{q:Math.floor(nm/d),r:nm%d,d}),src:`${nm}/${d}`,steps:longDiv(nm,d)}}},
 {f:'Story with leftovers',gen(R){const d=R.int(24,48),q=R.int(15,60),r=R.int(1,d-1),nm=d*q+r;
   return{q:`${comma(nm)} people need seats on buses that hold ${d} people each. How many buses are needed?`,a:N('num',q+1),src:`Math.ceil(${nm}/${d})`,steps:[...longDiv(nm,d),`${q} buses are full and ${r} ${r===1?'person is':'people are'} left, so one more bus is needed.`,`${q+1} buses`]}}}];
H['order-ops']=[
 {f:'Brackets and powers',gen(R){const a=R.int(2,6),b=R.int(1,5),c=R.int(2,6),d=R.int(2,6),inner=(a+b)**2-c*d,e=[2,3,4,5].find(x=>inner>0&&inner%x===0&&inner/x>1);if(!e)return null;
   return{q:`[(${a} + ${b})² − ${c} × ${d}] ÷ ${e} = ?`,a:N('num',inner/e),src:`((${a}+${b})**2-${c}*${d})/${e}`,steps:[`Inside the brackets first. Innermost: ${a} + ${b} = ${a+b}.`,`Exponent: ${a+b}² = ${(a+b)**2}.`,`Multiply: ${c} × ${d} = ${c*d}. Subtract: ${(a+b)**2} − ${c*d} = ${inner}.`,`Divide: ${inner} ÷ ${e} = ${inner/e}.`]}}},
 {f:'Left to right',gen(R){const b=R.int(2,6),c=R.int(2,5),a=b*R.int(2,8),d=R.int(2,9),e=R.int(1,9),v=a/b*c-d+e;if(v<0)return null;
   return{q:`${a} ÷ ${b} × ${c} − ${d} + ${e} = ?`,a:N('num',v),src:`${a}/${b}*${c}-${d}+${e}`,steps:[`× and ÷ go left to right: ${a} ÷ ${b} = ${a/b}, then ${a/b} × ${c} = ${a/b*c}.`,`+ and − go left to right: ${a/b*c} − ${d} = ${a/b*c-d}.`,`${a/b*c-d} + ${e} = ${v}.`]}}}];
H['factors-multiples']=[
 {f:'Prime factors',gen(R){const x=R.pick([60,72,84,90,96,108,120,126,132,150,168,180,198,210,231,286]),ps=[];let r=x;for(let p=2;r>1;p++)while(r%p===0){ps.push(p);r/=p}const big=ps[ps.length-1];
   return{q:`What is the largest prime factor of ${x}?`,a:N('num',big),src:`((x)=>{let r=x,p=2,b=1;while(r>1){while(r%p===0){r/=p;b=p}p++}return b})(${x})`,steps:[`Factor tree: keep splitting into smaller factors until every branch is prime.`,`${x} = ${ps.join(' × ')}.`,`The largest prime is ${big}.`]}}},
 {f:'How many factors',gen(R){const x=R.pick([36,48,60,64,72,80,90,96,100,120]),f=factors(x),pairs=f.filter(a=>a*a<=x);
   return{q:`How many factors does ${x} have?`,a:N('num',f.length),src:`[...Array(${x+1}).keys()].filter(k=>k&&${x}%k===0).length`,steps:[`Find factor pairs: ${pairs.map(a=>`${a} × ${x/a}`).join(', ')}.`,`List them: ${f.join(', ')}.`,`Count: ${f.length} factors.`]}}}];
H['gcf-lcm']=[
 {f:'Three numbers',gen(R){const g=R.int(2,9),ks=[R.int(2,7),R.int(2,7),R.int(2,7)];if(gcd(gcd(ks[0],ks[1]),ks[2])!==1||new Set(ks).size<3)return null;const [a,b,c]=ks.map(k=>k*g);
   return{q:`Find the greatest common factor of ${a}, ${b} and ${c}.`,a:N('num',g),src:`${GCD}(${GCD}(${a},${b}),${c})`,steps:[`GCF of ${a} and ${b}: ${gcd(a,b)}.`,`GCF of ${gcd(a,b)} and ${c}: ${g}.`,`So the GCF of all three is ${g}.`]}}},
 {f:'Word problem',gen(R){const [a,b,c]=R.pick([[4,6,10],[6,8,12],[3,4,6],[5,6,10],[4,10,12],[6,9,15]]),L=lcm(lcm(a,b),c);
   return{q:`Three lights blink together at noon. One blinks every ${a} seconds, one every ${b}, and one every ${c}. After how many seconds do they next blink together?`,a:N('num',L),src:`((l)=>l(l(${a},${b}),${c}))((x,y)=>x*y/${GCD}(x,y))`,steps:[`"Together again" means the least common multiple.`,`LCM of ${a} and ${b} is ${lcm(a,b)}.`,`LCM of ${lcm(a,b)} and ${c} is ${L}.`,`They blink together again after ${L} seconds.`]}}}];
H['integers-add']=[
 {f:'Four terms',gen(R){const a=R.nz(-20,20),b=R.int(2,15),c=R.nz(-20,20),d=R.int(2,15),s1=a+b,s2=s1+c,v=s2-d;
   return{q:`${n(a)} − (−${b}) + ${paren(c)} − ${d} = ?`,a:N('num',v),src:`${a}-(-${b})+(${c})-${d}`,steps:[`Subtracting a negative means adding: ${n(a)} − (−${b}) = ${n(a)} + ${b} = ${n(s1)}.`,`${n(s1)} + ${paren(c)} = ${n(s2)}.`,`${n(s2)} − ${d} = ${n(v)}.`]}}},
 {f:'Temperature story',gen(R){const t=R.int(-15,5),dr=R.int(5,15),up=R.int(3,20),v=t-dr+up;
   return{q:`At 6 a.m. it was ${n(t)}°F. By midnight the temperature had dropped ${dr} degrees, and then it rose ${up} degrees by noon. What was the temperature at noon?`,a:N('num',v),src:`${t}-${dr}+${up}`,steps:[`Dropped ${dr}: ${n(t)} − ${dr} = ${n(t-dr)}.`,`Rose ${up}: ${n(t-dr)} + ${up} = ${n(v)}.`,`It was ${n(v)}°F.`]}}}];
H['integers-mult']=[
 {f:'Three factors',gen(R){const a=R.nz(-9,9),b=R.nz(-6,6),c=R.nz(-5,5),v=a*b*c,negs=[a,b,c].filter(x=>x<0).length;
   return{q:`${paren(a)} × ${paren(b)} × ${paren(c)} = ?`,a:N('num',v),src:`(${a})*(${b})*(${c})`,steps:[`Sizes: ${Math.abs(a)} × ${Math.abs(b)} × ${Math.abs(c)} = ${Math.abs(v)}.`,`Count the negatives: ${negs}. An ${negs%2?'odd':'even'} number of negatives makes the answer ${negs%2?'negative':'positive'}.`,`Answer: ${n(v)}`]}}},
 {f:'Divide then multiply',gen(R){const b=R.nz(-9,9),q=R.nz(-8,8),c=R.nz(-6,6),a=b*q,v=q*c;
   return{q:`${n(a)} ÷ ${paren(b)} × ${paren(c)} = ?`,a:N('num',v),src:`(${a})/(${b})*(${c})`,steps:[`Left to right. ${n(a)} ÷ ${paren(b)} = ${n(q)} (${(a<0)===(b<0)?'same signs: positive':'different signs: negative'}).`,`${n(q)} × ${paren(c)} = ${n(v)} (${(q<0)===(c<0)?'same signs: positive':'different signs: negative'}).`,`Answer: ${n(v)}`]}}}];
H['absolute-value']=[
 {f:'Several bars',gen(R){const a=R.nz(-12,12),b=R.int(-9,9),c=R.int(-9,9),d=R.int(2,4),v=Math.abs(a)+Math.abs(b-c)*d;
   return{q:`|${n(a)}| + |${n(b)} − ${paren(c)}| × ${d} = ?`,a:N('num',v),src:`Math.abs(${a})+Math.abs(${b}-(${c}))*${d}`,steps:[`|${n(a)}| = ${Math.abs(a)}.`,`Inside the second bars: ${n(b)} − ${paren(c)} = ${n(b-c)}, so |${n(b-c)}| = ${Math.abs(b-c)}.`,`Multiply before adding: ${Math.abs(b-c)} × ${d} = ${Math.abs(b-c)*d}.`,`${Math.abs(a)} + ${Math.abs(b-c)*d} = ${v}.`]}}},
 {f:'Minus outside',gen(R){const a=R.nz(-15,15),b=R.nz(-15,15),v=-Math.abs(a)-Math.abs(b);
   return{q:`−|${n(a)}| − |${n(b)}| = ?`,a:N('num',v),src:`-Math.abs(${a})-Math.abs(${b})`,steps:[`The bars first: |${n(a)}| = ${Math.abs(a)} and |${n(b)}| = ${Math.abs(b)}.`,`The minus sign outside stays: −${Math.abs(a)} − ${Math.abs(b)}.`,`= ${n(v)}`]}}}];
H['exponents']=[
 {f:'Fraction to a power',gen(R){const b=R.int(2,5),a=R.int(1,b-1),e=R.int(2,3);if(gcd(a,b)!==1)return null;
   return{q:`(${a}/${b})^${e} = ?`,a:N('num',a**e/b**e,{frac:true,simplest:true}),src:`(${a}/${b})^${e}`,steps:[`The power applies to the top and the bottom.`,`Top: ${a}^${e} = ${a**e}. Bottom: ${b}^${e} = ${b**e}.`,`${a**e}/${b**e}`]}}},
 {f:'With a minus sign',gen(R){const b=R.int(2,5),e=R.pick([2,4]),c=R.int(2,4),f=3,v=-(b**e)+(-c)**f;
   return{q:`−${b}^${e} + (−${c})^${f} = ?`,a:N('num',v),src:`-(${b}**${e})+(-${c})**${f}`,steps:[`−${b}^${e} means −(${b}^${e}) = −${b**e}. The minus is not inside the power.`,`(−${c})^${f}: an odd power of a negative is negative, so −${c**f}.`,`−${b**e} + (−${c**f}) = ${n(v)}.`]}}}];
H['square-roots']=[
 {f:'Nearest tenth',gen(R){const r=R.int(3,12),x=r*r+R.int(2,2*r-1),v=Math.round(Math.sqrt(x)*10)/10;if(Math.abs(Math.sqrt(x)*10%1-.5)<.02)return null;
   return{q:`Estimate √${x} to the nearest tenth.`,a:N('num',v),src:`Math.round(Math.sqrt(${x})*10)/10`,steps:[`${r}² = ${r*r} and ${r+1}² = ${(r+1)**2}, so √${x} is between ${r} and ${r+1}.`,`Try tenths: ${n(v-0.1)}² = ${n(r6((v-0.1)**2))}, ${n(v)}² = ${n(r6(v*v))}, ${n(r6(v+0.1))}² = ${n(r6((v+0.1)**2))}.`,`${x} is closest to ${n(r6(v*v))}, so √${x} ≈ ${n(v)}.`]}}},
 {f:'Root of a product',gen(R){const a=R.int(2,9),b=R.int(2,9);
   return{q:`√(${a*a} × ${b*b}) = ?`,a:N('num',a*b),src:`Math.sqrt(${a*a}*${b*b})`,steps:[`√(${a*a} × ${b*b}) = √${a*a} × √${b*b}.`,`= ${a} × ${b}`,`= ${a*b}`]}}}];
H['rational-irrational']=[
 {f:'Expressions',gen(R){const items=[['√2 × √8',1,'√2 × √8 = √16 = 4, a whole number.'],['2 + √3',0,'√3 is irrational, and adding 2 keeps it irrational.'],['√(9/16)',1,'√(9/16) = 3/4.'],['0.1010010001…',0,'The pattern grows (one more 0 each time), so it never repeats.'],['√12 ÷ √3',1,'√12 ÷ √3 = √4 = 2.'],['π ÷ 2',0,'π is irrational, and half of it is still irrational.'],['√50',0,'√50 = 5√2, and √2 is irrational.'],['5/√25',1,'√25 = 5, so 5/√25 = 1.'],['−√36',1,'−√36 = −6, an integer.'],['3π − 3π',1,'3π − 3π = 0, which is rational.'],['√3 × √3',1,'√3 × √3 = 3.'],['1 + √5',0,'√5 is irrational, so 1 + √5 is too.']];
   const [x,r,why]=R.pick(items);return{q:`Is ${x} rational or irrational?`,a:N('choice',r?'rational':'irrational',{opts:['rational','irrational']}),src:`choice:'${r?'rational':'irrational'}'`,steps:[`Simplify first, then decide.`,why,`${x} is ${r?'rational':'irrational'}.`]}}}];
H['sci-notation']=[
 {f:'Three digits',gen(R){const m=R.int(101,999)/100,e=R.pick([4,5,6,7,-3,-4,-5,-6]),v=Number((m*10**e).toPrecision(12)),std=e>0?comma(Math.round(v)):v.toFixed(-e+2);
   if(R()<.5)return{q:`Write ${std} in scientific notation.`,a:N('sci',v),src:`${v}`,steps:[`Move the decimal point so one digit (not 0) is in front: ${n(m)}.`,`It moved ${Math.abs(e)} places ${e>0?'left':'right'}, so the exponent is ${n(e)}.`,`${n(m)} × 10^${n(e)}`]};
   return{q:`Write ${n(m)} × 10^${n(e)} as a normal number.`,a:N('num',v),src:`${m}*10**(${e})`,steps:[`The exponent is ${n(e)}: move the point ${Math.abs(e)} places to the ${e>0?'right':'left'}.`,`Fill empty places with zeros.`,`Answer: ${std}`]}}},
 {f:'Not quite scientific',gen(R){const m=R.int(11,99),e=R.pick([3,4,5,-3,-4]),v=Number((m*10**e).toPrecision(12)),mm=m/10;
   return{q:`Rewrite ${m} × 10^${n(e)} in correct scientific notation.`,a:N('sci',v),src:`${m}*10**(${e})`,steps:[`${m} is not between 1 and 10. ${m} = ${n(mm)} × 10.`,`So ${m} × 10^${n(e)} = ${n(mm)} × 10^1 × 10^${n(e)}.`,`Add the exponents: ${n(mm)} × 10^${n(e+1)}`]}}}];
H['exponent-rules']=[
 {f:'Two letters',gen(R){const c=R.int(2,3),a=R.int(2,5),b=R.int(2,5),p=R.int(2,3);
   return{q:`Simplify: (${c}x^${a}y^${b})^${p}`,a:N('expr',`${c**p}*x^${a*p}*y^${b*p}`,{form:'mono'}),src:`expr:(${c}*x^${a}*y^${b})^${p}`,steps:['The outside power goes to every part: the number, x and y.',`${c}^${p} = ${c**p}. (x^${a})^${p} = x^${a*p}. (y^${b})^${p} = y^${b*p}.`,`${c**p}x^${a*p}y^${b*p}`]}}},
 {f:'All the rules',gen(R){const a=R.int(2,6),b=R.int(2,6),c=R.int(2,4),d=R.int(2,4),e=R.int(1,a+b-1),k=a+b-e;
   return{q:`Simplify: (${c}x^${a})(${d}x^${b}) / x^${e}`,a:N('expr',`${c*d}x^${k}`,{form:'mono'}),src:`expr:(${c}*x^${a})*(${d}*x^${b})/x^${e}`,steps:[`Multiply the numbers: ${c} × ${d} = ${c*d}.`,`Multiply the powers: add exponents, ${a} + ${b} = ${a+b}.`,`Divide by x^${e}: subtract, ${a+b} − ${e} = ${k}.`,`${c*d}x^${k}${k===1?' (or '+(c*d)+'x)':''}`]}}}];
H['radicals-simplify']=[
 {f:'Add roots',gen(R){const r=R.pick([2,3,5,6,7]),a=R.int(2,5),b=R.int(2,6);if(a===b)return null;const x=a*a*r,y=b*b*r;
   return{q:`Simplify: √${x} + √${y}`,a:N('expr',`${a+b}*sqrt(${r})`,{form:'radical'}),src:`expr:sqrt(${x})+sqrt(${y})`,steps:[`√${x} = √${a*a} × √${r} = ${a}√${r}.`,`√${y} = √${b*b} × √${r} = ${b}√${r}.`,`Like roots add like terms: ${a}√${r} + ${b}√${r} = ${a+b}√${r}.`]}}},
 {f:'Number in front',gen(R){const k=R.int(2,5),o=R.int(2,6),r=R.pick([2,3,5,6,7,10]),x=o*o*r;
   return{q:`Simplify: ${k}√${x}`,a:N('expr',`${k*o}*sqrt(${r})`,{form:'radical'}),src:`expr:${k}*sqrt(${x})`,steps:[`${x} = ${o*o} × ${r}, and ${o*o} is a perfect square.`,`√${x} = ${o}√${r}.`,`${k} × ${o}√${r} = ${k*o}√${r}.`]}}}];
H['count-objects']=[
 {f:'Count by fives',gen(R){const g=R.int(3,5),r=R.int(1,4),sym=R.pick(['★','●','■','♥']),k=g*5+r;
   return{q:`How many? ${Array(g).fill(sym.repeat(5)).join(' ')} ${sym.repeat(r)}`,a:N('num',k),src:`${g}*5+${r}`,steps:[`There are ${g} groups of 5. Count by 5s: ${Array.from({length:g},(_,i)=>(i+1)*5).join(', ')}.`,`Then count the rest by ones: ${Array.from({length:r},(_,i)=>g*5+i+1).join(', ')}.`,`There are ${k}.`]}}}];
H['teen-numbers']=[
 {f:'Ones first',gen(R){const k=R.int(1,9);return{q:`${10+k} = ${k} + ?`,a:N('num',10),src:`${10+k}-${k}`,steps:[`${10+k} is one ten and ${k===1?'1 one':k+' ones'}.`,`The ones part is ${k}, so the other part is the ten.`,`${k} + 10 = ${10+k}`]}}},
 {f:'Ten and ones to a number',gen(R){const k=R.int(1,9),t=R.int(1,2);return{q:`What number is ${t===1?'1 ten':t+' tens'} and ${k===1?'1 one':k+' ones'}?`,a:N('num',10*t+k),src:`10*${t}+${k}`,steps:[`${t===1?'1 ten is 10':t+' tens is '+10*t}.`,`${10*t} and ${k} more is ${10*t+k}.`]}}}];
H['rational-exponents']=[
 {f:'Negative exponent',gen(R){const q=R.pick([2,3]),b=R.int(2,q===2?7:4),p=R.int(1,2),x=b**q,v=b**p;
   return{q:`${x}^(−${p}/${q}) = ?`,a:N('num',1/v,{frac:true,simplest:true}),src:`${x}^(-${p}/${q})`,steps:[`A negative exponent means "1 over": ${x}^(−${p}/${q}) = 1 / ${x}^(${p}/${q}).`,`${q===2?'√':'∛'}${x} = ${b}, then ${b}^${p} = ${v}.`,`So the answer is 1/${v}.`]}}},
 {f:'Fourth and fifth roots',gen(R){const q=R.pick([4,5]),b=R.int(2,3),p=R.int(2,3),x=b**q,v=b**p;
   return{q:`${x}^(${p}/${q}) = ?`,a:N('num',v),src:`${x}^(${p}/${q})`,steps:[`Bottom ${q}: take the ${q===4?'fourth':'fifth'} root. ${b}^${q} = ${x}, so the root is ${b}.`,`Top ${p}: ${b}^${p} = ${v}.`]}}}];
H['mult-compare']=[
 {f:'Together',gen(R){const [p,q]=two(R),a=R.int(3,12),k=R.int(2,6),T=a*(k+1);
   return{q:`${q} has ${k} times as many cards as ${p}. Together they have ${T}. How many cards does ${q} have?`,a:N('num',a*k),src:`${T}/(${k}+1)*${k}`,steps:[`Think in parts: ${p} has 1 part, ${q} has ${k} parts. That is ${k+1} parts in all.`,`One part: ${T} ÷ ${k+1} = ${a}.`,`${q}: ${k} × ${a} = ${a*k} cards.`]}}},
 {f:'How many more',gen(R){const [p,q]=two(R),a=R.int(4,15),k=R.int(3,8);
   return{q:`${p} ran ${a} laps. ${q} ran ${k} times as many. How many more laps did ${q} run than ${p}?`,a:N('num',a*k-a),src:`${a}*${k}-${a}`,steps:[`${q}: ${k} × ${a} = ${a*k} laps.`,`How many more: ${a*k} − ${a} = ${a*k-a}.`]}}}];
H['sci-notation-ops']=[
 {f:'Divide and fix the front',gen(R){const B=R.int(2,9),r=R.pick([0.2,0.4,0.5,0.6,0.8,1.2,1.5,2.5,3.5]),A=Math.round(B*r*10)/10;if(A<1||A>=10||Math.abs(A/B-r)>1e-9)return null;const p=R.int(3,9),q=R.nz(-4,4),e=p-q,v=Number((r*10**e).toPrecision(12));
   const fix=r<1?`${n(r)} × 10${sup(e)} = ${n(r*10)} × 10${sup(e-1)}`:`${n(r)} × 10${sup(e)} is already in scientific notation`;
   return{q:`Divide: (${n(A)} × 10${sup(p)}) ÷ (${B} × 10${sup(q)}). Answer in scientific notation.`,a:N('sci',v),src:`${A}/${B}*10**(${p}-(${q}))`,steps:[`Front numbers: ${n(A)} ÷ ${B} = ${n(r)}.`,`Powers: subtract the exponents, ${p} − ${paren(q)} = ${e}, so 10${sup(e)}.`,fix+'.']}}},
 {f:'Negative exponents',gen(R){const a=R.pick([1.5,2.5,4,5,6,8]),b=R.pick([2,4,5,6]),p=R.int(-6,-2),q=R.int(3,8),f=a*b,e=p+q,v=Number((f*10**e).toPrecision(12));
   const step=f>=10?`${n(f)} × 10${sup(e)} = ${n(f/10)} × 10${sup(e+1)}`:`${n(f)} × 10${sup(e)}`;
   return{q:`Multiply: (${n(a)} × 10${sup(p)})(${b} × 10${sup(q)}). Answer in scientific notation.`,a:N('sci',v),src:`${a}*${b}*10**(${p}+${q})`,steps:[`Front numbers: ${n(a)} × ${b} = ${n(f)}.`,`Powers: add the exponents, ${n(p)} + ${q} = ${n(e)}.`,f>=10?step+' (the front must be less than 10).':step]}}}];
H['add-sub-meaning']=[
 {f:'Two changes',gen(R){const a=R.int(4,9),b=R.int(1,a-1),c=R.int(1,5),thing=R.pick(['birds','ducks','cars','kids']);
   return{q:`There are ${a} ${thing}. ${b} ${b===1?'leaves':'leave'}. Then ${c} more ${c===1?'comes':'come'}. How many ${thing} are there now?`,a:N('num',a-b+c),src:`${a}-${b}+${c}`,steps:[`Start with ${a}. Take away ${b}: ${a} − ${b} = ${a-b}.`,`Add ${c} more: ${a-b} + ${c} = ${a-b+c}.`]}}},
 {f:'Within 20',gen(R){const a=R.int(8,12),b=R.int(3,8),thing=R.pick(['apples','stars','fish','shells']);
   return{q:`You have ${a} ${thing}. You find ${b} more. How many ${thing} do you have?`,a:N('num',a+b),src:`${a}+${b}`,steps:[`Start with ${a}. Count on ${b}: ${Array.from({length:b},(_,i)=>a+i+1).join(', ')}.`,`${a} + ${b} = ${a+b}.`]}}}];
H['number-bonds']=[
 {f:'Make 20',gen(R){const a=R.int(3,17);return{q:`What number goes with ${a} to make 20?`,a:N('num',20-a),src:`20-${a}`,steps:[a<10?`${a} + ${10-a} = 10, and 10 more makes 20.`:`From ${a} to 20 is ${20-a}.`,`${a} + ${20-a} = 20.`]}}},
 {f:'Make 100 with tens',gen(R){const a=R.int(1,9)*10;return{q:`${a} + ? = 100`,a:N('num',100-a),src:`100-${a}`,steps:[`Think in tens: ${a/10} tens and how many tens make 10 tens?`,`${a/10} + ${10-a/10} = 10, so ${a} + ${100-a} = 100.`]}}}];
H['add-three']=[
 {f:'Four numbers',gen(R){const xs=Array.from({length:4},()=>R.int(12,89)),o=sum(xs.map(x=>x%10)),t=sum(xs.map(x=>x-x%10));
   return{q:`${xs.join(' + ')} = ?`,a:N('num',sum(xs)),src:xs.join('+'),steps:[`Ones: ${xs.map(x=>x%10).join(' + ')} = ${o}.`,`Tens: ${xs.map(x=>x-x%10).join(' + ')} = ${t}.`,`Total: ${t} + ${o} = ${sum(xs)}.`]}}},
 {f:'Three-digit numbers',gen(R){const xs=[R.int(101,499),R.int(101,399),R.int(101,299)],hs=sum(xs.map(x=>Math.floor(x/100)*100)),ts=sum(xs.map(x=>Math.floor(x/10)%10*10)),os=sum(xs.map(x=>x%10));
   return{q:`${xs.join(' + ')} = ?`,a:N('num',sum(xs)),src:xs.join('+'),steps:[`Hundreds: ${xs.map(x=>Math.floor(x/100)*100).join(' + ')} = ${hs}.`,`Tens: ${xs.map(x=>Math.floor(x/10)%10*10).join(' + ')} = ${ts}. Ones: ${xs.map(x=>x%10).join(' + ')} = ${os}.`,`Total: ${hs} + ${ts} + ${os} = ${sum(xs)}.`]}}}];
H['ten-more-less']=[
 {f:'Across a hundred',gen(R){const h=R.int(1,8),x=h*100+R.int(91,99),up=R()<.5,v=up?x+10:x-10;if(!up&&x%100>=10&&R()<.5){const y=h*100+R.int(1,9);return{q:`What is 10 less than ${y}?`,a:N('num',y-10),src:`${y}-10`,steps:[`The tens digit is 0, so take 1 from the hundreds: ${h} hundreds becomes ${h-1} hundreds and 10 tens.`,`10 tens − 1 ten = 9 tens.`,`Answer: ${y-10}`]}}
   return{q:`What is 10 ${up?'more':'less'} than ${x}?`,a:N('num',v),src:`${x}${up?'+':'-'}10`,steps:[up?`The tens digit is 9. One more ten makes 10 tens, which is 1 more hundred.`:`Only the tens digit changes: 9 → 8.`,up?`So ${x} becomes ${v}: the hundreds go up by 1 and the tens become 0.`:`${x} − 10 = ${v}.`,`Answer: ${v}`]}}},
 {f:'100 less across a thousand',gen(R){const x=1000+R.int(0,99),v=x-100;return{q:`What is 100 less than ${comma(x)}?`,a:N('num',v),src:`${x}-100`,steps:[`The hundreds digit is 0, so take 1 from the thousands: 1 thousand becomes 10 hundreds.`,`10 hundreds − 1 hundred = 9 hundreds.`,`Answer: ${v}`]}}}];
H['missing-factor']=[
 {f:'Equal products',gen(R){const a=R.int(2,9),b=R.int(2,9),c=R.int(2,12),p=b*c;if(p%a||p/a>12||p/a<2)return null;
   return{q:`? × ${a} = ${b} × ${c}`,a:N('num',p/a),src:`${b}*${c}/${a}`,steps:[`Right side: ${b} × ${c} = ${p}.`,`So ? × ${a} = ${p}.`,`${p} ÷ ${a} = ${p/a}.`]}}},
 {f:'Twelves',gen(R){const a=R.pick([11,12]),b=R.int(3,12);return R()<.5?{q:`${a} × ? = ${a*b}`,a:N('num',b),src:`${a*b}/${a}`,steps:[`Think: ${a} times what makes ${a*b}?`,`10 × ${b} = ${10*b} and ${a-10} × ${b} = ${(a-10)*b}, which add to ${a*b}.`,`So ? = ${b}.`]}
   :{q:`${a*b} ÷ ? = ${a}`,a:N('num',b),src:`${a*b}/${a}`,steps:[`Think: ${a} × ? = ${a*b}.`,`${a} × ${b} = ${a*b}.`,`So ? = ${b}.`]}}}];

/* ================= F. Fractions, decimals and percents ================= */
const mx=(w,a,b)=>`${w} ${a}/${b}`;           // a mixed number as text
H['fraction-meaning']=[
 {f:'Fraction of a group',gen(R){const k=R.pick([12,15,16,18,20,24]),fs0=factors(k).filter(x=>x>1&&x<k),r=R.int(1,k-1),g=gcd(r,k),it=R.pick(['marbles','crayons','cards','beads']);if(g===1)return null;
   return{q:`A bag has ${k} ${it}. ${r} of them are red. What fraction are red? Write it in simplest form.`,a:N('num',r/k,{frac:true,simplest:true}),src:`${r}/${k}`,steps:[`The whole group is ${k}, and ${r} are red: ${r}/${k}.`,`Both numbers can be divided by ${g}.`,`${r}/${k} = ${fs(r,k)}`]}}},
 {f:'What is left',gen(R){const d=R.pick([6,8,10,12]),a=R.int(1,d/2-1),b=R.int(1,d/2-1),left=d-a-b,[p,q]=two(R);
   return{q:`A pizza is cut into ${d} equal slices. ${p} eats ${a} and ${q} eats ${b}. What fraction of the pizza is left?`,a:N('num',left/d,{frac:true}),src:`(${d}-${a}-${b})/${d}`,steps:[`Slices eaten: ${a} + ${b} = ${a+b}.`,`Slices left: ${d} − ${a+b} = ${left}.`,`${left} out of ${d}: ${left}/${d}${gcd(left,d)>1?' = '+fs(left,d):''}`]}}}];
H['equivalent-fractions']=[
 {f:'Scale down',gen(R){const d=R.int(3,9),a=R.int(1,d-1),k=R.int(3,9);return{q:`${a*k}/${d*k} = ?/${d}`,a:N('num',a),src:`${a*k}/${k}`,steps:[`${d*k} ÷ ${k} = ${d}, so the bottom was divided by ${k}.`,`Do the same to the top: ${a*k} ÷ ${k} = ${a}.`,`${a*k}/${d*k} = ${a}/${d}`]}}},
 {f:'Through the simplest form',gen(R){const b=R.int(2,6),a=R.int(1,b-1);if(gcd(a,b)!==1)return null;const k1=R.int(2,4),k2=R.int(2,5);if(k1===k2)return null;
   return{q:`${a*k1}/${b*k1} = ?/${b*k2}`,a:N('num',a*k2),src:`${a*k1}/${b*k1}*${b*k2}`,steps:[`${b*k2} is not a multiple of ${b*k1}, so simplify first: ${a*k1}/${b*k1} = ${a}/${b}.`,`${b} × ${k2} = ${b*k2}, so multiply the top by ${k2}: ${a} × ${k2} = ${a*k2}.`,`${a*k1}/${b*k1} = ${a*k2}/${b*k2}`,`Check by cross-multiplying: ${a*k1} × ${b*k2} = ${a*k1*b*k2} and ${b*k1} × ${a*k2} = ${b*k1*a*k2}.`]}}}];
H['simplify-fractions']=[
 {f:'Big numbers',gen(R){const g=R.int(6,18),p=R.int(2,9),q=R.int(p+1,14);if(gcd(p,q)!==1)return null;const a=p*g,d=q*g;
   return{q:`Write ${a}/${d} in simplest form.`,a:N('num',a/d,{frac:true,simplest:true}),src:`${a}/${d}`,steps:[`Find the GCF of ${a} and ${d}. Try dividing by small primes or list factors.`,`GCF = ${g}.`,`${a} ÷ ${g} = ${p} and ${d} ÷ ${g} = ${q}, so ${p}/${q}.`]}}},
 {f:'More than one whole',gen(R){const g=R.int(2,6),p=R.int(5,17),q=R.int(2,p-1);if(gcd(p,q)!==1)return null;const a=p*g,d=q*g;
   return{q:`Write ${a}/${d} as a mixed number in simplest form.`,a:N('num',a/d,{form:'mixed',simplest:true}),src:`${a}/${d}`,steps:[`Simplify: GCF of ${a} and ${d} is ${g}, so ${a}/${d} = ${p}/${q}.`,`${p} ÷ ${q} = ${Math.floor(p/q)} R ${p%q}.`,`${ms(p,q)}`]}}}];
H['compare-fractions']=[
 {f:'Biggest of three',gen(R){const fsx=[];while(fsx.length<3){const d=R.int(3,12),a=R.int(1,d-1);if(gcd(a,d)>1)continue;if(fsx.some(f=>f[0]*d===a*f[1]))continue;fsx.push([a,d])}
   const big=fsx.reduce((m,f)=>f[0]/f[1]>m[0]/m[1]?f:m),L=fsx.reduce((l,f)=>lcm(l,f[1]),1),lab=f=>`${f[0]}/${f[1]}`;
   return{q:`Which is the biggest: ${fsx.map(lab).join(', ')}?`,a:N('choice',lab(big),{opts:fsx.map(lab)}),src:`choice:[${fsx.map(f=>`['${lab(f)}',${f[0]}/${f[1]}]`).join(',')}].sort((p,q)=>q[1]-p[1])[0][0]`,steps:[`Use a common denominator: ${L}.`,fsx.map(f=>`${lab(f)} = ${f[0]*L/f[1]}/${L}`).join(', ')+'.',`The biggest top is ${big[0]*L/big[1]}, so ${lab(big)} is the biggest.`]}}},
 {f:'Mixed numbers',gen(R){const w=R.int(1,5),b=R.int(3,9),d=R.int(3,9),a=R.int(1,b-1),c=R.int(1,d-1);if(b===d||a*d===c*b)return null;const s=a*d>c*b?'>':'<';
   return{q:`${mx(w,a,b)} ? ${mx(w,c,d)}`,a:N('choice',s,{opts:['<','>','=']}),src:`choice:${a}/${b}>${c}/${d}?'>':${a}/${b}<${c}/${d}?'<':'='`,steps:[`The whole numbers are both ${w}, so compare the fractions.`,`Cross-multiply: ${a} × ${d} = ${a*d} and ${c} × ${b} = ${c*b}.`,`${a*d} ${s} ${c*b}, so ${mx(w,a,b)} ${s} ${mx(w,c,d)}.`]}}}];
H['mixed-numbers']=[
 {f:'Bigger numbers',gen(R){const d=R.int(7,15),w=R.int(7,20),k=R.int(1,d-1),top=w*d+k;
   return R()<.5?{q:`Write ${top}/${d} as a mixed number.`,a:N('num',top/d,{form:'mixed'}),src:`${top}/${d}`,steps:[`How many ${d}s fit in ${top}? ${d} × ${w} = ${w*d}.`,`${top} − ${w*d} = ${k} left over.`,`${w} ${k}/${d}`]}
   :{q:`Write ${mx(w,k,d)} as an improper fraction.`,a:N('num',top/d,{form:'improper'}),src:`${w}+${k}/${d}`,steps:[`Whole part to ${d}ths: ${w} × ${d} = ${w*d}.`,`Add the top: ${w*d} + ${k} = ${top}.`,`${top}/${d}`]}}},
 {f:'Scoops story',gen(R){const d=R.pick([3,4]),k=R.int(2*d+1,6*d);if(k%d===0)return null;const nm=d===4?'quarter':'third';
   return{q:`A recipe uses ${k} ${nm}-cups of flour. How many cups is that? Write it as a mixed number.`,a:N('num',k/d,{form:'mixed'}),src:`${k}/${d}`,steps:[`${k} ${nm}-cups is ${k}/${d} cups.`,`${k} ÷ ${d} = ${Math.floor(k/d)} R ${k%d}.`,`${ms(k,d)} cups`]}}}];
H['add-like']=[
 {f:'Three fractions',gen(R){const d=R.int(5,12),xs=[R.int(1,d-1),R.int(1,d-1),R.int(1,d-1)],t=sum(xs);if(t<=d)return null;
   return{q:`${xs.map(x=>x+'/'+d).join(' + ')} = ? Write the answer as a mixed number.`,a:N('num',t/d,{form:'mixed'}),src:`(${xs.join('+')})/${d}`,steps:['Same denominator, so add the tops and keep the bottom.',`${xs.join(' + ')} = ${t}, so ${t}/${d}.`,`${t} ÷ ${d} = ${Math.floor(t/d)} R ${t%d}: ${ms(t,d)}.`]}}},
 {f:'Take from a whole',gen(R){const w=R.int(2,6),d=R.int(3,12),a=R.int(1,d-1),v=w*d-a;
   return{q:`${w} − ${a}/${d} = ? Write the answer as a mixed number.`,a:N('num',v/d,{form:'mixed'}),src:`${w}-${a}/${d}`,steps:[`Write ${w} as ${w-1} and ${d}/${d}.`,`${d}/${d} − ${a}/${d} = ${d-a}/${d}.`,`So ${w} − ${a}/${d} = ${ms(v,d)}.`]}}}];
H['add-unlike']=[
 {f:'Three fractions',gen(R){const ds=[R.pick([2,3,4]),R.pick([3,4,6]),R.pick([6,8,12])];if(new Set(ds).size<3)return null;const as=ds.map(d=>R.int(1,d-1)),L=ds.reduce((l,d)=>lcm(l,d),1),ts=as.map((a,i)=>a*L/ds[i]),v=ts[0]+ts[1]-ts[2];if(v<=0)return null;
   return{q:`${as[0]}/${ds[0]} + ${as[1]}/${ds[1]} − ${as[2]}/${ds[2]} = ?`,a:N('num',v/L,{simplest:true}),src:`${as[0]}/${ds[0]}+${as[1]}/${ds[1]}-${as[2]}/${ds[2]}`,steps:[`Common denominator: LCM of ${ds.join(', ')} is ${L}.`,`${ts.map(t=>t+'/'+L).join(', ')}.`,`${ts[0]} + ${ts[1]} − ${ts[2]} = ${v}, so ${v}/${L}.`,gcd(v,L)===1&&v<L?`${v}/${L} is already in simplest form.`:`Simplified: ${ms(v,L)}`]}}},
 {f:'Story',gen(R){const [p]=two(R),b=R.pick([3,4,5]),d=R.pick([6,8,10,12]);if(d%b===0&&d===b)return null;const a=R.int(1,b-1),c=R.int(1,d-1),L=lcm(b,d),v=a*L/b+c*L/d;
   return{q:`${p} walked ${a}/${b} of a mile to the park and then ${c}/${d} of a mile to a friend's house. How far did ${p} walk in all?`,a:N('num',v/L,{simplest:true}),src:`${a}/${b}+${c}/${d}`,steps:[`In all means add: ${a}/${b} + ${c}/${d}.`,`Common denominator ${L}: ${a*L/b}/${L} + ${c*L/d}/${L} = ${v}/${L}.`,`= ${ms(v,L)} mile${v>L?'s':''}`]}}}];
H['add-mixed']=[
 {f:'Regroup to subtract',gen(R){const b=R.pick([3,4,5,6,8]),d=R.pick([2,3,4,6]),L=lcm(b,d),w1=R.int(3,9),w2=R.int(1,w1-1),a=R.int(1,b-1),c=R.int(1,d-1),A=a*L/b,Cc=c*L/d;if(A>=Cc)return null;const P=(w1*b+a)*L/b,Q=(w2*d+c)*L/d,v=P-Q;
   return{q:`${mx(w1,a,b)} − ${mx(w2,c,d)} = ?`,a:N('num',v/L,{simplest:true}),src:`(${w1}+${a}/${b})-(${w2}+${c}/${d})`,steps:[`Common denominator ${L}: ${mx(w1,A,L)} − ${mx(w2,Cc,L)}.`,`${A}/${L} is less than ${Cc}/${L}, so regroup: ${mx(w1,A,L)} = ${mx(w1-1,A+L,L)}.`,`${A+L}/${L} − ${Cc}/${L} = ${A+L-Cc}/${L}, and ${w1-1} − ${w2} = ${w1-1-w2}.`,`= ${ms(v,L)}`]}}},
 {f:'Three amounts',gen(R){const ds=[R.pick([2,4]),R.pick([3,6]),R.pick([4,8])],L=ds.reduce((l,d)=>lcm(l,d),1),ws=[R.int(1,4),R.int(1,4),R.int(1,4)],as=ds.map(d=>R.int(1,d-1)),tops=ws.map((w,i)=>(w*ds[i]+as[i])*L/ds[i]),v=sum(tops);
   return{q:`A trail has three parts: ${mx(ws[0],as[0],ds[0])} miles, ${mx(ws[1],as[1],ds[1])} miles and ${mx(ws[2],as[2],ds[2])} miles. How long is the whole trail?`,a:N('num',v/L,{simplest:true}),src:`${ws.map((w,i)=>`(${w}+${as[i]}/${ds[i]})`).join('+')}`,steps:[`Add the whole numbers: ${ws.join(' + ')} = ${sum(ws)}.`,`Add the fractions with denominator ${L}: ${as.map((a,i)=>a*L/ds[i]+'/'+L).join(' + ')} = ${sum(as.map((a,i)=>a*L/ds[i]))}/${L}.`,`Together: ${ms(v,L)} miles.`]}}}];
H['mult-fractions']=[
 {f:'Mixed numbers',gen(R){const b=R.int(2,5),d=R.int(2,5),w1=R.int(1,3),w2=R.int(1,3),a=R.int(1,b-1),c=R.int(1,d-1),P=w1*b+a,Q=w2*d+c;
   return{q:`${mx(w1,a,b)} × ${mx(w2,c,d)} = ?`,a:N('num',P*Q/(b*d),{simplest:true}),src:`(${w1}+${a}/${b})*(${w2}+${c}/${d})`,steps:[`Change to improper fractions: ${P}/${b} × ${Q}/${d}.`,`Tops: ${P} × ${Q} = ${P*Q}. Bottoms: ${b} × ${d} = ${b*d}.`,`${P*Q}/${b*d} = ${ms(P*Q,b*d)}`]}}},
 {f:'Three fractions',gen(R){const fsx=[0,1,2].map(()=>{const d=R.int(2,9);return[R.int(1,d-1),d]}),t=fsx.reduce((p,f)=>p*f[0],1),b=fsx.reduce((p,f)=>p*f[1],1);
   return{q:`${fsx.map(f=>f.join('/')).join(' × ')} = ?`,a:N('num',t/b,{simplest:true}),src:fsx.map(f=>`(${f[0]}/${f[1]})`).join('*'),steps:[`Tops: ${fsx.map(f=>f[0]).join(' × ')} = ${t}.`,`Bottoms: ${fsx.map(f=>f[1]).join(' × ')} = ${b}.`,gcd(t,b)>1?`${t}/${b} simplifies to ${fs(t,b)}. (You can also cancel common factors before multiplying.)`:`${t}/${b} is already in simplest form.`]}}}];
H['div-fractions']=[
 {f:'Mixed number',gen(R){const b=R.int(2,6),w=R.int(1,4),a=R.int(1,b-1),d=R.int(2,9),c=R.int(1,d-1),P=w*b+a;
   return{q:`${mx(w,a,b)} ÷ ${c}/${d} = ?`,a:N('num',P*d/(b*c),{simplest:true}),src:`(${w}+${a}/${b})/(${c}/${d})`,steps:[`Change the mixed number to an improper fraction: ${mx(w,a,b)} = ${P}/${b}.`,`Keep ${P}/${b}, change ÷ to ×, flip ${c}/${d} to ${d}/${c}.`,`${P}/${b} × ${d}/${c} = ${P*d}/${b*c}.`,`= ${ms(P*d,b*c)}`]}}},
 {f:'Two mixed numbers',gen(R){const b=R.int(2,5),d=R.int(2,5),w1=R.int(2,6),w2=R.int(1,3),a=R.int(1,b-1),c=R.int(1,d-1),P=w1*b+a,Q=w2*d+c;
   return{q:`${mx(w1,a,b)} ÷ ${mx(w2,c,d)} = ?`,a:N('num',P*d/(b*Q),{simplest:true}),src:`(${w1}+${a}/${b})/(${w2}+${c}/${d})`,steps:[`Change both to improper fractions: ${P}/${b} ÷ ${Q}/${d}.`,`Keep, change, flip: ${P}/${b} × ${d}/${Q}.`,`= ${P*d}/${b*Q}`,`= ${ms(P*d,b*Q)}`]}}},
 {f:'Story',gen(R){const w=R.int(2,6),b=R.pick([2,4]),a=R.int(1,b-1),d=R.pick([4,8]),c=R.int(1,3),P=w*b+a,v=P*d/(b*c);if(c>=d||gcd(c,d)>1)return null;
   return{q:`You have ${mx(w,a,b)} cups of rice. Each bowl gets ${c}/${d} cup. How many bowls can you fill? (The answer may be a fraction.)`,a:N('num',v,{simplest:true}),src:`(${w}+${a}/${b})/(${c}/${d})`,steps:[`"How many ${c}/${d}s fit in ${mx(w,a,b)}" means divide: ${mx(w,a,b)} ÷ ${c}/${d}.`,`${mx(w,a,b)} = ${P}/${b}. Flip ${c}/${d} and multiply: ${P}/${b} × ${d}/${c} = ${P*d}/${b*c}.`,`= ${ms(P*d,b*c)} bowls`]}}}];
H['decimals-place']=[
 {f:'Round with carrying',gen(R){const p=R.pick([1,2]),base=R.int(1,8)+(p===1?0.9:0.99),x=r6(base+(p===1?R.int(5,9)/100+R.int(0,9)/1000:R.int(5,9)/1000+R.int(0,9)/10000)),v=r6(Math.round(x*10**p)/10**p);
   return{q:`Round ${x} to the nearest ${p===1?'tenth':'hundredth'}.`,a:N('num',v),src:`Math.round(${x}*${10**p})/${10**p}`,steps:[`The digit after the ${p===1?'tenths':'hundredths'} place is 5 or more, so round up.`,`The ${p===1?'tenths':'hundredths'} digit is 9, so rounding up carries into the place to its left.`,`Answer: ${v.toFixed(p)}`]}}},
 {f:'Biggest of three',gen(R){const w=R.int(0,5),xs=[r6(w+R.int(1,9)/10),r6(w+R.int(10,99)/100),r6(w+R.int(100,999)/1000)];if(new Set(xs).size<3)return null;const big=Math.max(...xs),lab=xs.map(x=>n(x));
   return{q:`Which is the biggest: ${lab.join(', ')}?`,a:N('choice',n(big),{opts:lab}),src:`choice:String(Math.max(${xs.join(',')}))`,steps:[`Give them all three decimal places: ${xs.map(x=>x.toFixed(3)).join(', ')}.`,`Now compare like whole numbers: ${xs.map(x=>Math.round(x*1000)).join(', ')}.`,`The biggest is ${n(big)}.`]}}}];
H['add-decimals']=[
 {f:'Three decimals',gen(R){const xs=[R.int(10,999)/10,R.int(100,9999)/100,R.int(1,999)/1000],v=r6(sum(xs));
   return{q:`${xs.map(n).join(' + ')} = ?`,a:N('num',v),src:xs.join('+'),steps:[`Line up the points and fill with zeros: ${xs.map(x=>x.toFixed(3)).join(', ')}.`,`Add column by column, carrying as usual.`,`Answer: ${n(v)}`]}}},
 {f:'Money story',gen(R){const P=R.pick([20,50]),xs=[R.int(150,999)/100,R.int(150,999)/100,R.int(50,499)/100],t=r6(sum(xs)),v=r6(P-t);if(v<0)return null;
   return{q:`You buy items for ${xs.map(usd).join(', ')} and ${''}pay with a $${P} bill. How much change do you get?`.replace(', and ',' and '),a:N('num',v),src:`${P}-(${xs.join('+')})`,steps:[`Total: ${xs.map(x=>x.toFixed(2)).join(' + ')} = ${t.toFixed(2)}.`,`Change: ${P}.00 − ${t.toFixed(2)} = ${v.toFixed(2)}.`,`${usd(v)}`]}}}];
H['mult-decimals']=[
 {f:'Two decimal places each',gen(R){const a=R.int(101,999)/100,b=R.int(11,99)/100,A=Math.round(a*100),B=Math.round(b*100),v=r6(A*B/10000);
   return{q:`${n(a)} × ${n(b)} = ?`,a:N('num',v),src:`${a}*${b}`,steps:[`Without points: ${A} × ${B} = ${comma(A*B)}.`,`Decimal places: 2 + 2 = 4.`,`Answer: ${n(v)}`]}}},
 {f:'Price story',gen(R){const p=R.int(125,699)/100,w=R.int(12,49)/10,v=Math.round(p*w*100)/100,ex=r6(p*w);
   return{q:`Cheese costs ${usd(p)} per pound. How much do ${n(w)} pounds cost? Round to the nearest cent.`,a:N('num',v),src:`Math.round(${p}*${w}*100)/100`,steps:[`Multiply: ${n(p)} × ${n(w)}.`,`= ${n(ex)}`,`To the nearest cent: ${usd(v)}`]}}}];
H['div-decimals']=[
 {f:'Decimal by decimal',gen(R){const d=R.int(12,99)/100,q=R.int(3,40),x=r6(q*d),D=Math.round(d*100),X=Math.round(x*100);
   return{q:`${n(x)} ÷ ${n(d)} = ?`,a:N('num',q),src:`${x}/${d}`,steps:[`Move both points 2 places right: ${n(x)} ÷ ${n(d)} becomes ${X} ÷ ${D}.`,`Divide: ${X} ÷ ${D} = ${q}.`,`Check: ${q} × ${n(d)} = ${n(x)}.`]}}},
 {f:'Answer less than 1',gen(R){const d=R.int(12,50)/100,q=R.int(1,9)/10,x=r6(q*d),D=Math.round(d*100),X=r6(x*100);
   return{q:`${n(x)} ÷ ${n(d)} = ?`,a:N('num',q),src:`${x}/${d}`,steps:[`Move both points 2 places right: ${X} ÷ ${D}.`,`${D} does not go into ${n(X)} even once, so the answer is less than 1.`,`${n(X)} ÷ ${D} = ${n(q)}.`]}}}];
H['frac-dec-pct']=[
 {f:'Eighths and more',gen(R){const d=R.pick([8,16,40]),a=R.int(1,d-1);if(gcd(a,d)>1)return null;const p=r6(a/d*100);
   return{q:`Write ${a}/${d} as a percent.`,a:N('num',p,{pct:true}),src:`${a}/${d}*100`,steps:[`Divide: ${a} ÷ ${d} = ${n(r6(a/d))}.`,`Multiply by 100: ${n(p)}.`,`${n(p)}%`]}}},
 {f:'Over 100 percent',gen(R){const p=R.pick([105,110,120,125,140,150,175,250,320]);
   return{q:`Write ${p}% as a mixed number in simplest form.`,a:N('num',p/100,{form:'mixed',simplest:true}),src:`${p}/100`,steps:[`${p}% = ${p}/100.`,`${p}/100 = 1 whole for each 100: ${Math.floor(p/100)} and ${p%100}/100 left.`,`Simplify: ${ms(p,100)}`]}}}];
H['percent-of']=[
 {f:'Less friendly percents',gen(R){const p=R.pick([12.5,35,45,65,115,150,2.5]),x=R.int(2,24)*8,v=r6(p*x/100);
   return{q:`What is ${n(p)}% of ${x}?`,a:N('num',v),src:`${p}/100*${x}`,steps:[`${n(p)}% = ${n(p/100)}.`,`${n(p/100)} × ${x} = ${n(v)}.`,p>100?`More than 100%, so the answer is more than ${x}.`:`Check: about ${Math.round(p/10)*10}% of ${x} is about ${n(Math.round(Math.round(p/10)*10*x/100))}.`]}}},
 {f:'Percent of a percent',gen(R){const x=R.pick([200,400,500,800,1000]),p=R.pick([20,25,40,50]),q=R.pick([10,20,25,50]),s1=x*p/100,v=s1*q/100;
   return{q:`A school has ${x} students. ${p}% of them play a sport. ${q}% of those play soccer. How many play soccer?`,a:N('num',v),src:`${q}/100*(${p}/100*${x})`,steps:[`${p}% of ${x} = ${s1} play a sport.`,`${q}% of ${s1} = ${n(v)} play soccer.`]}}}];
H['find-percent']=[
 {f:'More than the whole',gen(R){const w=R.pick([16,20,24,40,48,60,80]),p=R.pick([110,120,125,150,175,200,250]),k=p*w/100;if(!Number.isInteger(k))return null;
   return{q:`${k} is what percent of ${w}?`,a:N('num',p,{pct:true}),src:`${k}/${w}*100`,steps:[`Part over whole: ${k}/${w}.`,`= ${n(k/w)}.`,`× 100 = ${p}%. It is more than 100% because the part is bigger than the whole.`,`Check: ${p}% of ${w} = ${n(p/100)} × ${w} = ${k}.`]}}},
 {f:'Less friendly numbers',gen(R){const w=R.pick([32,48,64,72,96,120,160]),p=R.pick([12.5,37.5,62.5,87.5,15,35,45]),k=r6(p*w/100);if(!Number.isInteger(k))return null;
   return{q:`${k} out of ${w} students walk to school. What percent is that?`,a:N('num',p,{pct:true}),src:`${k}/${w}*100`,steps:[`Part over whole: ${k}/${w}.`,`Divide: ${k} ÷ ${w} = ${n(k/w)}.`,`× 100 = ${n(p)}%.`,`Check: ${n(p/100)} × ${w} = ${k}.`]}}}];
H['find-whole']=[
 {f:'Less friendly percents',gen(R){const p=R.pick([15,35,45,12.5,62.5,120]),w=R.int(2,20)*8,k=r6(p*w/100);if(!Number.isInteger(k))return null;
   return{q:`${k} is ${n(p)}% of what number?`,a:N('num',w),src:`${k}/(${p}/100)`,steps:[`${n(p)}% = ${n(p/100)}.`,`Whole = part ÷ percent: ${k} ÷ ${n(p/100)} = ${w}.`,`Check: ${n(p)}% of ${w} = ${k}.`]}}},
 {f:'Deposit story',gen(R){const p=R.pick([15,20,25,30,40]),w=R.int(4,40)*10,k=p*w/100;
   return{q:`You pay a ${p}% deposit of $${k} on a bike. What is the full price of the bike?`,a:N('num',w),src:`${k}/(${p}/100)`,steps:[`$${k} is ${p}% of the price.`,`Price = ${k} ÷ ${p/100} = ${w}.`,`$${w}`]}}}];
H['percent-change']=[
 {f:'Up then down',gen(R){const p=R.pick([10,20,25,30,40,50]),v=p*p/100;
   return{q:`A price goes up ${p}%, then the new price goes down ${p}%. What is the overall percent decrease from the start?`,a:N('num',v,{pct:true}),src:`(1-(1+${p}/100)*(1-${p}/100))*100`,steps:[`Start with $100 to make it easy. Up ${p}%: 100 × ${n(1+p/100)} = ${100+p}.`,`Down ${p}%: ${100+p} × ${n(1-p/100)} = ${n(r6((100+p)*(1-p/100)))}.`,`From 100 to ${n(r6((100+p)*(1-p/100)))} is a ${n(v)}% decrease. The two changes do not cancel, because the second ${p}% is of a bigger number.`,`Overall: a ${n(v)}% decrease.`]}}},
 {f:'Less friendly numbers',gen(R){const o=R.pick([32,48,64,72,80,96,125,160]),p=R.pick([12.5,25,37.5,62.5,75,15,35]),up=R()<.5,ch=r6(o*p/100),nw=r6(up?o+ch:o-ch);if(!Number.isInteger(ch*10))return null;
   return{q:`A value changes from ${o} to ${n(nw)}. What is the percent ${up?'increase':'decrease'}?`,a:N('num',p,{pct:true}),src:`Math.abs(${nw}-${o})/${o}*100`,steps:[`Change: ${n(Math.abs(nw-o))}.`,`Divide by the original: ${n(ch)} ÷ ${o} = ${n(p/100)}.`,`× 100 = ${n(p)}% ${up?'increase':'decrease'}.`,`Check: ${o} × ${n(up?1+p/100:1-p/100)} = ${n(nw)}.`]}}}];
H['discount-tax']=[
 {f:'Discount then tax',gen(R){const pr=R.pick([40,60,80,120,160,200]),d=R.pick([10,20,25,30]),t=R.pick([5,6,8,10]),sale=pr*(1-d/100),v=Math.round(sale*(1+t/100)*100)/100;
   return{q:`A $${pr} coat is ${d}% off. Then ${t}% sales tax is added to the sale price. What is the total?`,a:N('num',v),src:`Math.round(${pr}*(1-${d}/100)*(1+${t}/100)*100)/100`,steps:[`Discount: ${d}% of ${pr} = ${n(pr*d/100)}. Sale price: ${pr} − ${n(pr*d/100)} = ${n(sale)}.`,`Tax: ${t}% of ${n(sale)} = ${n(r6(sale*t/100))}.`,`Total: ${n(sale)} + ${n(r6(sale*t/100))} = ${usd(v)}.`]}}},
 {f:'Tax and tip',gen(R){const pr=R.pick([24,36,48,52,64,85]),t=R.pick([5,8]),tip=R.pick([15,18,20]),v=Math.round(pr*(1+t/100+tip/100)*100)/100;
   return{q:`A dinner costs $${pr}. Add ${t}% tax and a ${tip}% tip (both on the $${pr}). What is the total?`,a:N('num',v),src:`Math.round(${pr}*(1+${t}/100+${tip}/100)*100)/100`,steps:[`Tax: ${t}% of ${pr} = ${n(r6(pr*t/100))}.`,`Tip: ${tip}% of ${pr} = ${n(r6(pr*tip/100))}.`,`Total: ${pr} + ${n(r6(pr*t/100))} + ${n(r6(pr*tip/100))} = ${usd(v)}.`]}}}];
H['simple-interest']=[
 {f:'Find the rate',gen(R){const P=R.pick([400,500,800,1000,1200,2000]),r=R.pick([2,3,4,5,6,8]),t=R.int(2,6),I=P*r/100*t;
   return{q:`$${comma(P)} earns $${comma(I)} simple interest in ${t} years. What is the yearly interest rate, as a percent?`,a:N('num',r,{pct:true}),src:`${I}/(${P}*${t})*100`,steps:[`I = P × r × t, so r = I ÷ (P × t).`,`P × t = ${P} × ${t} = ${comma(P*t)}.`,`r = ${I} ÷ ${P*t} = ${n(r/100)}, which is ${r}%.`]}}},
 {f:'Months',gen(R){const P=R.pick([600,800,1200,2400]),r=R.pick([3,4,5,6]),m=R.pick([6,9,18,30]),I=r6(P*r/100*m/12);
   return{q:`How much simple interest does $${comma(P)} earn at ${r}% per year for ${m} months?`,a:N('num',I),src:`${P}*${r}/100*${m}/12`,steps:[`The rate is per year, so change months to years: ${m} ÷ 12 = ${n(m/12)}.`,`I = ${P} × ${n(r/100)} × ${n(m/12)}.`,`= $${n(I)}`]}}}];
H['tenths-hundredths']=[
 {f:'More than one',gen(R){const a=R.int(5,9),b=R.int(11,95);if(b%10===0)return null;const v=a*10+b;
   return{q:`${a}/10 + ${b}/100 = ? Write the answer as a decimal.`,a:N('num',v/100),src:`${a}/10+${b}/100`,steps:[`${a}/10 = ${a*10}/100.`,`${a*10}/100 + ${b}/100 = ${v}/100.`,`${v}/100 = ${n(v/100)}`]}}},
 {f:'Compare',gen(R){const a=R.int(1,9),b=R.int(10,99);if(a*10===b)return null;const x=a/10,y=b/100,big=x>y?n(x):n(y);
   return{q:`Which is bigger: ${n(x)} or ${n(y)}?`,a:N('choice',big,{opts:[n(x),n(y)]}),src:`choice:${x}>${y}?'${n(x)}':'${n(y)}'`,steps:[`Write both as hundredths: ${n(x)} = ${a*10}/100 and ${n(y)} = ${b}/100.`,`${a*10} ${x>y?'>':'<'} ${b}.`,`So ${big} is bigger.`]}}}];

/* ================= R. Ratios and proportions ================= */
H['compare-groups']=[
 {f:'Three people',gen(R){const a=R.int(25,60),b=R.int(12,a-5),c=R.int(3,b-2),l=b-c;
   return{q:`Sam has ${a} stickers. Ava has ${b}. Leo has ${c} fewer than Ava. How many more stickers does Sam have than Leo?`,a:N('num',a-l),src:`${a}-(${b}-${c})`,steps:[`First find Leo: ${b} − ${c} = ${l}.`,`Compare Sam and Leo: ${a} − ${l} = ${a-l}.`,`Sam has ${a-l} more.`]}}},
 {f:'How many to catch up',gen(R){const a=R.int(30,80),b=R.int(10,a-10),k=R.int(2,9);
   return{q:`A red team has ${a} points. A blue team has ${b}. How many points does blue need to be ${k} points ahead of red?`,a:N('num',a-b+k),src:`${a}-${b}+${k}`,steps:[`To tie, blue needs ${a} − ${b} = ${a-b}.`,`To be ${k} ahead, ${k} more: ${a-b} + ${k} = ${a-b+k}.`]}}}];
H['patterns-tables']=[
 {f:'Work backward',gen(R){const m=R.int(3,9),b=R.nz(-7,9),x=R.int(6,15),y=m*x+b,rows=[1,2,3].map(i=>`${i} → ${n(i*m+b)}`);
   return{q:`Input → output: ${rows.join(', ')}. Which input gives an output of ${y}?`,a:N('num',x),src:`(${y}-(${b}))/${m}`,steps:[`The output goes up ${m} each time, so the rule starts with × ${m}.`,`1 × ${m} = ${m}, and the output is ${n(m+b)}, so the rule is × ${m} ${b<0?'− '+(-b):'+ '+b}.`,`Work backward from ${y}: ${b<0?'add '+(-b):'subtract '+b}, then divide by ${m}.`,`(${y} ${b<0?'+ '+(-b):'− '+b}) ÷ ${m} = ${x}`,`Check: ${x} × ${m} ${b<0?'− '+(-b):'+ '+b} = ${y}.`]}}},
 {f:'Growing pattern',gen(R){const s=R.int(2,6),a=R.int(1,5),k=R.int(10,25),v=a+s*(k-1),seq=[0,1,2,3].map(i=>a+s*i);
   return{q:`A pattern of squares has ${seq.join(', ')} tiles in its first four steps. How many tiles are in step ${k}?`,a:N('num',v),src:`${a}+${s}*(${k}-1)`,steps:[`Each step adds ${s} tiles.`,`Step ${k} adds ${s} tiles ${k-1} times to the first step: ${a} + ${s} × ${k-1}.`,`= ${a} + ${s*(k-1)} = ${v}`]}}}];
H['ratio-meaning']=[
 {f:'Find the other part',gen(R){const k=R.int(2,6),r=R.int(1,5),bl=R.int(1,6);if(gcd(r,bl)!==1||r===bl)return null;const T=(r+bl)*k*R.int(1,2),g=T/(r+bl),red=r*g,blue=bl*g;
   return{q:`A bag has ${T} marbles. ${red} are red and the rest are blue. What is the ratio of blue to red, in simplest form?`,a:N('num',blue/red,{ratio:true,simplest:true}),src:`(${T}-${red})/${red}`,steps:[`Blue: ${T} − ${red} = ${blue}.`,`Blue to red: ${blue}:${red}.`,`Divide both by ${gcd(blue,red)}: ${bl}:${r}.`]}}},
 {f:'Three groups',gen(R){const k=R.int(2,5),a=R.int(1,4)*k,b=R.int(1,4)*k,c=R.int(1,4)*k,x=a+c,y=b,G=gcd(x,y);
   return{q:`A class has ${a} kids who like soccer, ${b} who like swimming and ${c} who like tennis. What is the ratio of soccer and tennis fans together to swimming fans, in simplest form?`,a:N('num',x/y,{ratio:true,simplest:true}),src:`(${a}+${c})/${b}`,steps:[`Soccer and tennis together: ${a} + ${c} = ${x}.`,`Ratio: ${x}:${y}.`,`Divide both by ${G}: ${x/G}:${y/G}.`]}}}];
H['equivalent-ratios']=[
 {f:'Not a whole-number jump',gen(R){const p=R.int(2,5),q=R.int(2,7);if(gcd(p,q)!==1)return null;const g=R.int(2,4),h=R.int(2,6);if(g===h)return null;
   return{q:`${p*g}:${q*g} = ?:${q*h}`,a:N('num',p*h),src:`${p*g}/${q*g}*${q*h}`,steps:[`${q*h} is not a whole-number multiple of ${q*g}, so simplify first: ${p*g}:${q*g} = ${p}:${q}.`,`${q} × ${h} = ${q*h}, so multiply ${p} by ${h}.`,`${p}:${q} = ${p*h}:${q*h}`,`Check: ${p*g} ÷ ${q*g} and ${p*h} ÷ ${q*h} both equal ${n(r6(p/q))}${Number.isInteger(p/q*1e6)?'':'…'}.`]}}},
 {f:'Recipe',gen(R){const f=R.int(2,5),s=R.int(1,4),k=R.int(2,6),[p]=two(R);if(f===s)return null;
   return{q:`Lemonade uses ${f} cups of water for every ${s} cup${s>1?'s':''} of lemon juice. ${p} uses ${s*k} cups of lemon juice. How many cups of water are needed?`,a:N('num',f*k),src:`${f}/${s}*${s*k}`,steps:[`Water : juice = ${f}:${s}.`,`${s*k} ÷ ${s} = ${k}, so multiply both parts by ${k}.`,`${f} × ${k} = ${f*k} cups of water.`]}}}];
H['unit-rate']=[
 {f:'Best buy',gen(R){const a=R.pick([12,16,18,24]),b=R.pick([20,30,32,36,40]),pa=R.int(25,60)/10,pb=R.int(40,90)/10,ua=pa/a,ub=pb/b;if(Math.abs(ua-ub)<0.004||a===b)return null;
   const A=`${a} oz for ${usd(pa)}`,B=`${b} oz for ${usd(pb)}`;
   return{q:`Which is the better buy: ${A} or ${B}?`,a:N('choice',ua<ub?A:B,{opts:[A,B]}),src:`choice:${pa}/${a}<${pb}/${b}?'${A}':'${B}'`,steps:[`Price per ounce: ${n(pa)} ÷ ${a} ≈ $${ua.toFixed(3)}.`,`${n(pb)} ÷ ${b} ≈ $${ub.toFixed(3)}.`,`The smaller price per ounce is the better buy: ${ua<ub?A:B}.`]}}},
 {f:'Fractions in a rate',gen(R){const m=R.pick([1,2,3]),d=R.pick([2,3,4]),h=R.pick([1,2,3]),hd=R.pick([4,5,6]);if(m>=d||h>=hd)return null;const v=(m/d)/(h/hd);
   return{q:`A snail crawls ${m}/${d} of a meter in ${h}/${hd} of an hour. How many meters per hour is that?`,a:N('num',v,{simplest:true}),src:`(${m}/${d})/(${h}/${hd})`,steps:[`Meters per hour: meters ÷ hours = ${m}/${d} ÷ ${h}/${hd}.`,`Flip and multiply: ${m}/${d} × ${hd}/${h} = ${m*hd}/${d*h}.`,`= ${ms(m*hd,d*h)} meters per hour`]}}}];
H['proportion-missing']=[
 {f:'Not a whole-number jump',gen(R){const p=R.int(2,7),q=R.int(2,9);if(gcd(p,q)!==1||p===q)return null;const g=R.int(2,4),h=R.int(2,6);if(g===h)return null;
   return{q:`${p*g}/${q*g} = x/${q*h}`,a:N('num',p*h),src:`eq:${p*g}/${q*g}=x/${q*h}`,steps:[`${q*h} ÷ ${q*g} is not a whole number, so there is no easy scale factor. Cross-multiply instead.`,`Cross-multiply: ${p*g} × ${q*h} = ${q*g} × x.`,`${p*g*q*h} = ${q*g}x.`,`x = ${p*g*q*h} ÷ ${q*g} = ${p*h}.`,`Check: ${p*g}/${q*g} and ${p*h}/${q*h} both simplify to ${fs(p,q)}.`]}}},
 {f:'Decimals',gen(R){const a=R.int(5,45)/10,b=R.pick([2,4,5,8]),c=R.pick([10,12,20,6]),x=r6(a*c/b);if(!Number.isInteger(x*100))return null;
   return{q:`${n(a)}/${b} = x/${c}`,a:N('num',x),src:`eq:${a}/${b}=x/${c}`,steps:[`Cross-multiply: ${n(a)} × ${c} = ${b} × x.`,`${n(r6(a*c))} = ${b}x.`,`x = ${n(r6(a*c))} ÷ ${b} = ${n(x)}.`,`Check: ${n(x)} ÷ ${c} = ${n(r6(x/c))} and ${n(a)} ÷ ${b} = ${n(r6(a/b))}.`]}}}];
H['proportional-check']=[
 {f:'From one point',gen(R){const k=R.pick([1.5,2.5,0.75,1.25,3.5,0.4]),x=R.pick([4,6,8,10,12,20]),y=r6(k*x);
   return{q:`y is proportional to x. The graph goes through (${x}, ${n(y)}). What is the constant of proportionality k?`,a:N('num',k),src:`${y}/${x}`,steps:[`Proportional means y = kx, so k = y ÷ x.`,`k = ${n(y)} ÷ ${x}.`,`k = ${n(k)}`]}}},
 {f:'Story',gen(R){const p=R.pick([1.25,2.5,3.75,0.8,1.6]),k=R.int(3,9),c=r6(p*k);
   return{q:`${k} notebooks cost ${usd(c)}. The cost is proportional to the number of notebooks. What is the constant of proportionality (cost per notebook)?`,a:N('num',p),src:`${c}/${k}`,steps:[`k = cost ÷ number of notebooks.`,`${n(c)} ÷ ${k} = ${n(p)}.`,`k = ${n(p)}, so cost = ${n(p)} × notebooks.`]}}}];
H['scale-drawings']=[
 {f:'Scale with two numbers',gen(R){const a=R.pick([2,4,5]),b=R.pick([15,25,30,45]),m=R.int(3,15),v=r6(m*b/a);
   return{q:`On a map, ${a} cm stands for ${b} km. Two towns are ${m} cm apart on the map. How far apart are they really, in km?`,a:N('num',v),src:`${m}/${a}*${b}`,steps:[`First find 1 cm: ${b} ÷ ${a} = ${n(b/a)} km.`,`${m} cm: ${m} × ${n(b/a)} = ${n(v)}.`,`${n(v)} km`]}}},
 {f:'Real to drawing',gen(R){const s=R.pick([2,4,5,8]),l=R.int(3,12)*s,w=R.int(2,8)*s,area=(l/s)*(w/s);
   return{q:`A room is ${l} ft by ${w} ft. A drawing uses 1 inch for ${s} feet. What is the area of the room in the drawing, in square inches?`,a:N('num',area),src:`(${l}/${s})*(${w}/${s})`,steps:[`Length on the drawing: ${l} ÷ ${s} = ${l/s} in.`,`Width on the drawing: ${w} ÷ ${s} = ${w/s} in.`,`Area: ${l/s} × ${w/s} = ${area} square inches.`]}}}];
H['ratio-word']=[
 {f:'Three parts',gen(R){const a=R.int(1,4),b=R.int(1,5),c=R.int(2,6),k=R.int(3,12),T=(a+b+c)*k;
   return{q:`Red, blue and green beads are in the ratio ${a}:${b}:${c}. There are ${T} beads. How many are green?`,a:N('num',c*k),src:`${T}/(${a}+${b}+${c})*${c}`,steps:[`Parts: ${a} + ${b} + ${c} = ${a+b+c}.`,`One part: ${T} ÷ ${a+b+c} = ${k}.`,`Green: ${c} × ${k} = ${c*k}.`]}}},
 {f:'From the difference',gen(R){const a=R.int(2,5),b=R.int(a+1,9),k=R.int(2,9),d=(b-a)*k;
   return{q:`The ratio of boys to girls is ${a}:${b}. There are ${d} more girls than boys. How many students are there in all?`,a:N('num',(a+b)*k),src:`${d}/(${b}-${a})*(${a}+${b})`,steps:[`Girls have ${b} − ${a} = ${b-a} more parts.`,`${b-a} parts = ${d}, so one part = ${k}.`,`All students: (${a} + ${b}) × ${k} = ${(a+b)*k}.`]}}}];
H['unit-conversion']=[
 {f:'Two steps',gen(R){const t=R.pick([['yards','inches',3,12,'feet'],['miles','yards',5280,1/3,'feet'],['days','minutes',24,60,'hours'],['gallons','cups',4,4,'quarts']]),x=R.int(2,9),v=r6(x*t[2]*t[3]);
   return{q:`Convert ${x} ${t[0]} to ${t[1]}.`,a:N('num',v),src:`${x}*${t[2]}*${t[3]}`,steps:[`Go through ${t[4]}: ${x} ${t[0]} × ${t[2]} = ${comma(x*t[2])} ${t[4]}.`,`${comma(x*t[2])} ${t[4]} × ${n(t[3])===n(1/3)?'1/3':t[3]} = ${comma(v)} ${t[1]}.`]}}},
 {f:'Square units',gen(R){const a=R.int(2,12);return{q:`How many square inches are in ${a} square feet?`,a:N('num',a*144),src:`${a}*12*12`,steps:[`1 foot = 12 inches, so 1 square foot = 12 × 12 = 144 square inches.`,`${a} × 144 = ${comma(a*144)} square inches.`]}}},
 {f:'Rates',gen(R){const m=R.pick([30,45,60]),v=r6(m*5280/3600);return{q:`A car goes ${m} miles per hour. How many feet per second is that? (1 mile = 5,280 feet)`,a:N('num',v),src:`${m}*5280/3600`,steps:[`Miles to feet: ${m} × 5,280 = ${comma(m*5280)} feet per hour.`,`Hours to seconds: 1 hour = 3,600 seconds.`,`${comma(m*5280)} ÷ 3,600 = ${n(v)} feet per second.`]}}}];
H['direct-variation']=[
 {f:'Fraction constant',gen(R){const p=R.int(2,9),q=R.int(2,5);if(gcd(p,q)!==1)return null;const x1=q*R.int(1,3),y1=p*x1/q,x2=q*R.int(2,6),y2=p*x2/q;if(x1===x2)return null;
   return{q:`y varies directly with x. y = ${y1} when x = ${x1}. Find y when x = ${x2}.`,a:N('num',y2),src:`${y1}/${x1}*${x2}`,steps:[`k = ${y1} ÷ ${x1} = ${fs(p,q)}.`,`y = ${fs(p,q)}x.`,`y = ${fs(p,q)} × ${x2} = ${y2}.`,`Check: ${y2} ÷ ${x2} = ${fs(p,q)}, the same k.`]}}},
 {f:'Find x',gen(R){const k=R.int(2,9),x1=R.int(2,8),x2=R.int(3,15);
   return{q:`y varies directly with x. y = ${k*x1} when x = ${x1}. Find x when y = ${k*x2}.`,a:N('num',x2),src:`${k*x2}/(${k*x1}/${x1})`,steps:[`k = ${k*x1} ÷ ${x1} = ${k}, so y = ${k}x.`,`${k*x2} = ${k}x.`,`x = ${k*x2} ÷ ${k} = ${x2}.`]}}}];

/* ================= E. Expressions and equations ================= */
const {co,pm,pmx,poly}=M;
const lin=(a,b,v='x')=>`${co(a,v)}${b?pm(b):''}`;
const asc=s=>s.replace(/²/g,'^2').replace(/³/g,'^3').replace(/−/g,'-').replace(/×/g,'*').replace(/(\d)([a-z(])/g,'$1*$2').replace(/\)\(/g,')*(').replace(/\)([a-z\d])/g,')*$1');
const pm2=v=>v<0?'− '+Math.abs(v):'+ '+v;
const px=r=>r===0?'x':r<0?`(x + ${-r})`:`(x − ${r})`;
const sg=v=>v<0?`${v}`:`+${v}`;                     // signed, ASCII, for answer specs
const IV=(o,v)=>({'<':{lo:-Infinity,loInc:false,hi:v,hiInc:false},'≤':{lo:-Infinity,loInc:false,hi:v,hiInc:true},'>':{lo:v,loInc:false,hi:Infinity,hiInc:false},'≥':{lo:v,loInc:true,hi:Infinity,hiInc:false}})[o];
const FLIP={'<':'>','>':'<','≤':'≥','≥':'≤'};
H['missing-number']=[
 {f:'Two-digit numbers',gen(R){const a=R.int(12,49),b=R.int(11,49);return R()<.5?{q:`? + ${a} = ${a+b}`,a:N('num',b),src:`${a+b}-${a}`,steps:[`What adds to ${a} to make ${a+b}?`,`${a+b} − ${a} = ${b}.`,`Check: ${b} + ${a} = ${a+b}.`]}
   :{q:`${a+b} − ? = ${a}`,a:N('num',b),src:`${a+b}-${a}`,steps:[`${a+b} take away something leaves ${a}.`,`The missing part is ${a+b} − ${a} = ${b}.`,`Check: ${a+b} − ${b} = ${a}.`]}}},
 {f:'Both sides',gen(R){const a=R.int(3,9),b=R.int(3,9),c=R.int(2,a+b-1);return{q:`${a} + ${b} = ${c} + ?`,a:N('num',a+b-c),src:`${a}+${b}-${c}`,steps:[`The = sign means both sides are the same amount. Left: ${a} + ${b} = ${a+b}.`,`${c} + ? = ${a+b}.`,`? = ${a+b} − ${c} = ${a+b-c}.`]}}}];
H['write-expressions']=[
 {f:'Longer phrases',gen(R){const a=R.int(2,9),b=R.int(2,9),T=[[`the product of ${a} and the difference of a number x and ${b}`,`${a}(x-${b})`,`${a}(x − ${b})`,`"The difference of x and ${b}" is x − ${b}. It goes in brackets because all of it is multiplied by ${a}.`],
   [`half of a number x, increased by ${a}`,`x/2+${a}`,`x/2 + ${a}`,`"Half of x" is x/2. "Increased by" means add.`],[`${b} less than ${a} times a number x`,`${a}x-${b}`,`${a}x − ${b}`,`"${b} less than" means take ${b} away from what comes after it, so ${a}x comes first.`],
   [`the quotient of a number x and ${a}, decreased by ${b}`,`x/${a}-${b}`,`x/${a} − ${b}`,`"Quotient" means divide: x/${a}. "Decreased by" means subtract.`],[`the square of a number x, plus ${a} times x`,`x^2+${a}x`,`x² + ${a}x`,`"The square of x" is x². Then add ${a}x.`]];const t=R.pick(T);
   return{q:`Write an expression for: ${t[0]}.`,a:N('expr',t[1]),src:`expr:${t[1].replace(/(\d)x/g,'$1*x').replace(/(\d)\(/g,'$1*(')}`,steps:[`"A number" is x. Break the words into pieces.`,t[3],t[2],`Check: read your expression back in words and compare.`]}}}];
H['evaluate-expressions']=[
 {f:'Two letters and a power',gen(R){const a=R.int(2,5),b=R.nz(-6,6),x=R.nz(-5,5),y=R.nz(-6,6),v=a*x*x-b*y;
   return{q:`Find ${a}x² − ${paren(b)}y when x = ${n(x)} and y = ${n(y)}.`.replace('− (−','+ (').replace(/\+ \((\d+)\)y/,'+ $1y'),a:N('num',v),src:`${a}*(${x})**2-(${b})*(${y})`,steps:[`Substitute: ${a}${paren(x).startsWith('(')?paren(x):'('+x+')'}² − ${paren(b)}${'('+n(y)+')'}.`,`Power first: ${paren(x)}² = ${x*x}, so ${a} × ${x*x} = ${a*x*x}.`,`${paren(b)} × ${paren(y)} = ${n(b*y)}.`,`${a*x*x} − ${paren(b*y)} = ${n(v)}.`]}}},
 {f:'Fractions',gen(R){const a=R.int(2,6),b=R.int(1,9),d=R.pick([2,3,4]),x=d*R.nz(-4,5),v=a*x/d+b;
   return{q:`Find ${a}x/${d} + ${b} when x = ${n(x)}.`,a:N('num',v),src:`${a}*(${x})/${d}+${b}`,steps:[`Substitute: ${a}(${n(x)})/${d} + ${b}.`,`${a} × ${paren(x)} = ${n(a*x)}, and ${n(a*x)} ÷ ${d} = ${n(a*x/d)}.`,`${n(a*x/d)} + ${b} = ${n(v)}.`]}}}];
H['combine-like-terms']=[
 {f:'With x squared',gen(R){const a=R.nz(-5,6),b=R.nz(-6,6),c=R.nz(-9,9),d=R.nz(-5,6),e=R.nz(-6,6),f=R.nz(-9,9),A=a+d,B=b+e,C=c+f;if(!A)return null;const q=`${poly([a,b,c])}${d<0?' − ':' + '}${poly([Math.abs(d),e*Math.sign(d),f*Math.sign(d)]).replace(/^/,'')}`;
   const qq=`${poly([a,b,c])} + ${poly([d,e,f])}`.replace(/\+ −/g,'− ');const ans=poly([A,B,C]);
   return{q:`Simplify: ${poly([a,b,c])} ${d<0?'−':'+'} ${co(Math.abs(d))}²${pmx(d<0?-e:e)}${pm(d<0?-f:f)}`.replace('x²x','x'),a:N('expr',asc(ans).replace(/ /g,''),{form:'terms'}),src:`expr:${asc(qq).replace(/ /g,'')}`,steps:[`x² terms: ${n(a)} and ${n(d)} make ${n(A)}.`,`x terms: ${n(b)} and ${n(e)} make ${n(B)}.`,`Numbers: ${n(c)} and ${n(f)} make ${n(C)}.`,`Answer: ${ans}`]}}},
 {f:'Two letters',gen(R){const a=R.nz(-6,8),b=R.nz(-6,8),c=R.nz(-6,8),d=R.nz(-6,8),A=a+c,B=b+d;if(!A||!B)return null;const q=`${co(a)}${pmx(b,'y')}${pmx(c)}${pmx(d,'y')}`;
   return{q:`Simplify: ${q}`,a:N('expr',`${A}x${sg(B)}y`,{form:'terms'}),src:`expr:${asc(q)}`,steps:[`x terms: ${co(a)}${pmx(c)} = ${co(A)}.`,`y terms: ${co(b,'y')}${pmx(d,'y')} = ${co(B,'y')}.`,`Answer: ${co(A)}${pmx(B,'y')}`]}}}];
H['distributive']=[
 {f:'Two brackets',gen(R){const a=R.int(2,6),b=R.nz(-7,7),c=R.int(2,6),d=R.nz(-7,7),A=a-c,B=a*b-c*d;if(!A)return null;const q=`${a}(x${pm(b)}) − ${c}(x${pm(d)})`;
   return{q:`Expand and simplify: ${q}`,a:N('expr',`${A}x${B?sg(B):''}`,{form:'terms'}),src:`expr:${asc(q)}`,steps:[`${a}(x${pm(b)}) = ${a}x${pm(a*b)}.`,`−${c}(x${pm(d)}) = −${c}x${pm(-c*d)}. The minus goes to both terms.`,`Combine: ${a}x − ${c}x = ${co(A)} and ${n(a*b)}${pm(-c*d)} = ${n(B)}.`,`Answer: ${lin(A,B)}`]}}},
 {f:'Negative outside',gen(R){const a=-R.int(2,6),b=R.int(2,6),c=R.nz(-9,9),q=`${n(a)}(${b}x${pm(c)})`;
   return{q:`Expand: ${q}`,a:N('expr',`${a*b}x${sg(a*c)}`,{form:'expanded'}),src:`expr:${asc(q)}`,steps:[`${n(a)} × ${b}x = ${co(a*b)}.`,`${n(a)} × ${paren(c)} = ${n(a*c)}. A negative times a negative is positive.`,`Answer: ${lin(a*b,a*c)}`]}}}];
H['factor-gcf']=[
 {f:'Three terms',gen(R){const g=R.int(2,6),p=R.int(1,5),q=R.nz(-7,7),r=R.nz(-9,9);if(gcd(gcd(p,Math.abs(q)),Math.abs(r))!==1)return null;const Q=`${g*p}x³${q<0?' − ':' + '}${g*Math.abs(q)}x²${r<0?' − ':' + '}${g*Math.abs(r)}x`;
   return{q:`Factor: ${Q}`,a:N('expr',`${g}x(${p}x^2${sg(q)}x${sg(r)})`,{form:'factored'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`GCF of ${g*p}, ${g*Math.abs(q)} and ${g*Math.abs(r)} is ${g}. Every term has at least one x.`,`Divide each term by ${g}x: ${co(p)}², ${co(q)}, ${n(r)}.`,`${g}x(${co(p)}²${pmx(q)}${pm(r)})`]}}},
 {f:'Two letters',gen(R){const g=R.int(2,6),p=R.int(1,6),q=R.int(1,7);if(gcd(p,q)!==1)return null;const Q=`${g*p}xy + ${g*q}y`;
   return{q:`Factor: ${Q}`,a:N('expr',`${g}y(${p}x+${q})`,{form:'factored'}),src:`expr:${g*p}*x*y+${g*q}*y`,steps:[`GCF of ${g*p} and ${g*q} is ${g}, and both terms have y.`,`${g*p}xy ÷ ${g}y = ${co(p)}, ${g*q}y ÷ ${g}y = ${q}.`,`${g}y(${co(p)} + ${q})`]}}}];
H['one-step-add']=[
 {f:'Decimals',gen(R){const b=R.int(105,995)/100,x=R.int(-50,150)/10,c=r6(x+b);
   return{q:`x + ${n(b)} = ${n(c)}`,a:N('num',x),src:`eq:x+${b}=${c}`,steps:[`Subtract ${n(b)} on both sides.`,`x = ${n(c)} − ${n(b)}`,`x = ${n(x)}`]}}},
 {f:'Fractions',gen(R){const d=R.pick([4,6,8,12]),b=R.int(1,d-1),xd=R.pick([2,3,4]),xn=R.int(1,xd*2);const L=lcm(d,xd),c=xn/xd-b/d;
   return{q:`x − ${b}/${d} = ${fs(Math.round(c*L),L)}`,a:N('num',xn/xd,{simplest:true}),src:`eq:x-${b}/${d}=${Math.round(c*L)}/${L}`,steps:[`Add ${b}/${d} on both sides: x = ${fs(Math.round(c*L),L)} + ${b}/${d}.`,`Common denominator ${L}: ${Math.round(c*L)}/${L} + ${b*L/d}/${L} = ${Math.round(c*L)+b*L/d}/${L}.`,`x = ${ms(xn,xd)}`]}}}];
H['one-step-mult']=[
 {f:'Fraction in front',gen(R){const d=R.int(3,8),p=R.int(2,d-1);if(gcd(p,d)>1)return null;const y=R.nz(-6,8),x=d*y;
   return{q:`(${p}/${d})x = ${n(p*y)}`,a:N('num',x),src:`eq:(${p}/${d})*x=${p*y}`,steps:[`Multiply both sides by the reciprocal of ${p}/${d}, which is ${d}/${p}.`,`x = ${n(p*y)} × ${d}/${p}`,`x = ${n(x)}`]}}},
 {f:'Decimals',gen(R){const a=R.pick([0.2,0.4,0.5,0.6,0.8,1.5,2.5]),x=R.int(-9,20),c=r6(a*x);if(!x)return null;
   return{q:`${n(a)}x = ${n(c)}`,a:N('num',x),src:`eq:${a}*x=${c}`,steps:[`Divide both sides by ${n(a)}.`,`x = ${n(c)} ÷ ${n(a)}. Moving both decimal points one place: ${n(r6(c*10))} ÷ ${n(r6(a*10))}.`,`x = ${n(x)}`]}}}];
H['two-step']=[
 {f:'Divide first in the equation',gen(R){const d=R.int(2,6),b=R.nz(-12,12),y=R.nz(-8,8),c=y+b;
   return{q:`x/${d}${pm(b)} = ${n(c)}`,a:N('num',y*d),src:`eq:x/${d}+(${b})=${c}`,steps:[`${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides: x/${d} = ${n(y)}.`,`Multiply both sides by ${d}: x = ${n(y)} × ${d}.`,`x = ${n(y*d)}`,`Check: ${n(y*d)}/${d}${pm(b)} = ${n(c)}.`]}}},
 {f:'Decimals',gen(R){const a=R.pick([0.5,1.5,2.5,0.4,1.2]),b=R.int(-50,50)/10,x=R.int(-8,10),c=r6(a*x+b);if(!b)return null;
   return{q:`${n(a)}x ${b<0?'−':'+'} ${n(Math.abs(b))} = ${n(c)}`,a:N('num',x),src:`eq:${a}*x+(${b})=${c}`,steps:[`${b>0?'Subtract':'Add'} ${n(Math.abs(b))}: ${n(a)}x = ${n(r6(c-b))}.`,`Divide by ${n(a)}: x = ${n(r6(c-b))} ÷ ${n(a)}.`,`x = ${n(x)}`]}}}];
H['multi-step']=[
 {f:'Brackets on both sides',gen(R){const a=R.int(2,6),b=R.nz(-6,6),c=R.int(2,6),d=R.nz(-6,6),x=R.int(-6,9);if(a===c)return null;const e=a*(x+b)-c*(x+d);
   return{q:`${a}(x${pm(b)}) = ${c}(x${pm(d)})${pm(e)}`.replace(/ \+ 0$/,''),a:N('num',x),src:`eq:${a}*(x+(${b}))=${c}*(x+(${d}))+(${e})`,steps:[`Expand both sides: ${a}x${pm(a*b)} = ${c}x${pm(c*d)}${pm(e)}.`.replace(/ \+ 0\./,'.'),`Combine the right side: ${a}x${pm(a*b)} = ${lin(c,c*d+e)}.`,`${a>c?'Subtract':'Move'} the x terms to one side: ${lin(a-c,a*b-c*d-e)} = 0, so ${co(a-c)} = ${n(c*d+e-a*b)}.`,`x = ${n(x)}`]}}},
 {f:'Like terms first',gen(R){const a=R.int(2,7),b=R.int(2,7),c=R.nz(-9,9),d=R.nz(-9,9),x=R.int(-6,8),e=(a+b)*x+c+d;
   return{q:`${a}x${pm(c)} + ${b}x${pm(d)} = ${n(e)}`,a:N('num',x),src:`eq:${a}*x+(${c})+${b}*x+(${d})=${e}`,steps:[`Combine like terms: ${a+b}x${pm(c+d)} = ${n(e)}.`.replace(/ \+ 0 =/,' ='),`${c+d>0?'Subtract':'Add'} ${Math.abs(c+d)}: ${a+b}x = ${n(e-c-d)}.`,`Divide by ${a+b}: x = ${n(x)}.`]}}}];
H['vars-both-sides']=[
 {f:'Brackets on both sides',gen(R){const a=R.nz(-5,6),b=R.nz(-6,6),c=R.nz(-5,6),d=R.nz(-6,6),x=R.int(-7,7);if(a===c)return null;const e=a*(x+b)-c*(x+d);
   return{q:`${n(a)}(x${pm(b)}) = ${n(c)}(x${pm(d)})${e?pm(e):''}`,a:N('num',x),src:`eq:${a}*(x+(${b}))=${c}*(x+(${d}))+(${e})`,steps:[`Expand: ${lin(a,a*b)} = ${lin(c,c*d+e)}.`,`Get x on one side: ${co(a-c)} = ${n(c*d+e-a*b)}.`,`Divide by ${n(a-c)}: x = ${n(x)}.`,`Check: both sides equal ${n(a*(x+b))}.`]}}},
 {f:'Fraction answer',gen(R){const a=R.int(3,9),c=R.int(1,a-1),xd=a-c;if(xd<2)return null;const xn=R.nz(-9,9);if(gcd(Math.abs(xn),xd)!==1)return null;const b=R.nz(-12,12),d=a*xn/xd-c*xn/xd+b;if(!Number.isInteger(d))return null;
   return{q:`${a}x${pm(b)} = ${c}x${pm(d)}`.replace(/ \+ 0$/,''),a:N('num',xn/xd,{simplest:true}),src:`eq:${a}*x+(${b})=${c}*x+(${d})`,steps:[`Subtract ${co(c)} from both sides: ${lin(a-c,b)} = ${n(d)}.`,`${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${co(xd)} = ${n(d-b)}.`,`x = ${n(d-b)}/${xd}${gcd(Math.abs(d-b),xd)>1?' = '+fs(xn,xd):''}. The answer does not have to be a whole number.`]}}}];
H['fractions-in-equations']=[
 {f:'Fractions on both sides',gen(R){const b=R.pick([2,3,4,5]),d=R.pick([2,3,4,6].filter(v=>v!==b)),a=R.nz(-6,6),c=R.nz(-6,6),x=R.int(-9,12);if(d*(x+a)%1)return null;
   // (x + a)/b = (x + c)/d + k, pick k so it works
   const k=(x+a)/b-(x+c)/d;if(!Number.isInteger(k))return null;const L=lcm(b,d);
   return{q:`(x${pm(a)})/${b} = (x${pm(c)})/${d}${k?pm(k):''}`,a:N('num',x),src:`eq:(x+(${a}))/${b}=(x+(${c}))/${d}+(${k})`,steps:[`Multiply every term by the LCD, ${L}.`,`${L/b}(x${pm(a)}) = ${L/d}(x${pm(c)})${k?pm(L*k):''}.`,`Expand: ${lin(L/b,L/b*a)} = ${lin(L/d,L/d*c+L*k)}.`,`Solve: x = ${n(x)}.`]}}},
 {f:'Subtract fractions of x',gen(R){const a=R.pick([2,3]),b=R.pick([4,5,6].filter(v=>v!==a*2)),p=R.int(1,a-1)||1,L=lcm(a,b),x=L*R.nz(-4,5),c=p*x/a-x/b;if(!c)return null;
   return{q:`${p===1?'':p}x/${a} − x/${b} = ${n(c)}`,a:N('num',x),src:`eq:${p}*x/${a}-x/${b}=${c}`,steps:[`LCD is ${L}. Multiply every term by ${L}.`,`${p*L/a}x − ${L/b}x = ${n(c*L)}.`,`${co(p*L/a-L/b)} = ${n(c*L)}, so x = ${n(x)}.`]}}}];
H['one-step-ineq']=[
 {f:'Fraction, negative',gen(R){const d=R.int(2,6),op=R.pick(['<','>','≤','≥']),y=R.nz(-6,6),x=-d*y;
   return{q:`−x/${d} ${op} ${n(y)}`,a:N('ineq',IV(FLIP[op],x)),src:`ineq:-x/${d}${op}${y}`,steps:[`Multiply both sides by −${d}.`,`Multiplying by a negative: flip ${op} to ${FLIP[op]}.`,`x ${FLIP[op]} ${n(x)}`]}}},
 {f:'Decimal times x',gen(R){const a=R.pick([0.5,0.25,1.5,2.5]),x=R.nz(-12,12),op=R.pick(['<','>','≤','≥']),c=-a*x;if(!Number.isInteger(c))return null;
   return{q:`−${n(a)}x ${op} ${n(c)}`,a:N('ineq',IV(FLIP[op],x)),src:`ineq:-${a}*x${op}${c}`,steps:[`Divide both sides by −${n(a)}.`,`Dividing by a negative: flip ${op} to ${FLIP[op]}.`,`${n(c)} ÷ (−${n(a)}) = ${n(x)}, so x ${FLIP[op]} ${n(x)}.`,`Check with a number on the right side of the answer, for example x = ${n(op==='<'||op==='≤'?x+1:x-1)}.`]}}}];
H['two-step-ineq']=[
 {f:'x on both sides',gen(R){const a=R.nz(-6,6),c=R.nz(-6,6);if(a===c||Math.abs(a-c)<2)return null;const x=R.int(-6,6),b=R.nz(-9,9),op=R.pick(['<','>','≤','≥']),d=(a-c)*x+b,o2=a-c<0?FLIP[op]:op;
   return{q:`${lin(a,b)} ${op} ${lin(c,d)}`,a:N('ineq',IV(o2,x)),src:`ineq:${a}*x+(${b})${op}${c}*x+(${d})`,steps:[`Move the x terms to the left: ${lin(a-c,b)} ${op} ${n(d)}.`,`${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${co(a-c)} ${op} ${n(d-b)}.`,`Divide by ${n(a-c)}${a-c<0?' and flip the sign':''}: x ${o2} ${n(x)}.`]}}},
 {f:'Brackets',gen(R){const a=-R.int(2,5),b=R.nz(-6,6),x=R.int(-5,7),op=R.pick(['<','>','≤','≥']),c=a*(x+b);
   return{q:`${n(a)}(x${pm(b)}) ${op} ${n(c)}`,a:N('ineq',IV(FLIP[op],x)),src:`ineq:${a}*(x+(${b}))${op}${c}`,steps:[`Divide both sides by ${n(a)} and flip the sign: x${pm(b)} ${FLIP[op]} ${n(c/a)}.`,`${b>0?'Subtract':'Add'} ${Math.abs(b)}: x ${FLIP[op]} ${n(x)}.`,`Check with a number: it should make the first inequality true.`]}}}];
H['compound-ineq']=[
 {f:'Negative x term',gen(R){const a=-R.int(2,4),b=R.nz(-6,8),lo=R.int(-5,1),hi=lo+R.int(2,6),i1=R()<.5,i2=R()<.5,L=a*hi+b,Hh=a*lo+b,s1=i2?'≤':'<',s2=i1?'≤':'<';
   return{q:`${n(L)} ${s1} ${n(b)} − ${-a}x ${s2} ${n(Hh)}`,a:N('ineq',{lo,loInc:i1,hi,hiInc:i2}),src:`ineq3:${L}${s1}${b}-${-a}*x${s2}${Hh}`,steps:[`${b>0?'Subtract '+b+' from':'Add '+(-b)+' to'} all three parts: ${n(L-b)} ${s1} ${n(a)}x ${s2} ${n(Hh-b)}.`,`Divide all three parts by ${n(a)}. Dividing by a negative flips both signs.`,`${n(hi)} ${s1==='<'?'>':'≥'} x ${s2==='<'?'>':'≥'} ${n(lo)}, which is the same as ${n(lo)} ${i1?'≤':'<'} x ${i2?'≤':'<'} ${n(hi)}.`]}}}];
H['abs-value-eq']=[
 {f:'Number outside',gen(R){const a=R.int(2,4),b=R.nz(-6,6),k=R.int(1,7),c=R.nz(-9,9),d=a*k+c;
   return{q:`${a}|x${pm(-b)}|${pm(c)} = ${n(d)}`,a:N('set',[b+k,b-k]),src:`set:${a}*abs(x-(${b}))+(${c})=${d}`,steps:[`${c>0?'Subtract':'Add'} ${Math.abs(c)}: ${a}|x${pm(-b)}| = ${a*k}.`,`Divide by ${a}: |x${pm(-b)}| = ${k}.`,`x${pm(-b)} = ${k} or x${pm(-b)} = −${k}.`,`x = ${n(b+k)} or x = ${n(b-k)}.`]}}},
 {f:'Coefficient inside',gen(R){const m=R.int(2,4),b=R.nz(-9,9),k=R.int(1,12);if((k-b)%m||(-k-b)%m)return null;const x1=(k-b)/m,x2=(-k-b)/m;
   return{q:`|${m}x${pm(b)}| = ${k}`,a:N('set',[x1,x2]),src:`set:abs(${m}*x+(${b}))=${k}`,steps:[`${m}x${pm(b)} = ${k} or ${m}x${pm(b)} = −${k}.`,`${m}x = ${n(k-b)} or ${m}x = ${n(-k-b)}.`,`x = ${n(x1)} or x = ${n(x2)}.`]}}}];
H['literal-equations']=[
 {f:'Science formulas',gen(R){const T=[['A = (1/2)bh','h','2*a/b',['Multiply both sides by 2: 2A = bh.','Divide both sides by b.','h = 2A/b']],['y = mx + b','x','(y-b)/m',['Subtract b: y − b = mx.','Divide both sides by m.','x = (y − b)/m']],['V = lwh','w','v/(l*h)',['w is multiplied by l and h.','Divide both sides by lh.','w = V/(lh)']],['C = (5/9)(F − 32)','F','9*c/5+32',['Multiply both sides by 9/5: (9/5)C = F − 32.','Add 32.','F = (9/5)C + 32']],['A = P + Prt','r','(a-p)/(p*t)',['Subtract P: A − P = Prt.','Divide both sides by Pt.','r = (A − P)/(Pt)']]],t=R.pick(T);
   return{q:`Solve ${t[0]} for ${t[1]}.`,a:N('expr',t[2]),src:`expr:${t[2]}`,steps:t[3]}}},
 {f:'Negative coefficient',gen(R){const a=R.int(2,6),b=R.int(2,6),c=R.nz(-12,12);
   return{q:`Solve ${a}x − ${b}y = ${n(c)} for y.`,a:N('expr',`(${a}x-(${c}))/${b}`),src:`expr:(${a}*x-(${c}))/${b}`,steps:[`Subtract ${a}x from both sides: −${b}y = ${n(c)} − ${a}x.`,`Divide everything by −${b}. The signs of both terms change.`,`y = (${a}x ${c<0?'+ '+(-c):'− '+c})/${b}`]}}}];
H['word-problems-eq']=[
 {f:'Consecutive numbers',gen(R){const k=R.pick([3,4]),even=R()<.5,x=(even?2:1)*R.int(5,30)+(even?0:0),st=even?2:1,S=k*x+st*k*(k-1)/2;if(even&&x%2)return null;
   return{q:`${k===3?'Three':'Four'} consecutive ${even?'even ':''}whole numbers add up to ${S}. What is the smallest one?`,a:N('num',x),src:`eq:${Array.from({length:k},(_,i)=>`(x+${i*st})`).join('+')}=${S}`,steps:[`Let x be the smallest. The others are ${Array.from({length:k-1},(_,i)=>`x + ${(i+1)*st}`).join(', ')}.`,`${k}x + ${st*k*(k-1)/2} = ${S}.`,`${k}x = ${S-st*k*(k-1)/2}, so x = ${x}.`,`Check: ${Array.from({length:k},(_,i)=>x+i*st).join(' + ')} = ${S}.`]}}},
 {f:'Rectangle',gen(R){const w=R.int(3,20),m=R.int(2,3),k=R.int(1,9),l=m*w+k,P=2*(l+w);
   return{q:`A rectangle's length is ${k} more than ${m===2?'twice':'three times'} its width. Its perimeter is ${P} cm. What is the width?`,a:N('num',w),src:`eq:2*(${m}*x+${k})+2*x=${P}`,steps:[`Let w be the width. Length = ${m}w + ${k}.`,`Perimeter: 2(${m}w + ${k}) + 2w = ${P}.`,`${2*m+2}w + ${2*k} = ${P}, so ${2*m+2}w = ${P-2*k}.`,`w = ${w} cm`]}}}];
H['systems-substitution']=[
 {f:'Isolate first',gen(R){const x=R.int(-5,6),y=R.int(-5,6),a=R.nz(-4,4),c=R.int(2,5),d=R.nz(-5,5),b=x+a*y,e=c*x+d*y;if(d-c*a===0)return null;
   return{q:`x${pmx(a,'y')} = ${n(b)} and ${c}x${pmx(d,'y')} = ${n(e)}`,a:N('pair',[x,y]),src:`sys:x+(${a})*y=${b};${c}*x+(${d})*y=${e}`,steps:[`Solve the first for x: x = ${n(b)}${pmx(-a,'y')}.`,`Substitute: ${c}(${n(b)}${pmx(-a,'y')})${pmx(d,'y')} = ${n(e)}.`,`${n(c*b)}${pmx(d-c*a,'y')} = ${n(e)}, so y = ${n(y)}.`,`x = ${n(b)}${pm(-a*y)} = ${n(x)}.`,`(${n(x)}, ${n(y)})`,`Check in the second equation: ${c}(${n(x)})${pm(d)}(${n(y)}) = ${n(e)}. ✓`.replace('+ −','− ')]}}}];
H['systems-elimination']=[
 {f:'Multiply first',gen(R){const x=R.int(-5,6),y=R.int(-5,6),a=R.int(1,5),b=R.int(2,5),c=R.int(1,5),d=R.int(2,5);if(b===d||a*d===b*c)return null;const e1=a*x+b*y,e2=c*x+d*y,L=lcm(b,d),m1=L/b,m2=L/d;
   return{q:`${lin(a,0)} + ${co(b,'y')} = ${n(e1)} and ${lin(c,0)} + ${co(d,'y')} = ${n(e2)}`,a:N('pair',[x,y]),src:`sys:${a}*x+${b}*y=${e1};${c}*x+${d}*y=${e2}`,steps:[`No terms cancel yet. Make the y terms match: multiply the first by ${m1} and the second by ${m2}.`,`${a*m1}x + ${L}y = ${n(e1*m1)} and ${c*m2}x + ${L}y = ${n(e2*m2)}.`,`Subtract: ${co(a*m1-c*m2)} = ${n(e1*m1-e2*m2)}, so x = ${n(x)}.`,`Put x back in the first: ${a}(${n(x)}) + ${co(b,'y')} = ${n(e1)}, so y = ${n(y)}.`,`(${n(x)}, ${n(y)})`]}}}];
H['polynomials-add']=[
 {f:'Numbers in front of brackets',gen(R){const A=[R.nz(-4,4),R.int(-6,6),R.int(-9,9)],B=[R.nz(-4,4),R.int(-6,6),R.int(-9,9)],p=R.int(2,4),q=R.int(2,4),S=A.map((v,i)=>p*v-q*B[i]);if(!S[0])return null;const Q=`${p}(${poly(A)}) − ${q}(${poly(B)})`;
   return{q:`Simplify: ${Q}`,a:N('expr',asc(poly(S)).replace(/ /g,''),{form:'terms'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`Distribute ${p}: ${poly(A.map(v=>p*v))}.`,`Distribute −${q}: ${poly(B.map(v=>-q*v))}.`,`Combine like terms: ${poly(S)}`]}}},
 {f:'Cubic terms',gen(R){const A=[R.nz(-5,5),R.int(-6,6),R.int(-6,6),R.int(-9,9)],B=[R.nz(-5,5),R.int(-6,6),R.int(-6,6),R.int(-9,9)],S=A.map((v,i)=>v-B[i]);if(!S[0])return null;const Q=`(${poly(A)}) − (${poly(B)})`;
   return{q:`Simplify: ${Q}`,a:N('expr',asc(poly(S)).replace(/ /g,''),{form:'terms'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`Change every sign in the second bracket: ${poly(B.map(v=>-v))}.`,`Line up x³, x², x and numbers.`,`Combine: ${poly(S)}`]}}}];
H['polynomials-mult']=[
 {f:'Binomial times trinomial',gen(R){const a=R.nz(-6,6),b=R.nz(-5,5),c=R.nz(-7,7),S=[1,b+a,c+a*b,a*c],Q=`(x${pm(a)})(${poly([1,b,c])})`;
   return{q:`Expand: ${Q}`,a:N('expr',asc(poly(S)).replace(/ /g,''),{form:'expanded'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`Multiply x by each term: ${poly([1,b,c,0]).replace(/ \+ 0$/,'')}.`,`Multiply ${n(a)} by each term: ${poly([a,a*b,a*c])}.`,`Combine like terms: ${poly(S)}`]}}},
 {f:'Two coefficients',gen(R){const a=R.int(2,5),b=R.nz(-7,7),c=R.int(2,5),d=R.nz(-7,7),S=[a*c,a*d+b*c,b*d],Q=`(${a}x${pm(b)})(${c}x${pm(d)})`;
   return{q:`Expand: ${Q}`,a:N('expr',asc(poly(S)).replace(/ /g,''),{form:'expanded'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`First: ${a}x · ${c}x = ${a*c}x². Outer: ${a}x · ${paren(d)} = ${co(a*d)}.`,`Inner: ${n(b)} · ${c}x = ${co(b*c)}. Last: ${n(b)} · ${paren(d)} = ${n(b*d)}.`,`Combine: ${poly(S)}`]}}}];
H['special-products']=[
 {f:'Number in front of x',gen(R){const a=R.int(2,5),k=R.int(1,9),s=R.sign(),Q=`(${a}x${pm(s*k)})^2`;
   return{q:`Expand: (${a}x${pm(s*k)})²`,a:N('expr',`${a*a}x^2${sg(2*a*s*k)}x+${k*k}`,{form:'expanded'}),src:`expr:${asc(Q)}`,steps:[`(a + b)² = a² + 2ab + b² with a = ${a}x and b = ${n(s*k)}.`,`a² = ${a*a}x², 2ab = 2 · ${a}x · ${paren(s*k)} = ${co(2*a*s*k)}, b² = ${k*k}.`,`${a*a}x²${pmx(2*a*s*k)} + ${k*k}`]}}},
 {f:'Two letters',gen(R){const a=R.int(2,5),b=R.int(2,7);
   return{q:`Expand: (${a}x − ${b}y)(${a}x + ${b}y)`,a:N('expr',`${a*a}x^2-${b*b}y^2`,{form:'expanded'}),src:`expr:(${a}*x-${b}*y)*(${a}*x+${b}*y)`,steps:[`This is (a − b)(a + b) = a² − b², with a = ${a}x and b = ${b}y.`,`a² = ${a*a}x² and b² = ${b*b}y².`,`${a*a}x² − ${b*b}y²`]}}}];
H['factor-trinomial']=[
 {f:'Common factor first',gen(R){const k=R.int(2,5),p=R.nz(-7,7),q=R.nz(-7,7),S=[k,k*(p+q),k*p*q],Q=poly(S);
   return{q:`Factor completely: ${Q}`,a:N('expr',`${k}(x${sg(p)})(x${sg(q)})`,{form:'factored'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`Every term has a factor of ${k}: ${k}(${poly([1,p+q,p*q])}).`,`Inside: two numbers that multiply to ${n(p*q)} and add to ${n(p+q)}: ${n(p)} and ${n(q)}.`,`${k}(x${pm(p)})(x${pm(q)})`]}}},
 {f:'Bigger numbers',gen(R){const p=R.nz(-15,15),q=R.nz(-15,15);if(Math.abs(p*q)<30)return null;const Q=poly([1,p+q,p*q]);
   return{q:`Factor: ${Q}`,a:N('expr',`(x${sg(p)})(x${sg(q)})`,{form:'factored'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`Find two numbers that multiply to ${n(p*q)} and add to ${n(p+q)}.`,`List factor pairs of ${Math.abs(p*q)} and check the sums. ${n(p)} and ${n(q)} work.`,`(x${pm(p)})(x${pm(q)})`]}}}];
H['factor-trinomial-a']=[
 {f:'Both brackets have a number',gen(R){const [a,c]=R.pick([[2,3],[2,5],[3,4],[2,7],[3,5]]),p=R.nz(-7,7),q=R.nz(-7,7);if(gcd(a,Math.abs(p))>1||gcd(c,Math.abs(q))>1)return null;const S=[a*c,a*q+c*p,p*q],Q=poly(S);
   return{q:`Factor: ${Q}`,a:N('expr',`(${a}x${sg(p)})(${c}x${sg(q)})`,{form:'factored'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`First look for a common factor in all three terms. There is none, so use the a × c method.`,`a × c = ${a*c} × ${paren(p*q)} = ${n(a*c*p*q)}.`,`Two numbers that multiply to ${n(a*c*p*q)} and add to ${n(a*q+c*p)}: ${n(a*q)} and ${n(c*p)}.`,`Split and group: ${a*c}x²${pm(a*q)}x${pm(c*p)}x${pm(p*q)}.`,`(${a}x${pm(p)})(${c}x${pm(q)})`,`Check by multiplying out: ${Q}. ✓`]}}}];
H['factor-diff-squares']=[
 {f:'Factor out a number first',gen(R){const g=R.int(2,5),k=R.int(2,9);
   return{q:`Factor completely: ${g}x² − ${g*k*k}`,a:N('expr',`${g}(x-${k})(x+${k})`,{form:'factored'}),src:`expr:${g}*x^2-${g*k*k}`,steps:[`Take out the common factor ${g}: ${g}(x² − ${k*k}).`,`x² − ${k*k} is a difference of squares: (x − ${k})(x + ${k}).`,`${g}(x − ${k})(x + ${k})`]}}},
 {f:'Fourth power',gen(R){const k=R.pick([1,2,3]),K=k*k;
   return{q:`Factor completely: x⁴ − ${K*K}`,a:N('expr',`(x^2+${K})(x-${k})(x+${k})`,{form:'factored'}),src:`expr:x^4-${K*K}`,steps:[`x⁴ = (x²)² and ${K*K} = ${K}², so x⁴ − ${K*K} = (x² − ${K})(x² + ${K}).`,`x² − ${K} is again a difference of squares: (x − ${k})(x + ${k}).`,`x² + ${K} does not factor with real numbers.`,`(x² + ${K})(x − ${k})(x + ${k})`]}}}];
H['quadratic-factoring']=[
 {f:'Move terms first',gen(R){const p=R.nz(-8,8),q=R.nz(-8,8);if(p===q||p===-q)return null;const b=-(p+q),c=p*q;
   return{q:`Solve: x²${pmx(b)} = ${n(-c)}`,a:N('set',[p,q]),src:`set:x^2+(${b})*x=${-c}`,steps:[`Get 0 on one side: ${poly([1,b,c])} = 0.`,`Factor: (x${pm(-p)})(x${pm(-q)}) = 0.`,`x = ${n(p)} or x = ${n(q)}.`]}}},
 {f:'Leading number',gen(R){const a=R.pick([2,3]),p=R.nz(-7,7),q=R.nz(-6,6);if(gcd(a,Math.abs(p))>1)return null;const S=[a,a*q+p,p*q];if(-p/a===-q)return null;
   return{q:`Solve: ${poly(S)} = 0`,a:N('set',[-p/a,-q]),src:`set:${a}*x^2+(${S[1]})*x+(${S[2]})=0`,steps:[`Factor: (${a}x${pm(p)})(x${pm(q)}) = 0.`,`${a}x${pm(p)} = 0 gives x = ${fs(-p,a)}.`,`x${pm(q)} = 0 gives x = ${n(-q)}.`]}}}];
H['quadratic-sqrt']=[
 {f:'Shifted and stretched',gen(R){const a=R.int(2,4),h=R.nz(-6,6),k=R.int(1,6),c=R.nz(-9,9),d=a*k*k+c;
   return{q:`Solve: ${a}(x${pm(-h)})²${pm(c)} = ${n(d)}`,a:N('set',[h+k,h-k]),src:`set:${a}*(x-(${h}))^2+(${c})=${d}`,steps:[`${c>0?'Subtract':'Add'} ${Math.abs(c)}: ${a}(x${pm(-h)})² = ${a*k*k}.`,`Divide by ${a}: (x${pm(-h)})² = ${k*k}.`,`Square root: x${pm(-h)} = ±${k}.`,`x = ${n(h+k)} or x = ${n(h-k)}.`]}}},
 {f:'Root answers',gen(R){const r=R.pick([2,3,5,6,7]),k=R.int(2,4),v=k*k*r,x=Math.sqrt(v);
   return{q:`Solve x² = ${v}. Give the answers to 2 decimal places.`,a:N('set',[x,-x],{tol:0.006}),src:`set:x^2=${v}`,steps:[`x = ±√${v}.`,`√${v} = √${k*k} × √${r} = ${k}√${r}.`,`x ≈ ${x.toFixed(2)} or x ≈ −${x.toFixed(2)}.`]}}}];
H['complete-square']=[
 {f:'Divide by a first',gen(R){const a=R.pick([2,3]),h=R.nz(-5,5),k=R.int(1,5),b=2*h*a,c=a*(h*h-k*k);
   return{q:`Solve by completing the square: ${poly([a,b,c])} = 0`,a:N('set',[-h+k,-h-k]),src:`set:${a}*x^2+(${b})*x+(${c})=0`,steps:[`Divide everything by ${a}: ${poly([1,2*h,h*h-k*k])} = 0.`,`Move the number: x²${pmx(2*h)} = ${n(k*k-h*h)}.`,`Add ${h*h}: (x${pm(h)})² = ${k*k}.`,`x${pm(h)} = ±${k}, so x = ${n(-h+k)} or x = ${n(-h-k)}.`]}}},
 {f:'Answers with roots',gen(R){const h=R.nz(-5,5),m=R.pick([2,3,5,6,7,10]),b=2*h,c=h*h-m,x1=-h+Math.sqrt(m),x2=-h-Math.sqrt(m);
   return{q:`Solve by completing the square: ${poly([1,b,c])} = 0. Give the answers to 2 decimal places.`,a:N('set',[x1,x2],{tol:0.006}),src:`set:x^2+(${b})*x+(${c})=0`,steps:[`Move the number: x²${pmx(b)} = ${n(-c)}.`,`Add (${n(b)}/2)² = ${h*h}: (x${pm(h)})² = ${m}.`,`x${pm(h)} = ±√${m}.`,`x = ${n(-h)} ± √${m} ≈ ${neg2(x1)} or ${neg2(x2)}.`]}}}];
const neg2=v=>v.toFixed(2).replace('-','−');
H['quadratic-formula']=[
 {f:'Bigger a',gen(R){const a=R.int(2,5),b=R.nz(-9,9),c=R.nz(-8,8),D=b*b-4*a*c;if(D<=0||Number.isInteger(Math.sqrt(D)))return null;const r=Math.sqrt(D),x1=(-b+r)/(2*a),x2=(-b-r)/(2*a);
   return{q:`Solve with the quadratic formula: ${poly([a,b,c])} = 0 (round to 2 decimal places)`,a:N('set',[x1,x2],{tol:0.006}),src:`set:${a}*x^2+(${b})*x+(${c})=0`,steps:[`a = ${a}, b = ${n(b)}, c = ${n(c)}.`,`b² − 4ac = ${b*b} − ${4*a*c<0?'('+n(4*a*c)+')':4*a*c} = ${D}.`,`x = (${n(-b)} ± √${D}) / ${2*a}. √${D} ≈ ${r.toFixed(3)}.`,`x ≈ ${neg2(x1)} or x ≈ ${neg2(x2)}.`]}}},
 {f:'Rearrange first',gen(R){const p=R.nz(-6,6),q=R.nz(-6,6),a=R.pick([1,2]),b=-a*(p+q),c=a*p*q;if(p===q||!b)return null;
   return{q:`Solve with the quadratic formula: ${a===1?'':a}x²${pmx(b)} = ${n(-c)}`,a:N('set',[p,q]),src:`set:${a}*x^2+(${b})*x+(${c})=0`,steps:[`Get 0 on one side first: ${poly([a,b,c])} = 0.`,`a = ${a}, b = ${n(b)}, c = ${n(c)}. b² − 4ac = ${b*b-4*a*c}.`,`x = (${n(-b)} ± √${b*b-4*a*c}) / ${2*a}.`,`x = ${n(p)} or x = ${n(q)}.`]}}}];
H['complex-numbers']=[
 {f:'Divide',gen(R){const z=[R.nz(-5,5),R.nz(-5,5)],w=[R.nz(-4,4),R.nz(-4,4)],num=[z[0]*w[0]-z[1]*w[1],z[0]*w[1]+z[1]*w[0]];if(!num[0]||!num[1])return null;const t=(x,y)=>`${n(x)} ${y<0?'−':'+'} ${Math.abs(y)===1?'':Math.abs(y)}i`,m=w[0]*w[0]+w[1]*w[1];
   return{q:`Divide: (${t(num[0],num[1])}) ÷ (${t(w[0],w[1])})`,a:N('cplx',z),src:`cplx:[((${num[0]})*(${w[0]})+(${num[1]})*(${w[1]}))/${m},((${num[1]})*(${w[0]})-(${num[0]})*(${w[1]}))/${m}]`,steps:[`Multiply top and bottom by the conjugate, ${t(w[0],-w[1])}.`,`Bottom: ${paren(w[0])}² + ${paren(w[1])}² = ${m}.`,`Top: (${t(num[0],num[1])})(${t(w[0],-w[1])}) = ${t(z[0]*m,z[1]*m)}.`,`Divide by ${m}: ${t(z[0],z[1])}`]}}},
 {f:'Powers of i',gen(R){const e=R.int(5,99),r=e%4,v=[[1,0],[0,1],[-1,0],[0,-1]][r],a=R.nz(-6,6);
   return{q:`Simplify: ${a}i^${e}`,a:N('cplx',[a*v[0],a*v[1]]),src:`cplx:[${a}*[1,0,-1,0][${e}%4],${a}*[0,1,0,-1][${e}%4]]`,steps:[`Powers of i repeat every 4: i, −1, −i, 1.`,`${e} ÷ 4 leaves remainder ${r}, so i^${e} = ${['1','i','−1','−i'][r]}.`,`${a} × ${['1','i','(−1)','(−i)'][r]} = ${v[0]?n(a*v[0]):(a*v[1]===1?'':a*v[1]===-1?'−':n(a*v[1]))+(v[0]?'':'i')}`]}}}];
H['poly-division']=[
 {f:'Find the quotient',gen(R){const a=R.nz(-4,4),b=R.int(-6,6),c=R.nz(-9,9),S=[1,b-a,c-a*b,-a*c],Q=poly(S);
   return{q:`Divide: (${Q}) ÷ ${px(a)}`,a:N('expr',asc(poly([1,b,c])).replace(/ /g,''),{form:'terms'}),src:`expr:(${asc(Q).replace(/ /g,'')})/(x-(${a}))`,steps:[`Synthetic division with ${n(a)}: bring down 1.`,`Multiply by ${n(a)} and add each time: the numbers are 1, ${n(b)}, ${n(c)} and a remainder of 0.`,`The quotient is ${poly([1,b,c])}.`,`Check: ${px(a)}(${poly([1,b,c])}) = ${Q}.`,`There is no remainder, so ${px(a)} is a factor.`]}}}];
H['rational-expressions']=[
 {f:'Factor top and bottom',gen(R){const a=R.nz(-6,6),b=R.nz(-6,6),c=R.nz(-6,6);if(new Set([a,b,c]).size<3)return null;const top=poly([1,-(a+b),a*b]),bot=poly([1,-(a+c),a*c]);
   return{q:`Simplify: (${top}) / (${bot})`,a:N('expr',`(x-(${b}))/(x-(${c}))`),src:`expr:(${asc(top).replace(/ /g,'')})/(${asc(bot).replace(/ /g,'')})`,steps:[`Factor the top: ${px(a)}${px(b)}.`,`Factor the bottom: ${px(a)}${px(c)}.`,`Cancel ${px(a)}: ${px(b)}/${px(c)}, for x ≠ ${n(a)} and x ≠ ${n(c)}.`]}}}];
H['rational-equations']=[
 {f:'Combine fractions',gen(R){const c=R.int(1,4),x=R.nz(-8,8),a=R.nz(-6,6),b=2*c*x-2*a;if(!b||Math.abs(b)>20)return null;
   return{q:`Solve: ${n(a)}/x + ${paren(b)}/(2x) = ${c}`.replace('+ (−','− (').replace(/− \((\d+)\)/,'− $1/'.replace('/','')).replace(/− (\d+)\/\(2x\)/,'− $1/(2x)'),a:N('num',x),src:`eq:(${a})/x+(${b})/(2*x)=${c}`,steps:[`Multiply every term by the LCD, 2x.`,`${2*a} + ${paren(b)} = ${2*c}x.`,`${n(2*a+b)} = ${2*c}x, so x = ${n(x)}.`,`Check: x = ${n(x)} is not 0, so it works.`]}}},
 {f:'One answer fails',gen(R){const k=R.nz(-5,5),s=R.nz(-6,6);if(s===k)return null;
   // x²/(x − k) = k²/(x − k) + s·… use: (x² )/(x−k) = (k² )/(x−k) is x = −k (x = k fails)
   return{q:`Solve: x²/${px(k)} = ${k*k}/${px(k)}`,a:N('num',-k),src:`eq:x**2/(x-(${k}))=${k*k}/(x-(${k}))`,steps:[`Multiply both sides by ${px(k)}: x² = ${k*k}.`,`x = ${k} or x = ${n(-k)}.`,`Check: x = ${n(k)} makes ${px(k)} = 0, so it is not allowed.`,`The only answer is x = ${n(-k)}.`]}}}];
H['radical-equations']=[
 {f:'Check for an extra answer',gen(R){const c=R.int(-3,3),r=R.int(Math.max(1,-c),6),s=R.int(-9,-c-1);if(r===s)return null;const a=r+s+2*c,b=c*c-r*s;if(a<1||a>12||!b)return null;
   return{q:`Solve: √(${a===1?'':a}x ${b<0?'− '+(-b):'+ '+b}) = x${c?pm(c):''}`,a:N('num',r),src:`eq:Math.sqrt(${a}*x+(${b}))=x+(${c})`,steps:[`Square both sides: ${a===1?'':a}x ${b<0?'− '+(-b):'+ '+b} = (x${c?pm(c):''})².`,`Rearrange: ${poly([1,2*c-a,c*c-b])} = 0, so x = ${n(r)} or x = ${n(s)}.`,`Check x = ${n(s)}: the right side is ${n(s+c)}, which is negative, but a square root cannot be negative. It is an extra answer.`,`Check x = ${n(r)}: √${a*r+b} = ${r+c}. ✓ So x = ${n(r)}.`]}}}];
H['exp-equations']=[
 {f:'Rewrite the bases',gen(R){const [B,m,nn]=R.pick([[2,2,3],[2,3,2],[3,2,3],[2,1,2],[2,2,4],[3,1,2]]),p=R.int(-3,4),q=R.int(-3,4),num0=nn*q-m*p,den=m-nn;if(num0%den)return null;const x=num0/den,b1=B**m,b2=B**nn,E=(k)=>`x${k?pm(k):''}`;
   return{q:`Solve: ${b1}^(${E(p)}) = ${b2}^(${E(q)})`,a:N('num',x),src:`eq:${b1}**(x+(${p}))=${b2}**(x+(${q}))`,steps:[`Write both with base ${B}: ${b1} = ${B}${sup(m)} and ${b2} = ${B}${sup(nn)}.`,`${B}^(${m}(${E(p)})) = ${B}^(${nn}(${E(q)})).`,`Same base, so ${m}(${E(p)}) = ${nn}(${E(q)}): ${lin(m,m*p)} = ${lin(nn,nn*q)}.`,`x = ${n(x)}`]}}}];
H['series']=[
 {f:'Halving',gen(R){const k=R.int(5,8),a=2**R.int(k,k+2),S=a*(1-(1/2)**k)/(1-1/2);
   return{q:`Find the sum of the first ${k} terms: ${a}, ${a/2}, ${a/4}, …`,a:N('num',S),src:Array.from({length:k},(_,i)=>`(${a}*0.5**${i})`).join('+'),steps:[`Ratio r = 1/2.`,`Sum = ${a}(1 − (1/2)${sup(k)}) ÷ (1 − 1/2).`,`= ${a}(1 − 1/${2**k}) × 2 = ${n(S)}.`]}}},
 {f:'Sigma notation',gen(R){const a=R.int(2,6),b=R.int(-5,6),k=R.int(6,15),S=a*k*(k+1)/2+b*k;
   return{q:`Find Σ (${a}k${b?pm(b):''}) for k = 1 to ${k}.`,a:N('num',S),src:Array.from({length:k},(_,i)=>`(${a}*${i+1}+(${b}))`).join('+'),steps:[`The terms are ${n(a+b)}, ${n(2*a+b)}, …, ${n(a*k+b)}: arithmetic with d = ${a}.`,`Sum = number of terms × (first + last) ÷ 2.`,`= ${k} × (${n(a+b)} + ${n(a*k+b)}) ÷ 2 = ${n(S)}.`]}}}];
H['equal-sign']=[
 {f:'Missing number',gen(R){const a=R.int(3,9),b=R.int(3,9),c=R.int(2,9);if(c>=a+b)return null;
   return{q:`${a} + ${b} = ${c} + ?`,a:N('num',a+b-c),src:`${a}+${b}-${c}`,steps:[`The = sign means both sides make the same amount.`,`Left side: ${a} + ${b} = ${a+b}.`,`${c} + ? = ${a+b}, so ? = ${a+b-c}.`]}}},
 {f:'Three numbers',gen(R){const xs=[R.int(1,9),R.int(1,9),R.int(1,9)],ys=[R.int(1,9),R.int(1,9)],L=sum(xs),Rr=sum(ys)+(R()<.5?L-sum(ys):R.int(1,9)),last=Rr-sum(ys);if(last<1)return null;const tr=L===Rr?'true':'false';
   return{q:`Is ${xs.join(' + ')} = ${ys.join(' + ')} + ${last} true or false?`,a:N('choice',tr,{opts:['true','false']}),src:`choice:${xs.join('+')}===${ys.join('+')}+${last}?'true':'false'`,steps:[`Left side: ${xs.join(' + ')} = ${L}.`,`Right side: ${ys.join(' + ')} + ${last} = ${Rr}.`,`${L} ${tr==='true'?'is':'is not'} the same as ${Rr}, so it is ${tr}.`]}}}];
H['parts-of-expression']=[
 {f:'Longer expressions',gen(R){const a=R.nz(-9,9),b=R.nz(-9,9),c=R.nz(-9,9),d=R.nz(-9,9),ex=`${a===1?'':a===-1?'−':n(a)}x² ${b<0?'−':'+'} ${Math.abs(b)===1?'':Math.abs(b)}xy ${c<0?'−':'+'} ${Math.abs(c)===1?'':Math.abs(c)}y ${d<0?'−':'+'} ${Math.abs(d)}`,t=R.int(0,2);
   if(t===0)return{q:`In ${ex}, what is the coefficient of xy?`,a:N('num',b),src:String(b),steps:['Find the term with both x and y.',`The number in front of xy, with its sign, is ${n(b)}.`]};
   if(t===1)return{q:`How many terms are in ${ex}?`,a:N('num',4),src:'4',steps:['Terms are separated by + and − signs.',`${ex} has 4 terms.`]};
   return{q:`In ${ex}, what is the coefficient of x²?`,a:N('num',a),src:String(a),steps:['Find the term with x².',`Its number, with its sign, is ${n(a)}.`]}}}];
H['systems-word']=[
 {f:'Coins',gen(R){const d=R.int(5,40),q=R.int(5,40),T=d+q,V=10*d+25*q;
   return{q:`A jar has ${T} coins, all dimes and quarters. They are worth $${(V/100).toFixed(2)}. How many dimes and how many quarters? Answer as (dimes, quarters).`,a:N('pair',[d,q]),src:`sys:x+y=${T};10*x+25*y=${V}`,steps:[`Let d = dimes and q = quarters: d + q = ${T} and 10d + 25q = ${V} (in cents).`,`From the first: d = ${T} − q. Substitute: 10(${T} − q) + 25q = ${V}.`,`${10*T} + 15q = ${V}, so 15q = ${V-10*T} and q = ${q}.`,`d = ${T} − ${q} = ${d}. Answer (${d}, ${q}).`]}}},
 {f:'River current',gen(R){const b=R.int(8,20),c=R.int(1,b-2),t=R.pick([2,3,4]),dw=(b+c)*t,up=(b-c)*t;
   return{q:`A boat goes ${dw} km downstream in ${t} hours and ${up} km back upstream in ${t} hours. Find the boat's speed in still water and the current's speed. Answer as (boat, current).`,a:N('pair',[b,c]),src:`sys:x+y=${b+c};x-y=${b-c}`,steps:[`Downstream speed: ${dw} ÷ ${t} = ${b+c} = boat + current.`,`Upstream speed: ${up} ÷ ${t} = ${b-c} = boat − current.`,`Add: 2 × boat = ${2*b}, so boat = ${b}.`,`Current = ${b+c} − ${b} = ${c}. Answer (${b}, ${c}).`]}}}];

/* ================= G. Graphs and functions ================= */
const pt=(x,y)=>`(${n(x)}, ${n(y)})`,r2=v=>Math.round(v*100)/100;
const lst=a=>a.map(n).join(', ');
H['picture-bar-graphs']=[
 {f:'Picture key worth more',gen(R){const k=R.pick([2,5,10]),f=['Soccer','Swimming','Art','Music'],c=f.map(()=>R.int(1,8)),h=R()<.5?1:0,v=c.map(x=>x*k);
   return{q:`In a picture graph each ★ means ${k} kids. Soccer has ${c[0]} ★, Swimming ${c[1]} ★, Art ${c[2]} ★ and Music ${c[3]} ★. How many kids in all?`,a:N('num',sum(v)),src:`(${c.join('+')})*${k}`,steps:[`Count the stars: ${c.join(' + ')} = ${sum(c)}.`,`Each star is ${k} kids.`,`${sum(c)} × ${k} = ${sum(v)} kids.`]}}},
 {f:'Two questions in one',gen(R){const f=['Red','Blue','Green','Yellow'],v=f.map(()=>R.int(3,25)),i=v.indexOf(Math.max(...v)),j=v.indexOf(Math.min(...v));if(i===j)return null;
   return{q:`A bar graph shows favorite colors: ${f.map((x,z)=>`${x} ${v[z]}`).join(', ')}. How many more chose the most popular color than the least popular color?`,a:N('num',v[i]-v[j]),src:`Math.max(${v})-Math.min(${v})`,steps:[`Most popular: ${f[i]} with ${v[i]}.`,`Least popular: ${f[j]} with ${v[j]}.`,`${v[i]} − ${v[j]} = ${v[i]-v[j]}.`]}}}];
H['coordinate-plane']=[
 {f:'Several moves',gen(R){const s=[R.nz(-5,5),R.nz(-5,5)],m=[[R.nz(-6,6),0],[0,R.nz(-6,6)],[R.nz(-4,4),0]],e=[s[0]+m[0][0]+m[2][0],s[1]+m[1][1]],d=(v,a)=>v>0?(a?'up':'right'):(a?'down':'left');
   return{q:`Start at ${pt(...s)}. Move ${d(m[0][0],0)} ${Math.abs(m[0][0])}, then ${d(m[1][1],1)} ${Math.abs(m[1][1])}, then ${d(m[2][0],0)} ${Math.abs(m[2][0])}. Where are you now?`,a:N('pair',e),src:`pair:[${s[0]}+(${m[0][0]})+(${m[2][0]}),${s[1]}+(${m[1][1]})]`,steps:[`Left and right change x: ${n(s[0])} ${pm2(m[0][0])} ${pm2(m[2][0])} = ${n(e[0])}.`,`Up and down change y: ${n(s[1])} ${pm2(m[1][1])} = ${n(e[1])}.`,`You end at ${pt(...e)}.`]}}},
 {f:'Distance on a line',gen(R){const x=R.nz(-8,8),y1=R.nz(-8,8),y2=R.nz(-8,8);if(y1===y2)return null;
   return{q:`How far apart are ${pt(x,y1)} and ${pt(x,y2)}?`,a:N('num',Math.abs(y1-y2)),src:`Math.abs(${y1}-(${y2}))`,steps:[`Same x, so they are on a vertical line. Use the y values.`,`${y1*y2<0?'They are on opposite sides of the x-axis, so add the distances: '+Math.abs(y1)+' + '+Math.abs(y2):'Subtract: |'+n(y1)+' − '+paren(y2)+'|'} = ${Math.abs(y1-y2)}.`,`They are ${Math.abs(y1-y2)} units apart.`]}}}];
H['slope-rate']=[
 {f:'Uneven steps',gen(R){const p=R.nz(-6,6),q=R.pick([2,3,4]),b=R.int(-9,9),xs=[0,q,3*q,4*q],ys=xs.map(x=>p*x/q+b);if(ys.some(y=>!Number.isInteger(y)))return null;
   return{q:`x: ${xs.join(', ')}. y: ${lst(ys)}. What is the rate of change? Give a fraction if needed.`,a:N('num',p/q),src:`(${ys[2]}-(${ys[1]}))/(${xs[2]}-${xs[1]})`,steps:[`The x values do not go up by 1. Use any two points, for example x = ${xs[1]} and ${xs[2]}.`,`Change in y: ${n(ys[2])} − ${paren(ys[1])} = ${n(ys[2]-ys[1])}. Change in x: ${xs[2]-xs[1]}.`,`${n(ys[2]-ys[1])} ÷ ${xs[2]-xs[1]} = ${fs(p,q)}.`]}}},
 {f:'Story',gen(R){const r=R.int(3,12)*5,h=R.int(2,5),s=R.int(10,60),d=R.int(2,4);
   return{q:`A water tank holds ${s} liters at the start. After ${h} minutes it holds ${s+r*h} liters, and after ${h+d} minutes it holds ${s+r*(h+d)} liters. How fast is it filling, in liters per minute?`,a:N('num',r),src:`(${s+r*(h+d)}-${s+r*h})/${d}`,steps:[`Use two times: ${h} and ${h+d} minutes.`,`Change in water: ${s+r*(h+d)} − ${s+r*h} = ${r*d} liters.`,`Change in time: ${d} minutes.`,`${r*d} ÷ ${d} = ${r} liters per minute.`]}}}];
H['slope-two-points']=[
 {f:'Fraction slope',gen(R){const x1=R.int(-8,6),y1=R.int(-8,8),dx=R.int(2,9),dy=R.nz(-9,9);if(gcd(Math.abs(dy),dx)===dx)return null;const x2=x1+dx,y2=y1+dy;
   return{q:`Find the slope through ${pt(x1,y1)} and ${pt(x2,y2)}.`,a:N('num',dy/dx),src:`(${y2}-(${y1}))/(${x2}-(${x1}))`,steps:[`m = (y₂ − y₁)/(x₂ − x₁).`,`= (${n(y2)} − ${paren(y1)}) / (${n(x2)} − ${paren(x1)}) = ${n(dy)}/${dx}.`,`m = ${fs(dy,dx)}`]}}},
 {f:'Decimals',gen(R){const x1=R.int(-30,30)/10,dx=R.pick([0.5,1.5,2,2.5]),m=R.nz(-4,4),y1=R.int(-20,20)/10,x2=r6(x1+dx),y2=r6(y1+m*dx);
   return{q:`Find the slope through ${pt(x1,y1)} and ${pt(x2,y2)}.`,a:N('num',m),src:`(${y2}-(${y1}))/(${x2}-(${x1}))`,steps:[`Change in y: ${n(y2)} − ${paren(y1)} = ${n(r6(y2-y1))}.`,`Change in x: ${n(x2)} − ${paren(x1)} = ${n(dx)}.`,`${n(r6(y2-y1))} ÷ ${n(dx)} = ${n(m)}.`]}}}];
H['slope-intercept']=[
 {f:'Rewrite first',gen(R){const a=R.pick([2,3,4]),m=R.nz(-4,4),b=R.int(-6,6),A=-a*m,c=a*b;
   return{q:`Write ${co(A)} + ${a}y = ${n(c)} in y = mx + b form. What is the slope?`,a:N('num',m),src:`-(${A})/${a}`,steps:[`Move the x term: ${a}y = ${co(-A)}${pm(c)}.`,`Divide every term by ${a}: y = ${lin(m,b)}.`,`The slope is ${n(m)}.`]}}},
 {f:'Fraction slope',gen(R){const p=R.nz(-5,5),q=R.pick([2,3,4]),b=R.int(-6,6),x=q*R.nz(-4,4);if(gcd(Math.abs(p),q)>1)return null;const y=p*x/q+b;
   return{q:`For y = (${fs(p,q)})x${b?pm(b):''}, what is y when x = ${n(x)}?`.replace('(−','−('),a:N('num',y),src:`(${p}/${q})*(${x})+(${b})`,steps:[`(${fs(p,q)}) × ${paren(x)}: ${n(x)} ÷ ${q} = ${n(x/q)}, then × ${n(p)} = ${n(p*x/q)}.`,`${n(p*x/q)}${pm(b)} = ${n(y)}.`,`y = ${n(y)}`]}}}];
H['write-line']=[
 {f:'Fraction slope',gen(R){const p=R.nz(-5,5),q=R.pick([2,3]),bb=R.int(-6,6),x1=q*R.int(-3,2),x2=x1+2*q,y1=p*x1/q+bb,y2=p*x2/q+bb;if(gcd(Math.abs(p),q)>1)return null;
   return{q:`Write the equation of the line through ${pt(x1,y1)} and ${pt(x2,y2)} in the form y = mx + b.`,a:N('line',`(${p}/${q})*x+(${bb})`),src:'',steps:[`m = (${n(y2)} − ${paren(y1)}) / (${n(x2)} − ${paren(x1)}) = ${n(y2-y1)}/${x2-x1} = ${fs(p,q)}.`,`Put in ${pt(x1,y1)}: ${n(y1)} = (${fs(p,q)})(${n(x1)}) + b = ${n(p*x1/q)} + b.`,`b = ${n(bb)}.`,`y = (${fs(p,q)})x${pm(bb)}`]}}},
 {f:'Parallel through a point',gen(R){const m=R.nz(-4,4),b0=R.int(-6,6),x1=R.int(-4,4),bb=R.int(-8,8);if(bb===b0)return null;const y1=m*x1+bb;
   return{q:`Write the line parallel to y = ${lin(m,b0)} that goes through ${pt(x1,y1)}, in the form y = mx + b.`,a:N('line',`${m}*x+(${bb})`),src:'',steps:[`Parallel means the same slope: m = ${n(m)}.`,`${n(y1)} = ${n(m)}(${n(x1)}) + b, so b = ${n(y1)} − ${paren(m*x1)} = ${n(bb)}.`,`y = ${lin(m,bb)}`]}}}];
H['intercepts']=[
 {f:'Both intercepts',gen(R){const a=R.nz(-6,6),b=R.nz(-6,6),c=lcm(Math.abs(a),Math.abs(b))*R.nz(-2,2);
   return{q:`Find both intercepts of ${co(a)}${pmx(b,'y')} = ${n(c)}. Answer as (x-intercept, y-intercept).`,a:N('pair',[c/a,c/b]),src:`pair:[${c}/(${a}),${c}/(${b})]`,steps:[`x-intercept: put y = 0. ${co(a)} = ${n(c)}, so x = ${n(c/a)}.`,`y-intercept: put x = 0. ${co(b,'y')} = ${n(c)}, so y = ${n(c/b)}.`,`(${n(c/a)}, ${n(c/b)})`]}}},
 {f:'Fraction intercept',gen(R){const a=R.int(2,7),b=R.int(2,7),c=R.nz(-15,15);if(c%a===0||gcd(Math.abs(c),a)!==1)return null;
   return{q:`Find the x-intercept of ${a}x + ${b}y = ${n(c)}. Give a fraction or mixed number.`,a:N('num',c/a),src:`${c}/${a}`,steps:[`Put y = 0: ${a}x = ${n(c)}.`,`x = ${n(c)}/${a}.`,`x = ${ms(c,a)}`]}}}];
H['parallel-perpendicular']=[
 {f:'From standard form',gen(R){const a=R.nz(-6,6),b=R.nz(-6,6),c=R.int(-9,9),par=R()<.5,m=-a/b;if(!m)return null;
   return{q:`What is the slope of a line ${par?'parallel':'perpendicular'} to ${co(a)}${pmx(b,'y')} = ${n(c)}?`,a:N('num',par?m:-1/m),src:par?`-(${a})/(${b})`:`(${b})/(${a})`,steps:[`Solve for y: y = ${fs(-a,b)}x + …, so the slope is ${fs(-a,b)}.`,par?'Parallel lines have the same slope.':'Perpendicular: flip the fraction and change the sign.',`m = ${par?fs(-a,b):fs(b,a)}`]}}},
 {f:'Perpendicular or not',gen(R){const p=R.nz(-5,5),q=R.int(1,5),yes=R()<.5,p2=yes?-q:R.nz(-5,5),q2=yes?p:R.int(1,5);if(!q2)return null;const ok=p*p2===-q*q2;
   return{q:`Line A has slope ${fs(p,q)}. Line B has slope ${fs(p2,q2)}. Are they perpendicular?`,a:N('choice',ok?'yes':'no',{opts:['yes','no']}),src:`choice:(${p}/${q})*(${p2}/(${q2}))===-1?'yes':'no'`,steps:[`Perpendicular slopes multiply to −1.`,`${fs(p,q)} × ${fs(p2,q2)} = ${fs(p*p2,q*q2)}.`,ok?'That is −1, so yes.':'That is not −1, so no.']}}}];
H['functions']=[
 {f:'Expression inside',gen(R){const a=R.nz(-4,4),b=R.int(-6,6),k=R.int(2,4),c=R.nz(-5,5),x=R.int(-3,4),u=k*x+c,v=a*u*u+b;
   return{q:`f(x) = ${n(a)}x²${pm(b)}. Find f(${k}·${paren(x)} ${pm2(c)}).`.replace(/^f\(x\) = 1x/,'f(x) = x').replace('= −1x²','= −x²'),a:N('num',v),src:`${a}*(${k}*(${x})+(${c}))**2+(${b})`,steps:[`First work out the input: ${k} × ${paren(x)} ${pm2(c)} = ${n(u)}.`,`f(${n(u)}) = ${n(a)} × ${paren(u)}² ${pm2(b)}.`,`${paren(u)}² = ${u*u}, ${n(a)} × ${u*u} = ${n(a*u*u)}.`,`f = ${n(v)}`]}}},
 {f:'Solve f(x) = k',gen(R){const m=R.nz(-6,6),b=R.int(-9,9),x=R.int(-6,8),k=m*x+b;
   return{q:`f(x) = ${lin(m,b)}. For what x is f(x) = ${n(k)}?`,a:N('num',x),src:`eq:${m}*x+(${b})=${k}`,steps:[`Set ${lin(m,b)} = ${n(k)}.`,`${co(m)} = ${n(k-b)}.`,`x = ${n(x)}.`,`Check: f(${n(x)}) = ${n(k)}.`]}}}];
H['systems-graphing']=[
 {f:'Lines in other forms',gen(R){const x=R.int(-4,4),y=R.int(-4,5),a=R.nz(-3,3),b=R.int(2,3),m2=R.nz(-3,3),c=a*x+b*y;if(-a/b===m2)return null;const b2=y-m2*x;
   return{q:`Where do ${co(a)}${pmx(b,'y')} = ${n(c)} and y = ${lin(m2,b2)} cross?`,a:N('pair',[x,y]),src:`sys:${a}*x+${b}*y=${c};y=${m2}*x+(${b2})`,steps:[`Rewrite the first: y = (${n(c)} ${a<0?'+ '+(-a):'− '+a}x)/${b}.`,`Graph both lines and find where they meet.`,`They cross at ${pt(x,y)}.`,`Check: ${n(a)}(${n(x)}) + ${b}(${n(y)}) = ${n(c)} and ${n(m2)}(${n(x)})${pm(b2)} = ${n(y)}.`]}}},
 {f:'How many solutions',gen(R){const m=R.nz(-4,4),b=R.int(-6,6),t=R.int(0,2),m2=t===2?R.nz(-4,4):m,b2=t===0?b+R.nz(-4,4):b;if(t===2&&m2===m)return null;const ans=['none','infinitely many','one'][t],k=R.int(2,3);
   return{q:`How many solutions do y = ${lin(m,b)} and ${k}y = ${lin(k*m2,k*b2)} have?`,a:N('choice',ans,{opts:['none','one','infinitely many']}),src:`choice:${m2}!==${m}?'one':(${b2}===${b}?'infinitely many':'none')`,steps:[`Divide the second by ${k}: y = ${lin(m2,b2)}.`,`Slopes: ${n(m)} and ${n(m2)}. Intercepts: ${n(b)} and ${n(b2)}.`,t===2?'Different slopes: the lines cross once.':t===1?'Same line: every point works.':'Same slope, different intercept: parallel, they never meet.']}}}];
H['exponential']=[
 {f:'Growth by percent',gen(R){const a=R.pick([500,800,1000,2500]),r=R.pick([3,4,5,6,8]),k=R.int(3,10),v=a*(1+r/100)**k;
   return{q:`$${comma(a)} grows by ${r}% each year. How much is it after ${k} years? Round to the nearest cent.`,a:N('num',Math.round(v*100)/100,{tol:0.011}),src:`${a}*(1+${r}/100)**${k}`,steps:[`Growth factor: 1 + ${r/100} = ${1+r/100}.`,`Amount = ${comma(a)} × ${1+r/100}${sup(k)}.`,`${1+r/100}${sup(k)} ≈ ${(1+r/100)**k>0?((1+r/100)**k).toFixed(4):''}.`,`≈ $${(Math.round(v*100)/100).toFixed(2)}`]}}},
 {f:'Half-life',gen(R){const a=R.pick([64,80,96,120,160,200,320]),h=R.pick([2,3,5,8]),k=R.int(2,4),t=h*k,v=a/2**k;
   return{q:`A sample has ${a} grams. Its half-life is ${h} days. How much is left after ${t} days?`,a:N('num',v),src:`${a}*0.5**(${t}/${h})`,steps:[`${t} days is ${t} ÷ ${h} = ${k} half-lives.`,`Each half-life halves the amount: ${a} × (1/2)${sup(k)}.`,`${a} ÷ ${2**k} = ${n(v)} grams.`]}}}];
H['quadratic-graphs']=[
 {f:'Bigger a, axis and vertex',gen(R){const a=R.pick([2,3,-2,-3,4]),h=R.int(-5,5),k=R.int(-9,9),b=-2*a*h,c=a*h*h+k;
   return{q:`Find the vertex of y = ${poly([a,b,c])}. Does the parabola open up or down? Answer the vertex.`,a:N('pair',[h,k]),src:`pair:[-(${b})/(2*${a}),${a}*(-(${b})/(2*${a}))**2+(${b})*(-(${b})/(2*${a}))+(${c})]`,steps:[`Axis of symmetry: x = −b/(2a) = ${n(-b)} ÷ ${paren(2*a)} = ${n(h)}.`,`y = ${n(a)}(${n(h)})²${b?pm(b)+'('+n(h)+')':''}${c?pm(c):''} = ${n(k)}.`,`Vertex ${pt(h,k)}. a = ${n(a)} is ${a>0?'positive, so it opens up':'negative, so it opens down'}.`]}}},
 {f:'From factored form',gen(R){const a=R.pick([1,-1,2]),p=R.int(-7,5),q=p+2*R.int(1,5),h=(p+q)/2,k=a*(h-p)*(h-q);
   return{q:`Find the vertex of y = ${a===1?'':a===-1?'−':a}${px(p)}${px(q)}.`,a:N('pair',[h,k]),src:`pair:[(${p}+${q})/2,${a}*((${p}+${q})/2-(${p}))*((${p}+${q})/2-(${q}))]`,steps:[`The zeros are x = ${n(p)} and x = ${n(q)}.`,`The vertex is halfway between: x = (${n(p)} + ${n(q)}) ÷ 2 = ${n(h)}.`,`y = ${a===1?'':n(a)+' × '}(${n(h)} − ${paren(p)})(${n(h)} − ${paren(q)}) = ${n(k)}.`,`Vertex ${pt(h,k)}`]}}}];
H['graph-inequalities']=[
 {f:'Standard form',gen(R){const a=R.nz(-4,4),b=R.nz(-4,4),c=R.int(-8,8),op=R.pick(['<','>','≤','≥']),x=R.int(-4,4),y=R.int(-5,5),L=a*x+b*y,ok={'<':L<c,'>':L>c,'≤':L<=c,'≥':L>=c}[op];
   return{q:`Is ${pt(x,y)} a solution of ${co(a)}${pmx(b,'y')} ${op} ${n(c)}?`,a:N('choice',ok?'yes':'no',{opts:['yes','no']}),src:`choice:(${a}*(${x})+(${b})*(${y}))${op.replace('≤','<=').replace('≥','>=')}${c}?'yes':'no'`,steps:[`Put in x = ${n(x)}, y = ${n(y)}: ${n(a)}(${n(x)}) + ${paren(b)}(${n(y)}).`,`= ${n(a*x)} + ${paren(b*y)} = ${n(L)}.`,`Is ${n(L)} ${op} ${n(c)}? ${ok?'Yes':'No'}.`]}}},
 {f:'Which side to shade',gen(R){const m=R.nz(-3,3),b=R.nz(-6,6),op=R.pick(['<','>','≤','≥']),zeroOk={'<':0<b,'>':0>b,'≤':0<=b,'≥':0>=b}[op],ans=zeroOk?'the side with (0, 0)':'the side without (0, 0)';
   return{q:`For y ${op} ${lin(m,b)}, which side of the line do you shade?`,a:N('choice',ans,{opts:['the side with (0, 0)','the side without (0, 0)']}),src:`choice:(0${op.replace('≤','<=').replace('≥','>=')}${b})?'the side with (0, 0)':'the side without (0, 0)'`,steps:[`Test the point (0, 0), which is not on the line.`,`0 ${op} ${n(m)}(0)${pm(b)} means 0 ${op} ${n(b)}: ${zeroOk?'true':'false'}.`,`So shade ${ans}. The line is ${op==='<'||op==='>'?'dashed':'solid'}.`]}}}];
H['sequences']=[
 {f:'Find the rule from two terms',gen(R){const a=R.int(-9,9),d=R.nz(-6,7),i=R.int(2,5),j=i+R.int(3,8),k=R.int(20,60),ti=a+(i-1)*d,tj=a+(j-1)*d,v=a+(k-1)*d;
   return{q:`In an arithmetic sequence, term ${i} is ${n(ti)} and term ${j} is ${n(tj)}. What is term ${k}?`,a:N('num',v),src:`${ti}+(${k}-${i})*(${tj}-(${ti}))/(${j}-${i})`,steps:[`From term ${i} to term ${j} is ${j-i} steps, and the value changes by ${n(tj-ti)}.`,`d = ${n(tj-ti)} ÷ ${j-i} = ${n(d)}.`,`Term ${k} = term ${i} + (${k} − ${i}) × ${paren(d)} = ${n(ti)} + ${n((k-i)*d)}.`,`= ${n(v)}`]}}},
 {f:'Fraction ratio',gen(R){const a=R.pick([64,128,243,256,729]),r=a%3===0?R.pick([1/3,2/3]):R.pick([1/2,1/4]),k=R.int(4,5),v=a*r**(k-1);if(!Number.isInteger(v))return null;const rs=r===1/3?'1/3':r===2/3?'2/3':r===1/2?'1/2':'1/4';
   return{q:`${[0,1,2].map(i=>n(a*r**i)).join(', ')}, … What is term number ${k}?`,a:N('num',v),src:`${a}*(${rs})**(${k}-1)`,steps:[`Each term is ${rs} of the one before, so r = ${rs}.`,`Term ${k} = ${a} × (${rs})${sup(k-1)}.`,`= ${n(v)}`]}}}];
H['transformations']=[
 {f:'Two moves',gen(R){const h=R.nz(-6,6),k=R.nz(-6,6),f=R.pick(['x²','|x|']),inner=f==='x²'?`(x ${h>0?'−':'+'} ${Math.abs(h)})²`:`|x ${h>0?'−':'+'} ${Math.abs(h)}|`,ans=`${h>0?'right':'left'} ${Math.abs(h)}, ${k>0?'up':'down'} ${Math.abs(k)}`,o=[ans,`${h>0?'left':'right'} ${Math.abs(h)}, ${k>0?'up':'down'} ${Math.abs(k)}`,`${h>0?'right':'left'} ${Math.abs(h)}, ${k>0?'down':'up'} ${Math.abs(k)}`,`${h>0?'left':'right'} ${Math.abs(h)}, ${k>0?'down':'up'} ${Math.abs(k)}`];
   return{q:`How is y = ${inner} ${k>0?'+':'−'} ${Math.abs(k)} moved compared with y = ${f}?`,a:N('choice',ans,{opts:o}),src:`choice:'${ans}'`,steps:[`Inside with x: ${h>0?'− '+h:'+ '+(-h)} moves it ${h>0?'right':'left'} ${Math.abs(h)} (opposite to the sign).`,`Outside: ${k>0?'+ '+k:'− '+(-k)} moves it ${k>0?'up':'down'} ${Math.abs(k)}.`,`So: ${ans}.`]}}},
 {f:'Where does a point go',gen(R){const h=R.nz(-5,5),k=R.nz(-5,5),x=R.int(-3,3);
   return{q:`The point ${pt(x,x*x)} is on y = x². Where does it move on y = (x ${h>0?'−':'+'} ${Math.abs(h)})² ${k>0?'+':'−'} ${Math.abs(k)}?`,a:N('pair',[x+h,x*x+k]),src:`pair:[${x}+(${h}),${x*x}+(${k})]`,steps:[`The graph moves ${h>0?'right':'left'} ${Math.abs(h)}: x becomes ${n(x)} ${pm2(h)} = ${n(x+h)}.`,`It moves ${k>0?'up':'down'} ${Math.abs(k)}: y becomes ${x*x} ${pm2(k)} = ${n(x*x+k)}.`,`New point ${pt(x+h,x*x+k)}.`]}}}];
H['compare-functions']=[
 {f:'Table, graph and story',gen(R){const m1=R.int(2,9),b1=R.int(0,20),m2=R.int(2,9),x0=R.int(1,4),ys=[0,1,2,3].map(i=>m2*(x0+i*2)+b1+5);if(m1===m2)return null;const g=m1>m2?'A':'B';
   return{q:`Plan A charges $${m1} per ride plus $${b1}. Plan B is shown in a table: rides ${[0,1,2,3].map(i=>x0+i*2).join(', ')} cost $${ys.join(', $')}. Which plan costs more for each extra ride, A or B?`,a:N('choice',g,{opts:['A','B']}),src:`choice:${m1}>(${ys[1]}-${ys[0]})/2?'A':'B'`,steps:[`A's rate: $${m1} per ride.`,`B's table goes up 2 rides at a time: $${ys[1]} − $${ys[0]} = $${ys[1]-ys[0]} for 2 rides, so $${m2} per ride.`,`${Math.max(m1,m2)} > ${Math.min(m1,m2)}, so ${g} costs more for each ride.`]}}}];
H['domain-range']=[
 {f:'Square root with a number in front',gen(R){const a=R.pick([2,3,4,5]),b=R.nz(-12,12);if(b%a===0)return null;
   return{q:`f(x) = √(${a}x ${b<0?'− '+(-b):'+ '+b}). Write the domain as an inequality.`,a:N('ineq',{lo:-b/a,loInc:true,hi:Infinity,hiInc:false}),src:`ineq:${a}*x+(${b})≥0`,steps:['The number under the square root cannot be negative.',`${a}x ${b<0?'− '+(-b):'+ '+b} ≥ 0.`,`${a}x ≥ ${n(-b)}, so x ≥ ${fs(-b,a)}.`]}}},
 {f:'Range of a parabola',gen(R){const a=R.pick([1,2,-1,-2,3]),h=R.int(-5,5),k=R.int(-9,9),as=a===1?'':a===-1?'−':n(a);
   return{q:`What is the range of f(x) = ${as}(x ${h<0?'+ '+(-h):'− '+h})² ${k<0?'− '+(-k):'+ '+k}? Write it as an inequality in y.`.replace('(x − 0)','x').replace(' + 0?','?'),a:N('ineq',a>0?{lo:k,loInc:true,hi:Infinity,hiInc:false}:{lo:-Infinity,loInc:false,hi:k,hiInc:true}),src:'',steps:[`The vertex is ${pt(h,k)}.`,`a = ${n(a)} is ${a>0?'positive, so the vertex is the lowest point':'negative, so the vertex is the highest point'}.`,`Range: y ${a>0?'≥':'≤'} ${n(k)}.`]}}}];
H['rate-of-change']=[
 {f:'Cubic or bigger interval',gen(R){const a=R.int(-4,1),b=a+R.int(2,5),c=R.int(-5,5),f=x=>x**3+c;
   return{q:`f(x) = x³${c<0?' − '+(-c):c?' + '+c:''}. Find the average rate of change from x = ${n(a)} to x = ${n(b)}.`,a:N('num',(f(b)-f(a))/(b-a),{tol:1e-9}),src:`((${b})**3+(${c})-((${a})**3+(${c})))/(${b}-(${a}))`,steps:[`f(${n(b)}) = ${paren(b)}³${c?pm(c):''} = ${n(f(b))}.`,`f(${n(a)}) = ${paren(a)}³${c?pm(c):''} = ${n(f(a))}.`,`(${n(f(b))} − ${paren(f(a))}) ÷ (${n(b)} − ${paren(a)}) = ${n(f(b)-f(a))} ÷ ${b-a} = ${num((f(b)-f(a))/(b-a))}.`]}}},
 {f:'Story with a table',gen(R){const t=[0,2,5,9],h=t.map(x=>R.int(0,4)+x*R.int(3,6)),i=R.int(0,2),j=i+1;
   return{q:`A plant's height (cm) by week: week ${t.join(', ')} → ${h.join(', ')}. What was the average growth per week from week ${t[i]} to week ${t[j]}? Give a fraction or decimal if needed.`,a:N('num',(h[j]-h[i])/(t[j]-t[i]),{tol:0.006}),src:`(${h[j]}-${h[i]})/(${t[j]}-${t[i]})`,steps:[`Change in height: ${h[j]} − ${h[i]} = ${h[j]-h[i]} cm.`,`Change in time: ${t[j]} − ${t[i]} = ${t[j]-t[i]} weeks.`,`${h[j]-h[i]} ÷ ${t[j]-t[i]} = ${num(r2((h[j]-h[i])/(t[j]-t[i])))} cm per week.`]}}}];
H['poly-zeros']=[
 {f:'Factor out x first',gen(R){const p=R.nz(-6,6),q=R.nz(-6,6);if(p===q)return null;const S=[1,-(p+q),p*q,0];
   return{q:`Find all the zeros of f(x) = ${poly(S).replace(/ \+ 0$/,'')}.`,a:N('set',[0,p,q]),src:`set:x**3+(${-(p+q)})*x**2+(${p*q})*x=0`,steps:[`Every term has x: f(x) = x(${poly([1,-(p+q),p*q])}).`,`Factor the inside: x${px(p)}${px(q)}.`,`Zeros: 0, ${n(p)}, ${n(q)}.`]}}},
 {f:'Leading number',gen(R){const a=R.pick([2,3]),p=R.nz(-7,7),q=R.nz(-5,5);if(gcd(a,Math.abs(p))>1||p/a===q)return null;
   return{q:`Find all the zeros of f(x) = (${a}x${pm(-p)})${px(q)}.`,a:N('set',[p/a,q]),src:`set:(${a}*x-(${p}))*(x-(${q}))=0`,steps:[`Set each factor to 0.`,`${a}x${pm(-p)} = 0 → x = ${fs(p,a)}.`,`${px(q).replace(/[()]/g,'')} = 0 → x = ${n(q)}.`]}}}];
H['logarithms']=[
 {f:'Log rules',gen(R){const b=R.pick([2,3,5]),e1=R.int(1,4),e2=R.int(1,4),t=R()<.5,x=b**e1,y=b**e2,ans=t?e1+e2:e1-e2,sub=`log${String(b).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d])}`;
   return{q:t?`Evaluate ${sub} ${x} + ${sub} ${y}.`:`Evaluate ${sub} ${x} − ${sub} ${y}.`,a:N('num',ans),src:t?`Math.log(${x*y})/Math.log(${b})`:`Math.log(${x}/${y})/Math.log(${b})`,steps:[`${sub} ${x} = ${e1}, because ${b}${sup(e1)} = ${x}.`,`${sub} ${y} = ${e2}, because ${b}${sup(e2)} = ${y}.`,`${e1} ${t?'+':'−'} ${e2} = ${n(ans)}.`]}}},
 {f:'Solve a log equation',gen(R){const b=R.pick([2,3,5,10]),e=R.int(1,3),k=R.int(1,9),m=R.pick([1,2,3]);const x=(b**e-k)/m;if(!Number.isInteger(x)||x===0)return null;const sub=b===10?'log':`log${String(b).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d])}`;
   return{q:`Solve ${sub}(${m===1?'':m}x + ${k}) = ${e}.`,a:N('num',x),src:`eq:Math.log(${m}*x+${k})/Math.log(${b})=${e}`,steps:[`Rewrite without the log: ${m===1?'':m}x + ${k} = ${b}${sup(e)} = ${b**e}.`,`${m===1?'':m}x = ${b**e-k}.`,`x = ${n(x)}`]}}}];
H['inverse-functions']=[
 {f:'Fraction function',gen(R){const m=R.nz(-6,6),b=R.nz(-9,9),d=R.pick([2,3,4]);
   return{q:`Find the inverse of f(x) = (${lin(m,b)})/${d}. Write f⁻¹(x) as an expression in x.`,a:N('expr',`(${d}*x-(${b}))/(${m})`),src:`expr:(${d}*x-(${b}))/(${m})`,steps:[`y = (${lin(m,b)})/${d}. Swap x and y: x = (${lin(m,b,'y')})/${d}.`,`Multiply by ${d}: ${d}x = ${lin(m,b,'y')}.`,`${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${d}x ${pm2(-b)} = ${co(m,'y')}.`,`f⁻¹(x) = (${d}x ${pm2(-b)})/${paren(m)}`]}}},
 {f:'Use the inverse',gen(R){const m=R.pick([2,3,4,5,-2,-3]),b=R.nz(-9,9),y=R.int(-5,6),v=m*y+b;
   return{q:`f(x) = ${lin(m,b)}. Find f⁻¹(${n(v)}).`,a:N('num',y),src:`eq:${m}*x+(${b})=${v}`,steps:[`f⁻¹(${n(v)}) is the x that makes f(x) = ${n(v)}.`,`${lin(m,b)} = ${n(v)}, so ${co(m)} = ${n(v-b)}.`,`x = ${n(y)}, so f⁻¹(${n(v)}) = ${n(y)}.`]}}}];
H['function-composition']=[
 {f:'Write the composition',gen(R){const m=R.nz(-4,4),b=R.int(-6,6),c=R.nz(-5,5);
   return{q:`f(x) = ${lin(m,b)} and g(x) = x² ${pm2(c)}. Write f(g(x)) as an expression.`,a:N('expr',`${m}*(x^2+(${c}))+(${b})`),src:`expr:${m}*(x^2+(${c}))+(${b})`,steps:[`Put g(x) in for x in f: f(g(x)) = ${n(m)}(x² ${pm2(c)}) ${pm2(b)}.`,`Expand: ${co(m,'x²')} ${pm2(m*c)} ${pm2(b)}.`,`f(g(x)) = ${co(m,'x²')} ${pm2(m*c+b)}`.replace(/ \+ 0$/,'')]}}},
 {f:'Three functions',gen(R){const a=R.nz(-3,3),b=R.int(-5,5),c=R.int(2,3),x=R.int(-3,3),h=x+c,g=h*h,f=a*g+b;
   return{q:`h(x) = x + ${c}, g(x) = x², f(x) = ${lin(a,b)}. Find f(g(h(${n(x)}))).`,a:N('num',f),src:`${a}*((${x})+${c})**2+(${b})`,steps:[`h(${n(x)}) = ${n(x)} + ${c} = ${n(h)}.`,`g(${n(h)}) = ${paren(h)}² = ${g}.`,`f(${g}) = ${n(a)} × ${g} ${pm2(b)} = ${n(f)}.`]}}}];
H['unit-circle']=[
 {f:'Radians to degrees',gen(R){const [p,q]=R.pick([[5,6],[7,4],[4,3],[11,6],[5,3],[7,6],[3,4],[5,4],[2,3]]);
   return{q:`Convert ${p}π/${q} radians to degrees.`,a:N('num',p*180/q),src:`${p}*180/${q}`,steps:[`Multiply by 180/π: (${p}π/${q}) × (180/π).`,`The π cancels: ${p} × 180 ÷ ${q}.`,`= ${p*180/q}°`]}}},
 {f:'Angle past 360°',gen(R){const [ang,f,v]=R.pick([[30,'sin',.5],[60,'cos',.5],[150,'sin',.5],[120,'cos',-.5],[210,'sin',-.5],[240,'cos',-.5],[330,'sin',-.5],[300,'cos',.5]]),k=R.int(1,2),A=ang+360*k;
   return{q:`Find ${f} ${A}° exactly or as a decimal.`,a:N('num',v,{tol:.006}),src:`Math.${f}(${A}*Math.PI/180)`,steps:[`${A}° is ${k} full turn${k>1?'s':''} (${360*k}°) plus ${ang}°.`,`A full turn ends where it started, so ${f} ${A}° = ${f} ${ang}°.`,`${f} ${ang}° = ${n(v)}`]}}}];
H['point-on-graph']=[
 {f:'Quadratic',gen(R){const a=R.nz(-3,3),b=R.int(-5,5),c=R.int(-6,6),x=R.int(-4,4),on=R()<.5,y=a*x*x+b*x+c+(on?0:R.nz(-3,3)),val=a*x*x+b*x+c,ans=y===val?'yes':'no';
   return{q:`Is ${pt(x,y)} on the graph of y = ${poly([a,b,c])}?`,a:N('choice',ans,{opts:['yes','no']}),src:`choice:${y}===${a}*(${x})**2+(${b})*(${x})+(${c})?'yes':'no'`,steps:[`Put x = ${n(x)} in: ${n(a)}(${n(x)})² ${pm2(b)}(${n(x)}) ${pm2(c)}.`,`= ${n(a*x*x)} ${pm2(b*x)} ${pm2(c)} = ${n(val)}.`,`The point's y is ${n(y)}. ${ans==='yes'?'They match, so yes.':'They do not match, so no.'}`]}}},
 {f:'Find the missing value',gen(R){const a=R.nz(-5,5),b=R.nz(-5,5),c=R.int(-9,9),x=R.int(-5,5),y=R.int(-5,5),k=a*x+b*y;if(!c&&!k)return null;
   return{q:`The point (${n(x)}, k) is on ${co(a)}${pmx(b,'y')} = ${n(k)}. What is k?`,a:N('num',y),src:`eq:${a}*(${x})+(${b})*x=${k}`,steps:[`Put x = ${n(x)} in: ${n(a*x)}${pmx(b,'k')} = ${n(k)}.`,`${co(b,'k')} = ${n(k-a*x)}.`,`k = ${n(y)}`]}}}];
H['piecewise-abs']=[
 {f:'Three pieces',gen(R){const c1=R.int(-4,-1),c2=R.int(1,4),x=R.int(-6,6),m=R.nz(-3,3),b=R.int(-5,5),v=x<c1?m*x+b:x<=c2?x*x:2*x+1;
   return{q:`f(x) = ${lin(m,b)} if x < ${n(c1)}; x² if ${n(c1)} ≤ x ≤ ${c2}; 2x + 1 if x > ${c2}. Find f(${n(x)}).`,a:N('num',v),src:`(${x})<(${c1})?${m}*(${x})+(${b}):((${x})<=${c2}?(${x})**2:2*(${x})+1)`,steps:[`Which piece? ${n(x)} is ${x<c1?'less than '+n(c1):x<=c2?'between '+n(c1)+' and '+c2:'more than '+c2}.`,`Use ${x<c1?lin(m,b):x<=c2?'x²':'2x + 1'}.`,`f(${n(x)}) = ${n(v)}`]}}},
 {f:'Solve with absolute value',gen(R){const h=R.nz(-5,5),k=R.int(-6,3),d=R.int(1,6),t=k+d;
   return{q:`For f(x) = |x${pm(-h)}|${k?pm(k):''}, find all x with f(x) = ${n(t)}.`,a:N('set',[h+d,h-d]),src:`set:Math.abs(x-(${h}))+(${k})=${t}`,steps:[`|x${pm(-h)}| = ${n(t)} ${pm2(-k)} = ${d}.`,`x${pm(-h)} = ${d} or x${pm(-h)} = −${d}.`,`x = ${n(h+d)} or x = ${n(h-d)}.`]}}}];
H['linear-vs-exponential']=[
 {f:'When does it pass',gen(R){const m=R.pick([10,20,25,50]),a=R.pick([1,2,3]);let x=1;while(a*2**x<=m*x)x++;
   return{q:`For whole numbers x = 1, 2, 3, …, what is the first x where ${a===1?'':a}2ˣ is bigger than ${m}x?`.replace('first x where 2ˣ','first x where 2ˣ'),a:N('num',x),src:`(()=>{let x=1;while(${a}*2**x<=${m}*x)x++;return x})()`,steps:[`Make a table: ${[x-2,x-1,x].filter(v=>v>0).map(v=>`x = ${v}: ${a*2**v} vs ${m*v}`).join('; ')}.`,`At x = ${x-1}, ${a*2**(x-1)} is not bigger than ${m*(x-1)}.`,`At x = ${x}, ${a*2**x} > ${m*x}.`,`So x = ${x}. The exponential always passes the linear one in the end.`]}}},
 {f:'Rate in a story',gen(R){const s=R.pick([100,200,500]),p=R.pick([5,10,20]),k=R.int(3,6),lin=s+s*p/100*k,ex=s*(1+p/100)**k,ans='compound';
   return{q:`$${s} earns ${p}% per year for ${k} years. Plan L adds ${p}% of $${s} each year. Plan C adds ${p}% of the current amount each year. Which is worth more after ${k} years, L or C?`,a:N('choice','C',{opts:['L','C']}),src:`choice:${s}*(1+${p}/100)**${k}>${s}+${s}*${p}/100*${k}?'C':'L'`,steps:[`Plan L is linear: ${s} + ${k} × ${s*p/100} = $${lin}.`,`Plan C is exponential: ${s} × ${1+p/100}${sup(k)} ≈ $${ex.toFixed(2)}.`,`C is worth more.`]}}}];

/* ================= M. Measurement and geometry ================= */
const an=v=>/^(8|11|18)$|^8\d$|^8\d\d$/.test(String(v))?'an':'a';
const tf=m=>{const h=Math.floor(m/60),mm=m%60;return `${(h%12)||12}:${String(mm).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`};
const t1=v=>(Math.round(v*10)/10).toFixed(1),r1=v=>Math.round(v*10)/10;
H['shapes-2d']=[
 {f:'Count sides of several shapes',gen(R){const S=[['triangle',3],['square',4],['pentagon',5],['hexagon',6],['octagon',8]],a=R.pick(S),b=R.pick(S),k=R.int(2,4);
   return{q:`How many straight sides in all: ${k} ${a[0]}s and 1 ${b[0]}?`,a:N('num',k*a[1]+b[1]),src:`${k}*${a[1]}+${b[1]}`,steps:[`A ${a[0]} has ${a[1]} sides, so ${k} of them have ${k} × ${a[1]} = ${k*a[1]}.`,`A ${b[0]} has ${b[1]} sides.`,`${k*a[1]} + ${b[1]} = ${k*a[1]+b[1]} sides.`]}}},
 {f:'Faces of solids',gen(R){const S=[['cube',6],['rectangular prism',6],['triangular prism',5],['square pyramid',5]],a=R.pick(S),k=R.int(2,3);
   return{q:`How many flat faces do ${k} ${a[0]}s have in all?`,a:N('num',k*a[1]),src:`${k}*${a[1]}`,steps:[`One ${a[0]} has ${a[1]} flat faces.`,`${k} of them: ${k} × ${a[1]}.`,`= ${k*a[1]} faces`]}}}];
H['partition-shapes']=[
 {f:'Parts of several shapes',gen(R){const k=R.pick([2,3,4]),nm={2:'halves',3:'thirds',4:'fourths'}[k],s=R.int(2,4),t=R.int(1,k*s-1);
   return{q:`${s} pizzas are each cut into ${nm}. ${t} pieces are eaten. How many pieces are left?`,a:N('num',k*s-t),src:`${k}*${s}-${t}`,steps:[`Each pizza has ${k} pieces (${nm}).`,`${s} pizzas: ${s} × ${k} = ${k*s} pieces.`,`${k*s} − ${t} = ${k*s-t} pieces left.`]}}},
 {f:'Which is bigger',gen(R){const P=[[2,'half'],[3,'third'],[4,'fourth'],[6,'sixth'],[8,'eighth']],a=R.pick(P);let b=R.pick(P);if(a[0]===b[0])return null;const big=a[0]<b[0]?a[1]:b[1];
   return{q:`Two same-size sandwiches. One is cut into ${a[0]} equal parts, the other into ${b[0]}. Which piece is bigger: one ${a[1]} or one ${b[1]}?`,a:N('choice',`one ${big}`,{opts:[`one ${a[1]}`,`one ${b[1]}`]}),src:`choice:${a[0]}<${b[0]}?'one ${a[1]}':'one ${b[1]}'`,steps:[`More pieces means each piece is smaller.`,`${Math.min(a[0],b[0])} pieces is fewer than ${Math.max(a[0],b[0])}.`,`So one ${big} is bigger.`]}}}];
H['measure-length']=[
 {f:'Feet and inches',gen(R){const f=R.int(2,6),i=R.int(1,11),b=R.int(5,30),tot=12*f+i;if(b>=tot)return null;
   return{q:`A board is ${f} ft ${i} in long. You cut off ${b} inches. How many inches are left?`,a:N('num',tot-b),src:`12*${f}+${i}-${b}`,steps:[`Change to inches: ${f} ft = ${f} × 12 = ${12*f} in, plus ${i} = ${tot} in.`,`${tot} − ${b} = ${tot-b} in.`,`${tot-b} inches are left.`]}}},
 {f:'Three lengths',gen(R){const L=[R.int(12,80),R.int(12,80),R.int(12,80)];
   return{q:`Three ribbons are ${L.join(' cm, ')} cm long. How much longer is the longest than the shortest?`,a:N('num',Math.max(...L)-Math.min(...L)),src:`Math.max(${L})-Math.min(${L})`,steps:[`Longest: ${Math.max(...L)} cm. Shortest: ${Math.min(...L)} cm.`,`${Math.max(...L)} − ${Math.min(...L)} = ${Math.max(...L)-Math.min(...L)} cm.`,`Check: the middle one, ${L.slice().sort((x,y)=>x-y)[1]} cm, is between them.`]}}}];
H['tell-time']=[
 {f:'Across the hour',gen(R){const st=R.int(7,10)*60+R.pick([10,20,25,35,40,50]),d=R.int(70,170),e=st+d;
   return{q:`A movie starts at ${tf(st)} and ends at ${tf(e)}. How many minutes long is it?`,a:N('num',d),src:`${e}-${st}`,steps:[`From ${tf(st)} to ${tf(st+60-st%60)} is ${60-st%60} minutes.`,`From ${tf(st+60-st%60)} to ${tf(e-e%60)} is ${(e-e%60)-(st+60-st%60)} minutes.`,`From ${tf(e-e%60)} to ${tf(e)} is ${e%60} minutes.`,`${60-st%60} + ${(e-e%60)-(st+60-st%60)} + ${e%60} = ${d} minutes.`]}}},
 {f:'Hours and minutes',gen(R){const h=R.int(1,3),m=R.int(5,55),st=R.int(8,10)*60+R.pick([0,15,30,45]),e=st+60*h+m;
   return{q:`Practice starts at ${tf(st)} and lasts ${h} hour${h>1?'s':''} ${m} minutes. When does it end? Answer in minutes after midnight is hard, so answer how many minutes after ${tf(st-st%60)} it ends.`.replace(/ Answer in minutes after midnight is hard, so answer/,' Answer:'),a:N('num',e-(st-st%60)),src:`${e}-${st-st%60}`,steps:[`${h} hour${h>1?'s':''} = ${60*h} minutes, plus ${m} = ${60*h+m} minutes.`,`It ends at ${tf(e)}.`,`From ${tf(st-st%60)} that is ${st%60} + ${60*h+m} = ${e-(st-st%60)} minutes.`]}}}];
H['money']=[
 {f:'Several items',gen(R){const p=[R.int(105,899),R.int(105,899),R.int(105,499)].map(x=>x/100),q=R.int(1,3),paid=R.pick([20,50]),tot=r6(p[0]+p[1]+q*p[2]);if(tot>paid)return null;const ch=r6(paid-tot);
   return{q:`You buy a book for ${usd(p[0])}, a game for ${usd(p[1])} and ${q} snack${q>1?'s':''} at ${usd(p[2])} each. You pay with $${paid}. How much change do you get?`,a:N('num',ch,{tol:0.001}),src:`${paid}-(${p[0]}+${p[1]}+${q}*${p[2]})`,steps:[`Snacks: ${q} × ${usd(p[2])} = ${usd(r6(q*p[2]))}.`,`Total: ${usd(p[0])} + ${usd(p[1])} + ${usd(r6(q*p[2]))} = ${usd(tot)}.`,`Change: $${paid} − ${usd(tot)} = ${usd(ch)}.`]}}},
 {f:'Fewest coins',gen(R){const c=R.int(30,99),q=Math.floor(c/25),d=Math.floor(c%25/10),k=Math.floor(c%25%10/5),p=c%5,t=q+d+k+p;
   return{q:`What is the fewest number of coins that make ${c}¢ (quarters, dimes, nickels and pennies)?`,a:N('num',t),src:`(()=>{let c=${c},t=0;for(const v of [25,10,5,1]){t+=Math.floor(c/v);c%=v}return t})()`,steps:[`Use the biggest coins first: ${q} quarter${q===1?'':'s'} = ${25*q}¢, ${c-25*q}¢ left.`,`${d} dime${d===1?'':'s'}, ${k} nickel${k===1?'':'s'}, ${p} penn${p===1?'y':'ies'}.`,`${q} + ${d} + ${k} + ${p} = ${t} coins.`]}}}];
H['mass-volume']=[
 {f:'Mixed units',gen(R){const a=R.int(1,4),b=R.int(1,9)*100,k=R.int(3,6),each=R.int(2,8)*50,tot=1000*a+b;if(k*each>=tot)return null;
   return{q:`A jug has ${a} L ${b} mL of juice. You pour ${k} cups of ${each} mL each. How many mL are left?`,a:N('num',tot-k*each),src:`1000*${a}+${b}-${k}*${each}`,steps:[`Change to mL: ${a} L = ${comma(1000*a)} mL, plus ${b} = ${comma(tot)} mL.`,`Poured: ${k} × ${each} = ${comma(k*each)} mL.`,`${comma(tot)} − ${comma(k*each)} = ${comma(tot-k*each)} mL.`]}}},
 {f:'Share equally',gen(R){const k=R.int(3,8),each=R.int(150,900),kg=k*each;if(kg%1000===0)return null;
   return{q:`${comma(kg)} g of flour is shared equally into ${k} bags. How many grams in each bag?`,a:N('num',each),src:`${kg}/${k}`,steps:[`Divide: ${comma(kg)} ÷ ${k}.`,`= ${each} g.`,`Check: ${k} × ${each} = ${comma(kg)} g.`]}}}];
H['line-plots']=[
 {f:'Longest minus shortest',gen(R){const vals=[1/4,1/2,3/4,1,5/4],cnt=vals.map(()=>R.int(0,3));if(cnt.filter(c=>c).length<2)return null;const have=vals.filter((v,i)=>cnt[i]),d=Math.max(...have)-Math.min(...have),lab=v=>Number.isInteger(v)?String(v):ms(Math.round(v*4),4);
   return{q:`A line plot of bug lengths in inches: ${vals.map((v,i)=>`${lab(v)} in. has ${cnt[i]} X${cnt[i]===1?'':'s'}`).join('; ')}. How much longer is the longest bug than the shortest?`,a:N('num',d,{tol:1e-9}),src:`${Math.max(...have)}-${Math.min(...have)}`,steps:[`Skip lengths with 0 Xs.`,`Longest: ${lab(Math.max(...have))} in. Shortest: ${lab(Math.min(...have))} in.`,`${lab(Math.max(...have))} − ${lab(Math.min(...have))} = ${lab(d)} in.`]}}},
 {f:'Share it all out',gen(R){const vals=[1/2,1,3/2,2],cnt=vals.map(()=>R.int(1,4)),tot=vals.reduce((s,v,i)=>s+v*cnt[i],0),k=sum(cnt),lab=v=>Number.isInteger(v)?String(v):ms(Math.round(v*2),2);
   return{q:`A line plot shows water in beakers (cups): ${vals.map((v,i)=>`${lab(v)} cup has ${cnt[i]} X${cnt[i]===1?'':'s'}`).join('; ')}. If all the water is shared equally among the beakers, how much is in each? Give a fraction or decimal.`,a:N('num',tot/k,{tol:0.006}),src:`(${vals.map((v,i)=>`${v}*${cnt[i]}`).join('+')})/${k}`,steps:[`Total water: ${vals.map((v,i)=>`${lab(v)} × ${cnt[i]}`).join(' + ')} = ${num(tot)} cups.`,`Number of beakers: ${cnt.join(' + ')} = ${k}.`,`${num(tot)} ÷ ${k} = ${fs(tot*2,k*2)} cup each.`]}}}];
H['area-rect']=[
 {f:'Fractions of a unit',gen(R){const l=R.int(2,9),d=R.pick([2,4]),w=R.int(1,3),p=R.int(1,d-1),W=w+p/d,A=l*W;
   return{q:`A garden is ${l} m long and ${mx(w,p,d)} m wide. What is its area? Give a mixed number or decimal.`,a:N('num',A),src:`${l}*(${w}+${p}/${d})`,steps:[`Area = length × width = ${l} × ${mx(w,p,d)}.`,`${l} × ${w} = ${l*w}, and ${l} × ${p}/${d} = ${fs(l*p,d)}.`,`${l*w} + ${fs(l*p,d)} = ${ms(l*(w*d+p),d)} m².`]}}},
 {f:'Cost of carpet',gen(R){const l=R.int(8,20),w=R.int(6,15),c=R.int(3,12);
   return{q:`A room is ${l} ft by ${w} ft. Carpet costs $${c} per square foot. How much does it cost to carpet the room?`,a:N('num',l*w*c),src:`${l}*${w}*${c}`,steps:[`Area: ${l} × ${w} = ${l*w} ft².`,`Cost: ${l*w} × $${c}.`,`= $${comma(l*w*c)}`]}}}];
H['perimeter']=[
 {f:'Missing side of a shape',gen(R){const s=[R.int(3,15),R.int(3,15),R.int(3,15),R.int(3,15)],P=sum(s)+R.int(3,15),last=P-sum(s);
   return{q:`A five-sided shape has a perimeter of ${P} cm. Four sides are ${s.join(', ')} cm. How long is the fifth side?`,a:N('num',last),src:`${P}-(${s.join('+')})`,steps:[`Add the known sides: ${s.join(' + ')} = ${sum(s)} cm.`,`The fifth side is what is left: ${P} − ${sum(s)}.`,`= ${last} cm`]}}},
 {f:'Fence with a gate',gen(R){const l=R.int(10,40),w=R.int(8,30),g=R.int(3,6),c=R.int(4,15);
   return{q:`A rectangular yard is ${l} m by ${w} m. A fence goes all the way around except a ${g} m gate. Fence costs $${c} per meter. What does the fence cost?`,a:N('num',(2*(l+w)-g)*c),src:`(2*(${l}+${w})-${g})*${c}`,steps:[`Perimeter: 2 × (${l} + ${w}) = ${2*(l+w)} m.`,`Take away the gate: ${2*(l+w)} − ${g} = ${2*(l+w)-g} m.`,`Cost: ${2*(l+w)-g} × $${c} = $${comma((2*(l+w)-g)*c)}.`]}}}];
H['area-composite']=[
 {f:'Hole in the middle',gen(R){const W=R.int(10,20),Hh=R.int(8,16),w=R.int(2,W-4),h=R.int(2,Hh-4);
   return{q:`A ${W} m by ${Hh} m lawn has a ${w} m by ${h} m pond in the middle. What area of lawn is grass?`,a:N('num',W*Hh-w*h),src:`${W}*${Hh}-${w}*${h}`,steps:[`Whole lawn: ${W} × ${Hh} = ${W*Hh} m².`,`Pond: ${w} × ${h} = ${w*h} m².`,`Grass: ${W*Hh} − ${w*h} = ${W*Hh-w*h} m².`,`Check: the pond (${w*h} m²) plus the grass (${W*Hh-w*h} m²) make the whole lawn.`]}}},
 {f:'Rectangle plus triangle',gen(R){const w=R.int(4,14),h=R.int(3,10),t=R.int(2,8),A=w*h+w*t/2;
   return{q:`A house shape is a ${w} ft by ${h} ft rectangle with a triangle roof on top. The roof has base ${w} ft and height ${t} ft. What is the total area?`,a:N('num',A),src:`${w}*${h}+${w}*${t}/2`,steps:[`Rectangle: ${w} × ${h} = ${w*h} ft².`,`Triangle: ½ × ${w} × ${t} = ${num(w*t/2)} ft².`,`Total: ${w*h} + ${num(w*t/2)} = ${num(A)} ft².`,`Split a combined shape into pieces you know, then add.`]}}}];
H['angles-measure']=[
 {f:'Three parts',gen(R){const W=R.pick([180,360]),a=R.int(15,W/2-10),b=R.int(15,W-a-20);
   return{q:`Three angles meet at a point${W===180?' on a straight line':''} and together make ${W}°. Two of them are ${a}° and ${b}°. What is the third?`,a:N('num',W-a-b),src:`${W}-${a}-${b}`,steps:[`The three angles add to ${W}°.`,`${a} + ${b} = ${a+b}.`,`${W} − ${a+b} = ${W-a-b}°.`]}}},
 {f:'Clock hands',gen(R){const h=R.int(1,11),ang=Math.min(30*h,360-30*h);
   return{q:`At ${h}:00, what is the smaller angle between the clock's hands?`,a:N('num',ang),src:`Math.min(30*${h},360-30*${h})`,steps:[`The clock is 360° split into 12 hours, so each hour mark is 30°.`,`At ${h}:00 the hands are ${h} hour marks apart: ${h} × 30 = ${30*h}°.`,30*h>180?`That is more than 180°, so the smaller angle is 360 − ${30*h} = ${ang}°.`:`The smaller angle is ${ang}°.`]}}}];
H['classify-shapes']=[
 {f:'Sides and angles given',gen(R){const t=R.int(0,2),A=t===0?[60,60,60]:t===1?(()=>{const a=R.int(20,80);return[a,a,180-2*a]})():(()=>{const a=R.int(20,60),b=R.int(a+5,110);return[a,b,180-a-b]})();if(A.some(x=>x<=0)||(t===2&&new Set(A).size<3)||(t===1&&A[2]===A[0]))return null;const nm=['equilateral','isosceles','scalene'][t];
   return{q:`A triangle has angles ${A.join('°, ')}°. Is it equilateral, isosceles or scalene?`,a:N('choice',nm,{opts:['equilateral','isosceles','scalene']}),src:`choice:${new Set(A).size===1}?'equilateral':(${new Set(A).size===2}?'isosceles':'scalene')`,steps:[`Equal angles sit across from equal sides.`,`${new Set(A).size===1?'All three angles are equal':new Set(A).size===2?'Two angles are equal':'No angles are equal'}.`,`So it is ${nm}.`]}}},
 {f:'Right, acute or obtuse',gen(R){const a=R.int(20,80),b=R.int(20,150-a),c=180-a-b,mx2=Math.max(a,b,c),nm=mx2===90?'right':mx2>90?'obtuse':'acute';
   return{q:`A triangle has angles ${a}° and ${b}°. Is it acute, right or obtuse?`,a:N('choice',nm,{opts:['acute','right','obtuse']}),src:`choice:(180-${a}-${b})===90||${a}===90||${b}===90?'right':Math.max(${a},${b},180-${a}-${b})>90?'obtuse':'acute'`,steps:[`The third angle: 180 − ${a} − ${b} = ${c}°.`,`The biggest angle is ${mx2}°.`,`${mx2===90?'One angle is 90°: right.':mx2>90?'One angle is more than 90°: obtuse.':'All angles are less than 90°: acute.'}`]}}}];
H['volume-prism']=[
 {f:'Two boxes',gen(R){const a=[R.int(2,10),R.int(2,8),R.int(2,8)],b=[R.int(2,6),R.int(2,6),R.int(2,6)],V=a[0]*a[1]*a[2]+b[0]*b[1]*b[2];
   return{q:`A shape is made of two boxes: ${a.join(' cm by ')} cm and ${b.join(' cm by ')} cm. What is the total volume?`,a:N('num',V),src:`${a.join('*')}+${b.join('*')}`,steps:[`First box: ${a.join(' × ')} = ${a[0]*a[1]*a[2]} cm³.`,`Second box: ${b.join(' × ')} = ${b[0]*b[1]*b[2]} cm³.`,`Total: ${V} cm³.`]}}},
 {f:'How many cubes fit',gen(R){const s=R.pick([2,3]),a=[s*R.int(2,5),s*R.int(2,4),s*R.int(1,3)];
   return{q:`How many ${s} cm cubes fit exactly in a box ${a.join(' cm by ')} cm?`,a:N('num',a.map(x=>x/s).reduce((x,y)=>x*y)),src:`(${a[0]}/${s})*(${a[1]}/${s})*(${a[2]}/${s})`,steps:[`Along each edge: ${a.map(x=>`${x} ÷ ${s} = ${x/s}`).join(', ')}.`,`Multiply: ${a.map(x=>x/s).join(' × ')} = ${a.map(x=>x/s).reduce((x,y)=>x*y)} cubes.`,`Check: volumes ${a.reduce((x,y)=>x*y)} ÷ ${s**3} give the same.`]}}}];
H['area-triangle']=[
 {f:'Find the height',gen(R){const b=R.int(4,20),h=R.int(2,15);
   return{q:`A triangle has an area of ${num(b*h/2)} cm² and a base of ${b} cm. What is its height?`,a:N('num',h),src:`2*${b*h/2}/${b}`,steps:[`Area = ½ × base × height.`,`${num(b*h/2)} = ½ × ${b} × h, so ${b*h} = ${b} × h.`,`h = ${b*h} ÷ ${b} = ${h} cm.`]}}},
 {f:'Decimals',gen(R){const b=R.int(30,150)/10,h=R.int(20,120)/10;
   return{q:`A triangle has base ${n(b)} m and height ${n(h)} m. What is its area?`,a:N('num',r6(b*h/2),{tol:1e-6}),src:`${b}*${h}/2`,steps:[`Area = ½ × base × height.`,`${n(b)} × ${n(h)} = ${n(r6(b*h))}.`,`½ of that is ${n(r6(b*h/2))} m².`]}}}];
H['surface-area']=[
 {f:'Open box',gen(R){const l=R.int(3,12),w=R.int(2,10),h=R.int(2,10),sa=l*w+2*l*h+2*w*h;
   return{q:`A box with no lid is ${l} cm long, ${w} cm wide and ${h} cm tall. How much cardboard covers its outside?`,a:N('num',sa),src:`${l}*${w}+2*${l}*${h}+2*${w}*${h}`,steps:[`No lid: only one ${l} × ${w} face = ${l*w}.`,`Front and back: 2 × ${l} × ${h} = ${2*l*h}.`,`Sides: 2 × ${w} × ${h} = ${2*w*h}.`,`Total: ${sa} cm².`]}}},
 {f:'Triangular prism',gen(R){const [a,b,c]=R.pick([[3,4,5],[6,8,10],[5,12,13]]),L=R.int(4,15),sa=a*b+(a+b+c)*L;
   return{q:`A triangular prism has a right-triangle end with sides ${a}, ${b} and ${c} cm, and is ${L} cm long. What is its surface area?`,a:N('num',sa),src:`2*(${a}*${b}/2)+(${a}+${b}+${c})*${L}`,steps:[`Two triangle ends: 2 × ½ × ${a} × ${b} = ${a*b}.`,`Three rectangles: (${a} + ${b} + ${c}) × ${L} = ${(a+b+c)*L}.`,`Total: ${a*b} + ${(a+b+c)*L} = ${sa} cm².`]}}}];
H['polygons-coordinates']=[
 {f:'Triangle area from points',gen(R){const x1=R.int(-6,2),y1=R.int(-6,2),b=R.int(2,9),h=R.int(2,9),x3=x1+R.int(0,b);
   return{q:`A triangle has corners ${pt(x1,y1)}, ${pt(x1+b,y1)} and ${pt(x3,y1+h)}. What is its area?`,a:N('num',b*h/2),src:`Math.abs((${x1+b}-(${x1}))*(${y1+h}-(${y1})))/2`,steps:[`The base is flat: from x = ${n(x1)} to x = ${n(x1+b)}, length ${b}.`,`The height is the y distance to the top corner: ${n(y1+h)} − ${paren(y1)} = ${h}.`,`Area = ½ × ${b} × ${h} = ${num(b*h/2)}.`]}}},
 {f:'Perimeter from points',gen(R){const x1=R.int(-6,2),w=R.int(2,8),y=R.int(-5,2),h=R.int(2,7);
   return{q:`A rectangle has corners ${pt(x1,y)}, ${pt(x1+w,y)}, ${pt(x1+w,y+h)} and ${pt(x1,y+h)}. What is its perimeter?`,a:N('num',2*(w+h)),src:`2*(${x1+w}-(${x1})+${y+h}-(${y}))`,steps:[`Width: ${n(x1+w)} − ${paren(x1)} = ${w}.`,`Height: ${n(y+h)} − ${paren(y)} = ${h}.`,`Perimeter = 2 × (${w} + ${h}) = ${2*(w+h)}.`]}}}];
H['circles']=[
 {f:'Half and quarter circles',gen(R){const r=R.int(2,12),k=R.pick([2,4]),A=Math.PI*r*r/k;
   return{q:`What is the area of a ${k===2?'half':'quarter'} circle with radius ${r} cm? Round to the nearest tenth.`,a:N('num',r1(A),{tol:.21}),src:`Math.PI*${r}**2/${k}`,steps:[`Full circle: π × ${r}² = π × ${r*r}.`,`${k===2?'Half':'A quarter'} of it: π × ${r*r} ÷ ${k}.`,`Use π ≈ 3.14159: ${(Math.PI*r*r).toFixed(2)} ÷ ${k} ≈ ${t1(A)}.`,`≈ ${t1(A)} cm²`]}}},
 {f:'Work backwards',gen(R){const r=R.int(2,15),C=2*Math.PI*r;
   return{q:`A circle's circumference is ${t1(C)} cm. What is its radius, to the nearest whole number?`,a:N('num',r,{tol:.51}),src:`${t1(C)}/(2*Math.PI)`,steps:[`C = 2πr, so r = C ÷ (2π).`,`${t1(C)} ÷ ${(2*Math.PI).toFixed(4)}.`,`≈ ${r} cm`,`Check: 2 × π × ${r} ≈ ${t1(C)}.`]}}}];
H['angle-relationships']=[
 {f:'Solve for x',gen(R){const t=R.pick([90,180]),x=R.int(5,20),a=R.int(2,4),b=R.int(1,3),c=t-(a+b)*x;if(c<=0)return null;
   return{q:`Two angles are ${t===90?'complementary':'supplementary'}: (${a}x)° and (${b}x + ${c})°. Find x.`,a:N('num',x),src:`eq:${a}*x+${b}*x+${c}=${t}`,steps:[`${t===90?'Complementary':'Supplementary'} angles add to ${t}°.`,`${a}x + ${b}x + ${c} = ${t}, so ${a+b}x = ${t-c}.`,`x = ${x}.`,`Check: ${a*x}° + ${b*x+c}° = ${t}°.`]}}},
 {f:'Vertical angles equation',gen(R){const x=R.int(5,25),a=R.int(3,6),b=R.int(1,a-1),c=(a-b)*x;
   return{q:`Two vertical angles are (${a}x)° and (${b}x + ${c})°. Find the size of each angle.`,a:N('num',a*x),src:`${a}*${x}`,steps:[`Vertical angles are equal: ${a}x = ${b}x + ${c}.`,`${a-b}x = ${c}, so x = ${x}.`,`Each angle is ${a} × ${x} = ${a*x}°.`]}}}];
H['triangle-angles']=[
 {f:'Algebra in the angles',gen(R){const x=R.int(8,30),a=R.int(1,3),b=R.int(1,3),c=180-(a+b)*x;if(c<20||c>140)return null;
   return{q:`A triangle has angles (${a===1?'':a}x)°, (${b===1?'':b}x)° and ${c}°. Find x.`,a:N('num',x),src:`eq:${a}*x+${b}*x+${c}=180`,steps:[`Angles in a triangle add to 180°.`,`${a+b}x + ${c} = 180, so ${a+b}x = ${180-c}.`,`x = ${x}.`,`Check: ${a*x} + ${b*x} + ${c} = 180.`]}}},
 {f:'Exterior angle',gen(R){const a=R.int(25,80),b=R.int(25,95);
   return{q:`A triangle has inside angles ${a}° and ${b}°. What is the exterior angle at the third corner?`,a:N('num',a+b),src:`180-(180-${a}-${b})`,steps:[`Third inside angle: 180 − ${a} − ${b} = ${180-a-b}°.`,`An exterior angle and its inside angle make a straight line: 180 − ${180-a-b} = ${a+b}°.`,`Shortcut: it equals the two far inside angles added, ${a} + ${b}.`]}}}];
H['cross-sections']=[
 {f:'Slanted and corner cuts',gen(R){const T=[['a cube','through three corners that share one corner','triangle'],['a cylinder','at a slant through its side, not touching the bases','oval (ellipse)'],['a square pyramid','straight down through its tip and the middle of the base','triangle'],['a rectangular prism','parallel to its base','rectangle'],['a cone','at a slant, not touching the base','oval (ellipse)']],[s,d,a]=R.pick(T);
   return{q:`You slice ${s} ${d}. What shape is the cross section?`,a:N('choice',a,{opts:['triangle','rectangle','circle','oval (ellipse)']}),src:'',steps:[`Picture the cut: ${d}.`,`Trace the edge of the cut face.`,`It is ${/^[aeiou]/.test(a)?'an':'a'} ${a}.`]}}},
 {f:'Size of the slice',gen(R){const r=R.int(2,9),A=Math.PI*r*r;
   return{q:`A cylinder has radius ${r} cm. You slice it parallel to its base. What is the area of the cross section, to the nearest tenth?`,a:N('num',r1(A),{tol:.21}),src:`Math.PI*${r}**2`,steps:[`A slice parallel to the base is a circle the same size as the base.`,`Area = π × ${r}² = π × ${r*r}.`,`≈ ${t1(A)} cm²`]}}}];
H['transform-shapes']=[
 {f:'Two moves in a row',gen(R){const x=R.nz(-7,7),y=R.nz(-7,7),a=R.nz(-5,5),b=R.nz(-5,5),ax=R()<.5,X=x+a,Y=y+b,F=ax?[X,-Y]:[-X,Y];
   return{q:`Translate ${pt(x,y)} ${Math.abs(a)} ${a>0?'right':'left'} and ${Math.abs(b)} ${b>0?'up':'down'}, then reflect it over the ${ax?'x':'y'}-axis. Where does it end?`,a:N('pair',F),src:`pair:[${ax?`${x}+(${a})`:`-(${x}+(${a}))`},${ax?`-(${y}+(${b}))`:`${y}+(${b})`}]`,steps:[`Translate: ${pt(x,y)} → ${pt(X,Y)}.`,`Reflect over the ${ax?'x':'y'}-axis: change the sign of ${ax?'y':'x'}.`,`${pt(X,Y)} → ${pt(...F)}`]}}},
 {f:'Rotate 90°',gen(R){const x=R.nz(-8,8),y=R.nz(-8,8),cw=R()<.5,F=cw?[y,-x]:[-y,x];
   return{q:`Rotate ${pt(x,y)} 90° ${cw?'clockwise':'counterclockwise'} around the origin.`,a:N('pair',F),src:`pair:[${cw?`${y},-(${x})`:`-(${y}),${x}`}]`,steps:[`Rule for 90° ${cw?'clockwise':'counterclockwise'}: (x, y) → ${cw?'(y, −x)':'(−y, x)'}.`,`x = ${n(x)}, y = ${n(y)}.`,`${pt(x,y)} → ${pt(...F)}`]}}}];
H['pythagorean']=[
 {f:'Find a leg, decimals',gen(R){const c=R.int(8,25),a=R.int(2,c-2),b=Math.sqrt(c*c-a*a);if(Number.isInteger(b))return null;
   return{q:`A right triangle has hypotenuse ${c} cm and one leg ${a} cm. How long is the other leg, to the nearest tenth?`,a:N('num',r1(b),{tol:.051}),src:`Math.sqrt(${c}**2-${a}**2)`,steps:[`a² + b² = c², so b² = ${c}² − ${a}² = ${c*c} − ${a*a} = ${c*c-a*a}.`,`b = √${c*c-a*a}.`,`≈ ${t1(b)} cm`]}}},
 {f:'Ladder story',gen(R){const [a,b,c]=R.pick([[6,8,10],[5,12,13],[9,12,15],[8,15,17],[7,24,25]]);
   return{q:`A ${c} ft ladder leans on a wall. Its foot is ${a} ft from the wall. How high up the wall does it reach?`,a:N('num',b),src:`Math.sqrt(${c}**2-${a}**2)`,steps:[`The wall, the ground and the ladder make a right triangle. The ladder is the hypotenuse.`,`h² = ${c}² − ${a}² = ${c*c} − ${a*a} = ${b*b}.`,`h = √${b*b} = ${b} ft.`]}}}];
H['distance-formula']=[
 {f:'Midpoint and distance',gen(R){const [p,q]=R.pick([[6,8],[10,24],[12,16],[16,30]]),x=R.int(-8,4),y=R.int(-8,4),x2=x+p*R.sign(),y2=y+q*R.sign(),d=Math.hypot(p,q);
   return{q:`Find the distance between ${pt(x,y)} and ${pt(x2,y2)}.`,a:N('num',d),src:`Math.sqrt((${x2}-(${x}))**2+(${y2}-(${y}))**2)`,steps:[`Δx = ${n(x2-x)}, Δy = ${n(y2-y)}.`,`d = √(${paren(x2-x)}² + ${paren(y2-y)}²) = √(${p*p} + ${q*q}) = √${p*p+q*q}.`,`d = ${d}`]}}},
 {f:'Decimal answer',gen(R){const x=R.int(-6,6),y=R.int(-6,6),dx=R.nz(-9,9),dy=R.nz(-9,9),d=Math.hypot(dx,dy);if(Number.isInteger(d))return null;
   return{q:`Find the distance between ${pt(x,y)} and ${pt(x+dx,y+dy)}, to the nearest tenth.`,a:N('num',r1(d),{tol:.051}),src:`Math.sqrt((${x+dx}-(${x}))**2+(${y+dy}-(${y}))**2)`,steps:[`Δx = ${n(dx)}, Δy = ${n(dy)}.`,`d = √(${dx*dx} + ${dy*dy}) = √${dx*dx+dy*dy}.`,`≈ ${t1(d)}`]}}}];
H['volume-cylinder']=[
 {f:'Two solids together',gen(R){const r=R.int(2,6),h=R.int(4,12),V=Math.PI*r*r*h+2/3*Math.PI*r**3;
   return{q:`A silo is a cylinder (radius ${r} m, height ${h} m) with a half sphere on top (same radius). What is its volume, to the nearest whole number?`,a:N('num',Math.round(V),{tol:.51}),src:`Math.PI*${r}**2*${h}+(4/3*Math.PI*${r}**3)/2`,steps:[`Cylinder: π × ${r}² × ${h} = ${r*r*h}π.`,`Half sphere: ½ × (4/3)π × ${r}³ = ${num(2*r**3/3)}π.`,`Total ≈ ${Math.round(V)} m³.`]}}},
 {f:'Find the height',gen(R){const r=R.int(2,8),h=R.int(3,15),V=Math.PI*r*r*h;
   return{q:`A cylinder has volume ${t1(V)} cm³ and radius ${r} cm. What is its height, to the nearest whole number?`,a:N('num',h,{tol:.51}),src:`${t1(V)}/(Math.PI*${r}**2)`,steps:[`V = πr²h, so h = V ÷ (πr²).`,`πr² = π × ${r*r} ≈ ${(Math.PI*r*r).toFixed(2)}.`,`h ≈ ${t1(V)} ÷ ${(Math.PI*r*r).toFixed(2)} ≈ ${h} cm.`]}}}];
H['right-triangle-trig']=[
 {f:'Find an angle',gen(R){const o=R.int(3,20),a=R.int(3,20),A=Math.atan(o/a)*180/Math.PI;
   return{q:`A right triangle has the side opposite angle A = ${o} and the side next to it (adjacent) = ${a}. Find angle A to the nearest tenth of a degree.`,a:N('num',r1(A),{tol:.051}),src:`Math.atan(${o}/${a})*180/Math.PI`,steps:[`Opposite and adjacent: use tangent.`,`tan A = ${o}/${a} ≈ ${(o/a).toFixed(4)}.`,`A = tan⁻¹(${(o/a).toFixed(4)}) ≈ ${t1(A)}°`]}}},
 {f:'Angle of elevation story',gen(R){const A=R.int(20,65),d=R.int(20,120),h=d*Math.tan(A*Math.PI/180);
   return{q:`You stand ${d} m from a tree. The angle up to its top is ${A}°. How tall is the tree, to the nearest tenth of a meter? (Ignore your height.)`,a:N('num',r1(h),{tol:.051}),src:`${d}*Math.tan(${A}*Math.PI/180)`,steps:[`The ground is adjacent to the ${A}° angle; the tree is opposite.`,`tan ${A}° = height ÷ ${d}.`,`height = ${d} × tan ${A}° ≈ ${t1(h)} m.`]}}}];
H['units-quantities']=[
 {f:'Change two units',gen(R){const s=R.pick([30,45,60,75]),ans=s*5280/3600;
   return{q:`A car goes ${s} miles per hour. How many feet per second is that? (1 mile = 5,280 ft.) Round to the nearest tenth.`,a:N('num',r1(ans),{tol:.051}),src:`${s}*5280/3600`,steps:[`Miles to feet: × 5,280. Hours to seconds: ÷ 3,600.`,`${s} × 5,280 = ${comma(s*5280)} ft per hour.`,`÷ 3,600 ≈ ${t1(ans)} ft per second.`]}}},
 {f:'Sensible rounding',gen(R){const p=R.int(23,97),k=R.pick([4,6,8]),b=Math.ceil(p/k);if(p%k===0)return null;
   return{q:`${p} students go on a trip. Each van holds ${k}. How many vans are needed?`,a:N('num',b),src:`Math.ceil(${p}/${k})`,steps:[`${p} ÷ ${k} = ${num(r2(p/k))}.`,`You cannot leave anyone behind, so round up.`,`${b} vans.`]}}}];

/* ================= S. Statistics and probability ================= */
const srt=a=>a.slice().sort((x,y)=>x-y),med=a=>{const s=srt(a),k=s.length;return k%2?s[k>>1]:(s[k/2-1]+s[k/2])/2};
const MED=a=>`((s)=>s.length%2?s[s.length>>1]:(s[s.length/2-1]+s[s.length/2])/2)([${a}].sort((x,y)=>x-y))`;
H['stat-questions']=[
 {f:'Kind of data',gen(R){const S=[['the number of siblings each student has','numerical'],['each student\'s favorite sport','categorical'],['the height of each plant in cm','numerical'],['the color of each car in a parking lot','categorical'],['how many minutes each runner took','numerical'],['the month each student was born','categorical']],[d,a]=R.pick(S);
   return{q:`A class collects ${d}. Is this numerical or categorical data?`,a:N('choice',a,{opts:['numerical','categorical']}),src:'',steps:[`Numerical data are numbers you can measure or count and do math with.`,`Categorical data are names or groups.`,`${cap(d)} ${a==='numerical'?'are numbers':'are groups, not amounts'}: ${a}.`]}}},
 {f:'Make it statistical',gen(R){const S=[['How tall am I?','How tall are the students in my class?'],['How many pets does Maya have?','How many pets do students in my school have?'],['What did I score on the test?','What did students in my grade score on the test?']],[a,b]=R.pick(S),o=R()<.5?[a,b]:[b,a];
   return{q:`Which question is statistical: "${o[0]}" or "${o[1]}"?`,a:N('choice',b,{opts:o}),src:'',steps:[`A statistical question expects answers that vary.`,`"${a}" has one answer.`,`"${b}" has many different answers, so it is statistical.`]}}}];
H['mean-median-mode']=[
 {f:'Missing value for a mean',gen(R){const k=R.int(4,6),a=Array.from({length:k},()=>R.int(60,100)),m=R.int(70,95),x=m*(k+1)-sum(a);if(x<0||x>100)return null;
   return{q:`Scores so far: ${a.join(', ')}. What must the next score be to make the mean of all ${k+1} scores exactly ${m}?`,a:N('num',x),src:`${m}*${k+1}-(${a.join('+')})`,steps:[`A mean of ${m} over ${k+1} scores needs a total of ${m} × ${k+1} = ${m*(k+1)}.`,`The scores so far add to ${sum(a)}.`,`The next score: ${m*(k+1)} − ${sum(a)} = ${x}.`]}}},
 {f:'Median of an even list with decimals',gen(R){const k=R.pick([6,8,10]),a=Array.from({length:k},()=>R.int(10,99)/10);
   return{q:`Find the median of: ${a.map(n).join(', ')}.`,a:N('num',r6(med(a))),src:MED(a),steps:[`Put them in order: ${srt(a).map(n).join(', ')}.`,`There are ${k} numbers, so the median is between the ${k/2}th and ${k/2+1}th.`,`(${n(srt(a)[k/2-1])} + ${n(srt(a)[k/2])}) ÷ 2 = ${n(r6(med(a)))}.`]}}}];
H['spread']=[
 {f:'Mean absolute deviation',gen(R){const m=R.int(7,20),d=[R.int(0,6),R.int(0,6),R.int(0,6)],a=[m-d[0],m+d[0],m-d[1],m+d[1],m-d[2],m+d[2]],mad=sum(d)*2/6;
   return{q:`Find the mean absolute deviation (MAD) of: ${srt(a).join(', ')}. Give a fraction or decimal if needed.`,a:N('num',mad,{tol:0.006}),src:`((a)=>{const m=a.reduce((x,y)=>x+y)/a.length;return a.reduce((s,v)=>s+Math.abs(v-m),0)/a.length})([${a}])`,steps:[`Mean: ${sum(a)} ÷ 6 = ${m}.`,`Distances from ${m}: ${srt(a).map(v=>Math.abs(v-m)).join(', ')}.`,`Their mean: ${sum(d)*2} ÷ 6 = ${num(r2(mad))}.`]}}},
 {f:'How a new value changes the range',gen(R){const a=Array.from({length:6},()=>R.int(10,40)),x=R.int(1,60),r0=Math.max(...a)-Math.min(...a),r1v=Math.max(...a,x)-Math.min(...a,x);
   return{q:`The data ${a.join(', ')} get one more value: ${x}. What is the new range?`,a:N('num',r1v),src:`Math.max(${a},${x})-Math.min(${a},${x})`,steps:[`Old range: ${Math.max(...a)} − ${Math.min(...a)} = ${r0}.`,`With ${x}: greatest ${Math.max(...a,x)}, least ${Math.min(...a,x)}.`,`New range: ${r1v}.`]}}}];
H['data-displays']=[
 {f:'Histogram counts',gen(R){const c=[R.int(1,9),R.int(1,9),R.int(1,9),R.int(1,9)],b=['0–9','10–19','20–29','30–39'],i=R.int(1,3);
   return{q:`A histogram of test times (minutes) has bars: ${b.map((x,z)=>`${x}: ${c[z]}`).join(', ')}. How many students took ${b[i].split('–')[0]} minutes or more?`,a:N('num',sum(c.slice(i))),src:c.slice(i).join('+'),steps:[`The bars from ${b[i]} up count students who took ${b[i].split('–')[0]} minutes or more.`,`Add: ${c.slice(i).join(' + ')}.`,`= ${sum(c.slice(i))} students`]}}},
 {f:'Box plot spread',gen(R){const mn=R.int(5,20),q1=mn+R.int(2,10),md=q1+R.int(1,8),q3=md+R.int(1,8),mx=q3+R.int(2,12),t=R()<.5;
   return{q:`A box plot shows min ${mn}, Q1 ${q1}, median ${md}, Q3 ${q3}, max ${mx}. What is the ${t?'interquartile range':'range'}?`,a:N('num',t?q3-q1:mx-mn),src:t?`${q3}-${q1}`:`${mx}-${mn}`,steps:[t?'IQR is the length of the box: Q3 − Q1.':'Range is the whole width: max − min.',t?`${q3} − ${q1} = ${q3-q1}.`:`${mx} − ${mn} = ${mx-mn}.`,`About half the data are inside the box, from ${q1} to ${q3}.`]}}}];
H['describe-distribution']=[
 {f:'Low outlier',gen(R){const base=Array.from({length:7},()=>R.int(40,60)),out=R()<.5?R.int(2,15):R.int(30,39),a=[...base,out],s=srt(a),k=s.length,lo=s.slice(0,k/2),hi=s.slice(k/2),q1=med(lo),q3=med(hi),iqr=q3-q1,isOut=out<q1-1.5*iqr?'yes':'no';
   return{q:`Use the 1.5 × IQR rule. Is ${out} an outlier in: ${s.join(', ')}?`,a:N('choice',isOut,{opts:['yes','no']}),src:`choice:${out}<${q1}-1.5*(${q3}-${q1})?'yes':'no'`,steps:[`Q1 = ${num(q1)}, Q3 = ${num(q3)}, IQR = ${num(iqr)}.`,`Lower fence: ${num(q1)} − 1.5 × ${num(iqr)} = ${num(q1-1.5*iqr)}.`,`${out} is ${isOut==='yes'?'below':'not below'} ${num(q1-1.5*iqr)}, so ${isOut==='yes'?'it is an outlier':'it is not an outlier'}.`]}}},
 {f:'Mean or median',gen(R){const a=Array.from({length:6},()=>R.int(20,30)),big=R.int(90,150),all=[...a,big],m=sum(all)/7,md=med(all);
   return{q:`Data: ${srt(all).join(', ')}. Which is a better measure of the center: the mean or the median?`,a:N('choice','median',{opts:['mean','median']}),src:'',steps:[`${big} is far from the rest, which makes the data skewed.`,`Mean ≈ ${t1(m)}, but median = ${num(md)}.`,`The mean is pulled toward ${big}, so the median describes the typical value better.`]}}}];
H['sampling']=[
 {f:'Percent in a sample',gen(R){const S=R.pick([40,50,80,120,200]),p=R.int(5,95),k=Math.round(S*p/100),pop=R.pick([1200,2400,3600,5000,8000]),v=k/S*pop;
   return{q:`In a random sample of ${S} voters, ${k} support a new park. About how many of ${comma(pop)} voters support it? Round to the nearest whole number.`,a:N('num',Math.round(v),{tol:.51}),src:`${k}/${S}*${pop}`,steps:[`Sample fraction: ${k}/${S} = ${num(r2(k/S*100))}%.`,`${k}/${S} × ${comma(pop)} = ${num(r2(v))}.`,`About ${comma(Math.round(v))} voters.`]}}},
 {f:'Is the sample fair',gen(R){const S=[['asking only kids at soccer practice how much they like sports','biased'],['picking 50 student ID numbers at random from the whole school','random'],['asking the first 20 people to arrive at school','biased'],['drawing 30 names from a hat holding every student\'s name','random']],[d,a]=R.pick(S);
   return{q:`To learn what students in the whole school think, a club is ${d}. Is the sample random or biased?`,a:N('choice',a,{opts:['random','biased']}),src:'',steps:[`A random sample gives every student the same chance to be picked.`,a==='random'?'Every student has the same chance here.':'Some students are much more likely to be picked here.',`So it is ${a}.`]}}}];
H['compare-populations']=[
 {f:'Different spreads',gen(R){const m1=R.int(40,80),d=R.int(4,20),s1=R.int(2,6),s2=R.int(2,6),M=Math.max(s1,s2),v=d/M;
   return{q:`Group A has mean ${m1} and MAD ${s1}. Group B has mean ${m1+d} and MAD ${s2}. How many of the larger MAD apart are the means? Round to the nearest hundredth.`,a:N('num',r2(v),{tol:.006}),src:`(${m1+d}-${m1})/Math.max(${s1},${s2})`,steps:[`Difference of means: ${d}.`,`The larger MAD is ${M}.`,`${d} ÷ ${M} ≈ ${num(r2(v))}.`,v>=2?'2 or more: the groups are clearly different.':'Under 2: the groups overlap a lot.']}}},
 {f:'Compare medians from data',gen(R){const A=Array.from({length:7},()=>R.int(10,40)),B=Array.from({length:7},()=>R.int(15,45)),mA=med(A),mB=med(B);if(mA===mB)return null;
   return{q:`Group A: ${A.join(', ')}. Group B: ${B.join(', ')}. How much bigger is the larger median than the smaller one?`,a:N('num',Math.abs(mA-mB)),src:`Math.abs(${MED(A)}-${MED(B)})`,steps:[`A in order: ${srt(A).join(', ')}, median ${mA}.`,`B in order: ${srt(B).join(', ')}, median ${mB}.`,`${Math.max(mA,mB)} − ${Math.min(mA,mB)} = ${Math.abs(mA-mB)}.`]}}}];
H['probability']=[
 {f:'Two colors together',gen(R){const c=[R.int(1,9),R.int(1,9),R.int(1,9),R.int(1,9)],nm=['red','blue','green','yellow'],i=R.int(0,3),j=(i+R.int(1,3))%4,T=sum(c),k=c[i]+c[j];
   return{q:`A bag has ${c.map((v,z)=>`${v} ${nm[z]}`).join(', ')} marbles. What is P(${nm[i]} or ${nm[j]})? Give a fraction.`,a:N('num',k/T,{frac:true}),src:`(${c[i]}+${c[j]})/${T}`,steps:[`Total: ${c.join(' + ')} = ${T}.`,`${cap(nm[i])} or ${nm[j]}: ${c[i]} + ${c[j]} = ${k}.`,`P = ${k}/${T}${gcd(k,T)>1?' = '+fs(k,T):''}`]}}},
 {f:'Find how many',gen(R){const T=R.pick([20,24,30,36,40]),p=R.pick([2,3,4,5,6].filter(d=>T%d===0)),q=R.int(1,p-1);if(gcd(q,p)>1)return null;
   return{q:`A jar has ${T} cards. The probability of picking a gold card is ${q}/${p}. How many gold cards are there?`,a:N('num',T*q/p),src:`${T}*${q}/${p}`,steps:[`P = gold ÷ total, so gold = P × total.`,`${q}/${p} × ${T}.`,`= ${T*q/p} gold cards`]}}}];
H['experimental-probability']=[
 {f:'Compare with theory',gen(R){const s=R.pick([4,6,8]),T=s*R.int(10,25),h=R.int(1,T/2),exp=T/s,d=Math.abs(h-exp);
   return{q:`A fair ${s===6?'number cube':s+'-sided die'} was rolled ${T} times and showed 1 a total of ${h} times. How far is that from the number expected?`,a:N('num',d),src:`Math.abs(${h}-${T}/${s})`,steps:[`Expected: 1/${s} × ${T} = ${exp}.`,`Actual: ${h}.`,`Difference: |${h} − ${exp}| = ${d}.`,`More rolls usually bring the results closer to what is expected.`]}}},
 {f:'Predict from results',gen(R){const T=R.pick([20,25,40,50]),h=R.int(2,T-2),N2=R.pick([200,300,500,1000]),v=h/T*N2;
   return{q:`A machine made ${T} parts and ${h} were faulty. At that rate, about how many of the next ${N2} parts will be faulty?`,a:N('num',v,{tol:.5}),src:`${h}/${T}*${N2}`,steps:[`Experimental probability: ${h}/${T}.`,`${h}/${T} × ${N2} = ${num(v)}.`,`About ${num(Math.round(v))} faulty parts.`]}}}];
H['compound-probability']=[
 {f:'Without putting back',gen(R){const r=R.int(2,6),b=R.int(2,6),T=r+b,num0=r*(r-1),den=T*(T-1);
   return{q:`A bag has ${r} red and ${b} blue marbles. You pick two without putting the first back. What is P(both red)? Give a fraction.`,a:N('num',num0/den,{frac:true}),src:`(${r}/${T})*(${r-1}/${T-1})`,steps:[`First red: ${r}/${T}.`,`Then one red is gone: ${r-1} red out of ${T-1}.`,`Multiply: ${r}/${T} × ${r-1}/${T-1} = ${num0}/${den}${gcd(num0,den)>1?' = '+fs(num0,den):''}.`]}}},
 {f:'At least one',gen(R){const k=R.int(2,4),p=1-(1/2)**k;
   return{q:`You flip a coin ${k} times. What is the probability of at least one head? Give a fraction.`,a:N('num',p,{frac:true}),src:`1-(1/2)**${k}`,steps:[`"At least one head" is the opposite of "no heads".`,`P(no heads) = (1/2)${sup(k)} = 1/${2**k}.`,`P(at least one) = 1 − 1/${2**k} = ${2**k-1}/${2**k}.`]}}}];
H['scatter-plots']=[
 {f:'Line of fit from two points',gen(R){const x1=R.int(1,5),x2=x1+R.int(2,6),m=R.pick([2,3,4,5,-2,-3]),b=R.int(20,60),y1=m*x1+b,y2=m*x2+b,x=R.int(6,12);
   return{q:`A line of fit goes through ${pt(x1,y1)} and ${pt(x2,y2)}. Use it to predict y when x = ${x}.`,a:N('num',m*x+b),src:`(${y2}-${y1})/(${x2}-${x1})*(${x}-${x1})+${y1}`,steps:[`Slope: (${n(y2)} − ${n(y1)}) ÷ (${x2} − ${x1}) = ${n(m)}.`,`y-intercept: ${n(y1)} − ${n(m)} × ${x1} = ${n(b)}. Line: y = ${lin(m,b)}.`,`At x = ${x}: ${n(m)} × ${x} + ${b} = ${n(m*x+b)}.`]}}},
 {f:'Decimal slope prediction',gen(R){const m=R.pick([1.5,2.5,3.5,0.8,1.2]),b=R.int(10,40),x=R.int(3,20),v=r6(m*x+b);
   return{q:`The line of fit for hours practiced (x) and points scored (y) is y = ${n(m)}x + ${b}. Predict the points for ${x} hours. What does ${n(m)} mean?`.replace(/ What does .*$/,''),a:N('num',v),src:`${m}*${x}+${b}`,steps:[`Put x = ${x} in: ${n(m)} × ${x} + ${b}.`,`${n(m)} × ${x} = ${n(r6(m*x))}.`,`${n(r6(m*x))} + ${b} = ${n(v)} points.`,`The slope ${n(m)} means about ${n(m)} more points for each extra hour.`]}}}];
H['two-way-tables']=[
 {f:'Row and column totals',gen(R){const a=R.int(5,30),b=R.int(5,30),c=R.int(5,30),d=R.int(5,30),T=a+b+c+d;
   return{q:`A table: Grade 7 — ${a} like cats, ${b} like dogs. Grade 8 — ${c} like cats, ${d} like dogs. What fraction of students who like dogs are in grade 8?`,a:N('num',d/(b+d),{frac:true}),src:`${d}/(${b}+${d})`,steps:[`Students who like dogs: ${b} + ${d} = ${b+d}.`,`Of those, grade 8: ${d}.`,`${d}/${b+d}${gcd(d,b+d)>1?' = '+fs(d,b+d):''}`]}}},
 {f:'Is there an association',gen(R){const a=R.int(10,40),b=R.int(10,40),c=R.int(10,40),d=R.int(10,40),p1=a/(a+b),p2=c/(c+d),ans=Math.abs(p1-p2)>=0.1?'yes':'no';
   return{q:`Boys: ${a} play an instrument, ${b} do not. Girls: ${c} play an instrument, ${d} do not. Using a difference of 10 percentage points or more, is there an association?`,a:N('choice',ans,{opts:['yes','no']}),src:`choice:Math.abs(${a}/${a+b}-${c}/${c+d})>=0.1?'yes':'no'`,steps:[`Boys who play: ${a}/${a+b} ≈ ${Math.round(p1*100)}%.`,`Girls who play: ${c}/${c+d} ≈ ${Math.round(p2*100)}%.`,`The difference is about ${Math.abs(Math.round(p1*100)-Math.round(p2*100))} points, so ${ans==='yes'?'yes, there is':'no, there is not'} an association.`]}}}];
H['correlation']=[
 {f:'Which r is stronger',gen(R){const rs=[-0.92,-0.75,-0.4,0.35,0.6,0.88],a=R.pick(rs);let b=R.pick(rs);if(Math.abs(a)===Math.abs(b))return null;const ans=Math.abs(a)>Math.abs(b)?num(a):num(b);
   return{q:`Which shows a stronger linear relationship: r = ${num(a)} or r = ${num(b)}?`,a:N('choice',ans,{opts:[num(a),num(b)]}),src:`choice:Math.abs(${a})>Math.abs(${b})?'${num(a)}':'${num(b)}'`,steps:[`Strength depends on how close |r| is to 1, not on the sign.`,`|${num(a)}| = ${num(Math.abs(a))}, |${num(b)}| = ${num(Math.abs(b))}.`,`So r = ${ans} is stronger.`]}}},
 {f:'Cause or not',gen(R){const S=[['Ice cream sales and sunburns rise together','no'],['Students who sleep more tend to have higher grades','no'],['Towns with more firefighters have more fires','no']],[d,a]=R.pick(S);
   return{q:`${d}, with r = 0.8. Does this prove one causes the other?`,a:N('choice',a,{opts:['yes','no']}),src:'',steps:[`A strong correlation shows the two move together.`,`Something else may cause both (for example hot weather, or bigger towns).`,`Correlation does not prove causation: no.`]}}}];
H['residuals']=[
 {f:'Several residuals',gen(R){const m=R.nz(-3,5),b=R.int(-5,15),xs=[R.int(1,4),R.int(5,8),R.int(9,12)],e=xs.map(()=>R.nz(-5,5)),ys=xs.map((x,i)=>m*x+b+e[i]);
   return{q:`Line of fit y = ${lin(m,b)}. Points: ${xs.map((x,i)=>pt(x,ys[i])).join(', ')}. What is the sum of the residuals?`,a:N('num',sum(e)),src:xs.map((x,i)=>`(${ys[i]}-(${m}*${x}+(${b})))`).join('+'),steps:[`Predicted values: ${xs.map(x=>n(m*x+b)).join(', ')}.`,`Residuals (actual − predicted): ${e.map(n).join(', ')}.`,`Sum: ${e.map(n).join(' + ')} = ${n(sum(e))}.`]}}},
 {f:'Decimal line',gen(R){const m=R.pick([1.5,2.5,0.5,-1.5]),b=R.int(2,20),x=2*R.int(1,8),e=R.nz(-6,6),y=m*x+b+e;
   return{q:`The line of fit is y = ${n(m)}x + ${b}. At x = ${x}, the actual y is ${n(y)}. What is the residual? Is the point above or below the line? Answer the residual.`,a:N('num',e),src:`${y}-(${m}*${x}+${b})`,steps:[`Predicted: ${n(m)} × ${x} + ${b} = ${n(m*x+b)}.`,`Residual = ${n(y)} − ${n(m*x+b)} = ${n(e)}.`,`${e>0?'Positive: the point is above the line.':'Negative: the point is below the line.'}`]}}}];
H['normal-distribution']=[
 {f:'One tail',gen(R){const m=R.int(50,100),s=R.int(3,12),k=R.pick([1,2]),up=R()<.5,v={1:16,2:2.5}[k];
   return{q:`Scores are normal with mean ${m} and SD ${s}. About what percent score ${up?'above':'below'} ${up?m+k*s:m-k*s}?`,a:N('num',v,{pct:true,tol:.01}),src:String(v),steps:[`${up?m+k*s:m-k*s} is ${k} SD ${up?'above':'below'} the mean.`,`About ${k===1?68:95}% are within ${k} SD, so ${k===1?32:5}% are outside.`,`Half of that is on each side: ${v}%.`]}}},
 {f:'Between two z-scores',gen(R){const m=R.int(50,100),s=R.int(3,12);
   return{q:`Heights are normal with mean ${m} and SD ${s}. About what percent are between ${m-s} and ${m+2*s}?`,a:N('num',81.5,{pct:true,tol:.01}),src:'34+34+13.5',steps:[`${m-s} is 1 SD below; ${m+2*s} is 2 SD above.`,`Mean to 1 SD below: 34%. Mean to 2 SD above: 34% + 13.5% = 47.5%.`,`34 + 47.5 = 81.5%`]}}}];
H['counting-arrangements']=[
 {f:'With a rule',gen(R){const nn=R.int(5,8),P=Array.from({length:nn-1},(_,i)=>nn-1-i).reduce((x,y)=>x*y,1);
   return{q:`${nn} friends stand in a line for a photo. Maya must be first. How many ways can they line up?`,a:N('num',P),src:Array.from({length:nn-1},(_,i)=>nn-1-i).join('*'),steps:[`Maya's spot is fixed, so arrange the other ${nn-1}.`,`${nn-1}! = ${Array.from({length:nn-1},(_,i)=>nn-1-i).join(' × ')}.`,`= ${comma(P)} ways`]}}},
 {f:'Choose from two groups',gen(R){const b=R.int(4,9),g=R.int(4,9),C=x=>x*(x-1)/2,v=C(b)*C(g);
   return{q:`A team needs 2 boys from ${b} and 2 girls from ${g}. How many different teams are possible?`,a:N('num',v),src:`(${b}*${b-1}/2)*(${g}*${g-1}/2)`,steps:[`Choose 2 boys: ${b} × ${b-1} ÷ 2 = ${C(b)}.`,`Choose 2 girls: ${g} × ${g-1} ÷ 2 = ${C(g)}.`,`Multiply: ${C(b)} × ${C(g)} = ${v} teams.`]}}}];

/* ---------- putting it together ---------- */
M.HARD=H;
M.hardForms=card=>H[card.id]||[];
/* one harder problem of form i, rebuilt from its seed; null if that form can't make one from this seed */
M.hardProblem=(card,i,seed)=>{const fm=(H[card.id]||[])[i];if(!fm)return null;const R=M.rng(seed);let p=null;for(let t=0;t<40&&!p;t++)p=fm.gen(R);return p?{...p,f:fm.f}:null};
/* n harder worked examples, taking turns through the forms; k shifts the start for "Show another example" */
M.hardExamples=(card,n,k=0)=>{const fs=H[card.id]||[],out=[],seen=new Set();if(!fs.length)return out;
  for(let t=0;out.length<n+k&&t<400;t++){const p=M.hardProblem(card,t%fs.length,9001+t*104729);if(p&&!seen.has(p.q)){seen.add(p.q);out.push(p)}}
  return out.slice(k,k+n)};

/* ---------- tidy wording for every problem (usual, other forms and harder) ----------
   Fixes small things the generators can print: "1x" for x, "a 8 m" for "an 8 m", a plain hyphen for a minus sign,
   and "− −3" or "+ −3" without brackets. Only the words shown change; answers and their checks do not. */
const tidy=t=>typeof t!=='string'?t:t
  .replace(/(^|[^\d.\/,⁰-⁹])1([a-z])(?![a-z])/g,'$1$2')
  .replace(/(^|[^\w])-(?=\d)/g,'$1−')
  .replace(/([−+]) −(\d[\d.,]*)/g,'$1 (−$2)')
  .replace(/\b([Aa]) (8\d{0,2}|11|18)(?!\d|,\d)/g,(m,a,d)=>`${a}n ${d}`)
  .replace(/\b([Aa]) (?=(?:octagon|angle|acute|obtuse|equilateral|isosceles|even|odd|eighth|eleven|eight|hour|inch|oval|ellipse)\b)/g,'$1n ')
  .replace(/\.\.(?=\s|$)/g,'.');
const tidyP=p=>p&&{...p,q:tidy(p.q),steps:(p.steps||[]).map(tidy)};
M.tidy=tidy;
for(const k of ['problem','formProblem','hardProblem']){const f=M[k];if(typeof f==='function'&&!f.tidied){const g=(...a)=>tidyP(f(...a));g.tidied=true;M[k]=g}}
})(typeof window!=='undefined'?window:globalThis);
