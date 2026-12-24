"""灯りの点検: 光る形(炎・電球・火屋)が、支える物(芯・蝋・口金・籠・壁)から何 mm 離れているか。2mm 超を数える。lampgap.py [pkl] [--all]"""
import sys,os,pickle;_d=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[_d,os.path.dirname(os.path.dirname(_d))]
import numpy as np, gaptest as GT, tie as TI
from core.mb import MB
LIM=.002
def blobs(l):
    """灯り1つを、つながった塊に分ける(三角の一覧)"""
    if l['kind']=='sphere': m=MB(1);m.sphere(l['c'],l['r'],'x',16,12);b=m.build();return [b['V'][b['F']].astype(float)]
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    V,iv=np.unique(np.asarray(l['V'],float).round(5),axis=0,return_inverse=True);F=iv.ravel()[l['F']];c=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(V),)*2))[1][F[:,0]];return [V[F[c==k]] for k in np.unique(c)]
def flame(b):
    """炎・電球・火屋の玉とみなす大きさか(窓の面や看板の光る板は数えない)"""
    w=np.ptp(b.reshape(-1,3),axis=0);return w.min()>.006 and w.max()<.24
def run(d):
    """[(複製元, 複製数, 種類, 輝度, 大きさ, すき間m, 中心, 相手, 太い支えまでの距離m)]。触れ合う光る塊は1つの炎にまとめる。太い支え=直径 6mm 未満の芯や針金を除いた物"""
    R=[]
    for n,p in d['protos'].items():
        I=d['inst'].get(n,[])
        if not I or not p['lights']: continue
        T,Q,N=GT.parts(p['mesh'],'',True);lo=np.full((len(N),3),1e9);hi=-lo;np.minimum.at(lo,Q,T.min(1));np.maximum.at(hi,Q,T.max(1));thin=np.sort(hi-lo,1)[:,1]<.006
        B=[(l,b) for l in p['lights'] for b in blobs(l) if flame(b)];gid=list(range(len(B)))
        for i in range(len(B)):
            for j in range(i):
                a,b=B[i][1].reshape(-1,3),B[j][1].reshape(-1,3)
                if (a.min(0)<b.max(0)+.003).all() and (b.min(0)<a.max(0)+.003).all() and TI.near(B[i][1],B[j][1],.01)[0]<.002: gid=[gid[j] if g==gid[i] else g for g in gid]
        for k in set(gid):
            g_=[B[i] for i in range(len(B)) if gid[i]==k];b=np.concatenate([x[1] for x in g_]);v=b.reshape(-1,3);l=g_[0][0];w=(T.max(1)>v.min(0)-.3).all(1)&(T.min(1)<v.max(0)+.3).all(1);t=T[w];q=Q[w];g=TI.near(b,t,.3) if len(t) else (9.,None,-1);z=~thin[q];g2=TI.near(b,t[z],.3)[0] if z.any() else 9.
            R.append((n,len(I),l['spd'],round(float(l['L']),1),np.ptp(v,axis=0).round(3).tolist(),g[0],v.mean(0).round(3).tolist(),N[q[g[2]]] if g[2]>=0 else '',g2))
    W=[GT.parts(m,'',True)[0] for n,m in d['meshes'].items() if n[:4] not in('road','cobb') and len(m['F'])];W=np.concatenate(W);c=W.mean(1)
    for l in d['lights']:
        if l['kind']=='mesh' and l['spd']=='candle': continue   # 灯籠の蝋の光る帯: 蝋の面から 0.4mm(build.glows)
        for b in blobs(l): m=b.reshape(-1,3).mean(0);k=(np.abs(c-m)<1.).all(1);g=TI.near(b,W[k],.3) if k.any() else (9.,);R.append(('世界',1,l['spd'],round(float(l['L']),1),np.ptp(b.reshape(-1,3),axis=0).round(3).tolist(),g[0],m.round(3).tolist(),'',g[0]))
    return R
if __name__=='__main__':
    from collections import defaultdict
    f=next((a for a in sys.argv[1:] if a[-4:]=='.pkl'),'build/street.pkl');R=run(pickle.load(open(f,'rb')));b=[r for r in R if r[5]>LIM];e=[r for r in R if r[8]>.012];print('炎・電球',len(R),'種 複製込み',sum(r[1] for r in R),' 2mm超',len(b),'種 複製込み',sum(r[1] for r in b))
    G=defaultdict(list)
    for r in b: G[r[0],r[2]].append(r)
    for (n,s),v in G.items(): m=max(v,key=lambda r:r[5]);print(n,s,'複製',v[0][1],'個',len(v),'最大mm',round(m[5]*1000,1),'大きさ',m[4],'中心',m[6],'L',m[3],m[7])
    print('芯の外に太い支えが 12mm より遠い物',len(e),'種');E=defaultdict(list);[E[r[0],r[2]].append(r) for r in e]
    for (n,s),v in E.items(): m=max(v,key=lambda r:r[8]);print('  ',n,s,'複製',v[0][1],'個',len(v),'最大mm',round(m[8]*1000,1),'大きさ',m[4],'中心',m[6])
