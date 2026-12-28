// When the game may be played: homework first, and back to homework when a break ends. No page access in here, so it also runs in Node for tests.
// It only ever reads HW-quest's own saved data and never writes to it.
//   1. A finished quest or study round opens the game for that day.
//   2. The first quest ever is the exception: he may play in the breaks between its sprints.
//   3. While any of today's quests is unfinished, the game is only open during a break: the parent's break length, counted from the last finished sprint or study round.
//   4. A daily limit on playing time.
(function(root){
const DAY_MIN=20; // minutes a day, until the Parent tab gets its own setting
const pad=n=>String(n).padStart(2,'0'),dayKey=t=>{const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const list=x=>Array.isArray(x)?x:[],kidOf=x=>x&&x.kid||'k0';
// which kid is using this device, worked out the way HW-quest does it
function kidIn(save,want){const gone=new Set(list(save&&save.gone)),own=list(save&&save.kids),all=(own.length?own:list(save&&save.settings&&save.settings.kids)).filter(k=>k&&k.id&&!gone.has(k.id)).sort((a,b)=>(a.c||0)-(b.c||0)||(a.id<b.id?-1:1));
 const k=all.find(k=>k.id===want)||all[0];return {id:k?k.id:'k0',brk:all.length>1&&k.set&&Number.isFinite(k.set.brk)?k.set.brk:save&&save.settings&&Number.isFinite(save.settings.brk)?save.settings.brk:4}}
// save: HW-quest's data or null, now: ms, played: ms played today.
// open: may he play. until: when the break ends (0 if nothing is waiting). left: ms of playing time left today. todo: today's unfinished quests.
function status(save,kid,now,played){
 const K=kidIn(save,kid),mine=x=>kidOf(x)===K.id,days=save&&save.days||{},day=days[dayKey(now)]||{},quests=list(day.quests).filter(mine),done=q=>q.chunks>0&&q.done>=q.chunks;
 const todo=quests.filter(q=>!done(q)).map(q=>({subject:q.subject||'Quest',task:q.task||'',left:Math.max(1,(q.chunks||1)-(q.done||0))}));
 const rounds=list(day.events).filter(e=>mine(e)&&e.kind==='study'),sprints=quests.flatMap(q=>list(q.sprints));
 const last=Math.max(0,...rounds.map(e=>e.at||0),...sprints.map(s=>s.at||0));
 const ever=Object.values(days).some(d=>list(d&&d.quests).some(q=>mine(q)&&done(q))),earned=quests.some(done)||rounds.length>0,first=!ever&&sprints.length>0;
 const left=Math.max(0,DAY_MIN*60000-played),until=todo.length&&last?last+K.brk*60000:0,o={kid:K.id,todo,left,until,first:first&&!earned,brk:K.brk};
 if(!earned&&!first)return {...o,open:false,why:'homework'};
 if(left<=0)return {...o,open:false,why:'day'};
 if(todo.length&&now>=until)return {...o,open:false,why:'break'};
 return {...o,open:true,why:''}}
const api={status,dayKey,DAY_MIN};
if(typeof module!=='undefined')module.exports=api;else root.LIMITS=api;
})(this);
