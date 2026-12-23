// Scrap's sounds: short bird clips from sounds.js, put together into little routines that are
// dealt like cards, each with its own pitch and length, so he rarely makes the same noise twice. The only thing made in code is the soft portal breeze.
(function(root){
let ac=null,out=null,on=true,breeze=null,lastVoice=-9;const bank={};
function wake(){ // iPad only lets sound start from a tap
 if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  const squeeze=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.9;out.connect(squeeze).connect(ac.destination);
  breeze=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=breeze.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(const k in root.CLIPS)decode(k,root.CLIPS[k])}
 if(ac.state!=='running')ac.resume().catch(()=>{})}
function decode(k,b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 // MP3 adds a sliver of silence at the front; skipping it keeps a thump in time with the bump
 ac.decodeAudioData(u.buffer,b=>{const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.02)i++;bank[k]={b,from:Math.max(0,i/b.sampleRate-.004)}},()=>{})}
// a bag deals every item once in random order before any comes back, so nothing repeats soon
const bags={};
function deal(name,items){let b=bags[name];if(!b||b.size!==items.length)b=bags[name]={size:items.length,left:[],last:null};
 if(!b.left.length){b.left=items.slice();for(let i=b.left.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b.left[i],b.left[j]]=[b.left[j],b.left[i]]}if(b.left.length>1&&b.left[b.left.length-1]===b.last)b.left.unshift(b.left.pop())}
 return b.last=b.left.pop()}
const between=(a,b)=>a+Math.random()*(b-a);
// each bird's own pitch, for the sounds that come out of a beak
const PITCH={dumpling:.78,duchess:1.1,zip:1.28},BODY=/^(thump|flap|straw|can|cuckoo|jelly)$/;let pitch=1;
// kind: 'squawk' plays one of squawk1, squawk2... rate: pitch, slide: pitch drifts to this many times by the end
function play(kind,o){o=o||{};const list=Object.keys(bank).filter(k=>k.replace(/\d+$/,'')===kind);if(!list.length)return 0;
 const c=bank[deal('clip-'+kind,list)],s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+(o.delay||0),r=(o.rate||1)*(BODY.test(kind)?1:pitch)*between(.88,1.14),len=(c.b.duration-c.from)/r,end=Math.min(len,o.long||9);
 s.buffer=c.b;s.playbackRate.setValueAtTime(r,t);s.playbackRate.linearRampToValueAtTime(r*(o.slide||between(.9,1.12)),t+end);
 const v=(o.vol===undefined?1:o.vol)*between(.82,1);g.gain.setValueAtTime(v,t);if(o.long&&o.long<len){g.gain.setValueAtTime(v,t+end*.6);g.gain.linearRampToValueAtTime(0,t+end)}
 s.connect(g).connect(out);s.start(t,c.from);if(o.long)s.stop(t+end+.02);api.played.push(kind);if(api.played.length>80)api.played.shift();return (o.delay||0)+end}
