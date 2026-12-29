"""身頃・袖・帯・スカート・マント・刺繍。どれも流れに沿った格子で作る（ひだ・縞・縁取りの境目に列を合わせる）"""
import numpy as np
from common import *
import skeleton as K
from skeleton import *
from limbs import loft_table
ROSE=(.840,.078,4); ROSE_D=(.700,.120,4); LILAC=(.735,.085,300); GOLD=(.785,.108,80)
lab=lambda c: to_oklab(oklch(*c))
# ---------------- 身頃
TORSO=[(.60,.022,.084,.060),(.655,.0235,.0745,.0560),(.690,.0240,.0672,.0510),(.708,.0240,.0655,.0498),(.735,.0245,.0672,.0508),(.78,.0245,.0735,.0535),(.825,.0225,.0805,.0560),(.865,.0195,.0862,.0560),(.895,.0170,.0900,.0535),(.925,.0140,.0880,.0470),(.950,.0120,.0700,.0400)]
def top_y(a):
    """襟ぐりの高さ：前はゆるいハート形、横は肩の上、後ろは少し低い"""
    c=np.cos(a); f=np.clip(c,0,1); s=np.abs(np.sin(a)); return .9270-.030*f**1.2+.0065*np.exp(-((np.abs(a)-.38)/.22)**2)-.0030*np.exp(-(a/.10)**2)-.018*np.clip(-c,0,1)
def bod_pt(a,y,off=0.):
    cz,rx,rz=loft_table(TORSO,y); s,c=np.sin(a),np.cos(a); pw=2/2.25; ch=.0035*np.exp(-((np.abs(np.asarray(a))-.42)/.36)**2-((y-.862)/.030)**2)
    return np.stack([(rx+off)*np.sign(s)*np.abs(s)**pw,y+0*a,cz+(rz+off+ch)*np.sign(c)*np.abs(c)**pw],-1)
def bodice():
    nu,nv=72,17; a=np.arange(nu)/nu*2*np.pi; a=np.where(a>np.pi,a-2*np.pi,a); vs=np.r_[np.linspace(0,.93,nv-3),.965,.992,1.0]; yt=top_y(a); P=[]
    for j,v in enumerate(vs):
        y=.692+(yt-.692)*v; e=[0,0,0]; off=.0036+.0012*smooth(.945,.965,v)-.0030*smooth(.994,1.0,v); r=bod_pt(a,y,off)
        # 切り替え線：前に 2 本、後ろに 2 本のわずかな谷
        sm=sum(np.exp(-(((a-c+np.pi)%(2*np.pi)-np.pi)/.045)**2) for c in(.52,-.52,2.5,-2.5)); r=r-norm(r-[0,0,K.SKC])*[1,0,1]*(.0016*sm*smooth(1,.9,v))[:,None]; P.append(r)
    P.append(bod_pt(a,.692+(yt-.692)*.985,.0004)); V=np.concatenate(P); T=grid(len(P),nu); T=orient(V,T); N=vnormals(V,T); nn=len(P); A_=np.tile(a,nn); Vv=np.repeat(np.r_[vs,1.],nu)
    c=mix(np.broadcast_to(lab(ROSE),(len(V),3)),lab((.895,.040,30)),smooth(1.05,.0,np.abs(A_)/.50)*.55*(np.abs(A_)<.52)); sm=sum(np.exp(-(((A_-q+np.pi)%(2*np.pi)-np.pi)/.050)**2) for q in(.52,-.52,2.5,-2.5)); c[:,0]-=.055*sm; c[:,1]+=.018*sm
    c=mix(c,lab(GOLD),smooth(.950,.964,Vv)); return V,T,from_oklab(c),N,K.w_torso(V,arm=.35)
