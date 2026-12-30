// Flip Tide's shop window. fling/shop.js knows the things and prices, HW-quest keeps what was earned and bought. Both games spend from the same credits.
const SHOP=window.SHOP,$=q=>document.querySelector(q),num=n=>Math.round(n).toLocaleString('en-US');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
export const credits=n=>`${num(n)} credit${n===1?'':'s'}`;
// looks: {now(), use(look)}, for things that are worn.
// game: which things to list. wallet(): what he has. buy(g): true when it was sold. tap(), cheer(), say(text): sounds and the spoken line. done(): after it is closed
export function makeShop({game,title,wallet,buy,canPay,tap,cheer,say,done,looks}){
 const items=Object.entries(SHOP.ITEMS).filter(([,o])=>o.game===game),shown=()=>!$('#shop').hidden;
 function list(){const w=wallet(),wait=w.wait||0;$('#shopN').textContent=credits(w.credits);
  $('#shopP').textContent=(wait?`${wait} finished quest${wait>1?'s are':' is'} waiting for a grown-up to check. `:'')+`Each quest a grown-up confirms earns ${credits(w.rate||SHOP.CREDITS)}. Your credits are shared with Far Flung.`;
  const row=([g,o])=>{const n=SHOP.has(w,g),p=SHOP.price(w,g),max=o.cost.length,r=el('div','item'),d=el('div'),s=el('span','steps');r.dataset.g=g;
   s.setAttribute('role','img');s.setAttribute('aria-label',`${n} of ${max} bought`);for(let i=0;i<max;i++)s.append(el('i',i<n?'on':''));d.append(el('b','',o.name),el('span','',p===null||o.look?o.now(n):`${o.now(n)}. Next: ${o.next(n+1)}`));if(max>1)d.append(s);r.append(d);
   if(o.look&&p===null)return wear(r,o.look,o.name);
   if(p===null){r.append(el('em','','All bought'));return r}
   const b=el('button',w.credits>=p?'main':'',credits(p)),box=el('div','buy');b.disabled=w.credits<p||!canPay();b.setAttribute('aria-label',`Buy ${o.name} for ${credits(p)}`);
   b.onclick=()=>{tap();if(!buy(g))return list();if(o.look)looks.use(o.look);cheer();say(`${o.name} bought. ${credits(wallet().credits)} left.`);list();($(`#shop [data-g=${g}] button:not(:disabled)`)||$('#shopX')).focus({preventScroll:true})};
   box.append(b);if(w.credits<p)box.append(el('small','',`${num(p-w.credits)} more to go`));r.append(box);return r};
  const wear=(r,k,name)=>{if(looks.now()===k)r.append(el('em','','Wearing it'));else{const b=el('button','','Wear');b.setAttribute('aria-label','Wear '+name);b.onclick=()=>{tap();looks.use(k);say(name+' it is.');list();$('#shopX').focus({preventScroll:true})};r.append(b)}return r};
  const plain=el('div','item'),d=el('div');plain.dataset.g='d_look_ocean';d.append(el('b','','Ocean'),el('span','','His own blue'));plain.append(d);
  $('#shopL').replaceChildren(el('h2','',title),...items.filter(([,o])=>!o.look).map(row),el('h2','','Looks, just for show'),wear(plain,'ocean','Ocean'),...items.filter(([,o])=>o.look).map(row))}
 const close=()=>{$('#shop').hidden=true;done()};$('#shopX').onclick=()=>{tap();close()};addEventListener('keydown',e=>{if(shown()&&e.key==='Escape')close()});
 return {shown,close,hide(){$('#shop').hidden=true},open(){$('#shop').hidden=false;list();$('#shop>div').scrollTop=0;$('#shopX').focus({preventScroll:true})}}}
