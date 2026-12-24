"""吊り物の点検(監査 E3-902)。糸・針金・綱・氷柱・結晶のうち、縦に細長く下がる部品をすべて数え、上の3割が、ほかの部品に触れているか(2mm 以内)を測る。
下端が台や地面に立つ物(柱・脚・ろうそくなど)と、布・木・紙の品は対象外。topend.py [street.pkl]"""
import sys,os,pickle,collections;_d=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[_d,os.path.dirname(os.path.dirname(_d))]
import re,numpy as np
MAT=re.compile('silver|iron|rope|brass|steel|gold_foil|x:|ice|crystal|lead|timber_tar|wire|icicle')
import gaptest as GT, tie as TI
from core import out as O
LIM=.002
def thin(T,Q,N):
    """縦長の部品の番号と上端の三角"""
    n=len(N);lo=np.full((n,3),1e9);hi=-lo;np.minimum.at(lo,Q,T.min(1));np.maximum.at(hi,Q,T.max(1));s=hi-lo;w=s[:,:2].max(1);return lo,hi,np.flatnonzero((s[:,2]>2.5*w)&(w<.09)&(s[:,2]>.02)&np.array([bool(MAT.search(x)) for x in N]))
def top(A,h=.010):
    """部品の上端 h の点を、点の三角として返す"""
    z=A[...,2].max();v=A.reshape(-1,3);v=v[v[:,2]>z-1e-4];return np.repeat(v[:,None],3,1)+[[[0,0,0],[1e-5,0,0],[0,1e-5,0]]]
def clipz(P,z,n=6):
    """高さ z より上の所だけを、細かく割った三角で近似して返す"""
    for _ in range(n):
        k=(P[...,2].min(1)<z)&(P[...,2].max(1)>z);t=P[k]
        if not len(t): break
        m=(t+np.roll(t,-1,1))/2;P=np.concatenate([P[~k],np.stack([t[:,0],m[:,0],m[:,2]],1),np.stack([t[:,1],m[:,1],m[:,0]],1),np.stack([t[:,2],m[:,2],m[:,1]],1),m])
    return P[P[...,2].mean(1)>=z]
def look(T,Q,N,pick=None):
    lo,hi,I=thin(T,Q,N);o=[];idx=np.argsort(Q,kind='stable');cut=np.r_[0,np.cumsum(np.bincount(Q,minlength=len(N)))];tl,th=T.min(1),T.max(1)
    for i in I:
        if pick is not None and not pick[i]: continue
        A=T[idx[cut[i]:cut[i+1]]];P=A[A[...,2].max(1)>A[...,2].max()-.3*np.ptp(A[...,2])];zc=A[...,2].max()-.3*np.ptp(A[...,2]);e=top(A).reshape(-1,3).mean(0)
        def dist(P,r=.12):
            a,b=P.reshape(-1,3).min(0)-r,P.reshape(-1,3).max(0)+r;k=(tl<b).all(1)&(th>a).all(1)&(Q!=i)
            if not k.any(): return 9.,-1
            C=clipz(P,zc);g,_,w=TI.near(C,T[k],9.);return g,int(Q[np.flatnonzero(k)[w]])
        g,j=dist(P);o.append((i,N[i],g,N[j] if j>=0 else '',e,(hi-lo)[i],A))
    return o,(T,Q,N,lo,hi)
def stands(r,ctx):
    """下の2割が、下げた結晶ではない物に触れている(=下から支えられて立つ)か"""
    T,Q,N,lo,hi=ctx;i,A=r[0],r[6]
    if np.ptp(A[...,:2].reshape(-1,2),axis=0).max()<.016 and not N[i].startswith('x'): return False   # 糸・針金は、下に物が付いていても上端で留まるはず
    z=A[...,2].min()+.2*np.ptp(A[...,2]);P=clipz(A*[1,1,-1],-z);P=P*[1,1,-1];a,b=P.reshape(-1,3).min(0)-.02,P.reshape(-1,3).max(0)+.02;k=(T.min(1)<b).all(1)&(T.max(1)>a).all(1)&(Q!=i)&~np.array([x.startswith('x@drops') for x in N])[Q]
    return bool(k.any()) and TI.near(P,T[k],9.)[0]<LIM
