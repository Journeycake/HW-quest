/* HW-quest math library, part 2: geometry and measurement, statistics and probability,
   Algebra 2, and topics that were only partly covered. Same card format as library.js. */
(function(root){
'use strict';
const M=root.HWQMath;
const {fr,num,gcd,sqfree}=M;
const n=v=>num(v),N=(k,v,extra)=>({k,v,...extra});
const r2=v=>Math.round(v*100)/100,r1=v=>Math.round(v*10)/10;
const t1=v=>num(r1(v)).includes('.')?num(r1(v)):num(r1(v))+'.0';   // to the nearest tenth: 88.0
const an=v=>/^(8|11|18)$|^8\d$/.test(String(v))?'an':'a';                // an 8 m, an 11 cm
const cap=s=>s[0].toUpperCase()+s.slice(1);
const paren=v=>v<0?`(${n(v)})`:n(v);
const pt=(x,y)=>`(${n(x)}, ${n(y)})`;
const shuffle=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const opts=(R,right,wrongs)=>shuffle(R,[right,...wrongs.filter(w=>w!==right)].slice(0,4));
M.STRANDS.M={n:'Geometry and measurement'};M.STRANDS.S={n:'Statistics and probability'};
const C=M.CARDS;const card=o=>C.push(o);

/* ================= M. Geometry and measurement ================= */
const SHAPES=[[3,'triangle'],[4,'quadrilateral'],[5,'pentagon'],[6,'hexagon'],[8,'octagon']];
card({id:'shapes-2d',s:'M',t:'Name flat and solid shapes',g:[0,2],cc:['K.G.A.1','K.G.A.2','K.G.A.3','K.G.B.4','K.G.B.5','K.G.B.6','1.G.A.1','1.G.A.2','2.G.A.1'],
  aka:['shapes','name the shape','sides and corners','triangle square circle','2d shapes','3d shapes','cube cone cylinder sphere','vertices'],see:['How many sides does a hexagon have?','A shape has 5 straight sides. What is it?'],
  steps:['Count the straight sides. Touch each one as you count.','Count the corners (vertices). A flat shape with straight sides has the same number of corners as sides.','Match the number: 3 triangle, 4 quadrilateral (square, rectangle, rhombus…), 5 pentagon, 6 hexagon, 8 octagon.','Solid (3D) shapes: a cube has 6 square faces, a sphere is round all over, a cylinder has 2 circle faces, a cone has 1 circle face and a point.'],
  mistakes:['Thinking a shape changes when it is turned or made bigger: a tilted square is still a square.','Counting the same corner twice. Start at one corner and mark it.'],
  words:[['side','a straight edge of a flat shape'],['vertex (corner)','where two sides meet'],['face','a flat surface of a solid shape']],
  gen(R){const [s,name]=R.pick(SHAPES);if(R()<.5)return{q:`A flat shape has ${s} straight sides. What is it called?`,a:N('choice',name,{opts:opts(R,name,SHAPES.map(x=>x[1]))}),src:'',steps:[`It has ${s} sides and ${s} corners.`,`A shape with ${s} sides is ${/^[aeiou]/.test(name)?'an':'a'} ${name}.`]};
    return{q:`How many corners (vertices) does ${/^[aeiou]/.test(name)?'an':'a'} ${name} have?`,a:N('num',s),src:String(s),steps:[`A ${name} has ${s} straight sides.`,`Each side meets the next at a corner, so it has ${s} corners.`]}}});
card({id:'partition-shapes',s:'M',t:'Halves, thirds and fourths of shapes',g:[1,3],pre:['shapes-2d'],cc:['1.G.A.3','2.G.A.3','3.G.A.2'],
  aka:['halves','thirds','fourths','quarters','equal shares','equal parts','partition','fair shares'],see:['A pizza is cut into 4 equal parts. What is each part called?','Is this circle cut into halves?'],
  steps:['Check the parts are all the same size. Only equal parts have fraction names.','Count the equal parts.','2 parts: halves. 3 parts: thirds. 4 parts: fourths (quarters). Each part is 1 of that many.','All the parts together make one whole: 2 halves, 3 thirds, 4 fourths.'],
  mistakes:['Naming unequal pieces as halves or thirds.','Thinking more pieces means bigger pieces: fourths are smaller than halves.'],
  words:[['equal shares','parts that are all the same size'],['whole','all the parts together']],
  gen(R){const k=R.pick([2,3,4,6,8]),nm={2:'halves',3:'thirds',4:'fourths',6:'sixths',8:'eighths'}[k];
    if(R()<.5)return{q:`A shape is cut into ${k} equal parts. What is each part called? (Give the name for all of the parts, like "halves".)`,a:N('choice',nm,{opts:opts(R,nm,['halves','thirds','fourths','sixths','eighths'])}),src:'',steps:[`There are ${k} equal parts.`,`${k} equal parts are called ${nm}. Each one is 1/${k} of the whole.`]};
    return{q:`How many ${nm} make one whole?`,a:N('num',k),src:String(k),steps:[`${nm[0].toUpperCase()+nm.slice(1)} means the whole is cut into ${k} equal parts.`,`So ${k} ${nm} make one whole.`]}}});
card({id:'measure-length',s:'M',t:'Measure and compare lengths',g:[0,3],cc:['K.MD.A.1','K.MD.A.2','1.MD.A.1','1.MD.A.2','2.MD.A.1','2.MD.A.2','2.MD.A.3','2.MD.A.4','2.MD.B.5','2.MD.B.6'],
  aka:['measure','length','how long','ruler','inches centimeters','longer shorter','compare lengths','how much longer'],see:['The pencil is 7 cm and the crayon is 4 cm. How much longer is the pencil?'],
  steps:['Line up one end of the object with the 0 on the ruler.','Read the number where the other end stops. That is the length, with its unit (cm, inches…).','To compare, subtract: longer length − shorter length = how much longer.','Smaller units give bigger numbers: a pencil is more centimeters long than inches.'],
  mistakes:['Starting at 1 instead of 0 on the ruler.','Leaving gaps or overlaps when measuring with paper clips or cubes.'],
  words:[['length','how long something is from end to end'],['unit','what you measure with, like an inch or a centimeter']],
  gen(R){const u=R.pick(['cm','inches']),[thing,cm]=R.pick([[['pencil','crayon'],[[14,19],[6,10]]],[['ribbon','string'],[[20,30],[5,18]]],[['snake','worm'],[[40,90],[5,15]]],[['book','bookmark'],[[20,30],[12,18]]]]),
      sz=([lo,hi])=>u==='cm'?R.int(lo,hi):R.int(Math.max(1,Math.round(lo/2.54)),Math.round(hi/2.54)),a=sz(cm[0]),b=Math.min(sz(cm[1]),a-1);   // sizes real objects have
    return{q:`The ${thing[0]} is ${a} ${u} long. The ${thing[1]} is ${b} ${u} long. How much longer is the ${thing[0]}?`,a:N('num',a-b),src:`${a}-${b}`,steps:[`Compare by subtracting: ${a} − ${b}.`,`${a} − ${b} = ${a-b}.`,`The ${thing[0]} is ${a-b} ${a-b===1&&u==='inches'?'inch':u} longer.`]}}});
const tfmt=m=>{m=((m%720)+720)%720;let h=Math.floor(m/60);const mm=m%60;if(h===0)h=12;return `${h}:${String(mm).padStart(2,'0')}`};
card({id:'tell-time',s:'M',t:'Tell time and find elapsed time',g:[1,3],cc:['1.MD.B.3','2.MD.C.7','3.MD.A.1'],
  aka:['time','clock','tell time','elapsed time','how long','minutes later','a.m. p.m.','hour hand minute hand'],see:['A movie starts at 3:45 and lasts 35 minutes. When does it end?'],
  steps:['The short hand shows the hour. The long hand shows the minutes: each number on the clock is 5 minutes.','For time later: add the minutes. If you pass 60 minutes, that makes 1 more hour.','For how long: count up from the start time to the end time, first to the next hour, then the rest.'],
  mistakes:['Mixing up the hour and minute hands.','Forgetting that 60 minutes (not 100) make an hour.'],
  words:[['elapsed time','how much time passes from start to end'],['a.m. / p.m.','before noon / after noon']],
  gen(R){const st=R.int(1,11)*60+R.pick([0,5,10,15,20,25,30,35,40,45,50,55]),d=R.pick([15,20,25,30,35,40,45,50,55,65,75,90]),e=st+d;
    if(R()<.5){const ans=tfmt(e),wr=[tfmt(e+10),tfmt(e-10),tfmt(st+d%60),tfmt(e+60)];return{q:`It is ${tfmt(st)}. What time will it be in ${d} minutes?`,a:N('choice',ans,{opts:opts(R,ans,wr)}),src:'',steps:[`Start at ${tfmt(st)}.`,`Add ${d} minutes: ${st%60} + ${d} = ${st%60+d} minutes past ${tfmt(st).split(':')[0]}.`,(st%60+d>=60?`That is more than 60. ${st%60+d} minutes = ${Math.floor((st%60+d)/60)} hour${Math.floor((st%60+d)/60)>1?'s':''} and ${(st%60+d)%60} minutes, so move the hour on ${Math.floor((st%60+d)/60)===1?'by 1':'by '+Math.floor((st%60+d)/60)}: ${ans}.`:`So it is ${ans}.`)]}}
    return{q:`Practice starts at ${tfmt(st)} and ends at ${tfmt(e)}. How many minutes long is it?`,a:N('num',d),src:String(d),steps:[`Count up from ${tfmt(st)} to ${tfmt(e)}.`,`${tfmt(st)} to ${tfmt(e)} is ${d} minutes.`]}}});
card({id:'money',s:'M',t:'Count money and make change',g:[1,4],cc:['2.MD.C.8','4.MD.A.2'],
  aka:['money','coins','quarters dimes nickels pennies','dollars and cents','make change','how much money','change back'],see:['3 quarters, 2 dimes and 4 pennies. How many cents?','You pay $5 for a $3.65 snack. How much change?'],
  steps:['Coin values: penny 1¢, nickel 5¢, dime 10¢, quarter 25¢. $1 = 100¢.','Count the biggest coins first, then keep counting on with the smaller ones.','For change: count up from the price to the amount paid, or subtract price from amount paid.'],
  mistakes:['Thinking a nickel is worth more than a dime because it is bigger.','Lining up dollars and cents wrong: write $3.65 as 365¢ if it helps.'],
  words:[['cents (¢)','1/100 of a dollar'],['change','money you get back when you pay too much']],
  gen(R){if(R()<.5){const q=R.int(0,3),d=R.int(0,4),k=R.int(0,3),p=R.int(1,9),v=25*q+10*d+5*k+p;
      return{q:`How many cents: ${q} quarter${q===1?'':'s'}, ${d} dime${d===1?'':'s'}, ${k} nickel${k===1?'':'s'} and ${p} penn${p===1?'y':'ies'}?`,a:N('num',v),src:`25*${q}+10*${d}+5*${k}+${p}`,steps:[`Quarters: ${q} × 25 = ${25*q}¢. Dimes: ${d} × 10 = ${10*d}¢.`,`Nickels: ${k} × 5 = ${5*k}¢. Pennies: ${p}¢.`,`Total: ${25*q} + ${10*d} + ${5*k} + ${p} = ${v}¢.`]}}
    const paid=R.pick([5,10,20]),price=R.int(100,paid*100-5)/100,ch=r2(paid-price);
    return{q:`You pay $${paid} for something that costs $${price.toFixed(2)}. How much change do you get, in dollars?`,a:N('num',ch,{tol:.001}),src:`${paid}-${price}`,steps:[`Change = paid − price = $${paid} − $${price.toFixed(2)}.`,`$${paid}.00 − $${price.toFixed(2)} = $${ch.toFixed(2)}.`]}}});
card({id:'mass-volume',s:'M',t:'Mass, liquid volume and measurement word problems',g:[3,5],pre:['unit-conversion'],cc:['3.MD.A.2','4.MD.A.1','4.MD.A.2','5.MD.A.1'],
  aka:['mass','weight','grams kilograms','liters milliliters','liquid volume','capacity','measurement word problems'],see:['A bag has 3 kg of apples and 1,500 g of pears. How many grams in all?'],
  steps:['Write every amount in the same unit first (1 kg = 1,000 g, 1 L = 1,000 mL).','Decide the operation from the story: total (add), difference (subtract), equal groups (multiply or divide).','Do the math and write the unit with your answer.'],
  mistakes:['Adding kilograms and grams without converting.','Leaving off the unit.'],
  words:[['mass','how heavy something is (grams, kilograms)'],['liquid volume','how much liquid a container holds (liters, milliliters)']],
  gen(R){const big=R.int(2,9),small=R.int(2,19)*100,[U,u,nm1,nm2]=R.pick([['kg','g','apples','pears'],['L','mL','juice','water']]);
    if(R()<.5)return{q:`A box holds ${big} ${U} of ${nm1} and ${small.toLocaleString('en-US')} ${u} of ${nm2}. How many ${u} is that in all?`,a:N('num',big*1000+small),src:`${big}*1000+${small}`,steps:[`Change ${big} ${U} to ${u}: ${big} × 1,000 = ${(big*1000).toLocaleString('en-US')} ${u}.`,`Add: ${(big*1000).toLocaleString('en-US')} + ${small.toLocaleString('en-US')} = ${(big*1000+small).toLocaleString('en-US')} ${u}.`]};
    const k=R.int(2,8),each=R.int(2,12)*50;return{q:`Each of ${k} bottles holds ${each} mL. How many mL in all?`,a:N('num',k*each),src:`${k}*${each}`,steps:[`Equal groups, so multiply: ${k} × ${each}.`,`${k} × ${each} = ${k*each} mL.`]}}});
card({id:'line-plots',s:'M',t:'Sort, count and use line plots',g:[0,5],pre:['picture-bar-graphs'],cc:['K.MD.B.3','1.MD.C.4','2.MD.D.9','2.MD.D.10','3.MD.B.3','3.MD.B.4','4.MD.B.4','5.MD.B.2'],
  aka:['line plot','dot plot','sort and count','tally','categories','data with fractions','how many more'],see:['A line plot shows ribbon lengths in inches. What is the total length?'],
  steps:['Each X (or dot) above a number is one item with that value.','To find how many have a value, count the Xs above it.','To find a total, multiply each value by how many Xs it has, then add.','To compare, subtract the counts or the values.'],
  mistakes:['Counting the number line labels instead of the Xs.','Adding the values without counting how many of each.'],
  words:[['line plot','a number line with an X for each data value'],['data','information collected, like measurements or counts']],
  gen(R){const vals=R.pick([[1,2,3,4],[1/4,1/2,3/4,1],[1/8,1/4,3/8,1/2]]),cnt=vals.map(()=>R.int(0,4));if(cnt.every(c=>!c))cnt[1]=2;
    const tot=vals.reduce((s,v,i)=>s+v*cnt[i],0),lab=v=>Number.isInteger(v)?String(v):fr(Math.round(v*8),8);
    return{q:`A line plot shows lengths in inches: ${vals.map((v,i)=>`${lab(v)} in. has ${cnt[i]} X${cnt[i]===1?'':'s'}`).join('; ')}. What is the total length of all the pieces?`,a:N('num',tot,{tol:1e-9}),src:vals.map((v,i)=>`${v}*${cnt[i]}`).join('+'),
      steps:[...vals.map((v,i)=>`${lab(v)} × ${cnt[i]} = ${lab(v*cnt[i])}`),`Add them: ${lab(tot)} inches in all.`]}}});
card({id:'area-rect',s:'M',t:'Area of rectangles (count squares, or length × width)',g:[2,5],pre:['mult-meaning'],cc:['2.G.A.2','3.MD.C.5','3.MD.C.6','3.MD.C.7','4.MD.A.3','5.NF.B.4'],
  aka:['area','square units','length times width','area of a rectangle','area of a square','rows and columns','tiling','area with fractions'],see:['A rectangle is 7 cm by 4 cm. What is its area?','A room is 12 ft by 9 ft. How many square feet?'],
  steps:['Area is how many unit squares cover a flat shape with no gaps.','For a rectangle, multiply: area = length × width (rows × squares in each row).','Write square units: cm², ft², square inches.','Missing side: divide the area by the side you know.'],
  mistakes:['Adding the sides (that is perimeter, not area).','Forgetting the units are squared.'],
  words:[['area','the space inside a flat shape, in square units'],['square unit','a square 1 unit on each side']],
  gen(R){const l=R.int(3,15),w=R.int(2,12),u=R.pick(['cm','m','ft','in']);
    if(R()<.3)return{q:`A rectangle has an area of ${l*w} ${u}² and a length of ${l} ${u}. What is its width?`,a:N('num',w),src:`${l*w}/${l}`,steps:[`Area = length × width, so width = area ÷ length.`,`${l*w} ÷ ${l} = ${w} ${u}.`]};
    return{q:`A rectangle is ${l} ${u} long and ${w} ${u} wide. What is its area?`,a:N('num',l*w),src:`${l}*${w}`,steps:[`Area = length × width.`,`${l} × ${w} = ${l*w}.`,`The area is ${l*w} ${u}².`]}}});
card({id:'perimeter',s:'M',t:'Perimeter',g:[3,5],pre:['add-regroup'],cc:['3.MD.D.8','4.MD.A.3'],
  aka:['perimeter','distance around','fence around','border','perimeter of a rectangle','missing side'],see:['A rectangle is 8 m by 5 m. What is the perimeter?','The perimeter is 30 cm and one side is 9 cm. Find the other side.'],
  steps:['Perimeter is the distance all the way around: add every side.','For a rectangle: 2 × length + 2 × width.','Missing side of a rectangle: perimeter ÷ 2 = length + width, then subtract the side you know.'],
  mistakes:['Multiplying the sides (that is area).','Adding only two sides of a rectangle instead of all four.'],
  words:[['perimeter','the total length of the sides around a shape']],
  gen(R){const l=R.int(3,20),w=R.int(2,15),u=R.pick(['cm','m','ft']);
    if(R()<.35){const P=2*(l+w);return{q:`A rectangle has a perimeter of ${P} ${u}. Its length is ${l} ${u}. What is its width?`,a:N('num',w),src:`${P}/2-${l}`,steps:[`Half the perimeter is length + width: ${P} ÷ 2 = ${P/2}.`,`Width = ${P/2} − ${l} = ${w} ${u}.`]}}
    if(R()<.5){const s=[R.int(3,12),R.int(3,12),R.int(3,12)];return{q:`A triangle has sides ${s.join(' cm, ')} cm. What is its perimeter?`,a:N('num',s[0]+s[1]+s[2]),src:s.join('+'),steps:[`Add all the sides: ${s.join(' + ')}.`,`= ${s[0]+s[1]+s[2]} cm.`]}}
    return{q:`A rectangle is ${l} ${u} long and ${w} ${u} wide. What is its perimeter?`,a:N('num',2*(l+w)),src:`2*${l}+2*${w}`,steps:[`Perimeter = 2 × length + 2 × width.`,`2 × ${l} + 2 × ${w} = ${2*l} + ${2*w} = ${2*(l+w)} ${u}.`]}}});
card({id:'area-composite',s:'M',t:'Area of combined (L-shaped) shapes',g:[3,7],pre:['area-rect'],cc:['3.MD.C.7','7.G.B.6'],
  aka:['composite shapes','compound shapes','l shape area','irregular shape area','combined rectangles','break into rectangles'],see:['An L-shaped room: a 10 × 4 rectangle joined to a 3 × 5 rectangle. Total area?'],
  steps:['Split the shape into rectangles (or triangles) that do not overlap.','Find the area of each piece.','Add the areas. (Or: area of the big rectangle minus the cut-out piece.)'],
  mistakes:['Counting an overlapping part twice.','Using a side length that belongs to a different piece.'],
  words:[['composite shape','a shape made of simpler shapes put together']],
  gen(R){const a=R.int(6,14),b=R.int(2,6),c=R.int(2,a-2),d=R.int(2,8);
    if(R()<.5)return{q:`An L-shaped floor is made of ${an(a)} ${a} m by ${b} m rectangle and ${an(c)} ${c} m by ${d} m rectangle that do not overlap. What is the total area?`,a:N('num',a*b+c*d),src:`${a}*${b}+${c}*${d}`,steps:[`First piece: ${a} × ${b} = ${a*b} m².`,`Second piece: ${c} × ${d} = ${c*d} m².`,`Total: ${a*b} + ${c*d} = ${a*b+c*d} m².`]};
    const w=R.int(8,15),h=R.int(6,12),cw=R.int(2,w-3),ch=R.int(2,h-3);
    return{q:`${cap(an(w))} ${w} cm by ${h} cm rectangle has ${an(cw)} ${cw} cm by ${ch} cm corner cut out. What area is left?`,a:N('num',w*h-cw*ch),src:`${w}*${h}-${cw}*${ch}`,steps:[`Whole rectangle: ${w} × ${h} = ${w*h} cm².`,`Cut-out: ${cw} × ${ch} = ${cw*ch} cm².`,`Left: ${w*h} − ${cw*ch} = ${w*h-cw*ch} cm².`]}}});
card({id:'angles-measure',s:'M',t:'Measure and add angles',g:[4,7],cc:['4.MD.C.5','4.MD.C.6','4.MD.C.7','4.G.A.1'],
  aka:['angles','degrees','protractor','measure an angle','acute obtuse right','missing angle','angle addition'],see:['Two angles together make 90°. One is 35°. Find the other.','Is a 120° angle acute, right or obtuse?'],
  steps:['An angle is measured in degrees (°). A full turn is 360°, a straight line 180°, a square corner (right angle) 90°.','Acute: less than 90°. Right: exactly 90°. Obtuse: between 90° and 180°.','Angles next to each other add up. To find a missing part, subtract the part you know from the whole.','With a protractor: put the center on the vertex, line 0 up with one side, read where the other side crosses.'],
  mistakes:['Reading the wrong scale on the protractor (inside vs outside numbers).','Thinking longer sides make a bigger angle.'],
  words:[['degree (°)','the unit for measuring angles; 360° is a full turn'],['right angle','a 90° angle, like the corner of a square']],
  gen(R){if(R()<.4){const a=R.int(5,175),k=a<90?'acute':a===90?'right':'obtuse';return{q:`Is a ${a}° angle acute, right or obtuse?`,a:N('choice',k,{opts:['acute','right','obtuse']}),src:'',steps:[`Compare ${a}° with 90°.`,a<90?`${a}° is less than 90°, so it is acute.`:a===90?'It is exactly 90°, a right angle.':`${a}° is between 90° and 180°, so it is obtuse.`]}}
    const W=R.pick([90,180,360]),a=R.int(10,W-10);return{q:`Two angles together make ${W}°. One is ${a}°. What is the other?`,a:N('num',W-a),src:`${W}-${a}`,steps:[`The parts add to the whole: ${a}° + ? = ${W}°.`,`? = ${W} − ${a} = ${W-a}°.`]}}});
card({id:'classify-shapes',s:'M',t:'Classify triangles and quadrilaterals',g:[3,5],pre:['angles-measure'],cc:['3.G.A.1','4.G.A.2','4.G.A.3','5.G.B.3','5.G.B.4'],
  aka:['classify shapes','types of triangles','quadrilaterals','parallelogram rhombus trapezoid','equilateral isosceles scalene','line of symmetry','parallel and perpendicular lines'],see:['A quadrilateral has 4 equal sides and 4 right angles. What is it?','How many lines of symmetry does a square have?'],
  steps:['Look at sides: are any equal? Are any parallel (never meet)? perpendicular (meet at a right angle)?','Look at angles: any right angles?','Triangles: equilateral (3 equal sides), isosceles (2 equal), scalene (none equal); right, acute or obtuse by the biggest angle.','Quadrilaterals: parallelogram (2 pairs parallel), rectangle (4 right angles), rhombus (4 equal sides), square (both), trapezoid (at least 1 pair parallel).','A square is also a rectangle, a rhombus and a parallelogram: shapes can belong to more than one group.'],
  mistakes:['Saying a square is not a rectangle: it is a special rectangle.','Confusing parallel (never meet) with perpendicular (meet at 90°).'],
  words:[['parallel','lines that never meet'],['perpendicular','lines that meet at a right angle'],['line of symmetry','a fold line where both halves match']],
  gen(R){const T=[['4 equal sides and 4 right angles','square'],['4 right angles, and opposite sides equal but not all 4','rectangle'],['4 equal sides but no right angles','rhombus'],['exactly 1 pair of parallel sides','trapezoid'],['2 pairs of parallel sides but no right angles and not all sides equal','parallelogram']];
    const TR=[['3 equal sides','equilateral'],['exactly 2 equal sides','isosceles'],['no equal sides','scalene']];
    if(R()<.5){const [d,nm]=R.pick(T);return{q:`A quadrilateral has ${d}. What is the most exact name for it?`,a:N('choice',nm,{opts:opts(R,nm,T.map(x=>x[1]))}),src:'',steps:[`Check the clues: ${d}.`,`That matches a ${nm}.`]}}
    const [d,nm]=R.pick(TR);return{q:`A triangle has ${d}. Is it equilateral, isosceles or scalene?`,a:N('choice',nm,{opts:TR.map(x=>x[1])}),src:'',steps:[`Count the equal sides: ${d}.`,`So it is ${nm}.`]}}});
card({id:'volume-prism',s:'M',t:'Volume of rectangular prisms (boxes)',g:[5,7],pre:['area-rect'],cc:['5.MD.C.3','5.MD.C.4','5.MD.C.5','6.G.A.2','7.G.B.6'],
  aka:['volume','cubic units','volume of a box','length width height','rectangular prism','cubes','how much fits inside'],see:['A box is 5 cm by 3 cm by 4 cm. What is its volume?','A tank is 2½ ft by 2 ft by 3 ft.'],
  steps:['Volume is how many unit cubes fill a solid.','Box (rectangular prism): volume = length × width × height (or area of the base × height).','Write cubic units: cm³, ft³.','Two boxes joined together: add their volumes.'],
  mistakes:['Adding the three edges instead of multiplying.','Writing square units (cm²) instead of cubic units (cm³).'],
  words:[['volume','the space inside a solid, in cubic units'],['cubic unit','a cube 1 unit on each edge']],
  gen(R){const l=R.int(2,12),w=R.int(2,9),h=R.int(2,10);
    if(R()<.25){const L=l+.5;return{q:`A box is ${num(L)} ft long, ${w} ft wide and ${h} ft high. What is its volume?`,a:N('num',L*w*h,{tol:1e-9}),src:`${L}*${w}*${h}`,steps:[`Volume = length × width × height.`,`${num(L)} × ${w} = ${num(L*w)}, and ${num(L*w)} × ${h} = ${num(L*w*h)} ft³.`]}}
    if(R()<.3)return{q:`A box has volume ${l*w*h} cm³. Its base is ${l} cm by ${w} cm. How tall is it?`,a:N('num',h),src:`${l*w*h}/(${l}*${w})`,steps:[`Base area = ${l} × ${w} = ${l*w} cm².`,`Height = volume ÷ base area = ${l*w*h} ÷ ${l*w} = ${h} cm.`]};
    return{q:`A box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume?`,a:N('num',l*w*h),src:`${l}*${w}*${h}`,steps:[`Volume = length × width × height.`,`${l} × ${w} = ${l*w}, then ${l*w} × ${h} = ${l*w*h}.`,`${l*w*h} cm³`]}}});
card({id:'area-triangle',s:'M',t:'Area of triangles, parallelograms and trapezoids',g:[6,7],pre:['area-rect'],cc:['6.G.A.1','7.G.B.6'],
  aka:['area of a triangle','half base times height','area of a parallelogram','area of a trapezoid','base and height','polygon area'],see:['A triangle has base 10 cm and height 6 cm. Find the area.','Trapezoid with bases 8 and 12, height 5.'],
  steps:['Use the height that is perpendicular (at a right angle) to the base, not the slanted side.','Parallelogram: area = base × height.','Triangle: area = ½ × base × height (half a parallelogram).','Trapezoid: area = ½ × (base 1 + base 2) × height.'],
  mistakes:['Using the slanted side as the height.','Forgetting the ½ for a triangle.'],
  words:[['base','the side the shape sits on'],['height','the straight-up distance from the base to the top, at a right angle']],
  gen(R){const b=R.int(3,20),h=R.int(2,15),t=R.int(0,2);
    if(t===0)return{q:`A triangle has a base of ${b} cm and a height of ${h} cm. What is its area?`,a:N('num',b*h/2,{tol:1e-9}),src:`${b}*${h}/2`,steps:[`Area = ½ × base × height.`,`½ × ${b} × ${h} = ${num(b*h/2)} cm².`]};
    if(t===1)return{q:`A parallelogram has a base of ${b} m and a height of ${h} m. What is its area?`,a:N('num',b*h),src:`${b}*${h}`,steps:[`Area = base × height.`,`${b} × ${h} = ${b*h} m².`]};
    const b2=R.int(2,20);return{q:`A trapezoid has bases ${b} in and ${b2} in, and height ${h} in. What is its area?`,a:N('num',(b+b2)*h/2,{tol:1e-9}),src:`(${b}+${b2})*${h}/2`,steps:[`Area = ½ × (base 1 + base 2) × height.`,`½ × (${b} + ${b2}) × ${h} = ½ × ${b+b2} × ${h} = ${num((b+b2)*h/2)} in².`]}}});
card({id:'surface-area',s:'M',t:'Surface area and nets',g:[6,7],pre:['area-rect','area-triangle'],cc:['6.G.A.4','7.G.B.6'],
  aka:['surface area','nets','wrapping paper','area of all faces','surface area of a box','cube surface area'],see:['A box is 4 by 3 by 2 cm. What is its surface area?'],
  steps:['Surface area is the total area of all the faces (what you would cover with paper).','Draw or imagine the net: the faces laid out flat.','Box: 3 pairs of matching faces. SA = 2(lw + lh + wh).','Cube with edge s: 6 faces of s², so SA = 6s².'],
  mistakes:['Finding volume instead of surface area.','Counting only 3 faces instead of all 6.'],
  words:[['net','a flat pattern that folds into a solid'],['face','one flat side of a solid']],
  gen(R){if(R()<.3){const s=R.int(2,12);return{q:`A cube has edges of ${s} cm. What is its surface area?`,a:N('num',6*s*s),src:`6*${s}*${s}`,steps:[`Each face: ${s} × ${s} = ${s*s} cm².`,`6 faces: 6 × ${s*s} = ${6*s*s} cm².`]}}
    const l=R.int(2,12),w=R.int(2,10),h=R.int(2,10),sa=2*(l*w+l*h+w*h);
    return{q:`A box is ${l} cm by ${w} cm by ${h} cm. What is its surface area?`,a:N('num',sa),src:`2*(${l}*${w}+${l}*${h}+${w}*${h})`,steps:[`Top and bottom: 2 × ${l} × ${w} = ${2*l*w}.`,`Front and back: 2 × ${l} × ${h} = ${2*l*h}.`,`Two sides: 2 × ${w} × ${h} = ${2*w*h}.`,`Total: ${2*l*w} + ${2*l*h} + ${2*w*h} = ${sa} cm².`]}}});
card({id:'polygons-coordinates',s:'M',t:'Shapes on the coordinate plane',g:[5,7],pre:['coordinate-plane'],cc:['5.G.A.1','5.G.A.2','6.G.A.3','6.NS.C.8'],
  aka:['distance on a coordinate plane','polygon on a grid','vertices coordinates','side length from coordinates','same x or same y','grid distance'],see:['How far is (2, 5) from (2, −3)?','A rectangle has corners (1, 1), (6, 1), (6, 4), (1, 4). Find its area.'],
  steps:['If two points have the same x, the distance is the difference of the y values. Same y: the difference of the x values.','If one is negative and one positive, the distance crosses 0: add the distances from 0 (absolute values).','For a rectangle, find the length and width this way, then use area or perimeter.'],
  mistakes:['Subtracting the wrong pair of coordinates.','Getting a negative distance: distance is always positive.'],
  words:[['vertex','a corner point of a shape'],['distance','how far apart two points are; never negative']],
  gen(R){const x=R.int(-8,8),y1=R.int(-9,9);let y2=R.int(-9,9);if(y2===y1)y2=y1+R.int(2,6);
    if(R()<.5)return{q:`How far apart are ${pt(x,y1)} and ${pt(x,y2)}?`,a:N('num',Math.abs(y1-y2)),src:`Math.abs(${y1}-(${y2}))`,steps:[`The x values match (${n(x)}), so use the y values.`,`|${n(y1)} − ${paren(y2)}| = ${Math.abs(y1-y2)}.`]};
    const x1=R.int(-6,2),w=R.int(2,8),y=R.int(-5,2),h=R.int(2,7);
    return{q:`A rectangle has corners ${pt(x1,y)}, ${pt(x1+w,y)}, ${pt(x1+w,y+h)} and ${pt(x1,y+h)}. What is its area?`,a:N('num',w*h),src:`Math.abs(${x1+w}-(${x1}))*Math.abs(${y+h}-(${y}))`,steps:[`Width: |${n(x1+w)} − ${paren(x1)}| = ${w}.`,`Height: |${n(y+h)} − ${paren(y)}| = ${h}.`,`Area = ${w} × ${h} = ${w*h} square units.`]}}});
card({id:'circles',s:'M',t:'Circumference and area of circles',g:[7,8],pre:['exponents'],cc:['7.G.B.4'],
  aka:['circle','circumference','area of a circle','pi','radius','diameter','pi r squared','2 pi r'],see:['A circle has radius 5 cm. Find its area.','A wheel has diameter 26 in. How far does it roll in one turn?'],
  steps:['Diameter = 2 × radius. Radius = half the diameter.','Circumference (distance around) = π × diameter = 2πr.','Area = π × radius × radius = πr².','Use π ≈ 3.14 (or the π key), and round as asked.'],
  mistakes:['Using the diameter in πr² instead of the radius.','Mixing up circumference (a length) and area (square units).'],
  words:[['radius','the distance from the center to the edge'],['diameter','the distance across through the center, 2 × radius'],['π (pi)','about 3.14159, circumference ÷ diameter for every circle']],
  gen(R){const r=R.int(2,15),useD=R()<.5,kind=R()<.5?'area':'circumference';const v=kind==='area'?Math.PI*r*r:2*Math.PI*r;
    return{q:`A circle has a ${useD?'diameter':'radius'} of ${useD?2*r:r} cm. What is its ${kind}? Round to the nearest tenth (use π ≈ 3.14159).`,a:N('num',r1(v),{tol:.21}),src:kind==='area'?`Math.PI*${r}*${r}`:`2*Math.PI*${r}`,
      steps:[useD?`Radius = ${2*r} ÷ 2 = ${r} cm.`:`Radius = ${r} cm.`,kind==='area'?`Area = πr² = π × ${r} × ${r} = π × ${r*r}.`:`Circumference = 2πr = 2 × π × ${r} = π × ${2*r}.`,`≈ ${t1(v)} ${kind==='area'?'cm²':'cm'}`]}}});
card({id:'angle-relationships',s:'M',t:'Angle pairs: complementary, supplementary, vertical',g:[7,8],pre:['angles-measure','one-step-add'],cc:['7.G.B.5','8.G.A.5'],
  aka:['complementary angles','supplementary angles','vertical angles','adjacent angles','transversal','parallel lines angles','alternate interior angles','corresponding angles'],see:['Two angles are supplementary. One is 3x + 10, the other 2x. Find x.','Vertical angles: one is 65°. The other?'],
  steps:['Complementary angles add to 90°. Supplementary angles add to 180° (a straight line).','Vertical angles (opposite each other where two lines cross) are equal.','Parallel lines cut by a transversal: corresponding and alternate interior angles are equal; same-side interior angles add to 180°.','Write an equation from the rule, then solve it.'],
  mistakes:['Mixing up complementary (90°) and supplementary (180°).','Adding vertical angles to 180° instead of setting them equal.'],
  words:[['complementary','adding to 90°'],['supplementary','adding to 180°'],['vertical angles','opposite angles where two lines cross; they are equal']],
  gen(R){const t=R.int(0,2);
    if(t===0){const a=R.int(10,80);return{q:`Two angles are complementary. One is ${a}°. What is the other?`,a:N('num',90-a),src:`90-${a}`,steps:[`Complementary angles add to 90°.`,`90 − ${a} = ${90-a}°.`]}}
    if(t===1){const a=R.int(1,9),b=R.int(1,9),c=R.int(0,40),x0=R.int(5,25);const total=(a+b)*x0+c;if(total>=180||total<30)return{q:`Vertical angles: one angle is ${x0*3}°. What is the angle opposite it?`,a:N('num',x0*3),src:`${x0*3}`,steps:['Vertical angles are equal.',`So it is also ${x0*3}°.`]};
      const d=180-total;return{q:`Two angles are supplementary. One is (${a}x + ${c+d})° and the other is ${b}x°. Find x.`,a:N('num',x0),src:`eq:${a}*x+${c+d}+${b}*x=180`,steps:[`Supplementary: (${a}x + ${c+d}) + ${b}x = 180.`,`${a+b}x + ${c+d} = 180, so ${a+b}x = ${180-c-d}.`,`x = ${180-c-d} ÷ ${a+b} = ${x0}.`]}}
    const a=R.int(30,150);return{q:`Two parallel lines are cut by a transversal. One angle is ${a}°. Its same-side interior angle is how many degrees?`,a:N('num',180-a),src:`180-${a}`,steps:['Same-side interior angles add to 180°.',`180 − ${a} = ${180-a}°.`]}}});
card({id:'triangle-angles',s:'M',t:'Angles in a triangle and when a triangle can exist',g:[7,8],pre:['angle-relationships'],cc:['7.G.A.2','8.G.A.5'],
  aka:['triangle angle sum','angles add to 180','missing angle in a triangle','exterior angle','triangle inequality','can these sides make a triangle'],see:['A triangle has angles 50° and 65°. Find the third.','Can 3 cm, 4 cm and 9 cm make a triangle?'],
  steps:['The three angles of any triangle add to 180°. Missing angle = 180 − the other two.','An exterior angle equals the sum of the two opposite inside angles.','Three lengths make a triangle only if the two shorter ones add to more than the longest.'],
  mistakes:['Using 360° (that is for quadrilaterals).','Checking the triangle rule with the wrong pair: always test the two shortest.'],
  words:[['exterior angle','the angle outside a triangle made by extending one side'],['triangle inequality','any two sides add to more than the third']],
  gen(R){if(R()<.6){const a=R.int(20,100),b=R.int(15,160-a);return{q:`A triangle has angles of ${a}° and ${b}°. What is the third angle?`,a:N('num',180-a-b),src:`180-${a}-${b}`,steps:[`Angles in a triangle add to 180°.`,`180 − ${a} − ${b} = ${180-a-b}°.`]}}
    const s=[R.int(2,12),R.int(2,12),R.int(2,15)].sort((x,y)=>x-y),okT=s[0]+s[1]>s[2]?'yes':'no';
    return{q:`Can sides of ${s[0]} cm, ${s[1]} cm and ${s[2]} cm make a triangle?`,a:N('choice',okT,{opts:['yes','no']}),src:`choice:${s[0]}+${s[1]}>${s[2]}?'yes':'no'`,steps:[`Add the two shorter sides: ${s[0]} + ${s[1]} = ${s[0]+s[1]}.`,`${s[0]+s[1]} ${okT==='yes'?'>':'≤'} ${s[2]}, so ${okT==='yes'?'yes, it makes a triangle':'no, the two short sides cannot reach'}.`]}}});
card({id:'cross-sections',s:'M',t:'Slices (cross sections) of solids',g:[7,7],pre:['shapes-2d'],cc:['7.G.A.3'],
  aka:['cross section','slice a solid','plane section','cutting a cube','cylinder slice','pyramid slice'],see:['What shape do you get slicing a cylinder parallel to its base?'],
  steps:['Imagine cutting the solid straight through with a flat knife.','Parallel to the base: you get the same shape as the base.','Straight down through a prism or cylinder (perpendicular to the base): you get a rectangle.','Through a cone or pyramid from the tip down: a triangle.'],
  mistakes:['Thinking every slice looks like the base.'],
  words:[['cross section','the flat face you see after slicing a solid']],
  gen(R){const T=[['a cylinder','parallel to its base','circle'],['a cylinder','straight down through its center, perpendicular to the base','rectangle'],['a cube','parallel to one face','square'],['a cone','parallel to its base','circle'],['a cone','straight down through its tip','triangle'],['a rectangular pyramid','parallel to its base','rectangle'],['a sphere','in any direction','circle']];
    const [s,d,a]=R.pick(T);return{q:`You slice ${s} ${d}. What shape is the cross section?`,a:N('choice',a,{opts:opts(R,a,['circle','rectangle','square','triangle'])}),src:'',steps:[`Picture the cut: ${d}.`,`The flat face left is a ${a}.`]}}});
const tfn=[['translate',(x,y,a,b)=>[x+a,y+b]],['reflect over the x-axis',(x,y)=>[x,-y]],['reflect over the y-axis',(x,y)=>[-x,y]],['rotate 90° counterclockwise about the origin',(x,y)=>[-y,x]],['rotate 180° about the origin',(x,y)=>[-x,-y]],['rotate 90° clockwise about the origin',(x,y)=>[y,-x]]];
card({id:'transform-shapes',s:'M',t:'Translate, reflect, rotate and dilate shapes',g:[8,9],pre:['coordinate-plane'],cc:['8.G.A.1','8.G.A.2','8.G.A.3','8.G.A.4'],
  aka:['transformations of shapes','translation','reflection','rotation','dilation','congruent','similar figures','image of a point','flip slide turn'],see:['Reflect (3, −2) over the x-axis.','Rotate (2, 5) 90° counterclockwise about the origin.','Dilate (4, −6) by a scale factor of 1/2.'],
  steps:['Translate (slide) by a right and b up: (x, y) → (x + a, y + b).','Reflect over the x-axis: (x, y) → (x, −y). Over the y-axis: (x, y) → (−x, y).','Rotate about the origin: 90° counterclockwise (x, y) → (−y, x); 180° (x, y) → (−x, −y); 90° clockwise (x, y) → (y, −x).','Dilate from the origin by scale factor k: (x, y) → (kx, ky). Slides, flips and turns keep size (congruent); dilations keep shape (similar).'],
  mistakes:['Flipping the wrong coordinate for a reflection.','Mixing up clockwise and counterclockwise rules.'],
  words:[['image','the new point or shape after a transformation'],['congruent','same shape and size'],['similar','same shape, possibly a different size']],
  gen(R){const x=R.nz(-8,8),y=R.nz(-8,8);if(R()<.2){const k=R.pick([2,3,.5]),X=k===.5?x*2:x,Y=k===.5?y*2:y;return{q:`Dilate the point ${pt(X,Y)} from the origin by a scale factor of ${k===.5?'1/2':k}.`,a:N('pair',[X*k,Y*k]),src:`pair:[${X}*${k},${Y}*${k}]`,steps:[`Multiply both coordinates by ${k===.5?'1/2':k}.`,`${pt(X,Y)} → ${pt(X*k,Y*k)}`]}}
    const [nm,f]=R.pick(tfn),a=R.nz(-6,6),b=R.nz(-6,6),[X,Y]=f(x,y,a,b);
    const desc=nm==='translate'?`translate ${Math.abs(a)} ${a>0?'right':'left'} and ${Math.abs(b)} ${b>0?'up':'down'}`:nm;
    return{q:`Find the image of ${pt(x,y)} after you ${desc}.`,a:N('pair',[X,Y]),src:`pair:[${X},${Y}]`,steps:[nm==='translate'?`Add ${n(a)} to x and ${n(b)} to y.`:`Rule: ${({'reflect over the x-axis':'(x, y) → (x, −y)','reflect over the y-axis':'(x, y) → (−x, y)','rotate 90° counterclockwise about the origin':'(x, y) → (−y, x)','rotate 180° about the origin':'(x, y) → (−x, −y)','rotate 90° clockwise about the origin':'(x, y) → (y, −x)'})[nm]}.`,`${pt(x,y)} → ${pt(X,Y)}`]}}});
card({id:'pythagorean',s:'M',t:'Pythagorean theorem',g:[8,9],pre:['square-roots','exponents'],cc:['8.G.B.6','8.G.B.7'],
  aka:['pythagorean theorem','pythagoras','a squared plus b squared','hypotenuse','right triangle missing side','legs of a right triangle','ladder problem'],see:['A right triangle has legs 6 and 8. Find the hypotenuse.','A 13 ft ladder reaches 12 ft up a wall. How far is its foot from the wall?'],
  steps:['Only for right triangles. The hypotenuse c is the longest side, opposite the right angle; a and b are the legs.','a² + b² = c².','Missing hypotenuse: c = √(a² + b²). Missing leg: a = √(c² − b²).','Round as asked, and check the hypotenuse is the longest side.'],
  mistakes:['Adding when finding a leg (you subtract: c² − b²).','Forgetting to take the square root at the end.'],
  words:[['hypotenuse','the longest side of a right triangle, across from the right angle'],['legs','the two sides that make the right angle']],
  gen(R){const T=R.pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[6,8,10],[9,12,15],[20,21,29]]);
    if(R()<.25){const a=R.int(2,12),b=R.int(2,12),c=Math.sqrt(a*a+b*b);return{q:`A right triangle has legs ${a} cm and ${b} cm. How long is the hypotenuse, to the nearest tenth?`,a:N('num',r1(c),{tol:.051}),src:`Math.sqrt(${a}**2+${b}**2)`,steps:[`c² = ${a}² + ${b}² = ${a*a} + ${b*b} = ${a*a+b*b}.`,`c = √${a*a+b*b} ≈ ${r1(c)} cm.`]}}
    if(R()<.5)return{q:`A right triangle has legs ${T[0]} and ${T[1]}. How long is the hypotenuse?`,a:N('num',T[2]),src:`Math.sqrt(${T[0]}**2+${T[1]}**2)`,steps:[`c² = ${T[0]}² + ${T[1]}² = ${T[0]**2} + ${T[1]**2} = ${T[2]**2}.`,`c = √${T[2]**2} = ${T[2]}.`]};
    return{q:`A ${T[2]} ft ladder leans on a wall and reaches ${T[1]} ft up. How far is the bottom of the ladder from the wall?`,a:N('num',T[0]),src:`Math.sqrt(${T[2]}**2-${T[1]}**2)`,steps:[`The ladder is the hypotenuse: a² + ${T[1]}² = ${T[2]}².`,`a² = ${T[2]**2} − ${T[1]**2} = ${T[0]**2}.`,`a = √${T[0]**2} = ${T[0]} ft.`]}}});
