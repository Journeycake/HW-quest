// Builds the offline dictionary and thesaurus for Homework help > English.
//   dict/school.js      built in: our own kid-friendly meanings for school words (tools/dict/school*.js), checked against WordNet
//   dict/full/<a-z,_>.json  optional download: every WordNet 3.1 word and phrase (meanings, an example, synonyms, opposites)
//   dict/full/words.json    the single words, for spelling suggestions
//   dict/pack.json      the download's file list, sizes and version (same shape as geo/pack.json)
// WordNet data: `npm pack wordnet-db@3.1.14` (MIT wrapper around Princeton's WordNet 3.1), unpack, then
//   node tools/build-dict.js <path to package/dict>
// Senses that WordNet tags as slang, disparaging, obscene or an ethnic slur, or whose meaning says offensive/vulgar/obscene, are left out.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),WN=process.argv[2]||process.env.WORDNET_DIR;
if(!WN||!fs.existsSync(path.join(WN,'data.noun'))){console.error('usage: node tools/build-dict.js <wordnet dict dir>');process.exit(1)}
const POS={n:'noun',v:'verb',a:'adj',s:'adj',r:'adv'};
const BADU=new Set(['07171981','06730109','07139048','06731706']); // usage domains: slang, disparagement, obscenity, ethnic slur
const BADG=/\b(offensive|vulgar|obscene|derogatory|disparaging|slur|profane|obscenely|expletives?|slang)\b|coarse (term|word)|sexual intercourse|subnormal intelligence/i;
// words left out of the download entirely (and out of synonym lists); ROT13 so the list itself isn't plain text
const rot=x=>x.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97));
const BLOCK=new Set('shpx fuvg ovgpu phag avttre avttn snt snttbg qvpx fyhg juber onfgneq penc gjng fcvp fcvpx puvax xvxr jrgonpx nff nffubyr nefr nefrubyr zbgureshpxre shpxre fuvgurnq ohyyfuvg qvpxurnq chffl gvg gvgf gvggl obbo obbof wvmm phz qvyqb cbea cbeab ubeal oybjwbo unaqwbo jnax jnaxre obyybpxf enturnq tbbx wnc jbc qntb ornare pbba qnexl qnexvr wvtnobb ulzvr lvq cnxv gbjryurnq fcnfgvp fcnm genaal furznyr ubbxre cvzc fxnax cvff cvffrq qlxr ubzb pbpx wrex-bss wnpx-bss gbffre abbxvr abbxl funt funttvat ohttre ohttrel xabpxre xabpxref'.split(' ').map(rot));
const norm=w=>w.toLowerCase().replace(/_/g,' ');
const syn=Object.create(null);let skipped=0;
for(const f of ['noun','verb','adj','adv'])for(const line of fs.readFileSync(path.join(WN,'data.'+f),'utf8').split('\n')){
  if(!line||line[0]===' ')continue;const bar=line.indexOf(' | '),head=bar<0?line:line.slice(0,bar),gloss=bar<0?'':line.slice(bar+3).trim();
  const t=head.trim().split(' '),off=t[0],pos=t[2],wc=parseInt(t[3],16),words=[];let i=4;
  for(let k=0;k<wc;k++){words.push(t[i].replace(/\(.*\)$/,''));i+=2}
  const pc=+t[i++],ptr=[];for(let k=0;k<pc;k++){ptr.push({s:t[i],o:t[i+1],p:t[i+2],st:t[i+3]});i+=4}
  const bad=ptr.some(p=>p.s===';u'&&BADU.has(p.o))||BADG.test(gloss);
  const def=gloss.split(/;\s*"/)[0].replace(/[;\s]+$/,'').trim(),ex=(gloss.match(/"[^"]+"/g)||[]).map(x=>x.slice(1,-1));
  syn[pos+off]={pos,words,def,ex,ptr,bad};if(bad)skipped++}
const lookup=(p,o)=>syn[(p==='s'?'a':p)+o]||syn['s'+o]||syn[p+o];
// sense order from the index files (most used first); parts of speech ordered by how often the word is tagged
const order=Object.create(null);
for(const [f,p] of [['noun','n'],['verb','v'],['adj','a'],['adv','r']])for(const line of fs.readFileSync(path.join(WN,'index.'+f),'utf8').split('\n')){
  if(!line||line[0]===' ')continue;const t=line.trim().split(' '),lem=norm(t[0]),sc=+t[2],pc=+t[3],tag=+t[5+pc],offs=t.slice(6+pc,6+pc+sc);
  (order[lem]=order[lem]||[]).push({p,tag,offs})}