def run(d):
    R=[]
    for n,p in d['protos'].items():
        if not d['inst'].get(n) or n[:4]=='folk' or n in('cat','snowman','snowman2'): continue
        T,Q,N=GT.collect(p,True)
        if not len(N): continue
        o,c=look(T,Q,N);R+=[(n,len(d['inst'][n]),r[1],r[2],r[3],r[4],r[5],r[2]>LIM and stands(r,c)) for r in o]
    return R
def world(d):
    """世界座標の吊り物: 台の小物・しずく飾り・電飾の綱・軒の電線。周りの家・欄干・柱も相手に入れる"""
    T=[];Q=[];N=[];own=[]
    def put(t,q,n,st): T.append(t);Q.append(q+len(N));N.extend(n);own.extend([st]*len(n))
    for n in('stands','strings','eavewire','worldpins'):
        if n in d['meshes']: put(*GT.parts(d['meshes'][n],'@'+n,True),True)
    for n,g in d['special'].items(): put(*GT.parts(g[1],'@'+n),True)
    H=np.concatenate(T);key=lambda c:np.floor(c*2).astype(int)@np.array([1,4001,4001**2]);K=np.unique(np.concatenate([key(H.mean(1)+np.array(o)*.5) for o in np.stack(np.meshgrid(*[[-1,0,1]]*3),-1).reshape(-1,3)]));lo,hi=H.min(1).min(0)-.5,H.max(1).max(0)+.5
    for n,I in d['inst'].items():
        if not I or n[:4]=='folk' or n[:5] in('crumb','chunk'): continue
        t,q,nm=GT.collect(d['protos'][n],True)
        for M,_,_ in (I if len(nm) else ()):
            u=t@M[:3,:3].T.astype(float)+M[:3,3];k=np.isin(key(u.mean(1)),K)|((u.max(1)-u.min(1)).max(1)>.8);u,qq=u[k],q[k]
            if len(u): v,w=np.unique(qq,return_inverse=True);put(u,w,[nm[j]+'@'+n for j in v],False)
    for n in('bench_stone','coping','retain','road_a1'): put(*GT.parts(d['meshes'][n],'@'+n,True),False)
    T=np.concatenate(T);Q=np.concatenate(Q).astype(np.int32);o,c=look(T,Q,N,own);return [('世界',1,r[1],r[2],r[3],r[4],r[5],r[2]>LIM and stands(r,c)) for r in o]
