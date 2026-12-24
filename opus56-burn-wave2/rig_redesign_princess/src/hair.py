"""髪：頭に沿った土台＋房＋三つ編みを、1つの距離の場に溶かして1個の塊にする。房の溝は形で、細かい毛流れは頂点色で出す。
左右対称（中央分け）。仕上がりの座標（m）で計算する"""
import numpy as np
from scipy.spatial import cKDTree
from common import *
from skimage.measure import marching_cubes
import body as B
from body import D, head_pt, head_inv
C0=head_pt([0,6.72,.24])
nc,_l=components(B.F,len(B.P0)); _h=np.array([np.abs(B.P0[_l==i,0]).min()<.02 for i in range(nc)])[_l]&(D['ears']<.05)&(B.Q[:,1]>5.75)
_v=B.P0[_h]-C0; _r=np.linalg.norm(_v,axis=1); _k=cKDTree(_v/_r[:,None])
def Rad(d):
    """頭の中心から向き d への、頭皮までの距離"""
    q,i=_k.query(d,k=8); w=1/(q+.02)**2; return (w*_r[i]).sum(-1)/w.sum(-1)
def di(lam,phi): l,p=np.radians(lam),np.radians(phi); return np.stack([np.sin(p)*np.cos(l),np.cos(p)*np.cos(l),np.sin(l)],-1)   # lam: 前+90 後-90, phi: 頭頂0 横90
HL=np.array([[0,7.40],[8,7.33],[18,7.17],[30,7.04],[44,6.955],[56,6.86],[66,6.70],[75,6.50],[84,6.40],[96,6.45],[108,6.45],[120,6.40],[138,6.22],[160,6.05],[181,6.02]])
def scalp(Q):
    ph=np.degrees(np.arctan2(np.abs(Q[...,0]),Q[...,2]-.25)); return Q[...,1]-np.interp(ph,HL[:,0],HL[:,1])+.03*smooth(78,52,ph)
def vol_(d): return .0125+.0135*sat(d[...,1])**3+.004*sat(-d[...,2])                          # 頭頂と後ろをふっくらさせる
def cap_sdf(P):
    v=P-C0; r=np.linalg.norm(v,axis=-1); d=v/np.maximum(r,1e-6)[...,None]; m=scalp(head_inv(P)); R=Rad(d); return (r-R-mix(-.004,vol_(d)-.0022,smooth(-.03,.42,m)))*.9
LOCKS=[]   # (点列, 外向き, 幅, 厚み, 色調, 種類)
def cr(P,n):
    """なめらかな曲線（弦長で均した点列）"""
    from scipy.interpolate import PchipInterpolator, CubicSpline
    P=np.asarray(P,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)]; f=CubicSpline(s/s[-1],P); q=f(np.linspace(0,1,400)); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; return np.stack([np.interp(np.linspace(0,l[-1],n),l,q[:,k]) for k in range(3)],-1)
def lock(path,w,h,tone,taper=(.35,.12),wave=(0,.06,0),kind=0,n=70,rootn=None):
    P=cr(path,n); T=norm(np.gradient(P,axis=0)); O=norm(P-(C0+[0,-.01,0])); low=smooth(C0[1]-.02,C0[1]-.10,P[:,1])[:,None]; O=norm(O*(1-low)+low*norm(P*[1,0,1]-np.array([0,0,.012]))); N=norm(O-T*(O*T).sum(1,keepdims=True)); Bn=np.cross(T,N)
    t=np.linspace(0,1,n); L=np.linalg.norm(np.diff(P,axis=0),axis=1).sum(); a,wl,ph=wave; am=a*smooth(.25,.75,t); an=2*np.pi*t*L/wl+ph; P=P+Bn*(am*np.cos(an))[:,None]+N*(am*.6*np.sin(an))[:,None]
    ww=w*mix(taper[0],1,smooth(0,.30,t))*np.where(t>.62,mix(1,taper[1],(np.maximum(t-.62,0)/.38)**1.5),1); hh=h*mix(.7,1,smooth(0,.25,t))*np.where(t>.62,mix(1,taper[1]*1.2,(np.maximum(t-.62,0)/.38)**1.5),1); LOCKS.append((P,N,ww,hh,tone,kind))
