"""手（手袋）、ティアラ、ブローチ、ボタン、金の縁飾り、帯とリボン"""
import numpy as np
from common import *
from sdf import *
import body as B, cloth, hair
from cloth import two
PINK=(.715,.135,4); GOLD=(.79,.118,82); SILV=(.86,.022,255)
def wind(T):
    """三角形の向きをとなりどうしで揃える（小さい部品用）"""
    T=[list(t) for t in np.asarray(T)]; E={}
    for i,t in enumerate(T):
        for k in range(3): E.setdefault(frozenset((t[k],t[(k+1)%3])),[]).append(i)
    seen=[False]*len(T)
    for s in range(len(T)):
        if seen[s]: continue
        seen[s]=True; st=[s]
        while st:
            i=st.pop(); t=T[i]
            for k in range(3):
                a,b=t[k],t[(k+1)%3]
                for j in E[frozenset((a,b))]:
                    if not seen[j]:
                        q=T[j]
                        if any(q[m]==a and q[(m+1)%3]==b for m in range(3)): T[j]=q[::-1]
                        seen[j]=True; st.append(j)
    return np.array(T)
def solid(V,T,c): V=np.asarray(V,float);T=wind(T); T=T if (np.cross(V[T[:,0]],V[T[:,1]])*V[T[:,2]]).sum()>0 else T[:,::-1]; return V,T,np.broadcast_to(oklch(*c),V.shape).copy(),vnormals(V,T)
def join(L):
    n=0;o=[[],[],[],[]]
    for V,T,C,N in L: o[0].append(V);o[1].append(T+n);o[2].append(C);o[3].append(N);n+=len(V)
    return tuple(np.concatenate(x) for x in o)
def fused(L):
    """重なった立体どうしを和でつなぐ"""
    import manifold3d as m3
    M=m3.Manifold.batch_boolean([m3.Manifold(m3.Mesh(vert_properties=np.concatenate([V,C,N],1).astype(np.float32),tri_verts=T.astype(np.uint32))) for V,T,C,N in L],m3.OpType.Add); g=M.to_mesh(); X=np.asarray(g.vert_properties,float);T=np.asarray(g.tri_verts).astype(np.int64); src=np.arange(len(X)); src[np.asarray(g.merge_from_vert).astype(int)]=np.asarray(g.merge_to_vert).astype(int)
    for _ in range(6): src=src[src]
    u,i=np.unique(src[T],return_inverse=True); return X[u,:3],i.reshape(-1,3),X[u,3:6],norm(X[u,6:9])
def sphere(c,r,col,n=10,m=14,sq=(1,1,1)):
    th=np.linspace(0,np.pi,n+1)[1:-1]; a=np.arange(m)/m*2*np.pi; TH,A=np.meshgrid(th,a,indexing='ij'); q=np.stack([np.sin(TH)*np.sin(A),np.cos(TH),np.sin(TH)*np.cos(A)],-1).reshape(-1,3); q=np.r_[[[0,1,0.]],q,[[0,-1,0.]]]; from head import grid_tri
    F=np.r_[grid_tri(n-1,m)+1,[(0,1+(i+1)%m,1+i) for i in range(m)],[(len(q)-1,1+(n-2)*m+i,1+(n-2)*m+(i+1)%m) for i in range(m)]]; V=np.asarray(c)+q*r*np.array(sq); return solid_c(V,F,col)
def solid_c(V,F,col): V,T,C,N=solid(V,F,col); return V,T,C,N
def tube(P,r,col,m=8,closed=False,up=None,asp=1.):
    P=np.asarray(P,float); n=len(P); T=norm(np.roll(P,-1,0)-np.roll(P,1,0)) if closed else norm(np.gradient(P,axis=0)); r=np.broadcast_to(r,(n,)); up=np.array([0,1.,.01]) if up is None else np.asarray(up,float); up=np.broadcast_to(up,(n,3)); X=norm(np.cross(up,T)); Y=np.cross(T,X); a=np.arange(m)/m*2*np.pi; V=(P[:,None]+(X[:,None]*np.cos(a)[None,:,None]*asp+Y[:,None]*np.sin(a)[None,:,None])*r[:,None,None]).reshape(-1,3)
    i=np.arange(n if closed else n-1); F=[]; 
    for k in range(m): a0=i*m+k;b0=i*m+(k+1)%m;c0=((i+1)%n)*m+(k+1)%m;d0=((i+1)%n)*m+k; F+=[np.stack([a0,b0,c0],1),np.stack([a0,c0,d0],1)]
    if not closed: q=len(V); V=np.r_[V,P[:1]-T[:1]*r[0]*.6,P[-1:]+T[-1:]*r[-1]*.6]; F+=[np.array([(q,(k+1)%m,k) for k in range(m)]),np.array([(q+1,(n-1)*m+k,(n-1)*m+(k+1)%m) for k in range(m)])]
    return solid(V,np.concatenate(F),col)
