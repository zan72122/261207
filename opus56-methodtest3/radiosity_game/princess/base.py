"""姫の土台：CC0 の基準人体（MakeHuman / MPFB2、PyPI の anny 0.6.2 に同梱）の寸法に、自分の顔立ちの台本を重ねる。
   ここでは 形・骨・重み・表情の変形量 を読み、細分して返す。"""
import numpy as np, json, gzip, os, sys, scipy.sparse as sp
D=os.environ.get('ANNY','/tmp/anny')+'/'
MP=D+'mpfb2/'
def load_obj():
    V=[];VT=[];F=[];FT=[];G=[];g=''
    for l in open(MP+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f '):
            a=[x.split('/') for x in l.split()[1:]];F.append([int(x[0])-1 for x in a]);FT.append([int(x[1])-1 if len(x)>1 and x[1] else 0 for x in a]);G.append(g)
    return np.array(V),np.array(VT),F,FT,np.array(G)
def tgt(path):
    f=gzip.open(path,'rt') if path.endswith('.gz') else open(path);i=[];d=[]
    for l in f:
        a=l.split()
        if len(a)==4 and not l.startswith('#'): i.append(int(a[0]));d.append([float(x) for x in a[1:]])
    return np.array(i,int),np.array(d).reshape(-1,3)
def add(V,name,w):
    i,d=tgt(MP+'targets/'+name+'.target.gz')
    if len(i): V[i]+=d*w
def unit(name,n):
    i,d=tgt(D+'faceunits01/targets/faceunits/'+name+'.target');o=np.zeros((n,3))
    if len(i): o[i]=d
    return o
# 顔立ちの台本：原版の姫と同じ顔（目だけわずかに大きく）。左右は同時に
FACE={
 'eyes/@-eye-scale-incr':1.02,'eyes/@-eye-height2-incr':.52,'eyes/@-eye-height1-incr':.22,'eyes/@-eye-height3-incr':.28,'eyes/@-eye-corner1-up':.24,'eyes/@-eye-eyefold-down':.18,'eyes/@-eye-eyefold-concave':.42,'eyes/@-eye-bag-decr':.62,
 'nose/nose-scale-horiz-decr':.42,'nose/nose-width3-decr':.36,'nose/nose-width2-decr':.22,'nose/nose-point-up':.28,'nose/nose-point-width-decr':.36,'nose/nose-volume-decr':.32,'nose/nose-scale-vert-decr':.22,'nose/nose-base-up':.12,'nose/nose-curve-concave':.14,'nose/nose-flaring-decr':.30,
 'mouth/mouth-upperlip-volume-decr':.10,'mouth/mouth-lowerlip-volume-decr':.18,'mouth/mouth-upperlip-height-decr':.12,'mouth/mouth-lowerlip-height-decr':.14,'mouth/mouth-cupidsbow-incr':.34,'mouth/mouth-scale-horiz-decr':.16,'mouth/mouth-angles-up':.42,'mouth/mouth-trans-up':.10,
 'chin/chin-width-decr':.52,'chin/chin-triangle':.28,'chin/chin-jaw-drop-decr':.20,'chin/chin-prominent-incr':.14,'chin/chin-height-decr':.16,'chin/chin-bones-decr':.30,
 'head/head-oval':.42,'head/head-scale-horiz-decr':.17,'head/head-fat-incr':.06,'head/head-age-decr':.14,
 'cheek/@-cheek-bones-incr':.30,'cheek/@-cheek-volume-incr':.18,'cheek/@-cheek-trans-up':.16,
 'eyebrows/eyebrows-trans-up':.28,'eyebrows/eyebrows-angle-up':.38,'forehead/forehead-trans-backward':.10,
 'neck/neck-scale-horiz-decr':.60,'neck/neck-scale-depth-decr':.45,'neck/neck-scale-vert-incr':.25,
 'ears/@-ear-scale-decr':.6,'ears/@-ear-wing-decr':.6,
 'hands/@-hand-fingers-diameter-decr':.45,'hands/@-hand-fingers-length-incr':.20,'hands/@-hand-scale-decr':.15,
 'arms/@-upperarm-fat-decr':.25,'arms/@-upperarm-shoulder-muscle-decr':.4,
}
MORPH=[ # 名前, 構成（表情の単位の足し合わせ）
 ('blinkL',{'eyeBlinkLeft':1.24}),('blinkR',{'eyeBlinkRight':1.24}),
 ('smile',{'mouthSmileLeft':.50,'mouthSmileRight':.50,'cheekSquintLeft':.42,'cheekSquintRight':.42,'mouthPressLeft':.12,'mouthPressRight':.12}),
 ('open',{'jawOpen':.42,'mouthLowerDownLeft':.12,'mouthLowerDownRight':.12}),('browUp',{'browInnerUp':1.05,'browOuterUpLeft':.30,'browOuterUpRight':.30}),
 ('squint',{'eyeSquintLeft':.6,'eyeSquintRight':.6}),('wide',{'eyeWideLeft':.7,'eyeWideRight':.7}),
 ('lookD',{'eyeLookDownLeft':1.,'eyeLookDownRight':1.}),('lookU',{'eyeLookUpLeft':1.,'eyeLookUpRight':1.}),('pucker',{'mouthPucker':.6,'mouthFunnel':.2}),
]
REST=dict(mouthSmileLeft=.37,mouthSmileRight=.35,cheekSquintLeft=.12,cheekSquintRight=.12,mouthDimpleLeft=.08,mouthDimpleRight=.08,browInnerUp=.0,mouthPressLeft=.30,mouthPressRight=.30,mouthShrugLower=.30)
def cc_matrix(F,n):
    """カトマル・クラーク細分の一段を行列で返す（形にも変形量にも同じ行列を掛けられる）"""
    F=np.array(F);nf=len(F);E={};ef=[]
    for f in F:
        for k in range(4):
            e=tuple(sorted((f[k],f[(k+1)%4])))
            if e not in E:E[e]=len(E)
    ne=len(E);ev=np.array(list(E));eF=[[] for _ in range(ne)];vF=[[] for _ in range(n)];vE=[[] for _ in range(n)]
    for i,f in enumerate(F):
        for k in range(4):
            eF[E[tuple(sorted((f[k],f[(k+1)%4])))]].append(i);vF[f[k]].append(i)
    for i,(a,b) in enumerate(ev):vE[a].append(i);vE[b].append(i)
    R=[];C=[];W=[]
    def put(r,c,w):R.append(r);C.append(c);W.append(w)
    # 面の点
    for i,f in enumerate(F):
        for v in f:put(n+ne+i,v,.25)
    for i,(a,b) in enumerate(ev):
        if len(eF[i])==2:
            put(n+i,a,.25);put(n+i,b,.25)
            for f in eF[i]:
                for v in F[f]:put(n+i,v,.0625)
        else:put(n+i,a,.5);put(n+i,b,.5)
    for v in range(n):
        if not vF[v]:put(v,v,1.);continue
        be=[e for e in vE[v] if len(eF[e])!=2]
        if be:
            put(v,v,.75)
            for e in be[:2]:a,b=ev[e];put(v,b if a==v else a,.125)
            continue
        m=len(vF[v])
        put(v,v,(m-3)/m+0.)
        for e in vE[v]:
            a,b=ev[e];put(v,a,.5*2/m/m);put(v,b,.5*2/m/m)
        for f in vF[v]:
            for u in F[f]:put(v,u,.25/m/m)
    M=sp.csr_matrix((W,(R,C)),shape=(n+ne+nf,n));Q=[]
    for i,f in enumerate(F):
        e=[E[tuple(sorted((f[k],f[(k+1)%4])))] for k in range(4)]
        for k in range(4):Q.append([f[k],n+e[k],n+ne+i,n+e[(k+3)%4]])
    return M,np.array(Q)
def build():
    V,VT,F,FT,G=load_obj();n=len(V);V0=V.copy()
    for r,w in(('caucasian',.55),('asian',.45)):add(V,f'macrodetails/{r}-female-young',w)
    for k,w in(('averageweight',.45),('minweight',.55)):
        add(V,f'macrodetails/universal-female-young-averagemuscle-{k}',w);add(V,f'macrodetails/proportions/female-young-averagemuscle-{k}-idealproportions',w)
    for k,w in FACE.items():
        for s in('lr' if '@' in k else 'x'):add(V,k.replace('@',s),w)
    for k in('nipple-point-decr','nipple-size-decr'):add(V,'breast/'+k,1.)
    U={}
    for m,c in MORPH:U[m]=sum(unit(k,n)*w for k,w in c.items())
    for k,w in REST.items():V+=unit(k,n)*w
    vg=json.load(open(MP+'mesh_metadata/basemesh_vertex_groups.json'));idx=lambda k:np.concatenate([np.arange(a,b+1) for a,b in vg[k]])
    rig=json.load(open(MP+'rigs/standard/rig.game_engine.json'));rig=rig.get('bones',rig)
    W=json.load(open(MP+'rigs/standard/weights.game_engine.json'))['weights']
    # 目をもう一回り大きく：目の中心からなめらかに広げる（鼻筋では 0 になる）
    for q in 'lr':
        e=V[idx(f'helper-{q}-eye')];c=(e.max(0)+e.min(0))/2;d=np.linalg.norm((V-c)*[1,1,.8],axis=1);t=np.clip((d-.17)/(.40-.17),0,1);w=1-t*t*(3-2*t);k=.25*w;V+=(V-c)*k[:,None]
        for m in U:U[m]=U[m]*(1+k)[:,None]
    # 鼻先の角をならす
    bf=np.array([f for f,g in zip(F,G) if g=='body']);tip=np.argmax(np.where(np.abs(V[:13380,0])<.05,V[:13380,2],-9)*(1+0*V[:13380,1]) if False else np.where((np.abs(V[:13380,0])<.05)&(V[:13380,1]>V[idx('helper-upper-teeth'),1].mean())&(V[:13380,1]<e[:,1].mean()),V[:13380,2],-9));nw=np.exp(-(np.linalg.norm(V[:13380]-V[tip],axis=1)/.17)**2)*.55
    A=sp.lil_matrix((13380,13380))
    for k in range(4):A[bf[:,k],bf[:,(k+1)%4]]=1;A[bf[:,(k+1)%4],bf[:,k]]=1
    A=A.tocsr();dg=np.maximum(np.asarray(A.sum(1)).ravel(),1)
    for _ in range(3):V[:13380]+=(A@V[:13380]/dg[:,None]-V[:13380])*nw[:,None]
    # 目のまわりの段差（たるみ・深い二重）をならす。瞼の縁は残す
    wr=np.zeros(13380);S1=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    for q in 'lr':
        e=V[idx(f'helper-{q}-eye')];c=(e.max(0)+e.min(0))/2;d=V[:13380]-c;rho=np.sqrt((d[:,0]/.20)**2+(d[:,1]/.105)**2)
        wr=np.maximum(wr,S1(1.02,1.40,rho)*(1-S1(2.6,3.6,rho))*np.where(d[:,1]<0,1.,.55)*(d[:,2]>-.35))
    for _ in range(26):V[:13380]+=(A@V[:13380]/dg[:,None]-V[:13380])*(wr*.6)[:,None]
    # 頬から鼻のわき、口もとの影もやわらげる
    nz=V[tip];d=V[:13380]-nz;wc=np.exp(-((np.abs(d[:,0])-.33)/.20)**2-((d[:,1]+.02)/.26)**2)*(d[:,2]>-.6)*.5
    for _ in range(10):V[:13380]+=(A@V[:13380]/dg[:,None]-V[:13380])*wc[:,None]
    # 鼻を少し小さく
    ncen=nz+np.array([0,.02,-.20]);wn=np.exp(-(np.linalg.norm((V[:13380]-ncen)*[1.2,.9,1],axis=1)/.26)**4);V[:13380]+=(V[:13380]-ncen)*(-.13*wn)[:,None]
    # 頭を少し大きく（やわらかい絵本の頭身）
    hj=V[idx('joint-head')].mean(0);hw=np.zeros(n)
    for i,w in W['head']:hw[i]=w
    for k in vg:
        if k.startswith(('helper-l-eye','helper-r-eye','helper-upper','helper-lower','helper-tongue','helper-hair','joint-head','joint-l-eye','joint-r-eye','joint-mouth','joint-jaw')):hw[idx(k)]=1
    hw[idx('joint-head')]=0;s=1.085;V+=(V-hj)*(s-1)*hw[:,None]
    for m in U:U[m]=U[m]*(1+(s-1)*hw[:,None])
    foot=V[idx('body'),1].min();V[:,1]-=foot;sc=1.655/V[idx('body'),1].max();V*=sc
    for m in U:U[m]*=sc
    def jp(d):
        if d['strategy']=='CUBE':return V[idx(d['cube_name'])].mean(0)
        if d['strategy'] in('MEAN','VERTEX'):return V[d.get('vertex_indices') or [d['vertex_index']]].mean(0)
        raise Exception(d['strategy'])
    bones=[];order=['Root']
    ch={}
    for b,v in rig.items():ch.setdefault(v['parent'],[]).append(b)
    i=0
    while i<len(order):order+=ch.get(order[i],[]);i+=1
    for b in order:v=rig[b];bones.append(dict(name=b,parent=order.index(v['parent']) if v['parent'] else -1,head=jp(v['head']),tail=jp(v['tail'])))
    WM=np.zeros((n,len(order)))
    for b,l in W.items():
        for i,w in l:WM[i,order.index(b)]=w
    return dict(V0=V0,V=V,VT=VT,F=F,FT=FT,G=G,U=U,bones=bones,W=WM,idx=idx,vg=vg,sc=sc,names=order)
if __name__=='__main__':
    b=build();V=b['V'];print('頂点',len(V),'面',len(b['F']),'背',V[b['idx']('body'),1].max());
    for k in b['bones'][:12]:print(k['name'],k['parent'],k['head'].round(3),k['tail'].round(3))
    print('目',V[b['idx']('helper-l-eye')].mean(0),V[b['idx']('helper-l-eye')].std(0))
