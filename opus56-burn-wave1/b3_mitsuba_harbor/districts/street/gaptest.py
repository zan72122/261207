"""留め具の点検: 部品(生成器の1回の追加=色乱数と材質が同じ連続した三角)ごとに、三角形間の正確な距離が 2mm 以下の部品を束ね、
家や柱の本体へつながらない束と、本体までの最短距離を一覧にする。雪は留め具とみなさない。
gaptest.py [build/street.pkl] [--eps .002] [--only 名,名] [--world] """
import sys,os,ctypes,pickle,subprocess,collections;R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,R)
import numpy as np
_so=f'{os.environ.get("TMPDIR","/tmp")}/street_gap_{os.getuid()}.so';_c=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gap.cpp')
if not os.path.exists(_so) or os.path.getmtime(_so)<os.path.getmtime(_c): subprocess.run(['g++','-O3','-march=native','-shared','-fPIC','-std=c++17','-o',_so,_c],check=True)
G=ctypes.CDLL(_so);D=ctypes.POINTER(ctypes.c_double);I=ctypes.POINTER(ctypes.c_int32);G.group.argtypes=[D,ctypes.c_int64,I,ctypes.c_int32,ctypes.c_double,ctypes.c_double,I];G.gap.argtypes=[D,ctypes.c_int64,D,ctypes.c_int64,ctypes.c_double,ctypes.POINTER(ctypes.c_int64)];G.gap.restype=ctypes.c_double
d_=lambda a:a.ctypes.data_as(D)
LEAF=('street_wreath',)
def parts(m,tag='',snow=False):
    """(三角の頂点, 部品番号, 部品の名札)"""
    F=np.asarray(m['F'],np.int64);V=np.asarray(m['V'],float)
    if not len(F): return np.zeros((0,3,3)),np.zeros(0,int),[]
    if 'mats' not in m:   # 灯り: 頂点を共有する塊ごと
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
        n=len(V);c=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(n,n)))[1][F[:,0]];u,p=np.unique(c,return_inverse=True);return V[F],p,[tag]*len(u)
    M=np.asarray(m['M']);r=np.asarray(m['R']);lf=np.isin(M,[i for i,x in enumerate(m['mats']) if x in LEAF]);b=np.r_[True,(M[1:]!=M[:-1])|((r[1:]!=r[:-1])&~lf[1:])];p=np.cumsum(b)-1;nm=[m['mats'][i]+tag for i in M[b]]
    k=np.ones(len(M),bool) if snow else ~np.isin(M,[i for i,x in enumerate(m['mats']) if x.startswith('snow')]);u,q=np.unique(p[k],return_inverse=True);return V[F[k]],q,[nm[i] for i in u]
def collect(p,snow=False):
    A=[parts(p['mesh'],'',snow)]+[parts(g if isinstance(g,dict) else g[1],':'+n) for n,g in p.get('special',{}).items()]+[parts(l,'灯り:'+l['spd']) for l in p['lights'] if l['kind']=='mesh']
    T=[];Q=[];N=[]
    for t,q,n in A: T.append(t);Q.append(q+len(N));N+=n
    return np.concatenate(T),np.concatenate(Q).astype(np.int32),N
def groups(T,Q,n,eps=.002,h=.05):
    T=np.ascontiguousarray(T,float);out=np.zeros(n,np.int32);Q=np.ascontiguousarray(Q,np.int32);G.group(d_(T),len(T),Q.ctypes.data_as(I),n,eps,h,out.ctypes.data_as(I));return out
def gap(A,B,best=9.):
    A=np.ascontiguousarray(A,float);B=np.ascontiguousarray(B,float);w=ctypes.c_int64(-1);return G.gap(d_(A),len(A),d_(B),len(B),best,ctypes.byref(w)),w.value
def check(T,Q,N,eps=.002):
    """[(すき間, 部品数, 材質, 中心, 大きさ, 相手の材質)] 本体=外接箱の一番大きい束"""
    if len(N)<2: return [],len(N)
    o=groups(T,Q,len(N),eps);tg=o[Q];u,inv=np.unique(tg,return_inverse=True);lo=np.full((len(u),3),1e9);hi=-lo;np.minimum.at(lo,inv,T.min(1));np.maximum.at(hi,inv,T.max(1));vol=np.linalg.norm(hi-lo,axis=1);root=vol.argmax();res=[];rk=inv==root;B=T[rk];Bq=Q[rk]
    for i in np.argsort(-vol):
        if i==root: continue
        k=inv==i;g,w=gap(T[k],B);nm=collections.Counter(N[j] for j in np.unique(Q[k]));res.append((g,len(np.unique(Q[k])),'+'.join(f'{a}x{c}' for a,c in nm.most_common(3)),(lo[i]+hi[i])/2,hi[i]-lo[i],N[Bq[w]] if w>=0 else '?'))
    return res,len(N)
if __name__=='__main__':
    a=sys.argv[1:];eps=float(a[a.index('--eps')+1]) if '--eps' in a else .002;only=a[a.index('--only')+1].split(',') if '--only' in a else None;d=pickle.load(open(a[0] if a and a[0][-4:]=='.pkl' else R+'/build/street.pkl','rb'));tot=bad=0
    for n in d['protos']:
        if only and n not in only: continue
        T,Q,N=collect(d['protos'][n])
        res,k=check(T,Q,N,eps) if len(N) else ([],0);tot+=k;bad+=len(res);print(f'## {n} 部品{k} 離れた束{len(res)}',flush=True)
        c=collections.defaultdict(list)
        for r in res: c[(r[2],r[5])].append(r)
        for (m,q),L in sorted(c.items(),key=lambda x:-max(r[0] for r in x[1])): r=max(L,key=lambda r:r[0]);print(f'  {len(L):3d}件 すき間 {min(x[0] for x in L)*1000:.0f}..{r[0]*1000:.0f}mm  {m[:70]} → {q}  例 {np.round(r[3],2)} 大きさ {np.round(r[4],2)}')
    print('合計 部品',tot,'離れた束',bad)