// one beak, so one voice at a time. acts: little routines, dealt from a bag
let busy=-9;
function voice(gap,name,acts){const t=ac.currentTime;if(t<busy||t-lastVoice<gap)return;lastVoice=t;const n=deal('act-'+name,acts.map((_,i)=>i)),d=acts[n]();api.acts.push(name+n);if(api.acts.length>80)api.acts.shift();busy=t+Math.min(d||0,name==='bump'?.35:1.2)}
const squeak=(v,d)=>play('squawk',{rate:between(1.4,2),long:between(.1,.26),vol:v,delay:d});
const clucks=(n,v,gap,rate)=>{let t=0,e=0;for(let i=0;i<n;i++){e=play('cluck',{vol:v,rate:(rate||1)*(1+i*.05),delay:t});t+=gap*between(.8,1.3)}return e};
const LAUNCH=[()=>play('squawk',{vol:.8,rate:1.08}),()=>{play('yelp',{vol:.8});return play('squawk',{vol:.7,rate:1.25,delay:.22})},()=>{clucks(2,.7,.11);return play('squawk',{vol:.75,rate:.95,delay:.24})},()=>play('squawk',{vol:.8,rate:.8,slide:1.5}),()=>{squeak(.6);squeak(.6,.17);return squeak(.7,.33)},()=>play('scold',{vol:.8,rate:1.25,long:1}),()=>play('honk',{vol:.85}),()=>play('warble',{vol:.85})];
const HARD=[()=>play('squawk',{vol:.75,rate:1.2,long:.32}),()=>play('yelp',{vol:.85,rate:.9}),()=>clucks(3,.8,.1,1.15),()=>play('squawk',{vol:.75,rate:1.5,slide:.6,long:.3}),()=>{play('grunt',{vol:.9,rate:1.2,long:.2});return squeak(.7,.16)},()=>play('squawk',{vol:.7,rate:.75,long:.34}),()=>play('honk',{vol:.85,rate:1.1}),()=>play('honk',{vol:.8,rate:.8,slide:1.3})];
const MID=[()=>squeak(.6),()=>play('cluck',{vol:.75}),()=>play('yelp',{vol:.6,rate:1.25}),()=>{squeak(.5);return squeak(.5,.13)},()=>play('grunt',{vol:.75,rate:1.35,long:.24}),()=>clucks(2,.7,.12,.9),()=>play('purr',{vol:.7,rate:1.3})];
const SOFT=[()=>play('grunt',{vol:.7,rate:1.25,long:.25}),()=>play('cluck',{vol:.45,rate:.85}),()=>play('purr',{vol:.6}),()=>play('grunt',{vol:.65,rate:.9,long:.3}),()=>play('coo',{vol:.5,rate:1.3,long:.25})];
const FLY=[()=>play('warble',{vol:.75}),()=>play('warble',{vol:.65,rate:1.25,long:.6}),()=>play('honk',{vol:.5,rate:1.3}),()=>play('purr',{vol:.6,rate:1.4}),()=>squeak(.45),()=>clucks(3,.5,.13,1.1),()=>play('yelp',{vol:.45,rate:1.1}),()=>play('coo',{vol:.6,rate:1.4,slide:.7}),()=>{squeak(.4);return squeak(.45,.2)}];
const MISS=[()=>play('honk',{delay:.2,rate:.75,slide:.7}),()=>play('grumble',{delay:.25}),()=>play('scold',{delay:.2,vol:.85}),()=>play('dizzy',{delay:.2}),()=>{play('grunt',{delay:.2});return play('coo',{delay:.6,rate:.85,slide:.8})},()=>{clucks(2,.6,.2,.8);return play('grumble',{delay:.5,rate:.9})},()=>play('grumble',{delay:.25,rate:1.2,slide:.75})];
const WIN=[()=>play('happy',{delay:.1}),()=>{play('coo',{delay:.05});play('coo',{delay:.5,rate:1.15});return play('coo',{delay:.95,rate:1.3})},()=>{play('purr',{rate:1.1});return play('happy',{delay:.4,rate:1.12})},()=>{play('yelp',{vol:.6});return play('happy',{delay:.3})}];
const IDLE=[()=>play('coo',{vol:.5}),()=>play('purr',{vol:.5}),()=>play('grumble',{vol:.4,rate:1.05}),()=>play('cluck',{vol:.4}),()=>play('grunt',{vol:.5,rate:.9})];
const S={
 launch(){play('thump',{rate:1.5,vol:.5});busy=-9;voice(0,'launch',LAUNCH);play('flap',{delay:.12,vol:.8})},
 flap(){play('flap',{vol:.65,rate:1.05});if(Math.random()<.55)voice(.5,'fly',FLY)},
 thud(n){const k=Math.min(1,n/40);play('thump',{vol:.35+.65*k,rate:between(1.05,1.25)-.25*k});
  if(k>.5)voice(.3,'bump',HARD);else if(k>.2)voice(.22,'bump-mid',MID);else voice(.4,'bump-soft',SOFT)},
 can(){play('can',{vol:.5,rate:between(.85,1.3)})},
 jelly(n){play('jelly',{vol:.5+.4*Math.min(1,n/40),rate:between(.75,1.35)});if(n>8)voice(.4,'bump-mid',MID)},
 cuckoo(far){play('cuckoo',{vol:far?.22:.9,rate:between(.96,1.06)})}, // far: a faint call, the only clue that a hidden nest is about
 found(){busy=-9;play('cuckoo',{vol:.9});play('cuckoo',{vol:.8,delay:.85,rate:1.08});play('flap',{delay:.05,vol:.4})},
 hay(){play('straw',{vol:.7});voice(.4,'bump-soft',SOFT)},
 portal(){const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),w=between(.8,1.3);s.buffer=breeze;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(350*w,t);f.frequency.exponentialRampToValueAtTime(1500*w,t+.14);f.frequency.exponentialRampToValueAtTime(300*w,t+.4);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.1);g.gain.exponentialRampToValueAtTime(.0001,t+.42);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+.45);voice(.6,'fly',FLY)},
 stick(){play('thump',{rate:2.2,vol:.35,long:.12})},
 idle(){voice(1,'idle',IDLE)},
 miss(){busy=-9;voice(0,'miss',MISS)},
 fall(){busy=-9;voice(0,'fall',[1,1.3,.8].map(r=>()=>{play('squawk',{slide:.7,long:.5,vol:.8,rate:r});play(r>1?'yelp':'squawk',{delay:.5,slide:.7,long:.45,vol:.4,rate:r*.95});return play('squawk',{delay:.95,slide:.7,long:.4,vol:.16,rate:r*.9})}));play('flap',{delay:.2,vol:.4})},
 win(){busy=-9;voice(0,'win',WIN);play('flap',{delay:.05,vol:.4})}};
const api={wake,bird(k){pitch=PITCH[k]||1},played:[],acts:[],ready:()=>Object.keys(bank).length,get on(){return on},set on(v){on=v;if(out)out.gain.value=v?.9:0}};
for(const k in S)api[k]=(...a)=>{if(on&&ac&&ac.state==='running')S[k](...a)};
root.SND=api;
})(this);
