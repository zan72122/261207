"""町の人・動物・雪だるま・橇の立ち方の点検と修理(3cm 基準)。street/stand.py の部品(体の抜き出し・細分)を読むだけで使う。
stance.py [pkl] [--solve] … 点検。--solve は位置と傾きだけを直した行列を stance_fix.pkl へ書く。build.py が保存の直前に apply() で当てる"""
import sys,os,pickle,time,collections;D=os.path.dirname(os.path.abspath(__file__));W=os.path.dirname(os.path.dirname(D));sys.path[:0]=[p for p in(D,W,W+'/districts/street') if p not in sys.path]
import numpy as np
from core.mb import *
LIM=.03;H=.015;REACH=0.;FIX=D+'/stance_fix.pkl';FIG=('folk','goat','snowman','sled_','sleigh','cat','sweep')
GM=('snow_fine','snow_packed','town_road','town_rut','town_ice','town_icecut','ashlar','stone')
def apply(d):
    F=pickle.load(open(FIX,'rb')) if os.path.exists(FIX) else {};k=0
    for (n,i),(M0,X) in F.items():
        I=d['inst'].get(n,[])
        if i<len(I) and np.abs(np.asarray(I[i][0])-M0).max()<1e-4: I[i]=(np.asarray(X,np.asarray(I[i][0]).dtype),)+tuple(I[i][1:]);k+=1
        else: print('立ち直しを当てられない',n,i)
    print('立ち直し',k,'/',len(F))
def tools():
    global ST,GT,nt,edt,fill;b=sys.dont_write_bytecode;sys.dont_write_bytecode=True
    import stand as ST,gaptest as GT;from core import native as nt;from scipy.ndimage import distance_transform_edt as edt,binary_fill_holes as fill;sys.dont_write_bytecode=b
def solid(T):
    lo=T.reshape(-1,3).min(0)-2*H;n=np.ceil((T.reshape(-1,3).max(0)+2*H-lo)/H).astype(int);c=np.zeros((n[0],n[1],n[2]+1));N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])
    for t,m in zip(T,N):
        if abs(m[2])<1e-12: continue
        a=np.maximum(0,np.ceil((t[:,:2].min(0)-lo[:2])/H-.5).astype(int));b=np.floor((t[:,:2].max(0)-lo[:2])/H-.5).astype(int)
        if (b<a).any(): continue
        ix,iy=[q.ravel() for q in np.meshgrid(np.arange(a[0],b[0]+1),np.arange(a[1],b[1]+1),indexing='ij')];x=lo[0]+(ix+.5)*H;y=lo[1]+(iy+.5)*H;e=[(t[(k+1)%3,0]-t[k,0])*(y-t[k,1])-(t[(k+1)%3,1]-t[k,1])*(x-t[k,0]) for k in range(3)];o=((e[0]>=0)&(e[1]>=0)&(e[2]>=0))|((e[0]<=0)&(e[1]<=0)&(e[2]<=0))
        if o.any(): z=t[0,2]-((x-t[0,0])*m[0]+(y-t[0,1])*m[1])/m[2];np.add.at(c,(ix[o],iy[o],np.clip(np.ceil((z[o]-lo[2])/H-.5).astype(int),0,n[2])),np.sign(m[2]))
    dn=-np.cumsum(c,2)[...,:-1];up=c.sum(2)[...,None]+dn;o=(dn>.5)&(up>.5);return lo,(edt(o)*H).astype(np.float32)
def feet_of(n,p):
    """接地する所の点の組(局所座標)。人=靴2、獣=脚4、橇=滑り木の前後左右、雪だるま=底"""
    T,Q,N=GT.parts(p['mesh'],'',False)
    if n[:4]=='folk': return [ST.dice(t,np.full(3,-9.),np.full(3,9.))[0] for t in ST.body(n,p)[1]]
    if n=='sweep': k=np.array([x=='timber_tar' for x in N])[Q];T=T[k];T=T[(T.mean(1)[:,0]<-.55)&(T.mean(1)[:,0]>-1.1)&(T.mean(1)[:,2]<.6)]
    z0=T[...,2].min();lim=.06 if n!='sweep' else .5;P=ST.dice(T[T[...,2].min(1)<z0+lim],np.array([-9,-9,z0-1]),np.array([9,9,z0+lim]))[0];P=P[P[:,2]<z0+(.05 if n!='sweep' else .5)]
    if n[:7]=='snowman' or n=='cat': return [P]
    c=(P[:,:2].min(0)+P[:,:2].max(0))/2;yb=(P[:,1]>c[1]).astype(int) if n[:6]!='sleigh' else np.digitize(P[:,1],(0.,1.5,3.2));g=(P[:,0]>c[0])*8+yb;return [P[g==k] for k in np.unique(g)]