card({id:'distance-formula',s:'M',t:'Distance between two points',g:[8,10],pre:['pythagorean'],cc:['8.G.B.8','G-GPE.B.7'],
  aka:['distance formula','distance between two points','length of a segment','how far apart points','pythagorean on a graph'],see:['Find the distance between (1, 2) and (4, 6).'],
  steps:['Find how far apart the x values are: Δx = x₂ − x₁. Same for y: Δy = y₂ − y₁.','These are the legs of a right triangle.','Distance = √(Δx² + Δy²).'],
  mistakes:['Adding the coordinates instead of subtracting.','Forgetting that a negative difference squared is positive.'],
  words:[['segment','the straight path between two points']],
  gen(R){const T=R.pick([[3,4],[5,12],[6,8],[8,15],[1,1],[2,3],[4,7]]),x=R.int(-6,6),y=R.int(-6,6),sx=R.sign(),sy=R.sign(),x2=x+sx*T[0],y2=y+sy*T[1],d=Math.hypot(T[0],T[1]),exact=Number.isInteger(d);
    return{q:`Find the distance between ${pt(x,y)} and ${pt(x2,y2)}${exact?'':', to the nearest tenth'}.`,a:N('num',exact?d:r1(d),{tol:exact?undefined:.051}),src:`Math.sqrt((${x2}-(${x}))**2+(${y2}-(${y}))**2)`,
      steps:[`Δx = ${n(x2)} − ${paren(x)} = ${n(x2-x)}. Δy = ${n(y2)} − ${paren(y)} = ${n(y2-y)}.`,`d = √(${paren(x2-x)}² + ${paren(y2-y)}²) = √${T[0]**2+T[1]**2}.`,exact?`d = ${d}`:`d ≈ ${r1(d)}`]}}});
