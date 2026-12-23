"""P3 連れ: 白い子ぎつね。SDF の体に、毛並み場に沿った短毛の立体を生やす。局所: 前=-Y、足裏 z=0、体高 約0.27m"""
import numpy as np, sc
from core import sdf as SD, native as nt
from core.mb import *
from body import tubes, add_tubes, fur, path_frame, A
HC=A(.012,-.150,.232);HM=trans(*HC)@rotz(-14)@rotx(6)@roty(-9)   # 頭: 少し首をかしげて姫を見上げる
def body_sdf():
    S=sc.Sculpt();S.ell((0,.045,.150),(.047,.090,.050),.02);S.ell((0,-.045,.156),(.044,.055,.052),.03);S.ell((0,.110,.146),(.044,.045,.052),.03)   # 胴・胸・腰
    S.cap((0,-.070,.165),(.008,-.128,.212),.036,.032,.03)   # 首
    # 脚(歩き: 右前と左後ろが前へ)
    for P,r in (((( .026,-.062,.130),(.027,-.050,.075),(.027,-.066,.030),(.027,-.072,.014)),(.024,.0145,.0115,.0125)),(((-.026,-.062,.130),(-.027,-.076,.078),(-.027,-.112,.036),(-.027,-.122,.014)),(.024,.0145,.0115,.0125)),
                ((( .028,.115,.140),(.031,.090,.085),(.031,.118,.050),(.031,.100,.014)),(.034,.020,.0110,.0125)),(((-.028,.115,.140),(-.031,.118,.085),(-.031,.158,.052),(-.031,.150,.014)),(.034,.020,.0110,.0125))):
        S.poly(np.array(P),r,.014);S.ell(A(*P[-1])+A(0,-.008,-.004),(.0135,.0185,.0100),.008)
    return S
def head_sdf():
    S=sc.Sculpt();S.ell((0,0,0),(.0440,.0420,.0385),.01);S.ell((0,-.030,-.010),(.0260,.0300,.0200),.022);S.cap((0,-.048,-.012),(0,-.070,-.015),.0135,.0085,.012)   # 頭・頬・鼻面
    for s in(1,-1): S.ell((s*.026,-.012,-.014),(.0190,.0200,.0170),.016);S.ell((s*.0205,-.0345,.0060),(.0095,.0080,.0085),.006,op=1)
    S.bump((0,-.040,.012),(.012,.014,.012),-.0030);return S