def on(lam,phi,off): d=di(np.array(lam,float),np.array(phi,float)); return C0+d*(Rad(d)+vol_(d)+np.array(off))[:,None]
def onQ(Q,off): v=head_pt(np.array(Q,float))-C0; d=norm(v); return C0+d*(Rad(d)+vol_(d)*smooth(-.1,.5,scalp(np.array(Q,float)))+np.array(off))[:,None]
def build_locks():
    LOCKS.clear(); rg=np.random.default_rng(5); T=lambda: rg.uniform(0,1)
    Y=lambda *a: np.array(a,float)
    # --- 前髪：中央の分け目から、額を三角にあけて、こめかみ→頬の横へ流れ落ちる
    for i in range(5):
        u=i/4; q=mix(np.array([[.03,7.30,1.13],[.20,7.22,1.16],[.42,7.02,1.08],[.60,6.76,.90],[.71,6.48,.70]]),np.array([[.03,7.62,.52],[.30,7.56,.50],[.60,7.26,.46],[.76,6.90,.36],[.81,6.50,.24]]),u)
        top=onQ(q,mix(np.array([-.0030,.0055,.0080,.0090,.0095]),np.array([-.0040,.0008,.0025,.0035,.004]),min(1,u*1.5))+(.0016 if i%2 else -.0008)); x=.0800+.0055*u; z=.062-.056*u
        zm=.030; fall=np.stack([Y(x,1.055,z-.004),Y(x+.003,1.030,zm+(z-zm)*.75-.006),Y(x+.001-.004*abs(u-.5),1.008,zm+(z-zm)*.50-.006),Y(x-.006,.986+.012*abs(u-.4),zm+(z-zm)*.22-.001)]); lock(np.r_[top,fall],.0140+.003*u,.0066,T(),(.40,.17),(.0022,.070,.9*i),1)
    # --- 横：耳の上を通って後ろへ
    for i,l0 in enumerate(np.linspace(22,-6,6)):
        u=i/5; top=on([l0,l0-4,l0-12,l0-24,l0-36],[1.5,28,58,84,100-14*u],np.array([-.0045,.0004,.0015,.0020,.002])+(.0018 if i%2 else -.0008)); x=.088-.020*u; z=-.006-.046*u
        fall=np.stack([Y(x+.002,1.030,z-.006),Y(x+.007,.995,z-.014),Y(x+.004,.965,z-.020),Y(x-.006,.938-.006*np.sin(i*2.1),z-.014)]); lock(np.r_[top,fall],.0190,.0085,T(),(.38,.17),(.0045,.085,1.1*i),2)
    # --- 後ろ：頭頂から背中へ
    for i,p in enumerate(np.linspace(6,80,7)):
        u=i/6; l1=-20-6*u; top=on([-8,l1-6,l1-26,l1-42,-66+10*u],[p*.10,p*.50,p*.85,p*1.05,min(p*1.75,88)],np.array([-.0050,-.0005,.0015,.002,.002])+(.0018 if i%2 else -.0008)); a=top[-1]; x=max(a[0],.008); z=min(a[2],-.050)
        fall=np.stack([Y(x*1.02+.002,1.028,z-.012),Y(x*1.08+.002,.992,z-.024),Y(x*1.06+.002,.958,z-.030),Y(x*.93+.001,.922+.012*u+.007*np.sin(i*2.6),z-.022)]); lock(np.r_[top,fall],.0190,.0100,T(),(.34,.17),(.0050,.088,.9*i+.4),3)
    # --- 襟足：すき間を作らない芯の層
    for i,p in enumerate(np.linspace(4,86,7)):
        u=i/6; a=on([-50+22*u],[min(p*1.15,92)],[-.004])[0]; x=.006+.072*u; z=-.066+.050*u*u
        lock(np.stack([a,Y(x,1.026,z-.004),Y(x*1.03,.992,z-.012),Y(x*1.0,.964,z-.014),Y(x*.94,.944,z-.012)]),.0215,.0130,T()*.5,(.8,.45),(.0025,.080,1.7*i),4)
    # --- 三つ編みの冠
    K=np.array([[.26,7.56,.60],[.50,7.46,.44],[.68,7.32,.20],[.75,7.13,-.10],[.65,6.96,-.44],[.42,6.85,-.70],[.0,6.80,-.80]]); v=head_pt(K)-C0; d=norm(v); P=C0+d*(Rad(d)+vol_(d)+mix(.001,.0105,smooth(0,.22,np.linspace(0,1,len(K)))))[:,None]; A=cr(P,300); L=np.linalg.norm(np.diff(A,axis=0),axis=1).sum()
    Tn=norm(np.gradient(A,axis=0)); O=norm(A-C0); N=norm(O-Tn*(O*Tn).sum(1,keepdims=True)); Bn=np.cross(Tn,N); t=np.linspace(0,1,300); sc=mix(.50,1.12,smooth(0,.25,t)); per=L/round(L/.040)
    for s in range(3):
        ph=2*np.pi*(t*L/per+s/3); p=A+Bn*(.0098*np.sin(ph)*sc)[:,None]+N*(.0050*np.sin(2*ph)*sc)[:,None]; LOCKS.append((p,N,.0068*sc,.0060*sc,.30+.2*s,5))
