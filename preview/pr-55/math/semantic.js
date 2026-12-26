/* HW-quest Math help: on-device "search by meaning".
   A small sentence model (all-MiniLM-L6-v2, Apache-2.0, int8, about 23 MB) runs with onnxruntime-web (MIT)
   inside the app. Nothing typed is sent anywhere: the model files are downloaded once from this site and
   cached for offline use. Guide vectors are precomputed in math/embeddings.json (tools/build-embeddings.js).
   Works in the browser and in Node (the build script passes its own runtime). */
(function(G){
const M=G.HWQMath=G.HWQMath||{};
const MAXLEN=64;

/* ---------- BERT uncased WordPiece tokenizer ---------- */
function makeTokenizer(vocabText){
  const list=vocabText.split('\n'),V=new Map(list.map((w,i)=>[w,i]));
  const CLS=V.get('[CLS]'),SEP=V.get('[SEP]'),UNK=V.get('[UNK]');
  const isPunct=c=>{const n=c.codePointAt(0);return n>=33&&n<=47||n>=58&&n<=64||n>=91&&n<=96||n>=123&&n<=126||/\p{P}/u.test(c)};
  function basic(text){
    text=String(text||'').replace(/[\u0000�]|\p{Cc}/gu,c=>/[\t\n\r]/.test(c)?' ':'');
    text=text.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu,'');
    text=text.replace(/[一-鿿㐀-䶿]/g,c=>' '+c+' ');
    const out=[];for(const w of text.split(/\s+/)){if(!w)continue;let cur='';
      for(const c of w){if(isPunct(c)){if(cur)out.push(cur);out.push(c);cur=''}else cur+=c}if(cur)out.push(cur)}
    return out}
  function wordpiece(w){if(w.length>100)return[UNK];const ids=[];let s=0;
    while(s<w.length){let e=w.length,id=null;while(s<e){const sub=(s>0?'##':'')+w.slice(s,e);if(V.has(sub)){id=V.get(sub);break}e--}
      if(id===null)return[UNK];ids.push(id);s=e}return ids}
  return function encode(text){const ids=[CLS];for(const w of basic(text)){for(const id of wordpiece(w)){if(ids.length>=MAXLEN-1)break;ids.push(id)}}ids.push(SEP);return ids}}

/* mean pooling over real tokens, then unit length */
function pool(data,dims,n,mask){const out=new Float32Array(dims);let cnt=0;
  for(let t=0;t<n;t++){if(!mask[t])continue;cnt++;for(let d=0;d<dims;d++)out[d]+=data[t*dims+d]}
  let s=0;for(let d=0;d<dims;d++){out[d]/=cnt;s+=out[d]*out[d]}s=Math.sqrt(s)||1;for(let d=0;d<dims;d++)out[d]/=s;return out}

function makeEmbedder(ort,session,encode){
  return async function embed(text){const ids=encode(text),n=ids.length;
    const T=(a)=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),[1,n]);
    const feeds={input_ids:T(ids),attention_mask:T(ids.map(()=>1))};
    if(session.inputNames.includes('token_type_ids'))feeds.token_type_ids=T(ids.map(()=>0));
    const r=await session.run(feeds);const o=r.last_hidden_state||r[session.outputNames[0]];
    return pool(o.data,o.dims[2],n,ids.map(()=>1))}}

/* the texts each guide is matched against: its title, its other names and what its words mean */
function cardTexts(c){const t=[c.t];
  const aka=(c.aka||[]).filter(a=>/[a-z]{3}/i.test(a)&&!/[=^√]/.test(a));
  if(aka.length)t.push(c.t+': '+aka.join(', '));
  for(const a of aka)if(a.split(' ').length>=2)t.push(a);
  for(const q of c.ask||[])t.push(q);
  for(const [w,d] of c.words||[])t.push(`${w}: ${d}`);
  return [...new Set(t)].slice(0,14)}

