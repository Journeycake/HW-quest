// Grills and Bills: the people who work there and the building. Hiring, talking about pay, who works, how they feel, cleaning and repairs. No page access, so it is tested in Node.
(function(root){
const D=typeof module!=='undefined'&&module.exports?require('./day.js'):root.DAY,{cash,rng}=D;
const HOURS=8,LIMITS={easy:6,medium:12,hard:20},LIMIT=LIMITS.easy,TALKS=3,FLOOR=7.25,SHARES={easy:45,medium:42,hard:40},SHARE=SHARES.easy,DOW=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']; // hours in a shift, most staff on each level, offers in one talk, the lowest legal pay in the US, and the most of every $100 in sales that may go to pay
// usual pay an hour, close to real US pay in 2025 (sources in README.md; the ones for shift leader disagree)
const ROLES={
 cook:{name:'Cook',many:'cooks',pay:18,does:'Two more orders made at once'},
 server:{name:'Server',many:'servers',pay:16,does:'One more person carrying food'},
 prep:{name:'Prep cook',many:'prep cooks',pay:17,does:'Food is ready faster, and less of it goes bad'},
 dish:{name:'Dishwasher',many:'dishwashers',pay:16.5,does:'Tables are ready again sooner, and the place stays clean'},
 host:{name:'Host',many:'hosts',pay:15,does:'People wait longer without getting upset'},
 lead:{name:'Shift leader',many:'shift leaders',pay:20,does:'Solves one problem a day for you. The team is faster and happier'}};
const NAMES=['Emma','Mike','Ashley','Tyler','Sarah','Jake','Megan','Eric','Hannah','Josh','Grace','Marcus','Katie','Ryan','Olivia','Kevin','Maria','Carlos','Emily','Andre','Abby','Luke','Leila','Nick','Lauren','Brian','Rachel','Justin','Amber','Sean','Nicole','Kyle','Julia','Derek','Paige','Cody','Molly','Greg','Sofia','Luis','Kayla','Trevor','Allison','Nate'];
// the picture has to suit the name. w: drawn as a woman, m: as a man
const WOMEN=['Emma','Ashley','Sarah','Megan','Hannah','Grace','Katie','Olivia','Maria','Emily','Abby','Leila','Rosa','Lauren','Rachel','Amber','Nicole','Julia','Paige','Molly','Sofia','Kayla','Allison'],drawn=name=>WOMEN.includes(name)?'w':'m',SCARF=['Leila'];
const WHY=['has a class','coaches a team','looks after a grandparent','has band practice','volunteers','takes care of the kids'],PAST=[['New to this, and learns fast','Just finished school'],['Three years at a cafe','Two years in a hotel kitchen'],['Ten years of experience','Ran a busy place before']];
const quarter=n=>Math.round(n*4)/4,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dow=n=>(n-1)%7;
const usual=(role,skill)=>quarter(ROLES[role].pay*[.9,1,1.14][skill-1]);
const day1=()=>[{id:1,name:'Rosa',role:'cook',skill:2,wage:18,mood:72,look:2|1<<3|5<<12,off:2,why:'has a class',on:true,streak:0,idle:0,days:0},{id:2,name:'Ben',role:'server',skill:2,wage:16,mood:72,look:1|1<<3|7<<6|5<<12,off:3,why:'coaches a team',on:true,streak:0,idle:0,days:0},{id:3,name:'Hannah',role:'server',skill:2,wage:16,mood:72,look:1|2<<3|3<<6|2<<9|5<<12,off:6,why:'volunteers',on:true,streak:0,idle:0,days:0}];
const building=()=>({stove:78,fridge:86,dish:70,clean:82});
const GEAR={stove:{name:'Stove',fix:80,bust:260,bad:'One burner goes out, so the cooks are slower.'},fridge:{name:'Fridge',fix:70,bust:240,bad:'It gets warm, and some food has to be thrown out.'},dish:{name:'Dish machine',fix:60,bust:200,bad:'Plates pile up, so tables take longer to clear.'}},CLEAN=25;
const light=v=>v<25?0:v<50?1:2; // red, amber, green
/* ---- who applies today for a job. The same day always brings the same people ---- */
function applicants(role,seed,n,gone=[],crew=[]){const R=rng(seed*613+n*97+Object.keys(ROLES).indexOf(role)*31),out=[],used=new Set(crew.map(c=>c.name));
 for(let i=0;i<3;i++){const skill=i===0?1+Math.floor(R()*2):i===1?2:2+Math.floor(R()*2),u=usual(role,skill);let k=Math.floor(R()*NAMES.length);while(used.has(NAMES[k]))k=(k+1)%NAMES.length;used.add(NAMES[k]);const keen=R();
  const hair=drawn(NAMES[k])==='w'?[1,2,3,7,SCARF.includes(NAMES[k])?6:1][Math.floor(R()*5)]:[0,0,5][Math.floor(R()*3)];
  out.push({id:n*100+Object.keys(ROLES).indexOf(role)*10+i+10,name:NAMES[k],role,skill,ask:quarter(u*(1.05+R()*.1)),low:quarter(u*(.9+keen*.09)),keen,look:(Math.floor(R()*5)|Math.floor(R()*6)<<3|hair<<6|Math.floor(R()*1024)<<9)&~(63<<12)|5<<12,off:Math.floor(R()*7),why:WHY[Math.floor(R()*WHY.length)],past:PAST[skill-1][Math.floor(R()*2)]})}
 return out.filter(a=>!gone.includes(a.id))}
/* ---- one talk about pay. p: who (role, skill, ask, low). perks each take a little off what they need ---- */
const PERKS={off:{name:p=>`Keep ${DOW[p.off]}s free`,less:.6},train:{name:()=>`Training (${cash(TRAIN)})`,less:.8}},TRAIN=90;
class Talk{
 constructor(p,o={}){Object.assign(this,{p,raise:!!o.raise,ask:p.ask,left:TALKS,perks:new Set(),state:'open',said:o.raise?`I like working here. I would like ${cash(p.ask)} an hour.`:`Hi, I'm ${p.name}. I'm hoping for ${cash(p.ask)} an hour.`})}
 get low(){return Math.max(FLOOR,quarter(this.p.low-[...this.perks].reduce((a,k)=>a+PERKS[k].less,0)))}
 get usual(){return usual(this.p.role,this.p.skill)}
 perk(k){this.perks.has(k)?this.perks.delete(k):this.perks.add(k)}
 deal(w,said){this.wage=w;this.state='yes';this.said=said}
 agree(){this.deal(this.ask,'Thank you! That works for me.')}
 offer(w){if(this.state!=='open')return;w=Math.max(FLOOR,quarter(w));this.left--;const low=this.low;
  if(w>=this.ask)return this.deal(w,w>this.ask?'Wow, that is more than I asked for. Yes!':'Thank you! That works for me.');
  if(w>=low&&(w>=(low+this.ask)/2||!this.left))return this.deal(w,w<this.usual*.96?'Well... all right. I need the job.':'Yes, that is fair. I will take it.');
  if(!this.left||w<low*.82&&this.left<2){this.state='no';this.said=this.raise?'Then I will keep my old pay for now. I am not happy about it.':'I can not make that work. Good luck!';return}
  // meets part of the way, and never goes under the lowest pay
  this.ask=Math.max(low,quarter(this.ask-(w>=low?(this.ask-w)*.5:Math.max(0,this.ask-low)*.4)));this.said=w<low*.82?`That is far below what this job pays. I could do ${cash(this.ask)}.`:w<low?`I can not pay my rent with that. How about ${cash(this.ask)}?`:`We are close. How about ${cash(this.ask)}?`}}
// how someone feels on their first day, from the pay they settled for
const startMood=(w,role,skill)=>clamp(Math.round(66+(w/usual(role,skill)-1)*220),25,92);
const join=(t,n)=>({id:t.p.id,name:t.p.name,role:t.p.role,skill:t.p.skill,wage:t.wage,mood:startMood(t.wage,t.p.role,t.p.skill)+(t.perks.size?5:0),look:t.p.look,off:t.p.off,why:t.p.why,on:dow(n)!==t.p.off,promise:t.perks.has('off'),train:t.perks.has('train')?3:0,streak:0,idle:0,days:0});
// stars earned by working: this many days of work at one star, then at two. Training is the quick way. Either way the usual pay for them goes up, so they ask for a raise
const GROW=[12,28],toStar=c=>c.skill>2?0:Math.max(1,GROW[c.skill-1]-(c.xp||0)),star=c=>{c.skill++;c.xp=0;if(c.wage<usual(c.role,c.skill)*.98)c.raise=true};
const payDay=crew=>crew.filter(c=>c.on).reduce((a,c)=>a+c.wage*HOURS,0);
/* can the restaurant pay for this? sales: what a day brings in. Staff work about 5 days of 7 */
function afford(crew,wage,sales,money,level='easy'){const SHARE=SHARES[level],share=Math.round((crew.reduce((a,c)=>a+c.wage,0)+wage)*HOURS*5/7/Math.max(1,sales)*100);
 return {share,ok:share<=SHARE&&money>=wage*HOURS*3,why:share>SHARE?`Pay would take ${cash(share)} of every $100 in sales. ${cash(SHARE)} is the most this restaurant can carry.`:money<wage*HOURS*3?`Keep ${cash(wage*HOURS*3)} in the bank for the first three days of pay.`:''}}
/* ---- one thing a worker would tell you, shown on their card. Worst first ---- */
function word(c,n){if(c.quit)return 'Is leaving tonight.';if(c.raise&&c.wait>2)return `Asked about pay ${c.wait} days ago, and is upset.`;if(c.sore&&!c.raise)return 'Is upset that you said no to better pay.';if(c.mood<30)return 'Is thinking about leaving.';if(c.raise)return 'Wants to talk about pay.';if(c.on&&c.off===dow(n))return `${c.why[0].toUpperCase()+c.why.slice(1)} today.`;if(c.on&&c.streak>=5)return `Has worked ${c.streak} days in a row.`;if(!c.on&&c.idle>=2)return 'Would like more days.';if(c.wage<usual(c.role,c.skill)*.95)return 'Knows other places pay more.';return c.mood>=75?'Likes working here.':'Doing fine.'}
/* ---- the night after a day. Returns what changed, in words ---- */
// pay: 1, or what a pay cut or a bonus makes of it. wear: how fast each machine wears out, if not the usual way (both from level.js)
function overnight(crew,b,r,n,perks=[],{pay=1,wear=null,many=null,dirt=3,sore=8}={}){const news=[],lead=crew.some(c=>c.on&&c.role==='lead'),out=[];
 for(const c0 of crew){const c={...c0},u=usual(c.role,c.skill),was=c.mood,got=c.wage*pay;let m=0;if(c.was!==undefined&&c.was!==c.on)m-=5; // told on the day itself
  if(pay<1)m-=5;
  if(c.on){c.days++;c.streak++;c.idle=0;m+=got>=u*1.04?2:got>=u*.96?0:-3-Math.round((u*.96-got)*2);if(c.off===dow(n))m-=c.promise?22:14;if(c.streak>5)m-=8;if(b.clean<40)m-=dirt;if(many&&many.includes(c.id))m-=3;
   // a fair question about pay that gets no answer, or a no, does not go away
   if(c.raise)c.wait=(c.wait||0)+1;if(c.sore||c.wait>2)m-=sore;if(r.gone.wait>6)m-=2;if(r.stars>=4.3)m+=1;if(lead)m+=2;if(perks.includes('radio'))m+=1;
   c.xp=(c.xp||0)+1;if(c.train&&!--c.train&&c.skill<3){star(c);news.push(`${c.name} finished training and earned a star. More skill, so a raise is fair.`)}else if(c.skill<3&&c.xp>=GROW[c.skill-1]){star(c);news.push(`${c.name} got better with practice and earned a star. More skill, so a raise is fair.`)}}
  else{c.streak=0;c.idle++;m+=c.idle<=2?5:-5}
  m+=(r.feel||{})[c.id]||0;if(c.kind){m+=6;c.kind=false}
  c.mood=clamp(Math.round(c.mood+m+(c.mood<60?1:c.mood>80?-1:0)),0,100);
  if(c0.quit){news.push(`${c.name} left for another job.`);continue} // always a day's warning
  if(c.mood<18){c.quit=true;news.push(`${c.name} is very unhappy and will leave after tomorrow, unless things get better.`)}else if(c.mood<30&&was>=30)news.push(`${c.name} is thinking about leaving.`);
  if(!c.raise&&c.on&&(c.days===6||c.days>6&&c.days%9===0)&&c.wage<usual(c.role,c.skill)*1.05)c.raise=true;
  out.push(c)}
 if(many&&many.length)news.push(`${many.length>1?many.length+' people':crew.find(c=>c.id===many[0]).name} had little to do today, so the tips were thin.`);
 const w=crew.filter(c=>c.on),wash=w.some(c=>c.role==='dish'),nb={...b,...(r.building||{})};for(const k in GEAR)nb[k]=clamp(nb[k]-(wear?wear(k):(k==='stove'?9:k==='fridge'?7:11)*(perks.includes('parts')?.7:1)),0,100);nb.clean=clamp(nb.clean-(wash?6:15),0,100);
 return {crew:out,building:nb,news}}
// a kind word or a break: once a day each
const thank=c=>{c.kind=true;c.mood=clamp(c.mood+3,0,100);if(c.quit&&c.mood>=18)c.quit=false};
const raiseTalk=c=>{const u=usual(c.role,c.skill),ask=quarter(Math.max(c.wage+.75,u*1.06));return new Talk({...c,ask,low:Math.min(ask-.25,quarter(Math.max(c.wage+.25,u*.97)))},{raise:true})};
function endRaise(c,t){c.raise=false;c.wait=0;c.sore=t.state!=='yes';if(t.state==='yes'){const up=t.wage-c.wage;c.wage=t.wage;c.mood=clamp(c.mood+6+Math.round(up*5),0,100);if(t.perks.has('off'))c.promise=true;if(t.perks.has('train'))c.train=3;if(c.mood>=18)c.quit=false}else c.mood=clamp(c.mood-12,0,100)}
// swaps so that nobody works on their day off or a sixth day, as far as there is a cook left
function fairWeek(crew,n){for(const c of crew)c.on=c.off!==dow(n)&&c.streak<5;if(!crew.some(c=>c.on&&c.role==='cook')){const k=crew.filter(c=>c.role==='cook').sort((a,b)=>b.mood-a.mood)[0];if(k)k.on=true}if(!crew.some(c=>c.on&&c.role==='server')){const k=crew.filter(c=>c.role==='server').sort((a,b)=>b.mood-a.mood)[0];if(k)k.on=true}return crew}
/* ---- Gus on the team: the one thing that matters most this morning. act: what "Use his idea" does ---- */
function advice(crew,n,{last,sales,money}){const on=crew.filter(c=>c.on),have=k=>crew.filter(c=>c.role===k).length,share=Math.round(payDay(crew)/Math.max(1,sales)*100),find=f=>crew.find(f);let c;
 if(!on.some(c=>c.role==='cook'))return have('cook')?{say:'Nobody is cooking today. Ask a cook to work.',act:'rest'}:{say:'You have no cook! Hire one before you open.',act:'hire',role:'cook'};
 if(c=find(c=>c.raise))return {say:`${c.name} wants to talk about pay. A good worker is hard to replace.`,act:'talk'};
 if(c=find(c=>c.quit))return {say:`${c.name} plans to leave. A thank-you, a day off or better pay may change that.`};
 const plan=JSON.stringify(crew.map(c=>c.on)),fair=JSON.stringify(fairWeek(crew.map(c=>({...c})),n).map(c=>c.on));
 if((c=on.find(c=>c.off===dow(n)||c.streak>=5))&&plan!==fair)return {say:c.off===dow(n)?`${c.name} ${c.why} today. Can someone else work?`:`${c.name} has worked ${c.streak} days in a row, and needs a rest.`,act:'rest'};
 if(share>SHARE)return {say:`Pay today is about ${cash(share)} of every $100 you sell. That is a lot. Could someone have the day off?`};
 // who is missing most: a second cook, then a second server, then help in the kitchen
 const wait=last&&last.gone.wait*last.people,need=have('cook')<2?'cook':have('server')<2?'server':!have('prep')?'prep':!have('dish')?'dish':'';
 if(need&&crew.length<LIMIT&&(wait>=20||have('cook')<2||have('server')<2)&&afford(crew,ROLES[need].pay,sales,money).ok)return {say:`${wait>=20?`${wait} people left because they waited too long. `:''}${need==='cook'?`With one cook, who works when ${crew.find(c=>c.role==='cook').name} is off?`:need==='server'?'One more server keeps the food moving.':need==='prep'?'A prep cook makes the whole kitchen faster.':'A dishwasher gets tables ready sooner.'}`,act:'hire',role:need};
 return {say:'The team looks good for today.'}}
// money: what there is to spend. An idea that can't be paid for is only said
function checkup(b,job,money=Infinity){const t=look(b,job),n=t.act?t.k==='clean'?CLEAN:GEAR[t.k].fix:0;return t.act&&n>money?{say:`${t.k==='clean'?'The floor needs a good clean':`The ${GEAR[t.k].name.toLowerCase()} needs a repair`} for ${cash(n)}, but there is not enough money today.`}:t}
function look(b,job){if(job)return {say:job==='clean'?'Spotless. People notice that.':`Good. The ${GEAR[job].name.toLowerCase()} works like new.`};const k=Object.keys(GEAR).sort((x,y)=>b[x]-b[y])[0],g=GEAR[k];
 if(b[k]<50&&!(b[k]>=25&&b.clean<40))return {say:b[k]<=0?`The ${g.name.toLowerCase()} is broken. Fix it first.`:b[k]<25?`The ${g.name.toLowerCase()} may stop today. Fixing it now is ${cash(g.fix)}. In a hurry it is ${cash(g.bust)}.`:`The ${g.name.toLowerCase()} is getting worn. A small fix now saves a big one later.`,act:'fix',k};
 if(b.clean<60)return {say:'The floor and the kitchen need a good clean.',act:'fix',k:'clean'};return {say:'Everything works. Save your money today.'}}
const api={NAMES,GROW,toStar,LIMITS,SHARES,drawn,advice,checkup,HOURS,LIMIT,TALKS,FLOOR,SHARE,TRAIN,CLEAN,DOW,ROLES,GEAR,PERKS,Talk,usual,day1,building,light,applicants,startMood,join,payDay,afford,word,overnight,thank,raiseTalk,endRaise,fairWeek,dow,quarter};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CREW=api;
})(typeof window!=='undefined'?window:globalThis);
