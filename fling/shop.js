// The shop of the Break games (Far Flung and Flip Tide), with one lot of credits for both: what there is, what it costs, and what a kid owns. No page access in here, so HW-quest, the game and the tests all use it.
// Credits are not kept as a number. They are worked out from HW-quest's saved data, so two devices can never disagree for long:
//   earned: q.conf.cr on each quest a parent confirmed. The amount is fixed when the parent confirms (setting 'cred', 1 to 8).
//   spent: 'gbuy' events on the day: g = the thing, l = which step of it, c = what it cost. The same step bought on two devices counts, and costs, once.
(function(root){
const CREDITS=3,CAPTAIN=750; // credits for a quest unless a parent sets another number; points needed for Level 6 (level() in HW-quest's index.html)
const FREE=['scrap','noodle','mop'],EARNED='major';
// cost: the price of each step, so its length is how often it can be bought
const ITEMS={
 power:{name:'Stronger catapult',cost:[2,4,6,8,10],now:n=>n?`Launch power +${n*25}%, and boosters throw harder`:'Normal launch power',next:n=>`+${n*25}% launch power, harder boosters`},
 angle:{name:'Wider angles',cost:[1,2,3,4,5,6,7],now:n=>`Angles from ${20-n}° to ${65+n}°`,next:n=>`${20-n}° to ${65+n}°`},
 flaps:{name:'More flaps',cost:[3,6,9,12],now:n=>`${3+n} flaps in each flight`,next:n=>`${3+n} flaps in each flight`},
 boosts:{name:'More boosters',cost:[4,8,12],now:n=>n?`${n*10}% more boosters on the course`:'Normal number of boosters',next:n=>`${n*10}% more boosters`},
 trebuchet:{name:'Trebuchet',rig:true,cost:[30],now:()=>'Throws 3 times as far as the catapult. Boosters throw harder too'},cannon:{name:'Cannon',rig:true,cost:[75],now:()=>'Shoots 6 times as far as the catapult. Boosters throw hardest'},
 zip:{name:'Zip',bird:true,cost:[6]},pip:{name:'Pip',bird:true,cost:[9]},boots:{name:'Boots',bird:true,cost:[12]},dumpling:{name:'Dumpling',bird:true,cost:[15]},duchess:{name:'Duchess',bird:true,cost:[18]}};
// each bird's own quirk, sold once he is his. The numbers in the texts are the ones in MORE in run.js (fling-shop-test.js checks them)
const QCOST=[1,2,4,8,16],quirk=(b,name,now)=>{ITEMS['q_'+b]={name:b[0].toUpperCase()+b.slice(1)+': '+name,for:b,cost:QCOST,now,next:now}};
quirk('scrap','longer stomps',n=>`${2+Math.ceil(n/2)} stomps after he stops${n?`, ${8*n}% stronger`:''}`);
quirk('noodle','longer neck',n=>`Reaches ${(2.46+.6*n).toFixed(1).replace('.0','')} ft for boosters`);
quirk('mop','bouncier fluff',n=>`Keeps ${Math.round(76+2.8*n)}% of his speed in a bounce`);
quirk('dumpling','longer rolls',n=>n?`Grass slows him ${15*n}% less`:'Rolls on and on');
quirk('duchess','slower float',n=>`Her tail cuts her fall by ${Math.round(44+3.96*n)}%`);
quirk('zip','stronger static',n=>n?`Static ${Math.round(n*100/3)}% stronger`:'Pulled to boosters, pushed off slow stuff');
quirk('pip','slipperier',n=>`Slow stuff catches ${25+7*n}% less of him`);
quirk('boots','more kicks',n=>`Kicks away ${n+1} slow thing${n?'s':''} a flight`);
quirk('major','stronger flaps',n=>`Flaps ${35+18*n}% harder, and one extra`);
// Flip Tide, the dolphin game. The numbers are the ones in UP in dolphin/swim.js (dolphin-sim-test.js checks them)
const dolphin=(k,name,cost,now)=>{ITEMS['d_'+k]={name,game:'dolphin',cost,now,next:now}};
dolphin('speed','Swim speed',[2,4,6,8,10],n=>n?`Swims ${6*n}% faster`:'Normal swim speed');
dolphin('leap','Leap power',[2,4,6,8,10],n=>n?`Leaps ${8*n}% higher`:'Normal leaps');
dolphin('spin','Flip speed',[3,6,9,12],n=>n?`Flips and spins ${10*n}% faster`:'Normal flips');
dolphin('chain','Trick streak',[3,6,9,12,15],n=>`Streaks multiply up to x${5+n}`);
dolphin('land','Smooth landing',[2,4,6,8],n=>n?`${4*n}° more room for error`:'Normal landings');
dolphin('fish','Fish power',[2,4,6,8],n=>n?`Fish give ${15*n}% more speed`:'Fish give a little speed');
dolphin('magnet','Fish magnet',[3,6,9],n=>n?`Fish drift in from ${[0,16,25,33][n]} ft away`:'Swim right up to the fish');
dolphin('gold','Golden hoops',[4,8,12],n=>n?`${3*n} of 16 hoops are golden and count double`:'No golden hoops yet');
dolphin('tricks','New tricks',[6,12,18],n=>['Flips only','Barrel roll','Barrel roll and tail spin','Barrel roll, tail spin and corkscrew'][n]);
ITEMS.d_tricks.next=n=>['','Barrel roll','Tail spin','Corkscrew: hold Roll and a flip together'][n];
// how he looks, only for show. The colors are in COATS in dolphin/scene.js
const look=(k,name,text)=>{ITEMS['d_look_'+k]={name,game:'dolphin',look:k,cost:[5],now:()=>text,next:()=>text}};
look('sunset','Sunset','Warm orange, fading to gold');look('orca','Orca','Black and white patches');look('tiger','Tiger','Orange with dark stripes');look('galaxy','Galaxy','Deep purple, full of stars');
dolphin('save','Streak saver',[8,16],n=>n?`Keeps your streak after ${n} bad landing${n>1?'s':''} a round`:'A bad landing ends your streak');
const list=x=>Array.isArray(x)?x:[],kidOf=x=>x&&x.kid||'k0',whole=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.round(v))):0;
// credits: what can be spent. own: {thing: steps bought}. captain: Level 6 reached
function wallet(save,kid){let earned=0,xp=0;const steps=new Map();
 for(const d of Object.values(save&&save.days||{})){if(!d)continue;const held=!!d.clock&&!d.clockOk&&d.clock.h===1; // points on a day with a changed clock wait for a parent
  for(const q of list(d.quests))if(q&&kidOf(q)===kid&&q.conf&&q.conf.s!=='none')earned+=whole(q.conf.cr,8);
  for(const e of list(d.events)){if(!e||kidOf(e)!==kid)continue;if(e.pts>0&&!held)xp+=e.pts;
   if(e.kind==='gbuy'&&Object.hasOwn(ITEMS,e.g)&&e.l>=1&&e.l<=ITEMS[e.g].cost.length){const id=e.g+e.l,o=steps.get(id);if(!o||(e.at||0)<(o.at||0))steps.set(id,e)}}}
 const own={};let spent=0;for(const e of steps.values())spent+=whole(e.c,1000);
 for(const g in ITEMS){let n=0;while(steps.has(g+(n+1)))n++;if(n)own[g]=n}
 return {credits:Math.max(0,earned-spent),own,captain:xp>=CAPTAIN}}