def crystal(base,d,h,w,col,seed=0):
    """六角の氷の柱：根元が細く、上で太り、先がとがる"""
    d=norm(d); x=norm(np.cross(d,[.0,.3,1.])); y=np.cross(d,x); a=np.arange(6)/6*2*np.pi+np.pi/6; ring=lambda s,r:base+d*s+np.outer(np.cos(a),x)*r+np.outer(np.sin(a),y)*r*.8; V=np.r_[ring(-.002,w*.55),ring(h*.38,w),[base+d*h],[base-d*.003]]; F=[]
    for i in range(6): j=(i+1)%6; F+=[(i,j,6+j),(i,6+j,6+i),(6+i,6+j,12),(j,i,13)]
    V,T,C,N=solid(V,F,col); # 面ごとに色を少し変え、角を立てる
    P=V[T].reshape(-1,3); n=norm(np.cross(P[1::3]-P[::3],P[2::3]-P[::3])); return V,T,C,N
def torso_z(x,y):
    """身頃の前の面の z"""
    lo=np.full(np.shape(y),.02);hi=np.full(np.shape(y),.14)
    for _ in range(26): m=(lo+hi)/2; d=cloth.bodice_sdf(np.stack([np.broadcast_to(x,np.shape(y)),y,m],-1)); lo=np.where(d<0,m,lo);hi=np.where(d<0,hi,m)
    return hi
# ---------------- 手袋
def gloves():
    nc,l=components(B.F,len(B.P0)); k=[i for i in range(nc) if B.P0[l==i,0].min()>.2][0]; F=B.F[(l==k)[B.F].all(1)]; P,F,(nail,)=compact(B.P0,F,[B.D['nails']])
    P=smooth_verts(P,F,.5,2)
    for _ in range(2): P,F,(nail,)=catmull_clark(P,F,[nail])
    N=vnormals(P,F); P=P+N*.0010; from head import cap; P,T,_=cap(P,F,[nail]); N=vnormals(P,T)
    f=lambda p:loft(p,0,[(.395,.925,.014,.0225,.0215),(.424,.9245,.0142,.0168,.0202),(.441,.9240,.0148,.0124,.0180),(.457,.9215,.0175,.0082,.0145)],2.0); Vp,Tp=mesh(f,(.385,.895,-.015),(.470,.955,.045),.0022); Vp=relax(f,Vp,Tp,2)
    col=lambda P,N: from_oklab(mix(np.broadcast_to(to_oklab(oklch(.795,.105,3)),P.shape),np.broadcast_to(to_oklab(oklch(.70,.125,1)),P.shape),smooth(.35,-.9,N[:,1])*.55))
    A=(P,T,col(P,N),N); Np=vnormals(Vp,Tp); A=fused([A,(Vp,Tp,col(Vp,Np),Np)]); return two(*A)
# ---------------- ティアラ
def hair_top(d):
    """髪の外の面までの距離（向き d）。細かい溝はならす"""
    from scipy.spatial import cKDTree
    from scipy.ndimage import gaussian_filter1d
    V=hair.hair_sheet()[0]-hair.C0; V=V[V[:,1]>-.01]; r=np.linalg.norm(V,axis=1); q,i=cKDTree(V/r[:,None]).query(d,k=60); R=np.sort(r[i],1)[:,-25:].mean(1); return gaussian_filter1d(np.maximum(R,R[::-1]),5,mode='nearest')
