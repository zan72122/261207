"""路面の継ぎ目の点検(監査 E3-901)。雪面・石畳・横道・広場・姫の雪面の、面が終わる縁を 1.5cm おきに調べ、縁のすぐ外(2mm)にある一番高い面との段差を測る。
段差が 5mm を超える所は、縁の下があいて見える所。雪堤・縁石・地面に埋もれた縁は、外側の面の方が高いので数えない。
seam.py [street.pkl] [--list] | --solve street.pkl(縁の雪を足す前の版)"""
import sys,os,pickle,collections;_d=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[_d,os.path.dirname(os.path.dirname(_d))]
import numpy as np
from core import out as O, terrain as T_
LIM=.005;CELL=.25
EDGE=('road_','lane0','lane1','lane2','lane3','lane4','lane5','lane6','lane7','lane8','lane9','plaza','bank','princess:snow')   # litter は針葉と小枝の散らばりで、面の縁ではない
def tris(m): return np.asarray(m['V'],float)[np.asarray(m['F'],np.int64)]
def surfaces(d):
    """[(名前, 三角)] 上を向いた面と、縁を隠す石の面"""
    from core import ground
    R=[(n,tris(m)) for n,m in d['meshes'].items() if n.startswith(('road_','lane','plaza','bank','litter','wsteps','kerb','coping','retain','bench_stone','stands')) and n!='lanewall' and len(m['F'])]
    p=O.load('princess');R.append(('princess:snow',tris(p['meshes']['snow'])));h=O.load('harbor');R+=[('harbor:'+n,tris(h['meshes'][n])) for n in('pave','wall','coping')]
    tw=O.load('town');cu=[c for q in(d,p,h,tw) for c in q['cuts']];de=[c for q in(d,p,h,tw) for c in q['delta']]
    for i,g in enumerate(ground.build(cu,de)): R.append((f'ground{i}',tris(g)))
    o=[]
    for n,t in R:
        c=t.mean(1);k=(np.abs(c[:,0]-T_.street_x(c[:,1]))<22)&(c[:,1]>-30)&(c[:,1]<208);k.any() and o.append((n,t[k]))
    # 縁の近くにある、ほかの形(欄干の台、家の基礎、町の道など)も隠す面として数える
    E=np.concatenate([rim(t)[0][:,0,:2] for n,t in o if n.startswith(EDGE)]);key=lambda c:(np.floor(c[...,0]/CELL).astype(int)+4000)*20000+np.floor(c[...,1]/CELL).astype(int)+4000;K=np.unique(np.concatenate([key(E+np.array(a)*CELL) for a in((0,0),(1,0),(-1,0),(0,1),(0,-1))]));lo,hi=E.min(0)-1,E.max(0)+1;have={n for n,_ in R}
    def add(n,t):
        c=t.mean(1);k=(c[:,:2]>lo).all(1)&(c[:,:2]<hi).all(1);t,c=t[k],c[k];k=np.isin(key(c),K)|(np.ptp(t[...,:2],axis=1).max(1)>CELL);k.any() and o.append((n,t[k]))
    for q,e in(('',d),('town:',tw),('harbor:',h)):
        for n,m in e['meshes'].items():
            if q+n not in have and len(m['F']) and n!='cwall_': add(q+n,tris(m))
        for n,p_ in e['protos'].items():
            if n.startswith(('folk','cat','sled','cart')): continue
            t_=np.concatenate([tris(g) for g in(p_['mesh'],*p_['special'].values()) if len(g['F'])] or [np.zeros((0,3,3))])
            if not len(t_): continue
            rad=np.abs(t_[...,:2]).max()*1.5
            for M,_,_ in e['inst'].get(n,()):
                M=np.asarray(M,float)
                if (M[:2,3]>lo-rad).all() and (M[:2,3]<hi+rad).all(): add(q+n,t_@M[:3,:3].T+M[:3,3])
    return o
def rim(t):
    """面が終わる辺: (2端, 外向き)"""
    v=np.round(t.reshape(-1,3)*2e4).astype(np.int64);_,i=np.unique(v,axis=0,return_inverse=True);F=i.reshape(-1,3);k=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F,t=F[k],t[k];E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);P=np.concatenate([t[:,[0,1,2]],t[:,[1,2,0]],t[:,[2,0,1]]]);_,j,c=np.unique(np.sort(E,1),axis=0,return_inverse=True,return_counts=True);P=P[c[j.ravel()]==1]
    e=P[:,1,:2]-P[:,0,:2];L=np.linalg.norm(e,axis=1);k=L>1e-5;P,e,L=P[k],e[k],L[k];o=np.stack([e[:,1],-e[:,0]],1)/L[:,None];s=np.sign(((P[:,2,:2]-P[:,0,:2])*o).sum(1));return P[:,:2],o*-s[:,None],L
