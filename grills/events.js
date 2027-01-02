// Grills and Bills: more things that can happen while the doors are open. day.js picks from these and its own. No page access, so it is tested in Node.
// Each entry: when it can come up (ok), how likely it is next to the others (w), and what it asks (make). Every answer says what it costs, and a gamble says so.
(function(root){
// every event waits behind a button for a while. How long it can wait (seconds), what the button says, and what happens if nobody comes
const nth=i=>(d,p)=>p.choices[Math.min(i,p.choices.length-1)].go(),last=(d,p)=>p.choices[p.choices.length-1].go(),room=(d,n)=>d.room(n),hurt=(d,p,n)=>{if(p.crew)d.mind(p.crew,n)};
const WAIT={
 low:[30,'Food is low',(d,p)=>last(d,p)],line:[20,'Long line',()=>'Nobody spoke to the people in line. They are still waiting.'],dear:[18,'Price question',()=>'The customer made up their own mind about the price.'],
 cold:[18,'Cold food',(d,p)=>{p.c.joy-=1.5;return 'They ate it cold. Nobody came to say sorry.'}],team:[20,'Big group',()=>'The team of 20 went somewhere else.'],phone:[15,'Phone',()=>'The phone stopped ringing.'],farmer:[25,'Supplier',()=>'The supplier drove on.'],
 nuts:[15,'Allergy',(d,p)=>{if(d.level!=='easy'&&d.R()<.4)return 'Nobody answered, and they took a bite. '+d.reaction(p.c);p.c.joy-=2;p.c.pay=0;return 'Nobody answered. They could not be sure the food was safe, so they did not eat it.'}],spill:[15,'Spill',d=>{if(d.R()<.25)return d.slip();room(d,-.15);return 'Someone else at the table wiped it up.'}],
 break:[30,'Needs a break',(d,p)=>{hurt(d,p,-6);return `${p.crew.name} got no answer, and kept going.`}],praise:[25,'Kind words',()=>'The customer left before you came over.'],
 trip:[15,'Somebody fell',(d,p)=>last(d,p)],deliver:[25,'Delivery is short',(d,p)=>last(d,p)],sick:[30,'Someone is sick',(d,p)=>last(d,p)],'bust-stove':[25,'Stove is out',(d,p)=>last(d,p)],'bust-fridge':[25,'Fridge is warm',(d,p)=>last(d,p)],'bust-dish':[25,'Dish machine',(d,p)=>last(d,p)],
 birthday:[20,'Birthday',()=>'They had their own little party.'],critic:[25,'Food writer',nth(1)],wallet:[30,'Lost wallet',nth(1)],music:[20,'Music',()=>'The music stayed as it was.'],coupon:[15,'Coupon',(d,p)=>{p.c.joy-=.6;return 'They gave up and paid the full price.'}],
 forgot:[20,'No money',(d,p)=>{p.c.pay=0;return 'They waited, then left a note: "Sorry! I will pay next time."'}],laptop:[25,'Slow table',nth(2)],seats:[15,'Who is first?',d=>{const c=d.line[1];if(c)c.joy-=.8;return 'They sorted it out themselves. One family is upset.'}],
 dog:[18,'Barking',nth(2)],photo:[18,'Photo',()=>'They took a picture of the food instead.'],busker:[20,'Guitar player',()=>'The guitar player tried the bakery next door.'],bake:[25,'School',()=>'The school asked the next shop.'],flyers:[20,'Flyers',()=>'The student moved on.'],
 bill:[25,'Supplier bill',nth(1)],inspect:[20,'Inspector',nth(1)],lights:[15,'Power is out',d=>{d.halt(10);room(d,-.4);return 'The cook stopped, because without fans the smoke stays inside. Nobody told the customers why.'}],post:[30,'Online post',()=>'Nobody answered the post. By tonight it is forgotten.'],
 heat:[25,'Too hot',d=>{room(d,-.2);return 'It stayed hot. People ate less happily.'}],wet:[25,'Wet floor',nth(2)],tv:[20,'The game',()=>'They followed the score on their phones.'],loud:[18,'Loud kids',nth(2)],
 sauce:[25,'New idea',(d,p)=>{hurt(d,p,-5);return `${p.crew.name} got no answer, and put the jar away.`}],argue:[15,'Argument',(d,p)=>{hurt(d,p,-6);return 'It got louder before it stopped.'}],texting:[25,'Slow work',nth(2)],
 early:[30,'A favor',(d,p)=>{hurt(d,p,-12);return `${p.crew.name} got no answer, and missed the play.`}],plates:[15,'Crash!',(d,p)=>{d.spend(18);hurt(d,p,-2);return `${p.crew.name} swept up alone. New plates cost $18.`}],bigtip:[25,'Big tip',nth(0)]};
const face=(hair,style,shirt,skin=1)=>skin|hair<<3|style<<6|shirt<<9|5<<12; // a person who is not a customer or on the team
function more(d,cash){
 const D=d.dishes,at=d.t/170,here=d.people.filter(c=>c.at==='eat'),tables=here.length?here:d.people.filter(c=>c.at==='wait'),guest=tables.length?tables[Math.floor(d.R()*tables.length)]:null,crew=d.crew.filter(c=>!c.away&&c.id>=0),any=crew.length?crew[Math.floor(d.R()*crew.length)]:null,cook=crew.find(c=>c.role==='cook'),server=crew.find(c=>c.role==='server'),hot=d.kind==='hot',wet=d.kind==='rainy',game=d.kind==='game',kids=d.kind==='school',queue=d.line.length,q2=d.line[1];
 const L=[],add=(id,ok,w,make)=>{if(ok)L.push([id,w,make])};
 const all=n=>d.room(n),calm=n=>{for(const c of d.people)if(c.at==='line'||c.at==='wait')c.wait+=n},stop=(c,s)=>{if(c)d.rest(c,s)},team=n=>{for(const c of crew)d.mind(c,n)},cooks=s=>{for(const k of d.cook)k.end+=s},tablesIn=n=>{for(let i=0;i<n;i++)d.arrive()};
 const small=D[2];
 /* ---- customers ---- */
 add('birthday',!!guest,1,()=>({who:'guest',c:guest,glad:1,title:'"It is my birthday today!"',text:'The whole table is dressed up.',choices:[
  {t:`Bring a free ${small.id==='pie'?'slice of apple pie':small.name.toLowerCase()}`,sub:`Uses ${cash(small.cost)} of food.`,go(){d.spend(small.cost);guest.joy+=1;return 'They take a picture with it.'}},
  {t:'Get the whole room to sing',sub:'Free. The kitchen stops for a few seconds.',go(){cooks(4);all(.25);return 'Everybody sings. It is loud, and a lot of fun.'}},
  {t:'Say happy birthday',sub:'Free, and nobody has to wait.',go(){guest.joy+=.2;return 'They smile and go back to eating.'}}]}));
 add('critic',here.length>1,.8,()=>({who:'face',look:face(4,2,1,2),title:'A food writer sits down',text:'They write about places in town.',choices:[
  {t:'Put their food first',sub:'A better write-up. Everyone else waits longer.',go(){calm(-4);d.bonus+=.12;return 'They write "quick and kind" in their notebook.'}},
  {t:'Treat them like everyone else',sub:'Free. They write what they see today.',go(){const j=here.reduce((a,c)=>a+c.joy,0)/here.length,good=j>=3.8;d.bonus+=good?.12:-.06;return good?'They like what they see at the other tables.':'They write that some people looked unhappy.'}}]}));
 add('wallet',at>.2,1,()=>({who:'server',title:'Somebody left a wallet',text:'There is a phone number inside.',choices:[
  {t:'Call the number right away',sub:'A server stops for a moment.',go(){stop(server,6);d.bonus+=.05;return 'The owner runs back and thanks you. They will tell people about this place.'}},
  {t:'Lock it up and call tonight',sub:'Free. The owner has to worry until then.',go:()=>'It is safe in the drawer.'}]}));
 add('music',here.length>1,1,()=>({who:'guest',c:guest,glad:1,title:'"Can you turn the music up?"',text:'Another table would like it softer.',choices:[
  {t:'Turn it up',sub:'People eat faster, so tables free up. Some find it loud.',go(){d.stay=.75;all(-.1);return 'Feet are tapping under the tables.'}},
  {t:'Turn it down',sub:'People like it, and they stay longer.',go(){d.stay=1.25;all(.25);return 'Now people can hear each other talk.'}},
  {t:'Leave it as it is',sub:'Nothing changes.',go:()=>'Both tables can live with that.'}]}));
 add('coupon',!!guest&&guest.pay>0,1,()=>({who:'guest',c:guest,title:'"Can I use this coupon?"',text:'It is from the restaurant across the street.',choices:[
  {t:'Take it this once',sub:`You get ${cash(guest.pay*.25)} less.`,go(){guest.pay*=.75;guest.joy+=.6;return 'They will tell their friends about you.'}},
  {t:'Explain that it is not yours',sub:'You keep the money. They are a bit let down.',go(){guest.joy-=.5;return 'They look again, laugh, and pay the full price.'}}]}));
 add('forgot',!!guest&&guest.at==='eat'&&guest.pay>0,1,()=>({who:'guest',c:guest,title:'"I left my money at home"',text:`The meal costs ${cash(guest.pay)}. They eat here a lot.`,choices:[
  {t:'"Pay me next time"',sub:'Most people do. Not everyone.',go(){guest.joy+=.8;if(d.R()<.8)return 'They come back within the hour and pay.';guest.pay=0;return 'You never see that money.'}},
  {t:'Ask them to go and get it',sub:'You get paid. They feel embarrassed.',go(){guest.joy-=1;return 'They are back soon, with red cheeks.'}},
  {t:'Make it a gift',sub:`You lose ${cash(guest.pay)}. They will never forget it.`,go(){guest.pay=0;guest.joy+=1.5;d.bonus+=.05;return 'They tell the whole street about it.'}}]}));
 add('laptop',!!guest&&guest.at==='eat'&&queue>=2,2,()=>({who:'guest',c:guest,title:'One table has been done for a while',text:'They are working on a laptop, and people are waiting.',choices:[
  {t:'Offer coffee at the counter',sub:'$4. The table is free sooner.',go(){d.spend(4);guest.eat=0;return 'They move over, happy with the coffee.'}},
  {t:'Ask them to leave',sub:'Free, and quick. They will not like it.',go(){guest.eat=0;guest.joy-=1.2;return 'They pack up without a word.'}},
  {t:'Let them stay',sub:'Free. The line waits longer.',go(){guest.eat+=8;guest.joy+=.3;return 'They keep typing.'}}]}));
 add('seats',queue>=2,1.6,()=>({who:'face',look:face(2,3,4,3),sad:1,title:'Two families want the same table',text:'Both say they were first.',choices:[
  {t:'Free drinks for the one who waits',sub:'$10. Both end up happy.',go(){d.spend(10);calm(6);q2.joy+=.4;return '"Take your time," they say, and sip.'}},
  {t:'Check the list',sub:'Free and fair. One family is upset.',go(){q2.joy-=.6;return 'The list says who came first. That settles it.'}},
  {t:'Flip a coin',sub:'Free. It might make them laugh, or not.',go(){const ok=d.R()<.5;q2.joy+=ok?.3:-.8;return ok?'Heads! Both families laugh.':'Tails. One family says that is no way to run a place.'}}]}));
 add('dog',!!guest,1,()=>({who:'guest',c:guest,glad:1,title:'A dog is barking outside',text:'It belongs to one of your customers.',choices:[
  {t:'Bring it a bowl of water',sub:'A server stops for a moment.',go(){stop(server,4);guest.joy+=.7;all(.1);return 'The dog drinks, lies down and falls asleep.'}},
  {t:'Ask the owner to check on it',sub:'Free. Their food gets cold.',go(){guest.joy-=.4;return 'The owner goes out, and the barking stops.'}},
  {t:'Wait for it to stop',sub:'Free. The barking bothers people.',go(){all(-.2);return 'It takes a while.'}}]}));
 add('photo',!!cook&&here.length>1,.8,()=>({who:'crew',crew:cook,glad:1,title:`"Can we take a picture with ${cook.name}?"`,text:'A table loves the food.',choices:[
  {t:'Sure, right now',sub:'The kitchen stops for a few seconds.',go(){cooks(4);d.mind(cook,4);d.bonus+=.05;return 'The picture goes online. Some of their friends may come another day.'}},
  {t:'After closing time',sub:'Free. The cook keeps going.',go:()=>'They promise to come back for it.'}]}));
 /* ---- the neighborhood ---- */
 add('busker',queue>0||here.length>2,1,()=>({who:'face',look:face(1,4,6,4),title:'A guitar player stops by',text:'"May I play next to your door?"',choices:[
  {t:'Yes, for $25',sub:'People in line wait much longer.',go(){d.spend(25);calm(12);all(.1);return 'The line starts to hum along.'}},
  {t:`Yes, for a free ${D[0].name.toLowerCase()}`,sub:`Uses ${cash(D[0].cost)} of food. Only a few songs.`,go(){d.spend(D[0].cost);calm(5);return 'Three songs, and then a good meal.'}},
  {t:'Not today',sub:'Nothing changes.',go:()=>'They try the bakery next door.'}]}));
 add('bake',true,1,()=>({who:'face',look:face(3,2,2,0),title:'The school is raising money',text:'The kids want to go on a class trip.',choices:[
  {t:'Give 5 cards for a free meal',sub:`About ${cash(5*D[0].cost)} of food. People hear about it.`,go(){d.spend(5*D[0].cost);d.bonus+=.08;return 'They raffle them off. Your name goes on the poster.'}},
  {t:'Give $20',sub:'Simple. Fewer people hear about it.',go(){d.spend(20);d.bonus+=.05;return 'They thank you in the school paper.'}},
  {t:'Not this time',sub:'You keep the money.',go:()=>'They understand.'}]}));
 add('flyers',at<.6,1,()=>({who:'face',look:face(5,1,3,0),title:'A student offers to hand out flyers',text:'"I can bring you more people today."',choices:[
  {t:'Pay $25',sub:'About 3 more tables come in at once.',go(){d.spend(25);tablesIn(2+Math.floor(d.R()*3));return 'People walk in with the flyer in their hand.'}},
  {t:'No, thank you',sub:queue>2?'You already have a line.':'You keep the money.',go:()=>'They wave and move on.'}]}));
 add('bill',true,1,()=>({who:'face',look:face(1,1,5,4),title:'The supplier wants $30 more',text:'You are not sure you got what is on the bill.',choices:[
  {t:'Check it line by line',sub:'A server stops to help you count.',go(){stop(server,7);if(d.R()<.75)return 'You were right! Those boxes never came, so you pay nothing.';d.spend(30);return 'The bill was right. You pay the $30.'}},
  {t:'Just pay it',sub:'$30, and nobody has to stop.',go(){d.spend(30);return 'Paid. You will never know.'}}]}));
 add('inspect',at<.8,d.level==='hard'?1.6:.8,()=>{const ok=d.building.clean>=55&&!d.broken.fridge,bad=d.level!=='easy'&&(d.building.clean<(d.level==='hard'?40:25)||!!d.broken.fridge),fee=d.L.again,shut=()=>{d.spend(fee);d.bonus-=.15;d.shut('inspect');return d.broken.fridge?`The fridge is too warm for food. They close you for the rest of the day, and coming back costs ${cash(fee)}.`:`The kitchen is too dirty to be safe. They close you for the rest of the day, and coming back costs ${cash(fee)}.`};return {who:'face',look:face(4,1,7,0),title:'A health inspector walks in',text:d.level==='easy'?'They want to see the kitchen.':'They want to see the kitchen. A very dirty one, or a warm fridge, can close you today. Walking around with them gives you a chance to fix the dirt.',choices:[
  {t:'Walk around with them',sub:'The kitchen slows down. You can fix small things on the spot.',go(){cooks(6);if(ok){d.bonus+=.08;return 'Top marks! The card goes in your window.'}if(d.broken.fridge&&bad)return shut();if(bad){d.spend(fee);d.halt(12);d.bonus-=.05*d.L.hurt;d.building.clean=Math.max(45,d.building.clean);return `The kitchen is very dirty. They give you one chance: everybody stops and scrubs, and they look again for ${cash(fee)}.`}d.spend(20);d.halt(6);d.building.clean=Math.max(60,d.building.clean);return 'They find dirt behind the stove. Everybody stops and cleans it right there, for $20.'}},
  {t:'Keep working and let them look',sub:`Fine if the place is clean. If not, they come back, and that costs ${cash(fee)}.`,go(){if(ok){d.bonus+=.05;return 'They nod, sign the paper and leave.'}if(bad)return shut();d.spend(fee);d.bonus-=.05*d.L.hurt;return `They find dirt behind the stove. The second visit costs ${cash(fee)}, and everyone can read about it online.`}}]}});
 add('lights',at>.15,.8,()=>({who:'cook',title:'The power goes out',text:'The whole street is dark. The fans over the stove stop too.',choices:[
  {t:'Stop cooking, and hand out cold drinks',sub:'$15. Nobody gets food for a while, but they wait more happily.',go(){d.spend(15);d.halt(8);calm(12);all(.15);return 'You keep the fridge shut, so the food stays cold. Then, click! The power is back.'}},
  {t:'Stop cooking and wait',sub:'Free. Nobody gets food for a while.',go(){d.halt(8);calm(4);return 'You keep the fridge shut, so the food stays cold. Then, click! The power is back.'}},
  {t:'Keep cooking in the dark',sub:'Faster, but the smoke can not get out. It is not safe, and not allowed.',go(){d.halt(d.level==='easy'?12:18);all(-.5);d.bonus-=.05*d.L.hurt;return 'The room fills with smoke and everyone has to step outside. It takes longer than waiting would have.'}}]}));
 add('post',at>.35,1,()=>({who:'phone',title:'Someone posted about you online',text:'"Nice food, but they forgot my napkins."',choices:[
  {t:'Answer and say thank you',sub:'A server stops for a moment.',go(){stop(server,5);d.bonus+=.06;return 'People like how you answered.'}},
  {t:'Say they are wrong',sub:'It feels good. It may look bad.',go(){d.bonus-=.08;return 'Now more people are reading it.'}},
  {t:'Leave it',sub:'Free. Nothing happens.',go:()=>'By tonight it is forgotten.'}]}));
 /* ---- what kind of day it is ---- */
 add('heat',hot,4,()=>({who:'guest',c:guest,title:'"It is so hot in here!"',text:'People are waving their menus.',choices:[
  {t:'Buy two fans',sub:'$50. Everyone feels it.',go(){d.spend(50);all(.35);calm(8);return 'Ahh. Much better.'}},
  {t:'Hand out ice water',sub:'A server is busy with that for a while.',go(){stop(server,8);all(.2);calm(4);return 'The ice clinks in the glasses.'}},
  {t:'Open the door',sub:'Free. It helps a little.',go(){all(.05);return 'A small breeze comes in.'}}]}));
 add('wet',wet,4,()=>({who:'server',title:'The floor is wet from the rain',text:'Everybody brings some in on their shoes.',choices:[
  {t:'Buy a big mat for the door',sub:'$30. The floor stays dry.',go(){d.spend(30);all(.1);return 'Dry feet, dry floor.'}},
  {t:'Mop it and put up a sign',sub:'A server stops for a while.',go(){stop(server,8);return 'Dry again, and people see the yellow sign.'}},
  {t:'Leave it',sub:`Free, but somebody could get hurt. That can cost ${cash(d.owner)}.`,go(){if(d.R()<.65)return 'Everyone steps around the puddle. Lucky.';return d.slip()}}]}));
 add('tv',game,4,()=>({who:'guest',c:guest,glad:1,title:'"Can you put the game on?"',text:'Half the room is wearing team colors.',choices:[
  {t:'Turn on the TV',sub:'They love it, and they stay longer.',go(){d.stay=1.4;all(.4);return 'The whole room cheers.'}},
  {t:'Just call out the score',sub:'Free. A little fun, and tables free up.',go(){all(.1);return '"Two to one!" Everybody claps.'}}]}));
 add('loud',kids,4,()=>({who:'kid',c:guest,title:'The kids are getting loud',text:'One is under a table.',choices:[
  {t:'Bring paper and crayons',sub:'$10. It gets quiet.',go(){d.spend(10);all(.25);return 'You get four drawings for the wall.'}},
  {t:'Ask them to sit down',sub:'Free. The parents feel bad.',go(){if(guest)guest.joy-=.5;return 'They sit. For now.'}},
  {t:'Let them play',sub:'Free. Other tables are bothered.',go(){all(-.2);return 'It is loud, but nothing breaks.'}}]}));
 /* ---- the team ---- */
 const SAUCE=d.style==='burgers'?['a new sauce','Too spicy. A lot of people ask for water.','Less pepper, more lemon. Now it works.']:d.style==='breakfast'?['a new berry syrup','Too sweet. A lot of people leave it on the plate.','Less sugar, more lemon. Now it works.']:['a new pepper spread','Too spicy. A lot of people ask for water.','Less pepper, more cheese. Now it works.'];
 add('sauce',!!cook,1,()=>({who:'crew',crew:cook,glad:1,title:`${cook.name} made ${SAUCE[0]}`,text:`"Can we try it on the ${D[0].many} today?"`,choices:[
  {t:'Try it',sub:'People may love it, or not. The cook is happy.',go(){d.mind(cook,6);const ok=d.R()<.65;all(ok?.4:-.3);return ok?'"What is in this? It is so good!"':SAUCE[1]}},
  {t:'Let the team taste it first',sub:'The kitchen stops for a few seconds. No risk.',go(){cooks(5);d.mind(cook,3);all(.1);return SAUCE[2]}},
  {t:'Not today',sub:'No risk. The cook is let down.',go(){d.mind(cook,-4);return `${cook.name} puts the jar away.`}}]}));
 add('argue',crew.length>1,1,()=>{const a=any,b=crew.find(c=>c!==any);return {who:'crew',crew:a,title:`${a.name} and ${b.name} are arguing`,text:'Customers can hear it.',choices:[
  {t:'Listen to both of them',sub:'They stop working for a moment.',go(){stop(a,6);stop(b,6);d.mind(a,5);d.mind(b,5);return 'It was about who cleans up. Now they have a plan.'}},
  {t:`Take ${a.name}'s side`,sub:`Quick. ${b.name} will feel hurt.`,go(){d.mind(a,3);d.mind(b,-9);return `${b.name} goes quiet.`}},
  {t:'Tell them to stop',sub:'Quick. Both stay upset.',go(){d.mind(a,-4);d.mind(b,-4);return 'They stop talking to each other.'}}]}});
 add('texting',!!any,.9,()=>({who:'crew',crew:any,title:`${any.name} keeps looking at the phone`,text:'Work is slowing down.',choices:[
  {t:'Ask if everything is OK',sub:'They stop for a moment.',go(){stop(any,5);d.mind(any,6);return 'Their brother was sick, and he is fine now. The phone goes away.'}},
  {t:'Tell them off in front of everyone',sub:'Quick. It hurts.',go(){d.mind(any,-9);return 'The phone goes away. So does the smile.'}},
  {t:'Say nothing',sub:'Free. They stay slow for a while.',go(){stop(any,12);return 'A few tables have to wait.'}}]}));
 const spare=crew.filter(c=>c.role!=='lead'&&(!['cook','server'].includes(c.role)||crew.filter(x=>x.role===c.role).length>1)),go=spare.length?spare[Math.floor(d.R()*spare.length)]:null;
 add('early',!!go&&at>.5,1.6,()=>({who:'crew',crew:go,title:`${go.name} asks to go home early`,text:'"My kid is in the school play tonight."',choices:[
  {t:'Yes, have fun',sub:'You have one person less for the rest of the day.',go(){go.away=true;d.team();d.mind(go,14);return `${go.name} hugs everyone on the way out.`}},
  {t:'Leave one hour early',sub:'$15 for a taxi. They still see most of it.',go(){d.spend(15);d.mind(go,6);return 'They will make it for the last song.'}},
  {t:'Sorry, we need you',sub:'Work goes on. They will be sad about it.',go(){d.mind(go,-10);return `${go.name} nods and turns away.`}}]}));
 add('plates',!!any,1,()=>({who:'crew',crew:any,title:`Crash! ${any.name} dropped the plates`,text:'The whole room looks up.',choices:[
  {t:'"It happens to everyone"',sub:'$18 for new plates.',go(){d.spend(18);d.mind(any,5);return 'They breathe out and get the broom.'}},
  {t:'Take it out of their pay',sub:'You save $18. It is unfair, and often against the law.',go(){d.mind(any,-16);team(-3);return 'Nobody says a word for a while.'}}]}));
 add('bigtip',crew.length>1&&here.length>0,.9,()=>({who:'guest',c:guest,glad:1,title:'A customer leaves $40 extra',text:'"Great place!" Tips belong to the team, never to the boss. That is the law.',choices:[
  {t:'Split it between everyone',sub:'The same for each person who works today.',go(){team(5);return 'High fives all around.'}},
  {t:`Give it to ${(server||any).name}`,sub:'They helped that table. The others may feel left out.',go(){const s=server||any;team(-2);d.mind(s,12);return `${s.name} did not expect that!`}}]}));
 return L}
const api={more,WAIT};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EVENTS=api;
})(typeof window!=='undefined'?window:globalThis);
