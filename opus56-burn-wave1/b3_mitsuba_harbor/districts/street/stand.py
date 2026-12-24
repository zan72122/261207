"""街路の人・猫・雪だるま全員の立ち方の点検(監査8回目 E1-801)。
(1) 体(外套・頭・腕・脚)の中へ、ほかの物の面がどれだけ深く入っているか。体を 1.5cm の升に分け、面からの深さを測る。持ち物は体に数えない
(2) 足の裏と、路面・雪面・石段の高さの差。両足の浅い方で浮き、深い方で沈みを見る
stand.py [build/street.pkl] [--all] [--solve] … 3cm を超えた物を表示(--all は全員)。--solve は見つかった分の立ち位置を解いて stand_fix.pkl へ。build.py が保存の直前に当てる"""
import sys,os,pickle,ctypes,hashlib;_d=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[_d,os.path.dirname(os.path.dirname(_d))]
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, binary_fill_holes as fill
import gaptest as GT
from core import out as O, native as nt, ground
H=.015;LIM=.03
WHO=lambda n:n[:4]=='folk' or n=='cat' or n[:7]=='snowman'
GROUND=('road','cob','bank','litter','plaza','lane','kerb','wsteps');SOFT=('crumb',)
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
    c=np.zeros((n[0],n[1],n[2]+1));N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])   # 升の縦の列ごとに、面をまたぐ向きを数える。上下どちらへ見ても内側なら体の中
    for t,m in zip(T,N):
        if abs(m[2])<1e-12: continue
        a=np.maximum(0,np.ceil((t[:,:2].min(0)-lo[:2])/H-.5).astype(int));b=np.floor((t[:,:2].max(0)-lo[:2])/H-.5).astype(int)
        if (b<a).any(): continue
        ix,iy=[q.ravel() for q in np.meshgrid(np.arange(a[0],b[0]+1),np.arange(a[1],b[1]+1),indexing='ij')];x=lo[0]+(ix+.5)*H;y=lo[1]+(iy+.5)*H;e=[(t[(k+1)%3,0]-t[k,0])*(y-t[k,1])-(t[(k+1)%3,1]-t[k,1])*(x-t[k,0]) for k in range(3)];o=((e[0]>=0)&(e[1]>=0)&(e[2]>=0))|((e[0]<=0)&(e[1]<=0)&(e[2]<=0))
        if o.any(): z=t[0,2]-((x-t[0,0])*m[0]+(y-t[0,1])*m[1])/m[2];np.add.at(c,(ix[o],iy[o],np.clip(np.ceil((z[o]-lo[2])/H-.5).astype(int),0,n[2])),np.sign(m[2]))
    dn=-np.cumsum(c,2)[...,:-1];up=c.sum(2)[...,None]+dn;o=(dn>.5)&(up>.5);o=np.stack([fill(o[...,k])&(o[...,k]|(dn[...,k]>.5)) for k in range(n[2])],-1);e=edt(o)*H;np.save(f,e);return lo,e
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
        C=np.array([M[:3,3] for n in s.B for M,_,_ in d['inst'][n]]);cell={(x+i,y+j) for x,y in np.floor(C[:,:2]/2).astype(int).tolist() for i in(-1,0,1) for j in(-1,0,1)};W=[]
        for nm,T,Q,N in s.W:   # 人の近くの三角だけ残す
            if not len(T): continue
            lo,hi=T.min(1),T.max(1);k=(lo[:,:2]<C[:,:2].max(0)+1).all(1)&(hi[:,:2]>C[:,:2].min(0)-1).all(1);T,Q,lo,hi=T[k],Q[k],lo[k],hi[k]
            if not len(T): continue
            k=np.array([tuple(q) in cell for q in np.floor((lo+hi)[:,:2]/4).astype(int).tolist()])|((hi-lo)[:,:2].max(1)>2.);k.any() and W.append((nm,T[k],Q[k],N))
        s.W=W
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
            if (m_==n and i2==i) or m_[:5] in SOFT: continue
            T,Q,N,R=s.P[m_];r=np.linalg.norm(R)*np.linalg.norm(M2[:3,0])+1.
            if abs(M2[0,3]-M[0,3])>r or abs(M2[1,3]-M[1,3])>r: continue
            test(m_+f'#{i2}',T@M2[:3,:3].T+M2[:3,3],Q,N)
        for nm,T,Q,N in s.W: len(T) and test(nm,T,Q,N)
        return sorted(res,reverse=True)
