"""P1 頭部: 皮膚・目・まつ毛・眉。局所座標 (x, f, z) → 模型座標は行列 H(head_frame) で (x,-f,z) を置く"""
import numpy as np, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import sc
from core.mb import *
from core import sdf as SD
FL=np.diag([1.,-1.,1.,1.])   # (x,f,z)→(x,y=-f,z)
def lf(P): return np.asarray(P)*[1,-1,1]
def refine(V,F,N,mask,proj):
    """選んだ三角形を1→4分割し、内側の中点を面へ寄せる(境界の中点は辺上に残して隙間を防ぐ)"""
    F=np.asarray(F);S=F[mask];K=F[~mask];E=np.concatenate([S[:,[0,1]],S[:,[1,2]],S[:,[2,0]]]);E.sort(1);u,inv,ct=np.unique(E,axis=0,return_inverse=True,return_counts=True);inv=inv.ravel();m=.5*(V[u[:,0]]+V[u[:,1]]);k=ct==2;m[k]=proj(m[k]);n=len(V);a,b,c=inv[:len(S)]+n,inv[len(S):2*len(S)]+n,inv[2*len(S):]+n
    return np.concatenate([V,m]),np.concatenate([K,np.stack([S[:,0],a,c],-1),np.stack([a,S[:,1],b],-1),np.stack([c,b,S[:,2]],-1),np.stack([a,b,c],-1)])
def grad(f,V,e=3e-4): return np.stack([f(V+d)-f(V-d) for d in np.eye(3)*e],-1)/(2*e)
def project(f,V,it=3,lim=1e-3):
    for _ in range(it): d=grad(f,V);V=V-np.clip(f(V),-lim,lim)[:,None]*d/np.maximum((d*d).sum(-1,keepdims=True),.3)
    return V
G=lambda a,r:np.exp(-np.square(a/r))
def flush(P):
    """寒さの赤み 0..1 (頭部局所座標)"""
    ax=np.abs(P[:,0]);f=P[:,1];z=P[:,2];from core import native as nt
    r=.10+.35*G(ax-.0420,.0200)*G(z+.0330,.0165)*(f>.0)+.30*G(ax,.0105)*G(z+.0310,.0090)*(f>.07)+.16*G(ax,.013)*G(z+.088,.012)+.50*G(ax-.077,.012)*G(f+.014,.022)*G(z+.012,.04)+.10*G(ax-.031,.014)*G(z-.006,.008)+.10*G(ax,.025)*G(z+.048,.012)
    return np.clip(r+.05*nt.fbm(P*1.0,160.,3,seed=5)+.05*nt.fbm(P*1.0,40.,2,seed=6),0,1)
def skin_faces(V,F):
    """面ごとの材質名と連続パラメータ"""
    C=V[F].mean(1);q=sc.face_reg(C);ax=np.abs(C[:,0]);f=C[:,1];p=flush(C);m=np.full(len(F),'princess_skin',object);R=p.copy()
    # 唇
    tu,tl,mz=q[:,2],q[:,3],q[:,4];z=C[:,2];front=(f>.045)&(ax<.0190)&(np.abs(z+.0575)<.0125);d=np.where(z>=mz,tu,tl);edge=1-SDs((d-.86)/.22);side=1-SDs((ax-.0155)/.0036);w=np.where(front,edge*side,0.);w=w*np.where(z>=mz,.50,.62)+.0;inner=np.exp(-np.square((z-mz)/.0014))*front*side;w=np.clip(w+.25*inner,0,1);k=w>.02;m[k]='princess_lip';R[k]=w[k]
    ns=.50*np.exp(-np.square((ax-.0045)/.0021)-np.square((z+.0374)/.0019))*(f>.0745)*(f<.0845);k=ns>.03;m[k]='princess_lidline';R[k]=ns[k]
    # まぶたの縁(睫毛の生え際)
    ap,rr,t,vU,v=q[:,0],q[:,1],q[:,5],q[:,6],q[:,7];near=(rr<.0235)&(f>.055)&(np.abs(t)<1.12);up=v>vU-.12;ln=np.where(up,.84*np.exp(-np.square(ap/.00115)),.24*np.exp(-np.square(ap/.0009)))*near*(1-.55*SDs((-t-.55)/.4));k=ln>.03;m[k]='princess_lidline';R[k]=ln[k]
    return m,np.clip(R,0,1)
