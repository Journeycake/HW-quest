// The homework limits for a Break game, ready to use: fling/limits.js decides, this keeps the time, shows why the game is shut and sends him back to homework.
// All Break games share one daily playing time. It is kept where Far Flung keeps it ("fling1" on this device), so minutes in one game count in the other.
const {status,dayKey,say,todo,spot,kept}=window.LIMITS,$=q=>document.querySelector(q),MIN=60000;
const NS=spot(location.pathname),KEEP=NS+'fling1',read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},raw=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let HOST=null;try{HOST=parent!==window&&parent.HQGAME||null}catch(e){} // HW-quest, when it opened the game
export const TEST=!HOST&&(!!NS||/^(localhost|127\.0\.0\.1|[\w-]+\.hwquest-test\.pages\.dev)$/.test(location.hostname));
const q=(subject,done,chunks,at)=>({subject,task:'',done,chunks,sprints:done?[{at}]:[]});
// on test copies only: made-up homework, so every rule can be tried without doing any
export const PRETEND={done:['Homework done today',n=>[[q('Math',2,2,n)]]],break1:['On a break, 1 minute left',n=>[[q('Math',2,2,n-3*MIN),q('Reading',0,2),q('Science',1,3,n-3*MIN)]]],first:['First quest ever, on a break',n=>[[q('Math',1,3,n)],true]],late:['1 minute of play left today',n=>[[q('Math',2,2,n)],false,19*MIN]],none:['No homework done yet',n=>[[q('Math',0,2),q('Reading',0,1)]]],real:['Use this test copy\'s real quests',null]};
// field: where this game's own best is kept. round: what one go is called. card(title,text,buttons,list) shows a card, hide() takes it away.
// busy(): is he in the middle of a round. rest(): is he looking at the score, so that the game can shut without one more round. ready(): show the start. halt(): drop the round. calm(): let go of the controls
export function makeGate({field,round,card,hide,busy,rest,ready,halt,calm}){
 const g={state:'open',pause:false,lastOne:false,played:0,now:{open:true,todo:[],left:0,until:0},pretend:TEST?'done':'real'};
 let fake=null,kid='k0',day='',opened=false,told=false,shown=null,wait=0,save=0;
 const all=()=>{const x=read(KEEP);return x&&typeof x==='object'&&!Array.isArray(x)?x:{}},mine=x=>Object.prototype.hasOwnProperty.call(x,kid)&&x[kid]&&typeof x[kid]==='object'?x[kid]:{};
 // read again before every save, so that nothing another game wrote is lost. The time played today never goes down
 const store=more=>{if(fake)return;const x=all(),m=mine(x),was=kept(x,kid,Date.now()).played;x[kid]={...m,...more,day:dayKey(Date.now()),played:Math.max(was,Math.round(g.played))};g.played=x[kid].played;try{localStorage.setItem(KEEP,JSON.stringify(x))}catch(e){}};
 let fakeBest=0,fakeM={};const get=k=>(fake?fakeM:mine(all()))[k],put=(k,v)=>{if(fake)fakeM[k]=v;else store({[k]:v})}; // small choices, such as the dolphin's look
 const best=()=>{if(fake)return fakeBest;const b=mine(all())[field];return typeof b==='number'&&b>=0&&b<1e9?b:0},setBest=n=>{if(fake)fakeBest=n;else store({[field]:n})};
 const key=()=>g.now.why+g.now.todo.map(q=>q.subject+q.left);
 const home=()=>{store();if(HOST)HOST.close();else location.href='../'};
 const lift=back=>HOST&&HOST.pass?[['Parent: lift today\'s limits',async()=>{const ok=await HOST.pass();if(ok)check();else if(!g.now.open)back()}]]:[];
 function shut(){g.state='shut';g.pause=false;g.lastOne=false;halt();shown=key();const [h,p]=say(g.now);card(h,p,[['Go to my quests',home],...lift(shut)],todo(g.now))}
 // the time ran out while he plays: stop, show what is left to do, and allow this one round
 function ask(){g.state='ask';g.pause=true;calm();const [h,p]=say(g.now),b=busy();card(h,p.replace('Finish the next sprint to open the game again. Still to do:',b?`Finish this ${round}, then it is homework time:`:`One last ${round}, then it is homework time:`),[[b?`Finish this ${round}`:`One last ${round}`,()=>{g.state='last';g.lastOne=true;g.pause=false;hide();chip();if(!b)ready(true)}],[g.now.todo.length?'Go to homework now':'Stop here',home],...lift(ask)],todo(g.now))}
 function check(){const t=Date.now(),d=dayKey(t);if(day!==d){day=d;if(!fake)g.played=kept(all(),kid,t).played}
  const look=()=>fake?status(fake,'k0',t,g.played):HOST?status(HOST.save(),HOST.kid(),t,g.played,HOST.timer(),HOST.real()):status(read(NS+'hq1'),raw(NS+'hq1kid'),t,g.played);g.now=look();
  if(!fake&&g.now.kid!==kid){kid=g.now.kid;g.played=kept(all(),kid,t).played;g.now=look()}
  if(g.now.open){const was=g.state;g.state='open';opened=true;g.lastOne=false;if(was==='ask'){g.pause=false;hide();if(!busy())ready()}else if(was==='shut')ready();
   if(g.now.first&&!told){told=true;if(fake||!mine(all()).told){store({told:1});g.pause=true;calm();card('You\'re on a break!','You can play now because this is your very first quest. From tomorrow, finish a quest or a study round first. When the break ends, it is back to the next sprint.',[['Got it',()=>{g.pause=false;hide();if(!busy())ready()}]])}}}
  else if(g.state==='open'){if(opened&&!rest())ask();else shut()}
  else if(g.state==='shut'&&shown!==key())shut();
  chip()}
 function chip(){const c=$('#time'),n=g.now;if(n.pass){c.hidden=false;c.classList.remove('soon');c.textContent='No limits today';return}
  const left=n.until-Date.now(),brk=n.until&&n.open&&left<=n.left,ms=brk?left:n.left,m=Math.ceil(ms/MIN);c.hidden=!n.open&&!g.lastOne;c.classList.toggle('soon',g.lastOne||ms<=MIN);c.textContent=g.lastOne?`Last ${round}`:ms<=MIN?'Less than a minute left':brk?`Break: ${m} min left`:`${m} min left today`}
 // a round has ended. false: that was the last one, and the card with the score has to send him home
 const over=()=>{store();check();return g.now.open};
 const last=()=>{g.state='shut';g.pause=g.lastOne=false;shown=key();const [h,p]=say(g.now);return {text:`${h}. ${p}`,buttons:[['Go to my quests',home],...lift(shut)],list:todo(g.now)}};
 // playing time counts while the page is showing and the game isn't stopped
 function clock(s){if(!g.pause&&g.state!=='shut')g.played+=s*1000;if((wait-=s)<=0){wait=1;check()}if((save+=s)>5){save=0;store()}}
 function setPretend(k){g.pretend=k;const n=Date.now(),f=PRETEND[k][1];halt();fake=null;fakeBest=0;fakeM={};if(f){const [quests,isFirst,played]=f(n);fake={settings:{brk:4},days:{[dayKey(n)]:{quests,events:[]},...(isFirst?{}:{'2000-01-01':{quests:[q('Old',1,1,1)]}})}};g.played=played||0}else g.played=kept(all(),kid,n).played;g.lastOne=g.pause=opened=told=false;g.state='open';shown=null;hide();check();if(g.state==='open'&&!g.pause)ready()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){calm();store()}else check()});addEventListener('storage',check);addEventListener('pageshow',check);
 if(HOST){$('#exit').hidden=false;$('#exit').onclick=home}
 if(TEST){const s=$('#test');s.hidden=false;s.append(...Object.entries(PRETEND).map(([k,[n]])=>{const o=document.createElement('option');o.value=k;o.textContent='Test: '+n;return o}));s.value=g.pretend;s.onchange=()=>{setPretend(s.value);s.blur()}}
 // the credits and purchases, which HW-quest keeps. Without the app they can be seen but not spent
 const wallet=()=>HOST?HOST.shop():window.SHOP.wallet(read(NS+'hq1'),kid),buy=g=>!!HOST&&HOST.buy(g);
 return Object.assign(g,{get,put,wallet,buy,canPay:!!HOST,leave:HOST?[['Leave game',home]]:[],check,clock,over,last,best,setBest,store,home,setPretend,start(){setPretend(g.pretend)},fake(v){fake=v}})}
