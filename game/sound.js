// The birds' sounds: short bird clips from sounds.js, put together into little routines that are
// dealt like cards, each with its own pitch and length, so a bird rarely makes the same noise twice. Only the soft portal breeze and the smashes are made in code.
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
// kind: 'squawk' plays one of squawk1, squawk2... rate: pitch, slide: pitch drifts to this many times by the end
function play(kind,o){o=o||{};const list=Object.keys(bank).filter(k=>k.replace(/\d+$/,'')===kind);if(!list.length)return 0;
 const c=bank[deal('clip-'+kind,list)],s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+(o.delay||0),r=(o.rate||1)*between(.88,1.14),len=(c.b.duration-c.from)/r,end=Math.min(len,o.long||9);
 s.buffer=c.b;s.playbackRate.setValueAtTime(r,t);s.playbackRate.linearRampToValueAtTime(r*(o.slide||between(.9,1.12)),t+end);
 const v=(o.vol===undefined?1:o.vol)*between(.82,1);g.gain.setValueAtTime(v,t);if(o.long&&o.long<len){g.gain.setValueAtTime(v,t+end*.6);g.gain.linearRampToValueAtTime(0,t+end)}
 s.connect(g).connect(out);s.start(t,c.from);if(o.long)s.stop(t+end+.02);api.played.push(kind);if(api.played.length>80)api.played.shift();return (o.delay||0)+end}