def SDs(t): t=np.clip(t,0,1);return t*t*(3-2*t)
def addmat(mb,V,F,N,m,R,uv=None):
    from mats import LV;n=mb.n;m=np.array(m,object);dz=np.random.default_rng(len(F)).random(len(F));R=np.asarray(R,float)
    for q,k in LV.items():
        j=np.flatnonzero(m==q);i=np.clip(np.floor(np.clip(R[j],0,1)*(k-1)+dz[j]),0,k-1).astype(int);nm=np.array([f'{q}{z:02d}' for z in range(k)],object);m[j]=nm[i]
    R=np.full(len(F),.5);mb.raw(V,F,'princess_skin00',uv=uv,N=N,r=0.);names,inv=np.unique(m.astype(str),return_inverse=True);lut=np.array([mb._mat(str(x)) for x in names]);mb.M[-1]=lut[inv].astype(np.int32);mb.R[-1]=np.asarray(R,np.float32);return mb
def head_skin(res=.0009,neck=None,H=None,fine=True):
    """皮膚網目。neck: 頭部局所での首・胸の距離関数を返す関数(任意)"""
    f=(lambda P:SD.smin(sc.head(P),neck(P),.016)) if neck else sc.head
    lo=(-.092,-.118,-.115 if neck is None else -.175);hi=(.092,.105,.118)
    V,F,N=SD.mesh(f,lo,hi,res,chunk=40)
    # 髪の下に完全に隠れる面を捨てる
    C=V[F].mean(1);keep=~((C[:,2]>.088)|((C[:,1]<-.035)&(C[:,2]>-.055)))if neck else np.ones(len(F),bool);F=F[keep]
    if fine:
        for it in range(1):
            C=V[F].mean(1);q=sc.face_reg(C);mk=((q[:,1]<.0240)&(q[:,0]<.0045)&(C[:,1]>.05))|((np.abs(C[:,0])<.0215)&(np.abs(C[:,2]+.0575)<.0115)&(C[:,1]>.05))|((np.abs(C[:,0])<.0115)&(np.abs(C[:,2]+.0370)<.0065)&(C[:,1]>.066));V,F=refine(V,F,None,mk,lambda Q:project(f,Q,2,.0006))
    u,inv=np.unique(F,return_inverse=True);V=V[u];F=inv.reshape(-1,3);N=nrm(grad(f,V,2.2e-4));return V,F,N
def eyeball(mb,s,tgt,H):
    """s=±1。tgt: 頭部局所での注視点。虹彩は放射状の筋、濃い縁、瞳孔"""
    c=np.array([s*sc.EX,sc.EF,sc.EZ]);w=nrm(np.asarray(tgt,float)-c);u=nrm(np.cross(w,[0,0,1.]));v=np.cross(u,w);R=sc.ER;ir=.00840/R;pr=.00345/R
    th=np.concatenate([np.linspace(0,pr,8)[:-1],np.linspace(pr,ir*1.04,38)[:-1],np.linspace(ir*1.04,2.0,44)]);n=168;ph=np.linspace(0,2*np.pi,n+1);T_,Ph=np.meshgrid(th,ph,indexing='ij')
    r=R+.00055*np.clip(1-(T_/(ir*1.12))**2,0,1)**.8;P=c+(np.cos(T_)*r)[...,None]*w+(np.sin(T_)*r)[...,None]*(np.cos(Ph)[...,None]*u+np.sin(Ph)[...,None]*v)
    i=np.arange(P.shape[0]*(n+1)).reshape(P.shape[:2]);q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);V=P.reshape(-1,3);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);ar=np.linalg.norm(fn,axis=1);F=F[ar>1e-16];C=V[F].mean(1);g=sc.face_reg(c+(C-c)*[1,1,1])[:,0];F=F[g<.0036];C=V[F].mean(1)
    if (np.einsum('ij,ij->i',np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),C-c)<0).mean()>.5: F=F[:,::-1]
    N=nrm(V-c);d=nrm(C-c);a=np.arccos(np.clip(d@w,-1,1));b=np.arctan2(d@v,d@u);from core import native as nt
    t=(a-pr)/(ir-pr);fb=nt.fbm(np.stack([np.cos(b)*9,np.sin(b)*9,t*1.1+s],-1),1.,4,seed=9);fb2=nt.fbm(np.stack([np.cos(b)*26,np.sin(b)*26,t*2],-1),1.,2,seed=19)
    val=.50+.34*fb+.20*fb2+.22*np.exp(-np.square((t-.30)/.22))-.55*SDs((t-.72)/.30)-.35*np.exp(-np.square(t/.08));low=d@v;val=val+.16*np.clip(-np.sin(b),0,1)*(1-SDs((t-.75)/.2))
    m=np.full(len(F),'princess_sclera',object);x=(C[:,0]*s-sc.EX);R_=np.clip(.10+.50*SDs((np.abs(x)-.0105)/.006)+.12*nt.fbm(C,900.,3,seed=3)*SDs((np.abs(x)-.008)/.006),0,1);k=a<ir*1.03;m[k]='princess_iris';R_[k]=np.clip(val[k],0,1);k=a<pr;m[k]='princess_pupil';R_[k]=.5
    # 角膜縁のにじみ
    k=(a>=ir*.985)&(a<ir*1.03);m[k]='princess_iris';R_[k]=.12
    A=np.linalg.inv(H[:3,:3]).T;addmat(mb,xf(V,H),F,nrm(N@A.T),m,R_)