# ---------------- 帯
def sash():
    nu=48; a=np.arange(nu)/nu*2*np.pi; rows=[(.6870,.0010,0),(.6885,.0066,1),(.6915,.0066,1),(.6920,.0076,0),(.7010,.0092,0),(.7110,.0076,0),(.7115,.0066,1),(.7145,.0066,1),(.7160,.0010,0)]; P=[];C=[]
    for y,o,g in rows: dip=-.010*np.clip(np.cos(a),0,1)**6*(1 if y<.70 else .55); p=bod_pt(a,y+0*a,o); p[:,1]+=dip; P.append(p); q=.012*np.cos(a*9); C.append(np.broadcast_to(lab(GOLD if g else (.660,.130,358)),(nu,3))+np.stack([q*(1-g),0*q,0*q],1))
    V=np.concatenate(P);T=orient(V,grid(len(rows),nu)); return V,T,from_oklab(np.concatenate(C)),vnormals(V,T),K.w_torso(V,arm=0.)
# ---------------- パフスリーブ
def sleeves():
    npl=12; nc=npl*4; ph=np.arange(nc)/nc*2*np.pi; hd=K.AX; up=K.AU; z=np.array([0,0,1.])
    # 中心線：肩の縫い目（ほぼ横向き）から腕の向きへ曲がる
    S=np.array([[.0800,.9080,.0140],[.0960,.9120,.0143]]+[(U+hd*t).tolist() for t in(.018,.040,.062,.0755,.0830,.0895,.0960)]); D=np.array([[1,-.05,0.],[1,-.25,0]]+[hd.tolist()]*7)
    RU=np.array([.0280,.0405,.0530,.0545,.0450,.0330,.0318,.0320,.0378]); RZ_=np.array([.0330,.0430,.0530,.0545,.0460,.0345,.0332,.0334,.0392]); pl=np.array([0,.0012,.0030,.0036,.0026,.0008,.0,.0,.0026]); s=np.arange(9.); t=np.r_[0,.5,1,1.5,2,2.6,3.2,3.8,4.4,4.99,5.05,5.35,5.38,6.62,6.65,7.0,7.5,8.0,7.92,7.45,6.95]; di=np.r_[np.zeros(18),.0010,.0020,.0030]
    from scipy.interpolate import PchipInterpolator as PI
    c=PI(s,S)(t); d=norm(PI(s,D)(t)); ru,rz,am=PI(s,RU)(t),PI(s,RZ_)(t),PI(s,pl)(t); V=[];C=[]
    for i in range(len(t)):
        u=norm(up-d[i]*(up@d[i])); w=np.cross(d[i],u); w=w*np.sign(w[2]); arch=1-.20*smooth(.1,-1,np.cos(ph))*smooth(0,2,t[i])*smooth(5,3.6,t[i]); sq=np.sin(ph*npl/1.0*1.0); fold=np.abs(np.cos(ph*npl/2))**.7*2-1
        if t[i]>=7.2: fold=np.cos(ph*npl*.5)
        r1=(ru[i]*arch+am[i]*fold-di[i])[:,None]; r2=(rz[i]+am[i]*fold-di[i])[:,None]; V.append(c[i]+u*r1*np.cos(ph)[:,None]+w*r2*np.sin(ph)[:,None]+(up*.004*smooth(1,3,t[i])*smooth(5,4,t[i])))
        band=5.0<=t[i]<=7.0 and di[i]==0; edge=t[i] in(5.05,6.95); k=np.floor((np.arange(nc)+.5*0)/4).astype(int)%2; stripe=np.where((np.arange(nc)%8)>=4,1.,0.); stripe=np.where(np.isin(np.arange(nc)%8,[0,4]),.5,stripe); x=mix(np.broadcast_to(lab(ROSE),(nc,3)),lab((.760,.080,302)),stripe[:,None]*np.ones(3)); x=x-np.stack([.045*(1-(fold*.5+.5))**1.5*(not band),0*ph,0*ph],1)
        if band: x=np.broadcast_to(lab(GOLD if t[i]<5.36 or t[i]>6.64 else (.690,.120,358)),(nc,3))
        elif t[i]>6.9: x=np.broadcast_to(lab((.915,.028,20)),(nc,3))-np.stack([.05*(.5-.5*fold),-.012*(.5-.5*fold),0*ph],1)
        C.append(x)
    V=np.concatenate(V);T=orient(V,grid(len(t),nc)); A=two(V,T,from_oklab(np.concatenate(C)),vnormals(V,T)); return A+(K.w_sleeve(A[0]),)
