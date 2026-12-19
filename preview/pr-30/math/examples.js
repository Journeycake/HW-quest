/* HW-quest math: more ways a problem can look. Every guide gets at least three problem forms,
   so its worked examples and practice show the skill as it really turns up: as a sum, in words,
   as a story, with the blank somewhere else, as a table, and so on.
   M.forms(card) lists a guide's forms; M.examples(card, n) picks n worked examples that differ in form.
   Each form's generator returns the same shape as a guide's own: {q, a, steps, src}, plus f (the form's name).
   Runs on the device; loaded after the libraries. */
(function(root){
'use strict';
const M=root.HWQMath;if(!M)return;
const {fr,mixed,num,gcd,lcm,factors}=M;
const n=v=>num(v),comma=v=>Number(v).toLocaleString('en-US').replace('-','−');
const N=(k,v,x)=>({k,v,...x});
const NAMES=['Maya','Leo','Ava','Sam','Noah','Zoe','Eli','Mia','Omar','Lily','Kai','Rosa'];
const two=R=>{const a=R.pick(NAMES);let b=R.pick(NAMES);while(b===a)b=R.pick(NAMES);return[a,b]};
const r2=v=>Math.round(v*100)/100;
const usd=v=>'$'+(Number.isInteger(v)?comma(v):Number(v).toFixed(2));   // $7.50, not $7.5
const pl=(k,w)=>`${k} ${k===1?w:w+'s'}`;

/* ---------- hand-written forms for guides whose own problems come in fewer than 3 shapes ---------- */
const A={};
A['skip-count']=[
 {f:'Counting coins',gen(R){const k=R.int(3,9);return{q:`You have ${k} nickels. Each nickel is worth 5 cents. How many cents do you have?`,a:N('num',5*k),src:`${k}*5`,
   steps:['Each nickel is 5 cents, so count by 5s, once for each nickel.',`${Array.from({length:k},(_,i)=>5*(i+1)).join(', ')}.`,`${k} nickels = ${5*k} cents.`]}}},
 {f:'Missing in the middle',gen(R){const s=R.pick([2,5,10,100]),a=s*R.int(1,8);return{q:`${comma(a)}, ?, ${comma(a+2*s)}, ${comma(a+3*s)}`,a:N('num',a+s),src:`${a}+${s}`,
   steps:[`Look at the last two numbers: ${comma(a+2*s)} to ${comma(a+3*s)} goes up by ${s}.`,`So the pattern counts by ${s}s.`,`${comma(a)} + ${s} = ${comma(a+s)}.`]}}}];
A['even-odd']=[
 {f:'Pairs',gen(R){const k=R.int(11,49),nm=R.pick(NAMES),ev=k%2===0;return{q:`${nm} has ${k} socks. Can every sock have a partner, with none left over?`,a:N('choice',ev?'yes':'no',{opts:['yes','no']}),src:`choice:${k}%2===0?'yes':'no'`,
   steps:['Making pairs with none left over is the same as asking: is the number even?',`Look at the last digit of ${k}: it is ${k%10}.`,`${k%10} is ${ev?'even':'odd'}, so ${ev?'yes, every sock has a partner':'no, one sock is left over'}.`]}}},
 {f:'Even or odd sum',gen(R){const a=R.int(3,29),b=R.int(3,29),s=a+b,ev=s%2===0;return{q:`Is ${a} + ${b} even or odd?`,a:N('choice',ev?'even':'odd',{opts:['even','odd']}),src:`choice:(${a}+${b})%2===0?'even':'odd'`,
   steps:[`Add first: ${a} + ${b} = ${s}.`,`The last digit is ${s%10}.`,`${s%10} is ${ev?'even':'odd'}, so the sum is ${ev?'even':'odd'}.`]}}}];
A['place-value']=[
 {f:'Build the number',gen(R){const d=[R.int(1,9),R.int(0,9),R.int(0,9),R.int(0,9)],v=d[0]*1000+d[1]*100+d[2]*10+d[3];return{q:`What number has ${pl(d[0],'thousand')}, ${pl(d[1],'hundred')}, ${pl(d[2],'ten')} and ${pl(d[3],'one')}?`,a:N('num',v),src:`${d[0]}*1000+${d[1]}*100+${d[2]}*10+${d[3]}`,
   steps:['Write each digit in its place, from thousands down to ones.',`${pl(d[0],'thousand')} = ${comma(d[0]*1000)}, ${pl(d[1],'hundred')} = ${d[1]*100}, ${pl(d[2],'ten')} = ${d[2]*10}, ${pl(d[3],'one')} = ${d[3]}.`,`Put them together: ${comma(v)}.`]}}},
 {f:'Which digit',gen(R){const v=R.int(1000,9999),pl=R.pick([['ones',1],['tens',10],['hundreds',100],['thousands',1000]]),dg=Math.floor(v/pl[1])%10;return{q:`In ${comma(v)}, which digit is in the ${pl[0]} place?`,a:N('num',dg),src:`Math.floor(${v}/${pl[1]})%10`,
   steps:['From the right, the places are ones, tens, hundreds, thousands.',`Count to the ${pl[0]} place in ${comma(v)}.`,`The digit there is ${dg}.`]}}}];
A['compare-numbers']=[
 {f:'Word problem',gen(R){const [p,q]=two(R);let a=R.int(1000,9999),b=a+R.sign()*R.int(1,90);if(b===a)b++;return{q:`${p}'s game score is ${comma(a)}. ${q}'s score is ${comma(b)}. Who scored more?`,a:N('choice',a>b?p:q,{opts:[p,q]}),src:`choice:${a}>${b}?'${p}':'${q}'`,
   steps:['Compare the digits from the left.',`Both have ${String(a).length} digits. Find the first place where they differ.`,`${comma(Math.max(a,b))} is bigger, so ${a>b?p:q} scored more.`]}}},
 {f:'Biggest of three',gen(R){const s=new Set();while(s.size<3)s.add(R.int(100,999));const v=[...s],m=Math.max(...v);return{q:`Which is the biggest: ${v.join(', ')}?`,a:N('choice',String(m),{opts:v.map(String)}),src:`choice:String(Math.max(${v.join(',')}))`,
   steps:['All three have 3 digits, so compare the hundreds first.','If the hundreds match, compare the tens, then the ones.',`The biggest is ${m}.`]}}}];
A['factors-multiples']=[
 {f:'Equal rows',gen(R){const k=R.pick([12,16,18,20,24,30,36]),fs=factors(k);return{q:`You have ${k} chairs. How many different ways can you set them out in equal rows? (3 rows of 4 and 4 rows of 3 count as different.)`,a:N('num',fs.length),src:`[...Array(${k})].filter((_,i)=>${k}%(i+1)===0).length`,
   steps:['Each way is a factor pair: rows × chairs in each row.',`Factors of ${k}: ${fs.join(', ')}.`,`Each factor can be the number of rows, so there are ${fs.length} ways.`]}}}];
A['gcf-lcm']=[
 {f:'Word problem',gen(R){const [a,b]=R.pick([[6,8],[8,10],[6,10],[4,6],[10,12],[8,12]]),m=lcm(a,b);return{q:`Hot dogs come in packs of ${a} and buns in packs of ${b}. What is the smallest number of each you can have so they match exactly?`,a:N('num',m),src:`(()=>{let m=${a};while(m%${b})m+=${a};return m})()`,
   steps:['"Smallest number that both packs reach" means the least common multiple.',`Multiples of ${a}: ${Array.from({length:m/a},(_,i)=>a*(i+1)).join(', ')}.`,`${m} is also a multiple of ${b}, so the LCM is ${m}.`]}}}];
A['absolute-value']=[
 {f:'Distance story',gen(R){const d=R.int(2,30),h=R.int(2,30);return{q:`A diver is ${d} m below sea level (−${d} m). A bird is ${h} m above (${h} m). How far apart are they?`,a:N('num',d+h),src:`Math.abs(${h}-(-${d}))`,
   steps:['Distance is the absolute value of the difference.',`|${h} − (−${d})| = |${h} + ${d}| = ${d+h}.`,`They are ${d+h} m apart.`]}}}];
A['exponents']=[
 {f:'Real-life growth',gen(R){const b=R.pick([2,3]),k=R.int(3,6);return{q:`A message is sent to ${b} people. Each of them sends it to ${b} more, and so on. How many people get it in round ${k}?`,a:N('num',b**k),src:`${b}**${k}`,
   steps:[`Each round multiplies by ${b}, so round ${k} is ${b}^${k}.`,`${Array(k).fill(b).join(' × ')} = ${b**k}.`,`${b**k} people get it in round ${k}.`]}}}];
A['square-roots']=[
 {f:'Square garden',gen(R){const s=R.int(3,15);return{q:`A square garden has an area of ${s*s} square meters. How long is each side?`,a:N('num',s),src:`Math.sqrt(${s*s})`,
   steps:['For a square, area = side × side, so the side is the square root of the area.',`√${s*s}: which number times itself is ${s*s}?`,`${s} × ${s} = ${s*s}, so each side is ${s} m.`]}}}];
A['radicals-simplify']=[
 {f:'Side of a square',gen(R){const k=R.int(2,6),r=R.pick([2,3,5,6,7]),v=k*k*r;return{q:`A square has an area of ${v}. Write its side length as a simplified square root.`,a:N('expr',`${k}*sqrt(${r})`,{form:'radical'}),src:`expr:sqrt(${v})`,
   steps:[`The side is √${v}.`,`Find the biggest perfect square factor: ${v} = ${k*k} × ${r}.`,`√${v} = √${k*k} × √${r} = ${k}√${r}.`]}}},
 {f:'Multiply roots',gen(R){const k=R.int(2,5),r=R.pick([2,3,5,6,7]),a=r*k,b=k,v=a*b;return{q:`Simplify: √${a} × √${b}`,a:N('expr',`${k}*sqrt(${r})`,{form:'radical'}),src:`expr:sqrt(${a})*sqrt(${b})`,
   steps:[`Multiply under one root: √${a} × √${b} = √${v}.`,`${v} = ${k*k} × ${r}, and ${k*k} is a perfect square.`,`√${v} = ${k}√${r}.`]}}}];
A['equivalent-fractions']=[
 {f:'Missing bottom',gen(R){const d=R.int(2,9),t=R.int(1,d-1),k=R.int(2,6);return{q:`${t}/${d} = ${t*k}/?`,a:N('num',d*k),src:`${d}*${k}`,
   steps:[`The top went from ${t} to ${t*k}: that is × ${k}.`,'Do the same to the bottom.',`${d} × ${k} = ${d*k}, so ${t}/${d} = ${t*k}/${d*k}.`]}}},
 {f:'Measuring cups',gen(R){const d=R.pick([2,3,4]),t=R.int(1,d-1),k=R.pick([2,3,4]);return{q:`A recipe needs ${t}/${d} cup of milk. You only have a 1/${d*k} cup scoop. How many scoops do you need?`,a:N('num',t*k),src:`${t}*${k}`,
   steps:[`Write ${t}/${d} with a bottom of ${d*k}.`,`${d} × ${k} = ${d*k}, so multiply the top by ${k} too: ${t} × ${k} = ${t*k}.`,`${t}/${d} = ${t*k}/${d*k}, so you need ${t*k} scoops.`]}}}];
A['simplify-fractions']=[
 {f:'Word problem',gen(R){const g=R.int(2,6),t=R.int(1,5),d=R.int(t+1,9);if(gcd(t,d)!==1)return null;const a=t*g,b=d*g;return{q:`${a} of the ${b} students in a class walk to school. What fraction walk, in simplest form?`,a:N('num',a/b,{frac:true,simplest:true}),src:`${a}/${b}`,
   steps:[`The fraction is ${a}/${b}.`,`The greatest common factor of ${a} and ${b} is ${g}.`,`${a} ÷ ${g} = ${t} and ${b} ÷ ${g} = ${d}, so ${fr(a,b)} walk.`]}}},
 {f:'Is it simplest?',gen(R){const a=R.int(2,15),b=R.int(a+1,24),g=gcd(a,b);return{q:`Is ${a}/${b} in simplest form?`,a:N('choice',g===1?'yes':'no',{opts:['yes','no']}),src:`choice:((x,y)=>{while(y)[x,y]=[y,x%y];return x})(${a},${b})===1?'yes':'no'`,
   steps:['A fraction is in simplest form when top and bottom share no factor except 1.',`Factors of ${a}: ${factors(a).join(', ')}. Factors of ${b}: ${factors(b).join(', ')}.`,g===1?'The only common factor is 1, so yes.':`They share ${g}, so no: it simplifies to ${fr(a,b)}.`]}}}];
A['compare-fractions']=[
 {f:'Pizza story',gen(R){const [p,q]=two(R);const b=R.int(3,8),d=R.int(3,8),a=R.int(1,b-1),c=R.int(1,d-1);if(a*d===b*c)return null;return{q:`${p} ate ${a}/${b} of a pizza. ${q} ate ${c}/${d} of a pizza the same size. Who ate more?`,a:N('choice',a/b>c/d?p:q,{opts:[p,q]}),src:`choice:${a}/${b}>${c}/${d}?'${p}':'${q}'`,
   steps:[`Give both a common denominator, ${b*d}.`,`${a}/${b} = ${a*d}/${b*d} and ${c}/${d} = ${c*b}/${b*d}.`,`${Math.max(a*d,c*b)}/${b*d} is bigger, so ${a/b>c/d?p:q} ate more.`]}}},
 {f:'Compare to one half',gen(R){const b=R.int(3,12),a=R.int(1,b-1);if(2*a===b)return null;const more=2*a>b;return{q:`Is ${a}/${b} more or less than 1/2?`,a:N('choice',more?'more':'less',{opts:['more','less']}),src:`choice:${a}/${b}>0.5?'more':'less'`,
   steps:[`Half of ${b} is ${n(b/2)}.`,`Compare the top, ${a}, with ${n(b/2)}.`,`${a} is ${more?'more':'less'} than ${n(b/2)}, so ${a}/${b} is ${more?'more':'less'} than 1/2.`]}}}];
A['mixed-numbers']=[
 {f:'Recipe',gen(R){const d=R.pick([2,3,4]),w=R.int(1,3),t=R.int(1,d-1),top=w*d+t;return{q:`A recipe needs ${top}/${d} cups of flour. Write that as a mixed number.`,a:N('num',top/d,{form:'mixed'}),src:`${top}/${d}`,
   steps:[`How many whole cups? ${top} ÷ ${d} = ${w} R ${t}.`,`${w} whole cups and ${t}/${d} cup left.`,`${top}/${d} = ${w} ${t}/${d} cups.`]}}}];
A['decimals-place']=[
 {f:'Which is bigger',gen(R){const a=R.int(1,9)/10,b=R.int(10,99)/100;if(a===b)return null;const sa=n(a),sb=n(b);return{q:`Which is bigger: ${sa} or ${sb}?`,a:N('choice',a>b?sa:sb,{opts:[sa,sb]}),src:`choice:${a}>${b}?'${sa}':'${sb}'`,
   steps:['Give them the same number of decimal places.',`${sa} = ${a.toFixed(2)} and ${sb} = ${b.toFixed(2)}.`,`Compare hundredths: ${Math.round(a*100)} and ${Math.round(b*100)}. ${a>b?sa:sb} is bigger.`]}}}];
A['percent-of']=[
 {f:'Sale savings',gen(R){const P=R.pick([20,40,60,80,50,30]),p=R.pick([10,20,25,50]),s=P*p/100;return{q:`A $${P} game is ${p}% off. How many dollars do you save?`,a:N('num',s),src:`${p}/100*${P}`,
   steps:[`You save ${p}% of $${P}.`,`${p}% = ${p}/100 = ${n(p/100)}.`,`${n(p/100)} × ${P} = ${n(s)}, so you save ${usd(s)}.`]}}},
 {f:'Test score',gen(R){const T=R.pick([20,25,40,50]),p=R.pick([60,70,80,90]),s=T*p/100;return{q:`A quiz has ${T} questions. You got ${p}% right. How many questions is that?`,a:N('num',s),src:`${p}/100*${T}`,
   steps:[`Find ${p}% of ${T}.`,`${p}% = ${n(p/100)}.`,`${n(p/100)} × ${T} = ${n(s)} questions.`]}}}];
A['find-percent']=[
 {f:'Test score',gen(R){const b=R.pick([20,25,40,50]),a=R.int(Math.ceil(b/2),b),p=a/b*100;return{q:`You got ${a} out of ${b} questions right. What percent is that?`,a:N('num',p,{pct:true}),src:`${a}/${b}*100`,
   steps:[`Write it as a fraction: ${a}/${b}.`,`Divide: ${a} ÷ ${b} = ${n(a/b)}.`,`Multiply by 100: ${n(p)}%.`]}}},
 {f:'Fraction to percent',gen(R){const d=R.pick([2,4,5,10,20,25,50]),t=R.int(1,d-1),p=t/d*100;return{q:`What percent is ${t}/${d}?`,a:N('num',p,{pct:true}),src:`${t}/${d}*100`,
   steps:['Percent means "out of 100".',`${t}/${d} = ${t*100/d}/100 (multiply top and bottom by ${100/d}).`,`So ${t}/${d} = ${n(p)}%.`]}}}];
A['find-whole']=[
 {f:'Saving up',gen(R){const W=R.pick([80,120,150,200,240,300]),p=R.pick([10,20,25,50,75]),part=W*p/100;return{q:`You have saved ${usd(part)}. That is ${p}% of the price of a bike. How much is the bike?`,a:N('num',W),src:`${part}/(${p}/100)`,
   steps:[`${usd(part)} is ${p}% of the price.`,`Divide by ${n(p/100)} to find 100%: ${n(part)} ÷ ${n(p/100)}.`,`= $${W}.`]}}},
 {f:'Battery',gen(R){const W=R.pick([200,300,400,600]),p=R.pick([10,20,25,50]),part=W*p/100;return{q:`Your tablet battery is at ${p}%. That is enough for ${n(part)} minutes of video. How many minutes would a full battery last?`,a:N('num',W),src:`${part}/(${p}/100)`,
   steps:[`${p}% is ${n(part)} minutes.`,`1% is ${n(part)} ÷ ${p} = ${n(part/p)} minutes.`,`100% is ${n(part/p)} × 100 = ${W} minutes.`]}}}];
A['percent-change']=[
 {f:'Your own progress',gen(R){const a=R.pick([10,12,15,20,25]),d=R.pick([10,20]),b=a*(1-d/100);return{q:`Last month you ran a mile in ${a} minutes. Now it takes ${n(b)} minutes. What is the percent decrease in your time?`,a:N('num',d,{pct:true}),src:`(${a}-${b})/${a}*100`,
   steps:[`Change: ${a} − ${n(b)} = ${a-b===1?'1 minute':n(a-b)+' minutes'}.`,`Divide by the original: ${n(a-b)} ÷ ${a} = ${n((a-b)/a)}.`,`× 100 = ${d}% decrease.`]}}}];
A['discount-tax']=[
 {f:'Sales tax',gen(R){const P=R.pick([20,30,40,50,80]),t=R.pick([5,6,8,10]),tot=P*(1+t/100);return{q:`A $${P} pair of shoes has ${t}% sales tax. What is the total?`,a:N('num',r2(tot)),src:`${P}+${P}*${t}/100`,
   steps:[`Tax: ${t}% of $${P} = ${n(t/100)} × ${P} = ${usd(P*t/100)}.`,`Add it to the price: ${P} + ${n(P*t/100)}.`,`Total: ${usd(r2(tot))}.`]}}}];
A['simple-interest']=[
 {f:'Paying back a loan',gen(R){const P=R.pick([500,1000,2000]),r=R.pick([3,4,5,6]),t=R.int(2,4),I=P*r/100*t;return{q:`You borrow $${P} at ${r}% simple interest per year for ${t} years. How much do you pay back in total?`,a:N('num',P+I),src:`${P}+${P}*${r}/100*${t}`,
   steps:[`Interest = P × r × t = ${P} × ${n(r/100)} × ${t} = $${n(I)}.`,'Pay back the amount borrowed plus the interest.',`${P} + ${n(I)} = $${n(P+I)}.`]}}},
 {f:'Find the rate',gen(R){const P=R.pick([400,500,800,1000]),r=R.pick([2,3,4,5]),t=R.int(2,5),I=P*r/100*t;return{q:`$${P} earns $${n(I)} of simple interest in ${t} years. What is the yearly interest rate?`,a:N('num',r,{pct:true}),src:`${I}/(${P}*${t})*100`,
   steps:['I = P × r × t, so r = I ÷ (P × t).',`${n(I)} ÷ (${P} × ${t}) = ${n(I)} ÷ ${P*t} = ${n(r/100)}.`,`As a percent: ${r}%.`]}}}];
A['compare-groups']=[
 {f:'How many fewer',gen(R){const [p,q]=two(R);const a=R.int(8,20),b=R.int(1,a-1);return{q:`${p} has ${a} toy cars. ${q} has ${b}. How many fewer cars does ${q} have?`,a:N('num',a-b),src:`${a}-${b}`,
   steps:['"How many fewer" means find the difference.',`Count up from ${b} to ${a}, or subtract: ${a} − ${b}.`,`${q} has ${a-b} fewer.`]}}},
 {f:'Find the bigger amount',gen(R){const [p,q]=two(R);const b=R.int(2,12),k=R.int(2,8);return{q:`${q} has ${b} stickers. ${p} has ${k} more than ${q}. How many stickers does ${p} have?`,a:N('num',b+k),src:`${b}+${k}`,
   steps:[`${p} has the same as ${q}, plus ${k} more.`,`${b} + ${k}.`,`${p} has ${b+k} stickers.`]}}}];
A['patterns-tables']=[
 {f:'Rule in words',gen(R){const m=R.int(2,6),k=R.int(1,9),x=R.int(3,12);return{q:`The rule is "multiply by ${m}, then add ${k}". What comes out when you put in ${x}?`,a:N('num',m*x+k),src:`${m}*${x}+${k}`,
   steps:[`Multiply first: ${x} × ${m} = ${m*x}.`,`Then add: ${m*x} + ${k}.`,`The output is ${m*x+k}.`]}}},
 {f:'Work backwards',gen(R){const m=R.int(2,6),x=R.int(2,12),y=m*x;return{q:`The rule is "multiply by ${m}". The output is ${y}. What was the input?`,a:N('num',x),src:`${y}/${m}`,
   steps:['Undo the rule: the opposite of multiplying is dividing.',`${y} ÷ ${m}.`,`The input was ${x}.`]}}}];
A['ratio-meaning']=[
 {f:'Recipe',gen(R){const g=R.int(2,4),a=R.int(1,4),b=R.int(1,5);if(gcd(a,b)!==1||a===b)return null;return{q:`A smoothie uses ${a*g} cups of fruit and ${b*g} cups of yogurt. Write fruit to yogurt as a ratio in simplest form.`,a:N('num',a/b,{ratio:true,simplest:true}),src:`${a*g}/${b*g}`,
   steps:[`Fruit to yogurt is ${a*g}:${b*g}.`,`Both numbers divide by ${g}.`,`${a*g}:${b*g} = ${a}:${b}.`]}}}];
A['equivalent-ratios']=[
 {f:'Recipe',gen(R){const a=R.int(1,4),b=R.int(2,6),k=R.int(2,6);return{q:`Lemonade uses ${a} scoop${a>1?'s':''} of mix for every ${b} cups of water. How many scoops for ${b*k} cups of water?`,a:N('num',a*k),src:`${a}*${k}`,
   steps:[`${b*k} cups is ${k} times as much water as ${b} cups.`,`So use ${k} times as much mix: ${a} × ${k}.`,`${a*k} scoops.`]}}},
 {f:'Ratio table',gen(R){const a=R.int(2,5),b=R.int(3,9),k=R.int(3,7);return{q:`Ratio table: ${a} → ${b}, ${2*a} → ${2*b}, ? → ${b*k}`,a:N('num',a*k),src:`${a}*${k}`,
   steps:[`Every row is the first row times a number.`,`${b*k} ÷ ${b} = ${k}, so this row is × ${k}.`,`${a} × ${k} = ${a*k}.`]}}}];
A['unit-rate']=[
 {f:'Best buy',gen(R){const n1=R.pick([4,6,8]),n2=R.pick([10,12,15]),u1=R.pick([1.5,2,2.5]),u2=R.pick([1.25,1.75,2.25]);if(u1===u2)return null;const p1=r2(n1*u1),p2=r2(n2*u2);return{q:`Pack A has ${n1} juice boxes for $${p1.toFixed(2)}. Pack B has ${n2} for $${p2.toFixed(2)}. Which is the better buy?`,a:N('choice',u1<u2?'A':'B',{opts:['A','B']}),src:`choice:${p1}/${n1}<${p2}/${n2}?'A':'B'`,
   steps:['Find the price for 1 box in each pack.',`A: ${p1.toFixed(2)} ÷ ${n1} = $${u1.toFixed(2)}. B: ${p2.toFixed(2)} ÷ ${n2} = $${u2.toFixed(2)}.`,`Pack ${u1<u2?'A':'B'} costs less per box, so it is the better buy.`]}}}];
A['proportion-missing']=[
 {f:'Recipe',gen(R){const a=R.int(2,4),b=a*R.pick([6,8,10,12]),c=a*R.int(2,4);return{q:`${a} cups of flour make ${b} cookies. How many cookies can you make with ${c} cups?`,a:N('num',b/a*c),src:`${b}/${a}*${c}`,
   steps:[`Set up a proportion: ${a}/${b} = ${c}/x.`,`Cross-multiply: ${a}x = ${b} × ${c} = ${b*c}.`,`x = ${b*c} ÷ ${a} = ${b/a*c} cookies.`]}}}];
A['proportional-check']=[
 {f:'Price list',gen(R){const p=R.int(3,9),ok=R()<.5,c3=ok?3*p:3*p-R.int(1,2);return{q:`Movie tickets: 1 for $${p}, 2 for $${2*p}, 3 for $${c3}. Is the price proportional to the number of tickets?`,a:N('choice',ok?'yes':'no',{opts:['yes','no']}),src:`choice:${c3}/3===${p}?'yes':'no'`,
   steps:['Proportional means the price per ticket is always the same.',`${p}/1 = ${p}, ${2*p}/2 = ${p}, ${c3}/3 ${c3%3?'≈ '+n(Math.round(c3/3*100)/100):'= '+n(c3/3)}.`,ok?'All the same, so yes.':'The last one is different, so no.']}}}];
A['scale-drawings']=[
 {f:'Model',gen(R){const s=R.pick([10,20,24,25]),L=R.int(10,20);return{q:`A model car is built at a scale of 1:${s}. The model is ${L} cm long. How long is the real car, in cm?`,a:N('num',L*s),src:`${L}*${s}`,
   steps:[`1:${s} means real = model × ${s}.`,`${L} × ${s}.`,`The real car is ${L*s} cm (${n(L*s/100)} m) long.`]}}},
 {f:'Map, backwards',gen(R){const k=R.pick([5,10,20,25]),m=R.int(2,9);return{q:`On a map, 1 cm stands for ${k} km. Two towns are ${k*m} km apart. How far apart are they on the map, in cm?`,a:N('num',m),src:`${k*m}/${k}`,
   steps:[`Each cm is ${k} km.`,`How many ${k}s are in ${k*m}? ${k*m} ÷ ${k}.`,`${m} cm.`]}}}];
A['ratio-word']=[
 {f:'Sharing money',gen(R){const a=R.int(1,5),b=R.int(1,5),u=R.pick([5,10,20]),T=(a+b)*u;return{q:`Two friends share $${T} in the ratio ${a}:${b}. How much does the first friend get?`,a:N('num',a*u),src:`${T}/(${a}+${b})*${a}`,
   steps:[`There are ${a} + ${b} = ${a+b} parts.`,`One part is ${T} ÷ ${a+b} = $${u}.`,`The first friend gets ${a} parts: ${a} × ${u} = $${a*u}.`]}}},
 {f:'Given the difference',gen(R){const b=R.int(1,4),a=b+R.int(1,3),u=R.int(2,6),d=(a-b)*u;return{q:`The ratio of red to blue marbles is ${a}:${b}. There are ${d} more red than blue. How many blue marbles are there?`,a:N('num',b*u),src:`${d}/(${a}-${b})*${b}`,
   steps:[`Red has ${a} − ${b} = ${a-b} more parts than blue.`,`Those ${a-b} parts are ${d} marbles, so one part is ${d} ÷ ${a-b} = ${u}.`,`Blue is ${b} parts: ${b} × ${u} = ${b*u}.`]}}}];
A['direct-variation']=[
 {f:'Pay story',gen(R){const k=R.pick([8,10,12,15]),h=R.int(2,5),H=R.int(6,12);return{q:`You earn $${k*h} for ${h} hours of work. At that rate, how much do you earn for ${H} hours?`,a:N('num',k*H),src:`${k*h}/${h}*${H}`,
   steps:[`Pay varies directly with hours: pay = k × hours.`,`k = ${k*h} ÷ ${h} = $${k} per hour.`,`${k} × ${H} = $${k*H}.`]}}},
 {f:'Find k',gen(R){const k=R.int(2,9),x=R.int(2,9);return{q:`y varies directly with x. When x = ${x}, y = ${k*x}. What is the constant of variation k?`,a:N('num',k),src:`${k*x}/${x}`,
   steps:['Direct variation: y = kx, so k = y ÷ x.',`k = ${k*x} ÷ ${x}.`,`k = ${k}.`]}}}];
A['evaluate-expressions']=[
 {f:'Formula from life',gen(R){const b=R.int(2,5),r=R.int(2,4),m=R.int(3,12);return{q:`A taxi costs $${b} plus $${r} per mile: cost = ${b} + ${r}m. What does ${m===8||m===11?'an':'a'} ${m}-mile ride cost?`,a:N('num',b+r*m),src:`${b}+${r}*${m}`,
   steps:[`Substitute m = ${m}: ${b} + ${r}(${m}).`,`Multiply first: ${r} × ${m} = ${r*m}.`,`${b} + ${r*m} = $${b+r*m}.`]}}}];
A['distributive']=[
 {f:'Mental math',gen(R){const a=R.int(3,9),t=R.int(1,4)*10,u=R.int(1,9);return{q:`Use the distributive property to work out ${a} × ${t+u} in your head.`,a:N('num',a*(t+u)),src:`${a}*${t+u}`,
   steps:[`Split ${t+u} into ${t} + ${u}.`,`${a} × ${t} = ${a*t} and ${a} × ${u} = ${a*u}.`,`${a*t} + ${a*u} = ${a*(t+u)}.`]}}}];
A['one-step-add']=[
 {f:'Word problem',gen(R){const x=R.int(5,40),a=R.int(5,30);return{q:`After you earn $${a} mowing lawns, you have $${x+a}. How much did you have before?`,a:N('num',x),src:`eq:x+${a}=${x+a}`,
   steps:[`Let x be the money before: x + ${a} = ${x+a}.`,`Subtract ${a} from both sides.`,`x = ${x+a} − ${a} = ${x}. You had $${x}.`]}}}];
A['word-problems-eq']=[
 {f:'Numbers in a row',gen(R){const x=R.int(4,40),S=3*x+3;return{q:`Three whole numbers in a row add up to ${S}. What is the smallest?`,a:N('num',x),src:`eq:x+(x+1)+(x+2)=${S}`,
   steps:['Call the smallest x. The next two are x + 1 and x + 2.',`x + (x + 1) + (x + 2) = ${S}, so 3x + 3 = ${S}.`,`3x = ${S-3}, x = ${x}. The numbers are ${x}, ${x+1}, ${x+2}.`]}}}];
A['factor-diff-squares']=[
 {f:'Mental math',gen(R){const m=R.pick([20,30,40,50]),d=R.int(1,4);return{q:`Use a difference of squares to work out ${m+d} × ${m-d}.`,a:N('num',(m+d)*(m-d)),src:`${m+d}*${m-d}`,
   steps:[`${m+d} × ${m-d} = (${m} + ${d})(${m} − ${d}).`,`That is ${m}² − ${d}² = ${m*m} − ${d*d}.`,`= ${m*m-d*d}.`]}}}];
A['slope-rate']=[
 {f:'Word problem',gen(R){const h0=R.int(2,10),r=R.int(2,5),w=R.int(2,6);return{q:`A plant is ${h0} cm tall at week 0 and ${h0+r*w} cm tall at week ${w}. It grows steadily. How many cm does it grow per week?`,a:N('num',r),src:`(${h0+r*w}-${h0})/${w}`,
   steps:['Rate of change = change in height ÷ change in weeks.',`(${h0+r*w} − ${h0}) ÷ (${w} − 0) = ${r*w} ÷ ${w}.`,`${r} cm per week.`]}}},
 {f:'From an equation',gen(R){const m=R.nz(-6,6),b=R.int(-9,9);return{q:`A line has the equation y = ${m===1?'':m===-1?'−':n(m)}x${b?(b<0?' − ':' + ')+Math.abs(b):''}. What is its rate of change?`,a:N('num',m),src:`${m}`,
   steps:['In y = mx + b, m is the rate of change (the slope).',`Here the number in front of x is ${n(m)}.`,`The rate of change is ${n(m)}.`]}}}];
A['slope-two-points']=[
 {f:'Ramp',gen(R){const r=R.int(1,4),s=R.int(r+2,16);return{q:`A ramp rises ${r===1?'1 foot':r+' feet'} over a horizontal run of ${s} feet. What is its slope?`,a:N('num',r/s),src:`${r}/${s}`,
   steps:['Slope = rise ÷ run.',`${r} ÷ ${s}.`,`The slope is ${fr(r,s)}.`]}}},
 {f:'Through the origin',gen(R){const x=R.int(2,8),y=R.nz(-9,9);return{q:`A line goes through the origin and the point (${x}, ${n(y)}). What is its slope?`,a:N('num',y/x),src:`(${y}-0)/(${x}-0)`,
   steps:['The origin is (0, 0).',`Slope = (${n(y)} − 0) ÷ (${x} − 0) = ${n(y)} ÷ ${x}.`,`The slope is ${fr(y,x).replace('-','−')}.`]}}}];
A['write-line']=[
 {f:'Slope and a point',gen(R){const m=R.nz(-4,4),x1=R.int(1,5),b=R.int(-8,8),y1=m*x1+b;return{q:`Write the equation of the line with slope ${n(m)} through (${x1}, ${n(y1)}), in the form y = mx + b.`,a:N('line',`${m}*x+(${b})`),src:'',
   steps:[`Start with y = ${n(m)}x + b.`,`Put in the point: ${n(y1)} = ${n(m)}(${x1}) + b, so ${n(y1)} = ${n(m*x1)} + b.`,`b = ${n(b)}, so y = ${n(m)}x${b?(b<0?' − ':' + ')+Math.abs(b):''}.`]}}},
 {f:'Word problem',gen(R){const f=R.pick([20,25,40,50]),r=R.pick([10,15,20,30]);return{q:`A gym charges $${f} to join plus $${r} a month. Write the total cost y after x months, in the form y = mx + b.`,a:N('line',`${r}*x+(${f})`),src:'',
   steps:[`The amount added each month is the slope: m = ${r}.`,`The starting fee is the y-intercept: b = ${f}.`,`y = ${r}x + ${f}.`]}}}];
A['exponential']=[
 {f:'Savings',gen(R){const P=R.pick([100,500,1000]),r=R.pick([5,8,10]),t=R.int(2,5),v=Math.round(P*(1+r/100)**t);return{q:`$${P} grows by ${r}% every year. What is it worth after ${t} years? (Round to the nearest dollar.)`,a:N('num',v,{tol:.51}),src:`${P}*(1+${r}/100)^${t}`,
   steps:[`Each year multiplies by 1 + ${n(r/100)} = ${n(1+r/100)}.`,`${P} × ${n(1+r/100)}^${t}.`,`≈ $${v}.`]}}}];
A['teen-numbers']=[
 {f:'Ten and some more',gen(R){const k=R.int(1,9);return{q:`10 + ${k} = ?`,a:N('num',10+k),src:`10+${k}`,
   steps:['A teen number is one ten and some ones.',`1 ten and ${k===1?'1 one':k+' ones'}.`,`10 + ${k} = ${10+k}.`]}}},
 {f:'Bundles and sticks',gen(R){const k=R.int(1,9);return{q:`You have 1 bundle of 10 sticks and ${k} loose sticks. How many sticks is that?`,a:N('num',10+k),src:`10+${k}`,
   steps:['The bundle is 10.',`Count on ${k} more from 10: ${Array.from({length:k},(_,i)=>11+i).join(', ')}.`,`${10+k} sticks.`]}}}];
A['rational-exponents']=[
 {f:'Root sign',gen(R){const [b,k]=R.pick([[2,'√'],[3,'∛']]),base=R.int(2,4),m=R.int(2,3),rad=base**b;return{q:`(${k}${rad})^${m} = ?`,a:N('num',base**m),src:`${rad}**(${m}/${b})`,
   steps:[`${k}${rad} = ${base}, because ${base}${b===2?'²':'³'} = ${rad}.`,`Now raise it to the power ${m}: ${base}^${m}.`,`= ${base**m}.`]}}},
 {f:'Negative exponent',gen(R){const base=R.int(2,9),v=base*base;return{q:`${v}^(−1/2) = ?`,a:N('num',1/base),src:`${v}**(-1/2)`,
   steps:[`A negative exponent means 1 over: ${v}^(−1/2) = 1 / ${v}^(1/2).`,`${v}^(1/2) = √${v} = ${base}.`,`So the answer is 1/${base}.`]}}}];
A['sequences']=[
 {f:'Saving story',gen(R){const a=R.int(2,10),d=R.int(1,5),k=R.int(6,12),t=a+(k-1)*d;return{q:`You save $${a} in week 1, and each week you save $${d} more than the week before. How much do you save in week ${k}?`,a:N('num',t),src:`${a}+(${k}-1)*${d}`,
   steps:[`This is arithmetic: first term ${a}, common difference ${d}.`,`nth term = first + (n − 1) × d = ${a} + ${k-1} × ${d}.`,`= $${t}.`]}}},
 {f:'Find the pattern',gen(R){const a=R.int(1,20),d=R.nz(-6,9);return{q:`What is the common difference of ${[0,1,2,3].map(i=>n(a+i*d)).join(', ')}, …?`,a:N('num',d),src:`(${a+d})-(${a})`,
   steps:['Subtract each term from the next one.',`${n(a+d)} − ${n(a)} = ${n(d)}, and the rest match.`,`The common difference is ${n(d)}.`]}}}];
A['tell-time']=[
 {f:'Hours to minutes',gen(R){const h=R.int(1,3),m=R.pick([10,15,20,30,45]);return{q:`A movie is ${h} hour${h>1?'s':''} and ${m} minutes long. How many minutes is that?`,a:N('num',60*h+m),src:`${h}*60+${m}`,
   steps:['Each hour is 60 minutes.',`${h} × 60 = ${60*h} minutes.`,`${60*h} + ${m} = ${60*h+m} minutes.`]}}}];
A['area-composite']=[
 {f:'Rug in a room',gen(R){const c=R.int(5,9),d=R.int(4,8),a=R.int(2,c-1),b=R.int(2,d-1);return{q:`A ${a} m by ${b} m rug is in ${c===8?'an':'a'} ${c} m by ${d} m room. How much floor is not covered?`,a:N('num',c*d-a*b),src:`${c}*${d}-${a}*${b}`,
   steps:[`Room: ${c} × ${d} = ${c*d} m².`,`Rug: ${a} × ${b} = ${a*b} m².`,`Uncovered: ${c*d} − ${a*b} = ${c*d-a*b} m².`]}}}];
A['angles-measure']=[
 {f:'Straight line',gen(R){const x=R.int(20,160);return{q:`Two angles together make a straight line. One is ${x}°. What is the other?`,a:N('num',180-x),src:`180-${x}`,
   steps:['A straight line is 180°.',`180 − ${x}.`,`The other angle is ${180-x}°.`]}}}];
A['surface-area']=[
 {f:'Open box',gen(R){const a=R.int(2,8),b=R.int(2,8),h=R.int(2,6);return{q:`A box with no lid is ${a} cm long, ${b} cm wide and ${h} cm tall. What is its surface area?`,a:N('num',a*b+2*a*h+2*b*h),src:`${a}*${b}+2*${a}*${h}+2*${b}*${h}`,
   steps:[`Bottom only (no lid): ${a} × ${b} = ${a*b}.`,`Front and back: 2 × ${a} × ${h} = ${2*a*h}. Two sides: 2 × ${b} × ${h} = ${2*b*h}.`,`Total: ${a*b} + ${2*a*h} + ${2*b*h} = ${a*b+2*a*h+2*b*h} cm².`]}}}];
A['polygons-coordinates']=[
 {f:'Perimeter',gen(R){const x1=R.int(-5,2),y1=R.int(-5,2),w=R.int(2,7),h=R.int(2,7);return{q:`A rectangle has corners (${n(x1)}, ${n(y1)}), (${n(x1+w)}, ${n(y1)}), (${n(x1+w)}, ${n(y1+h)}) and (${n(x1)}, ${n(y1+h)}). What is its perimeter?`,a:N('num',2*(w+h)),src:`2*(Math.abs(${x1+w}-(${x1}))+Math.abs(${y1+h}-(${y1})))`,
   steps:[`Width: subtract the x-values: ${n(x1+w)} − ${x1<0?'('+n(x1)+')':n(x1)} = ${w}.`,`Height: subtract the y-values: ${n(y1+h)} − ${y1<0?'('+n(y1)+')':n(y1)} = ${h}.`,`Perimeter = 2 × (${w} + ${h}) = ${2*(w+h)}.`]}}}];
A['triangle-angles']=[
 {f:'Isosceles',gen(R){const x=2*R.int(10,70);return{q:`An isosceles triangle has a top angle of ${x}°. The two base angles are equal. What is each base angle?`,a:N('num',(180-x)/2),src:`(180-${x})/2`,
   steps:['The angles of a triangle add up to 180°.',`The two base angles share 180 − ${x} = ${180-x}°.`,`Each is ${180-x} ÷ 2 = ${(180-x)/2}°.`]}}}];
A['distance-formula']=[
 {f:'City map',gen(R){const [a,b,c]=R.pick([[3,4,5],[6,8,10],[5,12,13],[8,15,17]]),x=R.int(-3,3),y=R.int(-3,3);return{q:`On a map grid, home is at (${n(x)}, ${n(y)}) and the park is at (${n(x+a)}, ${n(y+b)}). How far apart are they in a straight line, in blocks?`,a:N('num',c),src:`Math.sqrt((${x+a}-(${x}))**2+(${y+b}-(${y}))**2)`,
   steps:[`Across: ${a} blocks. Up: ${b} blocks.`,`Distance = √(${a}² + ${b}²) = √(${a*a} + ${b*b}) = √${c*c}.`,`= ${c} blocks.`]}}}];
A['units-quantities']=[
 {f:'Convert units',gen(R){const m=R.int(2,15);return{q:`How many seconds are in ${m} minutes?`,a:N('num',60*m),src:`${m}*60`,
   steps:['There are 60 seconds in 1 minute.',`${m} minutes × 60 seconds per minute.`,`= ${60*m} seconds. The minutes cancel, leaving seconds.`]}}}];
A['describe-distribution']=[
 {f:'Find the range',gen(R){const v=Array.from({length:7},()=>R.int(10,60)).sort((a,b)=>a-b);return{q:`Find the range of: ${v.join(', ')}`,a:N('num',v[6]-v[0]),src:`Math.max(${v})-Math.min(${v})`,
   steps:['Range = largest − smallest.',`Largest ${v[6]}, smallest ${v[0]}.`,`${v[6]} − ${v[0]} = ${v[6]-v[0]}.`]}}},
 {f:'Describe the shape',gen(R){const r=R()<.5;return{q:r?'Most test scores are low, with a few very high scores stretching out to the right. Is the data skewed left or skewed right?':'Most ages at a party are high, with a few very young kids stretching out to the left. Is the data skewed left or skewed right?',a:N('choice',r?'skewed right':'skewed left',{opts:['skewed left','skewed right']}),src:'',
   steps:['Skew is named after the side with the long tail.',r?'The tail stretches toward the high values, on the right.':'The tail stretches toward the low values, on the left.',r?'So it is skewed right.':'So it is skewed left.']}}}];
const SAMPLES=[['To learn what all students eat for lunch, you ask only the soccer team.','yes','Only one group was asked, so it does not represent everyone.'],
 ['To learn the favorite book at school, you pick 50 names at random from the whole school list.','no','Everyone had an equal chance to be picked, so it is a fair random sample.'],
 ['To learn how much kids sleep, you ask people leaving a late-night movie.','yes','People out late probably sleep less than most kids.'],
 ['To learn if students like the new schedule, you ask every 10th student on the list of all students in the school.','no','Every student is on the list and the picks are spread across all of it, so the sample is fair.']];
A['sampling']=[
 {f:'Biased or fair?',gen(R){const s=R.pick(SAMPLES);return{q:`${s[0]} Is this sample biased?`,a:N('choice',s[1],{opts:['yes','no']}),src:'',
   steps:['A sample is biased if it leans toward one kind of person.','Ask: did every member of the population have a fair chance to be picked?',s[2]]}}}];
A['compare-populations']=[
 {f:'More consistent',gen(R){const a=R.int(1,6),b=R.int(1,6);if(a===b)return null;return{q:`Team A's scores have a MAD of ${a}. Team B's have a MAD of ${b}. Which team's scores are more consistent?`,a:N('choice',a<b?'Team A':'Team B',{opts:['Team A','Team B']}),src:`choice:${a}<${b}?'Team A':'Team B'`,
   steps:['MAD measures spread: how far scores are from the mean, on average.','Smaller spread means more consistent.',`${Math.min(a,b)} < ${Math.max(a,b)}, so ${a<b?'Team A':'Team B'} is more consistent.`]}}},
 {f:'Difference of medians',gen(R){const a=R.int(60,80),b=a+R.int(2,15);return{q:`Class A's median score is ${a}. Class B's median score is ${b}. How far apart are the medians?`,a:N('num',b-a),src:`${b}-${a}`,
   steps:['Subtract the smaller median from the bigger one.',`${b} − ${a}.`,`The medians are ${b-a} points apart.`]}}}];
A['experimental-probability']=[
 {f:'Coin flips',gen(R){const t=R.pick([10,20,40,50]),h=R.int(2,t-2);return{q:`You flip a coin ${t} times and get ${h} heads. What is the experimental probability of heads, as a fraction in simplest form?`,a:N('num',h/t,{frac:true,simplest:true}),src:`${h}/${t}`,
   steps:['Experimental probability = times it happened ÷ total tries.',`${h}/${t}.`,`Simplified: ${fr(h,t)}.`]}}}];
const TRENDS=[['As the temperature goes up, hot chocolate sales go down.','negative'],['The more hours you practice, the higher your game scores.','positive'],
 ['Taller people tend to have bigger shoe sizes.','positive'],['The more time spent on a phone, the less time spent sleeping.','negative'],['Shoe size and favorite color.','no association']];
A['scatter-plots']=[
 {f:'Read the trend',gen(R){const s=R.pick(TRENDS);return{q:`${s[0]} Is the association positive, negative or none?`,a:N('choice',s[1],{opts:['positive','negative','no association']}),src:'',
   steps:['Positive: both go up together. Negative: one goes up as the other goes down.','Think about what happens to the second thing as the first increases.',`Here it is ${s[1]}.`]}}}];
A['two-way-tables']=[
 {f:'Fraction of a group',gen(R){const t=R.pick([20,30,40]),k=R.int(2,t-2);return{q:`Of the ${t} students who play a sport, ${k} also play an instrument. What fraction of the sports players also play an instrument? (Simplest form.)`,a:N('num',k/t,{frac:true,simplest:true}),src:`${k}/${t}`,
   steps:['The group is only the sports players, so the bottom is their total.',`${k}/${t}.`,`Simplified: ${fr(k,t)}.`]}}}];
A['correlation']=[
 {f:'Strongest',gen(R){const vs=[R.int(1,4)/10,-R.int(7,9)/10,R.int(5,6)/10];const s=vs.map(n),m=vs.reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a);return{q:`Which correlation is the strongest: r = ${s.join(', r = ')}?`,a:N('choice',n(m),{opts:s}),src:'',
   steps:['Strength depends on how close r is to 1 or −1, ignoring the sign.',`Sizes: ${vs.map(v=>n(Math.abs(v))).join(', ')}.`,`${n(m)} is closest to ±1, so it is the strongest.`]}}},
 {f:'Positive or negative',gen(R){const s=R.pick(TRENDS.filter(t=>t[1]!=='no association'));return{q:`${s[0]} Would r be positive or negative?`,a:N('choice',s[1],{opts:['positive','negative']}),src:'',
   steps:['r is positive when both increase together, negative when one goes down as the other goes up.','Look at the direction of the trend.',`So r is ${s[1]}.`]}}}];
A['normal-distribution']=[
 {f:'Score from a z-score',gen(R){const m=R.int(60,85),s=R.int(3,8),k=R.pick([-2,-1,1,2,3].filter(z=>m+z*s<=100));   /* scores stay at 100 or less */return{q:`Scores have mean ${m} and standard deviation ${s}. What score has a z-score of ${n(k)}?`,a:N('num',m+k*s),src:`${m}+${k}*${s}`,
   steps:['score = mean + z × standard deviation.',k<0?`${m} + (${n(k)}) × ${s} = ${m} − ${-k*s}.`:`${m} + ${k} × ${s} = ${m} + ${k*s}.`,`= ${m+k*s}.`]}}}];
A['exp-equations']=[
 {f:'Doubling',gen(R){const k=R.int(3,10);return{q:`Bacteria double every hour, starting from 1. After how many hours are there ${2**k}?`,a:N('num',k),src:`eq:2**x=${2**k}`,
   steps:['After x hours there are 2^x bacteria.',`Write ${2**k} as a power of 2: ${2**k} = 2^${k}.`,`2^x = 2^${k}, so x = ${k} hours.`]}}}];
A['inverse-functions']=[
 {f:'Undo a value',gen(R){const a=R.int(2,6),b=R.int(-9,9),x=R.int(-5,9),y=a*x+b;return{q:`f(x) = ${a}x${b?(b<0?' − ':' + ')+Math.abs(b):''}. If f(x) = ${n(y)}, what is x?`,a:N('num',x),src:`eq:${a}*x+(${b})=${y}`,
   steps:['This is the inverse: undo each step in reverse order.',`${b?`Undo the ${b<0?'− '+Math.abs(b):'+ '+b}: ${n(y)} ${b<0?'+ '+Math.abs(b):'− '+b} = ${n(y-b)}. `:''}Undo × ${a}: ${n(y-b)} ÷ ${a}.`,`x = ${n(x)}.`]}}}];
A['series']=[
 {f:'Saving story',gen(R){const k=R.int(5,20);return{q:`You save $1 on day 1, $2 on day 2, $3 on day 3, and so on. How much have you saved after ${k} days?`,a:N('num',k*(k+1)/2),src:`[...Array(${k})].reduce((s,_,i)=>s+i+1,0)`,
   steps:[`Sum = 1 + 2 + … + ${k}, an arithmetic series.`,`Sum = n(first + last)/2 = ${k}(1 + ${k})/2.`,`= $${k*(k+1)/2}.`]}}},
 {f:'Geometric series',gen(R){const a=R.int(1,5),r=R.pick([2,3]),k=R.int(4,6),S=a*(r**k-1)/(r-1);return{q:`Find the sum of the first ${k} terms: ${a}, ${a*r}, ${a*r*r}, …`,a:N('num',S),src:`[...Array(${k})].reduce((s,_,i)=>s+${a}*${r}**i,0)`,
   steps:[`Geometric: first term ${a}, ratio ${r}.`,`Sum = a(r^n − 1)/(r − 1) = ${a}(${r}^${k} − 1)/(${r} − 1).`,`= ${a}(${r**k-1})/${r-1} = ${S}.`]}}}];
A['equal-sign']=[
 {f:'Missing number',gen(R){const a=R.int(2,9),b=R.int(2,9),c=R.int(1,a+b-1);return{q:`${a} + ${b} = ${c} + ?`,a:N('num',a+b-c),src:`${a}+${b}-${c}`,
   steps:['= means both sides are the same amount.',`The left side is ${a} + ${b} = ${a+b}.`,`${c} + ? must be ${a+b}, so ? = ${a+b-c}.`]}}},
 {f:'Balance scale',gen(R){const a=R.int(1,9),b=R.int(1,9),c=R()<.5?a+b:Math.max(1,a+b+R.sign()*R.int(1,3));   /* balanced about half the time */return{q:`A balance has ${a} and ${b} blocks on one side and ${c} blocks on the other. Is it balanced?`,a:N('choice',a+b===c?'yes':'no',{opts:['yes','no']}),src:`choice:${a}+${b}===${c}?'yes':'no'`,
   steps:['Balanced means both sides are equal.',`Left: ${a} + ${b} = ${a+b}. Right: ${c}.`,a+b===c?'Equal, so yes.':'Not equal, so no.']}}}];
A['tenths-hundredths']=[
 {f:'Money',gen(R){const d=R.int(1,9),p=R.int(1,9);return{q:`You have ${pl(d,'dime')} and ${p===1?'1 penny':p+' pennies'}. What part of a dollar is that? Write it as a decimal.`,a:N('num',(10*d+p)/100),src:`(${d}*10+${p})/100`,
   steps:['A dime is 1 tenth of a dollar, and a penny is 1 hundredth.',`${pl(d,'tenth')} + ${pl(p,'hundredth')} = ${10*d+p} hundredths.`,`= ${n((10*d+p)/100)}.`]}}}];
A['systems-word']=[
 {f:'Coins',gen(R){const x=R.int(2,12),y=R.int(2,12),c=10*x+25*y;return{q:`You have ${x+y} coins, all dimes and quarters, worth $${(c/100).toFixed(2)}. How many of each? Answer as (dimes, quarters).`,a:N('pair',[x,y]),src:`sys:x+y=${x+y};10*x+25*y=${c}`,
   steps:[`Let x = dimes and y = quarters: x + y = ${x+y} and 10x + 25y = ${c} (in cents).`,`From the first, x = ${x+y} − y. Substitute: 10(${x+y} − y) + 25y = ${c}, so 15y = ${c-10*(x+y)}.`,`y = ${y}, x = ${x}: (${x}, ${y}).`]}}}];
A['linear-vs-exponential']=[
 {f:'Job offer',gen(R){const d=R.int(10,25),pb=0.01*2**(d-1);return{q:`Offer A pays $100 a day. Offer B pays 1 cent on day 1 and doubles every day. On day ${d}, which offer pays more that day?`,a:N('choice',pb>100?'B':'A',{opts:['A','B']}),src:`choice:0.01*2**(${d}-1)>100?'B':'A'`,
   steps:['A is linear: the same $100 each day. B is exponential: × 2 each day.',`On day ${d}, B pays 0.01 × 2^${d-1} = $${pb>=1000?comma(Math.round(pb)):n(r2(pb))}.`,pb>100?'That is more than $100, so B pays more.':'That is still less than $100, so A pays more. (B wins a few days later.)']}}}];

/* ---------- forms any arithmetic guide can use: a story, in words, and with the blank moved ---------- */
const OPS={'+':'+','−':'-','×':'*','÷':'/'};
const plain=s=>/^(\d{1,3}(,\d{3})*|\d+)(\.\d+)?$|^\d+ \d+\/\d+$|^\d+\/\d+$/.test(s);
function split(p){const m=/^(.+?) = \?$/.exec(p.q);if(!m)return null;const parts=m[1].split(/ ([+−×÷]) /);if(parts.length<3)return null;
  const nums=parts.filter((_,i)=>i%2===0),ops=parts.filter((_,i)=>i%2===1);if(!nums.every(plain))return null;if(new Set(ops).size!==1)return null;if(ops[0]!=='+'&&nums.length!==2)return null;
  return{nums,op:ops[0],kind:nums.some(x=>x.includes('/'))?'frac':nums.some(x=>x.includes('.'))?'dec':'int'}}
const val=s=>{s=s.replace(/,/g,'');let m;if((m=s.match(/^(\d+) (\d+)\/(\d+)$/)))return +m[1]+ +m[2]/+m[3];if((m=s.match(/^(\d+)\/(\d+)$/)))return +m[1]/+m[2];return +s};
function story(R,s,a){const [A,B]=s.nums,[p]=two(R),small=s.kind==='int'&&s.nums.every(x=>val(x)<=20),u=s.kind==='frac'?'mile':'km',us=x=>u==='km'?'km':val(x)===1?'mile':'miles';
  if(s.op==='+'){if(s.nums.length>2)return[`Over ${s.nums.length} days, ${p} read ${s.nums.slice(0,-1).join(', ')} and ${s.nums[s.nums.length-1]} pages. How many pages in all?`,'"In all" means add them all.'];
    if(small)return[`${p} has ${pl(val(A),'sticker')} and then gets ${B} more. How many stickers does ${p} have now?`,'"Gets more" means add.'];
    if(s.kind==='int')return[`A school collected ${A} cans on Monday and ${B} cans on Tuesday. How many cans did it collect in all?`,'"In all" means add.'];
    return[`${p} rode ${A} ${us(A)} in the morning and ${B} ${us(B)} in the afternoon. How far is that in all?`,'"In all" means add.']}
  if(s.op==='−'){if(small)return[`${p} has ${pl(val(A),'card')} and gives ${B} away. How many cards are left?`,'"Gives away" means subtract.'];
    if(s.kind==='int')return[`A theater has ${A} seats. ${B} seats are filled. How many seats are empty?`,'Empty seats = all seats − filled seats.'];
    return[`A ribbon is ${A} m long. You cut off ${B} m. How much is left?`,'"How much is left" means subtract.']}
  if(s.op==='×'){if(s.kind==='int'&&Math.min(val(A),val(B))<=12)return[`There are ${A} rows of chairs with ${pl(val(B),'chair')} in each row. How many chairs are there?`,'Equal rows means multiply.'];
    if(s.kind==='int')return[`A stadium section has ${A} rows with ${B} seats in each row. How many seats is that?`,'Equal rows means multiply.'];
    return[`A rectangle is ${A} m long and ${B} m wide. What is its area in square meters?`,'Area of a rectangle = length × width.']}
  if(s.op==='÷'){if(a.k==='rem')return[`${A} stickers are shared equally by ${B} friends. How many does each friend get, and how many are left over?`,'Sharing equally means divide. What is left over is the remainder.'];
    if(s.kind==='int')return[`${A} cards are shared equally by ${B} friends. How many cards does each friend get?`,'Sharing equally means divide.'];
    if(s.kind==='frac')return[`How many ${B}-cup servings are in ${A} cups of soup? (The answer can be a fraction.)`,'"How many servings fit" means divide.'];
    return[`A rope ${A} m long is cut into pieces ${B} m long. How many pieces is that? (The answer can be a decimal.)`,'"How many pieces fit" means divide.']}}
const WORDS={'+':s=>s.nums.length>2?`What is the sum of ${s.nums.slice(0,-1).join(', ')} and ${s.nums[s.nums.length-1]}?`:`What is the sum of ${s.nums[0]} and ${s.nums[1]}?`,
  '−':s=>`Subtract ${s.nums[1]} from ${s.nums[0]}. What is the difference?`,'×':s=>`What is the product of ${s.nums[0]} and ${s.nums[1]}?`,'÷':s=>`What is the quotient when ${s.nums[0]} is divided by ${s.nums[1]}?`};
const WORDHINT={'+':'"Sum" means add.','−':'"Difference" means subtract. "Subtract B from A" means A − B.','×':'"Product" means multiply.','÷':'"Quotient" means divide. The first number is divided by the second.'};
function missing(s,a){const [A,B]=s.nums;if(s.nums.length!==2)return null;
  if(s.op==='+')return[`? − ${B} = ${A}`,`To undo − ${B}, add ${B}: ? = ${A} + ${B}.`];
  if(s.op==='−')return val(A)-val(B)>=0?[`? + ${B} = ${A}`,`To undo + ${B}, subtract ${B}: ? = ${A} − ${B}.`]:null;
  if(s.op==='×')return[`? ÷ ${B} = ${A}`,`To undo ÷ ${B}, multiply by ${B}: ? = ${A} × ${B}.`];
  if(s.op==='÷'&&a.k==='num')return[`${B} × ? = ${A}`,`To undo × ${B}, divide by ${B}: ? = ${A} ÷ ${B}.`];return null}
function storyFits(s,a){const v=s.nums.map(val),ans=a.k==='rem'?a.q:a.v;
  if(!(ans>=0))return false;                                                    // no negative counts or lengths
  if(s.op==='×'&&s.kind==='int'&&v.some(x=>x<2))return false;                  // no "1 row of chairs" or "0 rows"
  if(s.op==='÷'&&(v[1]<=1&&s.kind==='int'))return false;                       // no sharing with 1 friend
  if(s.op==='÷'&&s.kind==='int'&&a.k!=='rem'&&!Number.isInteger(ans))return false;  // cards can't be split into decimals
  if(s.op==='+'&&v.some(x=>x===0))return false;
  return true}
function generic(card,kind){return{f:kind,gen(R){for(let i=0;i<40;i++){const p=card.gen(R),s=split(p);if(!s)continue;if(kind==='Word problem'&&!storyFits(s,p.a))continue;
  let q,first;if(kind==='Word problem'){[q,first]=story(R,s,p.a)}else if(kind==='In words'){q=WORDS[s.op](s);first=WORDHINT[s.op]}else{const m=missing(s,p.a);if(!m)continue;[q,first]=m}
  return{q,a:p.a,src:p.src,steps:[first,...p.steps]}}return null}}}

/* ---------- putting it together ---------- */
const FORMS=new Map();
function probeShape(q){return q.replace(/−?\d+(\.\d+)?/g,'#').replace(/\b[A-Z][a-z]+\b/g,'N')}
M.forms=card=>{if(FORMS.has(card.id))return FORMS.get(card.id);
  const list=[{f:'As you might see it',gen:card.gen,base:true},...(A[card.id]||[])];
  if(card.s==='A'||card.s==='F')for(const k of ['Word problem','In words','Missing number']){const g=generic(card,k);if(g.gen(M.rng(11)))list.push(g)}
  FORMS.set(card.id,list);return list};
/* one problem of form i, rebuilt from its seed. Returns null if that form can't make one from this seed. */
M.formProblem=(card,i,seed)=>{const fm=M.forms(card)[i];if(!fm)return null;const R=M.rng(seed);let p=null;for(let t=0;t<20&&!p;t++)p=fm.gen(R);return p?{...p,f:fm.f}:null};
/* n worked examples that differ as much as possible: first the guide's usual form, then each other form,
   then more of the usual form in shapes not shown yet. k shifts the start, for "Show another example". */
M.examples=(card,n,k=0)=>{const fs=M.forms(card),out=[],seen=new Set();
  const take=p=>{if(!p)return false;const key=p.q;if(seen.has(key))return false;seen.add(key);out.push(p);return true};
  const order=[];for(let i=0;i<Math.max(n+k,fs.length);i++)order.push(i%fs.length);
  let seed=7;
  for(const i of order){if(out.length>=n+k)break;
    if(fs[i].base){const shapes=new Set(out.filter(p=>p.f===fs[0].f).map(p=>probeShape(p.q)));let got=false;
      for(let t=0;t<60&&!got;t++){const p=M.formProblem(card,i,seed+t*31);if(p&&!shapes.has(probeShape(p.q)))got=take(p)}
      if(!got)for(let t=0;t<30&&!got;t++)got=take(M.formProblem(card,i,seed+1000+t*17))}
    else{let got=false;for(let t=0;t<30&&!got;t++)got=take(M.formProblem(card,i,seed+t*13))}
    seed+=101}
  for(let t=0;out.length<n+k&&t<200;t++)take(M.formProblem(card,0,seed+5000+t*7));
  return out.slice(k,k+n)};
M.ALTFORMS=A;
})(typeof window!=='undefined'?window:globalThis);