const full=Object.create(null);
for(const [lem,list] of Object.entries(order)){
  if(BLOCK.has(lem)||lem.split(/[ -]/).some(p=>BLOCK.has(p)))continue;
  list.sort((a,b)=>b.tag-a.tag);const out=[];
  for(const {p,offs} of list)for(const o of offs){const s=syn[p+o]||(p==='a'?syn['s'+o]:null);if(!s||s.bad)continue;
    const wi=s.words.findIndex(w=>norm(w)===lem);
    const syns=[...new Set(s.words.filter((w,j)=>j!==wi).map(norm))].filter(w=>!BLOCK.has(w)).slice(0,6);
    const ants=[...new Set(s.ptr.filter(q=>q.s==='!'&&(wi<0||parseInt(q.st.slice(0,2),16)===wi+1)).map(q=>{const x=lookup(q.p,q.o);return x?norm(x.words[parseInt(q.st.slice(2),16)-1]||''):''}).filter(w=>w&&!BLOCK.has(w)))];
    out.push([POS[s.pos],s.def,s.ex[0]||'',syns,ants])}
  if(out.length)full[lem]=out}
// built-in school words
const school=[...require('./dict/school1.js'),...require('./dict/school2.js'),...require('./dict/school3.js')];const errs=[],seen=new Set();
const wnPos={noun:'n',verb:'v',adj:'a',adv:'r'},OWN=new Set(['conj','prep','pron','det','contr','helper','vform','qword']); // OWN: little words WordNet doesn't cover
for(const e of school){const [w,pos,band,m,x,s,o]=e,id=w.toLowerCase();
  if(seen.has(id))errs.push('duplicate '+w);seen.add(id);
  if(!wnPos[pos]&&!OWN.has(pos))errs.push(w+': bad part of speech '+pos);if(![2,5,8,12].includes(band))errs.push(w+': bad band');
  if(!/^[A-Z"].*[.!?]\)?$/.test(m)||m.length>140)errs.push(w+': meaning must be one or two short sentences');
  if(!x||!/[.!?"]$/.test(x)||x.length>140)errs.push(w+': needs a short example sentence');
  if(!/ /.test(id)&&!OWN.has(pos)&&!(order[id]||[]).some(r=>r.p===wnPos[pos]))errs.push(w+': not in WordNet as a '+pos); // phrases like "main idea" may be ours alone
  for(const y of [...s,...o])if(!full[y.toLowerCase()]&&!school.some(z=>z[0]===y))errs.push(w+': synonym/opposite "'+y+'" is not a dictionary word');
  for(const y of s)if(o.includes(y))errs.push(w+': "'+y+'" is both a synonym and an opposite')}
if(errs.length){console.error(errs.join('\n'));process.exit(1)}
school.sort((a,b)=>a[0].localeCompare(b[0]));
const sv=crypto.createHash('sha256').update(JSON.stringify(school)).digest('hex').slice(0,10);
fs.writeFileSync(path.join(root,'dict/school.js'),'/* Built by tools/build-dict.js from tools/dict/school*.js. [word, part of speech, band (2 = K–2, 5 = 3–5, 8 = 6–8, 12 = 9–12), meaning, example, synonyms, opposites] */\nwindow.DICTS='+JSON.stringify({v:sv,W:school})+';\n');
// full download, split by first letter so a lookup loads one file
fs.rmSync(path.join(root,'dict/full'),{recursive:true,force:true});fs.mkdirSync(path.join(root,'dict/full'),{recursive:true});
const by={};for(const k of Object.keys(full).sort()){const c=/^[a-z]/.test(k)?k[0]:'_';(by[c]=by[c]||Object.create(null))[k]=full[k]}
for(const [c,o] of Object.entries(by))fs.writeFileSync(path.join(root,`dict/full/${c}.json`),JSON.stringify(o));
const words=Object.keys(full).filter(k=>/^[a-z][a-z'-]*$/.test(k)).sort();
fs.writeFileSync(path.join(root,'dict/full/words.json'),JSON.stringify(words));
fs.copyFileSync(path.join(WN,'..','LICENSE'),path.join(root,'dict/WORDNET-LICENSE.txt'));
const files=fs.readdirSync(path.join(root,'dict/full')).sort().map(f=>'dict/full/'+f);
const h=crypto.createHash('sha256');let bytes=0;
const list=files.map(u=>{const b=fs.readFileSync(path.join(root,u));h.update(u+'\0').update(b);bytes+=b.length;return {u,b:b.length}});
fs.writeFileSync(path.join(root,'dict/pack.json'),JSON.stringify({v:h.digest('hex').slice(0,12),bytes,files:list})+'\n');
console.log(`school words: ${school.length} (${[2,5,8,12].map(b=>school.filter(e=>e[2]===b).length).join('/')} by band) · full: ${Object.keys(full).length} entries, ${words.length} single words, ${(bytes/1048576).toFixed(1)} MB in ${list.length} files · ${skipped} senses left out as offensive or slang`);
