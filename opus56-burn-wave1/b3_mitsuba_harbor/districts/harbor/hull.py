"""船体の増幅器: 舳先=+X, 左舷=+Y, 喫水線 z=0。肋骨断面を長手に補間した曲面に、板筋・塗り分け・甲板・舷縁を与える。"""
import numpy as np
from core.mb import *
from core import out as O, snow as S, grammar as G
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def emit(m,P,mats,UV=None,out=None,flip=None,r=None):
    """格子 P(a,b,3) を帯ごとの材質 mats(b-1 個) で出す。out: 外向きの参照点(その点から離れる向きが表)"""
    a,b=P.shape[:2];i=np.arange(a*b).reshape(a,b);q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1);V=P.reshape(-1,3)
    if UV is None:
        du=np.concatenate([np.zeros((1,b)),np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=-1),0)]);dv=np.concatenate([np.zeros((a,1)),np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=-1),1)],1);du=np.repeat(du[:,b//2:b//2+1],b,1);UV=np.stack([du,dv],-1)
    F=np.concatenate([q[...,[0,1,2]],q[...,[0,2,3]]],0);J=np.tile(np.arange(b-1),(2*(a-1),1));F=F.reshape(-1,3);J=J.reshape(-1)
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);ar=np.linalg.norm(n,axis=1);k=ar>1e-10;F=F[k];J=J[k];n=n[k]
    if out is not None: flip=((n*(V[F].mean(1)-np.asarray(out,float))).sum(-1)).sum()<0
    if flip: F=F[:,::-1]
    N=smooth_normals_fast(V,F);r=m.rng.random() if r is None else r
    mats=[mats]*(b-1) if isinstance(mats,str) else mats
    for u in dict.fromkeys(mats):
        s=np.array([x==u for x in mats])[J];f=F[s];w,inv=np.unique(f,return_inverse=True);m.raw(V[w],inv.reshape(-1,3),u,uv=UV.reshape(-1,2)[w],N=N[w],r=r)
    return m
class Hull:
    def __init__(s,L=20.,B=5.,T=1.5,D=1.8,sf=.8,sa=.6,um=.5,pb=2.4,ps=2.2,tw=.6,Rb=1.5,Rs=1.,flare=1.5,bul=.7,eb=1.5,es=2.2,mb=1.5,ms=1.6,a=2.8,c=2.2,tumble=0.):
        s.__dict__.update({k:v for k,v in locals().items() if k!='s'})
    def zs(s,u): u=np.asarray(u,float);return s.D+s.sf*np.clip((u-.45)/.55,0,None)**2.1+s.sa*np.clip((.45-u)/.45,0,None)**2
    def zk(s,u): u=np.asarray(u,float);return -s.T*(1-.35*np.clip((u-.8)/.2,0,1)**2-.25*np.clip((.12-u)/.12,0,1)**2)
    def b(s,u):
        u=np.asarray(u,float);f=np.clip((u-s.um)/(1-s.um),0,1);g=np.clip((s.um-u)/s.um,0,1);return s.B/2*np.where(u>s.um,(1-f**s.pb),1-(1-s.tw)*g**s.ps)
    def yh(s,u,h):
        h=np.clip(h,0,1);G_=(1-(1-h)**s.a)**(1/s.c);mb=np.clip((u-.45)/.55,0,1)**s.mb;ms=np.clip((.45-u)/.45,0,1)**s.ms;y=G_*(1-mb-ms)+mb*np.maximum(h,1e-6)**s.eb+ms*np.maximum(h,1e-6)**s.es
        return np.maximum(s.b(u)*y*(1-s.tumble*np.clip((h-.62)/.38,0,1)**1.5*(1-mb)),.09*min(1,s.B/4))
    def xh(s,u,h): return s.L*(u-.5)-s.Rb*(1-np.clip(h,0,1))**1.8*ss(.72,1.,u)-s.Rs*np.clip(h,0,1)**1.6*ss(.22,0,u)
    def P(s,u,z,side=1):
        u,z=np.broadcast_arrays(np.asarray(u,float),np.asarray(z,float));h=(z-s.zk(u))/(s.zs(u)-s.zk(u));return np.stack([s.xh(u,h),side*s.yh(u,h),z],-1)
    def nrm(s,u,z,side=1):
        e=1e-3;a=s.P(u+e,z,side)-s.P(u-e,z,side);b=s.P(u,np.asarray(z)+e*3,side)-s.P(u,np.asarray(z)-e*3,side);return nrm(np.cross(b,a)*side)
    def us(s,n): t=np.linspace(0,1,n+1);return .5-.5*np.cos(t*np.pi)*.55-(.5-t)*.45   # 両端を細かく
    def shell(s,m,mats,zw=.32,nu=56,nl=6,nt=14,boot='harbor_hull_boot'):
        """mats: [(割合上端, 材質)...] 喫水線上〜舷縁を下から塗り分け"""
        s.skin=sorted({x[1] for x in mats}|{boot});u=s.us(nu);r=m.rng.random();br=[0]+[x[0] for x in mats];rows=[];mm=[]
        for (hi,mt),lo in zip(mats,br[:-1]): k=max(1,int(round((hi-lo)*nt)));rows+=list(np.linspace(lo,hi,k,endpoint=False));mm+=[mt]*k
        rows=np.array(rows+[mats[-1][0]]);zs=s.zs(u);zk=s.zk(u);lo=np.stack([zk+(zw-zk)*t for t in np.linspace(0,1,nl+1)],-1);hi=zw+(zs-zw)[:,None]*rows[None];Z=np.concatenate([lo[:,:-1],hi],1);mm=[boot]*nl+mm
        for side in(1,-1):
            P=s.P(u[:,None],Z,side);emit(m,P,mm,flip=side<0 and None or None,out=(0,0,Z.mean()-0) if False else np.array([0,-side*50.,0]),r=r)
        # 船尾の鏡板
        A=s.P(np.zeros(Z.shape[1]),Z[0],1);t=np.linspace(-1,1,9);Q=np.stack([np.stack([A[:,0]-.10*(1-t_*t_)*ss(0,1.5,A[:,2]),A[:,1]*t_,A[:,2]],-1) for t_ in t],0);emit(m,Q,mm,out=(50.,0,0),r=r)
        # 船首材
        z=np.linspace(s.zk(1.),s.zs(1.)+.12,14);p=s.P(np.ones(14),np.minimum(z,s.zs(1.)));p[:,1]=0;p[:,2]=z;p[:,0]+=.05;w=.12*min(1,s.B/4);m.sweep(p,[(-w,-w*1.3),(w,-w*1.3),(w,w*1.8),(-w,w*1.8)],mats[0][1],up=(0,1,0),smooth=False,r=r)
        return s
    def rail(s,m,mat,w=.16,h=.08,n=50,u0=0.,u1=1.,dz=0.,out=0.):
        u=np.linspace(u0,u1,n);z=s.zs(u)+dz
        for side in(1,-1):
            P=s.P(u,s.zs(u),side);P[:,2]=z+h/2;P[:,1]+=side*out;m.sweep(P,[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],mat,smooth=False)
        return s
    def wale(s,m,mat,frac,w=.07,h=.16,n=50,zw=.32,u0=.0,u1=.995):
        u=np.linspace(u0,u1,n);z=zw+(s.zs(u)-zw)*frac
        for side in(1,-1): P=s.P(u,z,side);P[:,1]+=side*w*.3;m.sweep(P,[(-w,-h/2),(w,-h/2),(w*.7,h/2),(-w*.7,h/2)],mat,smooth=False)
        return s
    def deck(s,m,mat,zf,u0=.01,u1=.985,n=40,inset=.06,k=8,inner=None):
        """甲板 z=zf(u)。inner: 舷牆の内側材質"""
        u=np.linspace(u0,u1,n);z=np.asarray(zf(u),float)*np.ones(n);p=s.P(u,np.minimum(z,s.zs(u)));y=np.maximum(p[:,1]-inset,.02);t=np.linspace(-1,1,k+1);Q=np.stack([np.broadcast_to(p[:,0][:,None],(n,k+1)),y[:,None]*t,z[:,None]+.05*min(1,s.B/6)*(1-t*t)],-1)
        UV=np.stack([Q[...,0],Q[...,1]],-1);emit(m,Q,mat,UV=UV,out=(0,0,-60))
        if inner:
            for side in(1,-1):
                zt=s.zs(u);R=np.stack([s.P(u,z+(zt-z)*q,side)-np.array([0,side*inset*1.5,0]) for q in(0,.5,1)],1);R[:,:,1]=side*np.maximum(side*R[:,:,1],.02);emit(m,R,inner,out=np.array([0,side*50.,0]))
        return s
    def ports(s,us,z,side): return [(s.P(u,z(u) if callable(z) else z,side),s.nrm(u,z(u) if callable(z) else z,side)) for u in us]
def wallM(p,n):
    """点 p・外向き法線 n の壁に付く局所枠(-Y=外, X=右, Z=上)"""
    y=-nrm(np.asarray(n,float));z=np.array([0,0,1.]);x=nrm(np.cross(y,z));z=np.cross(x,y);return frame(p,x,y,z)
def ball(c,r,nu=6,nv=4): m=MB(1);m.sphere(c,r,'x',nu,nv);return m.build()
def bulb(c,p,r=.07,L=160.,spd='tungsten',cap=True,p1=1.,g=None):
    c.L.append(O.Out.light_mesh(ball(p,r),spd=spd,L=L,p=p1,group=g or 0))
    if cap: c.m.cyl((p[0],p[1],p[2]+r*.8),(p[0],p[1],p[2]+r*2.1),r*.45,'iron',n=5)
def lantern(c,p,r=.11,L=300.,spd='oil',hang=0.,p1=1.):
    """四方ガラスの船灯。p=火屋の中心"""
    m=c.m;x,y,z=p;R=r*1.55;m.lathe([(R*.9,z-r*1.7),(R,z-r*1.35),(R,z-r*1.2)],8,'brass',M=trans(x,y,0));m.lathe([(R*1.08,z+r*1.25),(R*.75,z+r*1.75),(R*.25,z+r*2.2)],8,'brass',M=trans(x,y,0))
    for k in range(6): a=k*np.pi/3;m.cyl((x+R*.95*np.cos(a),y+R*.95*np.sin(a),z-r*1.25),(x+R*.95*np.cos(a),y+R*.95*np.sin(a),z+r*1.3),r*.09,'brass',n=4,caps=False)
    if hang: m.cyl((x,y,z+r*2.1),(x,y,z+r*2.1+hang),r*.12,'iron',n=4)
    c.g+=1;c.L.append(O.Out.light_mesh(ball(p,r,8,5),spd=spd,L=L,p=p1,group=c.g))
def lit_string(c,a,b,sag,step=1.15,r=.05,L=70.,spd='tungsten',chunk=9,drop=.10,wire=.012,ends=.5):
    """a→b の電飾。球をまとめて発光メッシュにする(chunk 個で1灯)"""
    d=np.linalg.norm(np.subtract(b,a));n=max(2,int(d/step));w=catenary(a,b,sag,max(8,n+1));c.m.tube(w,wire,'harbor_rig',n=3,caps=False);q=catenary(a,b,sag,n+1)[1:-1];q=q[:]
    for i in range(0,len(q),chunk):
        g=MB(1)
        for p in q[i:i+chunk]: g.sphere((p[0],p[1],p[2]-drop),r,'x',6,4);c.m.cyl((p[0],p[1],p[2]+.01),(p[0],p[1],p[2]-drop+r*.7),r*.38,'iron',n=4)
        c.g+=1;c.L.append(O.Out.light_mesh(g,spd=spd,L=L,p=1.,group=c.g))
def porthole(c,p,n,r=.17,L=18.,spd='window',lit=.8):
    M=wallM(p,n);t=np.linspace(0,2*np.pi,13)[:-1];q=lambda R,y:xf(np.stack([R*np.cos(t),np.full(12,y),R*np.sin(t)],-1),M)
    c.m.tube(q(r*1.12,-.02),r*.17,'brass',n=5,closed=True);c.m.poly(q(r,-.005),'pane_dark');c.g+=1;Lw=wtier(np.random.default_rng(abs(int((p[0]*131+p[1]*71+p[2]*37)*97))%2**31))
    if Lw<=0 or lit<=.05: return
    g=MB(1);g.poly(q(r*.97,-.015),'x');c.L.append(O.Out.light_mesh(g,spd='window' if Lw>3.2 else 'window_dim',L=Lw,p=1.,group=c.g))
def flag(m,p0,w,h,cols,wind=(1.,-.35),seed=0,droop=.35):
    """立体の旗(表裏の布)。cols(i,j)->材質。p0=竿側の上端"""
    nu,nv=18,9;U,V=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1),indexing='ij');d=nrm(np.array([wind[0],wind[1],0.]));n=np.array([-d[1],d[0],0]);wv=.10*w*U*np.sin(7*U-1.4*V+seed)+.04*w*U*np.sin(13*U+2*V+seed*2)
    P=np.asarray(p0,float)+d*(U*w*(.94))[...,None]+n*wv[...,None]+np.array([0,0,1.])*(-V*h-droop*w*U**1.6)[...,None]
    for s in(1,-1):
        Q=P+n*s*.012
        for mt in set(cols(i,j) for i in range(nu) for j in range(nv)):
            F=[];I=np.arange((nu+1)*(nv+1)).reshape(nu+1,nv+1)
            for i in range(nu):
                for j in range(nv):
                    if cols(i,j)==mt: a,b,c_,e=I[i,j],I[i+1,j],I[i+1,j+1],I[i,j+1];F+=[[a,b,c_],[a,c_,e]]
            F=np.array(F);fn=np.cross(Q.reshape(-1,3)[F[0,1]]-Q.reshape(-1,3)[F[0,0]],Q.reshape(-1,3)[F[0,2]]-Q.reshape(-1,3)[F[0,0]]);F=F[:,::-1] if fn@n*s<0 else F;m.raw(Q.reshape(-1,3),F,mt,r=.5)