class Scene:
    def __init__(s,d,others=('street',)):
        from core import out as O,ground;s.d=d;s.F=[(n,i,np.asarray(M,float)) for n in d['protos'] if n.startswith(FIG) for i,(M,*_) in enumerate(d['inst'][n])];C=np.array([M[:2,3] for *_,M in s.F]);x0,y0=-520,-380;g=np.zeros((1000,1100),bool)
        for x,y in np.floor(C).astype(int): g[max(x-x0-4,0):x-x0+5,max(y-y0-4,0):y-y0+5]=True
        def near(T):
            c=np.floor(T.mean(1)[:,:2]).astype(int)-[x0,y0];o=((c>=0)&(c<g.shape)).all(1);c=np.clip(c,0,np.array(g.shape)-1);return (o&g[c[:,0],c[:,1]])|(np.ptp(T[:,:,:2],axis=1).max(1)>4.)
        G=[];s.W=[]
        for n,m in d['meshes'].items():
            T=m['V'][m['F']].astype(float);q=np.array([x in GM for x in m['mats']])[m['M']];k=near(T);G.append(T[k&q]);r=k&~q
            if r.any(): s.W.append((n,T[r],np.array(m['mats'])[m['M'][r]]))
        for m in ground.build(d['cuts'],d['delta']): T=np.asarray(m['V'],float)[np.asarray(m['F'],np.int64)];G.append(T[near(T)])
        s.G=np.concatenate(G);s.Gl,s.Gh=s.G.min(1),s.G.max(1);s.P={};s.o=[]
        for q,e in [('',d)]+[(q,O.load(q)) for q in others]:
            for n,p in e['protos'].items():
                I=e['inst'].get(n)
                if not I or n[:5] in('crumb','chunk'): continue
                T,Q,N=GT.parts(p['mesh'],'',True)
                if not len(N): continue
                R=float(np.abs(T.reshape(-1,3)[:,:2]).max(0).max())*1.42;J=[(q+n,i,np.asarray(M,float)) for i,(M,*_) in enumerate(I)]
                if q: J=[j for j in J if (np.hypot(*(C-j[2][:2,3]).T)<R*1.1+2).any()]
                if J: s.P[q+n]=(T,np.array(N)[Q],R);s.o+=J
            if q:
                for n,m in e['meshes'].items():
                    if len(m['F']) and not n.startswith(ST.GROUND): T=m['V'][m['F']].astype(float);k=near(T);k.any() and s.W.append((q+':'+n,T[k],np.array(m['mats'])[m['M'][k]]))
        s.oc=np.array([M[:2,3] for *_,M in s.o]);s.oR=np.array([s.P[n][2]*np.linalg.norm(M[:3,0]) for n,_,M in s.o]);s.B={};s.K={}
        for n in {f[0] for f in s.F}:
            p=d['protos'][n];s.K[n]=feet_of(n,p)
            if n in('sweep',): continue
            T=ST.body(n,p)[0] if n[:4]=='folk' or n[:7]=='snowman' or n=='cat' else GT.parts(p['mesh'],'',False)[0];s.B[n]=solid(T)
        s.cand=np.concatenate([np.asarray(l['V'],float) for l in d['lights'] if l['spd']=='candle' and l['kind']!='sphere']+[np.zeros((0,3))])
    def grid(s,n,i,M,reach):
        """足もとの高さの升(2cm)。猫と掃除人は屋根(下にある家の面)を地面とする"""
        q=np.concatenate(s.K[n])@M[:3,:3].T+M[:3,3];b=q[:,:2].min(0)-reach-.15;e=q[:,:2].max(0)+reach+.15;zb=q[:,2].min();T=s.G[((s.Gh[:,:2]>b)&(s.Gl[:,:2]<e)).all(1)&(s.Gh[:,2]<zb+.60)&(s.Gh[:,2]>zb-2.)]
        if n in('cat','sweep'):
            A=[]
            for j in np.flatnonzero(np.hypot(*(s.oc-M[:2,3]).T)<s.oR+2):
                m,i2,M2=s.o[j]
                if m==n and n!='sweep': continue
                X,N,_=s.P[m];X=X[np.char.startswith(N.astype(str),'snow')|np.isin(N,('slate','rooftile','shingle','trim_dark','timber_tar') if m!=n else ())]@M2[:3,:3].T+M2[:3,3];A.append(X[((X.max(1)[:,:2]>b)&(X.min(1)[:,:2]<e)).all(1)&(X[...,2].max(1)<zb+.9)])
            T=np.concatenate(A)
        w,h=np.ceil((e-b)/.02).astype(int)
        if not len(T): return b,np.full((h,w),np.nan)
        Z,_,I=nt.raster_top(np.ascontiguousarray(T.reshape(-1,3)),np.arange(len(T)*3).reshape(-1,3),float(b[0]),float(b[1]),.02,int(w),int(h));return b,np.where(I>=0,Z,np.nan)
    def sink(s,n,M,g):
        """接地点の組ごとの沈み(+)・浮き(-) m と中心"""
        b,Z=g;r=[];c=[]
        for P in s.K[n]:
            q=P@M[:3,:3].T+M[:3,3];lw=q[:,2].min();q=q[q[:,2]<lw+.03];x=((q[:,:2]-b)/.02).astype(int);o=((x>=0)&(x<Z.shape[::-1])).all(1);v=Z[x[o,1],x[o,0]]-(lw if n[:4]=='folk' or n=='cat' or n[:7]=='snowman' or n=='goat' else q[o,2]);r.append(float(np.nanmedian(v)) if len(v) and np.isfinite(v).any() else np.nan);c.append(q[:,:2].mean(0))
        return np.array(r),np.array(c)
    def obst(s,n,i,M,reach):
        if n not in s.B: return []
        lo0,E=s.B[n];c=np.array([(x,y,z) for x in(lo0[0],lo0[0]+E.shape[0]*H) for y in(lo0[1],lo0[1]+E.shape[1]*H) for z in(lo0[2],lo0[2]+E.shape[2]*H)])@M[:3,:3].T+M[:3,3];lo,hi=c.min(0)-[reach,reach,.35],c.max(0)+[reach,reach,.35];r=np.hypot(*(hi-lo)[:2])/2;A=[];m0=(lo+hi)[:2]/2
        def put(nm,T,N):
            k=(T.max(1)>lo).all(1)&(T.min(1)<hi).all(1)
            if k.any(): P,J=ST.dice(T[k],lo,hi);len(P) and A.append((nm,P,N[np.flatnonzero(k)[J]]))
        for j in np.flatnonzero(np.hypot(*(s.oc-m0).T)<s.oR+r):
            m,i2,M2=s.o[j]
            if m==n and i2==i: continue
            T,N,_=s.P[m];put(f'{m}#{i2}',T@M2[:3,:3].T+M2[:3,3],N)
        for nm,T,N in s.W: put(nm,T,N)
        return A
    def hits(s,n,M,A,lim=0.):
        if n not in s.B: return []
        lo0,E=s.B[n];IM=np.linalg.inv(M);k=np.linalg.norm(M[:3,0]);R=[]
        for nm,P,N in A:
            x=np.floor((P@IM[:3,:3].T+IM[:3,3]-lo0)/H).astype(int);o=((x>=0)&(x<E.shape)).all(1)
            if o.any():
                e=E[tuple(x[o].T)];j=int(e.argmax())
                if e[j]*k>lim: R.append((float(e[j]*k),nm,str(N[o][j]),P[o][j].round(2).tolist()))
        return sorted(R,reverse=True)