def tiara():
    """氷の結晶のティアラ：正面から見て帯がほぼ水平になるよう、横ほど頭の上へ回す"""
    from scipy.ndimage import gaussian_filter1d
    n=121; M=47.; ph=np.linspace(-M,M,n); s=np.abs(ph)/M; lam=41-15*s**2; rad=hair.di(lam,ph); h_=hair_top(rad); h_=np.maximum(h_,gaussian_filter1d(h_,9,mode='nearest')); c=hair.C0+rad*(h_+.0012)[:,None]; up=norm(rad*.50+np.array([0,1.,.10])); L=[]; at=lambda p:int(round((p+M)/(2*M)*(n-1)))
    L.append(tube(c,.0029*(1-.35*s**3),SILV,8,up=rad,asp=.8)); L.append(tube(c+up*(.0076*(1-.40*s**2))[:,None],.0013,SILV,6,up=rad))
    Q=[]
    for p in np.linspace(-M+3,M-3,29): i=at(p); Q.append(sphere(c[i]+up[i]*.0040*(1-.40*s[i]**2)+rad[i]*.0008,.0025*(1-.22*s[i]),(.875,.050,8),6,8))
    H=[.040,.0190,.0290,.0150,.0225,.0125,.0165,.0100]; W=[.0054,.0032,.0044,.0028,.0037,.0025,.0030,.0022]; st=6.2
    for k in range(8):
        for sg in((1,-1) if k else (1,)):
            i=at(sg*k*st); u=norm(up[i]+np.array([sg*.035*k,0,0])); L.append(crystal(c[i]+up[i]*.005,u,H[k],W[k],(.905,.030,236) if k%2==0 else (.885,.038,240)))
            if k%2: Q.append(sphere(c[i]+up[i]*.005+u*(H[k]-.0024),.0024,(.90,.045,10),6,8))
    return fused(L),fused(Q)
# ---------------- ブローチ・ボタン・縁飾り
def star(c,n,R,r,h,col,pts=8):
    n=norm(n); x=norm(np.cross([0,1.,0],n)); y=np.cross(n,x); a=np.arange(2*pts)/(2*pts)*2*np.pi; q=np.where(np.arange(2*pts)%2==0,np.where(np.arange(2*pts)%4==0,R,R*.72),r); V=np.r_[c+np.outer(np.sin(a)*q,x)+np.outer(np.cos(a)*q,y),[c+n*h],[c-n*h]]; m=2*pts; F=[(i,(i+1)%m,m) for i in range(m)]+[((i+1)%m,i,m+1) for i in range(m)]; return solid(V,F,col)
def trims():
    G=[]; y=np.linspace(.906,.722,34)
    for sx in(1,-1): x=.0165-.0035*smooth(.86,.73,y); z=torso_z(x,y); G.append(tube(np.stack([sx*x,y,z+.0002],-1),.0019,GOLD,6,up=np.array([0,0,1.])))
    for x0 in(.386,.396):
        for sx in(1,-1): a=np.arange(28)/28*2*np.pi; r=.0312-.0006*(x0>.39); G.append(tube(np.stack([np.full(28,sx*x0),.925+r*np.sin(a),.0145+r*np.cos(a)],-1),.0015,GOLD,6,closed=True,up=np.array([1.,0,0])))
    a=np.arange(32)/32*2*np.pi
    yb=np.linspace(.900,.738,8); zb=torso_z(0*yb,yb); Bt=[sphere((0,q,z+.0008),.0047,(.885,.045,12),8,12,(1,1,.75)) for q,z in zip(yb,zb)]
    c=np.array([0,.9285,.0985]); n=np.array([0,.25,1.]); S=fused([star(c,n,.0155,.0060,.0050,GOLD),sphere(c+norm(n)*.0032,.0044,(.70,.150,5),8,12)]); return join(G),join(Bt),S
# ---------------- 帯とリボン
def ribbon_col(V,N,ao=None):
    L=PINK[0]+.03*N[:,1]+.02*N[:,2]-(0 if ao is None else ao); return oklch(L,PINK[1],PINK[2])
def sash():
    f=lambda p:(lambda y,x,z:np.maximum((np.sqrt((x/.0785)**2+((z-.026)/.0570)**2)-1)*.057-.0012*np.sin((y-.708)*520),np.abs(y-.7095)-.0125))(p[...,1],p[...,0],p[...,2])-.0012
    V,T=mesh(f,(0,.690,-.045),(.088,.730,.098),.0021,True); A=lap(T,len(V)); V=V+.4*(A@V-V); N=vnormals(V,T); return V,T,ribbon_col(V,N,.05*(.5-.5*np.sin((V[:,1]-.708)*520+1.6))),N