def nordic(a,b,cx=6): return lambda i,j: b if i in(cx-1,cx) or j==4 else a
def chain(m,path,r=.05,mat='iron'):
    P=np.asarray(path,float);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]);n=max(2,int(L[-1]/(r*5.2)));t=(np.arange(n)+.5)/n*L[-1];Q=np.stack([np.interp(t,L,P[:,k]) for k in range(3)],-1);D=nrm(np.gradient(Q,axis=0));th=np.linspace(0,2*np.pi,9)[:-1]
    for i,(q,d) in enumerate(zip(Q,D)):
        a=nrm(np.cross(d,[0,0,1.]) if abs(d[2])<.95 else np.array([1.,0,0]));b=np.cross(d,a);e=a if i%2 else b;m.tube(q+np.outer(np.cos(th)*r*3.2,d)+np.outer(np.sin(th)*r*1.9,e),r*.75,mat,n=4,closed=True)
def snowcap(m,depth=.12,res=.09,seed=1,exclude=(),**k):
    me=m.build() if isinstance(m,MB) else m;c=S.cap(me,depth=depth,res=res,seed=seed,exclude=exclude,edge=k.pop('edge',.12),**k);o=MB();o.add(me);o.add(c);return o

# 窓の作り直し(監査1回目 基準2): 輝度は中央値3・1〜8に散らし約3割は消灯。桟の奥にカーテン・棚・人影の影絵を置く。core は書き換えず、港の生成中だけ差し替える
_win0=getattr(G,'_win0',None) or G.window;G._win0=_win0
def wtier(r):
    """0:消灯 / 1:ほの暗い(1〜3) / 2:明るい(3.4〜7.5)"""
    u=r.random();return 0. if u<.28 else r.uniform(1.,3.) if u<.68 else r.uniform(3.4,7.5)
