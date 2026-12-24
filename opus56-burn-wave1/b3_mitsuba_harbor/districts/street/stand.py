"""街路の人・猫・雪だるま全員の立ち方の点検(監査8回目 E1-801)。
(1) 体(外套・頭・腕・脚)の中へ、ほかの物の面がどれだけ深く入っているか。体を 1.5cm の升に分け、面からの深さを測る。持ち物は体に数えない
(2) 足の裏と、路面・雪面・石段の高さの差。両足の浅い方で浮き、深い方で沈みを見る
stand.py [build/street.pkl] [--all] … 3cm を超えた物を表示(--all は全員)"""
import sys,os,pickle,ctypes,hashlib;_d=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[_d,os.path.dirname(os.path.dirname(_d))]
import numpy as np
from scipy.ndimage import distance_transform_edt as edt
import gaptest as GT
from core import out as O, native as nt, ground
GT.G.wind.argtypes=[GT.D,ctypes.c_int64,GT.D,ctypes.c_int64,GT.D]
H=.015;LIM=.03
WHO=lambda n:n[:4]=='folk' or n=='cat' or n[:7]=='snowman'
GROUND=('road','cob','bank','litter','plaza','lane','kerb','wsteps');SOFT=('chunk','crumb')
def body(name,p):
    """(体の三角, 靴の三角の一覧)"""
    T,Q,N=GT.parts(p['mesh'],'',True);n=len(N);lo=np.full((n,3),1e9);hi=-lo;np.minimum.at(lo,Q,T.min(1));np.maximum.at(hi,Q,T.max(1));sz=hi-lo;s=T[...,2].max()/1.8
    keep=np.array([not(N[i]=='iron' or name[:4]=='folk' and hi[i,1]<-.19*s and sz[i].max()>.12*s and lo[i,2]>.7*s or name[:4]=='folk' and hi[i,1]<-.19*s and lo[i,2]>1.1*s and hi[i,2]<1.3*s) for i in range(n)])
    if name[:7]=='snowman': keep&=np.array([x!='bark' for x in N])
    sh=[T[Q==i] for i in range(n) if name[:4]=='folk' and N[i]=='timber_tar' and hi[i,2]<.14*s] or [T[T[...,2].min(1)<T[...,2].min()+.06]]
    return T[keep[Q]],sh
def solid(T):
    lo=T.reshape(-1,3).min(0)-2*H;n=np.ceil((T.reshape(-1,3).max(0)+2*H-lo)/H).astype(int);h=hashlib.md5(T.tobytes()).hexdigest()[:12];f=f'/tmp/street_solid_{h}.npy'
    if os.path.exists(f): return lo,np.load(f)
    g=np.stack(np.meshgrid(*[lo[i]+(np.arange(n[i])+.5)*H for i in range(3)],indexing='ij'),-1).reshape(-1,3);w=np.zeros(len(g));t=np.ascontiguousarray(T,float);GT.G.wind(GT.d_(t),len(t),GT.d_(g),len(g),GT.d_(w));e=edt(w.reshape(n)>.5)*H;np.save(f,e);return lo,e
def dice(T,lo,hi):
    """枠の中の三角を 1.2cm 以下に割った点と、元の番号"""
    I=np.arange(len(T));P=[];J=[]
    for _ in range(14):
        k=(T.max(1)>lo).all(1)&(T.min(1)<hi).all(1);T,I=T[k],I[k]
        if not len(T): break
        L=np.linalg.norm(T-np.roll(T,1,1),axis=2).max(1);s=L<.012;P.append(T[s].mean(1));J.append(I[s]);T,I=T[~s],I[~s];m=(T+np.roll(T,-1,1))/2
        T=np.concatenate([np.stack([T[:,0],m[:,0],m[:,2]],1),np.stack([T[:,1],m[:,1],m[:,0]],1),np.stack([T[:,2],m[:,2],m[:,1]],1),m]);I=np.tile(I,4)
    return (np.concatenate(P),np.concatenate(J)) if P else (np.zeros((0,3)),np.zeros(0,int))