def bad(n,h,f):
    """(めり込み, 浮き, 沈み)。雪玉の底は接地面を作るため埋めてあるので、雪だるまは浮きだけ見る。猫(薪の上)と点灯夫(はしごの上)の足は別に見る"""
    f=np.array(f);k=n[:4]=='folk' and np.nanmin(f)>-.6;return bool(h) and h[0][0]>LIM,(k and np.nanmin(f)<-LIM) or (n[:7]=='snowman' and f[0]<0),k and np.nanmax(f)>LIM
def solve(s,n,i,M,goal=None,reach=1.2,smax=.10):
    """立ち位置を最小限ずらし、両足が雪へ 1cm 沈む高さと足もとの傾き(縦のせん断。体は鉛直のまま)を決める → 行列"""
    lo0,E=s.B[n][1:];k_=np.linalg.norm(M[:3,0]);ctr=M[:3,3].copy();b=ctr+[-reach-.7,-reach-.7,-.6];e=ctr+[reach+.7,reach+.7,2.4];PP=[]
    for m_,i2,M2 in s.obj:
        if (m_==n and i2==i) or m_[:5] in SOFT: continue
        T,Q,N,R=s.P[m_];r=np.linalg.norm(R)*np.linalg.norm(M2[:3,0])+2.6
        if abs(M2[0,3]-ctr[0])>r or abs(M2[1,3]-ctr[1])>r: continue
        T=T@M2[:3,:3].T+M2[:3,3];k=(T.max(1)>b).all(1)&(T.min(1)<e).all(1);k.any() and PP.append(dice(T[k],b,e)[0])
    for nm,T,Q,N in s.W: k=(T.max(1)>b).all(1)&(T.min(1)<e).all(1);k.any() and PP.append(dice(T[k],b,e)[0])
    PP=np.concatenate(PP) if PP else np.zeros((0,3));k=(np.abs(s.Gc-ctr[:2])<reach+1.6).all(1);T=s.G[k];r=.02;w=int(2*(reach+.7)/r);Z,_,ID=nt.raster_top(T.reshape(-1,3),np.arange(len(T)*3).reshape(-1,3),b[0],b[1],r,w,w);Z=np.where(ID>=0,Z,np.nan)
    def gz(p): x=((p[:,:2]-b[:2])/r).astype(int);return float(np.nanmedian(Z[x[:,1],x[:,0]]))   # Z は [y][x]
    boots=[t.reshape(-1,3) for t in s.B[n][0]];C=[np.zeros(2)] if goal is None else [np.asarray(goal,float)-ctr[:2]]
    if goal is None: C+=[q*np.array([np.cos(a),np.sin(a)]) for q in np.arange(.05,reach,.05) for a in np.arange(max(8,int(q*40)))*2*np.pi/max(8,int(q*40))]
    for c in C:
        X=M.copy();X[:2,3]+=c
        if n[:4]=='folk':
            q=[t@X[:3,:3].T+X[:3,3] for t in boots];g=[gz(t) for t in q];lw=[t[:,2].min() for t in q];m_=[t[:,:2].mean(0) for t in q]
            if np.isnan(g).any(): continue
            v=m_[1]-m_[0];L=np.linalg.norm(v);u=v/L;sl=((g[1]-lw[1])-(g[0]-lw[0]))/L
            e_=(sl-np.clip(sl,-smax,smax))*L/2;sl=float(np.clip(sl,-smax,smax))   # 傾きは 0.10 まで。残りは両足で分け合い、1.2cm を超えるなら別の場所
            if abs(e_)>.012: continue
            Hs=np.eye(4);Hs[2,:2]=sl*u;Hs[2,3]=g[0]-lw[0]+e_-.012-sl*u@m_[0];X=Hs@X
        else:
            q=boots[0]@X[:3,:3].T+X[:3,3];X[2,3]+=gz(q)-gz(boots[0]@M[:3,:3].T+M[:3,3])
        if len(PP):
            IM=np.linalg.inv(X);hit=False
            for q_ in(PP[::23],PP):   # 粗く見てから全部を見る
                q_=q_[(np.abs(q_[:,:2]-X[:2,3])<.62).all(1)];x=np.floor((q_@IM[:3,:3].T+IM[:3,3]-lo0)/H).astype(int);o=((x>=0)&(x<E.shape)).all(1)
                if o.any() and E[tuple(x[o].T)].max()*k_>.012: hit=True;break
            if hit: continue
        return X
    return None
