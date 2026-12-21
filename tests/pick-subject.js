// Shared test helper: pick a quest subject in the add-quest form (subject buttons, or Other + typed subject).
const QSUBS=['Math','English','Science','Social studies','Geography','History'];
module.exports=async(p,sub)=>{if(QSUBS.includes(sub)){if(await p.getAttribute(`#addF button[data-a=qsub][data-s="${sub}"]`,'aria-pressed')!=='true')await p.click(`#addF button[data-a=qsub][data-s="${sub}"]`)}
 else{if(!(await p.$('#fSub')))await p.click('#addF button[data-a=qsub][data-s="Other"]');await p.fill('#fSub',sub)}await p.waitForTimeout(60)};