def bad(n,h,f):
    v=f[np.isfinite(f)];p=bool(h) and h[0][0]>LIM
    if not len(v): return p,False,False
    if n[:7]=='snowman': return p,v.min()<0,v.max()>.30   # 底の球は埋めて据えるので、沈みは胴が隠れる深さだけ
    return p,v.min()<-LIM and n!='cat',v.max()>LIM   # 猫は棟の雪をまたいで座る。腹が触れていれば浮きではない
def look(a):
    """点検し、外れていればその場で高さと傾きだけを合わせてみる"""
    n,i,M=a;g=S_.grid(n,i,M,0.);f,_=S_.sink(n,M,g);A=S_.obst(n,i,M,0.);h=S_.hits(n,M,A);q=None
    if n=='sweep': X=M.copy();X[2,3]-=.085;q=(X,S_.sink(n,X,g)[0],[])   # 掃除人・はしご・煙突は一つの型。長靴が屋根の雪に触れる高さまで全体を下げる
    elif any(bad(n,h,f)):
        r=pose(n,M.copy(),g,.10 if n[:4]=='folk' else .40)
        if r is not None: q=(r[0],r[1],S_.hits(n,r[0],A,.012)[:2])
    return n,i,M,h,f,q
def pose(n,X,g,smax):
    """高さと傾きを足もとに合わせる。人は体を鉛直に保つ縦のずらし、獣と橇は面に沿う回転。→ (行列, 残りのずれ)"""
    tgt=.10 if n[:7]=='snowman' else .010
    for _ in range(3):
        f,c=S_.sink(n,X,g)
        if not np.isfinite(f).all(): return None
        if len(f)==1: X=X.copy();X[2,3]+=f[0]-tgt;continue
        c0=c.mean(0);d=c-c0
        if len(f)==2: v=d[1]-d[0];L=np.linalg.norm(v);sl=(f[1]-f[0])/L*v/L
        else: sl=np.linalg.lstsq(np.c_[d,np.ones(len(d))],f,rcond=None)[0][:2]
        base=getattr(pose,'t',{});q=np.linalg.norm(sl);sl=sl*min(1.,smax/max(q,1e-9));A=np.eye(4)
        if n[:4]=='folk': A[2,:2]=sl;A[2,3]=-sl@c0;X=A@X;smax=max(smax-q,0.)
        else:
            m=nrm(np.array([-sl[0],-sl[1],1.]));u=np.cross([0,0,1.],m);z=np.linalg.norm(u);R=np.eye(4)
            if z>1e-6: k=u/z;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);R[:3,:3]=np.eye(3)+z*K+(1-m[2])*K@K
            p=np.array([*c0,X[2,3]]);X=trans(*p)@R@trans(*-p)@X;smax=max(smax-q,0.)
        f,_=S_.sink(n,X,g)
        if not np.isfinite(f).all(): return None
        X=X.copy();X[2,3]+=(f.min()+f.max())/2-tgt
    f,_=S_.sink(n,X,g);return (X,f) if np.isfinite(f).all() else None