// one beak, so one voice at a time. acts: little routines, dealt from a bag
let busy=-9;
function voice(gap,part){const t=ac.currentTime,acts=VOICES[who][part],name=who+'-'+part;if(t<busy||t-lastVoice<gap)return;lastVoice=t;const n=deal('act-'+name,acts.map((_,i)=>i)),d=acts[n]();api.acts.push(name+n);if(api.acts.length>80)api.acts.shift();busy=t+Math.min(d||0,part==='hard'?.35:1.2)}
// VOICES: a routine table for each bird, made only from that bird's own clips, so no two birds share a noise.
// Every call starts as a real bird's: see "Sounds" in README.md.
const say=(kind,vol,rate,o)=>play(kind,{vol,rate,...o});
const run=(kind,n,vol,gap,rate,step)=>{let t=0,e=0;for(let i=0;i<n;i++){e=say(kind,vol,(rate||1)*(1+i*(step===undefined?.05:step)),{delay:t});t+=gap*between(.8,1.3)}return e};
const squeak=(v,d)=>play('squawk',{rate:between(1.4,2),long:between(.1,.26),vol:v,delay:d});
// a fall fades away below: the same call three times, each lower and fainter
const away=(kind,rates)=>rates.map(r=>()=>{say(kind,.8,r,{slide:.7,long:.5});say(kind,.4,r*.95,{delay:.5,slide:.7,long:.45});return say(kind,.16,r*.9,{delay:.95,slide:.7,long:.4})});
const VOICES={
scrap:{ // a grumpy city pigeon: squawks, scolds and mutters
 launch:[()=>say('squawk',.8,1.08),()=>{say('grunt',.9,1.2,{long:.2});return say('squawk',.75,1.2,{delay:.22})},()=>{run('cluck',2,.7,.11);return say('squawk',.75,.95,{delay:.24})},()=>say('squawk',.8,.8,{slide:1.5}),()=>{squeak(.6);squeak(.6,.17);return squeak(.7,.33)},()=>say('scold',.8,1.25,{long:1})],
 hard:[()=>say('squawk',.75,1.2,{long:.32}),()=>say('scold',.85,1.2,{long:.36}),()=>run('cluck',3,.8,.1,1.15),()=>say('squawk',.75,1.5,{slide:.6,long:.3}),()=>{say('grunt',.9,1.2,{long:.2});return squeak(.7,.16)},()=>say('squawk',.7,.75,{long:.34})],
 mid:[()=>squeak(.6),()=>say('cluck',.75),()=>say('purr',.7,1.3),()=>{squeak(.5);return squeak(.5,.13)},()=>say('grunt',.75,1.35,{long:.24}),()=>run('cluck',2,.7,.12,.9)],
 soft:[()=>say('grunt',.7,1.25,{long:.25}),()=>say('cluck',.45,.85),()=>say('purr',.6),()=>say('grunt',.65,.9,{long:.3})],
 fly:[()=>say('scold',.55,1.3,{long:.6}),()=>say('purr',.6,1.4),()=>squeak(.45),()=>run('cluck',3,.5,.13,1.1),()=>say('coo',.6,1.4,{slide:.7}),()=>say('grumble',.55,1.3,{long:.5}),()=>{squeak(.4);return squeak(.45,.2)}],
 miss:[()=>say('grumble',1,1,{delay:.25}),()=>say('scold',.85,1,{delay:.2}),()=>say('dizzy',1,1,{delay:.2}),()=>{say('grunt',1,1,{delay:.2});return say('coo',1,.85,{delay:.6,slide:.8})},()=>{run('cluck',2,.6,.2,.8);return say('grumble',1,.9,{delay:.5})},()=>say('grumble',1,1.2,{delay:.25,slide:.75})],
 win:[()=>{say('coo',1,1,{delay:.05});return say('coo',1,1.15,{delay:.5})},()=>{say('grunt',.8);return say('purr',1,1.1,{delay:.35})},()=>{say('purr',1,1.1);return say('coo',1,1.2,{delay:.4})}],
 silly:[()=>{run('grunt',4,.7,.17,.9,.14);return say('squawk',.7,1.3,{delay:.8,long:.3})},()=>{say('grumble',.7,1.35,{long:.5});say('cluck',.7,.7,{delay:.55});return say('cluck',.7,.6,{delay:.85})},()=>run('scold',2,.6,.42,1.5,-.3),()=>{say('purr',.7,.75);return squeak(.6,.4)}],
 idle:[()=>say('coo',.5),()=>say('purr',.5),()=>say('grumble',.4,1.05),()=>say('cluck',.4),()=>say('grunt',.5,.9)],
 fall:away('squawk',[1,1.3,.8])},
noodle:{ // a confused young goose: nearly every honk goes up like a question
 launch:[()=>say('goose',.85,1,{slide:1.25}),()=>{say('goose',.6,1.2,{long:.22});return say('goose',.85,.95,{delay:.34,slide:1.3})},()=>say('honk',.8),()=>{say('goose',.8,.85);return say('honk',.65,1.1,{delay:.45})}],
 hard:[()=>say('goose',.85,1.25,{long:.3}),()=>say('honk',.85,1.1,{long:.4}),()=>say('goose',.8,.8,{slide:1.35,long:.4}),()=>run('goose',2,.7,.2,1.35,.12)],
 mid:[()=>say('goose',.6,1.35,{long:.2}),()=>say('honk',.6,1.2,{long:.28}),()=>say('goose',.6,1.1,{long:.18})],
 soft:[()=>say('goose',.4,1.4,{long:.14}),()=>say('goose',.4,.9,{long:.16}),()=>say('honk',.4,1,{long:.2})],
 fly:[()=>say('goose',.6,1.15,{slide:1.3}),()=>{say('goose',.45,1.3,{long:.16});return say('goose',.5,1.1,{delay:.4,slide:1.3})},()=>say('honk',.55,1.15),()=>say('goose',.5,.85,{slide:1.4})],
 miss:[()=>{say('goose',.6,.9,{delay:.25,long:.25});return say('goose',.75,.85,{delay:.8,slide:1.35})},()=>say('honk',.75,.85,{delay:.25}),()=>say('goose',.75,.75,{delay:.25,slide:1.4})],
 win:[()=>{say('goose',.7,1,{delay:.05});say('goose',.75,1.15,{delay:.5});return say('goose',.8,1.3,{delay:.95})},()=>{say('honk',.7,1.15);return say('goose',.8,1.2,{delay:.7,slide:1.25})}],
 silly:[()=>say('goose',.8,.7,{slide:2}),()=>{say('goose',.5,1.6,{long:.12});say('goose',.5,1.6,{delay:.35,long:.12});return say('goose',.75,.8,{delay:.75,slide:1.6})},()=>run('honk',3,.65,.28,.85,.28),()=>{say('honk',.7,.75);return say('goose',.6,1.55,{delay:.65,slide:.7})}],
 idle:[()=>say('goose',.4,1,{slide:1.3}),()=>say('goose',.4,1.3,{long:.2}),()=>say('honk',.35,.95)],
 fall:away('goose',[1,1.25,.85])},
mop:{ // a silly kookaburra and parrot: he laughs at everything
 launch:[()=>say('cackle',.8,1.1),()=>say('goofy',.85),()=>{say('goofy',.8,1.2,{long:.3});return say('cackle',.75,1.2,{delay:.32,long:.8})},()=>say('goofy',.8,.85,{slide:1.4})],
 hard:[()=>say('goofy',.85,1.25,{long:.36}),()=>say('cackle',.8,1.3,{long:.4}),()=>say('goofy',.8,1.5,{slide:.7}),()=>say('cackle',.8,1,{long:.36})],
 mid:[()=>say('goofy',.6,1.4,{long:.16}),()=>say('cackle',.6,1.4,{long:.22}),()=>say('goofy',.6,1.1,{long:.15})],
 soft:[()=>say('laugh',.55,1.2,{long:.4}),()=>say('laugh',.55,.95,{long:.35}),()=>say('goofy',.35,1.3,{long:.14})],
 fly:[()=>say('laugh',.65,1.25),()=>say('cackle',.55,1.2,{long:.7}),()=>say('goofy',.5,1.3),()=>say('laugh',.6,1.05,{long:1,slide:1.25})],
 miss:[()=>say('laugh',.8,.9,{delay:.2}),()=>say('cackle',.8,.95,{delay:.2}),()=>{say('goofy',.7,.8,{delay:.2,slide:.8});return say('laugh',.7,1.1,{delay:.9,long:.8})}],
 win:[()=>{say('laugh',.7,1.1);return say('cackle',.85,1.1,{delay:1.1})},()=>{say('goofy',.7,1.2);return say('cackle',.85,1.15,{delay:.5})}],
 silly:[()=>{say('laugh',.75,1.35,{long:.8});return say('cackle',.8,1.3,{delay:.75})},()=>{run('goofy',3,.6,.24,1.2,.18);return say('cackle',.75,1.45,{delay:.8,long:.6})},()=>say('cackle',.8,.8,{slide:1.9}),()=>{say('laugh',.8,.8,{slide:1.8,long:1.1});return say('goofy',.7,1.5,{delay:1.1})}],
 idle:[()=>say('laugh',.4,1,{long:.7}),()=>say('goofy',.35,1.1),()=>say('laugh',.4,1.2)],
 fall:away('goofy',[1,1.25,.85])},
dumpling:{ // a sleepy dove: coos and hoots, low, slow and never in a hurry
 launch:[()=>say('hoot',.9),()=>say('dove',.9,1.1,{slide:1.2}),()=>say('dove',.9,.95),()=>say('hoot',.85,1.15,{slide:.85})],
 hard:[()=>say('dove',.9,1.25,{long:.35}),()=>say('hoot',.9,1.2,{long:.35}),()=>say('dove',.9,.9,{long:.4})],
 mid:[()=>say('dove',.7,1.2,{long:.26}),()=>say('hoot',.7,1.05,{long:.28}),()=>say('dove',.7,.95,{long:.3})],
 soft:[()=>say('dove',.5,1,{long:.24}),()=>say('hoot',.5,.9,{long:.26})],
 fly:[()=>say('dove',.65,1.05),()=>say('hoot',.65,.95),()=>say('dove',.6,.9,{slide:1.15})],
 miss:[()=>say('dove',.85,.8,{delay:.25,slide:.8}),()=>say('hoot',.85,.8,{delay:.25,slide:.85}),()=>{say('dove',.7,.9,{delay:.2,long:.3});return say('dove',.8,.8,{delay:.75,slide:.8})}],
 win:[()=>{say('dove',.8,1);return say('dove',.85,1.15,{delay:.85})},()=>{say('hoot',.8,1);return say('dove',.85,1.1,{delay:.9})}],
 silly:[()=>{say('dove',.8,.65,{slide:.8});return say('hoot',.35,1.9,{delay:1.1,slide:.6})},()=>say('hoot',.85,1.5,{slide:.45}),()=>{say('dove',.7,.7,{long:.5});say('dove',.7,.62,{delay:.75,long:.5});return say('hoot',.35,2,{delay:1.4,long:.3})}],
 idle:[()=>say('dove',.5,.9),()=>say('hoot',.45,.9),()=>say('dove',.45,.8)],
 fall:away('dove',[1,1.15,.85])},
duchess:{ // a haughty peacock: grand calls and little toots, much offended by bumps
 launch:[()=>say('peacock',.8),()=>say('toot',.85),()=>{say('toot',.7,1.1,{long:.3});return say('peacock',.8,1.05,{delay:.35})},()=>say('peacock',.8,.9,{slide:1.2})],
 hard:[()=>say('peacock',.8,1.2,{long:.4}),()=>say('toot',.85,1.15,{long:.34}),()=>say('peacock',.75,1.35,{slide:.75,long:.4}),()=>say('toot',.85,.9,{long:.36})],
 mid:[()=>say('toot',.6,1.2,{long:.22}),()=>say('peacock',.6,1.25,{long:.24}),()=>say('toot',.6,1,{long:.24})],
 soft:[()=>say('toot',.4,1.1,{long:.18}),()=>say('peacock',.4,1.1,{long:.2})],
 fly:[()=>say('peacock',.55,1.1),()=>say('toot',.55,1.1,{slide:1.15}),()=>run('toot',2,.5,.35,1.05,.12)],
 miss:[()=>say('peacock',.8,.85,{delay:.25,slide:.75}),()=>say('toot',.8,.85,{delay:.25,slide:.8}),()=>{say('toot',.6,1,{delay:.2,long:.25});return say('peacock',.75,.9,{delay:.6,slide:.8})}],
 win:[()=>{say('toot',.75);return say('toot',.8,1.2,{delay:.5})},()=>{say('toot',.75,1.1);return say('peacock',.8,1.1,{delay:.5})}],
 silly:[()=>{run('toot',3,.7,.17,1.1,.12);return say('peacock',.8,1.15,{delay:.6})},()=>say('peacock',.75,1.5,{slide:.55}),()=>{say('toot',.7,1.5,{long:.14});say('toot',.7,1.2,{delay:.2,long:.14});return say('toot',.75,.8,{delay:.4,slide:1.3})},()=>run('toot',5,.6,.11,1.3,.06)],
 idle:[()=>say('toot',.35,.95),()=>say('peacock',.35,.95),()=>say('toot',.35,1.15,{long:.3})],
 fall:away('peacock',[1,1.2,.88])},
zip:{ // a little chatterer who can't sit still: tiny, quick and always one more
 launch:[()=>say('chitter',.8,1.1),()=>say('chirp',.8,1,{slide:1.4}),()=>{say('chirp',.7,1.2,{long:.25});return say('chitter',.8,1.2,{delay:.22})},()=>run('chirp',3,.7,.13,1.1,.12)],
 hard:[()=>say('chirp',.85,1.2,{long:.25}),()=>say('chitter',.8,1.3,{long:.3}),()=>run('chirp',3,.7,.09,1.3,.1)],
 mid:[()=>say('chirp',.6,1.3,{long:.14}),()=>say('chitter',.6,1.25,{long:.18}),()=>run('chirp',2,.55,.08,1.3)],
 soft:[()=>say('chirp',.4,1.2,{long:.1}),()=>say('chitter',.4,1.1,{long:.14})],
 fly:[()=>say('chitter',.6,1.2),()=>say('chirp',.55,1.1,{slide:1.4}),()=>say('chitter',.55,1,{slide:1.3}),()=>run('chirp',4,.5,.12,1.1,.08)],
 miss:[()=>say('chitter',.75,.9,{delay:.2,slide:.75}),()=>say('chirp',.75,.85,{delay:.2,slide:.7}),()=>{say('chirp',.6,1,{delay:.2,long:.2});return say('chitter',.75,.95,{delay:.5})}],
 win:[()=>{say('chitter',.8,1.1);return say('chitter',.8,1.3,{delay:.6})},()=>{run('chirp',3,.6,.12,1,.15);return say('chitter',.85,1.2,{delay:.42})}],
 silly:[()=>{run('chirp',6,.55,.09,.9,.13);return say('chitter',.8,1.5,{delay:.6})},()=>say('chitter',.8,.75,{slide:2}),()=>{say('chitter',.6,1.5,{long:.25});say('chirp',.7,1.8,{delay:.32});return say('chirp',.75,.7,{delay:.52,slide:2})},()=>run('chirp',7,.55,.075,1.7,-.07)],
 idle:[()=>say('chitter',.35),()=>say('chirp',.4,1.1),()=>run('chirp',2,.35,.18,1,.15)],
 fall:away('chitter',[1,1.2,.88])},
pip:{ // a chick who thinks he is a rooster: tiny peeps, and a very small crow whenever he is proud of himself
 launch:[()=>say('crow',.8,1.15,{long:.9}),()=>{say('peep',.7,1);return say('crow',.8,1.25,{delay:.24,long:.9})},()=>run('peep',3,.75,.17,1,.12),()=>say('peep',.85,.8,{slide:1.6})],
 hard:[()=>run('peep',2,.8,.12,1.15),()=>say('peep',.9,.85),()=>say('crow',.75,1.4,{long:.36}),()=>say('peep',.85,1.35)],
 mid:[()=>say('peep',.65,1.1),()=>run('peep',2,.55,.1,1.3),()=>say('peep',.6,.9)],
 soft:[()=>say('peep',.4,1.05),()=>say('peep',.4,.85),()=>say('peep',.35,1.3)],
 fly:[()=>run('peep',3,.55,.2,.95,.1),()=>say('crow',.5,1.3,{long:.7}),()=>run('peep',4,.5,.13,1.2,-.05)],
 miss:[()=>{say('peep',.6,.9,{delay:.3});return say('peep',.7,.75,{delay:.7,slide:.7})},()=>say('crow',.65,.95,{delay:.25,slide:.6}),()=>{run('peep',2,.6,.4,.8,-.1);return say('peep',.45,.65,{delay:.95,slide:.7})}],
 win:[()=>say('crow',.9,1),()=>{run('peep',3,.65,.14,1,.15);return say('crow',.9,1.1,{delay:.5})},()=>{say('crow',.8,1.2);return say('peep',.7,1.2,{delay:1.7})}],
 silly:[()=>say('crow',.85,.72),()=>{run('peep',5,.6,.13,.8,.16);return say('crow',.8,1.45,{delay:.75})},()=>{say('crow',.8,1,{long:.5});say('peep',.6,1.4,{delay:.75});return say('crow',.8,1,{delay:1.05,slide:1.4})}],
 idle:[()=>run('peep',2,.4,.3),()=>say('peep',.4,.95),()=>say('crow',.35,1.1)],
 fall:away('peep',[1,1.25,.85])},
boots:{ // a hen with a great deal on her mind: he clucks to himself, faster and faster
 launch:[()=>say('bagawk',.85,1.1),()=>say('fuss',.85,1.15),()=>{run('buck',3,.75,.12);return say('bagawk',.85,1.2,{delay:.4})},()=>say('bagawk',.85,.9,{slide:1.35})],
 hard:[()=>say('bagawk',.9,1.25,{long:.4}),()=>run('buck',3,.85,.09,1.2),()=>say('bagawk',.85,1.45),()=>say('fuss',.85,1.35,{long:.4})],
 mid:[()=>run('buck',2,.7,.11,1.1),()=>say('buck',.75,1.25),()=>say('buck',.75,.9)],
 soft:[()=>say('buck',.5,1),()=>run('buck',2,.4,.16,.85),()=>say('buck',.45,1.2)],
 fly:[()=>say('fuss',.6,1.2),()=>run('buck',5,.55,.15,.95,.07),()=>say('bagawk',.55,1.05)],
 miss:[()=>{run('buck',2,.6,.35,.9,-.08);return say('bagawk',.7,.85,{delay:.75,slide:.75})},()=>say('fuss',.75,.85,{delay:.25,slide:.8}),()=>say('bagawk',.75,.8,{delay:.25,slide:.7})],
 win:[()=>{run('buck',3,.65,.15,1,.12);return say('bagawk',.9,1.15,{delay:.5})},()=>{say('fuss',.7,1.1);return say('bagawk',.85,1.3,{delay:1.1})}],
 silly:[()=>{run('buck',7,.65,.11,.8,.08);return say('bagawk',.85,1.4,{delay:.95})},()=>say('fuss',.8,.8,{slide:1.9}),()=>{say('bagawk',.7,.8);say('bagawk',.7,1,{delay:.65});return say('bagawk',.75,1.3,{delay:1.15})}],
 idle:[()=>run('buck',2,.4,.35,.9),()=>say('fuss',.35,.95),()=>say('buck',.45,.85)],
 fall:away('bagawk',[1,1.2,.88])},
major:{ // a turkey on parade: long grand gobbles, and a harrumph from deep in his chest
 launch:[()=>say('gobble',.85,1.05,{long:1.1}),()=>{say('drum',.8,1.1);return say('gobble',.85,1.1,{delay:.4,long:1})},()=>say('gobble',.8,.9,{slide:1.25,long:1.2})],
 hard:[()=>say('gobble',.85,1.25,{long:.4}),()=>say('drum',.95,1.3,{long:.35}),()=>say('gobble',.85,1,{long:.36}),()=>say('drum',.95,1)],
 mid:[()=>say('drum',.7,1.25,{long:.28}),()=>say('gobble',.65,1.15,{long:.24}),()=>say('gobble',.65,.95,{long:.26})],
 soft:[()=>say('drum',.5,1.1,{long:.3}),()=>say('gobble',.4,1,{long:.18})],
 fly:[()=>say('gobble',.6,1.15,{long:.8}),()=>say('drum',.6,.95),()=>say('gobble',.55,1.3,{long:.6,slide:.85})],
 miss:[()=>{say('drum',.85,.9,{delay:.25});return say('gobble',.65,.8,{delay:.8,long:.7,slide:.75})},()=>say('gobble',.8,.85,{delay:.25,long:1.1,slide:.7}),()=>say('drum',.95,.75,{delay:.25})],
 win:[()=>say('gobble',.9,1.05),()=>{say('drum',.8,1.05);say('gobble',.85,1,{delay:.45,long:.7});return say('gobble',.9,1.2,{delay:1.2,long:1})}],
 silly:[()=>{run('drum',3,.7,.42,.9,.15);return say('gobble',.85,1.35,{delay:1.35,long:.9})},()=>say('gobble',.85,.7,{slide:1.8,long:1.4}),()=>say('gobble',.8,1.55,{slide:.55,long:1.3})],
 idle:[()=>say('drum',.5,.9),()=>say('gobble',.35,.95,{long:.6}),()=>say('drum',.45,1.1)],
 fall:away('gobble',[1,1.2,.88])}};