card({id:'volume-cylinder',s:'M',t:'Volume of cylinders, cones and spheres',g:[8,10],pre:['circles','volume-prism'],cc:['8.G.C.9','G-GMD.A.3'],
  aka:['volume of a cylinder','volume of a cone','volume of a sphere','pi r squared h','one third','4/3 pi r cubed','can volume'],see:['A can has radius 3 cm and height 10 cm. Find its volume.'],
  steps:['Cylinder: V = πr²h (area of the circle base × height).','Cone: V = ⅓πr²h (one third of the cylinder with the same base and height).','Sphere: V = (4/3)πr³.','Use the radius, not the diameter. Round as asked; units are cubic.'],
  mistakes:['Using the diameter instead of the radius.','Forgetting the ⅓ for a cone.'],
  words:[['cylinder','a solid with two circle bases, like a can'],['cone','a solid with one circle base and a point'],['sphere','a perfectly round ball']],
  gen(R){const r=R.int(1,10),h=R.int(2,15),t=R.int(0,2),V=[Math.PI*r*r*h,Math.PI*r*r*h/3,4/3*Math.PI*r**3][t],nm=['cylinder','cone','sphere'][t];
    return{q:`Find the volume of a ${nm} with radius ${r} cm${t<2?` and height ${h} cm`:''}. Round to the nearest whole number.`,a:N('num',Math.round(V),{tol:.51}),src:[`Math.PI*${r}**2*${h}`,`Math.PI*${r}**2*${h}/3`,`4/3*Math.PI*${r}**3`][t],
      steps:[[`V = πr²h = π × ${r}² × ${h} = π × ${r*r*h}.`,`V = ⅓πr²h = ⅓ × π × ${r}² × ${h} = π × ${(r*r*h)%3?(r*r*h)+'/3':r*r*h/3}.`,`V = (4/3)πr³ = (4/3) × π × ${r**3}.`][t],`V ≈ ${Math.round(V)} cm³`]}}});
card({id:'right-triangle-trig',s:'M',t:'Right-triangle trigonometry (SOH-CAH-TOA)',g:[10,10],pre:['pythagorean'],cc:['G-SRT.C.6','G-SRT.C.8'],
  aka:['trigonometry','sohcahtoa','sine cosine tangent','sin cos tan','find a side with trig','angle of elevation','opposite adjacent hypotenuse'],see:['In a right triangle, angle 35° and hypotenuse 10. Find the side opposite the angle.'],
  steps:['Label the sides from the angle you know: opposite (across), adjacent (next to it, not the hypotenuse), hypotenuse (longest).','SOH: sin = opposite ÷ hypotenuse. CAH: cos = adjacent ÷ hypotenuse. TOA: tan = opposite ÷ adjacent.','Pick the one that uses the side you know and the side you want, then solve.','Make sure the calculator is in degrees.'],
  mistakes:['Labeling opposite and adjacent from the wrong angle.','Calculator in radians instead of degrees.'],
  words:[['opposite','the side across from the angle'],['adjacent','the side next to the angle that is not the hypotenuse']],
  gen(R){const A=R.int(15,75),h=R.int(5,30),t=R.int(0,2),rad=A*Math.PI/180;
    if(t===0){const v=h*Math.sin(rad);return{q:`A right triangle has ${/^(8|11|18)$|^8\d$/.test(String(A))?'an':'a'} ${A}° angle and a hypotenuse of ${h}. How long is the side opposite the ${A}° angle? Round to the nearest tenth.`,a:N('num',r1(v),{tol:.051}),src:`${h}*Math.sin(${A}*Math.PI/180)`,steps:['Opposite and hypotenuse: use sine.',`sin ${A}° = opposite ÷ ${h}, so opposite = ${h} × sin ${A}°.`,`≈ ${t1(v)}`]}}
    if(t===1){const v=h*Math.cos(rad);return{q:`A right triangle has ${/^(8|11|18)$|^8\d$/.test(String(A))?'an':'a'} ${A}° angle and a hypotenuse of ${h}. How long is the side adjacent to the ${A}° angle? Round to the nearest tenth.`,a:N('num',r1(v),{tol:.051}),src:`${h}*Math.cos(${A}*Math.PI/180)`,steps:['Adjacent and hypotenuse: use cosine.',`adjacent = ${h} × cos ${A}°.`,`≈ ${t1(v)}`]}}
    const v=h*Math.tan(rad);return{q:`You stand ${h} m from a tree. The angle up to its top is ${A}°. How tall is the tree, to the nearest tenth? (Ignore your height.)`,a:N('num',r1(v),{tol:.051}),src:`${h}*Math.tan(${A}*Math.PI/180)`,steps:['Opposite (height) and adjacent (distance): use tangent.',`height = ${h} × tan ${A}°.`,`≈ ${t1(v)} m`]}}});
card({id:'units-quantities',s:'M',t:'Units in formulas and sensible rounding',g:[6,9],pre:['unit-rate'],cc:['N-Q.A.1','N-Q.A.2','N-Q.A.3'],
  aka:['units','unit analysis','what unit is the answer','precision','sensible rounding','significant figures','miles per hour units'],see:['A car goes 150 miles in 2.5 hours. What is its speed, and in what units?'],
  steps:['Carry the units through the math: miles ÷ hours gives miles per hour.','Units that are the same on top and bottom cancel.','Round to a sensible precision: no more exact than the measurements you started with.'],
  mistakes:['Dropping the units, or writing the wrong ones (hours per mile instead of miles per hour).'],
  words:[['rate unit','a unit like miles per hour, made by dividing two units'],['precision','how exact a number is']],
  gen(R){const h=R.pick([1.5,2,2.5,3,4]),s=R.int(30,70),d=s*h;
    if(R()<.5){const u=`miles per hour`;return{q:`A car travels ${num(d)} miles in ${num(h)} hours. Which unit is its speed in?`,a:N('choice',u,{opts:opts(R,u,['hours per mile','miles','miles times hours'])}),src:'',steps:['Speed = distance ÷ time.','miles ÷ hours = miles per hour.']}}
    return{q:`A car travels ${num(d)} miles in ${num(h)} hours. What is its speed in miles per hour?`,a:N('num',s),src:`${d}/${h}`,steps:[`Speed = distance ÷ time = ${num(d)} mi ÷ ${num(h)} h.`,`= ${s} miles per hour.`]}}});