def one(a):
    n,i,M,h0,f0,_=a;lamp=n.endswith('carry') and len(S_.cand) and bool(((np.hypot(*(S_.cand[:,:2]-M[:2,3]).T)<.5)&(abs(S_.cand[:,2]-M[2,3]-1.23)<.25)).any());big=n[:4] in('sled','slei');reach=0. if lamp or n in('cat','sweep') else REACH or (.6 if big else .9);g=S_.grid(n,i,M,reach);A=S_.obst(n,i,M,reach);C=[np.zeros(2)]
    for q in np.arange(.05,reach+1e-6,.10 if big else .05): k=max(8,int(q*40) if not big else 12);C+=[q*np.array([np.cos(t),np.sin(t)]) for t in np.arange(k)*2*np.pi/k]
    smax=.10 if n[:4]=='folk' else .40;best=None;t=time.time()
    for c in C:
        X=M.copy();X[:2,3]+=c;r=pose(n,X,g,smax)
        if r is None: continue
        X,f=r;e=np.abs(f-(.10 if n[:7]=='snowman' else .010)).max();h=S_.hits(n,X,A,.012);p=h[0][0] if h else 0.;sc=max(e/.022,p/.020);w=sc+.6*np.hypot(*c)
        if best is None or w<best[0]: best=(w,X,f,h[:2])
        if sc<=1.: break
        if time.time()-t>(5 if not REACH else 22): break
    if best is None: return n,i,M,None,f0,h0,lamp
    return n,i,M,best[1],best[2],best[3],lamp