class Scene:
    def __init__(s,d,others=()):
        s.d=d;s.obj=[];s.P={}
        for n,p in d['protos'].items():
            T,Q,N=GT.collect(p,True)
            if len(N): s.P[n]=(T,Q,N,np.abs(T.reshape(-1,3)[:,:2]).max(0))
        s.B={n:(lambda b:(b[1],*solid(b[0])))(body(n,d['protos'][n])) for n in d['protos'] if WHO(n) and d['inst'][n]}
        s.W=[(n,)+GT.parts(m,'',True) for n,m in d['meshes'].items() if not n.startswith(GROUND) or n=='lanewall']
        for q in others:
            e=O.load(q);s.W+=[(q+':'+n,)+GT.parts(m,'',True) for n,m in e['meshes'].items() if len(m['F'])]
            for n,p in e['protos'].items():
                T,Q,N=GT.collect(p,True)
                if len(N) and e['inst'].get(n): s.P[q+':'+n]=(T,Q,N,np.abs(T.reshape(-1,3)[:,:2]).max(0));s.obj+=[(q+':'+n,i,np.asarray(M,float)) for i,(M,_,_) in enumerate(e['inst'][n])]
        s.obj+=[(n,i,np.asarray(M,float)) for n in s.P if ':' not in n for i,(M,_,_) in enumerate(d['inst'][n])]
        G=[(np.asarray(m['V'],float),np.asarray(m['F'],np.int64)) for n,m in d['meshes'].items() if n.startswith(GROUND) and n!='lanewall' and len(m['F'])]+[(np.asarray(m['V'],float),np.asarray(m['F'],np.int64)) for m in ground.build(d['cuts'],d['delta'])]
        s.G=np.concatenate([V[F][(np.abs(V[F].mean(1)[:,:2]-[-5,90])<[40,130]).all(1)] for V,F in G])
        s.Gc=s.G.mean(1)[:,:2]
    def feet(s,n,M):
        """靴ごとの沈み(+)・浮き(-) m"""
        out=[]
        for b in s.B[n][0]:
            q=b.reshape(-1,3)@M[:3,:3].T+M[:3,3];lo,hi=q[:,:2].min(0),q[:,:2].max(0);k=(np.abs(s.Gc-(lo+hi)/2)<(hi-lo)/2+.8).all(1);T=s.G[k];r=.02;x0,y0=lo;nx,ny=np.maximum(2,np.ceil((hi-lo)/r).astype(int))
            Z,_,ID=nt.raster_top(T.reshape(-1,3),np.arange(len(T)*3).reshape(-1,3),x0,y0,r,int(nx),int(ny));Zb,_,Ib=nt.raster_top(q*[1,1,-1],np.arange(len(q)).reshape(-1,3),x0,y0,r,int(nx),int(ny));o=(ID>=0)&(Ib>=0);low=-Zb
            o&=low<np.where(o,low,9e9).min()+.03;out.append(float(np.median((Z-low)[o])) if o.any() else np.nan)
        return out
    def hits(s,n,i,M):
        """[(深さ m, 相手, 部品の材質, 接した点)]"""
        lo0,E=s.B[n][1:];c=np.array([(x,y,z) for x in(lo0[0],lo0[0]+E.shape[0]*H) for y in(lo0[1],lo0[1]+E.shape[1]*H) for z in(lo0[2],lo0[2]+E.shape[2]*H)])@M[:3,:3].T+M[:3,3];lo,hi=c.min(0),c.max(0);IM=np.linalg.inv(M);k_=np.linalg.norm(M[:3,0]);res=[]
        def test(nm,T,Q,N):
            k=(T.max(1)>lo).all(1)&(T.min(1)<hi).all(1)
            if not k.any(): return
            P,J=dice(T[k],lo,hi);x=np.floor((P@IM[:3,:3].T+IM[:3,3]-lo0)/H).astype(int);o=((x>=0)&(x<E.shape)).all(1)
            if not o.any(): return
            e=E[tuple(x[o].T)];j=e.argmax()
            if e[j]>0: res.append((float(e[j]*k_),nm,N[Q[np.flatnonzero(k)[J[o][j]]]],P[o][j].round(2).tolist()))
        for m_,i2,M2 in s.obj:
            if (m_==n and i2==i) or m_[:5] in SOFT or m_=='doorwreath' and False: continue
            T,Q,N,R=s.P[m_];r=np.linalg.norm(R)*np.linalg.norm(M2[:3,0])+1.
            if abs(M2[0,3]-M[0,3])>r or abs(M2[1,3]-M[1,3])>r: continue
            test(m_+f'#{i2}',T@M2[:3,:3].T+M2[:3,3],Q,N)
        for nm,T,Q,N in s.W: len(T) and test(nm,T,Q,N)
        return sorted(res,reverse=True)
def run(d,others=('town','harbor'),show=False):
    s=Scene(d,others);out=[]
    for n in d['protos']:
        if WHO(n):
            for i,(M,_,_) in enumerate(d['inst'][n]): M=np.asarray(M,float);out.append((n,i,M,s.hits(n,i,M),s.feet(n,M)))
    return s,out
if __name__=='__main__':
    import time;t=time.time();from core import terrain as T_
    d=pickle.load(open(next((a for a in sys.argv[1:] if a[-4:]=='.pkl'),O.BUILD+'/street.pkl'),'rb'));s,R=run(d);a=b=c=0
    for n,i,M,h,f in R:
        u=M[0,3]-float(T_.street_x(M[1,3]));up,dn=-np.nanmax(f),np.nanmax(f);x=bool(h) and h[0][0]>LIM;y=up>LIM;z=dn>LIM;a+=x;b+=y;c+=z
        if x or y or z or '--all' in sys.argv: print(f'{n}#{i} u={u:.2f} y={M[1,3]:.2f} yaw={np.degrees(np.arctan2(M[1,0],M[0,0])):.0f}','足',[round(v*100,1) for v in f],'cm','めり込み',[(round(r[0]*100,1),r[1],r[2],r[3]) for r in h if r[0]>LIM*.6][:5])
    print('調べた数',len(R),'めり込み',a,'浮き',b,'沈み',c,round(time.time()-t,1),'秒')