def hwin(c,M,w,h,st,lit=.62,L=None,spd=None,depth=.16,arch=False,shutter=None,sill=True,mull=(2,3),item=True):
    thin=depth<.06
    K=getattr(c,'wref',None);K=M if K is None else K   # 窓を動かしても点灯と中の様子を変えないための、元の位置
    if thin: K=np.asarray(K)@trans(0,-.045,0);M=np.asarray(M)@trans(0,-.045,0)   # 薄い壁の船室: 硝子が壁の中へ隠れないよう外へ出す
    n0=len(c.L);out=_win0(c,M,w,h,st,lit=lit,L=L,spd=spd,depth=depth,arch=arch,shutter=shutter,sill=sill,mull=mull,item=item);r=np.random.default_rng(abs(int((K[0,3]*131+K[1,3]*71+K[2,3]*37)*97))%2**31);Lw=wtier(r) if lit>.05 else 0.
    if thin:
        tr_=st['trim']
        for i in range(1,mull[0]): c.m.box((-w/2+w*i/mull[0],depth-.030,0),(.034,.03,h),tr_,M=M)
        for i in range(1,mull[1]): c.m.box((0,depth-.030,-h/2+h*i/mull[1]),(w,.03,.030),tr_,M=M)
    if Lw<=0: del c.L[n0:];return out
    for n_,l in enumerate(c.L[n0:]): l['L']=float(Lw if n_==0 else Lw*r.uniform(.25,.5));l['spd']='window' if Lw>3.2 else 'window_dim';l['p']=max(l['p'],.8)
    y=depth-.020;hw,hh=w/2,h/2;m=c.m;Q=lambda x0,x1,z0,z1,mt,yy=y:m.poly([xf(np.array(p),M) for p in((x0,yy,z0),(x1,yy,z0),(x1,yy,z1),(x0,yy,z1))],mt)
    k=r.random();cm=['harbor_flag_r','sailcloth','harbor_sail_tan','harbor_net','harbor_flag_w'][int(r.integers(5))]
    if k<.70:   # 左右に寄せたカーテン(裾を絞る)
        for s in(-1,1):
            a,b=hw*r.uniform(.28,.5),hw*r.uniform(.16,.34);q=[(s*hw,y,-hh),(s*(hw-b),y,-hh),(s*(hw-b*.8),y,-hh*.2),(s*(hw-a),y,hh),(s*hw,y,hh)];m.poly([xf(np.array(p),M) for p in(q if s<0 else q[::-1])],cm)
    if k>.45: z=-hh+h*r.uniform(.18,.34);Q(-hw,hw,z-.022*h,z,'wood_dark');x=-hw*.8;[None for _ in ()]
    if k>.45:
        while x<hw*.75: b=w*r.uniform(.05,.13);Q(x,x+b,z,z+h*r.uniform(.08,.24),['wood_dark','harbor_flag_r','harbor_weed','iron'][int(r.integers(4))]);x+=b+w*r.uniform(.03,.22)
    elif k<.16:   # 窓辺の人影
        x=r.uniform(-.2,.2)*w;t=np.linspace(0,2*np.pi,9)[:-1];zc=-hh+h*.60;m.poly([xf(np.array((x+.085*h*np.cos(a),y-.002,zc+.11*h*np.sin(a))),M) for a in t],'wood_dark');m.poly([xf(np.array(p),M) for p in((x-.19*h,y-.002,-hh),(x+.19*h,y-.002,-hh),(x+.17*h,y-.002,zc-.20*h),(x+.05*h,y-.002,zc-.09*h),(x-.05*h,y-.002,zc-.09*h),(x-.17*h,y-.002,zc-.20*h))],'wood_dark')
    return out
G.window=hwin
