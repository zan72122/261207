"""服と脚：身頃と袖、タイツ、ドロワーズ、靴、スカート"""
import numpy as np
from common import *
from sdf import *
RED=(.485,.185,20);
def capsule_chain(p,pts,rs,k=.0): 
    d=None
    for i in range(len(pts)-1):
        e=cone(p,pts[i],pts[i+1],rs[i],rs[i+1]); d=e if d is None else (np.minimum(d,e) if k==0 else smin(d,e,k))
    return d
# ---------------- 身頃と袖
TORSO=[(.60,0,.022,.084,.056),(.64,0,.024,.084,.056),(.685,0,.026,.0745,.0515),(.715,0,.026,.0705,.0495),(.745,0,.026,.0715,.050),(.80,0,.025,.080,.053),(.85,0,.022,.090,.056),(.89,0,.018,.097,.054),(.92,0,.013,.092,.046),(.943,0,.010,.072,.040),(.958,0,.010,.050,.034)]
TY=np.array([t[0] for t in TORSO])
def torso_sdf(p): return loft(p[...,[0,1,2]],1,TORSO,2.25)
SX=[(.09,.918,.014,.034,.034),(.118,.921,.014,.040,.039),(.150,.924,.014,.0405,.0385),(.20,.925,.0145,.0365,.036),(.245,.925,.015,.0335,.034),(.280,.925,.015,.0325,.0335),(.315,.925,.015,.0335,.034),(.36,.925,.0145,.0315,.0315),(.40,.925,.0145,.0295,.029),(.430,.925,.014,.029,.028)]
def sleeve_sdf(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return loft(q,0,[(a,b,c,d,e) for a,b,c,d,e in SX],2.0)
def folds(p):
    """布のしわ：ひじの内側と、肩から脇へ流れるゆるい波（1mm 前後）"""
    x,y,z=np.abs(p[...,0]),p[...,1],p[...,2]; a=np.arctan2(z-.015,y-.925); r=0
    w=np.exp(-((x-.283)/.038)**2)*(.35+.65*smooth(-.4,.9,np.sin(a))); r=r+.0016*w*np.sin(x*330+2.2*np.cos(a+.6)+3*np.sin(x*40))
    w=np.exp(-((x-.150)/.030)**2); r=r+.0011*w*np.sin(x*210+3.0*np.sin(a*1.0+.5))
    w=np.exp(-((x-.385)/.028)**2); r=r+.0010*w*np.sin(x*300+1.6*np.cos(a*2))
    # ウエストの引きじわ
    u=np.arctan2(x,z-.025); w=np.exp(-((y-.735)/.030)**2)*smooth(.095,.075,x); r=r+.0010*w*np.sin(y*260+3.5*np.cos(u*1.7)+1.2)
    return r
def bodice_sdf(p): p=np.asarray(p); return smin(torso_sdf(p),sleeve_sdf(p),.034)-folds(p)
def bodice():
    V,T=mesh(bodice_sdf,(0,.595,-.05),(.44,1.0,.10),.0028,True); V=relax(bodice_sdf,V,T,2)
    N=vnormals(V,T); x,y,z=np.abs(V[:,0]),V[:,1],V[:,2]; f=folds(V)
    L=RED[0]+.9*22*f*.6+.012*fbm(V*60,3); C=np.full(len(V),RED[1]); H=np.full(len(V),RED[2],float)
    # 接触の影：襟の下・脇・腰
    ao=.10*np.exp(-((y-.93)/.022)**2)*smooth(.10,.06,x)+.07*np.exp(-np.maximum(y-.70,0)/.02)*(x<.1)+.05*np.exp(-(((x-.105)/.02)**2+((y-.875)/.022)**2)); L=L-ao; H=H-10*ao/.1; C=C-.02*ao/.1
    return V,T,oklch(L,C,H),N
# ---------------- 脚
LEG=[(.60,.052,.016,.050,.052),(.55,.060,.018,.051,.053),(.50,.066,.022,.0485,.051),(.45,.0705,.025,.045,.0475),(.40,.075,.0275,.041,.043),(.36,.078,.0285,.0375,.0395),(.335,.0800,.0285,.0368,.0400),(.31,.0812,.025,.0360,.0385),(.27,.083,.016,.0368,.0392),(.235,.0842,.010,.0372,.0398),(.19,.0858,.0075,.0338,.0358),(.14,.0875,.0075,.0282,.0296),(.095,.089,.0095,.0250,.0268),(.05,.09,.012,.0245,.027)]
def leg_sdf(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return loft(q[...,[0,1,2]],1,[(y,cx,cz,rx,rz) for y,cx,cz,rx,rz in LEG],2.0)
def legs():
    f=leg_sdf; V,T=mesh(f,(0,.045,-.05),(.125,.605,.09),.003,False); V=relax(f,V,T,2)
    y=V[:,1]; L=.90+.006*fbm(V*80,2); knee=np.exp(-(((y-.338)/.022)**2+((V[:,2]-.066)/.02)**2)); ao=.10*smooth(.42,.50,y)+.09*np.exp(-np.maximum(y-.165,0)/.010)
    C=oklch(L-ao-.012*knee,.022+.012*knee+.02*ao/.1,350-45*sat(ao/.1)+30*knee)
    return two(V,T,C,vnormals(V,T))
def two(V,T,C,N):
    """片側を鏡写しにして左右 2 個にする"""
    M=np.array([-1,1,1]); return np.r_[V,V*M],np.r_[T,T[:,::-1]+len(V)],np.r_[C,C],np.r_[N,N*M]
def bloomer_sdf(p):
    q=np.asarray(p).copy(); q[...,0]=np.abs(q[...,0]); x,y,z=q[...,0],q[...,1],q[...,2]
    d=ellipsoid(q,(0,.578,.020),(.090,.062,.064)); leg=loft(q,1,[(.580,.055,.018,.052,.058),(.54,.061,.019,.0595,.063),(.505,.0655,.021,.0600,.0635),(.478,.068,.023,.0545,.058),(.466,.069,.024,.0500,.0530),(.458,.0695,.0245,.0545,.0575),(.450,.070,.025,.0565,.0595)],2.0)
    a=np.arctan2(z-.022,x-.067); leg=leg-(.0011*np.sin(a*15)+.0006*np.sin(a*26+1))*smooth(.56,.49,y); d=smin(d,leg,.030); return smax(d,-(x+.0018-0*y)+.0-.02*smooth(.50,.545,y),.004) if False else d
def bloomers():
    f=lambda p: bloomer_sdf(p); V,T=mesh(f,(0,.445,-.05),(.135,.645,.095),.0026,True); V=relax(f,V,T,2); N=vnormals(V,T)
    y=V[:,1]; ao=.11*smooth(.50,.60,y)+.05*np.exp(-((y-.466)/.006)**2); C=oklch(.915-ao,.020+.018*ao/.1,345-55*sat(ao/.1)); return V,T,C,N
# ---------------- 靴
def boot_sdf(p):
    q=np.asarray(p); c=lambda *a:np.array(a,np.float32)
    shaft=loft(q,1,[(.170,.0865,.0075,.0385,.0400),(.14,.0875,.0075,.0350,.0365),(.105,.0890,.0085,.0312,.0335),(.080,.0898,.0110,.0305,.0345),(.05,.0900,.0130,.0300,.0360)],2.0)
    foot=smin(cone(q,c(.0895,.040,.000),c(.0915,.036,.075),.0300,.0315),cone(q,c(.0915,.034,.075),c(.0910,.030,.108),.0318,.0255),.012)
    foot=smin(foot,cone(q,c(.0897,.082,.016),c(.0910,.040,.066),.0290,.0290),.022); d=smin(shaft,foot,.016); d=smax(d,.0115-q[...,1],.006); return d
def sole_sdf(p):
    q=np.asarray(p).copy(); y=q[...,1].copy(); q[...,1]=np.maximum(.028,.030); d=boot_sdf(q)-.0016; s=np.maximum(np.abs(y-.0085)-.0062,d); z=q[...,2]
    heel=np.maximum(np.maximum(np.abs(y-.0045)-.0045,d+.0006),z-.018); ball=np.maximum(np.maximum(np.abs(y-.0045)-.0045,d+.0006),.050-z); return np.minimum(smax(s,-1e3+0*s,.001),np.minimum(heel,ball))-.0004
def boots():
    f=boot_sdf; V,T=mesh(f,(.04,.005,-.05),(.140,.172,.15),.0022); V=relax(f,V,T,2); N=vnormals(V,T); y,z=V[:,1],V[:,2]
    crease=np.sin((y-.090+.55*(z-.02))*420)*np.exp(-((y-.088)/.018)**2)*smooth(.0,.035,z); V=V+N*(.0009*crease)[:,None]; N=vnormals(V,T)
    toe=np.exp(-((z-.112)/.03)**2); L=.395+.020*fbm(V*70,3)+.035*crease*.6+.02*toe-.07*np.exp(-(y-.0115)/.006)-.07*np.exp(-np.maximum(.168-y,0)/.010); a=two(V,T,oklch(L,.120,18),N)
    f=sole_sdf; V,T=mesh(f,(.04,-.004,-.05),(.140,.020,.15),.0017); A=lap(T,len(V)); V=V+.4*(A@V-V); V[:,1]=np.maximum(V[:,1],0); b=two(V,T,oklch(.34+.03*fbm(V*90,2),.055,40),vnormals(V,T)); return a,b
# ---------------- スカート
WAIST=.712; HEM=.375
def skirt_r(v): # v: 0=腰 1=裾。左右の半径と前後の半径
    k=np.power(v,.80); return .073+.127*k+.012*np.sin(np.pi*v), .0525+.128*k+.012*np.sin(np.pi*v)
NP=22
def skirt_pt(u,v,off=0.):
    """u: 0..1（正面が 0）、v: 0..1。縦ひだは裾ほど深い"""
    a=2*np.pi*u; rx,rz=skirt_r(v); ph=NP*a; amp=(.0022+.0118*np.power(v,1.1)); s=np.cos(ph+.55*np.sin(ph)); s=np.sign(s)*np.abs(s)**.85
    irr=1+.16*np.cos(a*5+1.0)*0+.12*np.cos(a*4); d=amp*irr*s+off; ca,sa=np.sin(a),np.cos(a)
    y=WAIST+(HEM-WAIST)*v-.004*v*np.cos(ph)-.0*v; rx2=rx+d;rz2=rz+d; return np.stack([rx2*ca,y,.026+rz2*sa],-1),s
def tube(P,F,wrap=True): return P,F
def grid_faces(nu,nv,wrap_u=True,flip=False):
    i,j=np.meshgrid(np.arange(nu if wrap_u else nu-1),np.arange(nv-1),indexing='xy'); a=j*nu+i;b=j*nu+(i+1)%nu;c=(j+1)*nu+(i+1)%nu;d=(j+1)*nu+i; q=np.stack([a,b,c,d],-1).reshape(-1,4); return q[:,::-1] if flip else q
FLAKES=None
def flake_field(u,v):
    """雪の結晶の柄。金と銀。返り値 (金の濃さ, 銀の濃さ)。裾ほど大きい。左右対称に並べる"""
    rows=[(.235,12,.0110),(.445,10,.0165),(.725,10,.0265)]
    gold=np.zeros_like(u);silv=np.zeros_like(u); arc0=lambda v: 2*np.pi*(skirt_r(v)[0]+skirt_r(v)[1])/2
    H=np.hypot(WAIST-HEM,.13)
    for k,(v0,n,R) in enumerate(rows):
        sh=.5 if k%2 else 0.; t=(u*n+sh); i=np.floor(t+.5); du=(t-i)/n*arc0(v0); idx=np.abs(np.round(i-sh*1.0001)%n); idx=np.minimum(idx,(n-(1 if sh else 0)-idx)%n); jv=[.0,.035,-.02][k]*np.cos(idx*2.1); dv=(v-v0-jv)*H
        rr=R*(1+.12*np.cos(idx*1.7+k)); r=np.hypot(du,dv); th=np.arctan2(du,dv); w=np.maximum(rr*.070,.00085)
        a=np.mod(th+np.pi/6,np.pi/3)-np.pi/6; px=r*np.cos(a);py=np.abs(r*np.sin(a)); d=np.maximum(py-w*(1-.35*px/rr),px-rr)      # 主枝
        for q,ln in((.36,.26),(.66,.24)):                                                    # 60°の小枝
            bx=px-rr*q;c,s=.5,.8660254; al=bx*c+py*s;ac=np.abs(-bx*s+py*c); d=np.minimum(d,np.maximum(ac-w*.80,np.maximum(al-rr*ln,-al)))
        d=np.minimum(d,px-rr*.17); m=smooth(.00018,-.00018,d)
        g=(np.mod(idx+k,2)==0); gold=np.maximum(gold,m*g); silv=np.maximum(silv,m*(1-g))
    return gold,silv
def skirt(nu=1980,nv=330):
    u=np.arange(nu)/nu; v=np.linspace(0,1,nv); U,Vv=np.meshgrid(u,v,indexing='xy'); P,s=skirt_pt(U,Vv); Pi,_=skirt_pt(U,Vv,-.0045)
    top=smooth(0,.04,Vv); gold,silv=flake_field(U,Vv)
    c1=to_oklab(oklch(.725,.125,5));c2=to_oklab(oklch(.775,.100,356));c3=to_oklab(oklch(.800,.078,332)); lab=mix(mix(c1,c2,smooth(0,.55,Vv)),c3,smooth(.5,1,Vv))
    fold=(-s*.5+.5); lab[...,0]+=-.075*fold**1.6*smooth(.02,.3,Vv)+.022*smooth(.5,1,s)-.10*np.exp(-Vv/.035)-.06*np.exp(-(1-Vv)/.03); lab[...,2]+=-.030*fold**1.6*smooth(.02,.3,Vv); lab[...,1]+=.012*fold
    g=to_oklab(oklch(.80,.115,82)); si=to_oklab(oklch(.915,.022,250)); sh=(-.05*fold)[...,None]*np.array([1,0,.3]); lab=mix(mix(lab,g+sh,gold*.92),si+sh,silv*.92)
    inner=np.broadcast_to(to_oklab(oklch(.60,.095,350)),lab.shape).copy(); inner[...,0]+=.10*smooth(.5,1,Vv)-.03*fold
    n=nu*nv; F1=grid_faces(nu,nv,True,flip=True); F2=grid_faces(nu,nv,True,flip=False)+n
    a=np.arange(nu);b=(a+1)%nu; hem=(nv-1)*nu; rimh=np.stack([hem+a,hem+b,n+hem+b,n+hem+a],1)[:,::-1]; rimt=np.stack([a,b,n+b,n+a],1)
    PP=np.r_[P.reshape(-1,3),Pi.reshape(-1,3)]; FF=np.r_[F1,F2,rimh,rimt]; LL=np.r_[lab.reshape(-1,3),inner.reshape(-1,3)]
    T=tris(FF); vol=(np.cross(PP[T[:,0]],PP[T[:,1]])*PP[T[:,2]]).sum(); T=T if vol>0 else T[:,::-1]
    return PP,T,from_oklab(LL),vnormals(PP,T)
