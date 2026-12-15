// Measures how often the right guide is in the top 3: word search, meaning search, and both blended.
// npm i --no-save onnxruntime-node; node tools/search-eval.js   (Q=tools/search-eval/held-out-queries.js for the held-out set)
const path=require('path'),R=path.resolve(__dirname,'..');
const fs=require('fs');require(R+'/math/engine.js');require(R+'/math/library.js');require(R+'/math/library2.js');require(R+'/math/semantic.js');
const M=globalThis.HWQMath,ort=require('onnxruntime-node');const Q=require(process.env.Q||path.join(__dirname,'search-eval/tuning-queries.js'));
(async()=>{const s=await ort.InferenceSession.create(R+'/math/ai/model.onnx');const emb=M.sem.makeEmbedder(ort,s,M.sem.makeTokenizer(fs.readFileSync(R+'/math/ai/vocab.txt','utf8')));
 const E=JSON.parse(fs.readFileSync(R+'/math/embeddings.json'));const vecs=M.sem.unpack(E.v,E.dims);
 const rank=async q=>{const v=await emb(q.toLowerCase());const b=new Map();vecs.forEach((cv,i)=>{const s=M.sem.dot(v,cv);if(!(b.get(E.owner[i])>=s))b.set(E.owner[i],s)});return [...b].sort((a,b)=>b[1]-a[1])};
 let L=0,S=0,H=0;const miss=[];
 for(const [q,ok] of Q){const lex=M.search(q).map(r=>r.c.id);const sem=(await rank(q)).map(x=>x[0]);
  const rrf=new Map();lex.slice(0,10).forEach((id,i)=>rrf.set(id,(rrf.get(id)||0)+1/(60+i)));sem.slice(0,10).forEach((id,i)=>rrf.set(id,(rrf.get(id)||0)+1/(60+i)));
  const hy=[...rrf].sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const h=a=>a.slice(0,3).some(x=>ok.includes(x));L+=h(lex);S+=h(sem);H+=h(hy);if(!h(hy)||process.env.V)miss.push(`${h(lex)?'L':'-'}${h(sem)?'S':'-'}${h(hy)?'H':'-'} ${q} | lex ${lex.slice(0,3)} | sem ${sem.slice(0,3)}`)}
 console.log(`top-3 hits of ${Q.length}: words ${L}, meaning ${S}, blended ${H}`);console.log(miss.join('\n'))})();
