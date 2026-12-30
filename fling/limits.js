// When the game may be played: homework first, and back to homework when a break ends. No page access in here, so it also runs in Node for tests.
// It only ever reads HW-quest's own saved data and never writes to it.
//   1. A finished quest or study round opens the game for that day.
//   2. The first quest ever is the exception: he may play in the breaks between its sprints.
//   3. While any of today's quests is unfinished, the game is only open during a break: the parent's break length, counted from the last finished sprint or study round.
//   4. A daily limit on playing time, set in the Parent tab.
//   5. A parent can lift all of it for one kid until midnight, with the Parent PIN. The app keeps that as a 'gpass' event on the day, with the moment it ends.
//   6. A day whose date or time looked changed keeps the game closed, until a parent counts the day or lifts the limits.
(function(root){
const DAY_MIN=20; // minutes a day, unless a parent sets another number (0 turns games off)
const pad=n=>String(n).padStart(2,'0'),dayKey=t=>{const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const list=x=>Array.isArray(x)?x:[],kidOf=x=>x&&x.kid||'k0';
// which kid is using this device, worked out the way HW-quest does it
function kidIn(save,want){const gone=new Set(list(save&&save.gone)),own=list(save&&save.kids),all=(own.length?own:list(save&&save.settings&&save.settings.kids)).filter(k=>k&&k.id&&!gone.has(k.id)).sort((a,b)=>(a.c||0)-(b.c||0)||(a.id<b.id?-1:1));
 const k=all.find(k=>k.id===want)||all[0],own1=all.length>1&&k.set||{},fam=save&&save.settings||{},pick=(f,d)=>Number.isFinite(own1[f])?own1[f]:Number.isFinite(fam[f])?fam[f]:d;return {id:k?k.id:'k0',brk:pick('brk',4),play:pick('play',DAY_MIN)}}
// save: HW-quest's data or null, now: ms, played: ms played today. timer: when the app's own break timer ends, if one is running. real: a server's time, if the app has one, so a changed device clock can't stretch a parent's override.
// open: may he play. until: when the break ends (0 if nothing is waiting). left: ms of playing time left today. todo: today's unfinished quests.
function status(save,kid,now,played,timer,real){
 const K=kidIn(save,kid),mine=x=>kidOf(x)===K.id,days=save&&save.days||{},day=days[dayKey(now)]||{},quests=list(day.quests).filter(mine),done=q=>q.chunks>0&&q.done>=q.chunks;
 const todo=quests.filter(q=>!done(q)).map(q=>({subject:q.subject||'Quest',task:q.task||'',left:Math.max(1,(q.chunks||1)-(q.done||0))}));
 const events=list(day.events).filter(Boolean),rounds=events.filter(e=>mine(e)&&e.kind==='study'),sprints=quests.flatMap(q=>list(q.sprints));
 const last=Math.max(0,...rounds.map(e=>e.at||0),...sprints.map(s=>s.at||0));
 const ever=Object.values(days).some(d=>list(d&&d.quests).some(q=>mine(q)&&done(q))),earned=quests.some(done)||rounds.length>0,first=!ever&&sprints.length>0;
 const left=Math.max(0,K.play*60000-played),until=todo.length&&last?Math.max(last+K.brk*60000,timer||0):0,o={kid:K.id,todo,left,until,first:first&&!earned,brk:K.brk,play:K.play};
 if(events.some(e=>mine(e)&&e.kind==='gpass'&&e.end>(real||now)))return {...o,open:true,why:'',pass:true,first:false,until:0,left:Infinity};
 if(K.play>0&&day.clock&&!day.clockOk)return {...o,open:false,why:'clock'};
 if(K.play<=0)return {...o,open:false,why:'off'};
 if(!earned&&!first)return {...o,open:false,why:'homework'};
 if(left<=0)return {...o,open:false,why:'day'};
 if(todo.length&&now>=until)return {...o,open:false,why:'break'};
 return {...o,open:true,why:''}}
// how it is said, in the app and in the game alike
const say=o=>o.why==='clock'?['Check the date','The date or time on this device looks changed, so the game is closed for this day. Ask a parent for help.']:o.why==='off'?['Games are off','A parent has turned games off for now.']:o.why==='day'?['That\'s all the play time today',o.todo.length?'More flights tomorrow. These are still waiting:':'More flights tomorrow, after homework.']:o.why==='break'?['Break\'s over','Finish the next sprint to open the game again. Still to do:']:['Homework first',o.todo.length?'Finish one quest or one study round to open the game. On your list:':'Finish one quest or one study round to open the game for the day.'];
const todo=o=>o.todo.map(q=>`${q.subject}: ${q.left} sprint${q.left>1?'s':''} left`);
// a test copy (/preview/pr-N/) keeps its data apart, the way the app's test copy does
const spot=path=>{const m=/\/preview\/pr-(\d+)\//.exec(path);return m?`pr${m[1]}-`:''};
// this kid's best flight and the time played today, from what the game keeps. Anything that isn't a sensible number counts as 0, and a day has no more than 24 hours
const DAY=864e5,BEST=1e7,ok=x=>typeof x==='number'&&x>=0;
const kept=(all,kid,now)=>{const o=all&&typeof all==='object'&&Object.prototype.hasOwnProperty.call(all,kid)&&all[kid],m=o&&typeof o==='object'?o:{};return {best:ok(m.best)&&m.best<=BEST?m.best:0,played:m.day===dayKey(now)&&ok(m.played)?Math.min(DAY,m.played):0}};
// when an override given at t ends: the next midnight
const passEnd=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()};
const api={status,passEnd,say,todo,spot,kept,dayKey,DAY_MIN};
if(typeof module!=='undefined')module.exports=api;else root.LIMITS=api;
})(this);
