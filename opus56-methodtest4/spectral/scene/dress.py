"""衣装: 身頃(体型に沿う殻)・スカート(bpy の布シミュレーション)・パフスリーブ・縁飾り。すべてキャラクター座標(+z 正面)"""
import numpy as np, os, sys
from geolib import *
from body import *
CACHE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'cache')
def clip(P,F,val,attrs=[]):
    """val>0 の側を残して三角形を等値線で切る。attrs は一緒に補間"""
    P=np.asarray(P);A=[np.asarray(a) for a in attrs];s=val>0;keep=F[s[F].all(1)];mix=F[s[F].any(1)&~s[F].all(1)];nP=[];nA=[[] for _ in A];ed={};n=len(P);T=[]
    def cut(i,j):
        k=(min(i,j),max(i,j))
        if k not in ed: t=val[i]/(val[i]-val[j]);ed[k]=n+len(nP);nP.append(P[i]+(P[j]-P[i])*t);[nA[q].append(a[i]+(a[j]-a[i])*t) for q,a in enumerate(A)]
        return ed[k]
    for f in mix:
        f=list(f);k=[s[i] for i in f]
        if sum(k)==1:
            while not s[f[0]]: f=f[1:]+f[:1]
            T.append([f[0],cut(f[0],f[1]),cut(f[0],f[2])])
        else:
            while s[f[0]]: f=f[1:]+f[:1]
            a,b=cut(f[0],f[1]),cut(f[0],f[2]);T+= [[a,f[1],f[2]],[a,f[2],b]]
    P2=np.concatenate([P,np.array(nP).reshape(-1,3)]);F2=np.concatenate([keep,np.array(T,int).reshape(-1,3)]);A2=[np.concatenate([a,np.array(b).reshape((-1,)+a.shape[1:])]) for a,b in zip(A,nA)]
    u,inv=np.unique(F2,return_inverse=True);return P2[u],inv.reshape(-1,3),[a[u] for a in A2]
def loops(F):
    """境界ループを頂点番号列で返す"""
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);S={}
    es=set(map(tuple,e.tolist()))
    for a,b in es:
        if (b,a) not in es: S[a]=b
    out=[]
    while S:
        a=next(iter(S));l=[a]
        while a in S: a=S.pop(a);l.append(a)
        out.append(np.array(l[:-1] if l[0]==l[-1] else l))
    return sorted(out,key=lambda l:-len(l))
def resample(P,n,closed=True):
    P=np.asarray(P);Q=np.vstack([P,P[:1]]) if closed else P;d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]);t=np.linspace(0,d[-1],n,endpoint=not closed);return np.stack([np.interp(t,d,Q[:,k]) for k in range(3)],1)
def smooth_closed(P,k): 
    for _ in range(k): P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
    return P
def laplace(P,F,it,lam=0.5,fix=None):
    n=len(P);e=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);d=np.bincount(e.ravel(),minlength=n)[:,None]
    for _ in range(it):
        S=np.zeros_like(P);np.add.at(S,e[:,0],P[e[:,1]]);np.add.at(S,e[:,1],P[e[:,0]]);Q=P+(S/np.maximum(d,1)-P)*lam
        if fix is not None: Q[fix]=P[fix]
        P=Q
    return P
WAIST=1.035
def neckline(R,front):
    """静止姿勢座標での襟ぐり: 前はハート型、後ろは浅い V。正の側が布"""
    x=np.abs(R[:,0]);y=R[:,1]
    yf=1.232+0.030*np.exp(-((x-0.062)/0.040)**2)+0.012*np.clip((x-0.09)/0.05,0,1)   # スイートハート
    yb=1.215+0.045*np.clip(x/0.13,0,1)
    return np.where(front,yf,yb)-y
