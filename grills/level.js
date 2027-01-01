// Grills and Bills: what Medium adds. House rules that pay now and cost later, repairs with three ways to do them, a deadline for each kind of bill, one loan, and closing. No page access, so it is tested in Node.
(function(root){
const node=typeof module!=='undefined'&&module.exports,D=node?require('./day.js'):root.DAY,C=node?require('./crew.js'):root.CREW,{cash,rng}=D;
/* ---- house rules. One more opens each week. pick: 0 the cheap way, 1 the usual way, 2 the better way ---- */
const RULES={
 food:{week:1,name:'The food you buy',q:[.78,1,1.05],opts:[['Cheaper food','You save about a fifth on food. After a few days people taste it.'],['Good food','What people expect.'],['The best food','Costs a little more. After a few days people notice, and like it.']]},
 pay:{week:2,name:'What you pay the team',q:[.9,1,1.03],opts:[['Cut pay by a tenth','You save money every day. The team gets unhappier every day.'],['Pay what you agreed on','Keeps your word.'],['Add a bonus','A little more for everyone. People are glad to work here.']]},
 care:{week:3,name:'Looking after the machines',q:[0,60,110],wear:[1.4,.7,.45],opts:[['Skip it','Costs nothing. Machines wear out almost twice as fast.'],['Basic care','$60 a day. Machines wear out slowly.'],['Full care','$110 a day. Machines last much longer.']]}};
const usual=()=>({food:1,pay:1,care:1}),isOpen=(k,n)=>Math.ceil(n/7)>=RULES[k].week;
// how the food tastes moves a step a day towards what is bought, so cheap food looks free at first. Trust comes back just as slowly
const TASTE=[-12,0,4],taste=(t,pick)=>t+Math.sign(TASTE[pick]-t);
/* ---- machines ---- */
const FIX={stove:340,fridge:320,dish:300},PATCH=120,CHECK=60,CLEAN=40,WEAR={stove:9,fridge:7,dish:11};
const wear=(k,B,perks=[])=>WEAR[k]*RULES.care.wear[B.rules.care]*(perks.includes('parts')?.7:1)*(B.patched.includes(k)?1.9:1);
const days=(k,v,B,perks)=>v<25?0:Math.ceil((v-25+.01)/wear(k,B,perks)); // mornings until the light is red
// without a checkup it is only a guess, and sometimes a wrong one
function guess(k,v,B,perks,seed,n){const d=days(k,v,B,perks);if(d<1)return 'May stop today';if(B.checked.includes(k))return d===1?'Good for one more day':`Good for ${d} days`;const r=rng(seed*19+n*3+WEAR[k])(),a=Math.max(1,Math.round(d*(.55+.35*r))),b=Math.max(a+1,Math.round(d*(1.1+.5*r)));return d>12?'Good for weeks':`Maybe ${a} to ${b} days left`}
const WAYS=[['check','Checkup',CHECK,'You learn how many days are left, and small things get fixed.'],['patch','Cheap patch',PATCH,'Works for now. It wears out faster, and breaks harder.'],['fix','Proper repair',0,'Works like new, for a long time.']];
function mend(way,k,b,B){if(way==='check'){b[k]=Math.min(100,b[k]+10);B.checked=[...new Set([...B.checked,k])]}else if(way==='patch'){b[k]=Math.min(80,b[k]+40);B.patched=[...new Set([...B.patched,k])];B.checked=B.checked.filter(x=>x!==k)}else{b[k]=100;B.patched=B.patched.filter(x=>x!==k);B.checked=B.checked.filter(x=>x!==k)}}
const price=(way,k)=>k==='clean'?CLEAN:way==='fix'?FIX[k]:way==='patch'?PATCH:CHECK;
/* ---- bills. The money you see is what is yours: each day's pay, rent and food are set aside. If a week ends below zero, something has to wait ---- */
const LATE={
 pay:{name:'Pay for the team',say:'People start leaving. Two paydays in a row, and the restaurant closes.',close:1},
 rent:{name:'Rent',say:'The landlord warns you after 1 week, and closes the restaurant after 6.',close:6},
 food:{name:'Food suppliers',say:'After 1 week they want cash before they bring any food.',close:0}},KINDS=Object.keys(LATE);
const START=300; // finding, training and dressing someone new
const LOAN={get:3000,pay:330,weeks:10};
const fresh=()=>({rules:usual(),taste:0,stock:[],patched:[],checked:[],due:{pay:0,rent:0,food:0},late:{},loan:0,hadLoan:false,owing:false,put:[]});
const upFront=M=>!!(M.late.food&&M.late.food.weeks>=1); // suppliers want cash
const addDay=(M,r,cod)=>{M.due.pay+=r.staff+r.tax;M.due.rent+=D.LEVELS.medium.bills[0][1];if(!cod)M.due.food+=r.food};
// Sunday evening: everything that is still late gets a week older, and this week's loan payment goes out
function billDay(M){for(const k of KINDS)if(M.late[k])M.late[k].weeks++;M.put=[];if(M.loan>0){M.loan--;return LOAN.pay}return 0}
const canWait=(M,k)=>M.due[k]>0&&!M.put.includes(k);
// let one bill wait: its money comes back for now. Returns how much
function wait(M,k){const n=M.due[k];M.put.push(k);M.late[k]={owed:(M.late[k]?M.late[k].owed:0)+n,weeks:M.late[k]?M.late[k].weeks:0};M.due[k]=0;return n}
function unwait(M,k,n){M.put=M.put.filter(x=>x!==k);M.due[k]=n;M.late[k].owed-=n;if(M.late[k].owed<1)delete M.late[k]}
const payOff=(M,k)=>{const n=M.late[k].owed;delete M.late[k];return n};
const borrow=M=>{M.hadLoan=true;M.loan=LOAN.weeks;return LOAN.get};
// why the restaurant has to close, or ''
function shut(M,money){if(M.late.pay&&M.late.pay.weeks>=1)return 'The team was not paid two paydays in a row, so nobody came to work.';if(M.late.rent&&M.late.rent.weeks>=LATE.rent.close)return `The rent was ${M.late.rent.weeks} weeks late. The landlord changed the locks.`;
 if(money<0&&!KINDS.some(k=>canWait(M,k))&&M.hadLoan)return 'There was no money left for the bills, and nothing more to put off.';return ''}
// the week is over and every choice is made
function settle(M,crew){const news=[];if(M.put.includes('pay')){for(const c of crew)c.mood=Math.max(5,c.mood-32);news.push('The team was not paid. They are upset, and some may leave.')}M.due={pay:0,rent:0,food:0};M.owing=false;const good=!KINDS.some(k=>M.late[k]);return {news,good}}
const lateWord=(M,k)=>{const w=M.late[k].weeks,n=w?`${w} week${w>1?'s':''} late`:'due last Sunday';return k==='rent'?`${n}. The restaurant closes at ${LATE.rent.close} weeks`:k==='pay'?`${n}. Pay it before Sunday, or the restaurant closes`:w?`${n}. They want cash up front`:`${n}. At 1 week late they want cash up front`};
/* ---- who works in the next three days. c.on is today, c.next the two days after ---- */
const TEAM=()=>[...C.day1(),{...C.day1()[0],id:4,name:'Marcus',look:3|4<<3|5<<12,off:5,why:'coaches a team'},{...C.day1()[1],id:5,name:'Katie',look:0|3<<3|1<<6|6<<9|5<<12,off:3,why:'has a class'},{...C.day1()[1],id:6,name:'Andre',role:'dish',wage:16.5,look:4|0<<3|5<<12,off:1,why:'has band practice'}];
function fill(crew,n){ // plans the days nobody has planned yet, without days off or a sixth day in a row
 for(const c of crew){c.next=c.next||[];while(c.next.length<2){const k=n+c.next.length+1,all=[c.on,...c.next];let s=c.on?c.streak:0,run=0;for(const x of all)run=x?run+1:0;if(run===all.length)run+=s;c.next.push(c.off!==C.dow(k)&&run<5)}c.was=c.on}
 for(let i=0;i<2;i++)for(const role of ['cook','server'])if(!crew.some(c=>c.next[i]&&c.role===role)){const k=crew.filter(c=>c.role===role).sort((a,b)=>b.mood-a.mood)[0];if(k)k.next[i]=true}return crew}
function turn(crew,n){for(const c of crew){const t=(c.next||[]).shift();c.on=t===undefined?c.off!==C.dow(n)&&c.streak<5:t}return fill(crew,n)}
const at=(c,i)=>i?c.next[i-1]:c.on,put=(c,i,v)=>{if(i)c.next[i-1]=v;else c.on=v};
// about how many people of each job a day needs. t: tables that will come
const needs=t=>({cook:Math.max(1,Math.min(4,Math.round(t/23))),server:Math.max(2,Math.min(6,Math.round(t/17))),dish:1,prep:t>60?1:0,host:t>75?1:0,lead:t>60?1:0});
// gives the day off to people who would stand around, those with the day off or the longest run first. Returns their names
function trim(crew,i,t){const want=needs(t),out=[];for(const role in want){const L=crew.filter(c=>at(c,i)&&c.role===role).sort((a,b)=>b.streak-a.streak||a.mood-b.mood);while(L.length>want[role]){const c=L.shift();put(c,i,false);out.push(c.name)}}return out}
/* ---- Gus on Medium: the next three days first, then hiring ---- */
function advice(crew,n,T,o){const DAY=i=>i?C.DOW[C.dow(n+i)]:'today';let c;
 for(const i of [0,1,2])for(const role of ['cook','server'])if(!crew.some(c=>at(c,i)&&c.role===role)){const k=crew.find(c=>c.role===role&&!at(c,i)&&c.off!==C.dow(n+i))||crew.find(c=>c.role===role);if(k)return {say:`Nobody is ${role==='cook'?'cooking':'serving'} ${i?'on '+DAY(i):'today'}. Could ${k.name} work?`,act:'put',go:()=>put(k,i,true)}}
 if(c=crew.find(c=>c.raise))return {say:`${c.name} wants to talk about pay. A good worker is hard to replace.`,act:'talk'};
 for(const i of [1,2])if(c=crew.find(c=>at(c,i)&&c.off===C.dow(n+i))){const spare=crew.filter(x=>x!==c&&x.role===c.role&&at(x,i)).length;if(spare||!['cook','server'].includes(c.role))return {say:`${c.name} ${c.why} on ${DAY(i)}. Plan without ${c.name}, so nobody gets upset.`,act:'put',go:()=>put(c,i,false)}}
 for(const i of [1,2,0]){const copy=crew.map(c=>({...c,next:[...c.next]})),names=trim(copy,i,T[i]);if(names.length)return {say:`About ${T[i]*D.PARTY} people may come ${i?'on '+DAY(i):'today'}. ${names.length>2?names.length+' people':names.join(' and ')} could have the day off.${i?'':' But they only hear it now, and they counted on the pay.'}`,act:i?'put':'',go:()=>trim(crew,i,T[i])}}
 if(c=crew.find(c=>c.quit))return {say:`${c.name} plans to leave. A thank-you, a day off or better pay may change that.`};
 const have=k=>crew.filter(c=>c.role===k).length,role=have('cook')<4?'cook':!have('prep')?'prep':have('server')<5?'server':!have('host')?'host':'',big=Math.max(...T);
 if(role&&crew.length<C.LIMITS.medium&&C.afford(crew,C.ROLES[role].pay,o.sales,o.money,'medium').ok&&(have('cook')<3||o.last&&o.last.gone.wait*D.PARTY>=24))return {say:`${o.last&&o.last.gone.wait*D.PARTY>=24?`${o.last.gone.wait*D.PARTY} people left because they waited too long. `:''}Another ${C.ROLES[role].name.toLowerCase()} would help.`,act:'hire',role};
 return {say:'The next three days look good.'}}
// what to do about the building, and the one thing to say
function checkup(b,B,job,perks,money){if(job)return {say:'That was the one job for this morning.'};const k=Object.keys(FIX).sort((x,y)=>days(x,b[x],B,perks)-days(y,b[y],B,perks))[0],d=days(k,b[k],B,perks),name=C.GEAR[k].name.toLowerCase();
 if(d<1)return money>=FIX[k]?{say:`The ${name} may stop today. A proper repair is ${cash(FIX[k])} now. In a hurry it is ${cash(D.LEVELS.medium.rush[k])}.`,act:'mend',k,way:'fix'}:{say:`The ${name} may stop today. A patch is not great, but it is what you can pay for.`,act:'mend',k,way:'patch'};
 if(b.clean<50)return {say:'The floor and the kitchen need a good clean.',act:'mend',k:'clean',way:'fix'};
 if(d<=2&&!B.checked.includes(k))return {say:`The ${name} sounds odd. A checkup tells you how long it will last.`,act:'mend',k,way:'check'};return {say:'Nothing needs you today. Save your money.'}}
/* ---- after closing: one line that ties a shortcut to what it cost ---- */
function because(M,r,crew){const sad=crew.filter(c=>c.mood<40).length,bust=r.log.find(x=>x[0].startsWith('bust-'));if(r.hurt==='inspect')return 'The inspector closed the kitchen today. A clean kitchen and a cold fridge keep people safe, and keep you open.';if(r.hurt==='nuts')return 'A customer had an allergic reaction. Checking takes a moment. Guessing can cost a life.';if(r.hurt==='slip')return 'Somebody got hurt on a wet floor. Mopping takes a minute.';if(M.rules.food===0&&M.taste>-3)return 'Cheaper food saved money today. Nobody has noticed yet.';if(M.taste<=-3)return M.rules.food===0?'People taste the cheap food now. Happy customers come back, and these may not.':'The food is good again, but people need a few days to trust it.';
 if(bust&&M.rules.care===0)return 'Nobody looked after the machines, and one stopped today. The repair cost more than the care would have.';if(bust&&M.patched.includes(bust[0].slice(5)))return 'The cheap patch did not hold.';if(M.rules.pay===0)return sad?`The pay cut saves money, but ${sad} ${sad>1?'people are':'person is'} unhappy and may leave.`:'The pay cut saves money. The team is starting to talk about it.';return ''}
/* ---- checking a saved game ---- */
function clean(M){const num=(x,a,b)=>typeof x==='number'&&x>=a&&x<=b,gear=L=>Array.isArray(L)&&L.every(k=>Object.hasOwn(FIX,k));
 if(!M||!Object.keys(RULES).every(k=>[0,1,2].includes(M.rules[k]))||!num(M.taste,-20,20)||!Array.isArray(M.stock)||M.stock.length>12||!M.stock.every(x=>num(x,0,2000))||!gear(M.patched)||!gear(M.checked)||!KINDS.every(k=>num(M.due[k],0,1e6))||!Number.isInteger(M.loan)||!num(M.loan,0,LOAN.weeks))return null;
 const late={};for(const k of KINDS)if(M.late[k]){const x=M.late[k];if(!num(x.owed,0,1e7)||!num(x.weeks,0,20))return null;late[k]={owed:x.owed,weeks:x.weeks}}
 const put=Array.isArray(M.put)?M.put.filter(k=>KINDS.includes(k)):[];
 return {rules:{food:M.rules.food,pay:M.rules.pay,care:M.rules.care},taste:M.taste,stock:[...M.stock],patched:[...M.patched],checked:[...M.checked],due:{pay:M.due.pay,rent:M.due.rent,food:M.due.food},late,loan:M.loan,hadLoan:!!M.hadLoan,owing:!!M.owing,put}}
const api={START,RULES,TASTE,FIX,WAYS,LATE,KINDS,LOAN,CLEAN,isOpen,taste,wear,days,guess,mend,price,fresh,upFront,addDay,billDay,canWait,wait,unwait,payOff,borrow,shut,settle,lateWord,TEAM,fill,turn,at,put,needs,trim,advice,checkup,because,clean};
if(node)module.exports=api;else root.LEVEL=api;
})(typeof window!=='undefined'?window:globalThis);
