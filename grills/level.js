// Grills and Bills: what Medium and Hard add. House rules that pay now and cost later, repairs with three ways to do them, a deadline for each kind of bill, one loan, and closing. No page access, so it is tested in Node.
(function(root){
const node=typeof module!=='undefined'&&module.exports,D=node?require('./day.js'):root.DAY,C=node?require('./crew.js'):root.CREW,{cash,rng}=D;
/* ---- house rules. One more opens each week. pick: 0 the cheap way, 1 the usual way, 2 the better way ---- */
const RULES={
 food:{week:1,name:'The food you buy',q:[.78,1,1.05],opts:[['Cheaper food','You save about a fifth on food. After a few days people taste it.'],['Good food','What people expect.'],['The best food','Costs a little more. After a few days people notice, and like it.']]},
 pay:{week:2,name:'What you pay the team',q:[.9,1,1.03],opts:[['Cut pay by a tenth','You save money every day. The team gets unhappier every day.'],['Pay what you agreed on','Keeps your word.'],['Add a bonus','A little more for everyone. People are glad to work here.']]},
 care:{week:3,name:'Looking after the machines',q:[0,60,110],wear:[1.4,.7,.45],opts:[['Skip it','Costs nothing. Machines wear out almost twice as fast.'],['Basic care','$60 a day. Machines wear out slowly.'],['Full care','$110 a day. Machines last much longer.']]}};
// Hard: suppliers instead of food, insurance, and everything open from the first day. flaky: how often part of an order is missing. claim: what the owner pays of an accident
const HARD={
 food:{...RULES.food,week:1,name:'Who brings the food',q:[.85,1,1.07],flaky:[.22,.04,.12],opts:[['Discount warehouse','About a seventh cheaper. Often late or short, and people taste the difference.'],['Big food company','The usual price, and it nearly always comes.'],['Local farms','Costs a little more and tastes better. Sometimes the weather gets in the way.']]},
 pay:{...RULES.pay,week:1},
 care:{...RULES.care,week:1,q:[0,90,170],opts:[['Skip it','Costs nothing. Machines wear out almost twice as fast.'],['Basic care','$90 a day. Machines wear out slowly.'],['Full care','$170 a day. Machines last much longer.']]},
 cover:{week:1,name:'Insurance',q:[0,25,45],claim:[20000,1000,250],opts:[['None','Costs nothing. If somebody gets hurt, you pay all of it, about $20,000.'],['Basic','$25 a day. You pay the first $1,000 of an accident.'],['Full','$45 a day. You pay the first $250 of an accident.']]}};
const rulesOf=level=>level==='hard'?HARD:RULES,usual=level=>level==='hard'?{food:1,pay:1,care:1,cover:1}:{food:1,pay:1,care:1},isOpen=(k,n,level)=>Math.ceil(n/7)>=rulesOf(level)[k].week;
// after an accident, insurance costs a quarter more each time
const coverCost=M=>M.level==='hard'?Math.round(HARD.cover.q[M.rules.cover]*(1+.25*Math.min(4,M.claims))):0;
// what one day of machine care and insurance costs
const daily=M=>rulesOf(M.level).care.q[M.rules.care]+coverCost(M);
// Hard: some weeks one thing gets expensive
const WHY={burger:'Beef',fries:'Potatoes',shake:'Milk',pancakes:'Flour',eggs:'Eggs',fruit:'Fruit',sandwich:'Cheese',soup:'Tomatoes',pie:'Apples',salad:'Lettuce'};
function market(style,level,seed,n){const D0=D.menu(style,level),up=D0.map(()=>1),w=Math.ceil(n/7),r=rng(seed*23+w*41);if(level!=='hard'||w<2||r()<.35)return {up,say:''};const i=Math.floor(r()*D0.length),x=1.2+Math.floor(r()*5)/10;up[i]=x;return {up,i,x,say:`${WHY[D0[i].id]} cost${/s$/.test(WHY[D0[i].id])?'':'s'} ${Math.round((x-1)*100)}% more this week.`}}
// how the food tastes moves a step a day towards what is bought, so cheap food looks free at first. Trust comes back just as slowly
const TASTE=[-12,0,4],taste=(t,pick)=>t+Math.sign(TASTE[pick]-t);
/* ---- machines ---- */
const T={medium:{ahead:2,fix:{stove:340,fridge:320,dish:300},patch:120,check:60,clean:40,start:300,closes:{pay:1,rent:6},kinds:['pay','rent','food'],round:{}},
 // on Hard the power, insurance and supply bills, the payroll tax and the rent each come once in four weeks
 hard:{ahead:6,slow:.55,fix:{stove:700,fridge:650,dish:600},new:{stove:3600,fridge:3200,dish:4200},patch:220,check:90,clean:70,start:400,closes:{pay:1,rent:4,bills:3,tax:6},kinds:['pay','food','bills','tax','rent'],round:{bills:2,tax:3,rent:4}}},of=M=>T[M&&M.level||'medium'];
const FIX=T.medium.fix,PATCH=120,CHECK=60,CLEAN=40,WEAR={stove:9,fridge:7,dish:11};
const wear=(k,B,perks=[])=>WEAR[k]*(of(B).slow||1)*RULES.care.wear[B.rules.care]*(B.age?1+B.age[k]/25:1)*(perks.includes('parts')?.7:1)*(B.patched.includes(k)?1.9:B.checked.includes(k)?.65:1);
const days=(k,v,B,perks)=>v<25?0:Math.ceil((v-25+.01)/wear(k,B,perks)); // mornings until the light is red
// without a checkup it is only a guess, and sometimes a wrong one
function guess(k,v,B,perks,seed,n){const d=days(k,v,B,perks);if(d<1)return 'May stop today';if(B.checked.includes(k))return d===1?'Good for one more day':`Good for ${d} days`;const r=rng(seed*19+n*3+WEAR[k])(),a=Math.max(1,Math.round(d*(.55+.35*r))),b=Math.max(a+1,Math.round(d*(1.1+.5*r)));return d>12?'Good for weeks':`Maybe ${a} to ${b} days left`}
const WAYS=[['check','Checkup',CHECK,'You learn how many days are left, and it wears out slower until the next repair.'],['patch','Cheap patch',PATCH,'Works for now. It wears out faster, and breaks harder.'],['fix','Proper repair',0,'Works like new, for a long time.'],['new','Buy a new one',0,'The old one wears out faster every month. A new one starts fresh.']],waysOf=M=>WAYS.filter(w=>w[0]!=='new'||of(M).new);
function mend(way,k,b,B){if(way==='check'){b[k]=Math.min(100,b[k]+10);B.checked=[...new Set([...B.checked,k])]}else if(way==='patch'){b[k]=Math.min(80,b[k]+40);B.patched=[...new Set([...B.patched,k])];B.checked=B.checked.filter(x=>x!==k)}else{if(way==='new')B.age[k]=0;b[k]=Math.round(100-(B.age?B.age[k]*.6:0));B.patched=B.patched.filter(x=>x!==k);B.checked=B.checked.filter(x=>x!==k)}}
const price=(way,k,M)=>k==='clean'?of(M).clean:way==='new'?of(M).new[k]:way==='fix'?of(M).fix[k]:way==='patch'?of(M).patch:of(M).check,older=M=>{if(M.age)for(const k in M.age)M.age[k]=Math.min(80,M.age[k]+.35)};
/* ---- bills. The money you see is what is yours: each day's pay, rent and food are set aside. If a week ends below zero, something has to wait ---- */
const LATE={
 pay:{name:'Pay for the team',say:()=>'People start leaving. Two paydays in a row, and the restaurant closes.'},
 rent:{name:'Rent',say:w=>`The landlord warns you after 1 week, and closes the restaurant after ${w}.`},
 food:{name:'Food suppliers',say:()=>'After 1 week they want cash before they bring any food.'},
 bills:{name:'Power, fees and supplies',say:w=>`After ${w} weeks the power is turned off, and the restaurant closes.`},
 tax:{name:'Payroll tax',say:w=>`It grows by 5% each week. After ${w} weeks the tax office closes the restaurant.`}},KINDS=Object.keys(LATE),kinds=M=>of(M).kinds,lateSay=(M,k)=>LATE[k].say(of(M).closes[k]);
// which bills come this Sunday, and how many weeks until one does
const nowDue=(M,w)=>kinds(M).filter(k=>!of(M).round[k]||w%4===of(M).round[k]%4),until=(M,k,w)=>{const r=of(M).round[k];return r?(r-w%4+4)%4:0};
const START=300; // finding, training and dressing someone new
const LOAN={get:3000,pay:330,weeks:10};
const fresh=(level='medium')=>({level,...(level==='hard'?{age:{stove:16,fridge:10,dish:22},claims:0,good:0}:{}),now:[...T[level==='hard'?'hard':'medium'].kinds],rules:usual(level),taste:0,stock:[],patched:[],checked:[],due:Object.fromEntries(T[level==='hard'?'hard':'medium'].kinds.map(k=>[k,0])),late:{},loan:0,hadLoan:false,owing:false,put:[]});
const upFront=M=>!!(M.late.food&&M.late.food.weeks>=1); // suppliers want cash
// Medium shows what is yours, so bills are taken off every day. Hard shows the bank account, and everything owed is still in it: what this returns goes back in
const addDay=(M,r,cod)=>{if(M.level!=='hard'){M.due.pay+=r.staff+r.tax;M.due.rent+=D.LEVELS.medium.bills[0][1];if(!cod)M.due.food+=r.food;return 0}
 const rent=D.LEVELS.hard.bills[0][1],L={pay:r.staff,tax:r.tax,rent,bills:r.bills-rent,food:cod?0:r.food};let n=0;for(const k in L){M.due[k]+=L[k];n+=L[k]}return n},owed=M=>Object.values(M.due).reduce((a,b)=>a+b,0);
// Sunday evening: everything that is still late gets a week older, and this week's loan payment goes out
function billDay(M,w=1){for(const k of KINDS)if(M.late[k]){M.late[k].weeks++;if(k==='tax')M.late[k].owed*=1.05}M.put=[];M.now=nowDue(M,w);let n=M.level==='hard'?M.now.reduce((a,k)=>a+M.due[k],0):0;if(M.loan>0){M.loan--;n+=LOAN.pay}return n}
const canWait=(M,k)=>M.due[k]>0&&M.now.includes(k)&&!M.put.includes(k);
// let one bill wait: its money comes back for now. Returns how much
function wait(M,k){const n=M.due[k];M.put.push(k);M.late[k]={owed:(M.late[k]?M.late[k].owed:0)+n,weeks:M.late[k]?M.late[k].weeks:0};M.due[k]=0;return n}
function unwait(M,k,n){M.put=M.put.filter(x=>x!==k);M.due[k]=n;M.late[k].owed-=n;if(M.late[k].owed<1)delete M.late[k]}
const payOff=(M,k)=>{const n=M.late[k].owed;delete M.late[k];return n};
const borrow=M=>{M.hadLoan=true;M.loan=LOAN.weeks;return LOAN.get};
// why the restaurant has to close, or ''
function shut(M,money){const X=of(M).closes;if(M.late.pay&&M.late.pay.weeks>=1)return 'The team was not paid two paydays in a row, so nobody came to work.';if(M.late.rent&&M.late.rent.weeks>=X.rent)return `The rent was ${M.late.rent.weeks} weeks late. The landlord changed the locks.`;if(M.late.bills&&M.late.bills.weeks>=X.bills)return 'The power was turned off, because the bills were not paid.';if(M.late.tax&&M.late.tax.weeks>=X.tax)return 'The payroll tax was not paid, and the tax office closed the doors.';
 if(money<0&&!KINDS.some(k=>canWait(M,k))&&(M.hadLoan||M.level==='hard'))return 'There was no money left for the bills, and nothing more to put off.';return ''}
// the week is over and every choice is made
function settle(M,crew,kept=0){const news=[];if(M.put.includes('pay')){for(const c of crew)c.mood=Math.max(5,c.mood-32);news.push('The team was not paid. They are upset, and some may leave.')}for(const k of M.now)M.due[k]=0;M.owing=false;const good=!KINDS.some(k=>M.late[k]);if(M.level==='hard'&&good&&kept>0)M.good++;return {news,good}}
const lateWord=(M,k)=>{const w=M.late[k].weeks,n=w?`${w} week${w>1?'s':''} late`:'due last Sunday';return k==='rent'?`${n}. The restaurant closes at ${of(M).closes.rent} weeks`:k==='bills'?`${n}. At ${of(M).closes.bills} weeks the power is turned off`:k==='tax'?`${n}. It grows by 5% each week`:k==='pay'?`${n}. Pay it before Sunday, or the restaurant closes`:w?`${n}. They want cash up front`:`${n}. At 1 week late they want cash up front`};
/* ---- who works in the next three days. c.on is today, c.next the two days after ---- */
const TEAM=()=>[...C.day1(),{...C.day1()[0],id:4,name:'Marcus',look:3|4<<3|5<<12,off:5,why:'coaches a team'},{...C.day1()[1],id:5,name:'Katie',look:0|3<<3|1<<6|6<<9|5<<12,off:3,why:'has a class'},{...C.day1()[1],id:6,name:'Andre',role:'dish',wage:16.5,look:4|0<<3|5<<12,off:1,why:'has band practice'}];
const START_JOBS=['cook','cook','cook','cook','cook','server','server','server','server','server','server','dish','prep','lead'];
// a team of fourteen for Hard, with names nobody else has
function bigTeam(seed,names=[]){const crew=[],busy=names.map(name=>({name}));START_JOBS.forEach((role,i)=>{const a=C.applicants(role,seed+i*7,i+1,[],[...busy,...crew])[1],t=new C.Talk(a);t.wage=t.usual;const off=((crew.filter(c=>c.role===role).length*2+(role==='server'?1:role.length))+seed)%7;crew.push({...C.join(t,1),id:i+1,mood:72,off,on:off!==0})});return crew}
function fill(crew,n,level='medium'){const A=T[level].ahead; // plans the days nobody has planned yet, without days off or a sixth day in a row
 for(const c of crew){c.next=c.next||[];while(c.next.length<A){const k=n+c.next.length+1,all=[c.on,...c.next];let s=c.on?c.streak:0,run=0;for(const x of all)run=x?run+1:0;if(run===all.length)run+=c.streak;c.next.push(c.off!==C.dow(k)&&run<5)}c.was=c.on}
 for(let i=0;i<A;i++)for(const role of ['cook','server'])if(!crew.some(c=>c.next[i]&&c.role===role)){const k=crew.filter(c=>c.role===role).sort((a,b)=>b.mood-a.mood)[0];if(k)k.next[i]=true}return crew}
function turn(crew,n,level='medium'){for(const c of crew){const t=(c.next||[]).shift();c.on=t===undefined?c.off!==C.dow(n)&&c.streak<5:t}return fill(crew,n,level)}
const at=(c,i)=>i?c.next[i-1]:c.on,put=(c,i,v)=>{if(i)c.next[i-1]=v;else c.on=v};
// about how many people of each job a day needs. t: tables that will come
const needs=t=>t>100?{cook:Math.min(8,Math.round(t/33)),server:Math.min(9,Math.round(t/26)),dish:t>130?2:1,prep:t>130?2:1,host:1,lead:1}:({cook:Math.max(1,Math.min(4,Math.round(t/23))),server:Math.max(2,Math.min(6,Math.round(t/17))),dish:1,prep:t>60?1:0,host:t>75?1:0,lead:t>60?1:0});
// gives the day off to people who would stand around, those with the day off or the longest run first. Returns their names
function trim(crew,i,t){const want=needs(t),out=[];for(const role in want){const L=crew.filter(c=>at(c,i)&&c.role===role).sort((a,b)=>b.streak-a.streak||a.mood-b.mood);while(L.length>want[role]){const c=L.shift();put(c,i,false);out.push(c.name)}}return out}
// people who stand around because too many of them work today. They share the same tips, and get bored
function spare(crew,t){const want=needs(t),out=[];for(const role of ['cook','server'])out.push(...crew.filter(c=>c.on&&c.role===role).slice(want[role]).map(c=>c.id));return out}
// what a day does to moods here: who had little to do, and how much dirt and an unanswered question about pay weigh
const feel=(crew,r,level)=>({many:spare(crew,r.came),dirt:2,sore:level==='hard'?4:6});
/* ---- Gus on Medium: the next three days first, then hiring ---- */
function advice(crew,n,T,o){const DAY=i=>i?C.DOW[C.dow(n+i)]:'today';let c;
 const days=T.map((_,i)=>i),big7=T.length>3;for(const i of days)for(const role of ['cook','server'])if(!crew.some(c=>at(c,i)&&c.role===role)){const k=crew.find(c=>c.role===role&&!at(c,i)&&c.off!==C.dow(n+i))||crew.find(c=>c.role===role);if(k)return {say:`Nobody is ${role==='cook'?'cooking':'serving'} ${i?'on '+DAY(i):'today'}. Could ${k.name} work?`,act:'put',go:()=>put(k,i,true)}}
 if(c=crew.find(c=>c.raise))return {say:`${c.name} wants to talk about pay. A good worker is hard to replace.`,act:'talk'};
 if(big7){const copy=crew.map(c=>({...c,next:[...c.next]})),names=days.slice(1).flatMap(i=>trim(copy,i,T[i]));if(names.length)return {say:'I made a plan for the week. It fits the crowds I expect, and keeps days off free where I can.',act:'put',go:()=>{for(const i of days.slice(1))trim(crew,i,T[i])}}}
 for(const i of days.slice(1))if(c=crew.find(c=>at(c,i)&&c.off===C.dow(n+i))){const spare=crew.filter(x=>x!==c&&x.role===c.role&&at(x,i)).length;if(spare||!['cook','server'].includes(c.role))return {say:`${c.name} ${c.why} on ${DAY(i)}. Plan without ${c.name}, so nobody gets upset.`,act:'put',go:()=>put(c,i,false)}}
 for(const i of big7?[0]:[1,2,0]){const copy=crew.map(c=>({...c,next:[...c.next]})),names=trim(copy,i,T[i]);if(names.length)return {say:`About ${T[i]*D.PARTY} people may come ${i?'on '+DAY(i):'today'}. ${names.length>2?names.length+' people':names.join(' and ')} could have the day off.${i?'':' But they only hear it now, and they counted on the pay.'}`,act:i?'put':'',go:()=>trim(crew,i,T[i])}}
 if(c=crew.find(c=>c.quit))return {say:`${c.name} plans to leave. A thank-you, a day off or better pay may change that.`};
 const level=big7?'hard':'medium',have=k=>crew.filter(c=>c.role===k).length,role=have('cook')<(big7?5:4)?'cook':!have('prep')?'prep':have('server')<(big7?6:5)?'server':big7?!have('dish')?'dish':!have('lead')?'lead':'':!have('host')?'host':'',big=Math.max(...T);
 if(role&&crew.length<C.LIMITS[level]&&C.afford(crew,C.ROLES[role].pay*1.15,o.sales,o.money-T_(level).start,level).ok&&(big7||have('cook')<3||o.last&&o.last.gone.wait*D.PARTY>=24))return {say:`${o.last&&o.last.gone.wait*D.PARTY>=24?`${o.last.gone.wait*D.PARTY} people left because they waited too long. `:''}Another ${C.ROLES[role].name.toLowerCase()} would help.`,act:'hire',role};
 return {say:big7?'The week looks good.':'The next three days look good.'}}
// what to do about the building, and the one thing to say
function checkup(b,B,job,perks,money){const t=look(b,B,job,perks,money),n=t.act?price(t.way,t.k,B):0;return t.act&&n>money?{say:`${t.k==='clean'?'The floor and the kitchen need a good clean':`The ${C.GEAR[t.k].name.toLowerCase()} needs ${t.way==='check'?'a checkup':'work'}`} for ${cash(n)}, but there is not enough money today.`}:t}
function look(b,B,job,perks,money){if(job)return {say:'That was the one job for this morning.'};const k=Object.keys(FIX).sort((x,y)=>days(x,b[x],B,perks)-days(y,b[y],B,perks))[0],d=days(k,b[k],B,perks),name=C.GEAR[k].name.toLowerCase();
 const F=price('fix',k,B);if(B.age&&d<2&&B.age[k]>=34&&money>=price('new',k,B)+12000)return {say:`The ${name} is old, and keeps breaking. A new one is ${cash(price('new',k,B))}, and you can pay for it.`,act:'mend',k,way:'new'};
 if(d<1)return money>=F?{say:`The ${name} may stop today. A proper repair is ${cash(F)} now. In a hurry it is ${cash(D.LEVELS[B.level||'medium'].rush[k])}.`,act:'mend',k,way:'fix'}:{say:`The ${name} may stop today. A patch is not great, but it is what you can pay for.`,act:'mend',k,way:'patch'};
 if(b.clean<50)return {say:'The floor and the kitchen need a good clean.',act:'mend',k:'clean',way:'fix'};
 const z=Object.keys(FIX).filter(x=>!B.checked.includes(x)&&!B.patched.includes(x)&&b[x]>=45).sort((x,y)=>b[y]-b[x])[0];if(z)return {say:`A checkup now keeps the ${C.GEAR[z].name.toLowerCase()} going longer, and tells you how many days are left.`,act:'mend',k:z,way:'check'};return {say:'Nothing needs you today. Save your money.'}}
/* ---- after closing: one line that ties a shortcut to what it cost ---- */
function because(M,r,crew){const sad=crew.filter(c=>c.mood<40).length,bust=r.log.find(x=>x[0].startsWith('bust-'));if(r.claims&&M.level==='hard'&&M.rules.cover===0)return 'You had no insurance, so the whole accident was yours to pay.';if(r.hurt==='trip')return 'Accidents happen even in a careful restaurant. That is what insurance is for.';if(r.hurt==='inspect')return 'The inspector closed the kitchen today. A clean kitchen and a cold fridge keep people safe, and keep you open.';if(r.hurt==='nuts')return 'A customer had an allergic reaction. Checking takes a moment. Guessing can cost a life.';if(r.hurt==='slip')return 'Somebody got hurt on a wet floor. Mopping takes a minute.';if(M.rules.food===0&&M.taste>-3)return 'Cheaper food saved money today. Nobody has noticed yet.';if(M.taste<=-3)return M.rules.food===0?'People taste the cheap food now. Happy customers come back, and these may not.':'The food is good again, but people need a few days to trust it.';
 if(bust&&M.rules.care===0)return 'Nobody looked after the machines, and one stopped today. The repair cost more than the care would have.';if(bust&&M.patched.includes(bust[0].slice(5)))return 'The cheap patch did not hold.';if(M.rules.pay===0)return sad?`The pay cut saves money, but ${sad} ${sad>1?'people are':'person is'} unhappy and may leave.`:'The pay cut saves money. The team is starting to talk about it.';return ''}
/* ---- checking a saved game ---- */
function clean(M){const num=(x,a,b)=>typeof x==='number'&&x>=a&&x<=b,gear=L=>Array.isArray(L)&&L.every(k=>Object.hasOwn(FIX,k));
 const level=M&&M.level==='hard'?'hard':'medium',X=T[level];if(!M||!Object.keys(rulesOf(level)).every(k=>[0,1,2].includes(M.rules[k]))||level==='hard'&&!(['stove','fridge','dish'].every(k=>num(M.age[k],0,100))&&Number.isInteger(M.claims)&&num(M.claims,0,1000)&&Number.isInteger(M.good)&&num(M.good,0,1000))||!num(M.taste,-20,20)||!Array.isArray(M.stock)||M.stock.length>12||!M.stock.every(x=>num(x,0,2000))||!gear(M.patched)||!gear(M.checked)||!X.kinds.every(k=>num(M.due[k],0,1e7))||!Number.isInteger(M.loan)||!num(M.loan,0,LOAN.weeks)||M.stock.length&&level==='hard'&&M.stock.length!==10)return null;
 const late={};for(const k of KINDS)if(M.late[k]){const x=M.late[k];if(!num(x.owed,0,1e7)||!num(x.weeks,0,20))return null;late[k]={owed:x.owed,weeks:x.weeks}}
 const put=Array.isArray(M.put)?M.put.filter(k=>KINDS.includes(k)):[];
 return {level,...(level==='hard'?{age:{...M.age},claims:M.claims,good:M.good}:{}),now:Array.isArray(M.now)?M.now.filter(k=>X.kinds.includes(k)):[...X.kinds],rules:Object.fromEntries(Object.keys(rulesOf(level)).map(k=>[k,M.rules[k]])),taste:M.taste,stock:[...M.stock],patched:[...M.patched],checked:[...M.checked],due:Object.fromEntries(X.kinds.map(k=>[k,M.due[k]])),late,loan:M.loan,hadLoan:!!M.hadLoan,owing:!!M.owing,put}}
const T_=l=>T[l],api={feel,spare,T,of,HARD,rulesOf,coverCost,daily,market,waysOf,older,kinds,lateSay,nowDue,until,owed,bigTeam,START,RULES,TASTE,FIX,WAYS,LATE,KINDS,LOAN,CLEAN,isOpen,taste,wear,days,guess,mend,price,fresh,upFront,addDay,billDay,canWait,wait,unwait,payOff,borrow,shut,settle,lateWord,TEAM,fill,turn,at,put,needs,trim,advice,checkup,because,clean};
if(node)module.exports=api;else root.LEVEL=api;
})(typeof window!=='undefined'?window:globalThis);
