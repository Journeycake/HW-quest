// Every picture in Grills and Bills, drawn in code as flat shapes. All our own.
const p=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,r=(x,y,w,h,f,q=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${x2}/>`,line=(d,s,w)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const INK='#1f2b3a';
const PLATE=`<ellipse cx="0" cy="17" rx="29" ry="8" fill="#fff"/><ellipse cx="0" cy="16" rx="20" ry="4.5" fill="#d5dfe3"/>`,bowl=(a,b)=>p('M-24 -4H24Q22 20 0 20T-24 -4Z',a)+`<ellipse cx="0" cy="-4" rx="24" ry="8" fill="${b}"/>`;
// each fits a box from -30 to 30
export const DISH={
 burger:PLATE+p('M-20 -2Q-20 -22 0 -22T20 -2Z','#e39a3b')+line('M-9 -14l3 -1M1 -17l3 0M9 -11l3 1','#fbe3b0',2.4)+p('M-22 -2H22L17 4L10 0L3 5L-5 0L-12 5Z','#5fae4b')+r(-21,3,42,6,'#7a3f26',3)+r(-19,9,38,7,'#e39a3b',3.5),
 fries:PLATE+[[-13,-20,-8],[-7,-25,-3],[0,-21,0],[6,-26,4],[12,-19,9]].map(([x,y,a])=>r(x-2.5,y,6,30,'#f6c544',1.5,`transform="rotate(${a} ${x} 6)"`)).join('')+p('M-18 -4H18L13 17H-13Z','#d8452e')+p('M-14 -5Q-8 3 -3 -3T8 -2T15 -5L13 -9H-13Z','#fbe08a'),
 shake:'<g transform="translate(0 5) scale(.86)">'+p('M-13 -14H13L9 22H-9Z','#f3a6bd')+p('M-13 -14H13L12 -4H-12Z','#fbd3de')+c(-6,-17,7,'#fff')+c(6,-17,7,'#fff')+c(0,-22,7,'#fff')+c(0,-28,3.6,'#d8452e')+line('M8 -18L14 -29','#1f7a74',3.4)+r(-12,20,24,4,'#c9d6da',2)+'</g>',
 pancakes:PLATE+[12,5,-2,-9].map((y,i)=>`<ellipse cx="0" cy="${y}" rx="${21-i}" ry="6.5" fill="${i%2?'#eab25e':'#cf8a3a'}"/>`).join('')+p('M-13 -11Q0 -17 13 -11Q12 -5 7 -5Q6 6 3 6T0 -4Q-8 -4 -13 -11Z','#8a4a1c')+r(-5,-17,10,7,'#fde68a',2),
 eggs:PLATE+p('M-24 6Q-27 -12 -12 -13Q0 -22 10 -8Q18 4 4 10Q-12 16 -24 6Z','#fff','stroke="#d5dfe3" stroke-width="1.5"')+c(-8,-1,7,'#f6b21b')+p('M4 9V-9Q4 -17 14 -16Q25 -17 25 -9V9Z','#c98238')+p('M7 6V-8Q7 -13 14 -13Q22 -13 22 -8V6Z','#f0c983'),
 fruit:c(-11,-9,8,'#d8452e')+c(9,-10,8.5,'#f39a2b')+c(0,-15,8,'#7cb342')+c(-3,-6,5,'#5b3f93')+c(14,-4,5,'#5b3f93')+p('M-22 -4H22L15 21H-15Z','#e3f2f1')+p('M-22 -4H22L20 2H-20Z','#b9dedb'),
 sandwich:PLATE+p('M-25 12L-3 -20L20 12Z','#c98238')+p('M-20 9L-3 -14L14 9Z','#f0c983')+p('M-26 11H21L17 17L12 13L6 19L0 13L-9 18L-13 13L-21 17Z','#f6b21b')+r(-25,13,46,4,'#a9672a',2),
 soup:bowl('#1f7a74','#d8452e')+line('M-9 -5Q-4 -9 1 -5T10 -6','#fbd3a8',2.6)+line('M-7 -16q4 -4 0 -9M6 -16q4 -4 0 -9','#9fb4bd',2.4),
 pie:PLATE+p('M-24 10L18 -10Q26 2 20 12Z','#f0c069')+p('M-24 10L20 12L19 17H-22Z','#a9672a')+p('M-14 7L16 -7Q19 0 18 6Z','#e39a3b')+line('M-6 5L9 -3M2 7L15 0','#fbe3b0',2.6)};
export const dish=(id,s=60)=>`<svg viewBox="-30 -30 60 60" width="${s}" height="${s}" aria-hidden="true">${DISH[id]}</svg>`;

/* ---- people. Feet at 0,0, about 145 tall. The look is picked by a number, so the same customer always looks the same ---- */
const SKIN=['#f7d5b5','#e9b68c','#cb8d5e','#9c643a','#6d4528'],HAIR=['#2a1d18','#573620','#a4632b','#e0ad4a','#8c9098','#b34227'],TOP=['#d8452e','#2f6fb5','#f4b63f','#1f7a74','#8a5fb0','#e97b9a','#4d8f3f','#e9853a'];
const STYLE=[h=>p('M-25 -114Q-27 -146 0 -146T25 -114Q18 -130 0 -131T-25 -114Z',h),
 h=>p('M-26 -88V-118Q-26 -147 0 -147T26 -118V-88Q16 -86 18 -112Q8 -128 -6 -130Q-16 -124 -18 -112Q-16 -86 -26 -88Z',h),
 h=>[[-20,-126],[-13,-138],[0,-143],[13,-138],[20,-126],[-24,-114],[24,-114]].map(([x,y])=>c(x,y,10,h)).join(''),
 h=>c(0,-148,10,h)+p('M-25 -114Q-26 -144 0 -144T25 -114Q14 -132 0 -132T-25 -114Z',h),
 h=>p('M-25 -122Q-25 -146 0 -146T25 -122Z','#2f6fb5')+r(-6,-125,38,6,'#234f85',3)+p('M-25 -122V-108L-21 -120ZM25 -122V-108L21 -120Z',h),
 h=>p('M-24 -112Q-22 -88 0 -88T24 -112Q16 -98 0 -99T-24 -112Z',h),
 (h,t)=>p('M-28 -84Q-30 -148 0 -148T28 -84Q14 -76 0 -76T-28 -84Z',t),
 h=>c(27,-122,9,h)+p('M-25 -114Q-26 -145 0 -145T25 -114Q18 -134 -4 -131T-25 -114Z',h)];
const MOUTH=['M-8 -101Q0 -109 8 -101','M-7 -104H7','M-9 -107Q0 -97 9 -107'];
export const mood=v=>v<.34?0:v<.62?1:2;
export function person(look,{role,face=2,grown}={}){const s=SKIN[look%5],h=HAIR[(look>>3)%6],k=(look>>6)%8,t=role==='cook'?'#ffffff':role==='server'?'#1f7a74':TOP[(look>>9)%8],glasses=(look>>12)%6===0,kid=!role&&!grown&&(look>>14)%5===0,wrap=k===6;
 const hat=role==='cook'?p('M-20 -130V-146Q-34 -152 -24 -164Q-14 -174 0 -168Q14 -174 24 -164Q34 -152 20 -146V-130Z','#fff','stroke="#c9d6da" stroke-width="2"'):'';
 const head=`<g>${wrap?STYLE[6](h,TOP[(look>>5)%8]):k===1?p('M-26 -86V-118H26V-86Z',h):''}<ellipse cx="0" cy="-114" rx="${wrap?20:24}" ry="${wrap?22:25}" fill="${s}"/>${wrap?'':role==='cook'?p('M-24 -120V-108L-20 -120ZM24 -120V-108L20 -120Z',h):STYLE[k](h)}${hat}${c(-9,-116,2.7,INK)}${c(9,-116,2.7,INK)}${glasses?`<g fill="none" stroke="${INK}" stroke-width="2"><circle cx="-9" cy="-116" r="7"/><circle cx="9" cy="-116" r="7"/><path d="M-2 -116h4"/></g>`:''}<path class="m" d="${MOUTH[face]}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/></g>`;
 const body=r(-15,-36,12,36,INK,5)+r(3,-36,12,36,INK,5)+p('M-27 -30Q-31 -88 -10 -90H10Q31 -88 27 -30Z',t)+(role?p('M-17 -70H17L20 -28H-20Z',role==='cook'?'#d5dfe3':'#fff')+line('M-14 -70L-9 -89M14 -70L9 -89',role==='cook'?'#d5dfe3':'#fff',4):'')+line('M-25 -78Q-33 -62 -27 -48M25 -78Q33 -62 27 -48',t,11)+c(-26,-45,6.5,s)+c(26,-45,6.5,s);
 return `<g transform="scale(${kid?.8:1})">${body}${head}</g>`}