/* ================= S. Statistics and probability ================= */
const sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/a.length;
const median=a=>{const b=a.slice().sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
const sorted=a=>a.slice().sort((x,y)=>x-y);
const list=a=>a.map(n).join(', ');
function quart(a){const b=sorted(a),h=b.length>>1;const lo=b.slice(0,h),hi=b.slice(b.length%2?h+1:h);return[median(lo),median(b),median(hi)]}
card({id:'stat-questions',s:'S',t:'Statistical questions and kinds of data',g:[6,7],cc:['6.SP.A.1','6.SP.B.5a','6.SP.B.5b'],
  aka:['statistical question','variability','survey question','data collection','what is a statistical question'],see:['Is "How tall are the students in my class?" a statistical question?'],
  steps:['A statistical question expects answers that vary (different people or times give different answers).','"How old am I?" has one answer: not statistical. "How old are the students in my school?" varies: statistical.','When you describe data, say what was measured, how, the units, and how many observations.'],
  mistakes:['Thinking any question with numbers is statistical.'],
  words:[['variability','how much the answers differ from each other'],['observation','one data value']],
  gen(R){const S=[['How many pets do students in my class have?','yes'],['How tall is the school flagpole?','no'],['How many minutes do 7th graders read each night?','yes'],['What is the date today?','no'],['How much do apples at this store weigh?','yes'],['How many letters are in my first name?','no'],['What are the test scores in our grade?','yes'],['How far is it from my house to school?','no']];
    const [q,a]=R.pick(S);return{q:`Is this a statistical question? "${q}"`,a:N('choice',a,{opts:['yes','no']}),src:'',steps:['Ask: would different people, things or times give different answers?',a==='yes'?'Yes: the answers vary, so it is statistical.':'No: there is just one answer, so it is not statistical.']}}});
card({id:'mean-median-mode',s:'S',t:'Mean, median and mode',g:[6,9],cc:['6.SP.A.2','6.SP.A.3','6.SP.B.5c','S-ID.A.2'],
  aka:['mean','average','median','mode','middle number','measures of center','find the average'],see:['Find the mean of 4, 8, 6, 5, 7.','Find the median of 12, 3, 9, 15.'],
  methods:[{n:'Mean (average)',steps:['Add all the values.','Divide by how many values there are.']},{n:'Median (middle)',steps:['Put the values in order from least to greatest.','The median is the middle one. With an even count, it is the mean of the two middle values.']},{n:'Mode (most common)',steps:['Count how often each value appears.','The mode is the value that appears most. There can be more than one, or none.']}],
  mistakes:['Finding the middle of the list without putting it in order first.','Dividing by the wrong count for the mean.'],
  words:[['mean','the sum divided by the count'],['median','the middle value in order'],['mode','the most common value']],
  gen(R){const k=R.int(5,8),a=Array.from({length:k},()=>R.int(1,30));const t=R.int(0,1);
    if(t===0){const m=mean(a);return{q:`Find the mean of: ${list(a)}.${Number.isInteger(m)?'':' Round to the nearest tenth.'}`,a:N('num',Number.isInteger(m)?m:r1(m),{tol:Number.isInteger(m)?undefined:.051}),src:`(${a.join('+')})/${k}`,steps:[`Sum: ${a.join(' + ')} = ${sum(a)}.`,`Divide by ${k}: ${sum(a)} ÷ ${k} ${Number.isInteger(m)?'= '+m:'≈ '+t1(m)}.`]}}
    const md=median(a);return{q:`Find the median of: ${list(a)}.`,a:N('num',md),src:`[${a}].sort((x,y)=>x-y)[${k>>1}]*${k%2}+([${a}].sort((x,y)=>x-y)[${(k>>1)-1}]+[${a}].sort((x,y)=>x-y)[${k>>1}])/2*${1-k%2}`,steps:[`In order: ${list(sorted(a))}.`,k%2?`The middle (value number ${(k+1)/2}) is ${md}.`:`Two middle values: ${sorted(a)[k/2-1]} and ${sorted(a)[k/2]}. Their mean is ${num(md)}.`]}}});
card({id:'spread',s:'S',t:'Range, interquartile range and mean absolute deviation',g:[6,9],pre:['mean-median-mode'],cc:['6.SP.A.3','6.SP.B.5c','S-ID.A.2'],
  aka:['range','interquartile range','iqr','quartiles','mean absolute deviation','mad','spread','variability'],see:['Find the IQR of 2, 4, 5, 7, 9, 11, 12, 15.','Find the MAD of 3, 5, 7, 9.'],
  methods:[{n:'Range and IQR',steps:['Range = greatest − least.','Order the data and find the median. Q1 is the median of the lower half, Q3 of the upper half (leave the middle value out if the count is odd).','IQR = Q3 − Q1: the spread of the middle half.']},{n:'Mean absolute deviation',steps:['Find the mean.','Find how far each value is from the mean (always positive).','MAD = the mean of those distances.']}],
  mistakes:['Including the median in both halves when the count is odd.','Letting a distance from the mean be negative.'],
  words:[['quartiles','Q1, median, Q3: they cut ordered data into 4 equal groups'],['IQR','Q3 − Q1'],['MAD','the average distance from the mean']],
  gen(R){const k=R.pick([6,7,8,9]),a=Array.from({length:k},()=>R.int(1,40)),t=R.int(0,2);
    if(t===0)return{q:`Find the range of: ${list(a)}.`,a:N('num',Math.max(...a)-Math.min(...a)),src:`Math.max(${a})-Math.min(${a})`,steps:[`Greatest: ${Math.max(...a)}. Least: ${Math.min(...a)}.`,`Range = ${Math.max(...a)} − ${Math.min(...a)} = ${Math.max(...a)-Math.min(...a)}.`]};
    if(t===1){const [q1,,q3]=quart(a);return{q:`Find the interquartile range (IQR) of: ${list(a)}.`,a:N('num',q3-q1),src:'',steps:[`In order: ${list(sorted(a))}.`,`Q1 (middle of the lower half) = ${num(q1)}. Q3 (middle of the upper half) = ${num(q3)}.`,`IQR = ${num(q3)} − ${num(q1)} = ${num(q3-q1)}.`]}}
    const b=Array.from({length:4},()=>R.int(1,20));const mm=mean(b);const mad=mean(b.map(x=>Math.abs(x-mm)));
    return{q:`Find the mean absolute deviation (MAD) of: ${list(b)}.`,a:N('num',r2(mad),{tol:.006}),src:`[${b}].map(x=>Math.abs(x-(${b.join('+')})/4)).reduce((s,x)=>s+x,0)/4`,steps:[`Mean: (${b.join(' + ')}) ÷ 4 = ${num(mm)}.`,`Distances: ${b.map(x=>num(Math.abs(x-mm))).join(', ')}.`,`MAD = (${b.map(x=>num(Math.abs(x-mm))).join(' + ')}) ÷ 4 = ${num(r2(mad))}.`]}}});
card({id:'data-displays',s:'S',t:'Dot plots, histograms and box plots',g:[6,9],pre:['spread'],cc:['6.SP.B.4','S-ID.A.1'],
  aka:['box plot','box and whisker','histogram','dot plot','five number summary','minimum maximum','read a data display'],see:['Make the five-number summary for a box plot of 3, 5, 6, 8, 10, 12, 15.'],
  steps:['Dot plot: one dot per value above a number line.','Histogram: bars show how many values fall in each interval (bin); the bars touch.','Box plot: from the five-number summary: minimum, Q1, median, Q3, maximum. The box is the middle half (Q1 to Q3).'],
  mistakes:['Reading a histogram bar as one value instead of a count for an interval.','Thinking a longer whisker has more data in it (each whisker holds about a quarter).'],
  words:[['five-number summary','min, Q1, median, Q3, max'],['bin','an interval of values in a histogram']],
  gen(R){const k=R.pick([7,9,11]),a=Array.from({length:k},()=>R.int(1,50)),[q1,md,q3]=quart(a),which=R.pick([['Q1',q1],['median',md],['Q3',q3],['maximum',Math.max(...a)],['minimum',Math.min(...a)]]);
    return{q:`For a box plot of ${list(a)}, what is the ${which[0]}?`,a:N('num',which[1]),src:which[0]==='maximum'?`Math.max(${a})`:which[0]==='minimum'?`Math.min(${a})`:'',steps:[`In order: ${list(sorted(a))}.`,`Five-number summary: min ${Math.min(...a)}, Q1 ${num(q1)}, median ${num(md)}, Q3 ${num(q3)}, max ${Math.max(...a)}.`,`The ${which[0]} is ${num(which[1])}.`]}}});
card({id:'describe-distribution',s:'S',t:'Shape, center, spread and outliers',g:[6,9],pre:['spread'],cc:['6.SP.A.2','6.SP.B.5d','S-ID.A.2','S-ID.A.3'],
  aka:['outlier','skewed','symmetric','shape of data','which measure of center','describe a distribution','1.5 iqr rule'],see:['Is 48 an outlier in 10, 12, 13, 15, 16, 48?','Which is better here, mean or median?'],
  steps:['Shape: symmetric (balanced), skewed right (long tail to the right), or skewed left.','An outlier is far from the rest. Rule: below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR.','With outliers or skew, the median and IQR describe the data better than the mean and range.'],
  mistakes:['Using the mean to describe data with a big outlier.'],
  words:[['outlier','a value far away from the others'],['skewed','lopsided, with a long tail on one side']],
  gen(R){const base=Array.from({length:6},()=>R.int(10,20)),out=R()<.5?R.int(40,60):R.int(21,24),a=[...base,out],[q1,,q3]=quart(a),iqr=q3-q1,isOut=out>q3+1.5*iqr?'yes':'no';
    return{q:`Use the 1.5 × IQR rule. Is ${out} an outlier in: ${list(sorted(a))}?`,a:N('choice',isOut,{opts:['yes','no']}),src:`choice:${out}>${q3}+1.5*(${q3}-${q1})?'yes':'no'`,steps:[`Q1 = ${num(q1)}, Q3 = ${num(q3)}, IQR = ${num(iqr)}.`,`Upper fence: ${num(q3)} + 1.5 × ${num(iqr)} = ${num(q3+1.5*iqr)}.`,`${out} is ${isOut==='yes'?'above':'not above'} ${num(q3+1.5*iqr)}, so ${isOut==='yes'?'it is an outlier':'it is not an outlier'}.`]}}});
card({id:'sampling',s:'S',t:'Samples and predictions about a population',g:[7,9],pre:['proportion-missing'],cc:['7.SP.A.1','7.SP.A.2','S-IC.A.1','S-IC.B.3'],
  aka:['sample','population','random sample','biased sample','make a prediction','survey results','estimate the population'],see:['In a random sample of 50 students, 12 walk to school. About how many of the 600 students walk?'],
  steps:['A sample is a smaller group that stands for the whole population. Random samples are fair; samples that leave out groups are biased.','Find the sample rate: part ÷ sample size.','Multiply by the population size (or set up a proportion).'],
  mistakes:['Trusting a biased sample, like asking only your friends.','Dividing by the population instead of the sample size.'],
  words:[['population','the whole group you want to know about'],['random sample','a sample where everyone has the same chance of being picked'],['biased','unfair in a way that tilts results']],
  gen(R){const S=R.pick([20,25,40,50,80,100]),pop=S*R.int(5,30),p=R.int(1,S-1);
    return{q:`In a random sample of ${S} students, ${p} said they walk to school. Predict how many of all ${pop.toLocaleString('en-US')} students walk.`,a:N('num',p*pop/S,{tol:.5}),src:`${p}/${S}*${pop}`,steps:[`Sample rate: ${p} ÷ ${S}.`,`Prediction: ${p}/${S} × ${pop} = ${num(p*pop/S)} students.`]}}});
card({id:'compare-populations',s:'S',t:'Compare two groups using center and spread',g:[7,9],pre:['spread'],cc:['7.SP.B.3','7.SP.B.4','S-ID.A.2'],
  aka:['compare two data sets','compare groups','difference of means','overlap','mean absolute deviation compare','which group is taller'],see:['Team A mean 62 in, Team B mean 68 in, both with MAD 3. How many MADs apart are the means?'],
  steps:['Compare centers: find the difference between the means (or medians).','Compare that difference with the spread: divide it by the MAD (or IQR).','A difference of 2 or more MADs means the groups are clearly different; under 1 means lots of overlap.'],
  mistakes:['Saying two groups differ just because their means differ a little.'],
  words:[['overlap','how much two data sets share the same values']],
  gen(R){const m1=R.int(40,80),d=R.int(2,15),mad=R.pick([2,3,4,5]);
    return{q:`Group A has mean ${m1}, Group B has mean ${m1+d}. Both have a mean absolute deviation of ${mad}. How many MADs apart are the means?`,a:N('num',r2(d/mad),{tol:.006}),src:`(${m1+d}-${m1})/${mad}`,steps:[`Difference of means: ${m1+d} − ${m1} = ${d}.`,`Divide by the MAD: ${d} ÷ ${mad} = ${num(r2(d/mad))}.`,d/mad>=2?'That is 2 or more, so the groups are clearly different.':'That is under 2, so the groups overlap a lot.']}}});
card({id:'probability',s:'S',t:'Probability of one event',g:[7,9],pre:['fraction-meaning'],cc:['7.SP.C.5','7.SP.C.7','7.SP.C.7a','S-CP.A.1'],
  aka:['probability','chance','likely unlikely','odds','probability of an event','spinner','bag of marbles','dice probability'],see:['A bag has 3 red, 5 blue and 2 green marbles. What is P(blue)?'],
  steps:['P(event) = number of ways it can happen ÷ total number of equally likely outcomes.','Probability is between 0 (impossible) and 1 (certain). ½ means equally likely to happen or not.','P(not A) = 1 − P(A).'],
  mistakes:['Putting the favorable count over the unfavorable count instead of over the total.'],
  words:[['outcome','one possible result'],['event','the outcome or outcomes you are interested in'],['complement','the event not happening']],
  gen(R){const c=[R.int(1,8),R.int(1,8),R.int(1,8)],nm=['red','blue','green'],i=R.int(0,2),T=sum(c),not=R()<.3;
    return{q:`A bag has ${c[0]} red, ${c[1]} blue and ${c[2]} green marbles. You pick one without looking. What is P(${not?'not '+nm[i]:nm[i]})? Give a fraction.`,a:N('num',(not?T-c[i]:c[i])/T,{frac:true}),src:`${not?T-c[i]:c[i]}/${T}`,steps:[`Total marbles: ${c.join(' + ')} = ${T}.`,not?`Not ${nm[i]}: ${T} − ${c[i]} = ${T-c[i]}.`:`${nm[i][0].toUpperCase()+nm[i].slice(1)}: ${c[i]}.`,`P = ${not?T-c[i]:c[i]}/${T}${gcd(not?T-c[i]:c[i],T)>1?' = '+fr(not?T-c[i]:c[i],T):''}`]}}});
card({id:'experimental-probability',s:'S',t:'Experimental vs theoretical probability',g:[7,8],pre:['probability'],cc:['7.SP.C.6','7.SP.C.7b'],
  aka:['experimental probability','relative frequency','theoretical probability','predict how many times','simulation','long run'],see:['A coin landed heads 28 times in 50 flips. What is the experimental probability of heads?','About how many 6s in 300 rolls of a die?'],
  steps:['Experimental probability = times it happened ÷ total trials.','Theoretical probability comes from the outcomes (a fair die: 1/6 for each number).','Expected count = probability × number of trials. With more trials, experimental results get closer to theoretical.'],
  mistakes:['Expecting results to match theory exactly in a small number of trials.'],
  words:[['relative frequency','how often something happened ÷ total tries'],['trial','one try of the experiment']],
  gen(R){if(R()<.5){const T=R.pick([20,25,40,50,100]),h=R.int(1,T-1);return{q:`A spinner landed on red ${h} times in ${T} spins. What is the experimental probability of red? Give a fraction or decimal.`,a:N('num',h/T),src:`${h}/${T}`,steps:[`Experimental probability = times red ÷ total spins.`,`${h}/${T}${gcd(h,T)>1?' = '+fr(h,T):''} = ${num(h/T)}`]}}
    const s=R.pick([4,6,8,12]),T=s*R.int(5,30);return{q:`You roll a fair ${s===6?'number cube':s+'-sided die'} ${T} times. About how many times should you expect to roll a 1?`,a:N('num',T/s),src:`${T}/${s}`,steps:[`P(1) = 1/${s}.`,`Expected: 1/${s} × ${T} = ${T/s}.`]}}});
card({id:'compound-probability',s:'S',t:'Compound events: lists, tables and tree diagrams',g:[7,10],pre:['probability','mult-fractions'],cc:['7.SP.C.8','7.SP.C.8a','7.SP.C.8b','7.SP.C.8c','S-CP.A.2','S-CP.B.8'],
  aka:['compound probability','sample space','tree diagram','independent events','and probability','two coins','dice and coin','counting outcomes'],see:['You flip a coin and roll a die. What is P(heads and 5)?','How many outcomes when you roll two dice?'],
  steps:['List the sample space (all outcomes) with a list, table or tree diagram. Count by multiplying: 2 coin sides × 6 die faces = 12 outcomes.','For independent events (one does not change the other): P(A and B) = P(A) × P(B).','Or count: ways it happens ÷ total outcomes.'],
  mistakes:['Adding the probabilities instead of multiplying for "and".'],
  words:[['sample space','the list of all possible outcomes'],['independent','one event does not change the chances of the other']],
  gen(R){const t=R.int(0,2);
    if(t===0){const k=R.int(1,6);return{q:`You flip a coin and roll a number cube. What is P(heads and ${k})? Give a fraction.`,a:N('num',1/12,{frac:true}),src:`1/2*1/6`,steps:['P(heads) = 1/2. P('+k+') = 1/6.','Independent, so multiply: 1/2 × 1/6 = 1/12.']}}
    if(t===1){const sm=R.int(2,12),w=6-Math.abs(7-sm);return{q:`You roll two number cubes. What is the probability the sum is ${sm}? Give a fraction.`,a:N('num',w/36,{frac:true}),src:`${(()=>{let c=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a+b===sm)c++;return c})()}/36`,steps:['There are 6 × 6 = 36 equally likely outcomes.',`Pairs that add to ${sm}: ${w}.`,`P = ${w}/36${gcd(w,36)>1?' = '+fr(w,36):''}`]}}
    const a=R.int(2,5),b=R.int(2,5),c=R.int(2,4);return{q:`A meal has ${a} main choices, ${b} sides and ${c} drinks. How many different meals are possible?`,a:N('num',a*b*c),src:`${a}*${b}*${c}`,steps:['Multiply the choices (counting principle).',`${a} × ${b} × ${c} = ${a*b*c}.`]}}});
card({id:'scatter-plots',s:'S',t:'Scatter plots and lines of fit',g:[8,9],pre:['slope-intercept'],cc:['8.SP.A.1','8.SP.A.2','8.SP.A.3','S-ID.B.6','S-ID.B.6a','S-ID.B.6c','S-ID.C.7'],
  aka:['scatter plot','line of best fit','trend line','positive association','negative association','predict with a line','correlation'],see:['A line of fit is y = 2.5x + 40. Predict y when x = 12.','What does the slope mean in context?'],
  steps:['Look at the pattern: going up (positive association), going down (negative), or no pattern.','A line of fit goes through the middle of the points. Write it as y = mx + b.','Predict by putting x into the equation.','Slope = change in y for each 1 more of x. Intercept = y when x is 0 (if that makes sense).'],
  mistakes:['Predicting far outside the data (extrapolating) and trusting it.','Reading slope as the y value instead of a rate.'],
  words:[['association','a pattern between two variables'],['line of fit','a line that follows the trend of the points']],
  gen(R){const m=R.pick([1.5,2,2.5,3,-1.5,-2,4,0.5]),b=R.int(5,60),x=R.int(2,20);
    if(R()<.4){const v=m>0?'positive':'negative';return{q:`A line of fit for a scatter plot is y = ${num(m)}x + ${b}. Is the association positive or negative?`,a:N('choice',v,{opts:['positive','negative','none']}),src:`choice:${m}>0?'positive':'negative'`,steps:[`The slope is ${num(m)}.`,`${m>0?'Positive slope: as x goes up, y goes up':'Negative slope: as x goes up, y goes down'}, so the association is ${v}.`]}}
    const X=m>0?Math.max(1,Math.min(x,Math.floor((100-b)/m))):Math.max(1,Math.min(x,Math.floor(b/-m)));   // keeps y between 0 and 100
    return{q:m>0?`The line of fit for study hours (x) and test score (y) is y = ${num(m)}x + ${b}. Predict the score when x = ${X}.`:`The line of fit for a scatter plot is y = ${num(m)}x + ${b}. Predict y when x = ${X}.`,a:N('num',m*X+b,{tol:1e-9}),src:`${m}*${X}+${b}`,steps:[`Put x = ${X} in: y = ${num(m)} × ${X} + ${b}.`,`y = ${num(m*X)} + ${b} = ${num(m*X+b)}.`]}}});
card({id:'two-way-tables',s:'S',t:'Two-way tables and relative frequency',g:[8,10],pre:['frac-dec-pct'],cc:['8.SP.A.4','S-ID.B.5','S-CP.A.4','S-CP.A.3','S-CP.A.5'],
  aka:['two way table','relative frequency','conditional probability','joint frequency','marginal frequency','table of data','given that'],see:['Of 40 students who play sports, 25 also play music. What fraction of athletes play music?'],
  steps:['Rows and columns each split the group one way. Each cell counts people in both.','Total of a row or column = marginal total.','Relative frequency = cell ÷ the total you care about (whole table, a row, or a column).','P(A given B) = count of A and B ÷ count of B.'],
  mistakes:['Dividing by the grand total when the question says "of those who…" (use that row or column total).'],
  words:[['joint frequency','a count inside the table'],['conditional','"given that": only look at one row or column']],
  gen(R){const a=R.int(5,30),b=R.int(5,30),c=R.int(5,30),d=R.int(5,30),T=a+b+c+d;
    if(R()<.5)return{q:`A survey: ${a} students play sports and an instrument, ${b} play sports only, ${c} play an instrument only, ${d} play neither. Of the students who play sports, what fraction also play an instrument?`,a:N('num',a/(a+b),{frac:true}),src:`${a}/(${a}+${b})`,steps:[`Students who play sports: ${a} + ${b} = ${a+b}.`,`Of those, ${a} play an instrument.`,`${a}/${a+b}${gcd(a,a+b)>1?' = '+fr(a,a+b):''}`]};
    return{q:`A survey: ${a} play sports and an instrument, ${b} sports only, ${c} instrument only, ${d} neither. What fraction of all ${T} students play neither?`,a:N('num',d/T,{frac:true}),src:`${d}/(${a}+${b}+${c}+${d})`,steps:[`Total: ${a} + ${b} + ${c} + ${d} = ${T}.`,`Neither: ${d}/${T}${gcd(d,T)>1?' = '+fr(d,T):''}`]}}});
card({id:'correlation',s:'S',t:'Correlation coefficient and causation',g:[9,10],pre:['scatter-plots'],cc:['S-ID.C.8','S-ID.C.9'],
  aka:['correlation coefficient','r value','strong correlation','weak correlation','correlation vs causation','does one cause the other'],see:['r = −0.92: strong or weak? positive or negative?'],
  steps:['r is between −1 and 1. The sign gives direction; how close it is to 1 or −1 gives strength.','About |r| ≥ 0.8 strong, 0.5–0.8 moderate, below 0.5 weak, near 0 no linear relationship.','Correlation does not prove causation: a third factor may cause both.'],
  mistakes:['Thinking r = −0.9 is weak because it is negative.','Saying one thing causes another just because they are correlated.'],
  words:[['correlation coefficient (r)','a number from −1 to 1 measuring how close points are to a line'],['causation','one thing actually making another happen']],
  gen(R){const r=R.pick([-0.95,-0.85,-0.6,-0.3,-0.05,0.1,0.4,0.65,0.82,0.97]),abs=Math.abs(r),st=abs>=.8?'strong':abs>=.5?'moderate':abs>=.2?'weak':'no linear',ans=st==='no linear'?'no linear relationship':`${st} ${r>0?'positive':'negative'}`;
    const all=['strong positive','strong negative','moderate positive','moderate negative','weak positive','weak negative','no linear relationship'];
    return{q:`A scatter plot has r = ${num(r)}. How would you describe the correlation?`,a:N('choice',ans,{opts:opts(R,ans,all)}),src:'',steps:[`Sign: ${r>0?'positive':'negative'}. Size: |r| = ${num(abs)}.`,`So: ${ans}.`]}}});
card({id:'residuals',s:'S',t:'Residuals: how far a point is from the line',g:[9,10],pre:['scatter-plots'],cc:['S-ID.B.6b'],
  aka:['residual','residual plot','actual minus predicted','how good is the fit'],see:['Line y = 3x + 5. At x = 4 the actual y is 19. Find the residual.'],
  steps:['Predicted value: put x into the line.','Residual = actual − predicted.','Positive: the point is above the line; negative: below. A good fit has small residuals scattered with no pattern.'],
  mistakes:['Subtracting the other way (predicted − actual).'],
  words:[['residual','actual value − predicted value']],
  gen(R){const m=R.int(-4,6)||2,b=R.int(-5,20),x=R.int(1,12),e=R.nz(-6,6),y=m*x+b+e;
    return{q:`The line of fit is y = ${m===1?'':m===-1?'−':n(m)}x${b<0?' − '+(-b):' + '+b}. At x = ${x}, the actual y is ${n(y)}. What is the residual?`,a:N('num',e),src:`${y}-(${m}*${x}+${b})`,steps:[`Predicted: ${n(m)} × ${x} ${b<0?'− '+(-b):'+ '+b} = ${n(m*x+b)}.`,`Residual = actual − predicted = ${n(y)} − ${paren(m*x+b)} = ${n(e)}.`]}}});
card({id:'normal-distribution',s:'S',t:'Normal distributions (the 68–95–99.7 rule)',g:[10,10],pre:['spread'],cc:['S-ID.A.4'],
  aka:['normal distribution','bell curve','standard deviation','68 95 99.7','empirical rule','z score'],see:['Scores are normal with mean 70 and SD 8. What percent are between 62 and 78?'],
  steps:['In a normal (bell-shaped) distribution, about 68% of values are within 1 standard deviation of the mean, 95% within 2, and 99.7% within 3.','Find how many SDs away a value is: (value − mean) ÷ SD (the z-score).','Half of each band is on each side of the mean.'],
  mistakes:['Using the rule for data that is not bell-shaped.'],
  words:[['standard deviation','a measure of spread: typical distance from the mean'],['z-score','how many standard deviations a value is from the mean']],
  gen(R){const m=R.int(50,100),s=R.int(3,12),k=R.pick([1,2,3]),pct={1:68,2:95,3:99.7}[k];
    if(R()<.5)return{q:`Heights are normal with mean ${m} and standard deviation ${s}. About what percent are between ${m-k*s} and ${m+k*s}?`,a:N('num',pct,{pct:true,tol:.01}),src:String(pct),steps:[`${m-k*s} and ${m+k*s} are ${k} SD below and above the mean.`,`Within ${k} SD: about ${pct}%.`]};
    const x=m+R.nz(-3,3)*s;return{q:`Scores have mean ${m} and standard deviation ${s}. What is the z-score of ${x}?`,a:N('num',(x-m)/s),src:`(${x}-${m})/${s}`,steps:[`z = (value − mean) ÷ SD = (${x} − ${m}) ÷ ${s}.`,`z = ${n((x-m)/s)}`]}}});
card({id:'counting-arrangements',s:'S',t:'Permutations and combinations',g:[10,10],pre:['compound-probability'],cc:['S-CP.B.9'],
  aka:['permutations','combinations','arrangements','how many ways','choose','order matters','factorial','nCr','nPr'],see:['How many ways can 5 runners finish 1st, 2nd and 3rd?','How many ways to choose 3 toppings from 8?'],
  steps:['Does order matter? Yes: permutation. No: combination.','Permutation of r from n: n × (n−1) × … (r numbers multiplied).','Combination: the permutation count ÷ r! (r! = r × (r−1) × … × 1).'],
  mistakes:['Using a permutation when order does not matter (a group of toppings is the same in any order).'],
  words:[['factorial (n!)','n × (n−1) × … × 1'],['permutation','an arrangement where order matters'],['combination','a selection where order does not matter']],
  gen(R){const nn=R.int(4,10),r=R.int(2,Math.min(4,nn-1));let P=1;for(let i=0;i<r;i++)P*=nn-i;let f=1;for(let i=2;i<=r;i++)f*=i;
    if(R()<.5)return{q:`${nn} runners race. In how many ways can 1st ${r===2?'and 2nd':'through '+(r===3?'3rd':r+'th')} place${r===2?'s':''} be filled?`,a:N('num',P),src:Array.from({length:r},(_,i)=>nn-i).join('*'),steps:['Order matters: permutation.',`${Array.from({length:r},(_,i)=>nn-i).join(' × ')} = ${P}.`]};
    return{q:`In how many ways can you choose ${r} toppings from ${nn}?`,a:N('num',P/f),src:`${Array.from({length:r},(_,i)=>nn-i).join('*')}/${f}`,steps:['Order does not matter: combination.',`Arrangements: ${Array.from({length:r},(_,i)=>nn-i).join(' × ')} = ${P}.`,`Divide by ${r}! = ${f}: ${P} ÷ ${f} = ${P/f}.`]}}});

/* ================= Topics that were only partly covered ================= */
const pm2=v=>v<0?'− '+Math.abs(v):'+ '+v;
const sup=k=>String(k).replace(/-/g,'⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const lin=(m,b)=>`${m===1?'':m===-1?'−':n(m)}x${b===0?'':b<0?' − '+n(-b):' + '+n(b)}`;
card({id:'mult-compare',s:'A',t:'Multiplicative comparison ("times as many")',g:[4,5],pre:['mult-meaning'],cc:['4.OA.A.1','4.OA.A.2','5.NF.B.5'],
  aka:['times as many','times as much','times bigger','times larger','multiplicative comparison','how many times'],see:['Maya has 6 stickers. Leo has 4 times as many. How many does Leo have?','35 is how many times as many as 7?'],
  steps:['"A is 4 times as many as B" means A = 4 × B.','To find the bigger amount, multiply. To find the smaller amount or the "times", divide.','Do not add: "4 times as many" is not "4 more".'],
  mistakes:['Adding (6 + 4) instead of multiplying (6 × 4).'],
  words:[['times as many','a comparison by multiplying, not adding']],
  gen(R){const a=R.int(2,12),k=R.int(2,9),t=R.int(0,2);
    if(t===0)return{q:`Maya has ${a} stickers. Leo has ${k} times as many. How many stickers does Leo have?`,a:N('num',a*k),src:`${a}*${k}`,steps:[`"${k} times as many" means multiply: ${k} × ${a}.`,`${k} × ${a} = ${a*k}.`]};
    if(t===1)return{q:`${a*k} is how many times as many as ${a}?`,a:N('num',k),src:`${a*k}/${a}`,steps:[`Divide: ${a*k} ÷ ${a}.`,`= ${k}, so ${a*k} is ${k} times as many as ${a}.`]};
    return{q:`A tree is ${a*k} ft tall. That is ${k} times as tall as a bush. How tall is the bush?`,a:N('num',a),src:`${a*k}/${k}`,steps:[`Tree = ${k} × bush, so bush = tree ÷ ${k}.`,`${a*k} ÷ ${k} = ${a} ft.`]}}});
card({id:'sci-notation-ops',s:'A',t:'Multiply and divide in scientific notation',g:[8,9],pre:['sci-notation','exponent-rules'],cc:['8.EE.A.3','8.EE.A.4'],
  aka:['multiply scientific notation','divide scientific notation','operations with scientific notation','how many times larger','powers of ten operations'],see:['(3 × 10⁴)(2 × 10⁵)','(8 × 10⁹) ÷ (2 × 10³)'],
  steps:['Multiply (or divide) the front numbers.','Multiply powers of 10 by adding exponents; divide by subtracting.','If the front number is 10 or more (or under 1), shift the point and fix the exponent so it is between 1 and 10.'],
  mistakes:['Multiplying the exponents instead of adding them.','Leaving 15 × 10⁷ instead of 1.5 × 10⁸.'],
  words:[['scientific notation','a number from 1 to 10 times a power of 10']],
  gen(R){const a=R.int(2,9),b=R.int(1,9),p=R.int(2,9),q=R.int(1,6);
    if(R()<.5){const v=a*b*10**(p+q);return{q:`Multiply: (${a} × 10${sup(p)})(${b} × 10${sup(q)}). Answer in scientific notation.`,a:N('sci',v),src:`${a}*${b}*10**${p+q}`,steps:[`Front numbers: ${a} × ${b} = ${a*b}.`,`Powers: 10${sup(p)} × 10${sup(q)} = 10${sup(p+q)}.`,a*b>=10?`${a*b} × 10${sup(p+q)} = ${num(a*b/10)} × 10${sup(p+q+1)}`:`${a*b} × 10${sup(p+q)}`]}}
    const bb=R.pick([2,3,4]),aa=R.int(1,Math.floor(9/bb)),A=aa*bb;return{q:`Divide: (${A} × 10${sup(p+q)}) ÷ (${bb} × 10${sup(q)}). Answer in scientific notation.`,a:N('sci',aa*10**p),src:`${A}/${bb}*10**${p}`,steps:[`Front numbers: ${A} ÷ ${bb} = ${aa}.`,`Powers: 10${sup(p+q)} ÷ 10${sup(q)} = 10${sup(p)}.`,`${aa} × 10${sup(p)}`]}}});
card({id:'compare-functions',s:'G',t:'Compare two functions shown different ways',g:[8,10],pre:['slope-rate','functions'],cc:['8.F.A.2','8.F.A.3','F-IF.C.9'],
  aka:['compare functions','which grows faster','compare rate of change','table vs equation','greater slope','linear or not'],see:['Function A: y = 3x + 2. Function B: a table where x goes 0, 1, 2 and y goes 5, 9, 13. Which has the greater rate of change?'],
  steps:['Find each rate of change (slope): from an equation y = mx + b it is m; from a table it is change in y ÷ change in x.','Compare the rates; compare the starting values (y-intercepts) the same way.','A function is linear only if its rate stays the same; y = x² or a curved table is not linear.'],
  mistakes:['Comparing y values at one point instead of the rates.'],
  words:[['rate of change','how much y changes for each 1 of x']],
  gen(R){const m1=R.int(1,8),b1=R.int(-5,10),m2=R.int(1,8)+(R()<.5?0:1),b2=R.int(-5,10);if(m1===m2)return{q:`Is y = ${lin(m1,b1)} a linear function?`,a:N('choice','yes',{opts:['yes','no']}),src:'',steps:['It has the form y = mx + b.','So yes, it is linear.']};
    const ys=[0,1,2,3].map(x=>m2*x+b2),g=m1>m2?'A':'B';
    return{q:`Function A is y = ${lin(m1,b1)}. Function B has x = 0, 1, 2, 3 and y = ${list(ys)}. Which has the greater rate of change, A or B?`,a:N('choice',g,{opts:['A','B']}),src:`choice:${m1}>(${ys[1]}-(${ys[0]}))?'A':'B'`,steps:[`A's rate is the slope: ${m1}.`,`B's rate: y goes up ${ys[1]-ys[0]} each time x goes up 1.`,`${Math.max(m1,m2)} > ${Math.min(m1,m2)}, so ${g} has the greater rate.`]}}});
card({id:'domain-range',s:'G',t:'Domain and range',g:[8,10],pre:['functions'],cc:['F-IF.A.1','F-IF.B.5'],
  aka:['domain','range','inputs and outputs','allowed x values','domain of a function','range of a function','restrictions'],see:['What is the domain of f(x) = √(x − 3)?','A car rental costs $40 a day for up to 7 days. What is a sensible domain?'],
  steps:['Domain: all the x values (inputs) that make sense or are allowed. Range: all the y values (outputs) you get.','Not allowed: dividing by 0, square roots of negatives. Set those parts up and solve.','In a story, the domain is limited by the situation: whole numbers of days, no negative time.'],
  mistakes:['Mixing up domain (x) and range (y).','Forgetting the limits the story puts on x.'],
  words:[['domain','the set of inputs'],['range','the set of outputs']],
  gen(R){const a=R.nz(-9,9);if(R()<.5)return{q:`f(x) = √(x ${a<0?'+ '+(-a):'− '+a}). Write the domain as an inequality.`,a:N('ineq',{lo:a,loInc:true,hi:Infinity,hiInc:false}),src:`ineq:x-(${a})≥0`,steps:['The number under the square root cannot be negative.',`x ${a<0?'+ '+(-a):'− '+a} ≥ 0, so x ≥ ${n(a)}.`]};
    return{q:`f(x) = 1/(x ${a<0?'+ '+(-a):'− '+a}). Which x value is not allowed (not in the domain)?`,a:N('num',a),src:`eq:x-(${a})=0`,steps:['You cannot divide by 0.',`x ${a<0?'+ '+(-a):'− '+a} = 0 when x = ${n(a)}.`,`So the domain is every number except ${n(a)}.`]}}});
card({id:'rate-of-change',s:'G',t:'Average rate of change and what parameters mean',g:[8,10],pre:['slope-two-points'],cc:['F-IF.B.4','F-IF.B.6','F-LE.B.5','8.F.B.4','8.F.B.5'],
  aka:['average rate of change','rate of change over an interval','interpret slope','what does the slope mean','what does the y intercept mean','increasing decreasing','describe a graph'],see:['f(x) = x² + 1. Find the average rate of change from x = 1 to x = 4.','In C = 15h + 40, what does 15 mean?'],
  steps:['Average rate of change from x = a to x = b: (f(b) − f(a)) ÷ (b − a).','In y = mx + b, m is the change in y for each 1 of x; b is the value when x = 0.','In y = a·bˣ, a is the starting amount and b is the growth factor each step.','Describe a graph in words: where it increases, decreases, is flat, and its highest or lowest points.'],
  mistakes:['Dividing by b instead of by b − a.','Calling the starting amount the rate.'],
  words:[['average rate of change','change in output ÷ change in input over an interval'],['parameter','a number in a formula, like m or b']],
  gen(R){const a=R.int(-3,3),b=a+R.int(1,4),c=R.int(-3,3),f=x=>x*x+c;
    if(R()<.6)return{q:`f(x) = x²${c<0?' − '+(-c):c?' + '+c:''}. Find the average rate of change from x = ${n(a)} to x = ${n(b)}.`,a:N('num',(f(b)-f(a))/(b-a),{tol:1e-9}),src:`((${b})**2+${c}-((${a})**2+${c}))/(${b}-(${a}))`,steps:[`f(${n(b)}) = ${n(f(b))}, f(${n(a)}) = ${n(f(a))}.`,`(${n(f(b))} − ${paren(f(a))}) ÷ (${n(b)} − ${paren(a)}) = ${n(f(b)-f(a))} ÷ ${b-a} = ${num((f(b)-f(a))/(b-a))}.`]};
    const m=R.int(5,30),b0=R.int(10,60),opt=[`the cost for each hour`,`the starting fee`,`the total cost`,`the number of hours`];
    const askM=R()<.5,ans=askM?opt[0]:opt[1];return{q:`A plumber charges C = ${m}h + ${b0} dollars for h hours. What does ${askM?m:b0} mean?`,a:N('choice',ans,{opts:opts(R,ans,opt)}),src:'',steps:[`${m} multiplies h, so it is the amount added each hour.`,`${b0} is the cost when h = 0: the starting fee.`,`So ${askM?m:b0} is ${ans}.`]}}});

/* ================= Algebra 2 ================= */
card({id:'complex-numbers',s:'E',t:'Complex numbers: add, subtract and multiply',g:[10,10],pre:['polynomials-mult','quadratic-formula'],cc:['N-CN.A.1','N-CN.A.2','N-CN.C.7'],
  aka:['complex numbers','imaginary numbers','i squared','a plus bi','square root of negative','multiply complex numbers'],see:['(3 + 2i)(1 − 4i)','√−49','Solve x² + 9 = 0.'],
  steps:['i = √−1, so i² = −1. √−49 = 7i.','Add or subtract: combine real parts, then i parts.','Multiply like brackets (FOIL), then replace i² with −1 and combine.','Write the answer as a + bi.'],
  mistakes:['Leaving i² in the answer instead of −1.','Writing √−4 as −2.'],
  words:[['imaginary unit i','the number whose square is −1'],['complex number','a + bi, a real part plus an imaginary part']],
  gen(R){const a=R.nz(-6,6),b=R.nz(-6,6),c=R.nz(-6,6),d=R.nz(-6,6),z=(x,y)=>`${n(x)} ${y<0?'−':'+'} ${Math.abs(y)===1?'':Math.abs(y)}i`,t=R.int(0,2);
    if(t===0)return{q:`Simplify: (${z(a,b)}) + (${z(c,d)})`,a:N('cplx',[a+c,b+d]),src:`cplx:[${a}+${c},${b}+${d}]`,steps:[`Real parts: ${n(a)} + ${paren(c)} = ${n(a+c)}.`,`i parts: ${n(b)} + ${paren(d)} = ${n(b+d)}.`,(b+d)===0?`= ${n(a+c)}`:`= ${z(a+c,b+d)}`]};
    if(t===1){const k=R.int(2,12),neg=R()<.3;return{q:`Simplify: ${neg?'−':''}√−${k*k}`,a:N('cplx',[0,neg?-k:k]),src:`cplx:[0,${neg?-k:k}]`,steps:[`√−${k*k} = √${k*k} × √−1 = ${k}i.`,neg?`With the minus in front: −${k}i.`:`= ${k}i`]}}
    const re=a*c-b*d,im=a*d+b*c;return{q:`Multiply: (${z(a,b)})(${z(c,d)})`,a:N('cplx',[re,im]),src:`cplx:[${a}*${c}-(${b})*(${d}),${a}*${d}+(${b})*(${c})]`,steps:[`FOIL: ${n(a*c)} ${pm2(a*d)}i ${pm2(b*c)}i ${pm2(b*d)}i².`,`i² = −1, so ${n(b*d)}i² = ${n(-b*d)}.`,`Real: ${n(a*c)} ${pm2(-b*d)} = ${n(re)}. Imaginary: ${n(a*d)} ${pm2(b*c)} = ${n(im)}.`,`= ${im===0?n(re):z(re,im)}`]}}});

const px=(r)=>r===0?'x':r<0?`(x + ${-r})`:`(x − ${r})`;
card({id:'poly-division',s:'E',t:'Divide polynomials and the remainder theorem',g:[10,10],pre:['polynomials-mult','long-div'],cc:['A-APR.B.2','A-APR.D.6'],
  aka:['polynomial division','synthetic division','remainder theorem','factor theorem','divide by x minus a','polynomial long division'],see:['Find the remainder when x³ − 2x² + 4 is divided by (x − 3).','Is (x + 2) a factor of x³ + 8?'],
  steps:['Remainder theorem: dividing p(x) by (x − a) leaves remainder p(a). So just put a into the polynomial.','Factor theorem: if p(a) = 0, then (x − a) is a factor.','To get the quotient, use synthetic division with a: bring down, multiply by a, add, repeat.'],
  mistakes:['Using −3 instead of 3 for (x − 3), or 2 instead of −2 for (x + 2).','Skipping a missing power: write 0x² as a placeholder.'],
  words:[['remainder theorem','p(x) ÷ (x − a) has remainder p(a)'],['factor','something that divides with remainder 0']],
  gen(R){const cs=[1,R.int(-6,6),R.int(-9,9),R.int(-12,12)],a=R.nz(-4,4),p=x=>cs[0]*x**3+cs[1]*x*x+cs[2]*x+cs[3],ptxt=`x³${cs[1]?(cs[1]<0?' − ':' + ')+(Math.abs(cs[1])===1?'':Math.abs(cs[1]))+'x²':''}${cs[2]?(cs[2]<0?' − ':' + ')+(Math.abs(cs[2])===1?'':Math.abs(cs[2]))+'x':''}${cs[3]?(cs[3]<0?' − ':' + ')+Math.abs(cs[3]):''}`;
    return{q:`Find the remainder when ${ptxt} is divided by ${px(a)}.`,a:N('num',p(a)),src:`(${a})**3+(${cs[1]})*(${a})**2+(${cs[2]})*(${a})+(${cs[3]})`,steps:[`Remainder theorem: the remainder is p(${n(a)}).`,`p(${n(a)}) = ${paren(a)}³ ${pm2(cs[1])}·${paren(a)}² ${pm2(cs[2])}·${paren(a)} ${pm2(cs[3])}.`,`= ${n(a**3)} ${pm2(cs[1]*a*a)} ${pm2(cs[2]*a)} ${pm2(cs[3])} = ${n(p(a))}.`,p(a)===0?`The remainder is 0, so ${px(a)} is a factor.`:`Remainder: ${n(p(a))}.`]}}});
card({id:'poly-zeros',s:'G',t:'Zeros of polynomials and their graphs',g:[9,10],pre:['quadratic-factoring'],cc:['A-APR.B.3','F-IF.C.7c'],
  aka:['zeros of a polynomial','roots','x intercepts of a cubic','factored form zeros','end behavior','graph a polynomial'],see:['Find the zeros of f(x) = (x − 2)(x + 3)(x − 5).'],
  steps:['In factored form, each factor (x − r) gives a zero at x = r (set it equal to 0).','Each zero is an x-intercept of the graph.','End behavior: a positive leading term with odd degree goes down on the left and up on the right; even degree goes up on both sides.'],
  mistakes:['Taking the sign as written: (x + 3) gives x = −3, not 3.'],
  words:[['zero (root)','an x where f(x) = 0'],['end behavior','what the graph does far to the left and right']],
  gen(R){let rs=[R.int(-6,6),R.int(-6,6),R.int(-6,6)];rs=[...new Set(rs)];while(rs.length<3)rs.push(rs[rs.length-1]+R.int(1,3));
    return{q:`Find all the zeros of f(x) = ${rs.map(px).join('')}.`,a:N('set',rs),src:`set:${rs.map(r=>`(x-(${r}))`).join('*')}=0`,steps:['Set each factor equal to 0.',...rs.map(r=>`${px(r).replace(/[()]/g,'')} = 0 → x = ${n(r)}`),`Zeros: ${rs.map(n).join(', ')}.`]}}});
card({id:'rational-expressions',s:'E',t:'Simplify rational expressions',g:[10,10],pre:['factor-trinomial','simplify-fractions'],cc:['A-APR.D.6','A-SSE.A.2'],
  aka:['rational expressions','simplify algebraic fractions','cancel factors','excluded values','divide out common factors'],see:['Simplify (x² − 9)/(x − 3).','Simplify (x² + 5x + 6)/(x + 2).'],
  steps:['Factor the top and the bottom completely.','Cancel factors (whole brackets) that are the same on top and bottom. Never cancel single terms joined by + or −.','Note the excluded values: x values that make the original bottom 0.'],
  mistakes:['Canceling terms instead of factors, like crossing out the x in (x + 3)/x.'],
  words:[['rational expression','a fraction with polynomials on top and bottom'],['excluded value','an x that makes the bottom 0']],
  gen(R){const a=R.nz(-7,7),b=R.nz(-7,7);if(a===b)return this.gen(R);
    const top=`x² ${pm2(-(a+b))}x ${pm2(a*b)}`.replace(/ \+ 0x| − 0x/,'').replace(/(^|\s)1x/,'$1x');
    return{q:`Simplify: (${top.replace(/ \+ 1x| − 1x/,m=>m.replace('1x','x'))}) / ${px(a)}`,a:N('expr',`x${b<0?'+'+(-b):'-'+b}`,{form:'terms'}),src:`expr:(x-(${a}))*(x-(${b}))/(x-(${a}))`,steps:[`Factor the top: ${px(a)}${px(b)}.`,`Cancel ${px(a)} from top and bottom.`,`= ${px(b).replace(/[()]/g,'')}, for x ≠ ${n(a)}.`]}}});
card({id:'rational-equations',s:'E',t:'Solve rational equations (and check for extra answers)',g:[10,10],pre:['rational-expressions','fractions-in-equations'],cc:['A-REI.A.2'],
  aka:['rational equations','equations with x in the denominator','extraneous solutions','clear the fractions','lcd equation'],see:['Solve 6/x = 3/(x − 2).','Solve x/(x − 1) = 2.'],
  steps:['Multiply both sides by the least common denominator to clear the fractions.','Solve the equation that is left.','Check each answer in the original: if it makes any denominator 0, throw it out (extraneous).'],
  mistakes:['Keeping an answer that makes a denominator 0.'],
  words:[['extraneous solution','an answer from the algebra that does not work in the original equation']],
  gen(R){const x0=R.nz(-9,9),k=R.nz(-6,6);if(k===x0||x0===0)return this.gen(R);
    // a/x = b/(x - k)  →  a(x−k) = bx → x(a−b) = ak
    let a=R.nz(-6,6),b;for(let tries=0;tries<20;tries++){b=a*(x0-k)/x0;if(Number.isInteger(b)&&b!==a&&b!==0)break;a=R.nz(-9,9);b=null}
    if(!b)return{q:`Solve: x/(x − 1) = 2.`,a:N('num',2),src:'eq:x/(x-1)=2',steps:['Multiply both sides by (x − 1): x = 2(x − 1).','x = 2x − 2, so x = 2.','Check: 2 − 1 = 1, not 0, so x = 2 works.']};
    return{q:`Solve: ${n(a)}/x = ${n(b)}/${px(k)}`,a:N('num',x0),src:`eq:(${a})/x=(${b})/(x-(${k}))`,steps:[`Cross-multiply: ${n(a)}${px(k)} = ${n(b)}x.`,`${n(a)}x ${pm2(-a*k)} = ${n(b)}x, so ${n(a-b)}x = ${n(a*k)}.`,`x = ${n(a*k)} ÷ ${paren(a-b)} = ${n(x0)}.`,`Check: x = ${n(x0)} does not make x or x ${k<0?'+ '+(-k):'− '+k} zero, so it works.`]}}});
card({id:'radical-equations',s:'E',t:'Solve square-root equations',g:[10,10],pre:['square-roots','two-step'],cc:['A-REI.A.2','N-RN.A.2'],
  aka:['radical equations','square root equations','solve with square roots','isolate the radical','extraneous'],see:['Solve √(2x + 3) = 5.','Solve √(x − 4) + 2 = 7.'],
  steps:['Get the square root alone on one side.','Square both sides.','Solve, then check in the original: squaring can add answers that do not work.'],
  mistakes:['Squaring before isolating the root.','Not checking: a root can never equal a negative number.'],
  words:[['radical','a root sign, like √'],['isolate','get it alone on one side']],
  gen(R){const a=R.int(1,5),c=R.int(2,9),k=R.int(0,6),b=R.nz(-10,10);const x=(c*c-b)/a;if(!Number.isInteger(x))return this.gen(R);
    return{q:`Solve: √(${a===1?'':a}x ${b<0?'− '+(-b):'+ '+b})${k?' + '+k:''} = ${c+k}`,a:N('num',x),src:`eq:Math.sqrt(${a}*x+(${b}))+${k}=${c+k}`,steps:[k?`Subtract ${k}: √(${a===1?'':a}x ${b<0?'− '+(-b):'+ '+b}) = ${c}.`:'The root is already alone.',`Square both sides: ${a===1?'':a}x ${b<0?'− '+(-b):'+ '+b} = ${c*c}.`,`${a===1?'':a}x = ${n(c*c-b)}${a>1?`, x = ${n(x)}`:''}.`,`Check: √(${a*x+b}) = ${c}. ✓`]}}});
card({id:'logarithms',s:'G',t:'Logarithms',g:[10,10],pre:['exponents'],cc:['F-LE.A.4','F-BF.B.5'],
  aka:['logarithm','log','log base','ln','natural log','evaluate a log','log rules','what power'],see:['log₂ 32','log 1000','Solve 3ˣ = 20.'],
  steps:['log_b(x) asks: b to what power gives x? log₂ 32 = 5 because 2⁵ = 32.','log with no base means base 10; ln means base e.','To solve bˣ = c: x = log c ÷ log b (use a calculator).'],
  mistakes:['Dividing the numbers (32 ÷ 2) instead of asking what power.'],
  words:[['logarithm','the exponent you need: log_b(x) = y means bʸ = x'],['base','the number being raised to a power']],
  gen(R){if(R()<.6){const b=R.pick([2,3,4,5,10]),e=R.int(b===10?1:2,b===2?7:4),x=b**e;const sub=b===10?'log':`log${String(b).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d])}`;
      return{q:`Evaluate ${sub} ${x.toLocaleString('en-US')}.`,a:N('num',e),src:`Math.log(${x})/Math.log(${b})`,steps:[`Ask: ${b} to what power is ${x.toLocaleString('en-US')}?`,`${b}${sup(e)} = ${x.toLocaleString('en-US')}, so the answer is ${e}.`]}}
    const b=R.pick([2,3,5,1.5]),c=R.int(5,200),x=Math.log(c)/Math.log(b);
    return{q:`Solve ${num(b)}ˣ = ${c}. Round to the nearest hundredth.`,a:N('num',r2(x),{tol:.006}),src:`Math.log(${c})/Math.log(${b})`,steps:['Take the log of both sides: x · log '+num(b)+' = log '+c+'.',`x = log ${c} ÷ log ${num(b)}.`,`x ≈ ${r2(x)}`]}}});
card({id:'exp-equations',s:'E',t:'Exponential equations with the same base',g:[10,10],pre:['exponent-rules'],cc:['A-SSE.B.3c','F-LE.A.4'],
  aka:['exponential equations','same base','solve 2 to the x','rewrite with the same base','x in the exponent'],see:['Solve 2^(x + 1) = 32.','Solve 9^x = 27.'],
  steps:['Write both sides as powers of the same base (32 = 2⁵, 27 = 3³, 9 = 3²).','If the bases match, the exponents must be equal. Set them equal.','Solve the new equation.'],
  mistakes:['Setting the exponent equal to the plain number (x + 1 = 32).'],
  words:[['exponent','the small raised number that says how many times to multiply']],
  gen(R){const b=R.pick([2,3,5]),k=R.nz(-3,3),x=R.int(-2,5),e=x+k;if(e<1)return this.gen(R);
    return{q:`Solve: ${b}^(x ${k<0?'− '+(-k):'+ '+k}) = ${b**e}`,a:N('num',x),src:`eq:${b}**(x+(${k}))=${b**e}`,steps:[`${b**e} = ${b}${sup(e)}.`,`Same base, so x ${k<0?'− '+(-k):'+ '+k} = ${e}.`,`x = ${n(x)}.`]}}});
card({id:'inverse-functions',s:'G',t:'Inverse functions',g:[10,10],pre:['literal-equations','functions'],cc:['F-BF.B.4','F-BF.B.4a'],
  aka:['inverse function','f inverse','undo a function','swap x and y','inverse of a linear function'],see:['Find the inverse of f(x) = 3x − 6.'],
  steps:['Write y = f(x).','Swap x and y.','Solve for y. That y is f⁻¹(x).','Check: f(f⁻¹(x)) should give back x.'],
  mistakes:['Thinking f⁻¹(x) means 1/f(x).'],
  words:[['inverse','a function that undoes another one']],
  gen(R){const m=R.pick([2,3,4,5,-2,-3]),b=R.nz(-9,9);
    return{q:`Find the inverse of f(x) = ${lin(m,b)}. Write f⁻¹(x) as an expression in x.`,a:N('expr',`(x-(${b}))/(${m})`),src:`expr:(x-(${b}))/(${m})`,steps:[`y = ${lin(m,b)}.`,`Swap: x = ${lin(m,b).replace(/x/,'y')}.`,`${n(m)}y = x ${pm2(-b)}, so y = (x ${pm2(-b)}) ÷ ${paren(m)}.`,`f⁻¹(x) = (x ${pm2(-b)})/${paren(m)}`]}}});
card({id:'function-composition',s:'G',t:'Combine and compose functions',g:[10,10],pre:['functions'],cc:['F-BF.A.1b','F-BF.A.1c'],
  aka:['composition of functions','f of g of x','f(g(x))','combine functions','add functions','function operations'],see:['f(x) = 2x + 1, g(x) = x². Find f(g(3)).'],
  steps:['f(g(a)): work from the inside out. Find g(a) first.','Put that result into f.','(f + g)(a) means f(a) + g(a); (fg)(a) means f(a) × g(a).'],
  mistakes:['Doing f first when the question asks for f(g(a)).'],
  words:[['composition','putting one function inside another']],
  gen(R){const m=R.nz(-5,5),b=R.int(-9,9),c=R.int(-5,5),a=R.int(-4,4),g=x=>x*x+c,f=x=>m*x+b,inF=R()<.5;
    const gt=`x²${c<0?' − '+(-c):c?' + '+c:''}`;
    if(inF)return{q:`f(x) = ${lin(m,b)} and g(x) = ${gt}. Find f(g(${n(a)})).`,a:N('num',f(g(a))),src:`${m}*((${a})**2+${c})+${b}`,steps:[`Inside first: g(${n(a)}) = ${paren(a)}² ${pm2(c)} = ${n(g(a))}.`,`Then f(${n(g(a))}) = ${n(m)} × ${paren(g(a))} ${pm2(b)} = ${n(f(g(a)))}.`]};
    return{q:`f(x) = ${lin(m,b)} and g(x) = ${gt}. Find g(f(${n(a)})).`,a:N('num',g(f(a))),src:`(${m}*(${a})+${b})**2+${c}`,steps:[`Inside first: f(${n(a)}) = ${n(m)} × ${paren(a)} ${pm2(b)} = ${n(f(a))}.`,`Then g(${n(f(a))}) = ${paren(f(a))}² ${pm2(c)} = ${n(g(f(a)))}.`]}}});
card({id:'series',s:'E',t:'Arithmetic and geometric series (sums)',g:[10,10],pre:['sequences'],cc:['A-SSE.B.4','F-BF.A.2'],
  aka:['series','sum of a sequence','geometric series','arithmetic series','sum formula','sigma'],see:['Find the sum of the first 8 terms of 3, 6, 12, …','Sum 2 + 5 + 8 + … to 10 terms.'],
  methods:[{n:'Arithmetic (add the same amount)',steps:['Find the last term: aₙ = a₁ + (n − 1)d.','Sum = n × (first + last) ÷ 2.']},{n:'Geometric (multiply by the same amount)',steps:['Find the ratio r = second term ÷ first term.','Sum of n terms = a₁(1 − rⁿ) ÷ (1 − r).']}],
  mistakes:['Using n instead of n − 1 when finding the last term.'],
  words:[['series','the sum of the terms of a sequence'],['common ratio','what each term is multiplied by']],
  gen(R){const k=R.int(5,10);if(R()<.5){const a=R.int(1,9),d=R.int(-3,7)||2,last=a+(k-1)*d,S=k*(a+last)/2;return{q:`Find the sum of the first ${k} terms: ${a}, ${n(a+d)}, ${n(a+2*d)}, …`,a:N('num',S),src:Array.from({length:k},(_,i)=>`(${a+i*d})`).join('+'),steps:[`d = ${n(d)}. Last term: ${a} + ${k-1} × ${paren(d)} = ${n(last)}.`,`Sum = ${k} × (${a} + ${paren(last)}) ÷ 2 = ${n(S)}.`]}}
    const a=R.int(1,5),r=R.pick([2,3,-2]),S=a*(1-r**k)/(1-r);return{q:`Find the sum of the first ${k} terms: ${a}, ${n(a*r)}, ${n(a*r*r)}, …`,a:N('num',S),src:Array.from({length:k},(_,i)=>`(${a}*(${r})**${i})`).join('+'),steps:[`Ratio r = ${n(r)}.`,`Sum = ${a}(1 − ${paren(r)}${sup(k)}) ÷ (1 − ${paren(r)}).`,`= ${a}(1 − ${paren(r**k)}) ÷ ${paren(1-r)} = ${n(S)}.`]}}});
card({id:'unit-circle',s:'G',t:'Radians and the unit circle',g:[10,10],pre:['right-triangle-trig'],cc:['F-TF.A.1','F-TF.A.2','F-TF.C.8'],
  aka:['radians','unit circle','degrees to radians','sin of 30','cos of 60','special angles','trig values','sin squared plus cos squared'],see:['Convert 135° to radians.','Find cos 60°.'],
  steps:['Radians measure angles by arc length on a circle of radius 1. 180° = π radians.','Degrees → radians: multiply by π/180. Radians → degrees: multiply by 180/π.','On the unit circle, the point at angle θ is (cos θ, sin θ). Key values: sin 30° = ½, cos 60° = ½, sin 45° = cos 45° = √2/2 ≈ 0.707, sin 90° = 1.','sin²θ + cos²θ = 1 for every angle.'],
  mistakes:['Calculator in degrees when the angle is in radians (or the other way).'],
  words:[['radian','the angle that cuts off an arc as long as the radius'],['unit circle','a circle of radius 1 centered at the origin']],
  gen(R){if(R()<.5){const d=R.pick([30,45,60,90,120,135,150,180,210,225,270,300,315,360]),g=gcd(d,180);return{q:`Convert ${d}° to radians. Give a multiple of π (like 3π/4) or a decimal.`,a:N('num',d*Math.PI/180,{tol:.006}),src:`${d}*Math.PI/180`,steps:[`Multiply by π/180: ${d} × π/180.`,`= ${d/g===1?'':d/g}π${180/g===1?'':'/'+180/g} ≈ ${r2(d*Math.PI/180)}`]}}
    const [ang,f,v]=R.pick([[30,'sin',.5],[60,'cos',.5],[90,'sin',1],[0,'cos',1],[180,'cos',-1],[270,'sin',-1],[150,'sin',.5],[120,'cos',-.5],[45,'sin',Math.SQRT1_2],[135,'cos',-Math.SQRT1_2]]);
    return{q:`Find ${f} ${ang}° exactly or as a decimal (to the nearest hundredth).`,a:N('num',Math.abs(v)<1&&Math.abs(v)!==.5?r2(v):v,{tol:.006}),src:`Math.${f}(${ang}*Math.PI/180)`,steps:[`On the unit circle, the point at ${ang}° is (cos ${ang}°, sin ${ang}°).`,`${f} ${ang}° = ${Math.abs(v)===Math.SQRT1_2?(v<0?'−':'')+'√2/2 ≈ '+num(r2(v)):num(v)}`]}}});

/* ---------- "I'm stuck" paths and search notes for the new guides ---------- */
const ST=M.STUCK;
ST.root.o.splice(7,0,['Shapes, measuring, area or volume','a rectangle, a clock, 3 ft, an angle, a box','geo'],['Data, averages or chance','mean, a box plot, a survey, P(red)','stats'],['Algebra 2 (i, logs, polynomials, radians)','3 + 2i, log₂ 8, x³ − 8, π/4','alg2']);
ST.geo={q:'What are you working on?',o:[
  ['Name, sort or slice shapes','triangle, hexagon, rhombus, halves',['shapes-2d','partition-shapes','classify-shapes','cross-sections']],
  ['Measure: length, time, money, weight','how long, what time, how much change',['measure-length','tell-time','money','mass-volume','line-plots','units-quantities']],
  ['Perimeter or area','around a shape, cover a floor, circles',['perimeter','area-rect','area-composite','area-triangle','circles','polygons-coordinates']],
  ['Volume or surface area','fill a box, wrap a box, a can',['volume-prism','surface-area','volume-cylinder']],
  ['Angles','missing angle, triangle angles, parallel lines',['angles-measure','angle-relationships','triangle-angles']],
  ['Right triangles, distance or trig','Pythagoras, sin, cos, tan',['pythagorean','distance-formula','right-triangle-trig','unit-circle']],
  ['Moving shapes: slide, flip, turn, resize','reflect over the x-axis, rotate 90°, dilate',['transform-shapes']]]};
ST.stats={q:'What does it ask?',o:[
  ['Mean, median or mode','the average of 4, 8, 6',['mean-median-mode']],
  ['Spread, box plots or outliers','range, IQR, MAD, bell curve',['spread','data-displays','describe-distribution','compare-populations','normal-distribution']],
  ['Surveys and samples','random sample, predict for the whole school',['stat-questions','sampling']],
  ['Chance (probability)','P(red), coin and die, how many ways',['probability','experimental-probability','compound-probability','counting-arrangements']],
  ['Two things at once: scatter plots or tables','line of fit, two-way table, r',['scatter-plots','residuals','correlation','two-way-tables']]]};
ST.alg2={q:'Which kind?',o:[
  ['i, or square roots of negatives','(3 + 2i)(1 − i), √−16',['complex-numbers']],
  ['Logs, or x in the exponent','log₂ 32, 3ˣ = 20, 2^(x+1) = 32',['logarithms','exp-equations']],
  ['Polynomials: divide or find zeros','remainder theorem, (x − 2)(x + 3)(x − 5)',['poly-division','poly-zeros']],
  ['Fractions or roots with x','(x² − 9)/(x − 3), 6/x = 3/(x − 2), √(2x + 3) = 5',['rational-expressions','rational-equations','radical-equations']],
  ['Inverse or combined functions','f⁻¹(x), f(g(x))',['inverse-functions','function-composition']],
  ['Sums of sequences','3 + 6 + 12 + …',['series']],
  ['Radians or the unit circle','135° in radians, sin 30°',['unit-circle']]]};
ST.whole.o.push(['Times as many','4 times as many stickers',['mult-compare']]);
ST.story.o.find(o=>/Times as many/.test(o[0]))[2].unshift('mult-compare');
ST.root.o.find(o=>/Powers/.test(o[0]))[2].push('sci-notation-ops');
ST.graph.o.find(o=>/table, pattern/.test(o[0]))[2].push('compare-functions','domain-range','rate-of-change');
M.GAPS=[
 {re:/\b(proofs?|prove|constructions?|construct|compass and straightedge)\b/i,n:'Geometry proofs and constructions'},
 {re:/\b(matri(x|ces)|vectors?|conic|ellipses?|hyperbolas?)\b/i,n:'Precalculus topics (matrices, vectors, conic sections)'},
 {re:/\b(derivatives?|integrals?|calculus|differentiat\w*)\b/i,n:'Calculus'},
 {re:/\b(trig identit\w*|graph of sine|sine graph|period of|amplitude)\b/i,n:'Trig graphs and identities'}];
Object.assign(M.ASK=M.ASK||{},{});
const ASK2={'area-rect':['how much space a rectangle covers'],'volume-prism':['how much a box holds'],'probability':['what are the chances'],'mean-median-mode':['find the average of some numbers'],'pythagorean':['find the long side of a right triangle'],'circles':['distance around a circle'],'tell-time':['what time will it be later'],'money':['how much change do I get back']};
for(const c of C)if(ASK2[c.id])c.ask=[...(c.ask||[]),...ASK2[c.id]];

/* ================= Standards the audit found uncovered ================= */
const tag=(id,...codes)=>{const c=C.find(x=>x.id===id);if(c)for(const k of codes)if(!c.cc.includes(k))c.cc.push(k)};
tag('count-on','K.CC.A.2');tag('place-value','2.NBT.A.3');tag('discount-tax','7.EE.B.3');tag('complete-square','F-IF.C.8a');tag('word-problems-eq','F-BF.A.1a');
card({id:'add-sub-meaning',s:'A',t:'Add and take away with objects (within 10)',g:[0,1],cc:['K.OA.A.1','K.OA.A.2','K.OA.A.5','1.OA.A.1'],
  aka:['adding','take away','add with fingers','put together','how many in all','how many are left','add within 5','add within 10'],see:['3 birds and 2 more birds. How many birds?','5 apples, eat 2. How many left?'],
  steps:['Put together (add): show the first number with fingers or objects, then add the second group. Count them all.','Take away (subtract): show the first number, take away the second, count what is left.','Draw circles or tally marks if you have no objects.','Practice until facts within 5 are quick.'],
  mistakes:['Counting the first object twice when you put the groups together.'],
  words:[['in all','the total when you put groups together'],['left','what stays after you take some away']],
  gen(R){const a=R.int(1,6),b=R.int(1,4),thing=R.pick(['birds','apples','cars','stars','fish']),one=thing==='fish'?'fish':thing.slice(0,-1);
    if(R()<.5)return{q:`There ${a===1?'is 1 '+one:'are '+a+' '+thing}. ${b} more ${b===1?'comes':'come'}. How many ${thing} in all?`,a:N('num',a+b),src:`${a}+${b}`,steps:[`Show ${a}, then add ${b} more.`,`Count them all: ${a} + ${b} = ${a+b}.`]};
    const A=a+b;return{q:`There are ${A} ${thing}. ${b} ${b===1?'goes':'go'} away. How many are left?`,a:N('num',a),src:`${A}-${b}`,steps:[`Start with ${A}. Take away ${b}.`,`Count what is left: ${A} − ${b} = ${a}.`]}}});
card({id:'number-bonds',s:'A',t:'Number bonds: ways to make a number (and make 10)',g:[0,1],pre:['count-objects'],cc:['K.OA.A.3','K.OA.A.4','K.CC.C.7','1.OA.C.6'],
  aka:['number bonds','make 10','ways to make','partners of 10','decompose','which number is bigger','compare numbers to 10'],see:['What goes with 7 to make 10?','Show 6 in two parts.','Which is bigger, 4 or 9?'],
  steps:['A number can be split into two parts: 6 is 5 and 1, 4 and 2, 3 and 3…','Partners of 10: 1 and 9, 2 and 8, 3 and 7, 4 and 6, 5 and 5. Use ten fingers or a ten-frame.','To find a missing part, count up from the part you have to the whole.','To compare two numbers, the one you say later when counting is bigger.'],
  mistakes:['Forgetting 0 and the whole number is also a way (6 is 6 and 0).'],
  words:[['number bond','two parts that make a whole'],['ten-frame','a box of 10 spaces in 2 rows of 5']],
  gen(R){const t=R.int(0,2);
    if(t===0){const a=R.int(1,9);return{q:`What number goes with ${a} to make 10?`,a:N('num',10-a),src:`10-${a}`,steps:[`Count up from ${a} to 10.`,`${a} + ${10-a} = 10.`]}}
    if(t===1){const w=R.int(3,10),a=R.int(0,w);return{q:`${w} is ${a} and what?`,a:N('num',w-a),src:`${w}-${a}`,steps:[`Start at ${a} and count up to ${w}.`,`${a} and ${w-a} make ${w}.`]}}
    const a=R.int(1,10);let b=R.int(1,10);if(b===a)b=a===10?9:a+1;const big=String(Math.max(a,b));return{q:`Which is bigger, ${a} or ${b}?`,a:N('choice',big,{opts:[String(a),String(b)]}),src:`choice:Math.max(${a},${b})`,steps:['Count: 1, 2, 3, …',`${big} comes later, so ${big} is bigger.`]}}});
card({id:'add-three',s:'A',t:'Add three or more numbers',g:[1,3],pre:['make-ten'],cc:['1.OA.A.2','1.OA.B.3','2.NBT.B.6'],
  aka:['add three numbers','adding several numbers','add a column','three addends','four two-digit numbers'],see:['4 + 7 + 6','23 + 41 + 18 + 30'],
  steps:['You can add in any order. Look for pairs that make 10 (or a ten) first.','Add those, then add the rest.','For big numbers, line them up by place and add the ones column, then the tens (carry if needed).'],
  mistakes:['Leaving a number out. Tick each one off as you add it.'],
  words:[['addend','a number being added'],['any order','you can switch the order when adding and get the same sum']],
  gen(R){if(R()<.5){let a=R.int(1,9),b=R.int(1,9);const c=10-a;return{q:`${a} + ${b} + ${c} = ?`,a:N('num',a+b+c),src:`${a}+${b}+${c}`,steps:[`${a} and ${c} make 10.`,`10 + ${b} = ${10+b}.`]}}
    const k=R.int(3,4),xs=Array.from({length:k},()=>R.int(10,59));return{q:`${xs.join(' + ')} = ?`,a:N('num',sum(xs)),src:xs.join('+'),steps:[`Ones: ${xs.map(x=>x%10).join(' + ')} = ${sum(xs.map(x=>x%10))}.`,`Tens: ${xs.map(x=>Math.floor(x/10)*10).join(' + ')} = ${sum(xs.map(x=>Math.floor(x/10)*10))}.`,`Total: ${sum(xs.map(x=>Math.floor(x/10)*10))} + ${sum(xs.map(x=>x%10))} = ${sum(xs)}.`]}}});
card({id:'equal-sign',s:'E',t:'What the equal sign means (true or false?)',g:[1,3],pre:['count-on'],cc:['1.OA.D.7','1.OA.D.8'],
  aka:['equal sign','true or false equations','same as','balance','is it true','equals means the same'],see:['Is 6 = 6 true?','Is 5 + 2 = 2 + 5 true?','Is 4 + 1 = 5 + 2 true?'],
  steps:['The equal sign means "is the same amount as". It does not mean "the answer comes next".','Work out each side.','If both sides make the same number, it is true. If not, false.'],
  mistakes:['Thinking 7 = 3 + 4 is wrong because the answer is on the left.'],
  words:[['equal sign (=)','both sides are the same amount']],
  gen(R){const a=R.int(1,9),b=R.int(1,9),c=R.int(1,9);const right=R()<.5?a+b-c:R.int(1,12);const L=a+b,Rr=c+right,tr=L===Rr?'true':'false';
    if(right<0)return{q:`Is ${a} + ${b} = ${b} + ${a} true or false?`,a:N('choice','true',{opts:['true','false']}),src:`choice:${a}+${b}===${b}+${a}?'true':'false'`,steps:[`Left: ${a+b}. Right: ${a+b}.`,'Same amount, so true.']};
    return{q:`Is ${a} + ${b} = ${c} + ${right} true or false?`,a:N('choice',tr,{opts:['true','false']}),src:`choice:${a}+${b}===${c}+${right}?'true':'false'`,steps:[`Left side: ${a} + ${b} = ${L}.`,`Right side: ${c} + ${right} = ${Rr}.`,`${L} ${tr==='true'?'is':'is not'} the same as ${Rr}, so it is ${tr}.`]}}});
card({id:'ten-more-less',s:'A',t:'10 more, 10 less, 100 more, 100 less',g:[1,2],pre:['place-value'],cc:['1.NBT.C.5','1.NBT.C.6','2.NBT.B.8'],
  aka:['10 more','10 less','100 more','100 less','add tens','subtract tens','mental math tens','multiples of 10'],see:['What is 10 more than 47?','100 less than 652?','70 − 30'],
  steps:['10 more or less: only the tens digit changes, up or down by 1.','100 more or less: only the hundreds digit changes by 1.','Tens minus tens (70 − 30): think 7 tens − 3 tens = 4 tens = 40.'],
  mistakes:['Changing the ones digit instead of the tens digit.'],
  words:[['tens digit','the second digit from the right']],
  gen(R){const t=R.int(0,2);
    if(t===0){const x=R.int(11,89),up=R()<.5;return{q:`What is 10 ${up?'more':'less'} than ${x}?`,a:N('num',up?x+10:x-10),src:`${x}${up?'+':'-'}10`,steps:[`Only the tens digit changes: ${Math.floor(x/10)} → ${Math.floor(x/10)+(up?1:-1)}.`,`${up?x+10:x-10}`]}}
    if(t===1){const x=R.int(110,890),up=R()<.5;return{q:`What is 100 ${up?'more':'less'} than ${x}?`,a:N('num',up?x+100:x-100),src:`${x}${up?'+':'-'}100`,steps:[`Only the hundreds digit changes: ${Math.floor(x/100)} → ${Math.floor(x/100)+(up?1:-1)}.`,`${up?x+100:x-100}`]}}
    const a=R.int(2,9)*10,b=R.int(1,a/10)*10;return{q:`${a} − ${b} = ?`,a:N('num',a-b),src:`${a}-${b}`,steps:[`${a/10} tens − ${b/10===1?'1 ten':b/10+' tens'} = ${(a-b)/10===1?'1 ten':(a-b)/10+' tens'}.`,`= ${a-b}`]}}});
card({id:'missing-factor',s:'A',t:'Missing number in multiplication and division',g:[3,4],pre:['mult-facts','div-meaning'],cc:['3.OA.A.4','3.OA.B.6'],
  aka:['missing factor','unknown factor','what times','fill in the blank multiplication','division as missing factor'],see:['8 × ? = 48','? ÷ 3 = 5','56 ÷ 7 = ?'],
  steps:['Missing factor (? × 6 = 42): divide the product by the factor you know: 42 ÷ 6.','Missing number divided (? ÷ 3 = 5): multiply back: 5 × 3.','Check by putting your number in the blank.'],
  mistakes:['Multiplying when you should divide (8 × ? = 48 is not 8 × 48).'],
  words:[['factor','a number being multiplied'],['product','the answer to a multiplication']],
  gen(R){const a=R.int(2,10),b=R.int(2,10),t=R.int(0,2);
    if(t===0)return{q:`${a} × ? = ${a*b}`,a:N('num',b),src:`${a*b}/${a}`,steps:[`Think: ${a} times what makes ${a*b}?`,`${a*b} ÷ ${a} = ${b}.`]};
    if(t===1)return{q:`? ÷ ${a} = ${b}`,a:N('num',a*b),src:`${a}*${b}`,steps:[`Multiply back: ${b} × ${a}.`,`= ${a*b}. Check: ${a*b} ÷ ${a} = ${b}.`]};
    return{q:`${a*b} ÷ ? = ${b}`,a:N('num',a),src:`${a*b}/${b}`,steps:[`Think: ${b} × ? = ${a*b}.`,`${a*b} ÷ ${b} = ${a}.`]}}});
card({id:'tenths-hundredths',s:'F',t:'Tenths and hundredths',g:[4,4],pre:['equivalent-fractions'],cc:['4.NF.C.5','4.NF.C.6'],
  aka:['tenths and hundredths','fraction with denominator 100','3/10 = 30/100','add tenths and hundredths','decimal fractions'],see:['3/10 + 4/100 = ?/100','Write 7/10 as hundredths.'],
  steps:['1 tenth = 10 hundredths, so multiply top and bottom of a tenths fraction by 10: 3/10 = 30/100.','To add tenths and hundredths, change the tenths to hundredths first, then add the tops.','Hundredths also write as decimals: 34/100 = 0.34.'],
  mistakes:['Adding the bottoms: 3/10 + 4/100 is not 7/110.'],
  words:[['tenth','1 of 10 equal parts'],['hundredth','1 of 100 equal parts']],
  gen(R){const a=R.int(1,9),b=R.int(1,9);if(R()<.4)return{q:`Write ${a}/10 as hundredths: ${a}/10 = ?/100`,a:N('num',a*10),src:`${a}*10`,steps:['Multiply top and bottom by 10.',`${a}/10 = ${a*10}/100.`]};
    return{q:`${a}/10 + ${b}/100 = ?/100`,a:N('num',a*10+b),src:`(${a}/10+${b}/100)*100`,steps:[`${a}/10 = ${a*10}/100.`,`${a*10}/100 + ${b}/100 = ${a*10+b}/100.`]}}});
card({id:'parts-of-expression',s:'E',t:'Parts of an expression and what they mean',g:[6,9],pre:['write-expressions'],cc:['6.EE.A.2b','7.EE.A.2','A-SSE.A.1','A-SSE.A.1a','A-SSE.A.1b'],
  aka:['terms','coefficient','constant','parts of an expression','interpret an expression','what does the expression mean','rewrite an expression'],see:['In 7x + 3y − 5, what is the coefficient of y?','a + 0.05a is the same as what times a?'],
  steps:['Terms are the parts joined by + or −. A coefficient is the number multiplying a letter. A constant is a number alone.','Read an expression as a story: in 1.05p, p is the price and 1.05 means the price plus 5%.','Rewriting can show something new: a + 0.05a = 1.05a shows "increase by 5%" as one multiplication.'],
  mistakes:['Forgetting the sign: in 4x − 9, the constant is −9.','Thinking x has no coefficient (it is 1).'],
  words:[['term','a part of an expression between + and − signs'],['coefficient','the number in front of a letter'],['constant','a term with no letter']],
  gen(R){const a=R.nz(-9,9),b=R.nz(-9,9),c=R.nz(-9,9),t=R.int(0,2),ex=`${a===1?'':a===-1?'−':n(a)}x ${b<0?'−':'+'} ${Math.abs(b)===1?'':Math.abs(b)}y ${c<0?'−':'+'} ${Math.abs(c)}`;
    if(t===0)return{q:`In ${ex}, what is the coefficient of y?`,a:N('num',b),src:String(b),steps:['The coefficient is the number (with its sign) multiplying y.',`It is ${n(b)}.`]};
    if(t===1)return{q:`In ${ex}, what is the constant term?`,a:N('num',c),src:String(c),steps:['The constant is the term with no letter, with its sign.',`It is ${n(c)}.`]};
    const p=R.pick([3,5,8,10,15,20,25]),inc=R()<.5;return{q:`p ${inc?'+':'−'} 0.${String(p).padStart(2,'0')}p is the same as what number times p?`,a:N('num',inc?1+p/100:1-p/100,{tol:1e-9}),src:`${inc?1:1}${inc?'+':'-'}${p/100}`,steps:[`p is 1p.`,`1 ${inc?'+':'−'} 0.${String(p).padStart(2,'0')} = ${num(inc?1+p/100:1-p/100)}, so it is ${num(inc?1+p/100:1-p/100)}p: ${p===8?'an':'a'} ${p}% ${inc?'increase':'decrease'}.`]}}});
card({id:'systems-word',s:'E',t:'Word problems with two unknowns',g:[8,9],pre:['systems-substitution','systems-elimination'],cc:['8.EE.C.8c','A-CED.A.3','A-REI.C.6'],
  aka:['system word problems','two unknowns','tickets problem','adults and kids','coins problem','constraints','set up two equations'],see:['A show sold 200 tickets: adults $8, kids $5, for $1,300. How many of each?'],
  steps:['Name the two unknowns with letters (a adults, k kids).','Write one equation for the count and one for the money (or other total).','Solve the system (substitution or elimination).','Check both facts in the story, and that the answers make sense (whole numbers, not negative).'],
  mistakes:['Mixing the count equation with the money equation.'],
  words:[['constraint','a fact the answer must fit, written as an equation or inequality']],
  gen(R){const A=R.int(10,120),K=R.int(10,120),pa=R.int(6,15),pk=R.int(2,pa-1),T=A+K,$=A*pa+K*pk;
    return{q:`A show sold ${T} tickets: adult tickets cost $${pa} and kid tickets $${pk}. Sales were $${$.toLocaleString('en-US')}. How many adult and kid tickets were sold? Answer as (adults, kids).`,a:N('pair',[A,K]),src:`sys:x+y=${T};${pa}*x+${pk}*y=${$}`,
      steps:[`Let a = adults, k = kids: a + k = ${T} and ${pa}a + ${pk}k = ${$}.`,`From the first: k = ${T} − a. Substitute: ${pa}a + ${pk}(${T} − a) = ${$}.`,`${pa-pk}a + ${pk*T} = ${$}, so ${pa-pk}a = ${$-pk*T} and a = ${A}.`,`k = ${T} − ${A} = ${K}. Answer (${A}, ${K}).`]}}});
card({id:'point-on-graph',s:'G',t:'Is a point on the graph? (solutions of an equation)',g:[8,9],pre:['coordinate-plane','evaluate-expressions'],cc:['A-REI.D.10','8.F.A.1'],
  aka:['is the point a solution','point on the line','check a point','solutions of an equation in two variables','does the point satisfy'],see:['Is (2, 7) on the graph of y = 3x + 1?'],
  steps:['The graph is every point (x, y) that makes the equation true.','Put the x and y of the point into the equation.','If both sides are equal, the point is on the graph; if not, it is not.'],
  mistakes:['Swapping x and y when you substitute.'],
  words:[['solution (of an equation in x and y)','a point (x, y) that makes it true']],
  gen(R){const m=R.nz(-5,5),b=R.int(-9,9),x=R.int(-5,5),onIt=R()<.5,y=m*x+b+(onIt?0:R.nz(-3,3)),ans=y===m*x+b?'yes':'no';
    return{q:`Is the point ${pt(x,y)} on the graph of y = ${lin(m,b)}?`,a:N('choice',ans,{opts:['yes','no']}),src:`choice:${y}===${m}*${x}+(${b})?'yes':'no'`,steps:[`Put x = ${n(x)} in: ${n(m)} × ${paren(x)} ${pm2(b)} = ${n(m*x+b)}.`,`The point's y is ${n(y)}. ${ans==='yes'?'They match, so yes.':'They do not match, so no.'}`]}}});
card({id:'piecewise-abs',s:'G',t:'Absolute value, square root and piecewise functions',g:[9,10],pre:['functions','absolute-value'],cc:['F-IF.C.7b','F-IF.A.2'],
  aka:['piecewise function','absolute value graph','v shaped graph','square root graph','step function','evaluate a piecewise function'],see:['f(x) = 2x + 1 if x < 0, and x² if x ≥ 0. Find f(−3).','Vertex of y = |x − 2| + 5?'],
  steps:['Piecewise: check which rule applies to your x (look at the conditions), then use only that rule.','y = |x − h| + k is a V with its point (vertex) at (h, k).','y = √(x − h) + k starts at (h, k) and curves up to the right.'],
  mistakes:['Using the wrong piece because you did not check the condition.','Taking the sign of h as written: |x − 2| moves right 2.'],
  words:[['piecewise function','a function with different rules for different x values'],['vertex','the corner point of a V-shaped graph']],
  gen(R){if(R()<.5){const m=R.nz(-4,4),b=R.int(-6,6),c=R.int(-3,3),x=R.nz(-5,5);const v=x<c?m*x+b:x*x;
      return{q:`f(x) = ${lin(m,b)} if x < ${n(c)}, and f(x) = x² if x ≥ ${n(c)}. Find f(${n(x)}).`,a:N('num',v),src:`${x}<${c}?${m}*(${x})+(${b}):(${x})**2`,steps:[`Is ${n(x)} < ${n(c)}? ${x<c?'Yes':'No'}, so use ${x<c?lin(m,b):'x²'}.`,x<c?`${n(m)} × ${paren(x)} ${pm2(b)} = ${n(v)}.`:`${paren(x)}² = ${v}.`]}}
    const h=R.int(-6,6),k=R.int(-6,6);return{q:`What is the vertex of y = |x${h===0?'':h<0?' + '+(-h):' − '+h}|${k===0?'':k<0?' − '+(-k):' + '+k}?`,a:N('pair',[h,k]),src:`pair:[${h},${k}]`,steps:['y = |x − h| + k has vertex (h, k).',`h = ${n(h)}, k = ${n(k)}, so the vertex is ${pt(h,k)}.`]}}});
card({id:'linear-vs-exponential',s:'G',t:'Linear or exponential? Which grows faster?',g:[8,10],pre:['exponential','slope-rate'],cc:['F-LE.A.1','F-LE.A.1a','F-LE.A.1b','F-LE.A.1c','F-LE.A.3'],
  aka:['linear vs exponential','which grows faster','constant rate vs percent','add the same vs multiply the same','growth patterns in a table'],see:['A table goes 3, 6, 12, 24. Linear or exponential?','Which is bigger at x = 10: 50x or 2ˣ?'],
  steps:['Linear: adds the same amount each step (equal differences).','Exponential: multiplies by the same amount each step (equal ratios).','An exponential that grows always passes a linear one eventually, even if it starts smaller.'],
  mistakes:['Calling any growing table exponential: check differences and ratios.'],
  words:[['equal differences','subtracting neighbours gives the same number each time (linear)'],['equal ratios','dividing neighbours gives the same number each time (exponential)']],
  gen(R){if(R()<.5){const a=R.int(1,6),r=R.int(2,3),d=R.int(2,9),lin=R()<.5,seq=lin?[0,1,2,3].map(i=>a+d*i):[0,1,2,3].map(i=>a*r**i),ans=lin?'linear':'exponential';
      return{q:`A table goes ${seq.join(', ')}. Is the pattern linear or exponential?`,a:N('choice',ans,{opts:['linear','exponential']}),src:`choice:(${seq[2]}-${seq[1]})===(${seq[1]}-${seq[0]})?'linear':'exponential'`,steps:[`Differences: ${seq.slice(1).map((v,i)=>v-seq[i]).join(', ')}.`,lin?'Equal differences: linear.':`The differences are not equal, but each number is ${r} times the one before: exponential.`]}}
    const m=R.pick([20,50,100]),x=R.pick([5,8,10,12]),L=m*x,E=2**x,ans=E>L?`2ˣ`:`${m}x`;
    return{q:`At x = ${x}, which is bigger: ${m}x or 2ˣ?`,a:N('choice',ans,{opts:[`${m}x`,'2ˣ']}),src:`choice:${E}>${L}?'2ˣ':'${m}x'`,steps:[`${m} × ${x} = ${L}.`,`2${sup(x)} = ${E}.`,`${ans} is bigger${E>L?': the exponential has passed the linear one':''}.`]}}});
for(const [k,ids] of [['whole',['add-three','ten-more-less','missing-factor']],['root',null]])if(ids)ST.whole.o.push(['Missing numbers, 10 more or adding several','8 × ? = 48, 10 more than 47, 4 + 7 + 6',ids]);
ST.whole.o.find(o=>o[0]==='Count')[2].push('add-sub-meaning','number-bonds');
ST.frac.o.find(o=>/Decimals/.test(o[0]))[2].unshift('tenths-hundredths');
ST.letter.o.find(o=>/simplify or work/.test(o[0]))[2].unshift('parts-of-expression');
ST.eq.o.find(o=>/Two equations/.test(o[0]))[2].push('systems-word');
ST.eq.o.find(o=>/One or two steps/.test(o[0]))[2].unshift('equal-sign');
ST.graph.o.find(o=>/curve/.test(o[0]))[2].push('piecewise-abs','linear-vs-exponential');
ST.graph.o.find(o=>/Plot or read/.test(o[0]))[2].push('point-on-graph');
})(typeof window!=='undefined'?window:globalThis);