def bodice(b,Vpose):
    F,_=b.G['helper-tights'];arm=np.zeros(len(b.V))
    for n,l in b.w.items():
        if any(k in n for k in ('arm','wrist','finger','meta')): a=np.array(l);arm[a[:,0].astype(int)]+=a[:,1]
    att=np.column_stack([b.V,arm]);P,Fq,_,A=subdivide(Vpose,F,None,None,att,2);T=np.concatenate([Fq[:,[0,1,2]],Fq[:,[0,2,3]]]);R=A[:,:3];ar=A[:,3]
    m=Mesh(P,T).smooth();zc=0.02;val=neckline(R,R[:,2]>zc);val=np.minimum(val,(R[:,1]-(WAIST-0.012))) ;val=np.minimum(val,(0.42-ar)*0.12)
    P2=laplace(P,T,14,0.5);m2=Mesh(P2,T).smooth();P3=P2+m2.N*0.0055
    Q,G,(Rq,)=clip(P3,T,val,[R]);u,inv=np.unique(G,return_inverse=True)
    # 最大連結成分だけ
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    c=connected_components(coo_matrix((np.ones(len(G)*2),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),shape=(len(Q),len(Q))),False)[1];k=np.bincount(c).argmax();G=G[c[G[:,0]]==k];u,inv=np.unique(G,return_inverse=True);return Mesh(Q[u],inv.reshape(-1,3)).smooth(),Rq[u]
def sim_skirt(waist,bodyP,bodyF,nu=360,nv=110,frames=70,hem=5.4,wfab=1.9,floor=0.0,train=0.22,seed=2):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.gravity=(0,-9.81,0)
    w=resample(waist,2000);c=w.mean(0);ang=np.unwrap(np.arctan2(w[:,2]-c[2],w[:,0]-c[0]));
    if ang[-1]<ang[0]: w=w[::-1];ang=np.unwrap(np.arctan2(w[:,2]-c[2],w[:,0]-c[0]))
    rng=np.random.default_rng(seed);U=np.arange(nu)/nu;npl=44;jit=np.cumsum(1+0.55*rng.uniform(-1,1,npl));jit=np.concatenate([[0],jit/jit[-1]])
    ph=np.interp(U,jit,np.arange(npl+1))*2*np.pi;th=U*2*np.pi+ang[0]
    ws=np.stack([np.interp(np.mod(th-ang[0],2*np.pi),ang-ang[0],w[:,k],period=2*np.pi) for k in range(3)],1);out=nrm((ws-c)*[1,0,1]);H=c[1]-floor;L=H+0.10
    P=np.zeros((nv+1,nu,3));per=np.linalg.norm(np.roll(ws,-1,0)-ws,axis=1).sum()
    for j in range(nv+1):
        v=j/nv;back=np.clip(-np.sin(th),0,1)**1.5   # -z 側 = 背中 → 引き裾
        R=0.0025+0.58*v**0.80+train*back*v*v;base=ws+out*R[:,None] if np.ndim(R) else ws+out*R
        cir=np.linalg.norm(np.roll(base,-1,0)-base,axis=1).sum();need=wfab+(hem-wfab)*v;q=max(0,need/cir-1);amp=min(np.sqrt(q)*2*cir/(2*np.pi*npl)*0.98,0.0045+0.30*v)
        tan=nrm(np.roll(base,-1,0)-np.roll(base,1,0));base=base+out*(amp*np.cos(ph))[:,None]*1.0+out*amp*0.95
        base[:,1]=c[1]-0.004-(L*v)*0.80;P[j]=base
    V=P.reshape(-1,3);i,j=np.meshgrid(np.arange(nu),np.arange(nv),indexing='ij');a=j*nu+i;bb=j*nu+(i+1)%nu;cc=(j+1)*nu+(i+1)%nu;d=(j+1)*nu+i;F=np.stack([a.ravel(),bb.ravel(),cc.ravel(),d.ravel()],1)
    def mk(n,V,F):
        me=bpy.data.meshes.new(n);me.from_pydata(V.tolist(),[],F.tolist());o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);return o
    # パニエ(衝突体): 鐘形
    prof=[(0.0,0.0)];Hh=H
    def bell(U,V_):
        h=1-V_;r=0.135+0.36*np.clip(1-h,0,1)**0.75;a=2*np.pi*U;y=floor+0.02+(H-0.05)*h;return np.stack([c[0]+r*np.cos(a),y,c[2]-0.015-0.05*(1-h)+r*np.sin(a)*(0.86+0.14*(1-h))],-1)
    g=grid(64,24,bell);pet=mk('pet',g.P,np.array(g.F));bd=mk('body',bodyP,bodyF);fl=mk('floor',np.array([[-4,floor,-4],[-4,floor,4],[4,floor,4],[4,floor,-4.]]),np.array([[0,1,2,3]]))
    for o,t in ((pet,0.004),(bd,0.004),(fl,0.003)):
        md=o.modifiers.new('c','COLLISION');o.collision.thickness_outer=t;o.collision.cloth_friction=8 if o is not fl else 25
    sk=mk('skirt',V,F);vg=sk.vertex_groups.new(name='pin');vg.add(list(range(nu)),1.0,'REPLACE');vg.add(list(range(nu,2*nu)),0.6,'REPLACE');md=sk.modifiers.new('cl','CLOTH');s=md.settings;s.quality=7;s.mass=0.25;s.tension_stiffness=25;s.compression_stiffness=25;s.shear_stiffness=8;s.bending_stiffness=0.9;s.tension_damping=8;s.compression_damping=8;s.shear_damping=8;s.bending_damping=0.6;s.air_damping=1.2;s.vertex_group_mass='pin';md.collision_settings.collision_quality=3;md.collision_settings.distance_min=0.004;md.collision_settings.use_self_collision=False;md.point_cache.frame_start=1;md.point_cache.frame_end=frames
    sc.frame_start=1;sc.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get();e=sk.evaluated_get(dg).to_mesh();Q=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',Q);Q=Q.reshape(-1,3);print('スカート y範囲',Q[:,1].min(),Q[:,1].max(),'半径',np.hypot(Q[:,0],Q[:,2]).max());return Q,F,nu,nv
def puff(axis0,axis1,r0,r1,bul,seed=1,nu=240,nv=70,n=22,sag=0.012):
    """パフスリーブ: 上腕の軸に沿う膨らみ + 両端のギャザー"""
    rng=np.random.default_rng(seed);a=np.asarray(axis0,float);b=np.asarray(axis1,float);z=nrm(b-a);x=nrm(np.cross(z,[0,0,1.]));y=np.cross(z,x);ph=rng.uniform(0,2*np.pi,6);jit=np.cumsum(1+0.6*rng.uniform(-1,1,n));jit=np.concatenate([[0],jit/jit[-1]])
    def f(U,V):
        th=2*np.pi*U;w=np.interp(U,jit,np.arange(n+1))*2*np.pi;r=r0+(r1-r0)*V;e=np.sin(np.pi*np.clip(V,0,1))**0.62;lo=sum(0.10*np.sin((k+2)*th+ph[k]+2.2*V) for k in range(4));R=r+bul*e*(1+0.5*lo);fold=np.exp(-V/0.34)+np.exp(-(1-V)/0.30);amp=0.0062*np.clip(fold,0,1)*(0.35+0.65*e)+0.0025*e
        R=R+amp*(np.cos(w+0.9*np.sin(3*V+ph[0]))+0.25*np.cos(2*w+ph[1]));P=a+(b-a)*(V*1.0)[...,None]+(np.cos(th)[...,None]*x+np.sin(th)[...,None]*y)*R[...,None];P[...,1]-=sag*e;return P
    return grid(nu,nv,f)