export const setMood=(g,m)=>{const e=g.querySelector('.m');if(e&&e.dataset.v!==String(m)){e.dataset.v=m;e.setAttribute('d',MOUTH[m])}};
export const bust=(look,o)=>`<svg viewBox="-42 ${o&&o.role==='cook'?-176:-160} 84 ${o&&o.role==='cook'?110:94}" aria-hidden="true">${person(look,{grown:true,...o})}</svg>`; // head and shoulders for cards

export const COOK=2|5<<12,SERVER=3|7<<6|5<<12,GUS=4<<3|5<<6|2<<9|5<<12;

/* ---- the diner, cut open. Three shapes: wide for a tablet on its side, tall for anything held upright, and one long row of tables for a phone on its side ---- */
export const LAYOUT={
 strip:{w:1710,h:425,wall:290,seat:[0,1,2,3,4,5,6,7].map(i=>[430+i*115,408]),door:[1625,300],line:i=>[1335+i*84,404],home:[300,404],pass:i=>[62+i*62,222],pan:[[108,176],[262,176]],cook:[185,262],board:[408,40],clock:[640,92],win:[735,46,150,130]},
 wide:{w:1000,h:600,wall:290,seat:[[395,425],[510,425],[625,425],[740,425],[395,588],[510,588],[625,588],[740,588]],door:[937,300],line:i=>[[862,445],[957,445],[862,592],[957,592]][i]||[912,338],home:[250,520],pass:i=>[62+i*62,222],pan:[[108,176],[262,176]],cook:[185,262],board:[408,72],clock:[628,122],win:[705,66,150,130]},
 tall:{w:640,h:690,wall:290,seat:[[60,470],[170,470],[280,470],[390,470],[60,665],[170,665],[280,665],[390,665]],door:[572,300],line:i=>[[494,478],[590,478],[494,668],[590,668]][i]||[545,345],home:[335,380],pass:i=>[44+i*52,222],pan:[[80,176],[220,176]],cook:[150,262],board:[322,96],clock:[405,56],win:null}};