FIX=os.path.join(_d,'stand_fix.pkl');GOAL={('folk8',0):(-4.30,38.0)}   # 手で決めた立ち位置(街路の座標 u,y)
def one(a):
    s,(n,i)=CTX,a;from core import terrain as T_;M=np.asarray(s.d['inst'][n][i][0],float);g=GOAL.get((n,i));X=solve(s,n,i,M,None if g is None else (float(T_.street_x(g[1]))+g[0],g[1]))
    if X is None: print('解なし',n,i,flush=True);return a,None
    h2,f2=s.hits(n,i,X),s.feet(n,X);print(n,i,'移動',np.round(X[:3,3]-M[:3,3],3).tolist(),'傾き',round(float(np.linalg.norm((X@np.linalg.inv(M))[2,:2])),3),'足',[round(v*100,1) for v in f2],'めり込み',[(round(r[0]*100,1),r[1]) for r in h2[:2]],flush=True);return a,X
def fixall(s,d,L,n=3):
    """見つかった分だけ直して stand_fix.pkl へ。並列に解くので、直した者どうしは最後にもう一度この点検で見る"""
    import multiprocessing as mp;global CTX;CTX=s
    with mp.get_context('fork').Pool(n) as p: Q=p.map(one,L,chunksize=1)
    F={a:(np.asarray(d['inst'][a[0]][a[1]][0]).copy(),X) for a,X in Q if X is not None};old=pickle.load(open(FIX,'rb')) if os.path.exists(FIX) else {};F={a:(old[a][0] if a in old and np.abs(old[a][1]-M0).max()<1e-4 else M0,X) for a,(M0,X) in F.items()};pickle.dump({**old,**F},open(FIX,'wb'));print('直した数',len(F),'/',len(L),flush=True)
def apply(d):
    """決めておいた立ち直しを当てる。点灯の乱数の種はそのまま。元の位置が変わっていたら当てずに知らせる"""
    F=pickle.load(open(FIX,'rb')) if os.path.exists(FIX) else {};k=0
    for (n,i),(M0,X) in F.items():
        I=d['inst'].get(n,[])
        if i<len(I) and np.abs(np.asarray(I[i][0])-M0).max()<1e-4: I[i]=(np.asarray(X,np.float32),)+tuple(I[i][1:]);k+=1
        else: print('立ち直しを当てられない',n,i)
    return k,len(F)
def run(d,others=('town','harbor')):
    import time;t=time.time();s=Scene(d,others);out=[];print('準備',round(time.time()-t,1),'秒',{n:tuple(v[2].shape)+(round(float(v[2].max()),3),) for n,v in s.B.items()},flush=True)
    for n in d['protos']:
        if WHO(n):
            for i,(M,_,_) in enumerate(d['inst'][n]): M=np.asarray(M,float);out.append((n,i,M,s.hits(n,i,M),s.feet(n,M)))
    return s,out
if __name__=='__main__':
    import time;t=time.time();from core import terrain as T_
    d=pickle.load(open(next((a for a in sys.argv[1:] if a[-4:]=='.pkl'),O.BUILD+'/street.pkl'),'rb'));s,R=run(d);a=b=c=0
    for n,i,M,h,f in R:
        u=M[0,3]-float(T_.street_x(M[1,3]));x,y,z=bad(n,h,f);a+=x;b+=y;c+=z
        if x or y or z or '--all' in sys.argv: print(f'{n}#{i} u={u:.2f} y={M[1,3]:.2f} yaw={np.degrees(np.arctan2(M[1,0],M[0,0])):.0f}','足',[round(v*100,1) for v in f],'cm','めり込み',[(round(r[0]*100,1),r[1],r[2],r[3]) for r in h if r[0]>LIM*.6][:5])
    print('調べた数',len(R),'めり込み',a,'浮き',b,'沈み',c,round(time.time()-t,1),'秒')
    if '--solve' in sys.argv: fixall(s,d,[(n,i) for n,i,M,h,f in R if any(bad(n,h,f))])