import os
H=float(os.environ.get('HAIRH','.0011'))
def field():
    build_locks(); lo=np.array([-3*H,.895,-.150]); hi=np.array([.118,1.225,.135]); n=np.ceil((hi-lo)/H).astype(int); ax=[lo[k]+np.arange(n[k])*H for k in range(3)]; ax[0]=(np.arange(n[0])-2)*H; n[0]=len(ax[0])
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32); vol=np.full(tuple(n),.02,np.float32)
    m=(np.linalg.norm(G-C0,axis=-1)<.155)&(G[...,1]>1.0); vol[m]=cap_sdf(G[m].astype(float))
    from sdf import loft
    m=(G[...,1]<1.075)&(G[...,2]<-.02); vol[m]=np.minimum(vol[m],loft(G[m],1,[(1.06,0,-.060,.066,.020),(1.02,0,-.070,.071,.019),(.985,0,-.080,.070,.017),(.955,0,-.082,.064,.013)],2.4))   # 後ろ髪の芯
    for q in LOCKS:
        for sx in (1,-1):                                       # 反対側の房も中央の近くでは効く
            P=q[0]*[sx,1,1]
            if sx<0 and P[:,0].max()<-.03: continue
            pad=max(q[2].max(),q[3].max())+.006; a=np.maximum(((P.min(0)-pad-[ax[0][0],lo[1],lo[2]])/H).astype(int),0); b=np.minimum(((P.max(0)+pad-[ax[0][0],lo[1],lo[2]])/H).astype(int)+1,n)
            if (a>=b).any(): continue
            sl=tuple(slice(i,j) for i,j in zip(a,b)); k=.0020 if q[5]!=5 else .0005; o=vol[sl]; g=G[sl]
            c=np.zeros(tuple(-(-(b-a)//6)),bool); ci=((P-[ax[0][a[0]],ax[1][a[1]],ax[2][a[2]]])/H/6).astype(int); r=int(np.ceil(pad/H/6))+0; sh=np.array(c.shape)      # 房の近くの箱だけ計算する
            near=cKDTree(P).query((np.stack(np.meshgrid(*[np.arange(z) for z in sh],indexing='ij'),-1).reshape(-1,3)+.5)*6*H+[ax[0][a[0]],ax[1][a[1]],ax[2][a[2]]])[0].reshape(sh)<pad+5.3*H
            M=np.repeat(np.repeat(np.repeat(near,6,0),6,1),6,2)[:o.shape[0],:o.shape[1],:o.shape[2]]; d=dist(g[M].astype(float),q,sx)[0]; oo=o[M]; h=np.maximum(k-np.abs(oo-d),0)/k; o[M]=np.minimum(oo,d)-h*h*k*.25
    d=di(0,0); y=G[...,1]; q=np.exp(-(G[...,0]/.0032)**2)*smooth(1.135,1.165,y)*smooth(-.050,-.015,G[...,2]); vol+=.0042*q                            # 分け目の溝
    return vol,ax
_trees={}
def dist(g,q,sx=1,full=False):
    P,N,w,h,tone,kind=q; key=(id(P),sx)
    if key not in _trees: M=np.array([sx,1,1]); T=norm(np.gradient(P,axis=0)); _trees[key]=(cKDTree(P*M),P*M,T*M,N*M,P)
    tr,P,T,N,_=_trees[key]; mx=max(w.max(),h.max())+.006; dd,i=tr.query(g,distance_upper_bound=mx,workers=4); ok=np.isfinite(dd); D_=np.full(len(g),.02); U=np.zeros((len(g),3)); i=i[ok]; r=g[ok]-P[i]; st=np.linalg.norm(P[1]-P[0]); s=np.clip((r*T[i]).sum(1),-st,st); f=np.clip(i+s/st,0,len(P)-1); j=np.floor(f).astype(int); j=np.minimum(j,len(P)-2); a=(f-j)[:,None]
    c=P[j]*(1-a)+P[j+1]*a; n=norm(N[j]*(1-a)+N[j+1]*a); t=norm(T[j]*(1-a)+T[j+1]*a); b=np.cross(t,n)*sx; r=g[ok]-c; w_=np.interp(f,np.arange(len(w)),w);h_=np.interp(f,np.arange(len(h)),h); x=(r*b).sum(1)/w_;y=(r*n).sum(1)/h_; e=(r*t).sum(1); an=np.arctan2(y,x); rr=np.sqrt(x*x+y*y); mn=np.minimum(w_,h_)
    gk=smooth(.0022,.0060,mn); gv=gk*(.055*np.cos(an*7+3*tone*7+f*.03)+.035*np.cos(an*13+tone*20-f*.05)) if kind!=5 else .045*np.cos(an*9+f*.35); D_[ok]=np.hypot((rr-1-gv)*mn*mix(1,1.0,0),np.maximum(np.abs(e)-st,0))*np.sign(rr-1-gv); U[ok]=np.stack([f/(len(P)-1),an,rr],1); return D_,U
def hair():
    vol,ax=field(); x=np.array(ax[0]); full=np.concatenate([vol[:2:-1],vol[2:]],0); org=np.array([-x[-1],ax[1][0],ax[2][0]]); full[[0,-1]]=.02;full[:,[0,-1]]=.02;full[:,:,[0,-1]]=.02; full=np.where(np.abs(full)<.02*H,.02*H,full)
    V,T,_,_=marching_cubes(full,0,spacing=(H,)*3,allow_degenerate=False); V=V+org
    if (np.cross(V[T[:,0]],V[T[:,1]])*V[T[:,2]]).sum()<0: T=T[:,::-1]
    nc,l=components(T,len(V)); k=np.bincount(l).argmax(); T=T[(l[T]==k).all(1)]; V,T,_=compact(V.astype(float),T); A=lap(T,len(V)); 
    for _ in range(2): V=V+.45*(A@V-V)
    V=V-.0*V; N=vnormals(V,T)
    # 毛流れの色：いちばん近い房の、向きに沿った筋
    g=V.copy(); g[:,0]=np.abs(g[:,0]); D_=np.full((len(LOCKS)+1,len(V)),.03,np.float32); X_=np.zeros_like(D_); Kx=np.zeros_like(D_)
    v=g-C0; stc=noise(np.stack([v[:,2]*300,v[:,1]*30,v[:,0]*30],-1)); D_[-1]=.0035; X_[-1]=.40+.30*stc
    for i,q in enumerate(LOCKS):                                   # 近い房どうしの色を混ぜ、境目の角ばった斑を出さない
        d,u=dist(g,q); m=d<.02; f,an,rr=u[m].T; tn=q[4]; sg=np.stack([an*3.2+tn*50,f*3.0,0*f+tn*31],-1); st=noise(sg)*.6+noise(sg*[3.1,1.5,1])*.5; D_[i]=d; X_[i,m]=.42+.36*(tn-.5)+.40*st+.28*f-.10*(q[5]==4)
    w=np.exp(-(D_-D_.min(0))/.0011); x=sat((w*X_).sum(0)/w.sum(0)); st=noise(np.stack([v[:,0]*260,v[:,1]*20,v[:,2]*120],-1)); kind=np.r_[[q[5] for q in LOCKS],0][D_.argmin(0)]; L=mix(.52,.790,x); C=mix(.088,.108,x); Hh=mix(64,82,x); Qh=head_inv(g)
    hl=np.exp(-((V[:,1]-1.128-.010*st)/.013)**2)*(kind<4)*(.35+.65*sat(.5+st)); L=L+.075*hl; Hh=Hh+4*hl
    cv=(A@V-V); cv=(cv*N).sum(1)/H; cv=A@(A@cv); L=L-.16*np.clip(cv*2.2,0,1)+.05*np.clip(-cv*2.2,0,1); L=L-.055*np.exp(-np.maximum(scalp(Qh),0)/.10)*(V[:,2]>.02)
    return V,T,oklch(L,C,Hh),N
def register(reg):
    import sys; reg('hair',sys.modules[__name__],hair,34000,wc=.55)
