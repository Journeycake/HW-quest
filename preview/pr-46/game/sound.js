// All sounds are made in code: no files to load, and nothing borrowed.
(function(root){
let ac=null,out=null,on=true,noise=null;
function wake(){ // iPad only lets sound start from a tap
 if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 if(ac.state!=='running')ac.resume().catch(()=>{})}
const ok=()=>on&&ac&&ac.state==='running';
function tone(f0,f1,dur,vol,type,delay){const t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.02);return o}
function hiss(freq,dur,vol){const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+dur)}
// a coo is a low note with a fast throaty wobble
function coo(f,dur,delay){const o=tone(f,f*.86,dur,.3,'triangle',delay),l=ac.createOscillator(),lg=ac.createGain(),t=ac.currentTime+(delay||0);l.frequency.value=27;lg.gain.value=f*.09;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+dur)}
const S={
 launch(){hiss(900,.22,.5);tone(140,520,.16,.35,'square');coo(620,.4,.1)},
 thud(n){const k=Math.min(1,n/40);tone(150+60*Math.random(),55,.16,.25+.45*k);hiss(300,.09,.2*k+.05);if(k>.35)tone(760+240*Math.random(),380,.13,.2,'sawtooth',.03)},
 can(){tone(1250+500*Math.random(),900,.12,.1,'square')},
 hay(){hiss(1800,.25,.4)},
 portal(i){tone(i?300:520,i?900:210,.2,.22);tone(i?450:780,i?1350:320,.2,.1)},
 stick(){tone(420,300,.06,.2,'square')},
 miss(){coo(330,.28);coo(270,.5,.32)},
 fall(){tone(1100,160,1,.16,'triangle')},
 win(){coo(420,.16);coo(530,.16,.17);coo(640,.42,.34);[660,830,990].forEach((f,i)=>tone(f,f,.3,.12,'triangle',.4+i*.09))}};
const api={wake,get on(){return on},set on(v){on=v}};
for(const k in S)api[k]=(...a)=>{if(ok())S[k](...a)};
root.SND=api;
})(this);