/* int8 vector packing for embeddings.json */
const b64=u=>{let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return (typeof btoa!=='undefined'?btoa(s):Buffer.from(u).toString('base64'))};
const unb64=s=>{const b=typeof atob!=='undefined'?atob(s):Buffer.from(s,'base64').toString('binary');const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
function pack(vecs){const dims=vecs[0].length,u=new Int8Array(vecs.length*dims);vecs.forEach((v,i)=>v.forEach((x,d)=>u[i*dims+d]=Math.max(-127,Math.min(127,Math.round(x*127)))));return b64(new Uint8Array(u.buffer))}
function unpack(s,dims){const i8=new Int8Array(unb64(s).buffer),n=i8.length/dims,out=[];for(let i=0;i<n;i++){const v=new Float32Array(dims);let q=0;for(let d=0;d<dims;d++){v[d]=i8[i*dims+d]/127;q+=v[d]*v[d]}q=Math.sqrt(q)||1;for(let d=0;d<dims;d++)v[d]/=q;out.push(v)}return out}
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};

/* a fingerprint of the guide texts, so a stale embeddings.json is noticed */
function fingerprint(cards){let h=2166136261;const s=cards.map(c=>c.id+'|'+cardTexts(c).join('|')).join('\n');for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)}

/* ---------- browser loader ---------- */
const S={state:'off',err:'',embed:null,vecs:null,owner:null,cache:new Map(),listeners:new Set()};
const base=(()=>{try{const s=G.document&&[...G.document.scripts].find(x=>/math\/semantic\.js/.test(x.src));return s?s.src.replace(/semantic\.js.*$/,''):'math/'}catch(e){return 'math/'}})();
function setState(st,err){S.state=st;S.err=err||'';S.listeners.forEach(f=>{try{f(st)}catch(e){}})}
function loadScript(src){return new Promise((res,rej)=>{const s=G.document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Could not load '+src));G.document.head.append(s)})}
let starting=null;
function start(){if(starting)return starting;setState('loading');
  starting=(async()=>{
    if(typeof WebAssembly!=='object')throw new Error('This browser cannot run the search model.');
    const [vocab,emb]=await Promise.all([fetch(base+'ai/vocab.txt').then(r=>{if(!r.ok)throw new Error('vocab '+r.status);return r.text()}),fetch(base+'embeddings.json').then(r=>{if(!r.ok)throw new Error('embeddings '+r.status);return r.json()})]);
    if(!G.ort)await loadScript(base+'ai/ort.wasm.min.js');
    const ort=G.ort;ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=base+'ai/';
    const session=await ort.InferenceSession.create(base+'ai/model.onnx',{executionProviders:['wasm'],graphOptimizationLevel:'all'});
    S.embed=makeEmbedder(ort,session,makeTokenizer(vocab));
    S.vecs=unpack(emb.v,emb.dims);S.owner=emb.owner;S.fp=emb.fp;
    await S.embed('warm up');setState('ready')})().catch(e=>{starting=null;setState('error',e.message||String(e));throw e});
  return starting}

/* best match per guide for a query: [{id, sim}] sorted, highest first */
async function rank(q){if(S.state!=='ready')return null;const key=q.trim().toLowerCase();
  let v=S.cache.get(key);if(!v){v=await S.embed(key);S.cache.set(key,v);if(S.cache.size>200)S.cache.delete(S.cache.keys().next().value)}
  const best=new Map();S.vecs.forEach((cv,i)=>{const id=S.owner[i],s=dot(v,cv);if(!(best.get(id)>=s))best.set(id,s)});
  return [...best.entries()].map(([id,sim])=>({id,sim})).sort((a,b)=>b.sim-a.sim)}

M.sem={start,rank,get state(){return S.state},get error(){return S.err},on(f){S.listeners.add(f);return()=>S.listeners.delete(f)},
  makeTokenizer,makeEmbedder,cardTexts,pack,unpack,fingerprint,dot,MAXLEN};
})(typeof window!=='undefined'?window:globalThis);
