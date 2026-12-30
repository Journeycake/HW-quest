/* HW-quest math library: step-by-step skill cards from counting through Algebra 1.
   Each card: id, s (strand), t (title), g [lowest grade, highest grade] (0 = K, 9 = Algebra 1),
   aka (other names people search for), see (shapes the problem comes in), pre (skills it builds on),
   steps or methods (the how-to), mistakes, words (glossary), cc (Common Core codes it covers),
   gen(R) -> {q, a, steps, src}: a practice problem with its answer spec and worked steps.
   src is a plain machine-readable form used by the tests to check every generated answer independently. */
(function(root){
'use strict';
const M=root.HWQMath;
const {fr,mixed,num,neg,pm,co,pmx,poly,gcd,lcm,factors,isPrime,sqfree}=M;
M.STRANDS={A:{n:'Whole numbers and operations'},F:{n:'Fractions, decimals and percents'},R:{n:'Ratios and proportions'},E:{n:'Expressions and equations'},G:{n:'Graphs and functions'}};
const PL=['ones','tens','hundreds','thousands','ten-thousands','hundred-thousands'];
const cap=s=>s[0].toUpperCase()+s.slice(1);
const n=v=>num(v);                       // number for display (− for negatives)
const comma=v=>Number(v).toLocaleString('en-US').replace('-','−');
const N=(k,v,extra)=>({k,v,...extra});
const paren=v=>v<0?`(${n(v)})`:n(v);

function colAdd(a,b){const A=String(a).split('').reverse(),B=String(b).split('').reverse(),out=[];let c=0;
  for(let i=0;i<Math.max(A.length,B.length);i++){const x=+(A[i]||0),y=+(B[i]||0),s=x+y+c,t=`${cap(PL[i])}: ${x} + ${y}${c?' + 1 carried':''} = ${s}.`;
    if(s>=10){out.push(t+` Write ${s%10} and carry 1 to the ${PL[i+1]}.`);c=1}else{out.push(t+` Write ${s}.`);c=0}}
  if(c)out.push('Write the carried 1 at the front.');return out}
function colSub(a,b){const A=String(a).split('').reverse().map(Number),B=String(b).split('').reverse().map(Number),out=[];
  for(let i=0;i<A.length;i++){const y=B[i]||0;
    if(A[i]<y){A[i+1]-=1;out.push(`${cap(PL[i])}: ${A[i]} is less than ${y}, so borrow 1 from the ${PL[i+1]}. ${A[i]+10} − ${y} = ${A[i]+10-y}.`);A[i]+=10}
    else if(i<String(a).length&&(y||i<String(b).length))out.push(`${cap(PL[i])}: ${A[i]} − ${y} = ${A[i]-y}.`);
    else out.push(`${cap(PL[i])}: bring down ${A[i]}.`)}
  return out}
function longDiv(nm,d){const ds=String(nm).split('').map(Number),out=[];let cur=0,q='',started=false;
  for(let i=0;i<ds.length;i++){cur=cur*10+ds[i];
    if(!started&&cur<d&&i<ds.length-1){out.push(`${d} does not go into ${cur}, so use the first ${i+2} digits.`);continue}
    started=true;const k=Math.floor(cur/d),m=k*d,r=cur-m;q+=k;
    out.push(`Divide: ${cur} ÷ ${d} = ${k}. Multiply: ${k} × ${d} = ${m}. Subtract: ${cur} − ${m} = ${r}.`);
    if(i<ds.length-1)out.push(`Bring down the ${ds[i+1]} to make ${r*10+ds[i+1]}.`);cur=r}
  out.push(cur?`Answer: ${+q} R ${cur}`:`Answer: ${+q}`);return out}

const C=[];const card=o=>C.push(o);

/* ================= A. Whole numbers and operations ================= */
card({id:'count-on',s:'A',t:'Count on to add',g:[0,1],cc:['K.OA.A.2','1.OA.C.5'],
  aka:['adding small numbers','counting on','add within 10','plus','addition'],see:['5 + 3','2 + 6 = ?'],
  steps:['Start with the bigger number. Say it out loud.','Count up one more for each of the other number. Use your fingers.','The last number you say is the answer.'],
  mistakes:['Counting the start number again. For 5 + 3, say "6, 7, 8", not "5, 6, 7".','Starting from the smaller number. Start from the bigger one: it is faster.'],
  words:[['sum','the answer to an addition'],['plus (+)','add on']],
  gen(R){const a=R.int(3,9),b=R.int(1,3),sw=R()<.5,x=sw?b:a,y=sw?a:b,seq=Array.from({length:b},(_,i)=>a+i+1).join(', ');
    return{q:`${x} + ${y} = ?`,a:N('num',a+b),src:`${x}+${y}`,steps:[`Start with the bigger number: ${a}.`,`Count up ${b}: ${seq}.`,`${x} + ${y} = ${a+b}`]}}});
card({id:'make-ten',s:'A',t:'Make a ten to add',g:[1,2],pre:['count-on'],cc:['1.OA.B.3','1.OA.C.6','2.OA.B.2'],
  aka:['make 10','addition facts','add within 20','plus','bridging ten'],see:['8 + 5','9 + 7'],
  steps:['Find how many the bigger number needs to make 10.','Take that many from the other number.','Now you have 10 plus what is left. Ten plus a number is easy.'],
  mistakes:['Forgetting the leftover part of the second number.','Taking the wrong amount: 8 needs 2 to make 10, not 8.'],
  words:[['ten frame','a box of 10 spaces in 2 rows of 5']],
  gen(R){const a=R.int(6,9),b=R.int(11-a,9),k=10-a;return{q:`${a} + ${b} = ?`,a:N('num',a+b),src:`${a}+${b}`,
    steps:[`${a} needs ${k} to make 10.`,`Split ${b} into ${k} and ${b-k}.`,`${a} + ${k} = 10.`,`10 + ${b-k} = ${a+b}.`]}}});
card({id:'sub-count-up',s:'A',t:'Subtract by counting up',g:[1,2],pre:['make-ten'],cc:['1.OA.B.4','1.OA.C.6','2.OA.B.2'],
  aka:['subtraction facts','take away','minus','think addition','subtract within 20'],see:['14 − 6','13 − 8 = ?'],
  steps:['Start at the smaller number.','Count up to 10.','Count up from 10 to the bigger number.','Add the two jumps. That is the difference.'],
  mistakes:['Counting the starting number as a jump.','Subtracting the wrong way round: the bigger number comes first in a take-away problem.'],
  words:[['difference','the answer to a subtraction'],['minus (−)','take away']],
  gen(R){const b=R.int(5,9),a=R.int(11,b+9);return{q:`${a} − ${b} = ?`,a:N('num',a-b),src:`${a}-${b}`,
    steps:[`Start at ${b}.`,`From ${b} to 10 is ${10-b}.`,`From 10 to ${a} is ${a-10}.`,`${10-b} + ${a-10} = ${a-b}, so ${a} − ${b} = ${a-b}.`]}}});
card({id:'skip-count',s:'A',t:'Skip count by 2s, 5s, 10s and 100s',g:[0,2],cc:['K.CC.A.1','1.NBT.A.1','2.NBT.A.2'],
  aka:['counting by','count by 5','count by 10','number patterns','skip counting'],see:['5, 10, 15, ?','20, 30, 40, ?'],
  steps:['Find the jump: how much bigger is each number than the one before?','Add the same jump to the last number.','Check: every gap should be the same.'],
  mistakes:['Mixing up the jump size partway through.','Skipping a number when counting by 10s past 100 (100, 110, 120).'],
  words:[['pattern','numbers that change by the same rule']],
  gen(R){const k=R.pick([2,5,10,100]),s0=k*R.int(1,9),seq=[0,1,2].map(i=>s0+i*k);return{q:`Count by ${k}s: ${seq.join(', ')}, ?`,a:N('num',s0+3*k),src:`${s0+2*k}+${k}`,
    steps:[`Each number is ${k} more than the one before.`,`${seq[2]} + ${k} = ${s0+3*k}.`]}}});
card({id:'even-odd',s:'A',t:'Even and odd numbers',g:[1,2],cc:['2.OA.C.3'],
  aka:['even or odd','pairs','evens','odds'],see:['Is 37 even or odd?'],
  steps:['Look only at the ones digit.','If it is 0, 2, 4, 6 or 8, the number is even.','If it is 1, 3, 5, 7 or 9, the number is odd.'],
  mistakes:['Looking at the first digit instead of the last one.'],
  words:[['even','can be split into two equal groups'],['odd','one is left over when you make pairs']],
  gen(R){const x=R.int(11,199),e=x%2===0;return{q:`Is ${x} even or odd?`,a:N('choice',e?'even':'odd',{opts:['even','odd']}),src:'',
    steps:[`The ones digit is ${x%10}.`,`${x%10} is ${e?'even':'odd'}, so ${x} is ${e?'even':'odd'}.`]}}});
card({id:'place-value',s:'A',t:'Place value: ones, tens, hundreds, thousands',g:[1,4],cc:['1.NBT.B.2','2.NBT.A.1','4.NBT.A.1','4.NBT.A.2'],
  aka:['value of a digit','expanded form','digits','tens and ones'],see:['What is the value of the 7 in 4,736?','347 = 300 + 40 + ?'],
  steps:['Find the digit and count its place from the right: ones, tens, hundreds, thousands.','The value is the digit times its place: a 7 in the hundreds is 7 × 100 = 700.','In expanded form, write each digit times its place, joined with +.'],
  mistakes:['Giving the digit (7) instead of its value (700).','Counting places from the left instead of the right.'],
  words:[['digit','one of the symbols 0 to 9'],['place value','what a digit is worth because of where it sits']],
  gen(R){let ds;do{ds=[R.int(1,9),R.int(1,9),R.int(1,9),R.int(1,9)]}while(new Set(ds).size<4);const x=+ds.join(''),i=R.int(0,3),d=ds[3-i];
    return{q:`What is the value of the digit ${d} in ${comma(x)}?`,a:N('num',d*10**i),src:`${d}*10^${i}`,steps:[`${d} is in the ${PL[i]} place.`,`${d} × ${comma(10**i)} = ${comma(d*10**i)}.`]}}});
card({id:'compare-numbers',s:'A',t:'Compare numbers with <, > and =',g:[1,4],pre:['place-value'],cc:['1.NBT.B.3','2.NBT.A.4','4.NBT.A.2'],
  aka:['greater than','less than','bigger','smaller','alligator','comparing numbers'],see:['452 ? 425','3,091 ? 3,109'],
  steps:['If one number has more digits, it is bigger.','Otherwise compare digits from the left, place by place.','The first place where they differ decides. Write > if the left number is bigger, < if it is smaller.'],
  mistakes:['Mixing up the signs: the open side faces the bigger number.','Comparing from the right instead of the left.'],
  words:[['>','is greater than'],['<','is less than']],
  gen(R){const a=R.int(1000,9999);let b=a;if(R()<.85){const s=String(a).split('');const i=R.int(1,3);s[i]=String(R.int(0,9));b=+s.join('');if(b===a)b=a+10}
    const r=a>b?'>':a<b?'<':'=';let k=0;const A=String(a),B=String(b);while(k<4&&A[k]===B[k])k++;
    return{q:`${comma(a)} ? ${comma(b)}`,a:N('choice',r,{opts:['<','>','=']}),src:'',steps:[k===4?'Every digit is the same.':`Same digits until the ${PL[3-k]} place: ${A[k]} and ${B[k]}.`,`${comma(a)} ${r} ${comma(b)}`]}}});
card({id:'add-regroup',s:'A',t:'Column addition with carrying (regrouping)',g:[1,4],pre:['place-value'],cc:['1.NBT.C.4','2.NBT.B.5','2.NBT.B.7','3.NBT.A.2','4.NBT.B.4'],
  aka:['carrying','regrouping','add big numbers','addition','vertical addition','standard algorithm'],see:['47 + 38','586 + 279'],
  steps:['Write the numbers in columns, ones under ones.','Add the ones. If the total is 10 or more, write the ones digit and carry 1 to the tens.','Add the tens, plus any carried 1. Carry again if needed.','Keep going left. Write any final carry at the front.'],
  mistakes:['Forgetting to add the carried 1.','Writing the whole two-digit total in one column.','Lining numbers up on the left instead of the right.'],
  words:[['carry','move a ten to the next column'],['regroup','trade 10 ones for 1 ten']],
  gen(R){let a,b;do{const d=R.int(2,3);a=R.int(10**(d-1),10**d-1);b=R.int(10**(d-1),10**d-1)}while((a%10)+(b%10)<10);
    return{q:`${a} + ${b} = ?`,a:N('num',a+b),src:`${a}+${b}`,steps:[...colAdd(a,b),`Answer: ${a+b}`]}}});
card({id:'sub-regroup',s:'A',t:'Column subtraction with borrowing (regrouping)',g:[1,4],pre:['place-value'],cc:['2.NBT.B.5','2.NBT.B.7','3.NBT.A.2','4.NBT.B.4'],
  aka:['borrowing','regrouping','take away','subtract big numbers','subtraction','vertical subtraction'],see:['72 − 38','645 − 278'],
  steps:['Write the bigger number on top, ones under ones.','Start with the ones. If the top digit is smaller, borrow 1 from the next column: the top digit gets 10 more and the next column gets 1 less.','Subtract that column.','Move left and repeat.'],
  mistakes:['Subtracting the smaller digit from the bigger one in each column, whichever is on top.','Borrowing but forgetting to make the next column 1 less.'],
  words:[['borrow','take 1 from the next column, worth 10 here'],['difference','the answer to a subtraction']],
  gen(R){let a,b;do{const d=R.int(2,3);a=R.int(10**(d-1),10**d-1);b=R.int(10**(d-1),a-1)}while(/0/.test(String(a))||(a%10)>=(b%10)||a-b<10);
    return{q:`${a} − ${b} = ?`,a:N('num',a-b),src:`${a}-${b}`,steps:[...colSub(a,b),`Answer: ${a-b}`]}}});
card({id:'sub-zeros',s:'A',t:'Subtract across zeros',g:[2,4],pre:['sub-regroup'],cc:['2.NBT.B.7','3.NBT.A.2','4.NBT.B.4'],
  aka:['borrowing from zero','subtract from 100','subtract from 1000','zeros','regrouping'],see:['400 − 167','503 − 248'],
  steps:['When you need to borrow and the next column is 0, go left to the first digit that is not 0.','Borrow from it: it goes down by 1, each 0 between becomes 9, and your column gets 10 more.','Now subtract column by column from the ones.'],
  mistakes:['Turning the zeros into 10 instead of 9.','Forgetting to lower the digit you borrowed from.'],
  words:[['regroup','trade 1 hundred for 9 tens and 10 ones']],
  gen(R){const h=R.int(3,9),o=R.int(0,5),a=h*100+o;const b=R.int(1,h-1)*100+R.int(1,9)*10+R.int(o+1,9);const B=String(b).padStart(3,'0');
    return{q:`${a} − ${b} = ?`,a:N('num',a-b),src:`${a}-${b}`,steps:[`The ones need to borrow, but the tens digit is 0.`,`Borrow from the ${h} hundreds: ${h} becomes ${h-1}, the 0 tens become 9, and the ones become ${o+10}.`,
      `Ones: ${o+10} − ${B[2]} = ${o+10-+B[2]}.`,`Tens: 9 − ${B[1]} = ${9-+B[1]}.`,`Hundreds: ${h-1} − ${B[0]} = ${h-1-+B[0]}.`,`Answer: ${a-b}`]}}});
card({id:'ops-word-problems',s:'A',t:'Word problems: which operation?',g:[1,5],cc:['1.OA.A.1','2.OA.A.1','3.OA.D.8','4.OA.A.3'],
  aka:['story problems','word problems','key words','two-step problems','bar model'],see:['Mia had 24 stickers, gave away 9, then got 5 more. How many now?'],
  steps:['Read it twice. Say in your own words what is happening.','Draw it: a bar model or a quick sketch.','Decide each step: putting together (+), taking away or comparing (−), equal groups (×), sharing equally (÷).','Write a number sentence for each step and solve it.','Check: does the answer make sense in the story?'],
  mistakes:['Grabbing numbers and adding them without reading.','Doing only the first step of a two-step problem.','Trusting key words alone: "more" can mean add or subtract.'],
  words:[['total','all of them together'],['left','what remains after taking away'],['each','often means equal groups']],
  gen(R){const t=R.int(0,2);
    if(t===0){const a=R.int(20,60),b=R.int(5,a-5),c=R.int(3,20);return{q:`Mia had ${a} stickers. She gave away ${b}, then got ${c} more. How many does she have now?`,a:N('num',a-b+c),src:`${a}-${b}+${c}`,steps:[`Gave away means take away: ${a} − ${b} = ${a-b}.`,`Got more means add: ${a-b} + ${c} = ${a-b+c}.`,`She has ${a-b+c} stickers.`]}}
    if(t===1){const g=R.int(3,9),e=R.int(4,12),k=R.int(2,g*e-2);return{q:`There are ${g} boxes with ${e} pencils in each. ${k} pencils are used. How many are left?`,a:N('num',g*e-k),src:`${g}*${e}-${k}`,steps:[`Equal groups means multiply: ${g} × ${e} = ${g*e} pencils.`,`Used means take away: ${g*e} − ${k} = ${g*e-k}.`,`${g*e-k} pencils are left.`]}}
    const p=R.int(3,8),each=R.int(3,9),extra=R.int(1,9);return{q:`${p*each+extra} cookies are shared equally by ${p} friends, after ${extra} are saved for later. How many does each friend get?`,a:N('num',each),src:`(${p*each+extra}-${extra})/${p}`,steps:[`First take away the saved cookies: ${p*each+extra} − ${extra} = ${p*each}.`,`Shared equally means divide: ${p*each} ÷ ${p} = ${each}.`,`Each friend gets ${each}.`]}}});
card({id:'mult-meaning',s:'A',t:'Multiplication as equal groups and arrays',g:[2,3],cc:['2.OA.C.4','3.OA.A.1','3.OA.A.3'],
  aka:['times','groups of','arrays','repeated addition','what multiplication means','multiply'],see:['4 groups of 6','3 rows of 5'],
  steps:['Find the number of groups (or rows).','Find how many are in each group (or each row).','Multiply: groups × number in each. You can check by adding the groups.'],
  mistakes:['Adding the two numbers instead of multiplying.','Counting one group twice when drawing.'],
  words:[['factor','a number you multiply'],['product','the answer to a multiplication'],['array','objects in equal rows']],
  gen(R){const g=R.int(2,9),e=R.int(2,9),it=R.pick(['apples','chairs','stickers','books']);return{q:`There are ${g} groups of ${e} ${it}. How many ${it} in all?`,a:N('num',g*e),src:`${g}*${e}`,
    steps:[`${g} groups, ${e} in each.`,`${g} × ${e} = ${g*e}.`,`Check: ${Array(g).fill(e).join(' + ')} = ${g*e}.`]}}});
card({id:'mult-facts',s:'A',t:'Multiplication facts: tricks that help',g:[3,4],pre:['mult-meaning'],cc:['3.OA.B.5','3.OA.C.7'],
  aka:['times tables','times table','multiplication table','facts','memorize','x9 trick'],see:['7 × 8','9 × 6'],
  steps:['× 2: double it.','× 4: double, then double again.','× 5: multiply by 10, then halve.','× 9: multiply by 10, then take away one group.','Hard ones: split a number. 7 × 8 = 7 × 5 + 7 × 3.'],
  mistakes:['Mixing up a fact with its neighbor (7 × 8 = 56, not 54).','Forgetting that order does not matter: 3 × 8 = 8 × 3.'],
  words:[['commutative','you can swap the order: 3 × 8 = 8 × 3'],['distributive','split a number to multiply in parts']],
  gen(R){const a=R.int(2,10),b=R.int(3,10),p=a*b;let st;
    if(b===9||a===9){const o=a===9?b:a;st=[`× 9: ${o} × 10 = ${o*10}.`,`Take away one ${o}: ${o*10} − ${o} = ${p}.`]}
    else if(b===5||a===5){const o=a===5?b:a;st=[`× 5: ${o} × 10 = ${o*10}.`,`Halve it: ${p}.`]}
    else if(a===2||b===2){const o=a===2?b:a;st=[`× 2: double ${o} = ${p}.`]}
    else if(a===4||b===4){const o=a===4?b:a;st=[`× 4: double ${o} = ${2*o}.`,`Double again: ${p}.`]}
    else{const k=b>5?5:2;st=[`Split ${b} into ${k} and ${b-k}.`,`${a} × ${k} = ${a*k} and ${a} × ${b-k} = ${a*(b-k)}.`,`${a*k} + ${a*(b-k)} = ${p}.`]}
    return{q:`${a} × ${b} = ?`,a:N('num',p),src:`${a}*${b}`,steps:[...st,`${a} × ${b} = ${p}`]}}});
card({id:'div-meaning',s:'A',t:'Division as sharing and fact families',g:[3,4],pre:['mult-facts'],cc:['3.OA.A.2','3.OA.B.6','3.OA.C.7'],
  aka:['divide','sharing','divided by','fact family','division facts','quotient'],see:['56 ÷ 8','42 ÷ 7 = ?'],
  steps:['Read 56 ÷ 8 as "how many 8s make 56?" or "share 56 into 8 equal groups".','Turn it into a multiplication question: 8 × ? = 56.','Use the times fact you know: 8 × 7 = 56, so 56 ÷ 8 = 7.'],
  mistakes:['Dividing the smaller number by the bigger one by mistake.','Mixing up the divisor and the quotient.'],
  words:[['dividend','the number being divided'],['divisor','the number you divide by'],['quotient','the answer']],
  gen(R){const b=R.int(2,10),q=R.int(2,10);return{q:`${b*q} ÷ ${b} = ?`,a:N('num',q),src:`${b*q}/${b}`,steps:[`Ask: ${b} × ? = ${b*q}.`,`${b} × ${q} = ${b*q}.`,`So ${b*q} ÷ ${b} = ${q}.`]}}});
card({id:'rounding',s:'A',t:'Round to the nearest 10, 100 or 1,000',g:[3,5],pre:['place-value'],cc:['3.NBT.A.1','4.NBT.A.3'],
  aka:['round','rounding','estimate','nearest ten','nearest hundred'],see:['Round 4,362 to the nearest hundred'],
  steps:['Find the place you are rounding to and underline that digit.','Look at the digit just to its right.','If that digit is 5 or more, add 1 to the underlined digit. If it is 4 or less, keep it.','Change every digit after the underlined one to 0.'],
  mistakes:['Looking at the wrong digit: always the one just to the right.','Leaving the other digits instead of changing them to 0.'],
  words:[['estimate','a close, easy number instead of the exact one']],
  gen(R){const x=R.int(1000,9999),p=R.pick([10,100,1000]),r=Math.round(x/p)*p,nxt=Math.floor(x/(p/10))%10,nm={10:'ten',100:'hundred',1000:'thousand'}[p];
    return{q:`Round ${comma(x)} to the nearest ${nm}.`,a:N('num',r),src:`${r}`,steps:[`Look at the digit right of the ${nm}s place: ${nxt}.`,`${nxt} is ${nxt>=5?'5 or more, so round up':'4 or less, so keep it'}.`,`Answer: ${comma(r)}`]}}});
card({id:'powers-of-10',s:'A',t:'Multiply and divide by 10, 100 and 1,000',g:[4,5],pre:['place-value'],cc:['4.NBT.A.1','5.NBT.A.1','5.NBT.A.2'],
  aka:['times 10','times 100','divide by 10','move the decimal point','powers of ten'],see:['3.47 × 100','52 ÷ 1,000'],
  steps:['Count the zeros: 10 has 1, 100 has 2, 1,000 has 3.','Multiplying: move the decimal point that many places to the right.','Dividing: move it that many places to the left.','Fill empty places with zeros.'],
  mistakes:['Moving the point the wrong way.','Just adding zeros to the end of a decimal (3.4 × 10 is 34, not 3.40).'],
  words:[['decimal point','the dot between the ones and the tenths']],
  gen(R){const k=R.pick([10,100,1000]),z=String(k).length-1,mul=R()<.5,x=mul?R.int(11,999)/100:R.int(5,999);const v=mul?x*k:x/k;
    return{q:`${n(x)} ${mul?'×':'÷'} ${comma(k)} = ?`,a:N('num',v),src:`${x}${mul?'*':'/'}${k}`,steps:[`${comma(k)} has ${z} zero${z>1?'s':''}.`,`${mul?'Multiplying':'Dividing'}: move the decimal point ${z} place${z>1?'s':''} to the ${mul?'right':'left'}.`,`Answer: ${n(v)}`]}}});
card({id:'mult-1digit',s:'A',t:'Multiply a big number by a one-digit number',g:[3,5],pre:['mult-facts','place-value'],cc:['3.NBT.A.3','4.NBT.B.5'],
  aka:['multiplication','partial products','break apart','multiply multi-digit','times'],see:['347 × 6','58 × 4'],
  methods:[{n:'Break apart (partial products)',steps:['Break the big number into hundreds, tens and ones.','Multiply each part by the one-digit number.','Add the parts.']},
    {n:'Column method',steps:['Multiply the ones. Write the ones digit and carry the tens.','Multiply the tens, then add the carry.','Keep going left.']}],
  mistakes:['Forgetting the zeros: 40 × 6 is 240, not 24.','Forgetting to add the carried number.'],
  words:[['partial product','the answer for one part of the number']],
  gen(R){const a=R.int(23,989),b=R.int(3,9),parts=String(a).split('').map((d,i,s)=>+d*10**(s.length-1-i)).filter(Boolean);
    if(parts.length<2){const z=String(a).length-1,ld=a/10**z,u=z===1?'tens':ld===1?'hundred':'hundreds';   // 40, 300…: nothing to break apart
      return{q:`${a} × ${b} = ?`,a:N('num',a*b),src:`${a}*${b}`,steps:[`${a} is ${ld} ${u}.`,`${ld} × ${b} = ${ld*b}, so ${ld} ${u} × ${b} = ${ld*b} ${u}.`,`${ld*b} ${u} = ${a*b}.`]}}
    return{q:`${a} × ${b} = ?`,a:N('num',a*b),src:`${a}*${b}`,steps:[`Break apart: ${a} = ${parts.join(' + ')}.`,...parts.map(p=>`${p} × ${b} = ${p*b}`),`Add: ${parts.map(p=>p*b).join(' + ')} = ${a*b}.`]}}});
card({id:'mult-2digit',s:'A',t:'Multiply two-digit by two-digit numbers',g:[4,5],pre:['mult-1digit'],cc:['4.NBT.B.5','5.NBT.B.5'],
  aka:['long multiplication','multi-digit multiplication','area model','box method','standard algorithm','times'],see:['46 × 37','28 × 15'],
  methods:[{n:'Area (box) model',steps:['Split both numbers into tens and ones: 46 = 40 + 6, 37 = 30 + 7.','Draw a 2 × 2 box and multiply each pair.','Add all four boxes.']},
    {n:'Standard algorithm',steps:['Multiply the top number by the ones digit of the bottom number.','Write a 0 in the ones place, then multiply by the tens digit.','Add the two rows.']}],
  mistakes:['Forgetting the 0 placeholder on the second row.','Adding the partial products wrong: line them up.'],
  words:[['placeholder zero','a 0 that holds the ones place because you are multiplying by tens']],
  gen(R){const a=R.int(12,98),b=R.int(12,98),o=b%10,t=b-o;return{q:`${a} × ${b} = ?`,a:N('num',a*b),src:`${a}*${b}`,
    steps:[`Multiply by the ones: ${a} × ${o} = ${a*o}.`,`Multiply by the tens: ${a} × ${t} = ${a*t}.`,`Add: ${a*o} + ${a*t} = ${a*b}.`]}}});
card({id:'long-div',s:'A',t:'Long division with a one-digit divisor',g:[4,5],pre:['div-meaning','mult-facts'],cc:['4.NBT.B.6'],
  aka:['long division','division','remainder','divide big numbers','dmsb','does mcdonalds sell burgers'],see:['736 ÷ 4','4 ) 736','1,250 ÷ 6'],
  steps:['Divide: how many times does the divisor go into the first digit (or first two)?','Multiply: write that number on top and multiply it by the divisor.','Subtract, and bring down the next digit.','Repeat until no digits are left. What is left over is the remainder.'],
  mistakes:['Forgetting to write a 0 on top when the divisor does not go in.','A remainder bigger than the divisor: that means you can divide once more.','Skipping the bring-down step.'],
  words:[['remainder (R)','what is left over'],['divisor','the number you divide by']],
  gen(R){const d=R.int(2,9),nm=R.int(100,2999);return{q:`${comma(nm)} ÷ ${d} = ?`,a:N('rem',null,{q:Math.floor(nm/d),r:nm%d,d}),src:`${nm}/${d}`,steps:longDiv(nm,d)}}});
card({id:'long-div-2',s:'A',t:'Long division with a two-digit divisor',g:[5,6],pre:['long-div','rounding'],cc:['5.NBT.B.6','6.NS.B.2'],
  aka:['long division','divide by two digits','remainder','estimate quotient'],see:['864 ÷ 24','1,575 ÷ 35'],
  steps:['Round the divisor to estimate: 24 is about 20.','Divide, multiply, subtract and bring down, as with one digit.','If you subtract and get a negative, your guess was too big: try one less.','If what is left is bigger than the divisor, your guess was too small: try one more.'],
  mistakes:['Not checking the estimate before subtracting.','Losing track of place: write each digit of the answer above the right column.'],
  words:[['estimate','a quick close guess to start from']],
  gen(R){const d=R.int(12,49),q=R.int(12,99),r=R.int(0,d-1),nm=d*q+(R()<.5?0:r);return{q:`${comma(nm)} ÷ ${d} = ?`,a:N('rem',null,{q:Math.floor(nm/d),r:nm%d,d}),src:`${nm}/${d}`,steps:longDiv(nm,d)}}});
card({id:'order-ops',s:'A',t:'Order of operations (PEMDAS)',g:[5,7],cc:['5.OA.A.1','6.EE.A.2c','7.NS.A.3'],
  aka:['pemdas','bodmas','gems','order of operations','which first','brackets first'],see:['3 + 4 × 5','(8 − 2) × 3 + 6 ÷ 2','2 + 3^2 × 4'],
  steps:['Brackets (parentheses) first.','Then exponents (powers).','Then multiply and divide, left to right.','Then add and subtract, left to right.'],
  mistakes:['Going strictly left to right: in 3 + 4 × 5 you multiply first.','Thinking multiplication always comes before division: they share a level, so go left to right.'],
  words:[['expression','numbers and operations with no = sign'],['operation','+, −, × or ÷']],
  gen(R){const t=R.int(0,3),a=R.int(2,9),b=R.int(2,9),c=R.int(2,6),d=R.int(2,5);
    if(t===0)return{q:`${a} + ${b} × ${c} = ?`,a:N('num',a+b*c),src:`${a}+${b}*${c}`,steps:[`Multiply first: ${b} × ${c} = ${b*c}.`,`Then add: ${a} + ${b*c} = ${a+b*c}.`]};
    if(t===1){const e=d*R.int(1,5);return{q:`(${a} + ${b}) × ${c} − ${e} ÷ ${d} = ?`,a:N('num',(a+b)*c-e/d),src:`(${a}+${b})*${c}-${e}/${d}`,steps:[`Brackets: ${a} + ${b} = ${a+b}.`,`Multiply and divide: ${a+b} × ${c} = ${(a+b)*c} and ${e} ÷ ${d} = ${e/d}.`,`Subtract: ${(a+b)*c} − ${e/d} = ${(a+b)*c-e/d}.`]}}
    if(t===2)return{q:`${a} + ${b}^2 × ${c} = ?`,a:N('num',a+b*b*c),src:`${a}+${b}^2*${c}`,steps:[`Exponent: ${b}^2 = ${b*b}.`,`Multiply: ${b*b} × ${c} = ${b*b*c}.`,`Add: ${a} + ${b*b*c} = ${a+b*b*c}.`]};
    const x=c*d*R.int(1,3),e=Math.min(a,x/c*d);return{q:`${x} ÷ ${c} × ${d} − ${e} = ?`,a:N('num',x/c*d-e),src:`${x}/${c}*${d}-${e}`,steps:[`Multiply and divide left to right: ${x} ÷ ${c} = ${x/c}.`,`${x/c} × ${d} = ${x/c*d}.`,`Subtract: ${x/c*d} − ${e} = ${x/c*d-e}.`]}}});
card({id:'factors-multiples',s:'A',t:'Factors, multiples, prime and composite',g:[4,5],pre:['mult-facts'],cc:['4.OA.B.4'],
  aka:['factors','multiples','prime numbers','composite','factor pairs','divisible'],see:['List the factors of 36','Is 51 prime?'],
  steps:['Factors: start at 1 and test each number to see if it divides evenly. Write factor pairs: 1 × 36, 2 × 18, 3 × 12…','Stop when the pairs start to repeat.','Prime: exactly two factors, 1 and itself. Composite: more than two.','Multiples: skip count by the number (6, 12, 18, …).'],
  mistakes:['Forgetting 1 and the number itself.','Thinking every odd number is prime (9, 15, 21, 51 are not).','Mixing up factors (divide into it) and multiples (it divides into them).'],
  words:[['factor','a number that divides evenly into another'],['multiple','a number in the skip-count list'],['prime','only 1 and itself as factors']],
  gen(R){if(R()<.5){const x=R.pick([12,18,20,24,28,30,32,36,40,42,45,48]);const f=factors(x);const pairs=f.filter(a=>a*a<=x).map(a=>`${a} × ${x/a}`);
      return{q:`List all the factors of ${x}, separated by commas.`,a:N('set',f),src:'',steps:[`Factor pairs: ${pairs.join(', ')}.`,`Factors: ${f.join(', ')}.`]}}
    const x=R.pick([21,23,27,29,31,33,37,39,41,43,47,49,51,53,57,59,61,63,67,71,77,79,83,87,89,91,97]),p=isPrime(x),f=factors(x).filter(a=>a>1&&a<x);
    return{q:`Is ${x} prime or composite?`,a:N('choice',p?'prime':'composite',{opts:['prime','composite']}),src:'',steps:[p?`No number from 2 up to ${Math.floor(Math.sqrt(x))} divides ${x} evenly.`:`${f[0]} × ${x/f[0]} = ${x}.`,p?`${x} is prime.`:`${x} has more than two factors, so it is composite.`]}}});
card({id:'gcf-lcm',s:'A',t:'Greatest common factor and least common multiple',g:[6,6],pre:['factors-multiples'],cc:['6.NS.B.4'],
  aka:['gcf','gcd','lcm','greatest common factor','least common multiple','lowest common denominator','hcf'],see:['GCF of 24 and 36','LCM of 6 and 8'],
  steps:['GCF: list the factors of both numbers. The biggest one in both lists is the GCF.','LCM: list multiples of both numbers. The first one in both lists is the LCM.','Shortcut: LCM = (a × b) ÷ GCF.'],
  mistakes:['Mixing them up: GCF is at most the smaller number; LCM is at least the bigger one.','Stopping the multiples list too early.'],
  words:[['common','shared by both']],
  gen(R){const g=R.int(2,8),a=g*R.int(2,7);let b=g*R.int(2,7);if(b===a)b+=g;const G=gcd(a,b),L=lcm(a,b);
    return R()<.5?{q:`Find the greatest common factor of ${a} and ${b}.`,a:N('num',G),src:`${G}`,steps:[`Factors of ${a}: ${factors(a).join(', ')}.`,`Factors of ${b}: ${factors(b).join(', ')}.`,`The biggest in both is ${G}.`]}
      :{q:`Find the least common multiple of ${a} and ${b}.`,a:N('num',L),src:`${L}`,steps:[`Multiples of ${Math.max(a,b)}: ${[1,2,3,4,5].map(i=>i*Math.max(a,b)).join(', ')}, …`,`The first one that ${Math.min(a,b)} also divides is ${L}.`,`Check: (${a} × ${b}) ÷ ${G} = ${L}.`]}}});
card({id:'integers-add',s:'A',t:'Add and subtract negative numbers',g:[6,7],cc:['6.NS.C.5','7.NS.A.1'],
  aka:['negative numbers','integers','adding negatives','subtracting negatives','minus a negative','number line'],see:['−7 + 3','4 − (−6)','−5 − 8'],
  steps:['Subtracting? Change it to adding the opposite: 4 − (−6) = 4 + 6.','Same signs: add the sizes and keep the sign.','Different signs: subtract the smaller size from the bigger, and keep the sign of the bigger one.','Check on a number line: adding a positive moves right, adding a negative moves left.'],
  mistakes:['Thinking two negatives always make a positive when adding (−3 + −4 = −7).','Changing the sign of the first number instead of the second.'],
  words:[['integer','a whole number, positive, negative or zero'],['opposite','same size, other sign: 6 and −6']],
  gen(R){const a=R.nz(-15,15),b=R.nz(-15,15),sub=R()<.5,b2=sub?-b:b,v=a+b2;const s1=sub?[`Subtract ${paren(b)} means add its opposite: ${n(a)} + ${paren(b2)}.`]:[];
    const st=(a<0)===(b2<0)?`Same signs: ${Math.abs(a)} + ${Math.abs(b2)} = ${Math.abs(v)}, keep the ${a<0?'−':'+'} sign.`:`Different signs: ${Math.max(Math.abs(a),Math.abs(b2))} − ${Math.min(Math.abs(a),Math.abs(b2))} = ${Math.abs(v)}, keep the sign of the bigger one.`;
    return{q:`${n(a)} ${sub?'−':'+'} ${paren(b)} = ?`,a:N('num',v),src:`${a}${sub?'-':'+'}(${b})`,steps:[...s1,st,`Answer: ${n(v)}`]}}});
card({id:'integers-mult',s:'A',t:'Multiply and divide negative numbers',g:[7,7],pre:['integers-add'],cc:['7.NS.A.2'],
  aka:['negative times negative','integers','sign rules','multiplying negatives','dividing negatives'],see:['−6 × 4','−48 ÷ (−8)'],
  steps:['Multiply or divide the sizes as usual.','Same signs give a positive answer.','Different signs give a negative answer.','With many factors: an even number of negatives is positive, odd is negative.'],
  mistakes:['Using the adding rules (keep the sign of the bigger one) for multiplying.'],
  words:[['product','answer to ×'],['quotient','answer to ÷']],
  gen(R){const a=R.nz(-12,12),b=R.nz(-9,9),dv=R()<.5;const x=dv?a*b:a,y=b,v=dv?a:a*b;
    return{q:`${n(x)} ${dv?'÷':'×'} ${paren(y)} = ?`,a:N('num',v),src:`${x}${dv?'/':'*'}(${y})`,steps:[`Sizes: ${Math.abs(x)} ${dv?'÷':'×'} ${Math.abs(y)} = ${Math.abs(v)}.`,`${(x<0)===(y<0)?'Same signs: positive.':'Different signs: negative.'}`,`Answer: ${n(v)}`]}}});
card({id:'absolute-value',s:'A',t:'Absolute value',g:[6,7],pre:['integers-add'],cc:['6.NS.C.7'],
  aka:['absolute value','distance from zero','bars','modulus','| |'],see:['|−7|','|3 − 9|'],
  steps:['Absolute value is the distance from 0, so it is never negative.','Work out what is inside the bars first.','Then drop the minus sign if there is one.'],
  mistakes:['Taking the absolute value of each number before subtracting inside the bars.','Giving a negative answer.'],
  words:[['absolute value','how far a number is from 0']],
  gen(R){const a=R.int(-9,9),b=R.int(-9,9),v=Math.abs(a-b);return{q:`|${n(a)} − ${paren(b)}| = ?`,a:N('num',v),src:'',steps:[`Inside first: ${n(a)} − ${paren(b)} = ${n(a-b)}.`,`Distance from 0: ${v}.`]}}});
card({id:'exponents',s:'A',t:'Exponents and powers',g:[6,8],pre:['mult-facts'],cc:['6.EE.A.1','8.EE.A.1'],
  aka:['powers','squared','cubed','to the power of','exponent','index'],see:['3^4','(−2)^3','5^0'],
  steps:['The exponent says how many times to multiply the base by itself: 3^4 = 3 × 3 × 3 × 3.','Squared means ^2, cubed means ^3.','Anything (except 0) to the power 0 is 1.','A negative base in brackets: an even exponent gives a positive, odd gives a negative.'],
  mistakes:['Multiplying base × exponent (3^4 is not 12).','−2^2 is −4, but (−2)^2 is 4: the brackets matter.'],
  words:[['base','the number being multiplied'],['exponent','how many times']],
  gen(R){const t=R.int(0,2);if(t===2){const b=R.int(2,9);return{q:`${b}^0 = ?`,a:N('num',1),src:`${b}^0`,steps:['Any non-zero number to the power 0 is 1.']}}
    const b=t?-R.int(2,5):R.int(2,6),e=R.int(2,t?3:4),v=b**e;return{q:`${paren(b)}^${e} = ?`,a:N('num',v),src:`(${b})^${e}`,steps:[`${Array(e).fill(paren(b)).join(' × ')}`,`= ${n(v)}`]}}});
card({id:'square-roots',s:'A',t:'Square roots and perfect squares',g:[8,8],pre:['exponents'],cc:['8.EE.A.2','8.NS.A.2'],
  aka:['square root','sqrt','perfect squares','estimate a square root','radical','√'],see:['√144','√50 is between which two whole numbers?'],
  steps:['√n asks: what number times itself makes n?','Learn the perfect squares: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.','Not a perfect square? Find the perfect squares just below and above it to estimate.'],
  mistakes:['Dividing by 2 instead (√64 is 8, not 32).','Forgetting that x² = 49 has two answers, 7 and −7 (but √49 itself means 7).'],
  words:[['perfect square','a whole number times itself, like 49 = 7 × 7'],['radical sign (√)','the square root symbol']],
  gen(R){if(R()<.6){const r=R.int(2,15);return{q:`√${r*r} = ?`,a:N('num',r),src:`sqrt(${r*r})`,steps:[`${r} × ${r} = ${r*r}.`,`So √${r*r} = ${r}.`]}}
    const r=R.int(3,11),x=r*r+R.int(1,2*r);return{q:`√${x} is between ${r} and what whole number?`,a:N('num',r+1),src:`${r+1}`,steps:[`${r}² = ${r*r} and ${r+1}² = ${(r+1)**2}.`,`${r*r} < ${x} < ${(r+1)**2}, so √${x} is between ${r} and ${r+1}.`]}}});
card({id:'rational-irrational',s:'A',t:'Rational and irrational numbers',g:[8,8],pre:['square-roots'],cc:['8.NS.A.1','N-RN.B.3'],
  aka:['rational','irrational','pi','repeating decimals','real numbers','number system'],see:['Is √20 rational?','Is 0.333… rational?'],
  steps:['Rational: can be written as a fraction of whole numbers. Includes all integers, ending decimals and repeating decimals.','Irrational: a decimal that never ends and never repeats, like π or √2.','A square root is rational only if the number is a perfect square (or a fraction of perfect squares).'],
  mistakes:['Thinking every square root is irrational (√49 = 7 is rational).','Thinking a long decimal on a calculator is irrational: 1/7 repeats, so it is rational.'],
  words:[['rational','can be a fraction a/b'],['irrational','cannot be written as a fraction']],
  gen(R){const items=[['√49',1,'√49 = 7, a whole number.'],['√20',0,'20 is not a perfect square, so √20 never ends or repeats.'],['0.75',1,'0.75 = 3/4.'],['1/3',1,'It is already a fraction.'],['π',0,'π never ends or repeats.'],['√2',0,'2 is not a perfect square.'],['0.121212…',1,'It repeats, so it can be written as a fraction (4/33).'],['−8',1,'Integers are rational: −8 = −8/1.'],['√81',1,'√81 = 9.'],['√10',0,'10 is not a perfect square.']];
    const [x,r,why]=R.pick(items);return{q:`Is ${x} rational or irrational?`,a:N('choice',r?'rational':'irrational',{opts:['rational','irrational']}),src:'',steps:[why,`${x} is ${r?'rational':'irrational'}.`]}}});
card({id:'sci-notation',s:'A',t:'Scientific notation',g:[8,9],pre:['powers-of-10','exponents'],cc:['8.EE.A.3','8.EE.A.4'],
  aka:['scientific notation','standard form','powers of ten','big numbers','small numbers','e notation'],see:['Write 45,000 in scientific notation','3.2 × 10^-4'],
  steps:['Move the decimal point so there is one non-zero digit in front of it (a number from 1 up to 10).','Count how many places you moved it. That is the exponent.','Moved left (a big number): the exponent is positive. Moved right (a small number): it is negative.'],
  mistakes:['Writing 45 × 10^3: the first number must be less than 10.','Getting the sign of the exponent backwards for small numbers.'],
  words:[['coefficient','the number in front, from 1 up to 10']],
  gen(R){const m=R.int(11,99)/10,e=R.pick([3,4,5,6,-2,-3,-4]),v=m*10**e,std=e>0?comma(Math.round(v)):v.toFixed(-e+1).replace(/0+$/,'');
    if(R()<.5)return{q:`Write ${std} in scientific notation.`,a:N('sci',v),src:`${v}`,steps:[`Move the point to get ${m}.`,`It moved ${Math.abs(e)} places ${e>0?'left':'right'}, so the exponent is ${n(e)}.`,`${m} × 10^${n(e)}`]};
    return{q:`Write ${m} × 10^${n(e)} as a normal number.`,a:N('num',v),src:`${v}`,steps:[`Move the decimal point ${Math.abs(e)} places to the ${e>0?'right':'left'}.`,`Answer: ${std}`]}}});
card({id:'exponent-rules',s:'A',t:'Exponent rules',g:[8,9],pre:['exponents'],cc:['8.EE.A.1'],
  aka:['laws of exponents','product rule','power rule','quotient rule','negative exponents','zero exponent','index laws'],see:['x^3 · x^4','(x^2)^5','x^7 / x^2','(2x^3)^2'],
  steps:['Multiplying the same base: add the exponents. x^3 · x^4 = x^7.','Dividing the same base: subtract the exponents. x^7 / x^2 = x^5.','Power of a power: multiply the exponents. (x^2)^5 = x^10.','A power outside brackets applies to everything inside: (2x^3)^2 = 4x^6.','x^0 = 1, and x^−n = 1/x^n.'],
  mistakes:['Multiplying exponents when you should add (x^3 · x^4 is not x^12).','Forgetting to raise the number too: (2x^3)^2 is 4x^6, not 2x^6.'],
  words:[['base','the number or letter being raised'],['exponent','the small raised number']],
  gen(R){const t=R.int(0,4),a=R.int(2,6),b=R.int(2,6);
    if(t===0)return{q:`Simplify: x^${a} · x^${b}`,a:N('expr',`x^${a+b}`,{form:'mono'}),src:`x^${a}*x^${b}`,steps:['Same base, multiplying: add the exponents.',`${a} + ${b} = ${a+b}.`,`x^${a+b}`]};
    if(t===1)return{q:`Simplify: (x^${a})^${b}`,a:N('expr',`x^${a*b}`,{form:'mono'}),src:`(x^${a})^${b}`,steps:['Power of a power: multiply the exponents.',`${a} × ${b} = ${a*b}.`,`x^${a*b}`]};
    if(t===2){const hi=a+b;return{q:`Simplify: x^${hi} / x^${b}`,a:N('expr',`x^${a}`,{form:'mono'}),src:`x^${hi}/x^${b}`,steps:['Same base, dividing: subtract the exponents.',`${hi} − ${b} = ${a}.`,`x^${a}`]}}
    if(t===3){const c=R.int(2,4),e=R.int(2,4);return{q:`Simplify: (${c}x^${e})^2`,a:N('expr',`${c*c}x^${2*e}`,{form:'mono'}),src:`(${c}x^${e})^2`,steps:['The power applies to the number and to x.',`${c}^2 = ${c*c} and (x^${e})^2 = x^${2*e}.`,`${c*c}x^${2*e}`]}}
    return{q:`Write with a positive exponent: x^−${a}`,a:N('expr',`1/x^${a}`,{form:'mono'}),src:`x^(-${a})`,steps:['A negative exponent means 1 over the positive power.',`1/x^${a}`]}}});
card({id:'radicals-simplify',s:'A',t:'Simplify square roots',g:[9,9],pre:['square-roots','factors-multiples'],cc:['N-RN.A.2'],
  aka:['simplify radicals','simplest radical form','square root of 72','surds','radicals'],see:['√72','√50','3√12'],
  steps:['Find the biggest perfect square that divides the number: 72 = 36 × 2.','Split the root: √72 = √36 × √2.','Take the square root of the perfect square: 6√2.','Check that the number left under the root has no square factor.'],
  mistakes:['Using a smaller square (√72 = 2√18 is not finished).','Taking the root of both factors: √2 stays as √2.'],
  words:[['radicand','the number under the root sign']],
  gen(R){const o=R.int(2,7),r=R.pick([2,3,5,6,7,10]),x=o*o*r;return{q:`Simplify: √${x}`,a:N('expr',`${o}*sqrt(${r})`,{form:'radical'}),src:`sqrt(${x})`,steps:[`${x} = ${o*o} × ${r}, and ${o*o} is a perfect square.`,`√${x} = √${o*o} × √${r}.`,`= ${o}√${r}`]}}});

/* ================= F. Fractions, decimals and percents ================= */
const fs=(a,b)=>fr(a,b).replace('-','−');
card({id:'fraction-meaning',s:'F',t:'What a fraction means',g:[1,3],cc:['1.G.A.3','2.G.A.3','3.NF.A.1','3.NF.A.2'],
  aka:['fractions','halves','thirds','fourths','quarters','parts of a whole','numerator','denominator'],see:['3/8 of a pizza','What fraction is shaded?'],
  steps:['The bottom number (denominator) is how many equal parts the whole is cut into.','The top number (numerator) is how many of those parts you have.','The parts must be equal in size.','On a number line, split 0 to 1 into that many equal jumps and count.'],
  mistakes:['Swapping top and bottom.','Counting parts that are not equal in size.'],
  words:[['numerator','top number: parts you have'],['denominator','bottom number: equal parts in the whole']],
  gen(R){const d=R.pick([3,4,5,6,8,10,12]),k=R.int(1,d-1),th=R.pick(['pizza','chocolate bar','garden','ribbon']);
    return{q:`A ${th} is cut into ${d} equal parts. You take ${k}. What fraction did you take?`,a:N('num',k/d,{frac:true}),src:`${k}/${d}`,steps:[`The whole has ${d} equal parts: denominator ${d}.`,`You have ${k}: numerator ${k}.`,`${k}/${d}`]}}});
card({id:'equivalent-fractions',s:'F',t:'Equivalent fractions',g:[3,4],pre:['fraction-meaning'],cc:['3.NF.A.3','4.NF.A.1'],
  aka:['equal fractions','same fraction','scale up a fraction','multiply top and bottom'],see:['2/3 = ?/12','3/4 = 9/?'],
  steps:['Find what the denominator was multiplied by: 3 × 4 = 12.','Multiply the numerator by the same number: 2 × 4 = 8.','So 2/3 = 8/12. Same amount, cut into more pieces.'],
  mistakes:['Adding the same number to top and bottom (2/3 is not 6/7).','Multiplying only the bottom.'],
  words:[['equivalent','equal in value']],
  gen(R){const d=R.int(2,9),a=R.int(1,d-1),k=R.int(2,6);return{q:`${a}/${d} = ?/${d*k}`,a:N('num',a*k),src:`${a}*${k}`,steps:[`${d} × ${k} = ${d*k}, so the bottom was multiplied by ${k}.`,`Do the same to the top: ${a} × ${k} = ${a*k}.`,`${a}/${d} = ${a*k}/${d*k}`]}}});
card({id:'simplify-fractions',s:'F',t:'Simplify (reduce) a fraction',g:[4,6],pre:['equivalent-fractions','gcf-lcm'],cc:['4.NF.A.1'],
  aka:['reduce','lowest terms','simplest form','simplify fractions','cancel'],see:['18/24','Write 12/16 in simplest form'],
  steps:['Find the greatest common factor (GCF) of the top and bottom.','Divide both by it.','Check: if top and bottom still share a factor, divide again.'],
  mistakes:['Dividing the top and bottom by different numbers.','Stopping too early (6/8 can still become 3/4).'],
  words:[['simplest form','top and bottom share no factor except 1']],
  gen(R){let a,d;do{d=R.int(4,24);a=R.int(2,d-1)}while(gcd(a,d)===1);const g=gcd(a,d);return{q:`Write ${a}/${d} in simplest form.`,a:N('num',a/d,{frac:true,simplest:true}),src:`${a}/${d}`,steps:[`GCF of ${a} and ${d} is ${g}.`,`${a} ÷ ${g} = ${a/g} and ${d} ÷ ${g} = ${d/g}.`,`${fs(a,d)}`]}}});
card({id:'compare-fractions',s:'F',t:'Compare fractions',g:[3,4],pre:['equivalent-fractions'],cc:['3.NF.A.3d','4.NF.A.2'],
  aka:['which fraction is bigger','greater fraction','order fractions','compare fractions'],see:['3/5 ? 2/3','5/8 ? 7/12'],
  steps:['Same denominator: the bigger numerator is bigger.','Same numerator: the smaller denominator is bigger (bigger pieces).','Otherwise, rewrite both with a common denominator, or cross-multiply: compare a × d with c × b for a/b and c/d.'],
  mistakes:['Thinking a bigger denominator means a bigger fraction.','Comparing only the numerators when denominators differ.'],
  words:[['common denominator','the same bottom number for both']],
  gen(R){let a,b,c,d;do{b=R.int(3,12);d=R.int(3,12);a=R.int(1,b-1);c=R.int(1,d-1)}while(b===d);const l=a*d,r=c*b,s=l>r?'>':l<r?'<':'=';
    return{q:`${a}/${b} ? ${c}/${d}`,a:N('choice',s,{opts:['<','>','=']}),src:'',steps:[`Cross-multiply: ${a} × ${d} = ${l} and ${c} × ${b} = ${r}.`,`${l} ${s} ${r}, so ${a}/${b} ${s} ${c}/${d}.`]}}});
card({id:'mixed-numbers',s:'F',t:'Mixed numbers and improper fractions',g:[4,5],pre:['fraction-meaning','div-meaning'],cc:['4.NF.B.3b','5.NF.B.3'],
  aka:['mixed numbers','improper fractions','top heavy','convert mixed number','whole and fraction'],see:['Write 17/5 as a mixed number','Write 2 3/4 as an improper fraction'],
  steps:['Improper to mixed: divide top by bottom. The quotient is the whole number, the remainder is the new top, and the bottom stays.','Mixed to improper: whole number × bottom, plus the top. Put that over the same bottom.'],
  mistakes:['Changing the denominator.','Forgetting to add the numerator when going from mixed to improper.'],
  words:[['improper fraction','top is bigger than or equal to the bottom'],['mixed number','a whole number and a fraction, like 3 2/5']],
  gen(R){const d=R.int(2,9),w=R.int(1,6),k=R.int(1,d-1),top=w*d+k;
    if(R()<.5)return{q:`Write ${top}/${d} as a mixed number.`,a:N('num',top/d,{form:'mixed'}),src:`${top}/${d}`,steps:[`${top} ÷ ${d} = ${w} R ${k}.`,`${w} wholes and ${k}/${d} left.`,`${w} ${k}/${d}`]};
    return{q:`Write ${w} ${k}/${d} as an improper fraction.`,a:N('num',top/d,{form:'improper'}),src:`${w}+${k}/${d}`,steps:[`${w} × ${d} = ${w*d}.`,`${w*d} + ${k} = ${top}.`,`${top}/${d}`]}}});
card({id:'add-like',s:'F',t:'Add and subtract fractions with the same denominator',g:[3,4],pre:['fraction-meaning'],cc:['4.NF.B.3a','4.NF.B.3d'],
  aka:['adding fractions','subtracting fractions','like denominators','same bottom'],see:['3/8 + 2/8','7/10 − 4/10'],
  steps:['Keep the denominator the same.','Add or subtract the numerators.','Simplify if you can.'],
  mistakes:['Adding the denominators too (3/8 + 2/8 is not 5/16).'],
  words:[['like denominators','the same bottom number']],
  gen(R){const d=R.int(4,12),a=R.int(1,d-1),b=R.int(1,d-1),sub=R()<.5&&a!==b,x=sub?Math.max(a,b):a,y=sub?Math.min(a,b):b,v=sub?x-y:x+y;
    return{q:`${x}/${d} ${sub?'−':'+'} ${y}/${d} = ?`,a:N('num',v/d),src:`${x}/${d}${sub?'-':'+'}${y}/${d}`,steps:['Same denominator, so keep it.',`${x} ${sub?'−':'+'} ${y} = ${v}.`,`${v}/${d}${gcd(v,d)>1||v>=d?' = '+mixed(v,d):''}`]}}});
card({id:'add-unlike',s:'F',t:'Add and subtract fractions with different denominators',g:[5,6],pre:['add-like','equivalent-fractions','gcf-lcm'],cc:['5.NF.A.1','5.NF.A.2'],
  aka:['adding fractions','unlike denominators','common denominator','lcd','different bottoms'],see:['2/3 + 1/4','5/6 − 3/8'],
  steps:['Find a common denominator: the least common multiple of the bottoms.','Rewrite each fraction with that denominator (multiply top and bottom by the same number).','Add or subtract the numerators.','Simplify the answer.'],
  mistakes:['Adding tops and bottoms straight across.','Changing the denominator but not the numerator.'],
  words:[['least common denominator','the smallest number both bottoms divide into']],
  gen(R){let b,d;do{b=R.int(2,10);d=R.int(2,10)}while(b===d);const a=R.int(1,b-1),c=R.int(1,d-1),L=lcm(b,d),A=a*L/b,Cc=c*L/d,sub=R()<.5&&A>Cc,v=sub?A-Cc:A+Cc;
    return{q:`${a}/${b} ${sub?'−':'+'} ${c}/${d} = ?`,a:N('num',v/L,{simplest:true}),src:`${a}/${b}${sub?'-':'+'}${c}/${d}`,steps:[`Common denominator: LCM of ${b} and ${d} is ${L}.`,`${b===L?`${a}/${b} already has ${L} on the bottom`:`${a}/${b} = ${A}/${L}`} and ${d===L?`${c}/${d} already has ${L} on the bottom`:`${c}/${d} = ${Cc}/${L}`}.`,`${A} ${sub?'−':'+'} ${Cc} = ${v}, so ${v}/${L}.`,gcd(v,L)===1&&v<L?`${v}/${L} is already in simplest form.`:`Simplified: ${mixed(v,L)}`]}}});
card({id:'add-mixed',s:'F',t:'Add and subtract mixed numbers',g:[5,6],pre:['add-unlike','mixed-numbers'],cc:['4.NF.B.3c','5.NF.A.1'],
  aka:['mixed numbers','adding mixed numbers','subtracting mixed numbers','borrowing with fractions'],see:['2 1/3 + 1 3/4','5 1/4 − 2 2/3'],
  steps:['Easiest way: turn each mixed number into an improper fraction.','Use a common denominator, then add or subtract the numerators.','Turn the answer back into a mixed number and simplify.'],
  mistakes:['Subtracting the smaller fraction from the bigger one when the order is the other way round.','Forgetting the whole numbers.'],
  words:[['regroup','borrow 1 whole as a fraction, like 1 = 4/4']],
  gen(R){const b=R.pick([2,3,4,6]),d=R.pick([3,4,5,8]),w1=R.int(2,6),w2=R.int(1,w1-1),a=R.int(1,b-1),c=R.int(1,d-1),sub=R()<.5,L=lcm(b,d),P=(w1*b+a)*L/b,Q=(w2*d+c)*L/d,v=sub?P-Q:P+Q;
    return{q:`${w1} ${a}/${b} ${sub?'−':'+'} ${w2} ${c}/${d} = ?`,a:N('num',v/L,{simplest:true}),src:`(${w1}+${a}/${b})${sub?'-':'+'}(${w2}+${c}/${d})`,steps:[`As improper fractions: ${w1*b+a}/${b} and ${w2*d+c}/${d}.`,`Common denominator ${L}: ${P}/${L} ${sub?'−':'+'} ${Q}/${L}.`,`= ${v}/${L}`+(mixed(v,L)!==`${v}/${L}`?` = ${mixed(v,L)}`:'')]}}});
card({id:'mult-fractions',s:'F',t:'Multiply fractions',g:[4,6],pre:['simplify-fractions'],cc:['4.NF.B.4','5.NF.B.4','5.NF.B.6'],
  aka:['multiplying fractions','fraction times fraction','fraction of a number','times a fraction','of'],see:['2/3 × 3/5','3/4 × 12','1/2 of 3/4'],
  steps:['Multiply the tops together.','Multiply the bottoms together.','Simplify. (You can also cancel common factors before multiplying.)','A whole number is a fraction over 1: 12 = 12/1. "Of" means multiply.'],
  mistakes:['Finding a common denominator first: you do not need one to multiply.','Multiplying a whole number by both the top and the bottom.'],
  words:[['of','times, as in 1/2 of 6 = 3']],
  gen(R){const b=R.int(2,9),a=R.int(1,b-1);if(R()<.4){const w=b*R.int(1,5);return{q:`${a}/${b} × ${w} = ?`,a:N('num',a*w/b),src:`${a}/${b}*${w}`,steps:[`${w} = ${w}/1.`,`${a} × ${w} = ${a*w} and ${b} × 1 = ${b}.`,`${a*w}/${b} = ${mixed(a*w,b)}`]}}
    const d=R.int(2,9),c=R.int(1,d-1);return{q:`${a}/${b} × ${c}/${d} = ?`,a:N('num',a*c/(b*d),{simplest:true}),src:`${a}/${b}*${c}/${d}`,steps:[`Tops: ${a} × ${c} = ${a*c}.`,`Bottoms: ${b} × ${d} = ${b*d}.`,gcd(a*c,b*d)===1?`${a*c}/${b*d} is already in simplest form.`:`${a*c}/${b*d} = ${fs(a*c,b*d)}`]}}});
card({id:'div-fractions',s:'F',t:'Divide fractions (keep, change, flip)',g:[6,6],pre:['mult-fractions'],cc:['5.NF.B.7','6.NS.A.1'],
  aka:['dividing fractions','keep change flip','kcf','reciprocal','invert and multiply','fraction divided by fraction'],see:['3/4 ÷ 2/5','6 ÷ 2/3','2/3 ÷ 4','2 1/4 ÷ 3/8'],
  steps:['If there is a mixed number or a whole number, change it to a fraction first (2 1/4 = 9/4, 6 = 6/1).','Keep the first fraction.','Change ÷ to ×.','Flip the second fraction (use its reciprocal).','Multiply and simplify. Change an improper answer back to a mixed number if asked.'],
  mistakes:['Flipping the first fraction instead of the second.','Forgetting to change ÷ to ×.','Flipping a mixed number without changing it to an improper fraction first.'],
  words:[['reciprocal','a fraction flipped: the reciprocal of 2/5 is 5/2']],
  gen(R){const b=R.int(2,9),a=R.int(1,b-1),d=R.int(2,9),c=R.int(1,d-1);return{q:`${a}/${b} ÷ ${c}/${d} = ?`,a:N('num',a*d/(b*c),{simplest:true}),src:`(${a}/${b})/(${c}/${d})`,
    steps:[`Keep ${a}/${b}, change ÷ to ×, flip ${c}/${d} to ${d}/${c}.`,`${a}/${b} × ${d}/${c} = ${a*d}/${b*c}.`,`= ${mixed(a*d,b*c)}`]}}});
card({id:'decimals-place',s:'F',t:'Decimal place value, comparing and rounding',g:[4,5],pre:['place-value'],cc:['4.NF.C.6','4.NF.C.7','5.NBT.A.3','5.NBT.A.4'],
  aka:['decimals','tenths','hundredths','round decimals','compare decimals','decimal point'],see:['Round 3.476 to the nearest tenth','0.7 ? 0.65'],
  steps:['After the point: tenths, hundredths, thousandths.','To compare, give both the same number of decimal places (0.7 = 0.70), then compare like whole numbers.','To round, look at the digit just right of the place you want: 5 or more rounds up.'],
  mistakes:['Thinking 0.65 > 0.7 because 65 > 7.','Keeping extra digits after rounding.'],
  words:[['tenth','1 of 10 equal parts, 0.1'],['hundredth','1 of 100 equal parts, 0.01']],
  gen(R){const x=R.int(1001,9999)/1000,p=R.pick([1,2]),v=Math.round(x*10**p)/10**p;return{q:`Round ${x} to the nearest ${p===1?'tenth':'hundredth'}.`,a:N('num',v),src:`${v}`,
    steps:[`Look at the ${p===1?'hundredths':'thousandths'} digit: ${String(x.toFixed(3))[2+p]}.`,`${+String(x.toFixed(3))[2+p]>=5?'5 or more: round up.':'4 or less: keep it.'}`,`Answer: ${v.toFixed(p)}`]}}});
card({id:'add-decimals',s:'F',t:'Add and subtract decimals',g:[5,6],pre:['decimals-place','add-regroup'],cc:['5.NBT.B.7','6.NS.B.3'],
  aka:['adding decimals','subtracting decimals','line up the decimal point','money'],see:['3.75 + 12.6','10 − 4.35'],
  steps:['Line up the decimal points.','Fill empty places with zeros so both have the same number of decimal places.','Add or subtract like whole numbers.','Put the decimal point straight down in the answer.'],
  mistakes:['Lining up the last digits instead of the points.','Forgetting that 10 is 10.00.'],
  words:[['decimal places','digits after the point']],
  gen(R){const a=R.int(100,2000)/100,b=R.int(10,900)/(R()<.5?10:100),sub=R()<.5&&a>b,v=Math.round((sub?a-b:a+b)*100)/100,dp=Math.max(String(a).split('.')[1]?.length||0,String(b).split('.')[1]?.length||0);
    return{q:`${a} ${sub?'−':'+'} ${b} = ?`,a:N('num',v),src:`${a}${sub?'-':'+'}${b}`,steps:[`Line up the points: ${a.toFixed(dp)} and ${b.toFixed(dp)}.`,`${sub?'Subtract':'Add'} column by column.`,`Answer: ${v}`]}}});
card({id:'mult-decimals',s:'F',t:'Multiply decimals',g:[5,6],pre:['mult-2digit','decimals-place'],cc:['5.NBT.B.7','6.NS.B.3'],
  aka:['multiplying decimals','decimal times decimal','count decimal places'],see:['2.4 × 0.35','1.5 × 6'],
  steps:['Ignore the points and multiply as whole numbers.','Count the decimal places in both numbers together.','Put the point in the answer so it has that many decimal places.'],
  mistakes:['Lining up the decimal points as in adding.','Counting places in only one of the numbers.'],
  words:[['decimal places','digits after the point']],
  gen(R){const a=R.int(11,99)/10,b=R.int(2,99)/(R()<.5?10:100),da=1,db=String(b).split('.')[1]?.length||0,v=Math.round(a*b*1e4)/1e4,A=Math.round(a*10),B=Math.round(b*10**db);
    return{q:`${a} × ${b} = ?`,a:N('num',v),src:`${a}*${b}`,steps:[`Without points: ${A} × ${B} = ${A*B}.`,`Decimal places: ${da} + ${db} = ${da+db}.`,`Answer: ${v}`]}}});
card({id:'div-decimals',s:'F',t:'Divide decimals',g:[5,6],pre:['long-div','powers-of-10'],cc:['5.NBT.B.7','6.NS.B.3'],
  aka:['dividing decimals','decimal division','divide by a decimal','move the decimal point'],see:['7.2 ÷ 0.3','4.56 ÷ 6'],
  steps:['If you divide by a decimal, move its point right until it is a whole number.','Move the point in the number being divided the same number of places.','Divide as usual. Put the point in the answer straight above the point inside.'],
  mistakes:['Moving the point in only one number.','Forgetting to place the decimal point in the answer.'],
  words:[['divisor','the number you divide by']],
  gen(R){const q=R.int(2,40),d=R.int(2,9)/(R()<.5?10:1),x=Math.round(q*d*100)/100,qq=x/d,k=Number.isInteger(d)?0:1;
    return{q:`${x} ÷ ${d} = ?`,a:N('num',qq),src:`${x}/${d}`,steps:[k?`Move both points 1 place: ${x} ÷ ${d} becomes ${Math.round(x*10*100)/100} ÷ ${d*10}.`:`The divisor ${d} is already whole.`,`Divide: ${k?Math.round(x*1000)/100:x} ÷ ${k?d*10:d} = ${num(qq)}.`]}}});
card({id:'frac-dec-pct',s:'F',t:'Convert fractions, decimals and percents',g:[6,7],pre:['decimals-place','simplify-fractions'],cc:['6.RP.A.3c','7.NS.A.2d'],
  aka:['fraction to decimal','decimal to percent','percent to fraction','convert','percentage'],see:['3/8 as a decimal','0.45 as a percent','35% as a fraction'],
  steps:['Fraction to decimal: divide the top by the bottom.','Decimal to percent: multiply by 100 (move the point 2 places right) and add %.','Percent to fraction: put it over 100 and simplify.','Percent to decimal: divide by 100 (move the point 2 places left).'],
  mistakes:['Moving the point the wrong way between decimals and percents.','Writing 0.5% for one half (it is 50%).'],
  words:[['percent','out of 100']],
  gen(R){const t=R.int(0,2);if(t===0){const d=R.pick([2,4,5,8,10,20,25]),a=R.int(1,d-1);return{q:`Write ${a}/${d} as a decimal.`,a:N('num',a/d),src:`${a}/${d}`,steps:[`Divide: ${a} ÷ ${d}.`,`= ${num(a/d)}`]}}
    if(t===1){const x=R.int(1,199)/100;return{q:`Write ${x} as a percent.`,a:N('num',Math.round(x*100*100)/100,{pct:true}),src:`${x}*100`,steps:['Multiply by 100: move the point 2 places right.',`${num(Math.round(x*10000)/100)}%`]}}
    const p=R.pick([5,8,12,15,20,24,25,35,40,45,60,75,80]);return{q:`Write ${p}% as a fraction in simplest form.`,a:N('num',p/100,{frac:true,simplest:true}),src:`${p}/100`,steps:[`${p}% = ${p}/100.`,`Simplify: ${fs(p,100)}`]}}});
card({id:'percent-of',s:'F',t:'Find a percent of a number',g:[6,7],pre:['frac-dec-pct'],cc:['6.RP.A.3c'],
  aka:['percent of','percentage of','what is 20% of','find the part'],see:['What is 35% of 80?','15% of 60'],
  steps:['Change the percent to a decimal: 35% = 0.35.','Multiply it by the number: 0.35 × 80 = 28.','Mental shortcut: 10% is the number ÷ 10; build other percents from it.'],
  mistakes:['Multiplying by 35 instead of 0.35.','Dividing instead of multiplying.'],
  words:[['percent','per hundred']],
  gen(R){const p=R.pick([5,10,15,20,25,30,40,50,60,75]),x=R.int(2,30)*4;return{q:`What is ${p}% of ${x}?`,a:N('num',p*x/100),src:`${p}/100*${x}`,steps:[`${p}% = ${p/100}.`,`${p/100} × ${x} = ${num(p*x/100)}.`]}}});
card({id:'find-percent',s:'F',t:'What percent is one number of another?',g:[6,7],pre:['frac-dec-pct'],cc:['6.RP.A.3c'],
  aka:['what percent','percentage','find the percent','score as a percent','out of'],see:['12 is what percent of 48?','You got 18 out of 24. What percent?'],
  steps:['Write it as a fraction: part over whole (12/48).','Divide to get a decimal (0.25).','Multiply by 100 to get the percent (25%).'],
  mistakes:['Putting the whole on top.','Forgetting to multiply by 100.'],
  words:[['part','the piece'],['whole','the total, usually after "of"']],
  gen(R){const w=R.pick([20,25,40,50,80,200]),p=R.pick([5,10,15,20,25,30,40,60,75,80]),k=p*w/100;return{q:`${num(k)} is what percent of ${w}?`,a:N('num',p,{pct:true}),src:`${k}/${w}*100`,steps:[`Part over whole: ${num(k)}/${w}.`,`= ${p/100}.`,`× 100 = ${p}%.`]}}});
card({id:'find-whole',s:'F',t:'Find the whole from a percent',g:[6,7],pre:['find-percent'],cc:['6.RP.A.3c'],
  aka:['percent of what','find the whole','find the original','reverse percent'],see:['30% of what number is 12?','12 is 30% of what?'],
  steps:['Write the percent as a decimal: 30% = 0.3.','Divide the part by it: 12 ÷ 0.3 = 40.','Check: 30% of 40 = 12.'],
  mistakes:['Multiplying 12 by 0.3 instead of dividing.'],
  words:[['whole','the full amount, 100%']],
  gen(R){const p=R.pick([10,20,25,40,50,75]),w=R.int(2,20)*4,k=p*w/100;return{q:`${num(k)} is ${p}% of what number?`,a:N('num',w),src:`${k}/(${p}/100)`,steps:[`${p}% = ${p/100}.`,`${num(k)} ÷ ${p/100} = ${w}.`,`Check: ${p}% of ${w} = ${num(k)}.`]}}});
card({id:'percent-change',s:'F',t:'Percent increase and decrease',g:[7,7],pre:['find-percent'],cc:['7.RP.A.3'],
  aka:['percent change','percent increase','percent decrease','went up by','went down by','growth'],see:['A price goes from $40 to $50. Percent increase?','Down from 80 to 60'],
  steps:['Find the change: new − old.','Divide the change by the old (original) amount.','Multiply by 100. Positive is an increase, negative a decrease.'],
  mistakes:['Dividing by the new amount instead of the old one.'],
  words:[['original','the starting amount']],
  gen(R){const o=R.pick([20,40,50,80,120,200]),p=R.pick([10,20,25,30,50,75]),up=R()<.5,nw=o*(1+(up?p:-p)/100);return{q:`A value changes from ${o} to ${num(nw)}. What is the percent ${up?'increase':'decrease'}?`,a:N('num',p,{pct:true}),src:`${Math.abs(nw-o)}/${o}*100`,
    steps:[`Change: ${num(nw)} − ${o} = ${num(nw-o)}.`,`${up?'':'It went down by '+num(o-nw)+'. '}Divide by the original: ${num(Math.abs(nw-o))} ÷ ${o} = ${p/100}.`,`× 100 = ${p}% ${up?'increase':'decrease'}.`]}}});
card({id:'discount-tax',s:'F',t:'Sale prices, tax and tips',g:[7,7],pre:['percent-of'],cc:['7.RP.A.3'],
  aka:['discount','sale price','sales tax','tip','markup','percent off'],see:['$60 shirt, 25% off','$40 meal plus 15% tip'],
  steps:['Find the percent of the price (percent × price).','Discount: subtract it from the price.','Tax, tip or markup: add it to the price.','Shortcut: 25% off means you pay 75%, so multiply by 0.75.'],
  mistakes:['Giving the discount amount instead of the sale price.','Adding a discount instead of subtracting it.'],
  words:[['discount','money taken off'],['markup','money added on']],
  gen(R){const pr=R.pick([20,24,36,40,48,60,80,120]),p=R.pick([10,15,20,25,30]),off=R()<.5,amt=pr*p/100,v=off?pr-amt:pr+amt;
    return{q:off?`A $${pr} jacket is ${p}% off. What is the sale price?`:`A meal costs $${pr}. You add a ${p}% tip. What is the total?`,a:N('num',v),src:`${pr}${off?'-':'+'}${pr}*${p}/100`,
      steps:[`${p}% of ${pr} = ${num(amt)}.`,off?`${pr} − ${num(amt)} = ${num(v)}.`:`${pr} + ${num(amt)} = ${num(v)}.`,`$${v.toFixed(2)}`]}}});
card({id:'simple-interest',s:'F',t:'Simple interest',g:[7,8],pre:['percent-of'],cc:['7.RP.A.3'],
  aka:['interest','i = prt','savings','loan','principal','rate'],see:['$500 at 4% for 3 years'],
  steps:['Use I = P × r × t.','P is the starting money, r the yearly rate as a decimal, t the time in years.','Total in the account = P + I.'],
  mistakes:['Using 4 instead of 0.04 for the rate.','Using months as years: 6 months is 0.5 years.'],
  words:[['principal','the money you start with'],['interest','extra money paid for borrowing or saving']],
  gen(R){const P=R.pick([200,300,500,800,1000,1500]),r=R.pick([2,3,4,5,6]),t=R.int(2,5),I=P*r/100*t;return{q:`How much simple interest does $${P} earn at ${r}% per year for ${t} years?`,a:N('num',I),src:`${P}*${r}/100*${t}`,
    steps:[`I = P × r × t = ${P} × ${r/100} × ${t}.`,`= ${num(I)}`,`$${num(I)} interest.`]}}});
/* ================= R. Ratios and proportions ================= */
card({id:'compare-groups',s:'R',t:'How many more? How many fewer?',g:[0,2],pre:['sub-count-up'],cc:['K.CC.C.6','1.OA.A.1','2.OA.A.1'],
  aka:['how many more','how many fewer','compare','difference','more than','less than'],see:['Sam has 12, Ava has 7. How many more does Sam have?'],
  steps:['Find the two amounts.','Line them up (or draw two rows) to compare.','Subtract the smaller from the bigger. That is how many more (or fewer).'],
  mistakes:['Adding because the question says "more".'],
  words:[['difference','how far apart two numbers are']],
  gen(R){const a=R.int(8,20),b=R.int(2,a-1);return{q:`Sam has ${a} stickers. Ava has ${b}. How many more stickers does Sam have?`,a:N('num',a-b),src:`${a}-${b}`,steps:[`Compare ${a} and ${b}.`,`${a} − ${b} = ${a-b}.`,`Sam has ${a-b} more.`]}}});
card({id:'patterns-tables',s:'R',t:'Number patterns and input-output tables',g:[3,6],pre:['mult-facts'],cc:['3.OA.D.9','4.OA.C.5','5.OA.B.3','6.EE.C.9'],
  aka:['input output','function table','in and out','rule','pattern','what comes next'],see:['In 1 → 5, 2 → 8, 3 → 11, 4 → ?'],
  steps:['See how much the output changes when the input goes up by 1. That is the multiply part of the rule.','Check what you add or subtract to finish the rule (try it on the first pair).','Test the rule on every pair, then use it on the new input.','The input is the independent variable; the output depends on it (the dependent variable).'],
  mistakes:['Only looking at the outputs and missing the link to the inputs.','Testing the rule on one pair only.'],
  words:[['rule','what you do to the input to get the output']],
  gen(R){const m=R.int(2,6),b=R.int(-2,6),rows=[1,2,3].map(x=>`${x} → ${x*m+b}`),x=R.int(5,10);
    return{q:`Input → output: ${rows.join(', ')}. What is the output for ${x}?`,a:N('num',m*x+b),src:`${m}*${x}+(${b})`,steps:[`Each step up in input adds ${m} to the output: multiply by ${m}.`,`1 × ${m} = ${m}, and the output is ${m+b}, so ${b<0?'subtract '+(-b):'add '+b}.`,`Rule: × ${m}${b<0?' − '+(-b):' + '+b}.`,`${x} × ${m}${b<0?' − '+(-b):' + '+b} = ${m*x+b}`]}}});
card({id:'ratio-meaning',s:'R',t:'What a ratio is',g:[6,6],cc:['6.RP.A.1'],
  aka:['ratio','ratios','to','colon','part to part','part to whole'],see:['4 cats and 6 dogs: ratio of cats to dogs','3:5','3 to 5'],
  steps:['A ratio compares two amounts in order: cats to dogs is cats first.','Write it as 4:6, 4 to 6, or 4/6.','Simplify like a fraction: divide both by their GCF (4:6 = 2:3).','Part to whole: compare a part to the total (cats to all animals = 4:10).'],
  mistakes:['Writing the amounts in the wrong order.','Mixing up part to part with part to whole.'],
  words:[['ratio','a comparison of two amounts'],['part to whole','one group compared with the total']],
  gen(R){const k=R.int(2,4),a=k*R.int(1,5);let b=k*R.int(1,5);if(b===a)b+=k;const g=gcd(a,b),w=R()<.3;const x=a,y=w?a+b:b;const G=gcd(x,y);
    return{q:`There are ${a} cats and ${b} dogs. What is the ratio of cats to ${w?'all the animals':'dogs'}, in simplest form?`,a:N('num',x/y,{ratio:true,simplest:true}),src:`${x}/${y}`,steps:[w?`All the animals: ${a} + ${b} = ${a+b}, so cats to all is ${a}:${a+b}.`:`Cats first, then dogs: ${a}:${b}.`,`Divide both by ${G}.`,`${x/G}:${y/G}`]}}});
card({id:'equivalent-ratios',s:'R',t:'Equivalent ratios and ratio tables',g:[6,6],pre:['ratio-meaning'],cc:['6.RP.A.3a'],
  aka:['ratio table','equivalent ratios','scale up','double number line','same ratio'],see:['3:5 = 12:?','2 cups flour for 3 eggs; 8 cups for ? eggs'],
  steps:['Find what one part of the ratio was multiplied by (3 × 4 = 12).','Multiply the other part by the same number (5 × 4 = 20).','In a ratio table, every column is the first column times something.'],
  mistakes:['Adding the same amount to both parts instead of multiplying.'],
  words:[['equivalent ratios','ratios that simplify to the same thing']],
  gen(R){const a=R.int(2,7),b=R.int(2,9),k=R.int(2,8);return{q:`${a}:${b} = ${a*k}:?`,a:N('num',b*k),src:`${b}*${k}`,steps:[`${a} × ${k} = ${a*k}.`,`Do the same to ${b}: ${b} × ${k} = ${b*k}.`,`${a}:${b} = ${a*k}:${b*k}`]}}});
card({id:'unit-rate',s:'R',t:'Unit rate and best buy',g:[6,7],pre:['equivalent-ratios','div-decimals'],cc:['6.RP.A.2','6.RP.A.3b','7.RP.A.1'],
  aka:['unit rate','per','price per','miles per hour','best buy','unit price','rate'],see:['$4.50 for 3 pounds','150 miles in 3 hours'],
  steps:['A unit rate is "per 1": how much for one item, one hour, one pound.','Divide the first amount by the second: $4.50 ÷ 3 = $1.50 per pound.','To find the best buy, compare unit prices: lower is cheaper.'],
  mistakes:['Dividing the wrong way round (3 ÷ 4.50).'],
  words:[['per','for each one'],['rate','a ratio of two different units']],
  gen(R){const u=R.pick([2,3,4,5,6,8]),r=R.int(3,40)/(R()<.5?1:4);const tot=Math.round(u*r*100)/100;if(R()<.5)return{q:`${u} pounds of apples cost $${tot.toFixed(2)}. What is the price per pound?`,a:N('num',r),src:`${tot}/${u}`,steps:[`Per pound means divide by the pounds.`,`${tot.toFixed(2)} ÷ ${u} = ${r.toFixed(2)}.`,`$${r.toFixed(2)} per pound`]};
    const mi=R.int(30,70)*u;return{q:`A car goes ${mi} miles in ${u} hours. What is its speed in miles per hour?`,a:N('num',mi/u),src:`${mi}/${u}`,steps:[`Miles per hour: miles ÷ hours.`,`${mi} ÷ ${u} = ${mi/u}.`,`${mi/u} miles per hour`]}}});
card({id:'proportion-missing',s:'R',t:'Solve a proportion (missing value)',g:[6,7],pre:['equivalent-ratios'],cc:['6.RP.A.3','7.RP.A.2','7.RP.A.3'],
  aka:['proportion','cross multiply','cross multiplication','missing value','solve for x','ratios','a is to b as c is to'],see:['3/5 = x/20','2/7 = 8/x','3 is to 5 as ? is to 20'],
  methods:[{n:'Scale factor (ratio table)',steps:['Find the two numbers that are in the same position (both bottoms or both tops).','Work out what one was multiplied by to get the other.','Multiply the other number by the same amount.']},
    {n:'Cross-multiply',steps:['Multiply diagonally: for a/b = x/d, a × d = b × x.','Divide both sides by the number next to x.','Check: put x back in and see if both fractions are equal.']}],
  mistakes:['Multiplying straight across instead of diagonally.','Putting the numbers in the wrong places: keep the same units on top.','Adding the difference instead of multiplying (3/5 = x/20 is not x = 18).'],
  words:[['proportion','two equal ratios'],['scale factor','what you multiply by to go from one ratio to the other']],
  gen(R){const b=R.int(2,9),k=R.int(2,6),pos=R.int(0,1);let a=R.int(1,9);if(a===b)a=b-1;
    if(pos===0)return{q:`${a}/${b} = x/${b*k}`,a:N('num',a*k),src:`eq:${a}/${b}=x/${b*k}`,steps:[`Scale factor: ${b} × ${k} = ${b*k}.`,`Multiply the top by ${k}: ${a} × ${k} = ${a*k}.`,`Cross-multiply check: ${a} × ${b*k} = ${a*b*k} and ${b} × ${a*k} = ${a*b*k}.`,`x = ${a*k}`]};
    return{q:`${a}/${b} = ${a*k}/x`,a:N('num',b*k),src:`eq:${a}/${b}=${a*k}/x`,steps:[`Scale factor: ${a} × ${k} = ${a*k}.`,`Multiply the bottom by ${k}: ${b} × ${k} = ${b*k}.`,`Cross-multiply check: ${a} × ${b*k} = ${a*b*k} and ${b} × ${a*k} = ${a*b*k}.`,`x = ${b*k}`]}}});
card({id:'proportional-check',s:'R',t:'Is it proportional? The constant of proportionality',g:[7,7],pre:['unit-rate'],cc:['7.RP.A.2a','7.RP.A.2b','7.RP.A.2c'],
  aka:['proportional relationship','constant of proportionality','k','y = kx','is it proportional','through the origin'],see:['x: 2, 4, 6 and y: 5, 10, 15','y = kx'],
  steps:['For each pair, divide y by x.','If every y ÷ x is the same number, it is proportional, and that number is k.','The equation is y = kx. On a graph it is a straight line through (0, 0).'],
  mistakes:['Checking only the first pair.','Calling a line proportional when it does not pass through (0, 0).'],
  words:[['k','the constant of proportionality: y ÷ x']],
  gen(R){const k=R.int(2,9)/(R()<.3?2:1),x0=R.int(1,3),xd=R.int(1,3),xs=[x0,x0+xd,x0+2*xd],prop=R()<.6,ys=xs.map((x,i)=>x*k+(prop?0:(i===2?1:0)));
    if(prop)return{q:`x: ${xs.join(', ')}. y: ${ys.map(num).join(', ')}. What is the constant of proportionality k?`,a:N('num',k),src:`${ys[0]}/${xs[0]}`,steps:xs.map((x,i)=>`${num(ys[i])} ÷ ${x} = ${num(k)}`).concat([`Every ratio is ${num(k)}, so k = ${num(k)}.`])};
    return{q:`x: ${xs.join(', ')}. y: ${ys.map(num).join(', ')}. Is this proportional?`,a:N('choice','no',{opts:['yes','no']}),src:'',steps:xs.map((x,i)=>`${num(ys[i])} ÷ ${x} = ${num(Math.round(ys[i]/x*100)/100)}`).concat(['The ratios are not all the same, so it is not proportional.'])}}});
card({id:'scale-drawings',s:'R',t:'Scale drawings and maps',g:[7,7],pre:['proportion-missing'],cc:['7.G.A.1'],
  aka:['scale','map scale','scale factor','blueprint','model'],see:['1 cm : 25 km. 6 cm on the map is how far?'],
  steps:['Write the scale as a ratio: map : real.','Set up a proportion with the same order: 1/25 = 6/x.','Solve it (scale factor or cross-multiply). Keep the units.'],
  mistakes:['Flipping the order on one side of the proportion.','Dropping the units.'],
  words:[['scale','how drawing size compares with real size']],
  gen(R){const s=R.pick([5,10,20,25,50,100]),m=R.int(2,12);return{q:`On a map, 1 cm stands for ${s} km. Two towns are ${m} cm apart on the map. How far apart are they really, in km?`,a:N('num',m*s),src:`${m}*${s}`,steps:[`1 cm : ${s} km, so ${m} cm : ? km.`,`${m} × ${s} = ${m*s}.`,`${m*s} km`]}}});
card({id:'ratio-word',s:'R',t:'Ratio word problems with a total',g:[6,7],pre:['ratio-meaning'],cc:['6.RP.A.3'],
  aka:['share in a ratio','part to part','total','ratio problems','divide in a ratio'],see:['Boys to girls is 2:3. There are 40 students. How many girls?'],
  steps:['Add the parts of the ratio to get the total number of parts (2 + 3 = 5).','Divide the real total by that: 40 ÷ 5 = 8 per part.','Multiply by the parts you need: girls = 3 × 8 = 24.'],
  mistakes:['Dividing the total by one part of the ratio instead of by the sum.'],
  words:[['part','one share of the ratio']],
  gen(R){const a=R.int(1,5),b=R.int(2,6),k=R.int(2,9),T=(a+b)*k;return{q:`The ratio of boys to girls is ${a}:${b}. There are ${T} students. How many girls are there?`,a:N('num',b*k),src:`${T}/(${a}+${b})*${b}`,steps:[`Parts: ${a} + ${b} = ${a+b}.`,`One part: ${T} ÷ ${a+b} = ${k}.`,`Girls: ${b} × ${k} = ${b*k}.`]}}});
card({id:'unit-conversion',s:'R',t:'Convert units with ratios',g:[5,9],pre:['equivalent-ratios'],cc:['4.MD.A.1','5.MD.A.1','6.RP.A.3d'],
  aka:['unit conversion','convert units','feet to inches','minutes to seconds','dimensional analysis','metric','measurement'],see:['3.5 feet in inches','2 hours in seconds','2.4 km in meters'],
  steps:['Write the conversion as a fraction that equals 1, with the unit you want on top: 12 in / 1 ft.','Multiply, so the old unit cancels (it is on the top and the bottom).','For two steps, chain fractions: hours → minutes → seconds.'],
  mistakes:['Dividing when you should multiply: going to a smaller unit makes the number bigger.','Putting the old unit on top so nothing cancels.'],
  words:[['conversion factor','a fraction equal to 1, like 60 min / 1 h']],
  gen(R){const t=R.pick([['feet','inches',12],['yards','feet',3],['hours','minutes',60],['meters','centimeters',100],['kilometers','meters',1000],['pounds','ounces',16],['gallons','quarts',4]]);
    if(R()<.25){const h=R.int(2,5);return{q:`How many seconds are in ${h} hours?`,a:N('num',h*3600),src:`${h}*60*60`,steps:[`${h} h × 60 min/h = ${h*60} min.`,`${h*60} min × 60 s/min = ${h*3600} s.`]}}
    const x=R.int(2,40)/(R()<.5?2:1);return{q:`Convert ${num(x)} ${t[0]} to ${t[1]}.`,a:N('num',x*t[2]),src:`${x}*${t[2]}`,steps:[`1 ${t[0].replace(/s$/,'').replace('feet','foot')} = ${t[2]} ${t[1]}.`,`${num(x)} × ${t[2]} = ${num(x*t[2])}.`,`${num(x*t[2])} ${t[1]}`]}}});
card({id:'direct-variation',s:'R',t:'Direct variation',g:[8,9],pre:['proportional-check'],cc:['8.EE.B.5','A-CED.A.2'],
  aka:['varies directly','direct variation','y = kx','directly proportional'],see:['y varies directly with x. y = 12 when x = 4. Find y when x = 7.'],
  steps:['"Varies directly" means y = kx.','Find k from the pair you know: k = y ÷ x.','Write y = kx with that k, then put in the new x.'],
  mistakes:['Adding instead of multiplying (that would be a different kind of line).'],
  words:[['varies directly','y = kx for some number k']],
  gen(R){const k=R.int(2,9),x1=R.int(2,8),x2=R.int(3,12);return{q:`y varies directly with x. y = ${k*x1} when x = ${x1}. Find y when x = ${x2}.`,a:N('num',k*x2),src:`${k}*${x2}`,steps:[`k = ${k*x1} ÷ ${x1} = ${k}.`,`y = ${k}x.`,`y = ${k} × ${x2} = ${k*x2}.`]}}});
/* ================= E. Expressions and equations ================= */
const lin=(a,b,v='x')=>`${co(a,v)}${b?pm(b):''}`;           // "3x + 5"
const asc=s=>s.replace(/²/g,'^2').replace(/³/g,'^3').replace(/−/g,'-').replace(/×/g,'*').replace(/(\d)([a-z(])/g,'$1*$2').replace(/\)\(/g,')*(').replace(/\)([a-z\d])/g,')*$1');
card({id:'missing-number',s:'E',t:'Find the missing number',g:[0,2],pre:['count-on'],cc:['1.OA.D.8','2.OA.B.2'],
  aka:['missing number','unknown','fact family','blank','box','what number','missing addend'],see:['3 + ? = 8','? − 4 = 9','15 = 7 + ?'],
  steps:['Read it as a story: "3 and how many more make 8?"','Missing part of an addition: subtract (8 − 3).','Missing first number of a subtraction: add (9 + 4).','Check by putting your number in the blank.'],
  mistakes:['Adding the two numbers you can see without thinking about where the blank is.'],
  words:[['unknown','the number you are looking for']],
  gen(R){const t=R.int(0,2),a=R.int(2,9),b=R.int(2,9);
    if(t===0)return{q:`${a} + ? = ${a+b}`,a:N('num',b),src:`${a+b}-${a}`,steps:[`What adds to ${a} to make ${a+b}?`,`${a+b} − ${a} = ${b}.`,`Check: ${a} + ${b} = ${a+b}.`]};
    if(t===1)return{q:`? − ${a} = ${b}`,a:N('num',a+b),src:`${a}+${b}`,steps:[`Something take away ${a} leaves ${b}.`,`Add them back: ${b} + ${a} = ${a+b}.`,`Check: ${a+b} − ${a} = ${b}.`]};
    return{q:`${a+b} = ${a} + ?`,a:N('num',b),src:`${a+b}-${a}`,steps:[`${a} and how many make ${a+b}?`,`${a+b} − ${a} = ${b}.`]}}});
card({id:'write-expressions',s:'E',t:'Write an expression from words',g:[5,7],cc:['5.OA.A.2','6.EE.A.2a','6.EE.B.6'],
  aka:['translate words','write an expression','algebraic expression','variable','words to math','more than','less than'],see:['5 more than a number n','3 times a number, minus 4'],
  steps:['Pick a letter for "a number" (the question may choose one).','Turn each phrase into math: more than → +, less than → −, times or product → ×, quotient → ÷.','Watch the order: "4 less than x" is x − 4, not 4 − x.'],
  mistakes:['Writing "5 less than n" as 5 − n.','Forgetting brackets: "twice the sum of x and 3" is 2(x + 3).'],
  words:[['variable','a letter that stands for a number'],['expression','math with no = sign']],
  gen(R){const t=R.int(0,3),a=R.int(2,9),b=R.int(2,9);
    const T=[[`${a} more than a number x`,`x+${a}`,`x + ${a}`],[`${a} less than a number x`,`x-${a}`,`x − ${a}`],[`${a} times a number x, minus ${b}`,`${a}x-${b}`,`${a}x − ${b}`],[`twice the sum of a number x and ${a}`,`2(x+${a})`,`2(x + ${a})`]][t];
    return{q:`Write an expression for: ${T[0]}.`,a:N('expr',T[1]),src:`expr:${T[1]}`,steps:[`"A number" is x.`,t===1?`"Less than" means take ${a} away from x, so x comes first.`:t===3?`"The sum of x and ${a}" goes in brackets, then times 2.`:`Turn each phrase into math.`,T[2]]}}});
card({id:'evaluate-expressions',s:'E',t:'Substitute and evaluate an expression',g:[6,7],pre:['order-ops'],cc:['6.EE.A.2c'],
  aka:['evaluate','substitute','plug in','when x =','find the value'],see:['Find 3x + 2 when x = 4','a² − 2b when a = 5, b = −1'],
  steps:['Rewrite the expression with the number in brackets where the letter was: 3(4) + 2.','Follow the order of operations.','With negatives, keep the brackets: (−2)² = 4.'],
  mistakes:['Writing 34 for 3x when x = 4: it means 3 × 4.','Losing a negative sign when you substitute.'],
  words:[['substitute','put a number in place of a letter']],
  gen(R){const a=R.int(2,7),b=R.nz(-9,9),c=R.nz(-5,6);const v=a*c+b;return{q:`Find ${lin(a,b)} when x = ${n(c)}.`,a:N('num',v),src:`${a}*(${c})+(${b})`,steps:[`Substitute: ${a}${paren(c).startsWith('(')?paren(c):'('+c+')'}${pm(b)}.`,`${a} × ${paren(c)} = ${n(a*c)}.`,`${n(a*c)}${pm(b)} = ${n(v)}.`]}}});
card({id:'combine-like-terms',s:'E',t:'Combine like terms',g:[6,8],pre:['integers-add'],cc:['6.EE.A.3','6.EE.A.4','7.EE.A.1'],
  aka:['like terms','simplify an expression','collect like terms','group terms','simplify'],see:['3x + 5 + 2x − 1','4a − 7 − a + 3'],
  steps:['Like terms have the same letter (and the same power). Numbers alone are like terms too.','Underline or circle each group, taking the sign in front of each term with it.','Add the coefficients in each group.','Write the letter terms first, then the number.'],
  mistakes:['Losing the minus sign in front of a term.','Combining x and x² as if they were alike.','Forgetting that x means 1x.'],
  words:[['term','a part of an expression separated by + or −'],['coefficient','the number in front of a letter']],
  gen(R){const a=R.nz(-6,8),b=R.nz(-9,9),c=R.nz(-6,8),d=R.nz(-9,9);const A=a+c,B=b+d;const q=`${co(a)}${pm(b)}${pmx(c)}${pm(d)}`;const ans=A?`${A}x${B?(B<0?B:'+'+B):''}`:`${B}`;
    return{q:`Simplify: ${q}`,a:N('expr',ans,{form:'terms'}),src:`expr:${asc(q)}`,steps:[`x terms: ${co(a)}${pmx(c)} = ${A?co(A):'0'}.`,`Numbers: ${n(b)}${pm(d)} = ${n(B)}.`,`Answer: ${A?lin(A,B):n(B)}`]}}});
card({id:'distributive',s:'E',t:'Distributive property (expand brackets)',g:[6,8],pre:['integers-mult'],cc:['6.EE.A.3','7.EE.A.1'],
  aka:['distribute','expand','multiply out brackets','remove parentheses','distributive property'],see:['3(x + 4)','−2(x − 5)'],
  steps:['Multiply the number outside by every term inside the brackets.','Watch the signs: a negative outside changes the sign of every term inside.','Write the result without brackets.'],
  mistakes:['Multiplying only the first term: 3(x + 4) is 3x + 12, not 3x + 4.','Getting the sign wrong with a negative outside: −2(x − 5) = −2x + 10.'],
  words:[['expand','write without brackets']],
  gen(R){const a=R.nz(-6,7),b=R.nz(-9,9);if(a===1)return this.gen(R);const q=`${n(a)}(x${pm(b)})`;
    return{q:`Expand: ${q}`,a:N('expr',`${a}x${a*b<0?a*b:'+'+a*b}`,{form:'expanded'}),src:`expr:${asc(q)}`,steps:[`${n(a)} × x = ${co(a)}.`,`${n(a)} × ${paren(b)} = ${n(a*b)}.`,`Answer: ${lin(a,a*b)}`]}}});
card({id:'factor-gcf',s:'E',t:'Factor out the greatest common factor',g:[6,9],pre:['gcf-lcm','distributive'],cc:['6.EE.A.3','A-SSE.A.2'],
  aka:['factor','factoring','gcf','take out a common factor','undo distributing'],see:['6x + 9','4x² + 6x','12x − 18'],
  steps:['Find the GCF of all the numbers, and any letter every term shares.','Write the GCF outside the brackets.','Divide each term by the GCF and write what is left inside.','Check by expanding: you should get back the start.'],
  mistakes:['Taking out a factor that is not the greatest (6x + 9 = 3(2x + 3), not 1(6x + 9)).','Leaving a term out of the brackets.'],
  words:[['factor','write as a product']],
  gen(R){const g=R.int(2,6);let p=R.int(1,5),q=R.int(1,7);while(gcd(p,q)>1)q++;const sq=R()<.4;const sgn=R.sign();
    if(sq){const Q=`${g*p}x^2${sgn<0?' − ':' + '}${g*q}x`;return{q:`Factor: ${Q}`,a:N('expr',`${g}x(${p}x${sgn<0?'-':'+'}${q})`,{form:'factored'}),src:`expr:${asc(Q.replace(/ /g,''))}`,steps:[`GCF of ${g*p} and ${g*q} is ${g}, and both terms have x.`,`${g*p}x² ÷ ${g}x = ${co(p)}, ${g*q}x ÷ ${g}x = ${q}.`,`${g}x(${co(p)}${sgn<0?' − ':' + '}${q})`]}}
    const Q=`${g*p}x${sgn<0?' − ':' + '}${g*q}`;return{q:`Factor: ${Q}`,a:N('expr',`${g}(${p}x${sgn<0?'-':'+'}${q})`,{form:'factored'}),src:`expr:${asc(Q.replace(/ /g,''))}`,steps:[`GCF of ${g*p} and ${g*q} is ${g}.`,`${g*p}x ÷ ${g} = ${co(p)}, ${g*q} ÷ ${g} = ${q}.`,`${g}(${co(p)}${sgn<0?' − ':' + '}${q})`]}}});
card({id:'one-step-add',s:'E',t:'One-step equations: add or subtract',g:[6,6],pre:['missing-number'],cc:['6.EE.B.5','6.EE.B.7'],
  aka:['solve for x','one step equation','inverse operations','isolate x','equation'],see:['x + 7 = 15','x − 4 = 9'],
  steps:['Get x alone by undoing what is done to it.','Undo + with −, and − with +.','Do the same thing to both sides.','Check: put your answer back in.'],
  mistakes:['Doing the operation to only one side.','Adding when you should subtract.'],
  words:[['inverse operation','the opposite step: + and −, × and ÷'],['isolate','get the letter by itself']],
  gen(R){const b=R.nz(-12,15),x=R.int(-10,20),c=x+b;return{q:`x${pm(b)} = ${n(c)}`,a:N('num',x),src:`eq:x+(${b})=${c}`,steps:[`${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides.`,`x = ${n(c)} ${b>0?'−':'+'} ${Math.abs(b)}`,`x = ${n(x)}`]}}});
card({id:'one-step-mult',s:'E',t:'One-step equations: multiply or divide',g:[6,6],pre:['one-step-add'],cc:['6.EE.B.7'],
  aka:['solve for x','one step equation','divide both sides','coefficient','equation'],see:['4x = 28','x/3 = 6','−5x = 35'],
  steps:['3x means 3 times x, so undo it by dividing both sides by 3.','x/3 means x divided by 3, so undo it by multiplying both sides by 3.','Keep track of negative signs.','Check your answer.'],
  mistakes:['Subtracting the coefficient instead of dividing (4x = 28 is not x = 24).','Losing the sign when dividing by a negative.'],
  words:[['coefficient','the number multiplied by x']],
  gen(R){const a=R.nz(-9,9),x=R.int(-9,12);if(a===1)return this.gen(R);if(R()<.7)return{q:`${co(a)} = ${n(a*x)}`,a:N('num',x),src:`eq:${a}*x=${a*x}`,steps:[`Divide both sides by ${n(a)}.`,`x = ${n(a*x)} ÷ ${paren(a)}`,`x = ${n(x)}`]};
    const d=Math.abs(a),y=R.int(-9,9);return{q:`x/${d} = ${n(y)}`,a:N('num',y*d),src:`eq:x/${d}=${y}`,steps:[`Multiply both sides by ${d}.`,`x = ${n(y)} × ${d}`,`x = ${n(y*d)}`]}}});
card({id:'two-step',s:'E',t:'Two-step equations',g:[7,8],pre:['one-step-mult'],cc:['7.EE.B.4a','A-REI.A.1'],
  aka:['solve for x','two step equation','solving equations','equation','isolate'],see:['3x + 5 = 20','x/4 − 2 = 3','−2x + 7 = 15'],
  steps:['Undo the adding or subtracting first (do the same to both sides).','Then undo the multiplying or dividing.','Check: put the answer back into the original equation.'],
  mistakes:['Dividing before you subtract, and then dividing only part of a side.','Sign mistakes with negatives.'],
  words:[['two-step','two inverse operations are needed']],
  gen(R){const a=R.nz(-7,9),b=R.nz(-15,15),x=R.int(-8,10);if(a===1)return this.gen(R);const c=a*x+b;return{q:`${lin(a,b)} = ${n(c)}`,a:N('num',x),src:`eq:${a}*x+(${b})=${c}`,
    steps:[`${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides: ${co(a)} = ${n(c-b)}.`,`Divide both sides by ${n(a)}: x = ${n(c-b)} ÷ ${paren(a)}.`,`x = ${n(x)}`,`Check: ${n(a)}(${n(x)})${pm(b)} = ${n(c)}.`]}}});
card({id:'multi-step',s:'E',t:'Multi-step equations (brackets and like terms)',g:[8,9],pre:['two-step','distributive','combine-like-terms'],cc:['8.EE.C.7b','A-REI.B.3'],
  aka:['multi step equations','distribute then solve','brackets in an equation','solve for x','equation'],see:['3(x − 2) + 4 = 19','2x + 5 + 3x = 30'],
  steps:['Expand any brackets.','Combine like terms on each side.','Now it is a two-step equation: undo + or −, then × or ÷.','Check in the original equation.'],
  mistakes:['Multiplying only the first term in the bracket.','Forgetting a sign when expanding with a negative.'],
  words:[['simplify','expand and combine before solving']],
  gen(R){const a=R.int(2,6),b=R.nz(-6,6),c=R.nz(-9,9),x=R.int(-6,9),d=a*(x+b)+c;return{q:`${a}(x${pm(b)})${pm(c)} = ${n(d)}`,a:N('num',x),src:`eq:${a}*(x+(${b}))+(${c})=${d}`,
    steps:[`Expand: ${a}x${pm(a*b)}${pm(c)} = ${n(d)}.`,`Combine: ${lin(a,a*b+c)} = ${n(d)}.`,`${a*b+c>0?'Subtract':'Add'} ${Math.abs(a*b+c)}: ${a}x = ${n(d-a*b-c)}.`,`Divide by ${a}: x = ${n(x)}.`]}}});
card({id:'vars-both-sides',s:'E',t:'Equations with x on both sides',g:[8,9],pre:['two-step'],cc:['8.EE.C.7','A-REI.B.3'],
  aka:['variables on both sides','x on both sides','solve for x','equation','no solution','infinitely many'],see:['5x + 3 = 2x + 18','4x − 7 = 6x + 1'],
  steps:['Move the x terms to one side: subtract the smaller x term from both sides.','Move the numbers to the other side.','Divide by the coefficient.','If the x terms cancel and you get something false (3 = 5), there is no solution. Something true (3 = 3) means every number works.'],
  mistakes:['Moving a term without changing its sign.','Stopping when x is on both sides.'],
  words:[['no solution','no number makes it true'],['identity','every number makes it true']],
  gen(R){let a=R.nz(-6,9),c=R.nz(-6,9);while(a===c)c=R.nz(-6,9);const x=R.int(-8,8),b=R.nz(-12,12),d=(a-c)*x+b;
    return{q:`${lin(a,b)} = ${lin(c,d)}`,a:N('num',x),src:`eq:${a}*x+(${b})=${c}*x+(${d})`,steps:[`${c<0?'Add '+co(-c)+' to':'Subtract '+co(c)+' from'} both sides: ${lin(a-c,b)} = ${n(d)}.`,`${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${co(a-c)} = ${n(d-b)}.`,...(a-c===1?[]:[`Divide by ${n(a-c)}: x = ${n(x)}.`])]}}});
card({id:'fractions-in-equations',s:'E',t:'Equations with fractions',g:[7,9],pre:['two-step','gcf-lcm'],cc:['7.EE.B.4a','A-REI.B.3'],
  aka:['fractions in equations','clear the fractions','multiply by the lcd','x over 3'],see:['x/3 + 2 = 6','(2/3)x = 8','x/2 + x/3 = 5'],
  steps:['Find the least common denominator of every fraction.','Multiply every term on both sides by it. The fractions disappear.','Solve the equation that is left.','For (2/3)x = 8 you can also multiply both sides by the reciprocal, 3/2.'],
  mistakes:['Multiplying only the fraction terms, not every term.'],
  words:[['reciprocal','the fraction flipped over']],
  gen(R){const t=R.int(0,2);if(t===0){const d=R.int(2,6),b=R.nz(-8,8),y=R.int(-6,8),c=y+b;return{q:`x/${d}${pm(b)} = ${n(c)}`,a:N('num',y*d),src:`eq:x/${d}+(${b})=${c}`,steps:[`${b>0?'Subtract':'Add'} ${Math.abs(b)}: x/${d} = ${n(y)}.`,`Multiply by ${d}: x = ${n(y*d)}.`]}}
    if(t===1){const d=R.int(3,7);let p=R.int(2,d-1);while(gcd(p,d)>1)p--;const y=R.int(1,6),x=d*y;return{q:`(${p}/${d})x = ${p*y}`,a:N('num',x),src:`eq:(${p}/${d})*x=${p*y}`,steps:[`Multiply both sides by the reciprocal, ${d}/${p}.`,`x = ${p*y} × ${d}/${p} = ${x}.`]}}
    const a=R.pick([2,3,4]),b=R.pick([3,4,5,6].filter(v=>v!==a)),L=lcm(a,b),x=L*R.int(1,4),c=x/a+x/b;return{q:`x/${a} + x/${b} = ${c}`,a:N('num',x),src:`eq:x/${a}+x/${b}=${c}`,steps:[`LCD is ${L}. Multiply every term by ${L}.`,`${L/a}x + ${L/b}x = ${c*L}.`,`${L/a+L/b}x = ${c*L}, so x = ${x}.`]}}});
card({id:'one-step-ineq',s:'E',t:'Solve inequalities (and when to flip the sign)',g:[6,7],pre:['one-step-mult'],cc:['6.EE.B.8','7.EE.B.4b','A-REI.B.3'],
  aka:['inequalities','greater than','less than','flip the sign','solve an inequality','number line'],see:['x + 4 > 9','−3x ≤ 12'],
  steps:['Solve it like an equation, doing the same thing to both sides.','If you multiply or divide both sides by a negative number, flip the inequality sign.','On a number line: open circle for < or >, filled circle for ≤ or ≥.'],
  mistakes:['Forgetting to flip the sign after dividing by a negative.','Flipping the sign when you only subtracted a negative number (no flip needed).'],
  words:[['≤','less than or equal to'],['≥','greater than or equal to']],
  gen(R){const ops=['<','>','≤','≥'],op=R.pick(ops),flip={'<':'>','>':'<','≤':'≥','≥':'≤'};const iv=(o,v)=>({'<':{lo:-Infinity,loInc:false,hi:v,hiInc:false},'≤':{lo:-Infinity,loInc:false,hi:v,hiInc:true},'>':{lo:v,loInc:false,hi:Infinity,hiInc:false},'≥':{lo:v,loInc:true,hi:Infinity,hiInc:false}})[o];
    if(R()<.5){const b=R.nz(-9,9),x=R.int(-6,9),c=x+b;return{q:`x${pm(b)} ${op} ${n(c)}`,a:N('ineq',iv(op,x)),src:`ineq:x+(${b})${op}${c}`,steps:[`${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides.`,`x ${op} ${n(x)}`]}}
    const a=-R.int(2,6),x=R.int(-5,6);return{q:`${co(a)} ${op} ${n(a*x)}`,a:N('ineq',iv(flip[op],x)),src:`ineq:${a}*x${op}${a*x}`,steps:[`Divide both sides by ${n(a)}.`,`Dividing by a negative: flip ${op} to ${flip[op]}.`,`x ${flip[op]} ${n(x)}`]}}});
card({id:'two-step-ineq',s:'E',t:'Two-step inequalities',g:[7,9],pre:['one-step-ineq','two-step'],cc:['7.EE.B.4b','A-REI.B.3'],
  aka:['inequalities','two step inequality','flip the sign','solve an inequality'],see:['2x − 5 > 7','−4x + 3 ≥ 19'],
  steps:['Undo adding or subtracting first.','Then divide by the coefficient. If it is negative, flip the sign.','Check with a test number from your answer.'],
  mistakes:['Forgetting the flip when the coefficient is negative.'],
  words:[['solution set','all the numbers that make it true']],
  gen(R){const op=R.pick(['<','>','≤','≥']),flip={'<':'>','>':'<','≤':'≥','≥':'≤'},iv=(o,v)=>({'<':{lo:-Infinity,loInc:false,hi:v,hiInc:false},'≤':{lo:-Infinity,loInc:false,hi:v,hiInc:true},'>':{lo:v,loInc:false,hi:Infinity,hiInc:false},'≥':{lo:v,loInc:true,hi:Infinity,hiInc:false}})[o];
    const a=R.nz(-6,6),b=R.nz(-9,9),x=R.int(-5,7);if(Math.abs(a)===1)return this.gen(R);const c=a*x+b,o2=a<0?flip[op]:op;
    return{q:`${lin(a,b)} ${op} ${n(c)}`,a:N('ineq',iv(o2,x)),src:`ineq:${a}*x+(${b})${op}${c}`,steps:[`${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${co(a)} ${op} ${n(c-b)}.`,`Divide by ${n(a)}${a<0?' and flip the sign':''}.`,`x ${o2} ${n(x)}`]}}});
card({id:'compound-ineq',s:'E',t:'Compound inequalities',g:[9,9],pre:['two-step-ineq'],cc:['A-REI.B.3'],
  aka:['compound inequality','between','and','or','three part inequality','double inequality'],see:['−3 < 2x + 1 ≤ 7','x < −1 or x > 4'],
  steps:['For a three-part inequality, do the same step to all three parts.','Undo the adding, then the multiplying. Flip both signs if you divide by a negative.','Write the answer as low < x < high.','An "or" inequality is two separate ones: solve each.'],
  mistakes:['Doing the step to only two of the three parts.'],
  words:[['and','x must make both true: it is between'],['or','either one can be true']],
  gen(R){const a=R.int(2,4),b=R.nz(-5,5),lo=R.int(-5,1),hi=lo+R.int(2,6),i1=R()<.5,i2=R()<.5;
    const L=a*lo+b,H=a*hi+b,s1=i1?'≤':'<',s2=i2?'≤':'<';return{q:`${n(L)} ${s1} ${lin(a,b)} ${s2} ${n(H)}`,a:N('ineq',{lo,loInc:i1,hi,hiInc:i2}),src:`ineq3:${L}${s1}${a}*x+(${b})${s2}${H}`,
    steps:[`${b>0?'Subtract '+b+' from':'Add '+(-b)+' to'} all three parts: ${n(L-b)} ${s1} ${a}x ${s2} ${n(H-b)}.`,`Divide all three parts by ${a}.`,`${n(lo)} ${s1} x ${s2} ${n(hi)}`]}}});
card({id:'abs-value-eq',s:'E',t:'Absolute value equations',g:[9,9],pre:['absolute-value','two-step'],cc:['A-REI.B.3'],
  aka:['absolute value equation','|x|','two answers','distance'],see:['|x − 3| = 5','2|x + 1| = 8'],
  steps:['Get the absolute value bars by themselves.','If they equal a negative number, there is no solution.','Otherwise split into two equations: inside = the number, and inside = minus the number.','Solve both. Usually there are two answers.'],
  mistakes:['Only solving the positive case.','Splitting before getting the bars alone.'],
  words:[['absolute value','distance from 0']],
  gen(R){const b=R.nz(-6,6),k=R.int(1,8),m=R()<.4?R.int(2,3):1,inner=`x${pm(-b)}`;
    return{q:`${m>1?m:''}|${inner}| = ${m*k}`,a:N('set',[b+k,b-k]),src:`set:${m}*abs(x-(${b}))=${m*k}`,steps:[...(m>1?[`Divide by ${m}: |${inner}| = ${k}.`]:[]),`${inner} = ${k} or ${inner} = −${k}.`,`x = ${n(b+k)} or x = ${n(b-k)}.`]}}});
card({id:'literal-equations',s:'E',t:'Rearrange a formula (solve for a letter)',g:[8,9],pre:['two-step'],cc:['A-CED.A.4'],
  aka:['literal equations','rearrange a formula','solve for y','change the subject','make y the subject','formulas'],see:['Solve 2x + 3y = 12 for y','Solve d = rt for t','Solve P = 2l + 2w for w'],
  steps:['Circle the letter you are solving for.','Treat every other letter like a number.','Undo the operations around your letter, in reverse order, doing the same to both sides.'],
  mistakes:['Dividing only one term by the coefficient.'],
  words:[['literal equation','an equation with several letters'],['subject','the letter on its own']],
  gen(R){const t=R.int(0,2);if(t===0){const a=R.int(2,5),b=R.int(2,5),c=a*b*R.int(1,4);return{q:`Solve ${a}x + ${b}y = ${c} for y.`,a:N('expr',`(${c}-${a}x)/${b}`),src:`expr:(${c}-${a}*x)/${b}`,steps:[`Subtract ${a}x: ${b}y = ${c} − ${a}x.`,`Divide everything by ${b}: y = (${c} − ${a}x)/${b}.`,`Or: y = ${n(c/b)} − ${a===b?'':fr(a,b).includes('/')?'('+fr(a,b)+')':fr(a,b)}x.`]}}
    if(t===1)return{q:'Solve d = rt for t.',a:N('expr','d/r'),src:'expr:d/r',steps:['t is multiplied by r.','Divide both sides by r.','t = d/r']};
    return{q:'Solve P = 2l + 2w for w.',a:N('expr','(p-2l)/2'),src:'expr:(p-2*l)/2',steps:['Subtract 2l: P − 2l = 2w.','Divide by 2: w = (P − 2l)/2.']}}});
card({id:'word-problems-eq',s:'E',t:'Turn a word problem into an equation',g:[6,9],pre:['two-step','write-expressions'],cc:['6.EE.B.7','7.EE.B.4a','A-CED.A.1','F-BF.A.1'],
  aka:['word problems','story problems','set up an equation','algebra word problems'],see:['A plan costs $20 plus $5 per GB. The bill is $45. How many GB?'],
  steps:['Say what x stands for, with its unit ("x = number of GB").','Find the fixed amount and the amount that changes with x.','Write the equation: fixed + rate × x = total.','Solve, then answer the question in a sentence.'],
  mistakes:['Mixing up the fixed amount and the rate.','Answering with x but not the units.'],
  words:[['rate','the amount per one'],['fixed','the amount that does not change']],
  gen(R){const t=R.int(0,1);if(t===0){const f=R.pick([10,15,20,25,30]),r=R.pick([2,3,4,5,6]),x=R.int(2,12),T=f+r*x;return{q:`A phone plan costs $${f} a month plus $${r} per GB of data. This month's bill is $${T}. How many GB were used?`,a:N('num',x),src:`eq:${f}+${r}*x=${T}`,steps:[`Let x be the GB used.`,`${f} + ${r}x = ${T}.`,`${r}x = ${T-f}, so x = ${x}.`,`${x} GB were used.`]}}
    const a=R.int(5,30),d=R.int(2,9),s=2*a+d;return{q:`Two numbers add up to ${s}. One is ${d} more than the other. What is the smaller number?`,a:N('num',a),src:`eq:x+(x+${d})=${s}`,steps:[`Let x be the smaller number. The other is x + ${d}.`,`x + x + ${d} = ${s}.`,`2x = ${s-d}, so x = ${a}.`]}}});
card({id:'systems-substitution',s:'E',t:'Systems of equations: substitution',g:[8,9],pre:['multi-step'],cc:['8.EE.C.8b','A-REI.C.6'],
  aka:['systems of equations','simultaneous equations','substitution','two equations','solve for x and y'],see:['y = 2x + 1 and 3x + y = 16'],
  steps:['Get one letter alone in one equation (often it already is: y = …).','Substitute that expression into the other equation.','Solve for the one letter left.','Put that value back in to find the other letter. Write the answer as (x, y).'],
  mistakes:['Substituting back into the same equation you used, which only gives 0 = 0.','Forgetting brackets when you substitute an expression.'],
  words:[['system','two or more equations that share letters'],['solution','the (x, y) that makes both true']],
  gen(R){const x=R.int(-5,6),y0=R.int(-6,8),m=R.nz(-4,4),b=y0-m*x,a=R.int(1,4),c=R.nz(-3,3),d=a*x+c*y0;
    return{q:`y = ${lin(m,b)} and ${lin(a,0)}${pmx(c,'y')} = ${n(d)}`,a:N('pair',[x,y0]),src:`sys:y=${m}*x+(${b});${a}*x+(${c})*y=${d}`,steps:[`Substitute y = ${lin(m,b)} into the second equation.`,`${co(a)}${c<0?' − ':' + '}${Math.abs(c)===1?'':Math.abs(c)}(${lin(m,b)}) = ${n(d)}.`,`Solve: x = ${n(x)}.`,`y = ${n(m)}(${n(x)})${pm(b)} = ${n(y0)}.`,`(${n(x)}, ${n(y0)})`]}}});
card({id:'systems-elimination',s:'E',t:'Systems of equations: elimination',g:[8,9],pre:['systems-substitution'],cc:['8.EE.C.8b','A-REI.C.5','A-REI.C.6'],
  aka:['elimination','adding equations','simultaneous equations','linear combination','systems of equations'],see:['2x + 3y = 12 and 4x − 3y = 6'],
  steps:['Line up x, y and the numbers in both equations.','If needed, multiply one or both equations so one letter has opposite coefficients.','Add the equations: that letter disappears.','Solve, then put the value back in to find the other letter.'],
  mistakes:['Multiplying only one side of an equation.','Adding when the coefficients are the same sign (subtract instead).'],
  words:[['eliminate','make a letter cancel out']],
  gen(R){const x=R.int(-5,6),y=R.int(-5,6),a=R.int(1,5),b=R.int(1,5),c=R.int(1,5),e1=a*x+b*y,e2=c*x-b*y;
    return{q:`${lin(a,0)} + ${co(b,'y')} = ${n(e1)} and ${lin(c,0)} − ${co(b,'y')} = ${n(e2)}`,a:N('pair',[x,y]),src:`sys:${a}*x+${b}*y=${e1};${c}*x-${b}*y=${e2}`,steps:[`The y terms are opposite, so add the equations.`,`${a+c}x = ${n(e1+e2)}, so x = ${n(x)}.`,`Put x back: ${a}(${n(x)}) + ${co(b,'y')} = ${n(e1)}, so y = ${n(y)}.`,`(${n(x)}, ${n(y)})`]}}});
card({id:'polynomials-add',s:'E',t:'Add and subtract polynomials',g:[9,9],pre:['combine-like-terms'],cc:['A-APR.A.1'],
  aka:['polynomials','adding polynomials','subtracting polynomials','like terms','trinomial'],see:['(3x² + 2x − 5) + (x² − 4x + 1)','(5x² − x) − (2x² + 3x − 4)'],
  steps:['Adding: drop the brackets and combine like terms.','Subtracting: change the sign of every term in the second bracket, then combine.','Write the answer from the highest power down.'],
  mistakes:['Changing the sign of only the first term when subtracting.'],
  words:[['polynomial','a sum of terms like 3x² + 2x − 5'],['degree','the highest power']],
  gen(R){const A=[R.nz(-5,6),R.int(-7,7),R.int(-9,9)],B=[R.nz(-5,6),R.int(-7,7),R.int(-9,9)],sub=R()<.5,S=A.map((v,i)=>sub?v-B[i]:v+B[i]);
    if(S[0]===0)return this.gen(R);const q=`(${poly(A)}) ${sub?'−':'+'} (${poly(B)})`;
    return{q:`Simplify: ${q}`,a:N('expr',asc(poly(S)).replace(/ /g,''),{form:'terms'}),src:`expr:${asc(q).replace(/ /g,'')}`,steps:[sub?`Change every sign in the second bracket: ${poly(B.map(v=>-v))}.`:'Drop the brackets.',`x² terms: ${n(S[0])}, x terms: ${n(S[1])}, numbers: ${n(S[2])}.`,poly(S)]}}});
card({id:'polynomials-mult',s:'E',t:'Multiply polynomials (FOIL and the box method)',g:[9,9],pre:['distributive','exponent-rules'],cc:['A-APR.A.1'],
  aka:['foil','multiply binomials','box method','expand brackets','double brackets','multiplying polynomials'],see:['(x + 3)(x − 5)','(2x + 1)(x + 4)'],
  steps:['Multiply every term in the first bracket by every term in the second (FOIL: First, Outer, Inner, Last).','Or draw a 2 × 2 box with one bracket along the top and one down the side, and fill each cell.','Combine like terms.'],
  mistakes:['Forgetting the middle (outer and inner) terms: (x + 3)² is x² + 6x + 9, not x² + 9.','Sign errors with negative terms.'],
  words:[['binomial','an expression with two terms, like x + 3']],
  gen(R){const a=R.pick([1,1,2,3]),b=R.nz(-9,9),d=R.nz(-9,9),q=`(${co(a)}${pm(b)})(x${pm(d)})`,S=[a,a*d+b,b*d];
    return{q:`Expand: ${q}`,a:N('expr',asc(poly(S)).replace(/ /g,''),{form:'expanded'}),src:`expr:${asc(q).replace(/ /g,'')}`,steps:[`First: ${co(a)} · x = ${a===1?'':a}x². Outer: ${co(a)} · ${paren(d)} = ${co(a*d)}.`,`Inner: ${n(b)} · x = ${co(b)}. Last: ${n(b)} · ${paren(d)} = ${n(b*d)}.`,`Combine: ${poly(S)}`]}}});
card({id:'special-products',s:'E',t:'Special products: squares and difference of squares',g:[9,9],pre:['polynomials-mult'],cc:['A-SSE.A.2','A-APR.A.1'],
  aka:['perfect square','square of a binomial','difference of squares','(a+b)^2','special products'],see:['(x + 4)²','(x − 6)(x + 6)'],
  steps:['(a + b)² = a² + 2ab + b².','(a − b)² = a² − 2ab + b².','(a − b)(a + b) = a² − b²: the middle terms cancel.'],
  mistakes:['(x + 4)² = x² + 16: the 2ab term is missing.'],
  words:[['perfect square trinomial','a trinomial that is a binomial squared']],
  gen(R){const k=R.int(2,9);if(R()<.5){const s=R.sign(),q=`(x${pm(s*k)})^2`;return{q:`Expand: (x${pm(s*k)})²`,a:N('expr',`x^2${s<0?'-':'+'}${2*k}x+${k*k}`,{form:'expanded'}),src:`expr:${asc(q).replace(/ /g,'')}`,steps:[`a = x, b = ${n(s*k)}.`,`a² = x², 2ab = ${n(2*s*k)}x, b² = ${k*k}.`,`x²${s<0?' − ':' + '}${2*k}x + ${k*k}`]}}
    return{q:`Expand: (x − ${k})(x + ${k})`,a:N('expr',`x^2-${k*k}`,{form:'expanded'}),src:`expr:(x-${k})*(x+${k})`,steps:['Difference of squares: a² − b².',`x² − ${k*k}`]}}});
card({id:'factor-trinomial',s:'E',t:'Factor x² + bx + c',g:[9,9],pre:['polynomials-mult','factors-multiples'],cc:['A-SSE.A.2','A-SSE.B.3a'],
  aka:['factoring','factor quadratics','factor trinomials','find two numbers','product and sum'],see:['x² + 7x + 12','x² − 2x − 15'],
  steps:['Find two numbers that multiply to c and add to b.','List factor pairs of c and check their sums. Mind the signs.','Write (x + first)(x + second).','Check by expanding.'],
  mistakes:['Finding numbers that add to c and multiply to b (the wrong way round).','Sign errors: if c is negative, the numbers have different signs.'],
  words:[['trinomial','three terms'],['factored form','written as a product of brackets']],
  gen(R){const p=R.nz(-9,9),q=R.nz(-9,9),b=p+q,c=p*q,Q=poly([1,b,c]);return{q:`Factor: ${Q}`,a:N('expr',`(x${p<0?p:'+'+p})(x${q<0?q:'+'+q})`,{form:'factored'}),src:`expr:${asc(Q).replace(/ /g,'')}`,
    steps:[`Find two numbers that multiply to ${n(c)} and add to ${n(b)}.`,`${n(p)} × ${paren(q)} = ${n(c)} and ${n(p)} + ${paren(q)} = ${n(b)}.`,`(x${pm(p)})(x${pm(q)})`]}}});
card({id:'factor-trinomial-a',s:'E',t:'Factor ax² + bx + c (the AC method)',g:[9,9],pre:['factor-trinomial','factor-gcf'],cc:['A-SSE.A.2'],
  aka:['ac method','factoring by grouping','factor quadratics','leading coefficient','split the middle term'],see:['2x² + 7x + 3','3x² − 10x − 8'],
  steps:['Take out any common factor first.','Multiply a × c. Find two numbers that multiply to ac and add to b.','Split the middle term into those two numbers.','Factor by grouping: take a common factor from each pair, then the shared bracket.'],
  mistakes:['Looking for numbers that multiply to c instead of a × c.','Forgetting to take out a common factor first.'],
  words:[['grouping','factoring pairs of terms separately']],
  gen(R){const a=R.pick([2,3,5]),p=R.nz(-7,7),q=R.nz(-7,7);if(gcd(a,p)>1)return this.gen(R);const S=[a,a*q+p,p*q],Q=poly(S);
    return{q:`Factor: ${Q}`,a:N('expr',`(${a}x${p<0?p:'+'+p})(x${q<0?q:'+'+q})`,{form:'factored'}),src:`expr:${asc(Q).replace(/ /g,'')}`,steps:[`a × c = ${a} × ${paren(p*q)} = ${n(a*p*q)}.`,`Two numbers that multiply to ${n(a*p*q)} and add to ${n(a*q+p)}: ${n(a*q)} and ${n(p)}.`,`Split: ${a}x²${pm(a*q)}x${pm(p)}x${pm(p*q)}.`,`Group: ${a}x(x${pm(q)})${pm(p)}(x${pm(q)}).`,`(${a}x${pm(p)})(x${pm(q)})`]}}});
card({id:'factor-diff-squares',s:'E',t:'Factor a difference of squares',g:[9,9],pre:['special-products'],cc:['A-SSE.A.2'],
  aka:['difference of squares','a^2 - b^2','factoring','x squared minus'],see:['x² − 49','4x² − 25'],
  steps:['Check: two perfect squares with a minus between them.','Find what is squared in each: 4x² = (2x)², 25 = 5².','Write (first − second)(first + second).'],
  mistakes:['Trying to factor a sum of squares (x² + 49 does not factor this way).'],
  words:[['perfect square','something times itself']],
  gen(R){const a=R.pick([1,1,2,3]),k=R.int(2,9),Q=`${a===1?'':a*a}x^2-${k*k}`;return{q:`Factor: ${a===1?'':a*a}x² − ${k*k}`,a:N('expr',`(${a===1?'':a}x-${k})(${a===1?'':a}x+${k})`,{form:'factored'}),src:`expr:${asc(Q)}`,
    steps:[`${a===1?'':a*a}x² = (${a===1?'':a}x)² and ${k*k} = ${k}².`,`(${a===1?'':a}x − ${k})(${a===1?'':a}x + ${k})`]}}});
card({id:'quadratic-factoring',s:'E',t:'Solve quadratic equations by factoring',g:[9,9],pre:['factor-trinomial'],cc:['A-REI.B.4b','A-SSE.B.3a','A-APR.B.3'],
  aka:['quadratic equations','solve by factoring','zero product property','roots','zeros','x squared equation'],see:['x² + 5x + 6 = 0','x² − 3x = 10'],
  steps:['Get 0 on one side.','Factor the other side.','Set each bracket equal to 0 (if a product is 0, one factor must be 0).','Solve each one. Usually there are two answers.'],
  mistakes:['Factoring before getting 0 on one side.','Dividing both sides by x and losing the answer x = 0.'],
  words:[['roots','the solutions of a quadratic equation'],['zero product property','if ab = 0, then a = 0 or b = 0']],
  gen(R){const p=R.nz(-8,8),q=R.nz(-8,8);if(p===q)return this.gen(R);const b=-(p+q),c=p*q;return{q:`Solve: ${poly([1,b,c])} = 0`,a:N('set',[p,q]),src:`set:x^2+(${b})*x+(${c})=0`,
    steps:[`Factor: (x${pm(-p)})(x${pm(-q)}) = 0.`,`x${pm(-p)} = 0 or x${pm(-q)} = 0.`,`x = ${n(p)} or x = ${n(q)}.`]}}});
card({id:'quadratic-sqrt',s:'E',t:'Solve quadratics with square roots',g:[8,9],pre:['square-roots'],cc:['8.EE.A.2','A-REI.B.4b'],
  aka:['square root method','x squared equals','take the square root','plus or minus'],see:['x² = 49','2x² − 18 = 0','(x − 3)² = 16'],
  steps:['Get the squared part alone.','Take the square root of both sides. Remember ±: both the positive and the negative root.','If there is a bracket, solve both x + … = +root and x + … = −root.'],
  mistakes:['Giving only the positive root.'],
  words:[['±','plus or minus: both signs']],
  gen(R){const k=R.int(2,9);if(R()<.5){const a=R.pick([1,2,3]),c=R()<.5?R.int(1,9):0,Rv=a*k*k-c,ax=`${a===1?'':a}x²`;return{q:`Solve: ${ax}${c?' − '+c:''} = ${n(Rv)}`,a:N('set',[k,-k]),src:`set:${a}*x^2-${c}=${Rv}`,
      steps:[...(c?[`Add ${c}: ${ax} = ${a*k*k}.`]:[]),...(a>1?[`Divide by ${a}: x² = ${k*k}.`]:[]),`x = ±${k}`]}}
    const h=R.nz(-6,6);return{q:`Solve: (x${pm(-h)})² = ${k*k}`,a:N('set',[h+k,h-k]),src:`set:(x-(${h}))^2=${k*k}`,steps:[`Square root: x${pm(-h)} = ±${k}.`,`x = ${n(h)} + ${k} = ${n(h+k)} or x = ${n(h)} − ${k} = ${n(h-k)}.`]}}});
card({id:'complete-square',s:'E',t:'Completing the square',g:[9,9],pre:['quadratic-sqrt','special-products'],cc:['A-REI.B.4a','A-SSE.B.3b'],
  aka:['complete the square','vertex form','completing the square'],see:['x² + 6x + 5 = 0','x² − 8x = 9'],
  steps:['Move the number to the right side: x² + bx = c.','Add (b/2)² to both sides.','The left side is now (x + b/2)².','Take square roots (±) and solve.'],
  mistakes:['Adding (b/2)² to only one side.','Using b² instead of (b/2)².'],
  words:[['perfect square','(x + h)²']],
  gen(R){const h=R.nz(-5,5),k=R.int(1,6),p=-h+k,q=-h-k,b=2*h,c=h*h-k*k;return{q:`Solve by completing the square: ${poly([1,b,c])} = 0`,a:N('set',[p,q]),src:`set:x^2+(${b})*x+(${c})=0`,
    steps:[`Move the number: x²${pmx(b)} = ${n(-c)}.`,`Add (${n(b)}/2)² = ${h*h} to both sides: (x${pm(h)})² = ${k*k}.`,`x${pm(h)} = ±${k}.`,`x = ${n(p)} or x = ${n(q)}.`]}}});
card({id:'quadratic-formula',s:'E',t:'The quadratic formula',g:[9,9],pre:['quadratic-factoring','square-roots'],cc:['A-REI.B.4b'],
  aka:['quadratic formula','discriminant','b squared minus 4ac','roots','solve any quadratic'],see:['2x² + 3x − 2 = 0','x² + 4x − 1 = 0'],
  steps:['Write it as ax² + bx + c = 0 and note a, b and c (with their signs).','Discriminant: b² − 4ac. Negative means no real solutions; 0 means one; positive means two.','x = (−b ± √(b² − 4ac)) / 2a.','Work out the + and − versions separately. Round if needed.'],
  mistakes:['Dropping the sign of b or c.','Dividing only the square root part by 2a.'],
  words:[['discriminant','b² − 4ac: says how many solutions']],
  gen(R){const a=R.pick([1,2,3]),b=R.nz(-7,7),c=R.nz(-6,6),D=b*b-4*a*c;if(D<=0)return this.gen(R);const r=Math.sqrt(D),x1=(-b+r)/(2*a),x2=(-b-r)/(2*a),exact=Number.isInteger(r);
    return{q:`Solve with the quadratic formula: ${poly([a,b,c])} = 0${exact?'':' (round to 2 decimal places)'}`,a:N('set',[x1,x2],exact?{}:{tol:0.006}),src:`set:${a}*x^2+(${b})*x+(${c})=0`,
      steps:[`a = ${a}, b = ${n(b)}, c = ${n(c)}.`,`b² − 4ac = ${b*b} − ${4*a*c<0?'('+n(4*a*c)+')':4*a*c} = ${D}.`,`x = (${n(-b)} ± √${D}) / ${2*a}.`,exact?`x = ${neg(mixed(-b+r,2*a))} or x = ${neg(mixed(-b-r,2*a))}.`:`x ≈ ${neg(x1.toFixed(2))} or x ≈ ${neg(x2.toFixed(2))}.`]}}});
/* ================= G. Graphs and functions ================= */
card({id:'picture-bar-graphs',s:'G',t:'Read picture graphs and bar graphs',g:[1,3],cc:['1.MD.C.4','2.MD.D.10','3.MD.B.3'],
  aka:['bar graph','picture graph','pictograph','tally','chart','data','graph'],see:['How many more grapes than bananas?'],
  steps:['Read the title and the labels so you know what is counted.','Check the scale: one picture or one step on the bar may stand for 2, 5 or 10.','Read each bar or row carefully, then add or subtract to answer the question.'],
  mistakes:['Counting pictures without using the key (each picture may be worth 2).','Reading the wrong bar.'],
  words:[['key','tells what one picture stands for'],['scale','the numbers along the side of a bar graph']],
  gen(R){const k=R.pick([1,2,5]),f=['Apples','Bananas','Grapes'],v=f.map(()=>k*R.int(1,8));let i=R.int(0,2),j=(i+1+R.int(0,1))%3;if(v[i]<v[j])[i,j]=[j,i];if(v[i]===v[j])v[i]+=k;
    return{q:`A bar graph of favorite fruit shows: ${f.map((x,z)=>`${x} ${v[z]}`).join(', ')}. How many more chose ${f[i].toLowerCase()} than ${f[j].toLowerCase()}?`,a:N('num',v[i]-v[j]),src:`${v[i]}-${v[j]}`,steps:[`${f[i]}: ${v[i]}. ${f[j]}: ${v[j]}.`,`${v[i]} − ${v[j]} = ${v[i]-v[j]}.`]}}});
card({id:'coordinate-plane',s:'G',t:'Plot points on the coordinate plane',g:[5,6],pre:['integers-add'],cc:['5.G.A.1','5.G.A.2','6.NS.C.6','6.NS.C.8'],
  aka:['coordinates','plot points','ordered pair','x axis','y axis','quadrants','graph'],see:['(3, −4)','Start at the origin, go right 3 and down 4'],
  steps:['Start at the origin (0, 0).','The first number (x) moves right if positive, left if negative.','The second number (y) moves up if positive, down if negative.','Mark the point and label it.'],
  mistakes:['Swapping x and y: "along the corridor, then up the stairs".','Going up for a negative y.'],
  words:[['origin','(0, 0), where the axes cross'],['ordered pair','(x, y): x first, then y']],
  gen(R){const x=R.nz(-7,7),y=R.nz(-7,7);return{q:`Start at (0, 0). Move ${x>0?'right':'left'} ${Math.abs(x)} and ${y>0?'up':'down'} ${Math.abs(y)}. What point are you at?`,a:N('pair',[x,y]),src:'',steps:[`${x>0?'Right':'Left'} ${Math.abs(x)}: x = ${n(x)}.`,`${y>0?'Up':'Down'} ${Math.abs(y)}: y = ${n(y)}.`,`(${n(x)}, ${n(y)})`]}}});
card({id:'slope-rate',s:'G',t:'Slope as a rate of change (from a table)',g:[7,8],pre:['unit-rate'],cc:['8.EE.B.5','8.F.B.4'],
  aka:['rate of change','slope from a table','constant rate','how fast it changes'],see:['x: 0, 1, 2, 3 and y: 5, 8, 11, 14'],
  steps:['Pick two rows.','Rate of change = change in y ÷ change in x.','Check another pair: for a straight line the rate is always the same.'],
  mistakes:['Dividing change in x by change in y.','Using y values only.'],
  words:[['rate of change','how much y changes for each 1 that x changes']],
  gen(R){const m=R.nz(-5,6),b=R.int(-5,9),d=R.int(1,3),xs=[0,1,2,3].map(i=>i*d),ys=xs.map(x=>m*x+b);return{q:`x: ${xs.join(', ')}. y: ${ys.map(n).join(', ')}. What is the rate of change?`,a:N('num',m),src:`(${ys[1]}-(${ys[0]}))/(${xs[1]}-${xs[0]})`,steps:[`Change in y: ${n(ys[1])} − ${paren(ys[0])} = ${n(ys[1]-ys[0])}.`,`Change in x: ${xs[1]} − ${xs[0]} = ${d}.`,`${n(ys[1]-ys[0])} ÷ ${d} = ${n(m)}.`]}}});
card({id:'slope-two-points',s:'G',t:'Slope from two points',g:[8,9],pre:['slope-rate','integers-add'],cc:['8.EE.B.6','8.F.B.4','F-IF.B.6'],
  aka:['slope','rise over run','gradient','slope formula','m'],see:['(2, 3) and (6, 11)','(−1, 4) and (3, −4)'],
  steps:['m = (y₂ − y₁) / (x₂ − x₁): rise over run.','Subtract in the same order on top and bottom.','Simplify. Positive slopes go up to the right; negative slopes go down.'],
  mistakes:['Putting x on top.','Subtracting in different orders on top and bottom.'],
  words:[['slope','steepness: rise ÷ run'],['rise','change in y'],['run','change in x']],
  gen(R){const x1=R.int(-6,5),y1=R.int(-6,6),dx=R.nz(-6,6),dy=R.int(-8,8),x2=x1+dx,y2=y1+dy;return{q:`Find the slope of the line through (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)}).`,a:N('num',dy/dx),src:`(${y2}-(${y1}))/(${x2}-(${x1}))`,
    steps:[`Rise: ${n(y2)} − ${paren(y1)} = ${n(dy)}.`,`Run: ${n(x2)} − ${paren(x1)} = ${n(dx)}.`,`m = ${n(dy)} ÷ ${paren(dx)} = ${fr(dy,dx).replace('-','−')}`]}}});
card({id:'slope-intercept',s:'G',t:'Lines in y = mx + b form',g:[8,9],pre:['slope-two-points'],cc:['8.EE.B.6','8.F.A.3','F-IF.C.7a'],
  aka:['slope intercept','y = mx + b','graph a line','y intercept','linear equation','graphing lines'],see:['y = −2x + 5','Graph y = (1/2)x − 3'],
  steps:['m (the number with x) is the slope. b (the number alone) is the y-intercept.','Plot the y-intercept (0, b).','From there, use the slope: rise over run to the next point.','Draw the line through the points.'],
  mistakes:['Plotting b on the x-axis.','Going down for a positive slope.'],
  words:[['y-intercept','where the line crosses the y-axis']],
  gen(R){const m=R.nz(-5,5),b=R.int(-8,8),t=R.int(0,2),x=R.int(-4,5),eq=`y = ${lin(m,b)}`;
    if(t===0)return{q:`For ${eq}, what is the slope?`,a:N('num',m),src:`${m}`,steps:['The slope is the number multiplying x.',`m = ${n(m)}`]};
    if(t===1)return{q:`For ${eq}, what is the y-intercept?`,a:N('num',b),src:`${b}`,steps:['The y-intercept is the number on its own (the value of y when x = 0).',`b = ${n(b)}`]};
    return{q:`For ${eq}, what is y when x = ${n(x)}?`,a:N('num',m*x+b),src:`${m}*(${x})+(${b})`,steps:[`y = ${n(m)}(${n(x)})${pm(b)}.`,`y = ${n(m*x+b)}`]}}});
card({id:'write-line',s:'G',t:'Write the equation of a line',g:[8,9],pre:['slope-intercept'],cc:['8.F.B.4','A-CED.A.2','F-LE.A.2'],
  aka:['equation of a line','point slope form','line through two points','write a linear equation'],see:['Through (1, 5) and (3, 9)','Slope 2 through (4, −1)'],
  steps:['Find the slope m (rise over run).','Put m and one point into y = mx + b, and solve for b.','Write y = mx + b with both numbers.','Check with the other point.'],
  mistakes:['Mixing up x and y when substituting the point.'],
  words:[['point-slope form','y − y₁ = m(x − x₁)']],
  gen(R){const m=R.nz(-4,4),b=R.int(-7,7),x1=R.int(-4,3),dx=R.int(1,4),x2=x1+dx,y1=m*x1+b,y2=m*x2+b;return{q:`Write the equation of the line through (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)}) in the form y = mx + b.`,a:N('line',`${m}*x+(${b})`),src:'',
    steps:[`m = (${n(y2)} − ${paren(y1)}) / (${n(x2)} − ${paren(x1)}) = ${n(m)}.`,`${n(y1)} = ${n(m)}(${n(x1)}) + b, so b = ${n(b)}.`,`y = ${lin(m,b)}`]}}});
card({id:'intercepts',s:'G',t:'x- and y-intercepts (standard form)',g:[8,9],pre:['one-step-mult'],cc:['F-IF.B.4','A-CED.A.2'],
  aka:['intercepts','standard form','ax + by = c','x intercept','y intercept','cover up method'],see:['3x + 4y = 12'],
  steps:['x-intercept: put y = 0 and solve for x.','y-intercept: put x = 0 and solve for y.','Plot both points and draw the line through them.'],
  mistakes:['Mixing up which letter to set to 0.'],
  words:[['x-intercept','where the line crosses the x-axis (y = 0)']],
  gen(R){const a=R.int(1,6),b=R.int(1,6),c=lcm(a,b)*R.int(1,3)*R.sign(),xi=R()<.5;return{q:`For ${a===1?'':a}x + ${b===1?'':b}y = ${n(c)}, find the ${xi?'x':'y'}-intercept.`,a:N('num',xi?c/a:c/b),src:`${c}/${xi?a:b}`,
    steps:[`Put ${xi?'y':'x'} = 0: ${xi?(a===1?'':a)+'x':(b===1?'':b)+'y'} = ${n(c)}.`,`${xi?'x':'y'} = ${n(c)} ÷ ${xi?a:b} = ${n(xi?c/a:c/b)}.`]}}});
card({id:'parallel-perpendicular',s:'G',t:'Parallel and perpendicular lines',g:[8,9],pre:['slope-intercept'],cc:['G-GPE.B.5'],
  aka:['parallel','perpendicular','negative reciprocal','slopes of lines'],see:['Slope of a line perpendicular to y = (2/3)x + 1'],
  steps:['Parallel lines have the same slope.','Perpendicular lines have slopes that are negative reciprocals: flip the fraction and change the sign.','Check: perpendicular slopes multiply to −1.'],
  mistakes:['Flipping the fraction but not changing the sign.'],
  words:[['negative reciprocal','flip and change sign: 2/3 becomes −3/2']],
  gen(R){const p=R.nz(-5,5),q=R.int(1,4),m=p/q,par=R()<.4,ms=fr(p,q).replace('-','−'),b=R.int(-5,5);
    return{q:`What is the slope of a line ${par?'parallel':'perpendicular'} to y = ${ms.includes('/')?'('+ms+')x':co(p/q)}${b?pm(b):''}?`,a:N('num',par?m:-1/m),src:par?`${p}/${q}`:`-${q}/(${p})`,steps:par?['Parallel lines have the same slope.',`m = ${ms}`]:[!ms.includes('/')?`Write ${ms} as ${ms}/1, then flip it and change the sign.`:`Flip ${ms} and change the sign.`,`m = ${fr(-q,p).replace('-','−')}`]}}});
card({id:'functions',s:'G',t:'Functions and f(x) notation',g:[8,9],pre:['evaluate-expressions'],cc:['8.F.A.1','F-IF.A.1','F-IF.A.2'],
  aka:['function','f of x','f(x)','evaluate a function','input output','domain','range'],see:['f(x) = 2x² − 3, find f(−2)','Is it a function?'],
  steps:['A function gives exactly one output for each input.','f(x) is the output when the input is x. f(−2) means put −2 in place of every x.','Use brackets when you substitute, then follow the order of operations.'],
  mistakes:['Thinking f(x) means f times x.','Squaring a negative without brackets: (−2)² = 4.'],
  words:[['domain','all allowed inputs'],['range','all possible outputs']],
  gen(R){const a=R.nz(-3,3),b=R.int(-5,5),c=R.int(-6,6),x=R.int(-4,4),v=a*x*x+b*x+c;return{q:`f(x) = ${poly([a,b,c])}. Find f(${n(x)}).`,a:N('num',v),src:`${a}*(${x})^2+(${b})*(${x})+(${c})`,
    steps:[`Put ${n(x)} in for x: ${n(a)}(${n(x)})²${b?pm(b)+'('+n(x)+')':''}${c?pm(c):''}.`,`(${n(x)})² = ${x*x}.`,`f(${n(x)}) = ${n(v)}`]}}});
card({id:'systems-graphing',s:'G',t:'Solve a system by graphing',g:[8,9],pre:['slope-intercept'],cc:['8.EE.C.8a','A-REI.D.11'],
  aka:['graphing systems','where lines cross','intersection','point of intersection'],see:['y = x + 1 and y = −x + 5'],
  steps:['Graph both lines (start at each y-intercept, then use the slope).','The solution is where the lines cross. Read off (x, y).','Check: the point must work in both equations.','Parallel lines never cross: no solution.'],
  mistakes:['Reading the point roughly when it does not land on a grid corner: check it in both equations.'],
  words:[['intersection','the point where two lines meet']],
  gen(R){const x=R.int(-4,4),y=R.int(-4,5);let m1=R.nz(-3,3),m2=R.nz(-3,3);while(m2===m1)m2=R.nz(-3,3);const b1=y-m1*x,b2=y-m2*x;
    return{q:`Where do y = ${lin(m1,b1)} and y = ${lin(m2,b2)} cross?`,a:N('pair',[x,y]),src:`sys:y=${m1}*x+(${b1});y=${m2}*x+(${b2})`,steps:[`Graph both lines from their y-intercepts ${n(b1)} and ${n(b2)}.`,`They cross at (${n(x)}, ${n(y)}).`,`Check: ${n(m1)}(${n(x)})${pm(b1)} = ${n(y)} and ${n(m2)}(${n(x)})${pm(b2)} = ${n(y)}.`]}}});
card({id:'exponential',s:'G',t:'Exponential growth and decay',g:[9,9],pre:['exponents','percent-change'],cc:['F-LE.A.1','F-LE.A.2','F-IF.C.8b'],
  aka:['exponential growth','exponential decay','doubles','half life','compound','growth factor','percent per year'],see:['200 doubles every year','A $1,000 car loses 15% a year'],
  steps:['Start amount × (growth factor)^(number of periods).','Doubling: factor 2. Halving: factor 0.5.','Growing r% each period: factor 1 + r. Shrinking r%: factor 1 − r (as decimals).'],
  mistakes:['Multiplying by the number of periods instead of using it as the exponent.','Using 15 instead of 0.85 for a 15% drop.'],
  words:[['growth factor','what you multiply by each period']],
  gen(R){const t=R.int(0,1);if(t===0){const a=R.pick([50,100,200,300]),k=R.int(2,5);return{q:`A population of ${a} doubles every year. How big is it after ${k} years?`,a:N('num',a*2**k),src:`${a}*2^${k}`,steps:[`${a} × 2^${k}.`,`2^${k} = ${2**k}.`,`${a} × ${2**k} = ${a*2**k}.`]}}
    const a=R.pick([1000,2000,5000]),r=R.pick([10,20,25,50]),k=R.int(2,4),v=a*(1-r/100)**k;return{q:`A $${a} value drops by ${r}% every year. What is it worth after ${k} years? (Round to the nearest dollar.)`,a:N('num',Math.round(v),{tol:0.51}),src:`${a}*(1-${r}/100)^${k}`,steps:[`Factor: 1 − ${r/100} = ${1-r/100}.`,`${a} × ${1-r/100}^${k}.`,`= ${num(Math.round(v*100)/100)} ≈ $${Math.round(v)}.`]}}});
card({id:'quadratic-graphs',s:'G',t:'Parabolas: vertex and axis of symmetry',g:[9,9],pre:['functions','quadratic-factoring'],cc:['F-IF.C.7a','F-IF.B.4'],
  aka:['parabola','vertex','axis of symmetry','graph a quadratic','turning point','minimum','maximum'],see:['y = x² − 6x + 5','y = −2x² + 8x'],
  steps:['For y = ax² + bx + c, the axis of symmetry is x = −b/(2a).','Put that x into the equation to get the y of the vertex.','If a > 0 the parabola opens up (vertex is a minimum); if a < 0 it opens down (a maximum).','The y-intercept is c.'],
  mistakes:['Forgetting the minus in −b/(2a).'],
  words:[['vertex','the turning point'],['axis of symmetry','the vertical line through the vertex']],
  gen(R){const a=R.pick([1,1,-1,2]),h=R.int(-4,4),k=R.int(-6,6),b=-2*a*h,c=a*h*h+k;return{q:`Find the vertex of y = ${poly([a,b,c])}.`,a:N('pair',[h,k]),src:'',steps:[`x = −b/(2a) = ${n(-b)} ÷ ${paren(2*a)} = ${n(h)}.`,`y = ${n(a)}(${n(h)})²${b?pm(b)+'('+n(h)+')':''}${c?pm(c):''} = ${n(k)}.`,`Vertex (${n(h)}, ${n(k)})`]}}});
/* ================= added after the completeness check ================= */
card({id:'count-objects',s:'A',t:'Count objects',g:[0,0],cc:['K.CC.B.4','K.CC.B.5','K.CC.A.3'],
  aka:['counting','how many','count','one to one','numbers to 20'],see:['How many stars? ★★★★★★★'],
  steps:['Touch or point to each object once as you say the next number.','Move each one (or cross it off) so you do not count it twice.','The last number you say is how many there are.'],
  mistakes:['Counting an object twice or skipping one.','Saying numbers faster than you point.'],
  words:[['count','say numbers in order, one for each thing']],
  gen(R){const k=R.int(3,15),sym=R.pick(['★','●','■','♥']);return{q:`How many? ${sym.repeat(k)}`,a:N('num',k),src:`${k}`,steps:[`Point to each ${sym} once: 1, 2, 3, …`,`The last number is ${k}.`]}}});
card({id:'teen-numbers',s:'A',t:'Teen numbers: ten and some more',g:[0,1],pre:['count-objects'],cc:['K.NBT.A.1','1.NBT.B.2b'],
  aka:['teen numbers','11 to 19','ten and ones','tens and ones'],see:['14 = 10 + ?'],
  steps:['Every teen number is one ten and some ones.','The ones digit tells how many more than ten: 14 is 10 and 4.','Show it with a full ten frame and some extra counters.'],
  mistakes:['Reading 14 as "4 and 1" because of how the word sounds ("four-teen").'],
  words:[['ten frame','a box with 10 spaces']],
  gen(R){const k=R.int(1,9);return{q:`${10+k} = 10 + ?`,a:N('num',k),src:`${10+k}-10`,steps:[`${10+k} is one ten and ${k===1?'1 one':k+' ones'}.`,`10 + ${k} = ${10+k}`]}}});
card({id:'rational-exponents',s:'A',t:'Fractional (rational) exponents',g:[9,9],pre:['exponent-rules','square-roots'],cc:['N-RN.A.1','N-RN.A.2'],
  aka:['rational exponents','fraction exponent','x to the one half','radicals and exponents','nth root'],see:['8^(2/3)','x^(1/2) = √x','27^(1/3)'],
  steps:['The bottom of the fraction is a root: x^(1/2) = √x, x^(1/3) = ∛x.','The top is a power: 8^(2/3) = (∛8)².','Take the root first (smaller numbers), then the power.'],
  mistakes:['Multiplying by the fraction: 8^(2/3) is not 16/3.','Taking the power and root in a way that gives huge numbers: root first is easier.'],
  words:[['cube root (∛)','what number times itself three times makes this']],
  gen(R){const q=R.pick([2,3]),b=R.int(2,q===2?9:5),p=R.int(1,3),x=b**q,v=b**p;return{q:`${x}^(${p}/${q}) = ?`,a:N('num',v),src:`${x}^(${p}/${q})`,steps:[`Bottom ${q}: take the ${q===2?'square':'cube'} root. ${q===2?'√':'∛'}${x} = ${b}.`,`Top ${p}: raise to the power ${p}. ${b}^${p} = ${v}.`]}}});
card({id:'graph-inequalities',s:'G',t:'Inequalities with two variables (shading)',g:[9,9],pre:['slope-intercept','one-step-ineq'],cc:['A-REI.D.12'],
  aka:['graph inequalities','shade above','shade below','solution region','dashed line','linear inequality'],see:['y > 2x − 1','Is (2, 3) a solution of y ≤ −x + 4?'],
  steps:['Graph the boundary line y = mx + b. Use a dashed line for < or >, a solid line for ≤ or ≥.','For y > or y ≥, shade above the line. For y < or y ≤, shade below.','To check a point, put its x and y into the inequality: true means it is in the shaded region.'],
  mistakes:['Using a solid line for < or >.','Shading the wrong side: test the point (0, 0) if the line does not pass through it.'],
  words:[['boundary line','the edge of the shaded region']],
  gen(R){const m=R.nz(-3,3),b=R.int(-4,4),op=R.pick(['<','>','≤','≥']),x=R.int(-3,3),y=R.int(-5,6),line=m*x+b,ok={'<':y<line,'>':y>line,'≤':y<=line,'≥':y>=line}[op];
    return{q:`Is (${n(x)}, ${n(y)}) a solution of y ${op} ${lin(m,b)}?`,a:N('choice',ok?'yes':'no',{opts:['yes','no']}),src:'',steps:[`Put x = ${n(x)}: ${lin(m,b).replace(/x/,'('+n(x)+')')} = ${n(line)}.`,`Is ${n(y)} ${op} ${n(line)}? ${ok?'Yes':'No'}.`]}}});
card({id:'sequences',s:'G',t:'Arithmetic and geometric sequences',g:[8,9],pre:['patterns-tables','exponents'],cc:['F-IF.A.3','F-BF.A.2','F-LE.A.2'],
  aka:['sequences','arithmetic sequence','geometric sequence','common difference','common ratio','nth term','pattern'],see:['3, 7, 11, 15, … find the 20th term','2, 6, 18, 54, …'],
  steps:['Arithmetic: the same number is added each time (the common difference d). nth term = first + (n − 1) × d.','Geometric: the same number is multiplied each time (the common ratio r). nth term = first × r^(n − 1).','Check the first few terms with your rule.'],
  mistakes:['Using n instead of n − 1.','Treating a geometric sequence as arithmetic.'],
  words:[['term','one number in the sequence'],['common difference','what is added each time']],
  gen(R){if(R()<.6){const a=R.int(-5,9),d=R.nz(-4,6),k=R.int(8,25),v=a+(k-1)*d;return{q:`${[0,1,2,3].map(i=>n(a+i*d)).join(', ')}, … What is term number ${k}?`,a:N('num',v),src:`${a}+(${k}-1)*(${d})`,steps:[`Common difference d = ${n(d)}.`,`Term ${k} = ${n(a)} + (${k} − 1) × ${paren(d)}.`,`= ${n(v)}`]}}
    const a=R.int(1,5),r=R.pick([2,3,-2]),k=R.int(5,7),v=a*r**(k-1);return{q:`${[0,1,2,3].map(i=>n(a*r**i)).join(', ')}, … What is term number ${k}?`,a:N('num',v),src:`${a}*(${r})^(${k}-1)`,steps:[`Common ratio r = ${n(r)}.`,`Term ${k} = ${a} × ${paren(r)}^${k-1}.`,`= ${n(v)}`]}}});
card({id:'transformations',s:'G',t:'Moving graphs: shifts of y = f(x)',g:[9,9],pre:['functions','quadratic-graphs'],cc:['F-BF.B.3'],
  aka:['transformations','shift','translate','vertical shift','horizontal shift','f(x) + k','f(x - h)'],see:['y = x² + 3','y = (x − 4)²','y = |x + 2|'],
  steps:['Adding outside, f(x) + k, moves the graph up k (down if k is negative).','Inside the brackets, f(x − h), moves it right h. f(x + h) moves it left h: the opposite of what you might expect.','A minus sign in front, −f(x), flips it upside down.'],
  mistakes:['Moving left for (x − 4): it moves right.'],
  words:[['translation','sliding a graph without turning it']],
  gen(R){const k=R.int(1,6),t=R.int(0,3),f=R.pick(['x²','|x|']),base=f==='x²'?['x','²']:['|x','|'];
    const forms=[[`y = ${f} + ${k}`,`up ${k}`],[`y = ${f} − ${k}`,`down ${k}`],[f==='x²'?`y = (x − ${k})²`:`y = |x − ${k}|`,`right ${k}`],[f==='x²'?`y = (x + ${k})²`:`y = |x + ${k}|`,`left ${k}`]];const [eq,ans]=forms[t];
    return{q:`How is the graph of ${eq} moved compared with y = ${f}?`,a:N('choice',ans,{opts:[`up ${k}`,`down ${k}`,`left ${k}`,`right ${k}`]}),src:'',steps:[t<2?'The number is added outside, so the graph moves up or down.':'The number is inside with x, so the graph moves left or right, opposite to the sign.',`It moves ${ans}.`]}}});

/* how students ask in their own words: used by both word search and search by meaning */
const ASK={
 'mult-meaning':['how many times bigger is one number than another','times as many'],
 'div-meaning':['share equally between friends','split something evenly into groups'],
 'gcf-lcm':['the biggest number that divides into both numbers','the smallest number that both numbers go into'],
 'exponents':['a number with a small raised number at the top right','how many times do I multiply the number by itself'],
 'quadratic-graphs':['a u-shaped curve on a graph','graph of x squared that opens up or down'],
 'word-problems-eq':['age problems like my dad is three times my age','turn a story into an equation and solve it'],
 'missing-number':['what number goes in the box or the blank'],
 'fractions-in-equations':['get rid of the fractions in an equation'],
 'add-unlike':['make the bottom numbers the same before adding'],
 'slope-rate':['how steep is a line'],
 'systems-graphing':['where two lines cross on a graph'],
 'transformations':['slide or move a graph up, down, left or right'],
 'parallel-perpendicular':['lines that never meet','lines that cross at a right angle'],
 'compare-fractions':['which fraction is bigger'],
 'integers-mult':['minus times minus','negative times negative'],
};
for(const c of C)if(ASK[c.id])c.ask=ASK[c.id];

/* "I'm stuck" picker: a few taps to the right guide, for students who can't name the topic */
M.STUCK={
 root:{q:'What does your problem have in it?',o:[
  ['Just whole numbers','47 + 38, 6 × 7, 84 ÷ 4','whole'],
  ['Fractions, decimals or %','3/4 + 1/6, 2.5 × 4, 20% of 80','frac'],
  ['Negative numbers','−5 + 3, −4 × −6',['integers-add','integers-mult','absolute-value','order-ops']],
  ['A ratio, rate or “per”','3 to 5, 3:5, miles per hour','ratio'],
  ['A letter, like x','2x + 5 = 17, 3(x + 2)','letter'],
  ['A graph, table or points','(2, 5), y = 2x + 1, a table of values','graph'],
  ['Powers, roots or huge numbers','5², √49, 3 × 10⁵',['exponents','square-roots','powers-of-10','sci-notation','exponent-rules','radicals-simplify','rational-irrational','rational-exponents']],
  ['Mostly words (a story)','“Sam has 3 times as many…”','story']]},
 whole:{q:'What do you need to do?',o:[
  ['Count','how many, count by 5s, teen numbers',['count-objects','teen-numbers','count-on','skip-count']],
  ['Add','8 + 5, 47 + 38',['count-on','make-ten','add-regroup']],
  ['Subtract','13 − 5, 402 − 167',['sub-count-up','sub-regroup','sub-zeros']],
  ['Multiply','6 × 7, 23 × 4, 34 × 26',['mult-meaning','mult-facts','mult-1digit','mult-2digit','powers-of-10']],
  ['Divide','24 ÷ 6, 736 ÷ 4, 864 ÷ 24',['div-meaning','long-div','long-div-2']],
  ['Several steps or brackets','3 + 4 × 2, (5 + 1) × 3',['order-ops']],
  ['Compare, round or place value','which is bigger, round to the nearest 10',['compare-numbers','place-value','rounding','even-odd']],
  ['Factors or multiples','factors of 24, GCF, LCM',['factors-multiples','gcf-lcm']]]},
 frac:{q:'Which kind?',o:[
  ['Add or subtract fractions','1/4 + 2/4, 2/3 − 1/6, 1 1/2 + 2 3/4',['add-like','add-unlike','add-mixed']],
  ['Multiply or divide fractions','2/3 × 3/5, 3/4 ÷ 2/5',['mult-fractions','div-fractions']],
  ['Simplify, compare or equal fractions','6/8, which is bigger, mixed numbers',['fraction-meaning','equivalent-fractions','simplify-fractions','compare-fractions','mixed-numbers']],
  ['Decimals','0.35 place value, 2.5 × 1.2, 7.2 ÷ 0.3',['decimals-place','add-decimals','mult-decimals','div-decimals']],
  ['Percent','20% of 80, % off, % change, interest',['percent-of','find-percent','find-whole','percent-change','discount-tax','simple-interest']],
  ['Change between fraction, decimal and %','3/4 = 0.75 = 75%',['frac-dec-pct']]]},
 ratio:{q:'What does it ask?',o:[
  ['Write or compare ratios','3 to 5, ratio tables',['compare-groups','ratio-meaning','equivalent-ratios','ratio-word']],
  ['Find a missing number','3/5 = x/20',['proportion-missing','equivalent-ratios']],
  ['Rate or “per one”','miles per hour, price per item',['unit-rate','ratio-word']],
  ['Change units','inches to feet, hours to minutes',['unit-conversion']],
  ['Is it proportional? Scale drawings','y = kx, map scales',['proportional-check','direct-variation','scale-drawings']]]},
 letter:{q:'Does it have =, < or >?',o:[
  ['Yes, an = sign','2x + 5 = 17','eq'],
  ['Yes, < or >','3x − 2 > 7',['one-step-ineq','two-step-ineq','compound-ineq','graph-inequalities']],
  ['No: simplify or work it out','3x + 2x, 2(x + 4), find 3a when a = 2',['evaluate-expressions','write-expressions','combine-like-terms','distributive','polynomials-add','polynomials-mult','special-products','exponent-rules']],
  ['No: factor it','x² + 5x + 6, 6x + 9',['factor-gcf','factor-trinomial','factor-trinomial-a','factor-diff-squares']]]},
 eq:{q:'What does the equation look like?',o:[
  ['One or two steps','x + 5 = 12, 3x − 4 = 11',['missing-number','one-step-add','one-step-mult','two-step']],
  ['x on both sides, or brackets','5x + 2 = 3x + 10, 2(x − 3) = 8',['vars-both-sides','multi-step']],
  ['Fractions in it','x/4 + 1 = 3, 3/5 = x/20',['fractions-in-equations','proportion-missing']],
  ['x² in it','x² = 49, x² + 5x + 6 = 0',['quadratic-sqrt','quadratic-factoring','complete-square','quadratic-formula']],
  ['Two equations at once','x + y = 10 and x − y = 2',['systems-substitution','systems-elimination','systems-graphing']],
  ['Several letters (a formula)','solve A = lw for w',['literal-equations']],
  ['Bars like |x − 3|','|x − 3| = 5',['abs-value-eq']]]},
 graph:{q:'What are you working with?',o:[
  ['Plot or read points or bar graphs','(3, −2), a bar graph',['picture-bar-graphs','coordinate-plane']],
  ['Slope or a line’s equation','y = 2x + 1, two points',['slope-rate','slope-two-points','slope-intercept','write-line','intercepts','parallel-perpendicular']],
  ['A table, pattern or function','input/output table, f(x), next term',['patterns-tables','sequences','functions']],
  ['A curve, or moving a graph','x², 2ˣ, shift up 3',['quadratic-graphs','exponential','transformations']],
  ['Two lines crossing, or shading','where lines meet, y > x + 1',['systems-graphing','graph-inequalities']]]},
 story:{q:'What is the story asking?',o:[
  ['How many in all, or how many left','joined, took away, compared',['ops-word-problems','missing-number']],
  ['Equal groups or sharing','6 bags of 4, share 24 between 6',['mult-meaning','div-meaning']],
  ['Times as many, rates or “per”','3 times as many, miles per hour',['compare-groups','ratio-word','unit-rate']],
  ['Prices, sales, tax, tips','20% off, 8% tax',['percent-of','discount-tax','percent-change','simple-interest']],
  ['An unknown number','ages, consecutive numbers',['write-expressions','word-problems-eq']]]}};

/* topics not covered yet: search says so plainly instead of offering a wrong guide as if it fit */
M.GAPS=[
 {re:/\b(area|perimeter|volume|surface area|angles?|triangles?|circles?|circumference|pythagor\w*|hypotenuse|polygons?|rectangles?|cylinders?|prisms?)\b/i,n:'Geometry and measurement (area, perimeter, volume, angles, shapes)'},
 {re:/\b(probability|median|mode|statistics?|scatter ?plots?|histograms?|box plots?|dot plots?|standard deviation|chance)\b/i,n:'Statistics and probability'},
 {re:/\b(logs?|logarithms?|sine|cosine|tangent|trig\w*|imaginary|complex numbers?)\b/i,n:'Algebra 2 and trigonometry'}];

M.CARDS=C;M._h={colAdd,colSub,longDiv,cap,comma,N,paren,n};
})(typeof window!=='undefined'?window:globalThis);