class Height:
    """xy を与えて、その真上・真下にある面の高さを全部返す"""
    def __init__(s,R):
        s.T=np.concatenate([t for _,t in R]);s.id=np.repeat(np.arange(len(R)),[len(t) for _,t in R]);T=s.T;n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,2];k=np.abs(n)>1e-9;s.T,s.id=T[k],s.id[k];T=s.T;a=np.floor(T[...,:2].min(1)/CELL).astype(int);b=np.floor(T[...,:2].max(1)/CELL).astype(int);w=b-a+1;big=w.prod(1);K=[];I=[]
        for q in np.unique(w,axis=0):
            j=np.flatnonzero((w==q).all(1))
            for x in range(q[0]):
                for y in range(q[1]): K.append((a[j,0]+x+4000)*20000+a[j,1]+y+4000);I.append(j)
        K=np.concatenate(K);I=np.concatenate(I);o=np.argsort(K,kind='stable');s.K,s.I=K[o],I[o]
    def __call__(s,q):
        """(点の番号, 高さ, 面の番号)"""
        c=np.floor(q[:,:2]/CELL).astype(int);k=(c[:,0]+4000)*20000+c[:,1]+4000;a=np.searchsorted(s.K,k);b=np.searchsorted(s.K,k,'right');out=[]
        for lo in range(0,len(q),20000):
            A,B=a[lo:lo+20000],b[lo:lo+20000];n=B-A;p=np.repeat(np.arange(lo,lo+len(A)),n);j=s.I[np.arange(n.sum())-np.repeat(np.cumsum(n)-n,n)+np.repeat(A,n)];t=s.T[j];x=q[p,:2];u,v,w=t[:,0],t[:,1],t[:,2];D=(v[:,0]-u[:,0])*(w[:,1]-u[:,1])-(v[:,1]-u[:,1])*(w[:,0]-u[:,0]);g=((x[:,0]-u[:,0])*(w[:,1]-u[:,1])-(x[:,1]-u[:,1])*(w[:,0]-u[:,0]))/D;h=((v[:,0]-u[:,0])*(x[:,1]-u[:,1])-(v[:,1]-u[:,1])*(x[:,0]-u[:,0]))/D;o=(g>-1e-7)&(h>-1e-7)&(g+h<1+1e-7);out.append((p[o],(u[:,2]+g*(v[:,2]-u[:,2])+h*(w[:,2]-u[:,2]))[o],s.id[j[o]]))
        return [np.concatenate(z) for z in zip(*out)]
def run(d):
    R=surfaces(d);H=Height(R);N=[n for n,_ in R];rows=[];tot={}
    for i,(n,t) in enumerate(R):
        if not n.startswith(EDGE): continue
        E,o,L=rim(t);m=np.maximum(1,np.ceil(L/.015).astype(int));r=np.repeat(np.arange(len(E)),m);f=(np.arange(m.sum())-np.repeat(np.cumsum(m)-m,m)+.5)/m[r];P=E[r,0]*(1-f[:,None])+E[r,1]*f[:,None];w=L[r]/m[r];q=P.copy();q[:,:2]+=o[r]*.002
        p,z,g=H(q);zm=np.full(len(P),-99.);np.maximum.at(zm,p,z);b=P[:,2]-zm;top=np.full(len(P),-1);k=z>=zm[p]-1e-9;top[p[k]]=g[k];tot[n]=(L.sum(),float(w[b>LIM].sum()));k=b>LIM
        rows+=[(n,N[a] if a>=0 else 'なし',*x,c,l) for a,x,c,l in zip(top[k],P[k],b[k],w[k])]
    return R,rows,tot
FIX=os.path.join(_d,'seam_fix.pkl')
def solve(d):
    """向かい合う相手のない縁(道の端・雪堤のかたまり・波止場の上など)で、下があいて見える辺と、その深さ"""
    R=surfaces(d);H=Height(R);F={}
    for n,t in R:
        if not n.startswith(EDGE) or n.startswith('princess'): continue
        E,o,L=rim(t);m=np.maximum(1,np.ceil(L/.015).astype(int));r=np.repeat(np.arange(len(E)),m);f=(np.arange(m.sum())-np.repeat(np.cumsum(m)-m,m)+.5)/m[r];P=E[r,0]*(1-f[:,None])+E[r,1]*f[:,None];q=P.copy();q[:,:2]+=o[r]*.002;p,z,_=H(q);zm=np.full(len(P),-99.);np.maximum.at(zm,p,z);b=P[:,2]-zm;b[b>50]=.6;D=np.zeros(len(E));np.maximum.at(D,r,b);k=D>LIM
        if k.any(): F[n]=(E[k].astype(np.float32),o[k],D[k]+.02)
    pickle.dump(F,open(FIX,'wb'));print('雪を下ろす辺',{n:(len(a[0]),round(float(np.linalg.norm(np.diff(a[0],axis=1)[:,0],axis=1).sum()),2)) for n,a in F.items()})
