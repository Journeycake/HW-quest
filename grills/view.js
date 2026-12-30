// Draws the diner while it is open: moves people, plates and signs to match the rules in day.js. It never changes the day.
import {DISH,INK,LAYOUT,person,setMood,mood,room,table,COOK,SERVER} from './art.js?v=1';
const NS='http://www.w3.org/2000/svg',{cash,HOURS}=window.DAY,LOST={out:'Sold out',dear:'Too pricey',wait:'Too slow'};
const g=(html,cls)=>{const e=document.createElementNS(NS,'g');if(cls)e.setAttribute('class',cls);e.innerHTML=html;return e},put=(e,x,y,s=1)=>e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})${s!==1?` scale(${s})`:''}`);
export class View{
 constructor(svg,onTap,still){Object.assign(this,{svg,still,L:null,day:null,who:new Map(),pops:[],t:0});
  svg.addEventListener('click',e=>{const x=e.target.closest('[data-id]');if(x)onTap(+x.dataset.id)});svg.addEventListener('keydown',e=>{const x=e.target.closest('[data-id]');if(x&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onTap(+x.dataset.id)}})}
 fit(){const b=this.svg.parentNode.getBoundingClientRect(),q=b.width/b.height,L=q>2.6?LAYOUT.strip:q>1.18?LAYOUT.wide:LAYOUT.tall;if(L!==this.L){this.L=L;if(this.day)this.build()}}
 show(day){this.day=day;this.L=null;this.fit()}
 build(){const L=this.L,d=this.day;this.svg.setAttribute('viewBox',`0 0 ${L.w} ${L.h}`);this.who.clear();this.pops=[];this.svg.innerHTML=room(L,d.kind,d.dishes);
  const add=n=>{const e=g('',n);this.svg.append(e);return e};this.queue=add();this.back=add();const t1=add();this.front=add();const t2=add();this.walk=add();this.marks=add('marks');this.fly=add();
  t1.innerHTML=L.seat.slice(0,4).map(s=>table(...s)).join('');t2.innerHTML=L.seat.slice(4).map(s=>table(...s)).join('');
  this.food=L.seat.map((s,i)=>{const e=g('');put(e,s[0],s[1]-68,.95);(i<4?t1:t2).append(e);return e});
  this.pass=g('');this.walk.before(this.pass);this.svg.querySelector('#chef').append(this.chef=g(person(COOK,{role:'cook'})));this.srv=g(person(SERVER,{role:'server'})+'<g class="tray"></g>');this.srv.style.pointerEvents='none';this.walk.append(this.srv);this.sx=L.home[0];this.sy=L.home[1];
  this.pans=this.svg.querySelector('#pans');this.board(d.special);this.draw(0)}
 board(i){const e=this.svg.querySelector('#spec'),d=this.day;if(!e)return;e.innerHTML=i<0?`<text text-anchor="middle" fill="#d8f0e6" font-size="18"><tspan x="0" y="-4">No special</tspan><tspan x="0" y="20">yet</tspan></text>`:`<text text-anchor="middle" fill="#fbe08a" font-size="19" font-weight="800" y="-24">Special</text><g transform="translate(-28 12) scale(.85)">${DISH[d.dishes[i].id]}</g><text x="34" y="20" text-anchor="middle" fill="#fff" font-size="23" font-weight="800">${cash(d.now(i))}</text>`}
 pop(x,y,text,cls){const e=g(`<text text-anchor="middle" class="${cls}">${text}</text>`);this.fly.append(e);this.pops.push({e,x,y,t:0});put(e,x,y)}
 target(c){const L=this.L;if(c.at==='line'){const i=this.day.line.indexOf(c);return L.line(Math.min(i,4))}if(c.seat>=0&&c.at!=='out')return [L.seat[c.seat][0],L.seat[c.seat][1]-22];return L.door}
 // what floats over a customer's head: what they want and how long they will still wait
 bubble(o,c,d){const up=d.ready.some(k=>k.c===c)||d.server&&d.server.c===c&&!1,pat=d.patience(c),k=c.at==='out'?(c.why==='fed'?'':'x'+c.why):c.at==='wait'?(up?'up':'w')+c.wish:c.at==='line'?'l':c.at==='sit'?'s':'';
  if(o.k!==k){o.k=k;const b=o.b;b.innerHTML=!k?'':k[0]==='x'?`<rect x="-56" y="-22" width="112" height="34" rx="12" fill="${INK}"/><text text-anchor="middle" y="2" fill="#fff" font-size="20">${LOST[c.why]}</text>`:k==='s'?`<rect x="-24" y="-20" width="48" height="30" rx="14" fill="#fff"/><g fill="${INK}"><circle cx="-10" cy="-5" r="3.5"/><circle cy="-5" r="3.5"/><circle cx="10" cy="-5" r="3.5"/></g>`:k==='l'?`<rect x="-28" y="-8" width="56" height="12" rx="6" fill="${INK}"/><rect class="bar" x="-25" y="-5" width="50" height="6" rx="3"/>`:`<path d="M-7 14L0 24L7 14Z" fill="${up?'#f4b63f':'#fff'}"/><rect x="-32" y="-44" width="64" height="60" rx="16" fill="${up?'#f4b63f':'#fff'}" stroke="${up?INK:'none'}" stroke-width="3"/><g transform="translate(0 ${up?-15:-19}) scale(.78)">${DISH[d.dishes[c.wish].id]}</g>${up?'':`<rect x="-25" y="4" width="50" height="6" rx="3" fill="#c9d6da"/><rect class="bar" x="-25" y="4" width="50" height="6" rx="3"/>`}`;o.bar=b.querySelector('.bar');
   const say=k[0]==='u'?`${d.dishes[c.wish].name} is ready. Carry it to this customer`:c.at==='line'?'Waiting for a table. Say hello':c.at==='wait'?`Waiting for ${d.dishes[c.wish].name}. Say hello`:'';o.e.setAttribute('aria-label',say);if(say){o.e.setAttribute('role','button');o.e.setAttribute('tabindex','0')}else{o.e.removeAttribute('role');o.e.removeAttribute('tabindex')}}
  if(o.bar){o.bar.setAttribute('width',(50*pat).toFixed(1));o.bar.setAttribute('fill',pat<.34?'#d8452e':pat<.62?'#f39a2b':'#128a63')}}
 draw(s){const d=this.day,L=this.L;if(!d||!L)return;this.t+=s;const live=new Set();
  for(const c of d.people){live.add(c.id);let o=this.who.get(c.id);const [tx,ty]=this.target(c);
   if(!o){const e=g(`<rect x="-46" y="-205" width="92" height="205" fill="transparent"/>`+person(c.look));e.dataset.id=c.id;const b=g('');b.style.pointerEvents='none';this.marks.append(b);o={e,b,x:s?L.door[0]:tx,y:s?L.door[1]:ty,row:null,k:null};this.who.set(c.id,o)}
   const dx=tx-o.x,dy=ty-o.y,far=Math.hypot(dx,dy),go=520*s;let bob=0;if(far>go&&s){o.x+=dx/far*go;o.y+=dy/far*go;bob=this.still?0:Math.abs(Math.sin(this.t*13+c.id))*6}else{o.x=tx;o.y=ty}
   const there=far<=go||!s,row=c.at==='line'?this.queue:c.seat>=0&&c.at!=='out'&&there?(c.seat<4?this.back:this.front):this.walk;if(o.row!==row||(c.at==='line'&&row.lastChild!==o.e&&o.q!==d.line.indexOf(c))){o.row=row;o.q=d.line.indexOf(c);row.append(o.e)}
   put(o.e,o.x,o.y-bob);o.there=there;const pat=d.patience(c);setMood(o.e,c.at==='out'?(c.why==='fed'?2:0):c.at==='eat'?(c.joy<3.2?1:2):mood(pat));
   this.bubble(o,c,d);put(o.b,o.x,o.y-(o.k&&o.k[0]==='u'&&!this.still?178+Math.sin(this.t*7)*5:o.k&&/^[wu]/.test(o.k)?174:164))}
  for(const [id,o] of this.who)if(!live.has(id)){o.e.remove();o.b.remove();this.who.delete(id)}
  // plates on tables, on the counter and on the stove
  L.seat.forEach((_,i)=>{const c=d.seats[i],k=c&&c.at==='eat'?d.dishes[c.wish].id:'',e=this.food[i];if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=k?DISH[k]:''}});
  const pk=d.ready.map(k=>k.i).join();if(this.pass.dataset.k!==pk){this.pass.dataset.k=pk;this.pass.innerHTML=d.ready.slice(0,5).map((k,i)=>{const [x,y]=L.pass(i);return `<g transform="translate(${x} ${y-14}) scale(.9)">${DISH[d.dishes[k.i].id]}</g>`}).join('')}
  const ck=d.cook.map(k=>k.i+(k.c?'':'t')).join();if(this.pans.dataset.k!==ck){this.pans.dataset.k=ck;this.pans.innerHTML=d.cook.map((k,i)=>`<g transform="translate(${L.pan[i][0]} ${L.pan[i][1]-16}) scale(.8)">${DISH[d.dishes[k.i].id]}</g><rect x="${L.pan[i][0]-32}" y="${L.pan[i][1]+20}" width="64" height="8" rx="4" fill="${INK}"/><rect class="pb" x="${L.pan[i][0]-30}" y="${L.pan[i][1]+22}" height="4" rx="2" fill="#f4b63f"/>`).join('')}
  this.pans.querySelectorAll('.pb').forEach((b,i)=>{const k=d.cook[i];if(k)b.setAttribute('width',(60*Math.max(0,Math.min(1,(d.t-k.t0)/(k.end-k.t0)))).toFixed(1))});
  const on=d.cook.length&&!this.still;put(this.chef,L.cook[0]+(on?Math.sin(this.t*2.4)*14:0),L.cook[1]-(on?Math.abs(Math.sin(this.t*9))*3:0));
  // the server
  {const v=d.server,c=v&&v.c;let to=L.home;if(c&&c.seat>=0){const [x,y]=L.seat[c.seat];const f=Math.min(1,(d.t-v.t0)/(v.end-v.t0));to=f<.18?[L.home[0],L.wall+75]:[x-57,y-2]}const dx=to[0]-this.sx,dy=to[1]-this.sy,far=Math.hypot(dx,dy),go=470*s;let bob=0;if(far>go&&s){this.sx+=dx/far*go;this.sy+=dy/far*go;bob=this.still?0:Math.abs(Math.sin(this.t*14))*5}else{this.sx=to[0];this.sy=to[1]}put(this.srv,this.sx,this.sy-bob);const y=this.srv.querySelector('.tray'),k=c?d.dishes[v.i].id:'';if(y.dataset.k!==k){y.dataset.k=k;y.innerHTML=k?`<g transform="translate(30 -66) scale(.8)">${DISH[k]}</g>`:''}}
  const h=HOURS[0]+(HOURS[1]-HOURS[0])*d.clock,[cx,cy]=L.clock,q=(id,a)=>this.svg.querySelector(id).setAttribute('transform',`translate(${cx} ${cy}) rotate(${a.toFixed(1)})`);q('#hh',h%12*30);q('#mh',h%1*360);
  for(const o of [...this.pops]){o.t+=s;put(o.e,o.x,o.y-(this.still?0:o.t*42));o.e.setAttribute('opacity',Math.max(0,Math.min(1,2.2-o.t*1.5)));if(o.t>1.5){o.e.remove();this.pops.splice(this.pops.indexOf(o),1)}}}
 at(c){const o=this.who.get(c.id);return o?[o.x,o.y]:this.L.door}
}