let who='scrap';
const S={
 launch(){play('thump',{rate:1.5,vol:.5});busy=-9;voice(0,'launch');play('flap',{delay:.12,vol:.8})},
 flap(){play('flap',{vol:.65,rate:1.05});if(Math.random()<.55)voice(.5,'fly')},
 thud(n){const k=Math.min(1,n/40);play('thump',{vol:.35+.65*k,rate:between(1.05,1.25)-.25*k});
  if(k>.5)voice(.3,'hard');else if(k>.2)voice(.22,'mid');else voice(.4,'soft')},
 huff(){busy=-9;voice(0,'hard');play('flap',{vol:.5,rate:1.15});play('thump',{vol:.4,rate:1.3})}, // Scrap's angry hop
 // Major's chest lets go of its air: a gust of the portal breeze, then a harrumph
 puff(){const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=breeze;f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(1900,t);f.frequency.exponentialRampToValueAtTime(420,t+.4);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.45,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.42);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.4);s.stop(t+.45);play('flap',{vol:.35,rate:1.2});busy=-9;lastVoice=-9;play('drum',{vol:.8,rate:1.15,delay:.16})},
 zap(){busy=-9;voice(0,'launch')}, // Zip's static catches a portal
 can(){play('can',{vol:.5,rate:between(.85,1.3)})},
 // a thing breaks. glass: a crash and falling tinkles, clay: the same but lower and duller, soft: cloth, paper or matting tears, splat: a pie
 smash(k){if(k==='splat'){play('jelly',{vol:.5,rate:.7,long:.25});play('thump',{vol:.45,rate:1.6,long:.15});return}
  const t=ac.currentTime,hiss=(f0,f1,v,len,type)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=breeze;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.4);s.stop(t+len)};
  api.played.push('smash-'+k);if(api.played.length>80)api.played.shift();
  if(k==='soft'){hiss(900,2600,.5,.24,'bandpass');play('straw',{vol:.4});return}
  const clay=k==='clay';hiss(clay?700:3200,clay?400:5200,clay?.5:.32,clay?.14:.3,clay?'bandpass':'highpass');if(clay)play('can',{vol:.25,rate:.6,long:.12});
  for(let i=0;i<(clay?5:9);i++){const o=ac.createOscillator(),g=ac.createGain(),s=t+between(0,clay?.18:.4),f=clay?between(500,1300):between(2300,6500),l=clay?.05:between(.06,.2);o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(between(.03,.08),s+.003);g.gain.exponentialRampToValueAtTime(.0001,s+l);o.connect(g).connect(out);o.start(s);o.stop(s+l)}},
 boing(n){play('jelly',{vol:.3+.3*Math.min(1,n/40),rate:between(1.2,1.7),long:.4})},
 jelly(n){play('jelly',{vol:.5+.4*Math.min(1,n/40),rate:between(.75,1.35)});if(n>8)voice(.4,'mid')},
 cuckoo(far){play('cuckoo',{vol:far?.22:.9,rate:between(.96,1.06)})}, // far: a faint call, the only clue that a hidden nest is about
 found(){busy=-9;play('cuckoo',{vol:.9});play('cuckoo',{vol:.8,delay:.85,rate:1.08});play('flap',{delay:.05,vol:.4})},
 hay(){play('straw',{vol:.7});voice(.4,'soft')},
 portal(){const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),w=between(.8,1.3);s.buffer=breeze;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(350*w,t);f.frequency.exponentialRampToValueAtTime(1500*w,t+.14);f.frequency.exponentialRampToValueAtTime(300*w,t+.4);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.1);g.gain.exponentialRampToValueAtTime(.0001,t+.42);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+.45);voice(.6,'fly')},
 stick(){play('thump',{rate:2.2,vol:.35,long:.12})},
 hello(){busy=-9;voice(0,'idle')}, // the bird just picked says something
 idle(){voice(1,'idle')},
 silly(now){if(now)busy=-9;voice(.2,'silly')}, // to go with an act: see acts.js
 miss(){busy=-9;voice(0,'miss')},
 fall(){busy=-9;voice(0,'fall');play('flap',{delay:.2,vol:.4})},
 win(){busy=-9;voice(0,'win');play('flap',{delay:.05,vol:.4})}};
const api={wake,voices:VOICES,bird(k){who=VOICES[k]?k:'scrap'},played:[],acts:[],ready:()=>Object.keys(bank).length,get on(){return on},set on(v){on=v;if(out)out.gain.value=v?.9:0}};
for(const k in S)api[k]=(...a)=>{if(on&&ac&&ac.state==='running')S[k](...a)};
root.SND=api;
})(this);