const SKY={sunny:['#9ed8f0','#f6c544'],rainy:['#8fa3b0',''],game:['#9ed8f0','#f6c544'],hot:['#ffd9a0','#f39a2b'],school:['#9ed8f0','#f6c544'],quiet:['#c3d5dc','']};
export function weather(kind,s=64){const [a,sun]=SKY[kind];return `<svg viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true">${r(0,0,64,64,a,14)}${sun?c(kind==='hot'?32:44,kind==='hot'?28:22,kind==='hot'?17:11,sun):''}${kind==='rainy'?p('M14 34a10 10 0 0 1 4 -19a14 14 0 0 1 27 3a9 9 0 0 1 4 16Z','#fff')+line('M20 42l-3 9M32 42l-3 9M44 42l-3 9','#2f6fb5',4):kind==='quiet'?p('M12 44a9 9 0 0 1 4 -17a13 13 0 0 1 25 2a8 8 0 0 1 8 15Z','#fff'):kind==='game'?c(24,40,14,'#fff')+line('M15 30q7 10 0 20M33 30q-7 10 0 20','#d8452e',2.4):kind==='school'?r(10,28,44,20,'#f4b63f',5)+r(15,32,9,7,'#e3f2f1',2)+r(27,32,9,7,'#e3f2f1',2)+r(39,32,9,7,'#e3f2f1',2)+c(20,49,5,INK)+c(44,49,5,INK):''}</svg>`}
export function room(L,kind,dishes){const {w,h,wall}=L,kw=L.win?330:290,[bx,by]=L.board,[cx,cy]=L.clock,[dx]=L.door;let s=r(-900,-900,w+1800,wall+900,'#bfe3d3');
 // wall tiles, trim and checkered floor
 for(let y=200;y<wall-14;y+=26)for(let x=-416+(y/26|0)%2*-26;x<w+416;x+=52)s+=r(x+1.5,y+1.5,49,23,'#a7d4c2',3);s+=r(-900,194,w+1800,7,'#1f7a74')+r(-900,wall-12,w+1800,14,'#1f7a74');
 const q=60;for(let y=wall+2,i=0;y<h+360;y+=q,i++)for(let x=-420,j=0;x<w+420;x+=q,j++)s+=r(x,y,q+.5,q+.5,(i+j)%2?'#dfe7ea':'#f3f7f8');
 // the kitchen behind its window
 s+=r(18,26,kw-18,216,INK,10)+r(28,36,kw-38,176,'#46586b',5)+r(28,36,kw-38,20,'#5b7086')+[60,130,200].map(x=>line(`M${x} 56v14`,'#8fa3b0',3)+c(x,78,9,'#c98a3a')).join('');
 s+=`<clipPath id="kc"><rect x="28" y="20" width="${kw-38}" height="194"/></clipPath><g clip-path="url(#kc)"><g id="chef"></g></g>`+r(28,172,kw-38,42,'#8fa3b0')+L.pan.map(([x,y])=>`<ellipse cx="${x}" cy="${y+4}" rx="40" ry="11" fill="${INK}"/>`+r(x+34,y,30,7,INK,3)).join('')+`<g id="pans"></g>`+r(12,212,kw-4,34,'#d8452e',7)+r(12,212,kw-4,9,'#ee6a54',4);
 // special board, clock, window, door
 s+=r(bx,by,L.win?160:132,104,'#7a4a2a',8)+r(bx+7,by+7,(L.win?160:132)-14,90,'#24433c',4)+`<g id="spec" transform="translate(${bx+(L.win?80:66)} ${by+52})"></g>`;
 s+=c(cx,cy,34,INK)+c(cx,cy,28,'#fff')+`<path id="hh" d="M0 3V-14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path id="mh" d="M0 3V-21" stroke="#d8452e" stroke-width="3" stroke-linecap="round"/>`;
 if(L.win){const [x,y,ww,hh]=L.win,[a,sun]=SKY[kind];s+=r(x-8,y-8,ww+16,hh+16,'#fff',6)+r(x,y,ww,hh,a,2)+(sun?c(x+ww-34,y+32,kind==='hot'?26:18,sun):'')+p(`M${x} ${y+hh}V${y+92}h26v-22h30v14h24v-26h32v34h38V${y+hh}Z`,'#5b7086')+(kind==='rainy'?Array.from({length:14},(_,i)=>line(`M${x+10+i*10} ${y+12+i*37%80}l-4 14`,'#e3f2f1',2.5)).join(''):'')+r(x+ww/2-3,y,6,hh,'#fff')+Array.from({length:6},(_,i)=>p(`M${x-10+i*28.4} ${y-14}h28.4v22a14.2 12 0 0 1 -28.4 0Z`,i%2?'#fff':'#d8452e')).join('')}
 s+=r(dx-46,104,92,wall-104,'#7a4a2a',6)+r(dx-38,112,76,wall-114,'#1f7a74',3)+r(dx-28,122,56,84,'#d8f0f5',4)+c(dx-28,226,5,'#f4b63f')+`<g id="open">${r(dx-24,150,48,24,'#fff',4)}<text x="${dx}" y="168" text-anchor="middle" font-size="17" font-weight="800" fill="#d8452e">Open</text></g>`;
 return s}
export const table=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-2" rx="26" ry="6" fill="#1f2b3a22"/>${r(-5,-44,10,42,'#5b7086')}${r(-18,-6,36,7,'#5b7086',3)}<ellipse cx="0" cy="-46" rx="52" ry="14" fill="#a8341f"/><ellipse cx="0" cy="-50" rx="52" ry="14" fill="#d8452e"/><ellipse cx="0" cy="-51" rx="43" ry="10" fill="#e66a54"/></g>`;