def tail_path(): return spline(np.array([A(0,.150,.160),A(.004,.195,.176),A(.018,.250,.176),A(.034,.300,.196),A(.040,.335,.232)]),40)
def ear(mb,M,s):
    """耳: 三角の椀形。外は白毛、内は淡い桃色"""
    n,k=26,16;t=np.linspace(0,1,k);a=np.linspace(-1,1,n);w=.0215*(1-t)**.72*(1+.35*t);h=.056;c=A(s*.0265,.006,.026);V=np.stack([np.stack([c[0]+s*.012*t+a_*w,c[1]+.014*(a_*a_)*(1-t)*-1+.004*t+.010*(1-a_*a_)*(1-t*.6),c[2]+h*t+0*a_],-1) for a_ in a],0)
    N=nrm(np.cross(np.gradient(V,axis=0),np.gradient(V,axis=1)));N=N*(1 if N[n//2,k//3,1]>0 else -1);B=V+N*.0022;mb.grid(xf(V.reshape(-1,3),M).reshape(V.shape),'princess_fox_pink',r=.5);mb.grid(xf(B.reshape(-1,3),M).reshape(V.shape)[::-1],'princess_fox_tan',r=.5)
    rng=np.random.default_rng(7+s);m=1000;u=rng.random(m)*(n-1);v=rng.random(m)**1.2*(k-1.01);iu,iv=u.astype(int),v.astype(int);P=B[iu,iv]+(B[np.minimum(iu+1,n-1),iv]-B[iu,iv])*(u-iu)[:,None]+(B[iu,np.minimum(iv+1,k-1)]-B[iu,iv])*(v-iv)[:,None];R=M[:3,:3];fur(mb,xf(P,M),N[iu,iv]@R.T,np.broadcast_to(R@A(0,.1,1.),(m,3)),.0085,.00042,'princess_fox_tan',seed=20+s)
    e=np.concatenate([V[0],V[-1][::-1]]);q=rng.random(700)*(len(e)-1.01);i=q.astype(int);P=e[i]+(e[i+1]-e[i])*(q-i)[:,None];inw=nrm(A(c[0],0,c[2]+.03)-P);fur(mb,xf(P,M),inw@R.T,np.broadcast_to(R@A(0,-.3,.9),(700,3)),.012,.00040,'princess_fox',seed=30+s)
def surface_points(V,F,n,rng):
    a=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);i=rng.choice(len(F),n,p=a/a.sum());r=rng.random((n,2));r[r.sum(1)>1]=1-r[r.sum(1)>1];t=V[F[i]];return t[:,0]+(t[:,1]-t[:,0])*r[:,:1]+(t[:,2]-t[:,0])*r[:,1:],i
def build(mb,n=9000):
    rng=np.random.default_rng(44);S=body_sdf();V,F,N=SD.mesh(S,(-.08,-.18,-.004),(.08,.20,.26),.0042,chunk=32);mb.raw(V,F,'princess_fox',N=N,r=.5)
    P,i=surface_points(V,F,n,rng);Nn=nrm(N[F[i]].mean(1));back=np.stack([0*P[:,0],np.where(P[:,2]>.09,1.,.15),np.where(P[:,2]>.09,-.45,-1.)],-1);L=np.where(P[:,2]>.10,.019,.0085)*(1+.55*np.exp(-((P[:,1]+.075)/.035)**2)*(P[:,2]>.12));k=P[:,2]>.008;tan=np.clip((Nn[:,2]-.25)/.45,0,1)*np.clip((P[:,2]-.150)/.030,0,1)*np.clip((P[:,1]+.115)/.03,0,1)>rng.random(len(P))
    for q,mt,sd in((k&~tan,'princess_fox',1),(k&tan,'princess_fox_tan',5)): fur(mb,P[q],Nn[q],back[q],L[q],.00083,mt,seed=sd)   # 背すじに薄い茶
    H=head_sdf();V,F,N=SD.mesh(H,(-.06,-.09,-.05),(.06,.055,.05),.0024,chunk=32);R=HM[:3,:3];mb.raw(xf(V,HM),F,'princess_fox',N=N@R.T,r=.5)
    P,i=surface_points(V,F,6000,rng);Nn=nrm(N[F[i]].mean(1));k=(np.minimum(np.linalg.norm(P-A(.0205,-.0345,.0060),axis=1),np.linalg.norm(P-A(-.0205,-.0345,.0060),axis=1))>.0088)&(P[:,1]>-.074);P,Nn=P[k],Nn[k];ch=np.exp(-((np.abs(P[:,0])-.036)/.016)**2)*np.exp(-((P[:,2]+.014)/.018)**2);cb=np.stack([np.sign(P[:,0])*(.35+.5*ch),1.+0*ch,-.25-.5*ch+.4*(P[:,2]>.015)],-1);L=np.clip(.0035+.10*(P[:,1]+.070),.0030,.0105)*(1+1.0*ch);fur(mb,xf(P,HM),Nn@R.T,cb@R.T,L,.00046,'princess_fox',seed=2,spread=.25)
    for s in(1,-1):   # 目: 黒褐色の玉に、縁どりのまぶた
        ear(mb,HM,s);c=A(s*.0197,-.0325,.0058);mb.sphere(xf(c,HM),.0082,'princess_fox_eye',24,16);q=np.linspace(0,2*np.pi,28,endpoint=False);d=nrm(A(s*.42,-1,.12));x=nrm(np.cross(d,A(0,0,1)));y=np.cross(x,d);ring=c+d*.0032+.0077*(np.cos(q)[:,None]*x*1.06+np.sin(q)[:,None]*y*.90+A(0,0,0));mb.tube(xf(ring,HM),.0011,'princess_fox_dark',n=6,closed=True)
    mb.sphere((0,0,0),(.0066,.0052,.0050),'princess_fox_dark',16,10,M=HM@trans(0,-.0785,-.0120))   # 鼻
    for s in(1,-1):   # 口の線とひげ
        t=np.linspace(0,1,8);mb.tube(xf(np.stack([s*.0105*t,-.0765+.018*t**1.4,-.0215-.0025*np.sin(np.pi*t)+.002*t],-1),HM),.0007,'princess_fox_dark',n=4)
        for j in range(4): t=np.linspace(0,1,7)[:,None];p0=A(s*.0085,-.068,-.0145-.002*j);mb.tube(xf(p0+t*A(s*.034,.006,-.004+.004*j)+t**2*A(0,.008,-.004),HM),np.linspace(.00022,.00006,7),'princess_fox',n=3,caps=False)
    C=tail_path();rad=np.interp(np.linspace(0,1,40),[0,.15,.5,.8,1],[.012,.020,.031,.025,.006]);mb.tube(C,rad,'princess_fox',n=12,r=.5);T=path_frame(C);m=4200;q=rng.random(m)**.95*39;i=np.minimum(q.astype(int),38);f=(q-i)[:,None];c=C[i]*(1-f)+C[i+1]*f;t=nrm(T[i]*(1-f)+T[i+1]*f);a=rng.uniform(0,6.283,m);x=nrm(np.cross(t,A(1,.2,.1)));y=np.cross(t,x);n_=x*np.cos(a)[:,None]+y*np.sin(a)[:,None];r=np.interp(q,np.arange(40),rad);fur(mb,c+n_*r[:,None]*.97,n_,t*1.5+A(0,0,-.15),.012+.62*r,.00096,'princess_fox',seed=3)
    t=np.linspace(0,1,60)   # 赤いリボンの首輪と小さな鈴
    q=np.linspace(0,2*np.pi,40,endpoint=False);c=A(.004,-.098,.190);d=nrm(A(.10,-.78,.62));x=nrm(np.cross(d,A(0,0,1)));y=np.cross(x,d);mb.tube(c+.0420*(np.cos(q)[:,None]*x+np.sin(q)[:,None]*y),.0046,'princess_ribbon',n=8,closed=True);b=c-.0445*y*np.sign(y[2])-A(0,.004,.004);mb.sphere(b,.0072,'princess_gold',16,12);mb.tube(np.array([b+.0073*(np.cos(u)*x+np.sin(u)*A(0,-.2,-1)) for u in np.linspace(.2,np.pi-.2,14)]),.0006,'princess_fox_dark',n=4)