const has=(w,g)=>w.own[g]||0;
// the price of the next step, or null when there is none left
const price=(w,g)=>Object.hasOwn(ITEMS,g)&&has(w,g)<ITEMS[g].cost.length?ITEMS[g].cost[has(w,g)]:null;
const canBuy=(w,g)=>{const p=price(w,g);return p!==null&&w.credits>=p&&(!ITEMS[g].for||canFly(w,ITEMS[g].for))};
// what throws him: the one he picked, if it is his
const rigOf=(w,want)=>ITEMS[want]&&ITEMS[want].rig&&has(w,want)?want:'catapult';
const rigs=w=>['catapult',...Object.keys(ITEMS).filter(g=>ITEMS[g].rig&&has(w,g))];
const canFly=(w,b)=>FREE.includes(b)||(b===EARNED?w.captain:has(w,b)>0);
// the look he wears: the one he picked, if it is his
const lookOf=(w,want)=>typeof want==='string'&&Object.hasOwn(ITEMS,'d_look_'+want)&&has(w,'d_look_'+want)?want:'ocean';
// what goes in Today's log
const label=(g,l)=>(ITEMS[g].game?'Flip Tide: ':'Far Flung: ')+(ITEMS[g].bird?ITEMS[g].name+' joined':ITEMS[g].name+(ITEMS[g].cost.length>1?' '+l:''));
const api={ITEMS,FREE,EARNED,CREDITS,CAPTAIN,wallet,has,price,canBuy,canFly,rigOf,rigs,lookOf,label};
if(typeof module!=='undefined')module.exports=api;else root.SHOP=api;
})(this);
