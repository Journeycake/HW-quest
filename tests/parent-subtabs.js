// Test helper: the Parent panel is split into sub tabs (Today, Kids & rewards, Settings, Family & data).
// autoSub(page) makes the older tests work unchanged: when a selector is not on the open sub tab,
// it taps through the sub tabs until it finds it. Placement itself is checked in parent-tabs-test.js.
// The panel now locks when a test visits Quests, Shop or Progress (lockdown-test.js checks that), so when the
// selector is missing and the panel is locked, it unlocks again with the family's PIN, as a parent would.
module.exports=function autoSub(p){
  const o={};for(const m of ['click','fill','selectOption','textContent','inputValue','$eval','$$eval','$'])o[m]=p[m].bind(p);
  async function seek(sel){
    if(typeof sel!=='string'||sel.startsWith('.sub ')||sel.startsWith('#tabs')||sel.startsWith('#kidBar')||sel.startsWith('#pin'))return;
    if(await o.$(sel))return;
    if(await o.$('#main button[data-a=unlock]')&&await p.evaluate(()=>!document.querySelector('#pinDlg').open)){
      const pin=await p.evaluate(()=>{try{return String(JSON.parse(localStorage.hq1).settings.pin||'1234')}catch(e){return '1234'}});
      await o.click('#main button[data-a=unlock]');await o.fill('#pinIn',pin);await o.click('#pinOk');await p.waitForTimeout(200);if(await o.$(sel))return}
    const subs=await o.$$eval('.sub button[data-p]',x=>x.map(e=>e.dataset.p)).catch(()=>[]);
    for(const k of subs){await o.click(`.sub button[data-p=${k}]`);await p.waitForTimeout(120);if(await o.$(sel))return}}
  for(const m of Object.keys(o))p[m]=async(sel,...a)=>{await seek(sel);return o[m](sel,...a)};
  return p};