def ice(d):
    """氷柱(special 'icicle'): 上端の輪が、上の面からどれだけ離れているか。[(複製元, 複製数, 本数, 離れた本数, 最大のすき間m, 例)]
    輪のいちばん近い点が 2mm を超えて離れるか、輪の点の3割以上で真上 6cm 以内に面が無く切り口が見えるものを数える"""
    o=[]
    for n,p in d['protos'].items():
        g=p['special'].get('icicle')
        if g is None or not d['inst'].get(n) or not len(g['F']): continue
        A,q,nm=GT.parts(g,'',True);T,_,_=GT.parts(p['mesh'],'',True);tl,th=T.min(1),T.max(1);bad=[]
        for i in range(len(nm)):
            a=A[q==i];v=a.reshape(-1,3);v=np.unique(v[v[:,2]>v[:,2].max()-1e-4].round(5),axis=0);c=v.mean(0);k=(tl<v.max(0)+[.08,.08,.10]).all(1)&(th>v.min(0)-[.08,.08,.01]).all(1);t=T[k]
            if not len(t): bad.append((9.,1.,c));continue
            P=np.repeat(v[:,None],3,1)+[[[0,0,0],[1e-5,0,0],[0,1e-5,0]]];gap=TI.near(P,t,9.)[0]
            # 真上の面までの高さ
            e1,e2=t[:,1]-t[:,0],t[:,2]-t[:,0];D=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0];ok=np.abs(D)>1e-10;up=np.full(len(v),9.)
            for j,x in enumerate(v):
                w=x[:2]-t[ok,0,:2];U=(w[:,0]*e2[ok,1]-w[:,1]*e2[ok,0])/D[ok];W=(e1[ok,0]*w[:,1]-e1[ok,1]*w[:,0])/D[ok];h=(U>=0)&(W>=0)&(U+W<=1);z=(t[ok,0,2]+U*e1[ok,2]+W*e2[ok,2])[h]-x[2];z=z[z>-1e-4];up[j]=z.min() if len(z) else 9.
            open_=float((up>.06).mean());m=float(up[up<.06].max()) if (up<.06).any() else 9.
            inside=up<.06
            if min(gap,float(up.min()))>LIM and not (inside.all() and hidden(v,t)) or open_>.3: bad.append((min(gap,float(up.min())),open_,c))
        o.append((n,len(d['inst'][n]),len(nm),len(bad),max([0]+[b[0] for b in bad]),bad[0][2].round(3).tolist() if bad else ''))
    return o
def hidden(v,t):
    """輪の点がどれも立体の中にあるか(真上の面が上向き=中から外へ抜ける)"""
    e1,e2=t[:,1]-t[:,0],t[:,2]-t[:,0];nz=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]
    for x in v:
        ok=np.abs(nz)>1e-10;w=x[:2]-t[ok,0,:2];U=(w[:,0]*e2[ok,1]-w[:,1]*e2[ok,0])/nz[ok];W=(e1[ok,0]*w[:,1]-e1[ok,1]*w[:,0])/nz[ok];h=(U>=0)&(W>=0)&(U+W<=1);z=(t[ok,0,2]+U*e1[ok,2]+W*e2[ok,2])[h]-x[2];s=nz[ok][h];k=z>0
        if not k.any() or s[k][z[k].argmin()]<0: return False
    return True
def table(R):
    n=sum(r[1] for r in R);bad=[r for r in R if r[3]>LIM and not r[7]];return len(R),n,sum(r[1] for r in R if r[7]),bad
if __name__=='__main__':
    import time;t=time.time()
    if '--ice' in sys.argv:
        R=ice(pickle.load(open(next((a for a in sys.argv[1:] if a[-4:]=='.pkl'),os.environ.get('STREET_BUILD',O.BUILD)+'/street.pkl'),'rb')));print('氷柱',sum(r[2] for r in R),'本 複製込み',sum(r[1]*r[2] for r in R),'離れた・切り口の見える',sum(r[3] for r in R),'複製込み',sum(r[1]*r[3] for r in R),round(time.time()-t,1),'秒');[print(r) for r in R if r[3]];sys.exit()
    d=pickle.load(open(next((a for a in sys.argv[1:] if a[-4:]=='.pkl'),os.environ.get('STREET_BUILD',O.BUILD)+'/street.pkl'),'rb'));R=run(d)+world(d);a,b,c,bad=table(R)
    print('縦に細長い部品',a,'種 複製込み',b,'下から立つ物',c,'上端が離れた物',len(bad),'種',sum(r[1] for r in bad),'個',round(time.time()-t,1),'秒');G=collections.defaultdict(list);[G[r[0],r[2],r[4]].append(r) for r in bad]
    for k,g in sorted(G.items(),key=lambda a:-len(a[1])): print(k,'複製',g[0][1],'部品',len(g),'すき間mm',sorted(round(r[3]*1000,1) for r in g)[::max(1,len(g)//5)],'例',g[0][5].round(3).tolist(),g[0][6].round(3).tolist())
