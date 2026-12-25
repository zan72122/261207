"""変換の共通部。B3 が書き出した build/*.pkl を読むだけで、元のファイルには書かない。
環境変数 B3 = B3 の写し(b3_mitsuba_harbor) / WORK = 途中結果の置き場"""
import os, sys, pickle, numpy as np
B3 = os.environ.get('B3', '/tmp/claude-0/s/223071242177/scratchpad/b3src/opus56-burn-wave1/b3_mitsuba_harbor')
WORK = os.environ.get('WORK', '/tmp/claude-0/s/223071242177/scratchpad/work'); os.makedirs(WORK, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, B3)
DISTRICTS = ['princess', 'street', 'town', 'harbor', 'farshore', 'mountains']
def load(n):
    with open(f'{B3}/build/{n}.pkl', 'rb') as h: return pickle.load(h)
def save(n, v):
    with open(f'{WORK}/{n}.tmp', 'wb') as h: pickle.dump(v, h, 4)
    os.replace(f'{WORK}/{n}.tmp', f'{WORK}/{n}')
def get(n):
    with open(f'{WORK}/{n}', 'rb') as h: return pickle.load(h)
def xf(P, M): return np.asarray(P, float) @ np.asarray(M, float)[:3, :3].T + np.asarray(M, float)[:3, 3]
def nrm(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
# ---- 歩ける範囲(姫)の代表点。距離 D の基準
from core import terrain as T
def walk_points():
    P=[]
    for y in np.arange(-8,204.1,2.): x=float(T.street_x(y));z=float(T.street_z(y));P+=[(x+o,y,z+1.6) for o in(-3.2,0,3.2)]
    for x in np.arange(-46,28,3.):
        for y in(190,196,202): P.append((x,y,3.8))
    a,b=np.array([-13,204.6]),np.array([-23,330.])
    for t in np.linspace(0,1,50): q=a+(b-a)*t;P.append((q[0],q[1],3.6))
    P+=[(x,y,16.) for x in(-18,-14,-10) for y in(94,99,103)];return np.array(P)
def box_dist(lo,hi,P): d=np.maximum(np.maximum(lo-P,P-hi),0);return float(np.sqrt((d**2).sum(1)).min())
K_ERR=.0026
def cam_d(d): return max(d-3.,5.)
def level(e): return int(np.floor(np.log(max(e,.004)/.004)/np.log(1.45)+1e-6))
def lev_err(l): return .004*1.45**l
def hash_rows(A):
    h=np.zeros(len(A),np.uint64)
    for k in range(A.shape[1]): h=(h^(A[:,k].astype(np.int64).view(np.uint64)*np.uint64(0x9E3779B97F4A7C15)))*np.uint64(0xBF58476D1CE4E5B9);h^=h>>np.uint64(29)
    return h
def simp(m,e,lock=False,prune=True,cnt=0):
    """面の材質と乱数の境を保ったまま、誤差 e(m) まで三角形を減らす。戻り dict(V,N,UV,F,m=頂点の材質番号(mats),r)
    法線と UV は、残った頂点に元からあった組のうち、新しい面の向きに一番近い物を選ぶ"""
    import meshoptimizer as mo
    V=np.asarray(m['V'],np.float32);N=np.asarray(m['N'],np.float32);UV=np.asarray(m['UV'],np.float32);F=np.asarray(m['F']).astype(np.int64);M=np.asarray(m['M']);R=(np.asarray(m['R'])*255).round().clip(0,255).astype(np.int64);OUT=[]
    for q in np.unique(M):
        k=M==q;f=F[k];cq=int(np.ceil(cnt*len(f)/len(F)));c=f.ravel();r=np.repeat(R[k],3);h=hash_rows(np.c_[np.round(V[c]*1e4),r]);_,wi,w=np.unique(h,return_index=True,return_inverse=True);w=w.ravel()
        pos=np.ascontiguousarray(V[c[wi]]);g=w.reshape(-1,3);g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])]
        if not len(g): continue
        idx=np.ascontiguousarray(g.astype(np.uint32).ravel())
        if e>0:
            dst=np.zeros_like(idx);n=mo.simplify(dst,idx,pos,target_index_count=cq*3,target_error=e,options=mo.SIMPLIFY_ERROR_ABSOLUTE|(mo.SIMPLIFY_PRUNE if prune else 0)|(mo.SIMPLIFY_LOCK_BORDER if lock else 0));idx=dst[:n]
        if not len(idx): continue
        pr=np.unique(w*(len(V)+1)+c);pw=pr//(len(V)+1);pv=pr%(len(V)+1);st=np.searchsorted(pw,np.arange(len(pos)+1))
        t=idx.reshape(-1,3).astype(np.int64);P=pos[t];fn=nrm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]));ci=t.ravel();cn=np.repeat(fn,3,0);best=np.full(len(ci),-2.);bv=pv[st[ci]].copy();num=st[ci+1]-st[ci]
        for j in range(int(min(num.max(),10))):
            ok=j<num;v=pv[np.minimum(st[ci]+j,len(pv)-1)];d=np.where(ok,(N[v]*cn).sum(1),-2);b=d>best;best=np.where(b,d,best);bv=np.where(b,v,bv)
        flat=best<.35;key=np.where(flat,(np.arange(len(ci))//3+1)*(len(V)+1)+bv,bv);u,ui,inv=np.unique(np.c_[key,ci],axis=0,return_index=True,return_inverse=True);o=ui
        nn=np.where(flat[o,None],cn[o],N[bv[o]]);OUT.append(dict(V=pos[ci[o]],N=nn,UV=UV[bv[o]],F=inv.ravel().reshape(-1,3),m=np.full(len(o),q),r=r[wi[ci[o]]]))
    if not OUT: return None
    off=np.cumsum([0]+[len(o['V']) for o in OUT]);return dict(V=np.concatenate([o['V'] for o in OUT]),N=np.concatenate([o['N'] for o in OUT]),UV=np.concatenate([o['UV'] for o in OUT]),F=np.concatenate([o['F']+a for o,a in zip(OUT,off)]),m=np.concatenate([o['m'] for o in OUT]),r=np.concatenate([o['r'] for o in OUT]))
def comps(V,F):
    """位置でつながった部分ごとの番号(面ごと)"""
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    _,w=np.unique(hash_rows(np.round(np.asarray(V,float)*1e3)),return_inverse=True);Q=w.ravel()[F];n=int(Q.max())+1;_,lab=cc(coo_matrix((np.ones(2*len(F)),(np.r_[Q[:,0],Q[:,1]],np.r_[Q[:,1],Q[:,2]])),shape=(n,n)),directed=False);return lab[Q[:,0]]