# ---------------- スカート
NP=16
def pleat(a,v):
    ph=NP*a+.55*np.sin(3*a+.7)*0; irr=1+.22*np.cos(a*4)+.10*np.cos(8*a); s=np.cos(ph-.72*np.sin(ph)); s=np.sign(s)*np.abs(s)**.85; return s,(.0016+.0150*np.power(np.clip(v,0,1),.95))*irr
def skirt_pt(a,v,off=0.):
    s,am=pleat(a,v); p=K.skirt_axis(a,v,am*s+off); p[...,1]+=-.005*v*np.cos(a*4)-.003*v*s; return p
def skirt():
    k=7; f=np.array([0,.10,.24,.42,.58,.76,.90]); a=((np.arange(NP)[:,None]+f)/NP*2*np.pi).ravel(); nu=len(a); vs=np.r_[0,.02,.05,.10,.17,.25,.34,.43,.52,.61,.70,.78,.86,.918,.921,.940,.943,.985,1.0]; A,Vv=np.meshgrid(a,vs); P=skirt_pt(A,Vv); s,_=pleat(A,Vv); 
    c1=lab((.800,.098,2));c2=lab((.850,.074,5));c3=lab((.882,.060,12)); c=mix(mix(np.broadcast_to(c1,P.shape),c2,smooth(0,.45,Vv)),c3,smooth(.4,.95,Vv)); fo=.5-.5*s; w=smooth(.02,.3,Vv); c[...,0]+=-.085*fo**1.5*w+.012*(1-fo)*w; c[...,1]+=.034*fo**1.5*w; c[...,2]-=.012*fo**1.5*w
    b=((Vv>.920)&(Vv<.941)); c=np.where(b[...,None],lab(GOLD)-np.stack([.05*fo,0*fo,0*fo],-1),c); b=Vv>.95; c=np.where(b[...,None],lab((.835,.075,2))-np.stack([.07*fo,-.02*fo,0*fo],-1),c)
    V=P.reshape(-1,3); T=grid(len(vs),nu); T=T if (vnormals(V,T)*(V-[0,.4,.024])*[1,0,1]).sum()>0 else T[:,::-1]; N=vnormals(V,T); return V,T,from_oklab(c.reshape(-1,3)),N,K.w_skirt_av(A.ravel(),Vv.ravel())
# ---------------- マント
def cape_xyz(q,v):
    p=K.cape_pt(q,v); d=norm((p-np.array([0,0,K.SKC]))*[1,0,1]); f=np.cos(q*np.pi*4.5)+.35*np.cos(q*np.pi*9+.8)*0; am=mix(.0022,.0190,smooth(.02,1.,v)**.8)*(1-.35*np.exp(-((v-.0)/.05)**2)); return p+d*(am*f+am*.55)[...,None],f
def cape():
    q=np.r_[-1,-.982,np.linspace(-.965,.965,49),.982,1.]; vs=np.r_[0,.02,.05,.09,.14,.20,.27,.34,.41,.48,.55,.62,.69,.76,.83,.90,.955,.980,.983,1.0]; Q,Vv=np.meshgrid(q,vs); P,f=cape_xyz(Q,Vv); fo=.5-.5*f
    c=mix(np.broadcast_to(lab((.690,.088,297)),P.shape),lab((.770,.074,303)),smooth(.1,1,Vv)); w=smooth(0,.25,Vv); c[...,0]+=-.075*fo**1.5*w+.015*(1-fo)*w; c[...,1]+=.010*fo*w; e=(np.abs(Q)>.975)|(Vv>.982); c=np.where(e[...,None],lab((.835,.095,84)),c)
    V=P.reshape(-1,3);T=grid(len(vs),len(q),False); T=T if (vnormals(V,T)*(V-[0,.4,.024])*[1,0,1]).sum()>0 else T[:,::-1]; return V,T,from_oklab(c.reshape(-1,3)),vnormals(V,T),(lambda h:K.w_cape_qv(Q.ravel(),Vv.ravel())*(1-h)+K.w_torso(V,arm=.35)*h)(smooth(.26,.03,Vv.ravel())[:,None])
