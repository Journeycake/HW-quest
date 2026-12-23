// Scrap's sounds: short bird clips from sounds.js, played with a different take, pitch and
// length each time so he never sounds like a machine. The only thing made in code is the soft portal breeze.
(function(root){
let ac=null,out=null,on=true,breeze=null,lastVoice=-9;const bank={},lastTake={};
function wake(){ // iPad only lets sound start from a tap
 if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  const squeeze=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.9;out.connect(squeeze).connect(ac.destination);
  breeze=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=breeze.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(const k in root.CLIPS)decode(k,root.CLIPS[k])}
 if(ac.state!=='running')ac.resume().catch(()=>{})}
function decode(k,b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 // MP3 adds a sliver of silence at the front; skipping it keeps a thump in time with the bump
 ac.decodeAudioData(u.buffer,b=>{const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.02)i++;bank[k]={b,from:Math.max(0,i/b.sampleRate-.004)}},()=>{})}
// kind: 'squawk' plays one of squawk1, squawk2... but never the same take twice running
function play(kind,o){o=o||{};const all=Object.keys(bank).filter(k=>k.replace(/\d+$/,'')===kind),fresh=all.filter(k=>k!==lastTake[kind]),list=fresh.length?fresh:all;if(!list.length)return;
 const k=list[Math.floor(Math.random()*list.length)],c=bank[k],s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+(o.delay||0),r=(o.rate||1)*(.93+Math.random()*.14);lastTake[kind]=k;
 s.buffer=c.b;s.playbackRate.setValueAtTime(r,t);if(o.slide)s.playbackRate.linearRampToValueAtTime(r*o.slide,t+(o.long||1));
 const v=o.vol===undefined?1:o.vol;g.gain.setValueAtTime(v,t);if(o.long){g.gain.setValueAtTime(v,t+o.long*.6);g.gain.linearRampToValueAtTime(0,t+o.long)}
 s.connect(g).connect(out);s.start(t,c.from);if(o.long)s.stop(t+o.long+.02);api.played.push(kind);if(api.played.length>60)api.played.shift()}
// one beak, so one noise at a time
function voice(gap,f){if(ac.currentTime-lastVoice<gap)return;lastVoice=ac.currentTime;f()}
const squeak=v=>play('squawk',{rate:1.45+Math.random()*.5,long:.12+Math.random()*.12,vol:v});
const S={
 launch(){play('thump',{rate:1.5,vol:.5});voice(0,()=>play('squawk',{vol:.8,rate:1.08}));play('flap',{delay:.12,vol:.8})},
 flap(){play('flap',{vol:.65,rate:1.05})},
 thud(n){const k=Math.min(1,n/40);play('thump',{vol:.35+.65*k,rate:1.12-.25*k});
  if(k>.5)voice(.3,()=>play('squawk',{vol:.5+.3*k,rate:1.2,long:.32}));else if(k>.2)voice(.22,()=>squeak(.6));else voice(.35,()=>play('grunt',{vol:.7,rate:1.25,long:.25}))},
 can(){play('can',{vol:.5})},
 hay(){play('straw',{vol:.7});voice(.4,()=>play('grunt',{vol:.7,rate:1.1}))},
 portal(){const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=breeze;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(350,t);f.frequency.exponentialRampToValueAtTime(1500,t+.14);f.frequency.exponentialRampToValueAtTime(300,t+.4);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.1);g.gain.exponentialRampToValueAtTime(.0001,t+.42);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+.45);voice(.3,()=>squeak(.45))},
 stick(){play('thump',{rate:2.2,vol:.35,long:.12})},
 miss(){voice(0,()=>play('grumble',{delay:.25}))},
 fall(){voice(0,()=>{play('squawk',{slide:.7,long:.5,vol:.8});play('squawk',{delay:.5,slide:.7,long:.45,vol:.4,rate:.95});play('squawk',{delay:.95,slide:.7,long:.4,vol:.16,rate:.9})});play('flap',{delay:.2,vol:.4})},
 win(){voice(0,()=>play('happy',{delay:.1}));play('flap',{delay:.05,vol:.4})}};
const api={wake,played:[],ready:()=>Object.keys(bank).length,get on(){return on},set on(v){on=v;if(out)out.gain.value=v?.9:0}};
for(const k in S)api[k]=(...a)=>{if(on&&ac&&ac.state==='running')S[k](...a)};
root.SND=api;
})(this);