def catchlight(mb,s,tgt,H,rad=.00145,up=.0043,side=.0021):
    """瞳の光の点: 角膜の表面に乗る薄い凸の小片(直径 2.9mm = 虹彩の直径の 17%)。発光ではなく淡い暖色の反射材。両目とも同じ向き(上・姫の右手=灯りの側)"""
    c=np.array([s*sc.EX,sc.EF,sc.EZ]);w=nrm(np.asarray(tgt,float)-c);u=nrm(np.cross(w,[0,0,1.]));v=np.cross(u,w);u=-u if (H[:3,:3]@u)[0]>0 else u;R=sc.ER;ir=.00840/R
    q=np.linspace(0,1,8);ph=np.linspace(0,2*np.pi,33)[:-1];Q,Ph=np.meshgrid(q,ph,indexing='ij');x=side+rad*Q*np.cos(Ph);y=up+rad*1.08*Q*np.sin(Ph);a=np.hypot(x,y)/R;b=np.arctan2(y,x)
    r=R+.00055*np.clip(1-(a/(ir*1.12))**2,0,1)**.8+.00012*(1-Q**2)-.00003*Q**6+.00002;P=c+(np.cos(a)*r)[...,None]*w+(np.sin(a)*r)[...,None]*(np.cos(b)[...,None]*u+np.sin(b)[...,None]*v)
    i=np.arange(8*32).reshape(8,32);j=np.roll(i,-1,1);F=np.stack([i[:-1],i[1:],j[1:],j[:-1]],-1).reshape(-1,4);F=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]);V=xf(P.reshape(-1,3),H);cw=xf(c,H);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);k=np.linalg.norm(fn,axis=1)>1e-14;F=F[k]
    if (fn[k]*(V[F].mean(1)-cw)).sum(1).mean()<0: F=F[:,::-1]
    mb.raw(V,F,'princess_catch',N=nrm(V-cw),r=.5)
def lid_pt(s,t,up=True,r=.0004,dv=0.):
    q=sc.lid_curve(np.atleast_1d(t));u=q[:,0];v=(q[:,1] if up else q[:,2])+dv;R=sc.ER+.0019+r;return np.stack([s*(sc.EX+R*np.cos(v)*np.sin(u)),sc.EF+R*np.cos(v)*np.cos(u),sc.EZ+R*np.sin(v)],-1)
def lashes(mb,H,rng):
    for s in(1,-1):
        for up,n,L0,w in((True,95,.0072,.00016),(False,46,.0034,.00010)):
            for t in np.linspace(-.86,.95,n)+rng.normal(0,.008,n):
                p=lid_pt(s,t,up,-.0002,.010 if up else -.012)[0];side=.75*np.clip(t,-1,1)+.12;l=L0*(.62+.38*np.clip(.5+.6*t,0,1))*rng.uniform(.8,1.12)*np.clip((1.06-abs(t))/.25,.45,1)
                d0=np.array([s*side*.75,1.,-.10 if up else -.35]);d1=np.array([s*side*1.05,.55,1.05 if up else -.62]);d0,d1=nrm(d0),nrm(d1);a=np.linspace(0,1,6)[:,None];P=p+l*(a*d0+(a**2)*(d1*.95-d0*.35))+rng.normal(0,.00010,3)*a
                mb.tube(xf(P,H),w*np.array([1,.95,.8,.6,.38,.12]),'princess_lash',n=3,caps=False)
def brows(mb,H,rng):
    for s in(1,-1):
        for i in range(420):
            t=rng.beta(1.15,1.45);x=.0165+.0345*t;zc=.0222+.0056*np.sin(np.pi*min(t*.80+.06,1))-.0034*t**3;hw=.0027*(1-.72*t)*min(1,.35+t*5);z=zc+rng.uniform(-1,1)*hw+s*.0010;p0=np.array([[s*x,.075,z]]);P=project(sc.head,p0,14,.004)[0]
            n=nrm(grad(sc.head,P[None])[0]);lift=.9*(1-t)**2.2+.10;d=nrm(np.array([s*(1-lift*.55),0,lift*.95-.30*t-.35*(z-zc)/.0027*.5]));d=nrm(d-n*(d@n));l=rng.uniform(.0040,.0066)*(1-.25*t);a=np.linspace(0,1,5)[:,None];Q=P+n*(.0000+.0009*np.sin(a*np.pi*.8))+d*l*a+np.array([0,0,-.0010])*a**2*l/.007
            mb.tube(xf(Q,H),.000125*np.array([.8,1,.9,.6,.15])*rng.uniform(.8,1.15),'princess_brow',n=3,caps=False)