# ---------------- 刺繍：布の面の上に、薄く浮いた花とつる
def on_bod(u,off):
    """u: (方位, 高さ) の列 → 位置"""
    return bod_pt(u[:,0],u[:,1],.0036+off)
def frame_at(fn,u0,e=2e-3):
    p=fn(u0[None],.0)[0]; x=fn(u0[None]+[[e,0]],.0)[0]-p; y=fn(u0[None]+[[0,e]],.0)[0]-p; return p,x/e,y/e
def flower(fn,u0,R,col,ctr=GOLD,rot=0.,n=5,h=.0016):
    """5 枚の花びらと金の芯。面に沿わせて置く"""
    p,x,y=frame_at(fn,np.array(u0,float)); G=np.linalg.inv(np.stack([[x@x,x@y],[x@y,y@y]])); e1=norm(x); e2=norm(y-e1*(y@e1)); uv=lambda d: G@np.array([(e1*d[0]+e2*d[1])@x,(e1*d[0]+e2*d[1])@y]); U_=[];H_=[];C=[];T=[]
    add=lambda d,h,c:(U_.append(np.array(u0)+uv(np.array(d))),H_.append(h),C.append(oklch(*c)),len(U_)-1)[-1]
    dk=(col[0]-.10,col[1]+.02,col[2]); 
    for k in range(n):
        a=rot+2*np.pi*k/n; r=np.array([np.cos(a),np.sin(a)]); t=np.array([-r[1],r[0]]); i0=add(r*R*.10,h*.6,dk); i1=add(r*R*.62-t*R*.40,h*.5,col); i2=add(r*R*1.0-t*R*.18,h*.35,col); i3=add(r*R*1.0+t*R*.18,h*.35,col); i4=add(r*R*.62+t*R*.40,h*.5,col); i5=add(r*R*.62,h*1.25,col); T+=[(i0,i1,i5),(i1,i2,i5),(i2,i3,i5),(i3,i4,i5),(i4,i0,i5)]
    if ctr:
        c0=add([0,0],h*2.1,ctr); rr=[add([R*.26*np.cos(a),R*.26*np.sin(a)],h*1.3,(ctr[0]-.06,ctr[1],ctr[2]-6)) for a in rot+np.arange(5)/5*2*np.pi]; T+=[(c0,rr[i],rr[(i+1)%5]) for i in range(5)]
    return np.array(U_),np.array(H_),np.array(C),np.array(T)
def leaf(fn,u0,L,ang,col):
    p,x,y=frame_at(fn,np.array(u0,float)); G=np.linalg.inv(np.stack([[x@x,x@y],[x@y,y@y]])); e1=norm(x); e2=norm(y-e1*(y@e1)); uv=lambda d: G@np.array([(e1*d[0]+e2*d[1])@x,(e1*d[0]+e2*d[1])@y]); r=np.array([np.cos(ang),np.sin(ang)]); t=np.array([-r[1],r[0]]); D=[r*0,r*L*.5-t*L*.24,r*L,r*L*.5+t*L*.24,r*L*.5]; return np.array([np.array(u0)+uv(d) for d in D]),np.array([.0006,.0006,.0005,.0006,.0016]),np.array([oklch(*col)]*5),np.array([(0,1,4),(1,2,4),(2,3,4),(3,0,4)])
