// Rebuild math/embeddings.json after changing guides in math/library.js.
// Needs onnxruntime-node once:  npm i --no-save onnxruntime-node   then:  node tools/build-embeddings.js
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
require(path.join(root,'math/engine.js'));require(path.join(root,'math/library.js'));require(path.join(root,'math/library2.js'));require(path.join(root,'math/semantic.js'));
const M=globalThis.HWQMath,ort=require('onnxruntime-node');
(async()=>{const session=await ort.InferenceSession.create(path.join(root,'math/ai/model.onnx'));
  const embed=M.sem.makeEmbedder(ort,session,M.sem.makeTokenizer(fs.readFileSync(path.join(root,'math/ai/vocab.txt'),'utf8')));
  const owner=[],vecs=[];for(const c of M.CARDS)for(const t of M.sem.cardTexts(c)){owner.push(c.id);vecs.push(Array.from(await embed(t.toLowerCase())))}
  const out={model:'all-MiniLM-L6-v2 int8',dims:vecs[0].length,fp:M.sem.fingerprint(M.CARDS),owner,v:M.sem.pack(vecs)};
  fs.writeFileSync(path.join(root,'math/embeddings.json'),JSON.stringify(out));
  console.log(`${owner.length} vectors for ${M.CARDS.length} guides, ${(JSON.stringify(out).length/1024).toFixed(0)} KB`)})();
