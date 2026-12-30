// Steering by tilting an iPad or phone. Works out, from which way is down, how far the screen is tipped away from the "level" the player chose.
//   lean: right side down is +.   turn: the top edge towards the player is + (nose up), away from them is - (dive).
// The sums need no page, so they are tested in Node. Safari asks the player first, and only when it is asked straight from a tap (start below).
(function(root){
const R=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>a-Math.PI*2*Math.round(a/(Math.PI*2));
const FULL={gentle:38,normal:27,quick:18},DEAD=.09; // degrees for a full turn, and the bit around level that does nothing
// beta and gamma from the browser, and how far the picture is turned (0, 90, 180, 270). Gives two angles that don't care which way up the device is held
function angles(beta,gamma,screen){const b=beta*R,g=gamma*R,s=(screen||0)*R,x=Math.cos(b)*Math.sin(g),y=-Math.sin(b),z=-Math.cos(b)*Math.cos(g); // the direction of "down", seen from the device
 const sx=x*Math.cos(s)-y*Math.sin(s),sy=x*Math.sin(s)+y*Math.cos(s);return {side:Math.asin(clamp(sx,-1,1)),back:Math.atan2(-sy,-z)}}
const soft=v=>{const a=Math.abs(v);return a<DEAD?0:Math.sign(v)*Math.min(1,(a-DEAD)/(1-DEAD))};
const steer=(now,level,feel)=>{const f=(FULL[feel]||FULL.normal)*R;return {lean:soft((now.side-level.side)/f),turn:soft(wrap(now.back-level.back)/f)}};

class Tilt{
 // out: {turn, lean} to fill in. wins: the windows to listen on (the game, and the app around it)
 constructor(out,wins){this.out=out;this.wins=wins;this.on=false;this.feel='normal';this.level=null;this.now=null;this.got=false;this.hear=e=>this.read(e)}
 static can(w){return !!w.DeviceOrientationEvent&&(w.navigator.maxTouchPoints||0)>0}
 screen(){const w=this.wins[this.wins.length-1],o=w.screen&&w.screen.orientation;return typeof w.orientation==='number'?(w.orientation+360)%360:o&&o.angle||0}
 read(e){if(typeof e.beta!=='number'||typeof e.gamma!=='number')return;this.got=true;const n=angles(e.beta,e.gamma,this.screen()),turned=this.at!==this.screen();this.at=this.screen();
  // a little smoothing takes the shake out of hands
  if(!this.now||turned)this.now=n;else{this.now.side+=(n.side-this.now.side)*.35;this.now.back+=wrap(n.back-this.now.back)*.35}
  if(!this.level||turned)this.setLevel();const s=steer(this.now,this.level,this.feel);this.out.lean=s.lean;this.out.turn=s.turn}
 setLevel(){if(this.now)this.level={...this.now};this.out.lean=this.out.turn=0}
 // call straight from a tap. Answers 'on', 'no' (the player said no) or 'none' (this device doesn't tell)
 async start(wait){let said=null;for(const w of this.wins){const D=w.DeviceOrientationEvent;if(!D)continue;if(typeof D.requestPermission!=='function'){said='granted';break}try{said=await D.requestPermission()}catch(e){said=said||'denied'}if(said==='granted')break}
  if(said===null)return 'none';if(said!=='granted')return 'no';
  this.got=false;this.level=this.now=null;for(const w of this.wins)w.addEventListener('deviceorientation',this.hear);
  for(let i=0;i<12&&!this.got;i++)await new Promise(r=>setTimeout(r,(wait||1200)/12));if(!this.got){this.stop();return 'none'}this.on=true;return 'on'}
 stop(){this.on=false;for(const w of this.wins)try{w.removeEventListener('deviceorientation',this.hear)}catch(e){}this.out.lean=this.out.turn=0}
}
const api={Tilt,angles,steer,FULL,DEAD};if(typeof module!=='undefined')module.exports=api;else root.TILT=api;
})(this);
