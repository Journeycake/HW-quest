// Builds geo/pack.json: the list of files in the offline maps pack (every border snapshot + today's map),
// with sizes and a version hash. Run after tools/build-hist.js or any change to geo/hist/ or geo/today.json.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const files=fs.readdirSync(path.join(root,'geo/hist')).filter(f=>f.endsWith('.json'))
  .sort((a,b)=>parseFloat(a)-parseFloat(b)).map(f=>'geo/hist/'+f).concat(['geo/today.json']);
const h=crypto.createHash('sha256');let bytes=0;
const out=files.map(u=>{const buf=fs.readFileSync(path.join(root,u));h.update(u+'\0').update(buf);bytes+=buf.length;return {u,b:buf.length}});
const man={v:h.digest('hex').slice(0,12),bytes,files:out};
fs.writeFileSync(path.join(root,'geo/pack.json'),JSON.stringify(man)+'\n');
console.log(`geo/pack.json: ${out.length} files, ${(bytes/1048576).toFixed(1)} MB, v ${man.v}`);
