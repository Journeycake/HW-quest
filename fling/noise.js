// Far Flung's own noises, all made in code: booms, springs, wind, splats and a little fanfare. The birds' voices come from the puzzle game's sound.js.
(function(root){
let ac=null,out=null,hiss=null;
function wake(){if(!ac){const C=root.AudioContext||root.webkitAudioContext;if(!C)return;ac=new C();const z=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.8;out.connect(z).connect(ac.destination);hiss=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!=='running')ac.resume().catch(()=>{})}
const env=(v,len,at,up)=>{const g=ac.createGain(),t=ac.currentTime+(at||0);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(up||.006));g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(out);return g};
function wash(type,f0,f1,v,len,at,up){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),t=ac.currentTime+(at||0);s.buffer=hiss;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);s.connect(f).connect(env(v,len,at,up));s.start(t,Math.random()*.5);s.stop(t+len+.02)}
function tone(type,f0,f1,v,len,at){const o=ac.createOscillator(),t=ac.currentTime+(at||0);o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);o.connect(env(v,len,at));o.start(t);o.stop(t+len+.02)}
const boom=k=>{wash('lowpass',1500,90,.75*k,.55+.35*k);tone('sine',130,34,.8*k,.5+.2*k)};
const S={bomb(){boom(.75)},dynamite(){boom(1);boom(.5)},cannon(){boom(.95);wash('bandpass',500,2200,.25,.5,.05)},load(){tone('sine',180,420,.35,.18);wash('highpass',3000,5000,.12,.7,.05,.3)},
 spring(){const o=ac.createOscillator(),l=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(620,t+.42);l.frequency.value=24;g.gain.value=70;l.connect(g).connect(o.frequency);o.connect(env(.5,.5));o.start(t);l.start(t);o.stop(t+.52);l.stop(t+.52)},
 trampoline(){tone('sine',110,300,.6,.35);tone('triangle',220,560,.2,.3,.03)},fan(){wash('bandpass',400,1500,.5,.9,0,.25)},
 mud(){wash('lowpass',900,180,.5,.28);tone('sine',240,90,.35,.2,.03)},pillows(){wash('lowpass',1200,300,.45,.25)},flap(){wash('bandpass',700,1700,.35,.18);wash('bandpass',700,1700,.28,.16,.16)},
 skim(){wash('highpass',1800,5200,.3,.5,0,.05);tone('sine',780,1500,.2,.4);tone('triangle',1170,2100,.1,.35,.06)},
 click(){tone('triangle',520,700,.25,.07)},arch(){tone('triangle',660,660,.22,.16);tone('triangle',880,880,.22,.24,.12)},best(){[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,.26,i===3?.5:.18,i*.12))}};
const api={wake,played:[]};for(const k in S)api[k]=()=>{if(!root.SND.on)return;api.played.push(k);if(api.played.length>60)api.played.shift();if(ac&&ac.state==='running')S[k]()};
root.NOISE=api})(window);
