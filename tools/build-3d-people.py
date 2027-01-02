# Makes grills/3d/people.bin and its pictures from MakeHuman's base body, clothes, hair and skins (CC0).
# Needs: Python with bpy (Blender as a module), numpy and pillow; the npm package makehuman-data 0.0.2; the PyPI package makehuman 1.3.2.
#   python -I tools/build-3d-people.py <makehuman-data/public/data> <makehuman/data/targets.npz> <out folder>
import sys,json,os,struct
import numpy as np,bpy
from PIL import Image,ImageDraw,ImageFilter
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SRC,NPZ,OUT=sys.argv[1:4];os.makedirs(OUT,exist_ok=True)
Z=np.load(NPZ);J=lambda p:json.load(open(os.path.join(SRC,p)))
base=J('models/human_full_size.json');B0=np.array(base['vertices'],float).reshape(-1,3);N=len(B0);UV=np.array(base['uvs'][0]).reshape(-1,2)
def faces(d):
    f=d['faces'];i=0;out=[];nu=len(d['uvs'])
    while i<len(f):
        t=f[i];i+=1;n=4 if t&1 else 3;v=f[i:i+n];i+=n;m=0;uv=None
        if t&2:m=f[i];i+=1
        if t&4:i+=1
        if t&8:uv=f[i:i+n];i+=n*nu
        if t&16:i+=1
        if t&32:i+=n
        if t&64:i+=1
        if t&128:i+=n
        out.append((v,uv,m))
    return out
BF=[f for f in faces(base) if base['materials'][f[2]]['DbgName']=='body']
def target(n,k=1.0):
    d=np.zeros((N,3));i=Z[f'targets/macrodetails/{n}.index'];v=Z[f'targets/macrodetails/{n}.vector'];d[i]=v*(k/1000);return d