if __name__=='__main__':
    tools();import multiprocessing as mp;t=time.time();d=pickle.load(open(next((a for a in sys.argv[1:] if a[-4:]=='.pkl'),W+'/build/town.pkl'),'rb'));ONLY=next((set(a[7:].split(',')) for a in sys.argv if a[:7]=='--only='),None);REACH=1.6 if ONLY else 0.;S_=Scene(d);S_.F=[f for f in S_.F if ONLY is None or f'{f[0]}#{f[1]}' in ONLY];OUT=W+('/wip/town/stance_new2.pkl' if ONLY else '/wip/town/stance_new.pkl');print('準備',round(time.time()-t),'秒 対象',len(S_.F),'地面の三角',len(S_.G),flush=True)
    with mp.get_context('fork').Pool(4) as P:
        R=P.map(look,S_.F,chunksize=4);c=collections.Counter();L=[];K=lambda n:'人' if n[:4]=='folk' else n.split('_')[0]
        for r in R:
            b=bad(r[0],r[3],r[4]);k=K(r[0]);c[k,'数']+=1;c[k,'めり込み']+=b[0];c[k,'浮き']+=b[1];c[k,'沈み']+=b[2];c[k,'該当']+=any(b)
            if any(b): L.append(r);print(r[0],r[1],r[2][:3,3].round(1).tolist(),'足cm',(r[4]*100).round(1).tolist(),[(round(x[0]*100,1),x[1],x[2]) for x in r[3][:2]])
        print('点検',{k:{q:c[k,q] for q in('数','めり込み','浮き','沈み','該当')} for k in dict.fromkeys(K(r[0]) for r in R)},round(time.time()-t),'秒',flush=True)
        if '--solve' in sys.argv:
            F={};rest=[];say=lambda n,i,M,X,f,h,lamp='':print('残' if any(bad(n,h,f)) else '直',n,i,lamp,'移動',(X[:3,3]-M[:3,3]).round(3).tolist(),'傾き',round(float(np.linalg.norm((X@np.linalg.inv(M))[2,:2])),3),'足cm',(f*100).round(1).tolist(),[(round(x[0]*100,1),x[1]) for x in h],flush=True)
            m0=lambda n,i:np.asarray(d['inst'][n][i][0]).copy()
            for r in L:
                n,i,M,h,f,q=r
                if q is None or any(bad(n,q[2],q[1])): rest.append(r)
                if q is not None and (n=='sweep' or not any(bad(n,q[2],q[1]))): F[n,i]=(m0(n,i),q[0]);say(n,i,M,*q)
            pickle.dump(F,open(OUT,'wb'));print('その場で直った',len(F),'/',len(L),'横も探す',len(rest),round(time.time()-t),'秒',flush=True)
            for n,i,M,X,f,h,lamp in P.imap_unordered(one,sorted([r for r in rest if r[0]!='sweep'],key=lambda r:(r[0][:4]!='folk',r[0][:4]!='snow')),chunksize=1):
                if X is None: print('解なし',n,i,flush=True);continue
                say(n,i,M,X,f,h,'灯り持ち' if lamp else '')
                old=next(r for r in rest if r[0]==n and r[1]==i);w0=max([x[0] for x in old[3][:1]]+[np.nanmax(np.abs(old[4])) if np.isfinite(old[4]).any() else 9.]);w1=max([x[0] for x in h[:1]]+[np.abs(f).max() if n[:7]!='snowman' else 0.])
                if not any(bad(n,h,f)) or w1<w0*.7: F[n,i]=(m0(n,i),X);pickle.dump(F,open(OUT+'.t','wb'));os.replace(OUT+'.t',OUT)
            print('解いた',len(F),'/',len(L),round(time.time()-t),'秒')
