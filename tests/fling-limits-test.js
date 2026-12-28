// Far Flung's homework rules: when the game opens, when it sends the kid back, and that it copes with odd or missing data. Run: node tests/fling-limits-test.js
const {status,dayKey,passEnd,DAY_MIN}=require('../fling/limits.js');let pass=0,fail=0;const check=(n,ok,i)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  -> '+JSON.stringify(i)));ok?pass++:fail++};
const M=60000,now=new Date(2026,11,28,16,0).getTime(),today=dayKey(now),old='2026-12-20';
const q=(done,chunks,ago,o)=>({id:'q'+Math.random(),subject:'Math',task:'p. 4',chunks,done,sprints:Array.from({length:done},(_,i)=>({at:now-(ago+(done-1-i)*20)*M})),...o});
const save=(quests,o={})=>({settings:{brk:4,...o.settings},kids:o.kids||[],gone:o.gone||[],days:{...(o.past===false?{}:{[old]:{key:old,quests:[q(1,1,0)],events:[]}}),[today]:{key:today,quests,events:o.events||[]}}});
const S=(s,kid,played=0,t=now)=>status(s,kid,t,played),is=(n,r,open,why)=>check(n,r.open===open&&r.why===(why||''),r);
is('no data at all: closed, homework first',S(null),false,'homework');is('yesterday\'s quest does not open today',S(save([])),false,'homework');
is('written down but not started: closed',S(save([q(0,2,0)])),false,'homework');
is('one sprint of a later quest is not enough',S(save([q(1,2,1)])),false,'homework');
is('a finished quest opens it',S(save([q(2,2,30)])),true);is('a study round opens it',S(save([],{events:[{kind:'study',at:now-90*M}]})),true);
check('with nothing left to do there is no break to run out',S(save([q(2,2,30)])).until===0);
{const r=S(save([q(1,1,1),q(0,3,0)]));is('one quest done, one waiting: open during the break',r,true);check('and it says when the break ends',r.until===now+3*M,r.until-now);check('and lists what is left',r.todo.length===1&&r.todo[0].left===3,r.todo)}
is('when the break is over it closes',S(save([q(1,1,4),q(0,3,0)])),false,'break');
is('another finished sprint opens the next break',S(save([q(1,1,40),q(1,3,1)])),true);
is('first quest ever: open between its sprints',S(save([q(1,3,1)],{past:false})),true);check('and flagged as the first time',S(save([q(1,3,1)],{past:false})).first===true);
is('first quest ever: closed when that break ends',S(save([q(1,3,5)],{past:false})),false,'break');is('first quest ever: closed before any sprint',S(save([q(0,3,0)],{past:false})),false,'homework');
is('the parent\'s break length counts',S(save([q(1,1,9),q(0,1,0)],{settings:{brk:10}})),true);
is('the day\'s playing time runs out',S(save([q(2,2,30)]),undefined,DAY_MIN*M),false,'day');is('and is back the next day once homework is done',S(save([]),undefined,0,now+864e5),false,'homework');
{const kids=[{id:'k0',name:'A',c:0},{id:'k2',name:'B',c:1,set:{brk:12}}],s=save([q(1,1,1),q(1,1,10,{kid:'k2'}),q(0,1,0,{kid:'k2'})],{kids});is('each kid has to earn it: A',S(s,'k0'),true);is('B is on a longer break of their own',S(s,'k2'),true);check('B\'s work is listed for B only',S(s,'k0').todo.length===0&&S(s,'k2').todo.length===1);
 is('one kid\'s quest does not open it for the other',S(save([q(1,1,1)],{kids}),'k2'),false,'homework');check('a removed kid falls back to the first',S(save([q(1,1,1)],{kids,gone:['k2']}),'k2').kid==='k0')}
is('the parent\'s minutes a day count',S(save([q(2,2,30)],{settings:{play:30}}),undefined,25*M),true);is('and run out',S(save([q(2,2,30)],{settings:{play:10}}),undefined,10*M),false,'day');is('0 minutes turns games off',S(save([q(2,2,30)],{settings:{play:0}})),false,'off');
{const kids=[{id:'k0',name:'A',c:0},{id:'k2',name:'B',c:1,set:{play:0}}],s=save([q(1,1,1),q(1,1,1,{kid:'k2'})],{kids});is('minutes are per kid: A plays',S(s,'k0'),true);is('B is off',S(s,'k2'),false,'off')}
{const s=save([q(1,1,6),q(0,1,0)]);is('a break started late runs to the end of the app\'s timer',status(s,undefined,now,0,now+2*M),true);is('without a running timer it is over',status(s,undefined,now,0,0),false,'break')}
{const end=passEnd(now),ev=(kid,e=end)=>({kind:'gpass',at:now-M,end:e,kid}),kids=[{id:'k0',name:'A',c:0},{id:'k2',name:'B',c:1}];
 check('an override ends at the next midnight',end===new Date(2026,11,29).getTime(),end);
 const r=S(save([q(0,2,0)],{events:[ev('k0')]}));is('a parent\'s override opens the game before any homework',r,true);check('with no limits left',r.pass===true&&r.left===Infinity&&r.until===0,r);
 is('it lifts the break rule',S(save([q(1,1,9),q(0,1,0)],{events:[ev('k0')]})),true);is('and the daily minutes',S(save([q(2,2,30)],{events:[ev('k0')]}),undefined,DAY_MIN*M),true);is('and games being off',S(save([],{events:[ev('k0')],settings:{play:0}})),true);
 is('only for the kid it was given to',S(save([],{events:[ev('k0')],kids}),'k2'),false,'homework');
 is('the next day it is gone',S(save([],{events:[ev('k0')]}),undefined,0,now+864e5),false,'homework');
 is('a clock kept on that day does not stretch it',status(save([],{events:[ev('k0')]}),undefined,now,0,0,now+864e5),false,'homework');
 is('damaged override: ignored',S(save([],{events:[{kind:'gpass',at:now},{kind:'gpass',end:'x'},null]})),false,'homework')}
for(const bad of [{},{days:null},{days:{[today]:null}},{days:{[today]:{quests:'x',events:7}}},{days:{x:null},kids:{},gone:'a'}])is('odd data stays closed without an error',S(bad),false,'homework');
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
