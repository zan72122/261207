"""MakeHuman CC0 ベースメッシュ + モーフ + ポーズ(LBS) + Catmull-Clark 細分"""
import numpy as np, json, os
from geolib import nrm, rotm
MH=os.environ.get('MH_DATA','/home/user/makehumancommunity/makehuman/makehuman/data')
ASSET=os.path.join(os.path.dirname(os.path.abspath(__file__)),'assets','makehuman_subset.npz')
_A=np.load(ASSET,allow_pickle=False) if os.path.exists(ASSET) and not os.environ.get('MH_RAW') else None   # 使う分だけ抜き出した CC0 データ(同梱)
def load_obj():
    if _A is not None:
        g=json.loads(str(_A['groups']));return _A['V'].astype(float),_A['T'].astype(float),{k:(_A['F%d'%i],_A['FT%d'%i]) for i,k in enumerate(g)}
    V=[];T=[];G={};g=None
    for l in open(MH+'/3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): T.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g=l.split()[1]; G.setdefault(g,[])
        elif l.startswith('f '): G[g].append([[int(y) for y in x.split('/')[:2]] for x in l.split()[1:]])
    out={k:(np.array([[c[0]-1 for c in f] for f in v]),np.array([[c[1]-1 for c in f] for f in v])) for k,v in G.items()}
    return np.array(V),np.array(T),out
_cache={}
def target(p):
    if p not in _cache and _A is not None:
        t=json.loads(str(_A['targets']))
        if p not in t: raise KeyError('同梱データに無いモーフ '+p+' (MH_RAW=1 と MH_DATA で原本から読む)')
        i=t.index(p);_cache[p]=(_A['ti%d'%i].astype(int),_A['td%d'%i].astype(float))
    if p not in _cache:
        r=[l.split() for l in open(f'{MH}/targets/{p}.target') if l.strip() and l[0]!='#'];_cache[p]=(np.array([int(x[0]) for x in r],int),np.array([[float(y) for y in x[1:4]] for x in r],float).reshape(-1,3))
    return _cache[p]
def add(V,p,w):
    if w==0: return
    i,d=target(p); V[i]+=d*w
def mag(p,n):
    i,d=target(p); m=np.zeros(n); m[i]=np.linalg.norm(d,axis=1); return m/max(1e-9,m.max())
def subdivide(P,F,UV=None,FT=None,A=None,n=1):
    """四角形メッシュの Catmull-Clark。UV は面コーナー線形、A は頂点属性(線形)"""
    for _ in range(n):
        nv=len(P);nf=len(F);e=np.sort(np.stack([F,np.roll(F,-1,1)],-1).reshape(-1,2),1);ue,inv,cnt=np.unique(e,axis=0,return_inverse=True,return_counts=True);inv=inv.ravel();fe=inv.reshape(nf,4);ne=len(ue)
        fp=P[F].mean(1);es=np.zeros((ne,3));np.add.at(es,inv,np.repeat(fp,4,0));em=P[ue].mean(1);bd=cnt!=2;ep=np.where(bd[:,None],em,(em*2+es)/4)
        val=np.zeros(nv);np.add.at(val,F.ravel(),1);Q=np.zeros((nv,3));np.add.at(Q,F.ravel(),np.repeat(fp,4,0));Q/=np.maximum(val,1)[:,None];R=np.zeros((nv,3));ec=np.zeros(nv)
        for k in (0,1): np.add.at(R,ue[:,k],em);np.add.at(ec,ue[:,k],1)
        R/=np.maximum(ec,1)[:,None];nvp=(Q+2*R+(val[:,None]-3)*P)/np.maximum(val,1)[:,None]
        bv=np.zeros(nv,bool);bs=np.zeros((nv,3));bc=np.zeros(nv);be=ue[bd]
        for k in (0,1): bv[be[:,k]]=True;np.add.at(bs,be[:,k],P[be[:,1-k]]);np.add.at(bc,be[:,k],1)
        nvp[bv]=(P[bv]*6+bs[bv]*(2/np.maximum(bc[bv],1))[:,None])/8; nvp[val==0]=P[val==0]
        if A is not None: A=np.concatenate([A,A[ue].mean(1),A[F].mean(1)])
        P=np.concatenate([nvp,ep,fp]);a=F;b=nv+fe;c=np.broadcast_to((nv+ne+np.arange(nf))[:,None],(nf,4));d=nv+np.roll(fe,1,1);NF=np.stack([a,b,c,d],-1).reshape(-1,4)
        if UV is not None:
            q=UV[FT] if FT is not None else UV; m=q.mean(1,keepdims=True).repeat(4,1);r=(q+np.roll(q,-1,1))/2;UV=np.stack([q,r,m,np.roll(r,1,1)],2).reshape(-1,4,2);FT=None
        F=NF
    return P,F,UV,A
class Body:
    def __init__(s,morphs,scale=0.1):
        s.V,s.T,s.G=load_obj();s.V=s.V.copy();s.V0=s.V.copy();s.scale=scale
        for p,w in morphs: add(s.V,p,w)
        if _A is not None: sk=json.loads(str(_A['skel']));w=json.loads(str(_A['weights']))
        else: sk=json.load(open(MH+'/rigs/default.mhskel'));w=json.load(open(MH+'/rigs/default_weights.mhw'))['weights']
        s.bones=sk['bones'];s.joints=sk['joints'];s.w=w
        s.V*=scale; s.setground()
    def setground(s): y=s.V[s.G['body'][0].ravel()][:,1].min(); s.V[:,1]-=y
    def joint(s,n,V=None): V=s.V if V is None else V; return V[s.joints[n]].mean(0)
    def center(s,g,V=None): V=s.V if V is None else V; return V[np.unique(s.G[g][0])].mean(0)
    def pose(s,rot,V=None):
        """rot: {bone: 3x3} 静止姿勢の世界軸での回転。親から順に合成"""
        V=s.V if V is None else V; M={}
        def get(b):
            if b in M: return M[b]
            p=s.bones[b]['parent'];A=get(p) if p else np.eye(4);h=s.joint(s.bones[b]['head'],V);R=np.eye(4)
            if b in rot: R[:3,:3]=rot[b];R[:3,3]=h-rot[b]@h
            M[b]=A@R;return M[b]
        n=len(V);acc=np.zeros((n,4,4));W=np.zeros(n)
        for b,l in s.w.items():
            if b not in s.bones: continue
            a=np.array(l);i=a[:,0].astype(int);np.add.at(acc,i,a[:,1][:,None,None]*get(b)[None]);np.add.at(W,i,a[:,1])
        z=W<1e-6;acc[z]=np.eye(4);W[z]=1;acc/=W[:,None,None];s.M=M
        return np.einsum('nij,nj->ni',acc,np.column_stack([V,np.ones(n)]))[:,:3]