def apply(d):
    """seam_fix.pkl の辺から、下の面の 2cm 下まで縦の雪の面を下ろす。今の形に同じ辺が無ければ足さずに数える"""
    F=pickle.load(open(FIX,'rb')) if os.path.exists(FIX) else {};a=c=0
    for n,(E,o,D) in F.items():
        m=d['meshes'].get(n);c+=len(E)
        if m is None: continue
        key=lambda v:[tuple(x) for x in np.round(np.asarray(v,float)*2e4).astype(np.int64).tolist()];S_=set(key(m['V']));k=np.array([x in S_ and y in S_ for x,y in zip(key(E[:,0]),key(E[:,1]))]);E,o,D=E[k],o[k],D[k];a+=len(E)
        if not len(E): continue
        lo=E.copy();lo[...,2]-=D[:,None].astype(np.float32);w=np.cross(E[:,1]-E[:,0],lo[:,0]-E[:,0]);s=(w[:,:2]*o).sum(1)>0;V=np.stack([E[:,0],E[:,1],lo[:,1],lo[:,0]],1);i=np.arange(len(E))[:,None]*4;G=np.concatenate([np.where(s[:,None],i+[0,1,3],i+[0,3,1]),np.where(s[:,None],i+[1,2,3],i+[1,3,2])])+len(m['V']);j=max(range(len(m['mats'])),key=lambda q:(m['mats'][q].startswith('snow'),int((m['M']==q).sum())))
        N=np.repeat(np.concatenate([o,0*o[:,:1]],1)[:,None],4,1);m.update(V=np.concatenate([m['V'],V.reshape(-1,3)]).astype(np.float32),N=np.concatenate([m['N'],N.reshape(-1,3)]).astype(np.float32),UV=np.concatenate([m['UV'],np.stack([V[...,0]+V[...,1],V[...,2]],-1).reshape(-1,2)]).astype(np.float32),F=np.concatenate([m['F'],G]).astype(np.uint32),M=np.concatenate([m['M'],np.full(len(G),j)]).astype(np.int32),R=np.concatenate([m['R'],np.full(len(G),.5)]).astype(np.float32))
    return a,c
def table(rows):
    """近い点を束ねて (縁, 外側の面, 長さ, 最大の段差, 範囲)"""
    from scipy.spatial import cKDTree
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components as cc
    if not rows: return []
    P=np.array([r[2:5] for r in rows]);q=cKDTree(P).query_pairs(.12,output_type='ndarray');nm=np.array([r[0] for r in rows]);q=q[nm[q[:,0]]==nm[q[:,1]]];_,l=cc(coo_matrix((np.ones(len(q)),(q[:,0],q[:,1])),shape=(len(P),)*2),directed=False);o=[]
    for c in np.unique(l):
        k=np.flatnonzero(l==c);u=P[k,0]-T_.street_x(P[k,1]);b=np.array([rows[i][5] for i in k]);j=k[b.argmax()];o.append((rows[j][0],collections.Counter(rows[i][1] for i in k).most_common(1)[0][0],round(sum(rows[i][6] for i in k),2),round(float(b.max())*1000,1),(round(float(u.min()),2),round(float(u.max()),2)),(round(float(P[k,1].min()),2),round(float(P[k,1].max()),2)),P[j].round(2).tolist()))
    return sorted(o,key=lambda r:-r[3])
if __name__=='__main__':
    import time;t=time.time()
    if '--solve' in sys.argv: solve(pickle.load(open([a for a in sys.argv[1:] if a[-4:]=='.pkl'][0],'rb')));sys.exit()
    f=next((a for a in sys.argv[1:] if a[-4:]=='.pkl'),os.environ.get('STREET_BUILD',O.BUILD)+'/street.pkl');R,rows,tot=run(pickle.load(open(f,'rb')));Q=table(rows)
    print('縁の長さ計',round(sum(a for a,_ in tot.values()),1),'m 段差5mm超',round(sum(b for _,b in tot.values()),2),'m 箇所',len(Q),round(time.time()-t,1),'秒');G=collections.defaultdict(lambda:[0,0.,0.])
    for r in Q: g=G[r[0],r[1]];g[0]+=1;g[1]+=r[2];g[2]=max(g[2],r[3])
    for k,g in sorted(G.items(),key=lambda a:-a[1][2]): print(k,'箇所',g[0],'長さ',round(g[1],2),'最大',g[2],'mm')
    if '--list' in sys.argv: [print(r) for r in Q if r[2]>.03 or r[3]>20]