def bow_sdf(q,tail=1.6):
    """幅 2・中心原点のリボン。q は (横, 縦, 前) """
    x=np.abs(q[...,0]);y=q[...,1];z=q[...,2]
    w=.16+.42*smooth(.05,.75,x)*np.sqrt(np.maximum(0,1-np.clip((x-.55)/.45,0,1)**2.2)); t=.07+.17*np.maximum(np.sin(np.pi*np.clip(x,0,1)),0)**.8; yy=y-.10*x*x; e=((np.abs(yy)/w)**2.6+(np.abs(z-.02)/t)**2.0)**(1/2.2); lob=np.maximum((e-1)*np.minimum(w,t)*.8,x-1.0)
    lob=lob+.018*np.cos(yy*22+1.3*np.sin(x*5))*smooth(.65,.15,x)-.0+.030*np.exp(-((yy)/.07)**2)*smooth(.30,.75,x)
    kn=ellipsoid(q,(0,0,.06),(.155,.185,.17))+.012*np.cos(y*34)
    s=np.clip(-y/tail,0,1); cx=.10+.40*s; hw=.085+.115*s; tw=np.maximum(np.maximum(np.abs(x-cx)-hw,np.abs(z-(.0+.03*np.sin(s*7+x*5)))-.042),np.maximum(y,-(y+tail-.24*np.abs(x-cx)/np.maximum(hw,1e-3)))); d=smin(lob,tw,.05); return smin(d,kn,.02)
def bow(c,R,size,tail,h):
    f=lambda p:bow_sdf(((p-c)@R)/size,tail)*size; r=size*np.array([1.15,max(tail+.15,.75),.42]); V,T=mesh(f,(-r[0],-r[1],-r[2]),(r[0],r[1]*0+size*.75,r[2]),h) if False else _bow(size,tail,h); N=vnormals(V,T); A=lap(T,len(V)); cv=((A@V-V)*N).sum(1)/h; cv=A@cv; C=ribbon_col(V,N,np.clip(cv*1.0,-.03,.14)); return V@R.T+c,T,C,N@R.T
def _bow(size,tail,h):
    V,T=mesh(lambda p:bow_sdf(p/size,tail)*size,(0,-(tail+.12)*size,-.40*size),(1.12*size,.72*size,.42*size),h,True); return smooth_verts(V,T,.6,2),T
def frame_(z,up=(0,1.,0)): z=norm(z); x=norm(np.cross(up,z)); return np.stack([x,np.cross(z,x),z],1)
def drape(b):
    """背中のリボンの垂れを、スカートのふくらみに沿わせて外側に置く"""
    V,T,C,N=b; V=V.copy(); c0=np.array([0,.7110,-.0360]); R=frame_([0,.30,-1.]); lz=((V-c0)@R)[:,2]; v=np.clip((cloth.WAIST-V[:,1])/(cloth.WAIST-cloth.HEM),0,1); a=np.arctan2(V[:,0],-1e-9-np.abs(V[:,2]-.026)-.05); rx,rz=cloth.skirt_r(v); zs=.026-rz*np.sqrt(np.maximum(0,1-(V[:,0]/rx)**2))-.55*(.0022+.0118*v**1.1); t=smooth(.700,.676,V[:,1]); V[:,2]=mix(V[:,2],zs-.0030-lz,t); return V,T,C,vnormals(V,T)
def bows():
    zf=float(.0275+.0570); f=bow(np.array([0,.7095,zf+.0040]),frame_([0,.10,1.]),.0330,1.75,.0011); b=bow(np.array([0,.7110,-.0360]),frame_([0,.30,-1.]),.0680,2.55,.0018); b=drape(b)
    K=hair.head_pt([0,6.80,-.80])-hair.C0; d=norm(K); p=hair.C0+d*(hair.Rad(d[None])[0]+hair.vol_(d)+.0165); h=bow(p,frame_(d*[0,.4,1]),.0360,1.5,.0012); return f,b,h
def register(reg):
    import sys; m=sys.modules[__name__]
    reg('gloves',m,gloves,6000,wc=.4,even=64); reg('tiara',m,tiara,(4600,2800),gw=.45); reg('trims',m,trims,(3000,1500,300)); reg('sash',m,sash,1600); reg('bows',m,bows,(1500,2300,1300))