def vine(fn,pts,w,col,n=18):
    from scipy.interpolate import CubicSpline
    pts=np.array(pts,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts*[.08,1],axis=0),axis=1))]; u=CubicSpline(t,pts)(np.linspace(0,t[-1],n)); P=fn(u,0.); d=norm(np.gradient(P,axis=0)); U_=[];H=[];
    for i in range(n):
        p,x,y=frame_at(fn,u[i]); nn=norm(np.cross(x,y)); s=norm(np.cross(nn,d[i])); G=np.linalg.inv(np.stack([[x@x,x@y],[x@y,y@y]])); q=G@np.array([s@x,s@y])*w; U_+=[u[i]-q,u[i],u[i]+q]; H+=[.0003,.0013,.0003]
    T=[]; 
    for i in range(n-1):
        for k in(0,1): a=i*3+k; T+=[(a,a+1,a+4),(a,a+4,a+3)]
    return np.array(U_),np.array(H),np.broadcast_to(oklch(*col),(len(U_),3)).copy(),np.array(T)
def place(fn,wf,items):
    V=[];
    for u,h,c,t in items:
        P=fn(u,h); Q=fn(u,h*0-.01); T=t; fn_=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); out=((P-Q)[T].mean(1)*fn_).sum(1); T=np.where((out<0)[:,None],T[:,::-1],T); V.append((P,T,c,vnormals(P,T),wf(P,u)))
    return join(V)
def embroidery():
    pk=(.735,.130,4); lp=(.900,.055,18); lc=(.745,.090,302); gd=GOLD; G=[]; g2=(.800,.105,86)
    for s in(1,-1):
        S=lambda L:[(s*a,y) for a,y in L]
        G+=[vine(on_bod,S([(.03,.728),(.16,.752),(.10,.785),(.26,.812),(.20,.845),(.40,.868)]),.00105,g2,22),vine(on_bod,S([(.26,.812),(.42,.822),(.46,.845)]),.0008,g2,8),vine(on_bod,S([(.16,.752),(.34,.752),(.42,.772),(.33,.783)]),.0008,g2,11)]
        for (a,y),r,c,ro in(((.14,.756),.0082,pk,.2),((.25,.814),.0092,lp,.9),((.40,.868),.0088,pk,.4),((.33,.782),.0062,lc,.1),((.46,.846),.0062,lc,.6),((.115,.786),.0058,lp,.3)): G.append(flower(on_bod,(s*a,y),r,c,rot=ro if s>0 else np.pi-ro))
        for (a,y),l,an in(((.08,.738),.011,.2),((.17,.772),.010,2.4),((.17,.800),.011,.3),((.22,.832),.010,2.6),((.30,.856),.010,.1),((.38,.758),.009,1.2),((.42,.826),.009,-.5)): G.append(leaf(on_bod,(s*a,y),l,an if s>0 else np.pi-an,(.80,.095,90)))
    G+=[flower(on_bod,(0,.722),.0070,lc,rot=np.pi/2),flower(on_bod,(0,.879),.0085,lp,rot=np.pi/2)]
    A=place(on_bod,lambda P,u:K.w_torso(P,arm=.35),G)
    # すその花の輪
    fn=lambda u,off: skirt_pt(u[:,0],u[:,1],off); H=[]
    for i in range(NP):
        a=2*np.pi*(i+.0)/NP; big=i%2==0; H.append(flower(fn,(a,.845 if big else .868),.0165 if big else .0110,[pk,lc][(i//2)%2] if big else lp,rot=np.pi/2,h=.0026))
        if big:
            for d in(-1,1): H.append(leaf(fn,(a+d*.075,.852),.016,(0 if d<0 else np.pi)+np.pi+d*.35,(.80,.095,90)))
    B=place(fn,lambda P,u:K.w_skirt_av(u[:,0],u[:,1]),H); return join([A,B])
