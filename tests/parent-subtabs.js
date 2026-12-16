// Test helper: the Parent panel is split into sub tabs (Today, Kids & rewards, Settings, Family & data).
// autoSub(page) makes the older tests work unchanged: when a selector is not on the open sub tab,
// it taps through the sub tabs until it finds it. Placement itself is checked in parent-tabs-test.js.
module.exports=function autoSub(p){
  const o={};for(const m of ['click','fill','selectOption','textContent','inputValue','$eval','$$eval','$'])o[m]=p[m].bind(p);
  async function seek(sel){
    if(typeof sel!=='string'||sel.startsWith('.sub ')||sel.startsWith('#tabs')||sel.startsWith('#kidBar')||sel.startsWith('#pin'))return;
    if(await o.$(sel))return;
    const subs=await o.$$eval('.sub button[data-p]',x=>x.map(e=>e.dataset.p)).catch(()=>[]);
    for(const k of subs){await o.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(120);if(await o.$(sel))return}}
  for(const m of Object.keys(o))p[m]=async(sel,...a)=>{await seek(sel);return o[m](sel,...a)};
  return p};
