"""MakeHuman (CC0) 素体の読み込み・ターゲット適用・Catmull-Clark 細分化（線形作用素として構築）"""
import gzip, json, re, os
import numpy as np, scipy.sparse as sp
V=os.path.join(os.path.dirname(__file__),'..','vendor','makehuman')
def load_base():
    v=[];groups={};g=None
    with gzip.open(f'{V}/base.obj.gz','rt') as f:
        for l in f:
            if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
            elif l.startswith('g '): g=l.split()[1]
            elif l.startswith('f '):
                groups.setdefault(g,[]).append([int(t.split('/')[0])-1 for t in l.split()[1:]])
    return np.array(v),{k:np.array([q if len(q)==4 else q+[q[-1]] for q in fs]) for k,fs in groups.items()}
def target(name,n=19158):
    p=f'{V}/targets/{name}.target.gz'
    if not os.path.exists(p): p=f'{V}/faceunits/{name}.target.gz'
    d=np.zeros((n,3))
    with gzip.open(p,'rt') as f:
        for l in f:
            if l.startswith('#') or not l.strip(): continue
            a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
    return d
def weights():
    w=json.load(gzip.open(f'{V}/weights.game_engine.json.gz'))['weights']
    r=json.load(gzip.open(f'{V}/rig.game_engine.json.gz')); r=r.get('bones',r)
    return w,r
def cc_operator(quads,n):
    """1段の Catmull-Clark を疎行列 S（新頂点×旧頂点）と新しい四角形で返す"""
    F=len(quads); e={}
    ef=[];edges=[]
    for fi,q in enumerate(quads):
        for k in range(4):
            a,b=q[k],q[(k+1)%4]; key=(a,b) if a<b else (b,a)
            i=e.get(key)
            if i is None: i=e[key]=len(edges); edges.append(key); ef.append([])
            ef[i].append(fi)
    E=len(edges); ed=np.array(edges)
    # face points
    FP=sp.csr_matrix((np.full(F*4,.25),(np.repeat(np.arange(F),4),quads.ravel())),shape=(F,n))
    # edge points
    nb=np.array([len(x) for x in ef]); bd=nb!=2
    rows=[];cols=[];vals=[]
    EM=sp.csr_matrix((np.full(E*2,.5),(np.repeat(np.arange(E),2),ed.ravel())),shape=(E,n))
    efr=[];efc=[]
    for i,x in enumerate(ef):
        if len(x)==2: efr+=[i,i];efc+=x
    EF=sp.csr_matrix((np.full(len(efr),.5),(efr,efc)),shape=(E,F))
    D=sp.diags(np.where(bd,1.0,0.5)); EP=D@EM+0.5*(EF@FP)
    # vertex points
    used=np.zeros(n,bool); used[quads.ravel()]=True
    val=np.zeros(n); np.add.at(val,ed.ravel(),1)
    isb=np.zeros(n,bool); isb[ed[bd].ravel()]=True
    vf=sp.csr_matrix((np.ones(F*4),(quads.ravel(),np.repeat(np.arange(F),4))),shape=(n,F))
    nf=np.maximum(np.asarray(vf.sum(1)).ravel(),1)
    ve=sp.csr_matrix((np.ones(E*2),(ed.ravel(),np.repeat(np.arange(E),2))),shape=(n,E))
    m=np.maximum(val,1)
    inn=(~isb)&used
    VP=sp.diags(np.where(inn,1/(m*nf),0))@(vf@FP)+sp.diags(np.where(inn,2/(m*m),0))@(ve@EM)+sp.diags(np.where(inn,(m-3)/m,0))
    be=np.where(bd)[0]; bE=sp.csr_matrix((np.ones(len(be)*2),(ed[be].ravel(),np.repeat(be,2))),shape=(n,E))
    nbv=np.maximum(np.asarray(bE.sum(1)).ravel(),1)
    VP=VP+sp.diags(np.where(isb,.5/nbv,0))@(bE@EM)+sp.diags(np.where(isb,.5,0))+sp.diags(np.where(~used,1.0,0))
    S=sp.vstack([VP,EP,FP]).tocsr()
    nq=[]
    for fi,q in enumerate(quads):
        ei=[n+e[(min(q[k],q[(k+1)%4]),max(q[k],q[(k+1)%4]))] for k in range(4)]
        f=n+E+fi
        for k in range(4): nq.append([q[k],ei[k],f,ei[k-1]])
    return S,np.array(nq)
def compact(quads,n):
    u=np.unique(quads); m=-np.ones(n,int); m[u]=np.arange(len(u))
    return u,m[quads]
def normals(v,quads):
    a,b,c,d=(v[quads[:,i]] for i in range(4))
    fn=np.cross(c-a,d-b); n=np.zeros_like(v)
    for i in range(4): np.add.at(n,quads[:,i],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
