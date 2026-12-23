"""森の木と他区画の建物・設備の重なりを数える(木立の全頂点を 1m 升へ落とし、相手の底面=実メッシュの 1m 升と照合)。overlap.py"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core import out as O
TREE=('fir','bare','grove','tree','bush','hedge','snow','trail','folk','floe')
def cells(V): return np.unique(np.floor(V[:,:2]).astype(np.int64),axis=0)
def key(c): return (c[:,0]+20000)*100000+(c[:,1]+20000)
def tri_cells(V,F):
    """三角形の面を 0.8m 間隔で標本化した升"""
    P=V[F];n=int(np.clip(np.ceil(np.linalg.norm(P.max(1)-P.min(1),axis=1).max()/.8),1,14)) if len(F) else 1;a,b=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,n+1));k=a+b<=1.0001;a,b=a[k],b[k];return cells(np.concatenate([P[:,0]*(1-x-y)+P[:,1]*x+P[:,2]*y for x,y in zip(a,b)]))
def solids(names=('farshore','town','harbor','street'),data=None):
    """区画ごとに (升の鍵, 物の名前)。樹木・人・踏み跡・雪は除く"""
    R={}
    for n in names:
        d=(data or {}).get(n) or O.load(n);K=[];N=[];nm=[]
        for k,I in d['inst'].items():
            if any(t in k for t in TREE): continue
            m=d['protos'][k]['mesh'];V,F=np.asarray(m['V'],float),np.asarray(m['F'])
            if len(F)>30000: F=F[::len(F)//30000+1]
            S=np.unique(np.round(np.concatenate([V[F].mean(1),V[F].reshape(-1,3)])/.6),axis=0)*.6
            for M,_,_ in I: q=key(cells(S@M[:3,:3].T+M[:3,3]));K.append(q);N.append(np.full(len(q),len(nm)));nm.append(f'{k}@{M[0,3]:.0f},{M[1,3]:.0f}')
        for k,m in d['meshes'].items():
            if any(t in k for t in TREE+('ground','water','sea','front_','around_','isle','steam','cornice','icefall')): continue
            V,F=np.asarray(m['V'],float),np.asarray(m['F']);c=V[F].mean(1);q=key(cells(np.concatenate([V[np.unique(F)],c])));K.append(q);N.append(np.full(len(q),len(nm)));nm.append('mesh:'+k)
        R[n]=(np.concatenate(K),np.concatenate(N),nm)
    return R
def blocked(R):
    """全区画の升を 1m 太らせた整列済みの鍵"""
    K=np.unique(np.concatenate([v[0] for v in R.values()]));return np.unique(np.concatenate([K+a*100000+b for a in(-1,0,1) for b in(-1,0,1)]))
def blocked_cached(own):
    """他区画の升は pkl の更新時刻ごとに控える(同じ版なら読み直さない)"""
    L=[blocked(solids(('mountains',),{'mountains':own}))]
    for n in('farshore','town','harbor','street'):
        f=f'{O.BUILD}/{n}.pkl'
        if not os.path.exists(f): continue
        c=f'{O.BUILD}/mountains_ov_{n}_{int(os.path.getmtime(f))}.npy'
        if not os.path.exists(c): np.save(c,blocked(solids((n,))))
        L.append(np.load(c))
    return np.unique(np.concatenate(L))
def hits(B,c): i=np.minimum(np.searchsorted(B,c),len(B)-1);return bool((B[i]==c).any())
def grove_cells(d):
    out=[]
    for k,I in d['inst'].items():
        if not k.startswith('grove'): continue
        V=np.asarray(d['protos'][k]['mesh']['V'],float);S=np.unique(np.round(V/.8),axis=0)*.8
        for i,(M,_,_) in enumerate(I): out.append((k,i,M[:3,3],key(cells(S@M[:3,:3].T+M[:3,3]))))
    return out
if __name__=='__main__':
    d=O.load('mountains');g=grove_cells(d);print('木立',len(g));R=solids(('farshore','town','harbor','street','mountains'),{'mountains':d})
    def count(items,K,N,nm,lab):
        o=np.argsort(K);K,N=K[o],N[o];bad=0;hit={}
        for c in items:
            a=np.searchsorted(K,c);b=np.searchsorted(K,c,'right');m=b>a;bad+=bool(m.any())
            for x,y in zip(a[m],b[m]):
                for j in np.unique(N[x:y]): hit[j]=hit.get(j,0)+1
        print(lab,'相手の物',len(nm),'重なる数',bad,'重なられた物',len(hit),[(nm[j],v) for j,v in sorted(hit.items(),key=lambda t:-t[1])[:10]])
    for n,(K,N,nm) in R.items(): count([q[3] for q in g],K,N,nm,f'木立 x {n}:')
    K0,N0,nm0=R['mountains'];mine=[K0[N0==j] for j in range(len(nm0))]
    for n in('farshore','town','harbor','street'): count(mine,*R[n],f'山の造作 x {n}:')