# ---- our own small skeleton: every MakeHuman bone goes to one of these
BONES=['hips','spine','chest','neck','head']+[b+s for s in 'LR' for b in('clav','arm','fore','hand','finger','thumb','thigh','shin','foot')]
def mine(n):
    s=n[-1] if n.endswith(('.L','.R')) else '';q=n.split('.')[0]
    for a,b in (('finger1','thumb'),('finger','finger'),('metacarpal','hand'),('wrist','hand'),('lowerarm','fore'),('upperarm','arm'),('shoulder','clav'),('clavicle','clav'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe','foot')):
        if q.startswith(a): return b+s
    if q in('root','spine05') or q.startswith('pelvis'): return 'hips'
    if q in('spine04','spine03'): return 'spine'
    if q in('spine02','spine01') or q.startswith('breast'): return 'chest'
    return 'neck' if q.startswith('neck') else 'head'
def parents(bs): # '____head' bones are only offsets
    return [BONES.index(mine(b['name'].replace('____head',''))) for b in bs]
MAP=parents(base['bones'])
def weights(d):
    n=len(d['vertices'])//3;W=np.zeros((n,len(BONES)));I=np.array(d['skinIndices']).reshape(n,-1);S=np.array(d['skinWeights'],float).reshape(n,-1)
    for k in range(I.shape[1]): np.add.at(W,(np.arange(n),np.array(MAP)[I[:,k]]),S[:,k])
    return W/np.maximum(W.sum(1,keepdims=True),1e-6)
BW=weights(base)
JP=base['metadata']['joint_pos_idxs'] if 'joint_pos_idxs' in base['metadata'] else base['joint_pos_idxs']
AT={'spine':'spine04','chest':'spine02','neck':'neck01','head':'head','clav':'clavicle','arm':'upperarm01','fore':'lowerarm01','hand':'wrist','finger':'finger3-1','thumb':'finger1-2','thigh':'upperleg01','shin':'lowerleg01','foot':'foot'}
def joints(V):
    out=[]
    for b in BONES:
        if b=='hips': out.append((V[JP['upperleg01.L____head']].mean(0)+V[JP['upperleg01.R____head']].mean(0))/2);continue
        s='.'+b[-1] if b[-1] in 'LR' else '';k=b[:-1] if s else b;out.append(V[JP[AT[k]+s+'____head']].mean(0))
    return np.array(out)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def free(n,k):
    d=np.zeros((N,3));d[Z[f'targets/{n}.index']]=Z[f'targets/{n}.vector']*(k/1000);return d
def body(sex,race='caucasian',age='young'):
    V=B0+target(f'caucasian-{sex}-young')+target(f'universal-{sex}-young-averagemuscle-averageweight')
    if (race,age)!=('caucasian','young'): # only the face changes, so every hat and haircut still fits
        d=target(f'{race}-{sex}-{age}')-target(f'caucasian-{sex}-young');hy,hz=V[JP['head____head']].mean(0)[1:];m=smooth(-.9,.1,V[:,1]-hy)*(1-smooth(1.3,2.0,V[:,1]-hy))*smooth(.2,.9,V[:,2]-hz);d=d-(d*m[:,None]).sum(0)/m.sum();V=V+d*m[:,None]
    return V+free('mouth/mouth-angles-up',.9)+free('eyebrows/eyebrows-angle-up',.5)+free('eyebrows/eyebrows-trans-up',.35)
def fit(d,V):
    R=np.array(d['ref_vIdxs']);W=np.array(d['weights'],float);O=np.array(d['offsets'],float)
    return (V[R]*W[:,:,None]).sum(1)+O
# ---- make lighter meshes in Blender
def reduce(V,F,W,tris,keep=None):
    return [reduce1(V,F,W,t,keep) for t in (tris,tris*.48)] if tris<9000 else [reduce1(V,F,W,tris,keep)]*2
def reduce1(V,F,W,tris,keep=None):
    me=bpy.data.meshes.new('m');used=sorted({a for v,_,_ in F for a in v});ix={a:i for i,a in enumerate(used)}
    me.from_pydata([tuple(V[a]) for a in used],[],[[ix[a] for a in v] for v,_,_ in F]);uv=me.uv_layers.new(name='u');k=0
    for _,q,_ in F:
        for a in q: uv.data[k].uv=q_uv[a];k+=1
    o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o)
    for b in BONES: o.vertex_groups.new(name=b)
    for a in used:
        for j in np.nonzero(W[a]>.004)[0]: o.vertex_groups[int(j)].add([ix[a]],float(W[a,j]),'REPLACE')
    if keep is not None:
        g=o.vertex_groups.new(name='keep')
        for a in used: g.add([ix[a]],float(keep[a]),'REPLACE')
    bpy.context.view_layer.objects.active=o
    n=sum(len(v)-2 for v,_,_ in F)
    t=o.modifiers.new('t','TRIANGULATE')
    if tris<n:
        m=o.modifiers.new('d','DECIMATE');m.ratio=tris/n
        if keep is not None:m.vertex_group='keep';m.invert_vertex_group=True;m.vertex_group_factor=1.5
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    P=np.array([v.co[:] for v in e.vertices]);VN=np.array([v.normal[:] for v in e.vertices]);WW=np.zeros((len(P),len(BONES)))
    for v in e.vertices:
        for g in v.groups:
            if g.group<len(BONES): WW[v.index,g.group]=g.weight
    U=e.uv_layers[0].data;key={};idx=[];pos=[];nor=[];uvs=[];w=[]
    for p in e.polygons:
        for l in p.loop_indices:
            a=e.loops[l].vertex_index;q=(a,round(U[l].uv[0],4),round(U[l].uv[1],4))
            if q not in key: key[q]=len(pos);pos.append(P[a]);nor.append(VN[a]);uvs.append(q[1:]);w.append(WW[a])
            idx.append(key[q])
    bpy.data.objects.remove(o);bpy.data.meshes.remove(me)
    return np.array(pos),np.array(nor),np.array(uvs),np.array(w),np.array(idx)
blob=bytearray();head={'bones':BONES,'parts':{},'joints':{}}
def put(a): 
    while len(blob)%4: blob.append(0)
    o=len(blob);blob.extend(a.tobytes());return o
def store(name,m,floor,tuck=None):
    store1(name,m[0],floor,tuck)
    if m[1] is not m[0]: store1(name+'~',m[1],floor,tuck)
def store1(name,m,floor,tuck=None):
    P,No,U,W,I=m
    if tuck is not None: P=P-No*(.22*(1-smooth(tuck-.35,tuck+.1,P[:,1])))[:,None] # the chest stays under the shirt
    P=(P-[0,floor,0])*.1;top=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,top,1);none=w.sum(1)<=0
    if none.any(): print('   no weight on',none.sum(),P[none][:3]);w[none,0]=1;top[none]=[BONES.index('hips' if name[:5]!='arms-' else 'handL'),0,0,0]  # one stray wrist corner
    w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1)
    head['parts'][name]={'n':len(P),'t':len(I),'p':put(np.round(P*8000).astype('<i2')),'o':put(np.round(No/np.maximum(np.linalg.norm(No,axis=1,keepdims=True),1e-6)*127).astype('i1')),'u':put(np.round(np.clip(U,0,1)*65535).astype('<u2')),'b':put(top.astype('u1')),'w':put(q.astype('u1')),'i':put(I.astype('<u2'))}
    print(name,len(P),'verts',len(I)//3,'tris')
# ---- pictures
def pic(p): return Image.open(os.path.join(SRC,p))
def save(im,n): im.save(f'{OUT}/{n}.webp',quality=82,method=6)
OUTFITS={'m':{'tee':'male_casualsuit04','shirt':'male_casualsuit03','long':'male_casualsuit02','jacket':'male_casualsuit05'},'f':{'tee':'female_casualsuit01','shirt':'male_casualsuit03','long':'male_casualsuit02'}}
HAIR={'m':['short01','short02','short03','short04','afro01'],'f':['bob02','long01','ponytail01','Braid01','afro01','short03']}
def clothes_pics(name,key,p,F):
    par=list(range(len(p['vertices'])//3))
    def find(a):
        while par[a]!=a: par[a]=par[par[a]];a=par[a]
        return a
    for v,_,_ in F:
        for x in v[1:]: par[find(x)]=find(v[0])
    Y=np.array(p['vertices'],float).reshape(-1,3)[:,1];low={};
    for a in range(len(par)): low[find(a)]=min(low.get(find(a),9),Y[a])
    im=pic(f'proxies/clothes/{name}/textures/{name}_diffuse.png').convert('RGB').resize((512,512));A=np.asarray(im,float)/255;uv=np.array(p['uvs'][0]).reshape(-1,2);masks={'top':Image.new('L',(512,512)),'legs':Image.new('L',(512,512))}
    for v,q,_ in F: ImageDraw.Draw(masks['legs' if low[find(v[0])]<-5 else 'top']).polygon([(uv[a][0]*512,(1-uv[a][1])*512) for a in q],fill=255)
    for part,m in masks.items():
        m=m.filter(ImageFilter.MaxFilter(7));M=np.asarray(m)/255;L=A@[.3,.59,.11]
        if part=='top':
            if key in('tee','long'): # take the printed badge and the orange trim off
                blue=(A[...,2]>A[...,0]*1.5)&(A[...,2]>.35)&(M>0);bad=(M>0)&~blue;bad=np.asarray(Image.fromarray((bad*255).astype('u1')).filter(ImageFilter.MaxFilter(5)))>0;g=(~bad)&(M>0);num=np.where(g,L,0);den=g.astype(float);bl=lambda a:np.asarray(Image.fromarray(a.astype('f4')).resize((64,64),Image.BOX).filter(ImageFilter.BoxBlur(6)).resize((512,512),Image.BILINEAR)) if False else np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(22)),float)/255
                fill=bl(num)/np.maximum(bl(den),.02);rng=np.random.default_rng(3);L=np.where(bad,fill+rng.normal(0,.008,L.shape),L)
            L=L/max(1e-3,np.median(L[M>0]))*.78 if key in('tee','long') else .42+.58*np.clip(L/np.percentile(L[M>0],97),0,1)
        else: L=np.clip(L/np.percentile(L[M>0],96),0,1)
        L=np.clip(L,0,1);out=np.dstack([L*255]*3+[M*255]).astype('u1');save(Image.fromarray(out,'RGBA'),f'{key if part=="top" else "legs-"+key}-{"f" if name.startswith("f") else "m"}')
    if key=='shirt':
        ao=np.asarray(pic(f'proxies/clothes/{name}/textures/{name}_ao.png').convert('L').resize((512,512)),float)/255;M=np.asarray(masks['top'].filter(ImageFilter.MaxFilter(7)))/255;L=np.clip(.25+.75*ao,0,1);save(Image.fromarray(np.dstack([L*255]*3+[M*255]).astype('u1'),'RGBA'),'plain-m')
done=set()
for s,sex in (('m','male'),('f','female')):
    V=body(sex);q_uv=UV;jt=joints(V);hy=jt[BONES.index('head')][1]
    shoe=J('proxies/clothes/shoes01/shoes01.json');floor=fit(shoe,V)[:,1].min();head['joints'][s]=np.round((jt-[0,floor,0])*.1,4).tolist()
    # heads, down to the collar bone
    cy=jt[BONES.index('clavL')][1]-.55
    HF=[f for f in BF if all(V[a][1]>cy and abs(V[a][0])<1.75 for a in f[0])]
    for race,age,nm in (('caucasian','young','c'),('african','young','a'),('asian','young','e'),('caucasian','old','o')):
        H=body(sex,race,age);front=smooth(.4,1.1,H[:,2]-jt[4][2])*smooth(-.7,-.2,H[:,1]-hy)*(1-smooth(1.0,1.5,H[:,1]-hy));store(f'head-{s}-{nm}',reduce(H,HF,BW,2300,front),floor,jt[3][1]-.15)
        for part,path,tr in (('eyes','proxies/eyes/Low-Poly/Low-Poly.json',160),('brow','proxies/eyebrows/eyebrow00%d/eyebrow00%d.json'%((1,1) if s=='f' else (2,2)),60)):
            p=J(path);q_uv=np.array(p['uvs'][0]).reshape(-1,2);store(f'{part}-{s}-{nm}',reduce(fit(p,H),faces(p),np.tile(np.eye(len(BONES))[4],(len(p['vertices'])//3,1)),tr),floor)
        q_uv=UV
    for key,name in OUTFITS[s].items():
        p=J(f'proxies/clothes/{name}/{name}.json');F=faces(p);gone=np.array(p['metadata']['deleteVerts'],bool)
        if (name,key) not in done: done.add((name,key));clothes_pics(name,key,p,F)
        q_uv=np.array(p['uvs'][0]).reshape(-1,2);CV=fit(p,V);CW=weights(p);store(f'{key}-{s}',reduce(CV,F,CW,1900),floor)
        if key in('tee','shirt'):
            AF=[f for f in BF if all(abs(V[a][0])>1.5 and V[a][1]>jt[0][1]-4.5 and BW[a][[BONES.index(b+x) for b in('arm','fore','hand','finger','thumb') for x in 'LR']].sum()>.5 for a in f[0]) and not all(gone[a] for a in f[0])];q_uv=UV;store(f'arms-{key}-{s}',reduce(V,AF,BW,1100 if key=='tee' else 760),floor)
        if key=='shirt': # an apron that follows the clothes: a bib, then a skirt that hangs from the waist
            T=BVHTree.FromPolygons([tuple(x) for x in CV],[f[0] for f in F]);hip,ch=jt[0],jt[2];wy=hip[1]+1.1;rows=list(np.linspace(ch[1]+1.0,wy,7))+list(np.linspace(wy-.25,jt[BONES.index('shinL')][1]+.7,9));cols=13;P=[];W=[];U=[];hem=None
            for r,y in enumerate(rows):
                bib=y>wy+.01;wide=np.radians(38 if bib else 78);line=[]
                for c in range(cols):
                    a=(c/(cols-1)*2-1)*wide;d=Vector((np.sin(a),0,np.cos(a)));o=Vector((0,y,hip[2]-.1));h=T.ray_cast(o+d*6,-d,6);rad=(6-h[3]) if h[0] is not None else 0;line.append(rad)
                line=np.array(line);m=np.median(line[line>0]) if (line>0).any() else 1;line[(line<m*.5)|(line>m*1.35)]=m
                if y<hip[1]+.2: hem=line if hem is None else np.maximum(hem,line) if False else hem*1.012;line=np.maximum(hem,line)
                for c in range(cols):
                    a=(c/(cols-1)*2-1)*wide;x=np.sin(a);out=.16+(0 if bib else .13*min(1,(wy-y)/2.2));P.append([x*(line[c]+out*.7),y,hip[2]-.1+np.cos(a)*(line[c]+out)]);U.append((c/(cols-1),1-r/(len(rows)-1)));w=np.zeros(len(BONES))
                    if y>hip[1]+.3:
                        h=T.find_nearest(Vector(P[-1]));w=CW[F[h[2]][0][0]].copy();w[[BONES.index(b+z) for b in('arm','fore','hand','clav') for z in 'LR']]=0;w/=max(w.sum(),1e-6)
                    else:
                        k=smooth(hip[1]+.3,hip[1]-1.3,y)*.93;l=smooth(-.5,.5,x);w[0]=1-k;w[BONES.index('thighL')]=k*l;w[BONES.index('thighR')]=k*(1-l)
                    W.append(w)
            q_uv=np.array(U);FF=[]
            for r in range(len(rows)-1):
                for c in range(cols-1): a=r*cols+c;q=[a,a+cols,a+cols+1,a+1];FF.append((q,q,0))
            store(f'apron-{s}',reduce(np.array(P),FF,np.array(W),9999),floor)
    p=J('proxies/clothes/shoes01/shoes01.json');F=faces(p);q_uv=np.array(p['uvs'][0]).reshape(-1,2);store(f'shoes-{s}',reduce(fit(p,V),F,weights(p),520),floor)
    for h in HAIR[s]:
        p=J(f'proxies/hair/{h}/{h}.json');F=faces(p);q_uv=np.array(p['uvs'][0]).reshape(-1,2);store(f'{h.lower()}-{s}',reduce(fit(p,V),F,np.tile(np.eye(len(BONES))[4],(len(p['vertices'])//3,1)),1100),floor)
for h in sorted({x for v in HAIR.values() for x in v}):
    f=[x for x in os.listdir(f'{SRC}/proxies/hair/{h}/textures') if x.endswith('.png')][0];A=np.asarray(pic(f'proxies/hair/{h}/textures/{f}').convert('RGBA').resize((256,256)),float)/255;L=A[...,:3]@[.3,.59,.11];g=A[...,3]>.5;L=.3+.7*np.clip(L/np.percentile(L[g],95),0,1);save(Image.fromarray(np.dstack([L*255]*3+[A[...,3]*255]).astype('u1'),'RGBA'),h.lower())
for s,x in (('m','male'),('f','female')):
    for nm,who in (('c',f'young_caucasian_{x}'),('a',f'young_african_{x}'),('e',f'young_asian_{x}'),('o',f'old_caucasian_{x}')):
        fs=sorted(f for f in os.listdir(f'{SRC}/skins/{who}/textures') if f.endswith('.png') and 'suit' not in f);im=pic(f'skins/{who}/textures/{fs[0]}').convert('RGB').resize((512,512));im=Image.fromarray((255*(np.asarray(im)/255.)**(.72 if nm=='a' else .93)).astype('u1'));save(im,f'skin-{s}-{nm}');print(who,fs)
f=[x for x in os.listdir(f'{SRC}/proxies/clothes/shoes01/textures') if 'diffuse' in x][0];A=np.asarray(pic(f'proxies/clothes/shoes01/textures/{f}').convert('L').resize((256,256)),float)/255;save(Image.fromarray((np.clip(A/np.percentile(A,95),0,1)*255).astype('u1')).convert('RGB'),'shoes')
for n in('brown','blue','green'): save(pic(f'proxies/eyes/Low-Poly/textures/{n}_eye.png').convert('RGB').resize((128,128)),f'eye-{n}')
for k in ('001','002'):
    d=f'proxies/eyebrows/eyebrow{k}/textures';f=[x for x in os.listdir(f'{SRC}/{d}') if x.endswith('.png')][0];A=np.asarray(pic(f'{d}/{f}').convert('RGBA').resize((128,128)),float);A[...,:3]=255;save(Image.fromarray(A.astype('u1'),'RGBA'),'brow-'+('f' if k=='001' else 'm'))
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(f'{OUT}/people.bin','wb').write(struct.pack('<I',len(h))+h+bytes(blob));print('bytes',len(blob))
