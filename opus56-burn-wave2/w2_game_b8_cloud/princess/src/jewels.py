"""ティアラ（金の線細工と青い宝石）、真珠の首飾り、マントの留め具、靴の飾り"""
import numpy as np
from common import *
import hairdo as H, skeleton as K
from garment import GOLD, bod_pt
from limbs import loft_table
def tube(P,r,col,m=4,closed=False,up=None):
    P=np.asarray(P,float); n=len(P); T=norm(np.roll(P,-1,0)-np.roll(P,1,0)) if closed else norm(np.gradient(P,axis=0)); r=np.broadcast_to(r,(n,)); up=np.broadcast_to(np.array([0,1.,.01]) if up is None else np.asarray(up,float),(n,3)); X=norm(np.cross(up,T)); Y=np.cross(T,X); a=np.arange(m)/m*2*np.pi; V=(P[:,None]+(X[:,None]*np.cos(a)[None,:,None]+Y[:,None]*np.sin(a)[None,:,None])*r[:,None,None]).reshape(-1,3); T_=grid(n+(1 if closed else 0),m)%(n*m); fn=np.cross(V[T_[:,1]]-V[T_[:,0]],V[T_[:,2]]-V[T_[:,0]]); c=np.repeat(P,m,0)[T_[:,0]]; T_=T_ if ((V[T_].mean(1)-c)*fn).sum()>0 else T_[:,::-1]; return V,T_,np.broadcast_to(oklch(*col),V.shape).copy(),vnormals(V,T_)
def ball(c,r,col,n=4,m=7,sq=(1,1,1),R=np.eye(3)):
    th=np.linspace(0,np.pi,n+1)[1:-1]; a=np.arange(m)/m*2*np.pi; TH,A=np.meshgrid(th,a,indexing='ij'); q=np.r_[[[0,1,0.]],np.stack([np.sin(TH)*np.sin(A),np.cos(TH),np.sin(TH)*np.cos(A)],-1).reshape(-1,3),[[0,-1,0.]]]; T=np.r_[grid(n-1,m)+1,[(0,1+(i+1)%m,1+i) for i in range(m)],[(len(q)-1,1+(n-2)*m+i,1+(n-2)*m+(i+1)%m) for i in range(m)]]; sq=np.array(sq,float); V=np.asarray(c)+(q*r*sq)@R.T; T=np.array(T); fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); T=np.where((((V[T].mean(1)-c)*fn).sum(1)<0)[:,None],T[:,::-1],T); return V,T,np.broadcast_to(oklch(*col),V.shape).copy(),norm((q/sq)@R.T)
def fr(z,up): z=norm(z); x=norm(np.cross(up,z)); return np.stack([x,np.cross(z,x),z],1)
def cut(c,R,a,b,h,col):
    """涙形・楕円の宝石：平らな面で角を立てる"""
    n=10; t=np.arange(n)/n*2*np.pi; ring=lambda s,z,: np.stack([a*s*np.sin(t),b*s*(np.cos(t)+.0),0*t+z],1); V=np.r_[ring(1.,0),ring(.72,h*.75),[[0,0,h]],ring(1.,-h*.2)]; F=[]
    for i in range(n): j=(i+1)%n; F+=[(i,j,n+j),(i,n+j,n+i),(n+i,n+j,2*n),(2*n+1+i,2*n+1+j,j),(2*n+1+i,j,i)]
    F=np.array(F); P=V[F].reshape(-1,3); nn=norm(np.cross(P[1::3]-P[::3],P[2::3]-P[::3])); s=np.sign((nn*(P[::3]+[0,0,h])).sum(1)); lb=to_oklab(oklch(*col)); f=np.repeat(nn*s[:,None],3,0); C=np.repeat(lb[None],len(P),0); C[:,0]+=.07*f[:,1]+.05*np.tile([1,-1,0],len(F))*.5; T=np.arange(len(P)).reshape(-1,3); T=np.where((s<0)[:,None],T[:,::-1],T); return c+P@R.T,T,from_oklab(C),f@R.T
BLUE=(.600,.130,238); PINK=(.760,.125,5)
def tiara():
    """正面が高い金の線細工。帯は髪の上に沿い、中央に青い涙形の宝石"""
    from scipy.ndimage import gaussian_filter1d
    V=H.sheet()[0][0]-H.C0; V=V[V[:,1]>.0]; r=np.linalg.norm(V,axis=1); from scipy.spatial import cKDTree; kt=cKDTree(V/r[:,None])
    n=61; M=52.; ph=np.linspace(-M,M,n); s=np.abs(ph)/M; lam=45-17*s**2; rad=H.di(lam,ph); d,i=kt.query(rad,k=14); hh=np.sort(r[i],1)[:,-8:].mean(1); hh=gaussian_filter1d(np.maximum(hh,hh[::-1]),4,mode='nearest'); c=H.C0+rad*(hh+.0016)[:,None]; up=norm(rad*.52+np.array([0,1.,.06])); at=lambda p:np.stack([np.interp(p,ph,c[:,k]) for k in range(3)],-1); aup=lambda p:norm(np.stack([np.interp(p,ph,up[:,k]) for k in range(3)],-1)); arad=lambda p:norm(np.stack([np.interp(p,ph,rad[:,k]) for k in range(3)],-1)); G=[];J=[];Q=[]; 
    j=np.linspace(-M,M,37); G.append(tube(at(j),.0019*(1-.35*(np.abs(j)/M)**3),GOLD,5,up=arad(j))); hb=lambda p:.0088*(1-.45*(np.abs(p)/M)**2); j2=np.linspace(-M+1.5,M-1.5,33); G.append(tube(at(j2)+aup(j2)*hb(j2)[:,None],.0011,GOLD,4,up=arad(j2)))
    hgt=lambda p:.0250*np.exp(-(p/17.)**2)+.0125*(1-.55*(np.abs(p)/M)**1.5)
    # 尖ったアーチを並べる
    e=np.array([-46.,-33.5,-21.5,-9.,9.,21.5,33.5,46.])
    for a,b in zip(e[:-1],e[1:]):
        t=np.linspace(0,1,13); p=a+(b-a)*t; m=(a+b)/2; h=hgt(m); y=hb(p)+(h)*(1-np.abs(2*t-1)**1.7)**1.0*(.75+.25*(1-np.abs(2*t-1))); G.append(tube(at(p)+aup(p)*y[:,None],.00105,GOLD,4,up=arad(p)))
        top=at(np.array(m))+aup(np.array(m))*(hb(m)+h+.0016); Q.append(ball(top,.0024 if abs(m)<1 else .0019,(.945,.018,60),4,6))
        if abs(m)>1: t=np.linspace(0,1,2); G.append(tube(np.stack([at(np.array(m))+aup(np.array(m))*(hb(m)*q) for q in(0,1)]),.0009,GOLD,4,up=np.broadcast_to(arad(np.array(m)),(2,3)))); R=fr(arad(np.array(m)),aup(np.array(m))); J.append(cut(at(np.array(m))+aup(np.array(m))*(hb(m)+h*.42),R,.0024,.0032,.0022,PINK if round(abs(m))%2 else BLUE))
    R=fr(arad(np.array(0.)),aup(np.array(0.))); cc=at(np.array(0.))+aup(np.array(0.))*.0185; J.append(cut(cc+arad(np.array(0.))*.0010,R,.0056,.0080,.0045,BLUE)); a=np.arange(16)/16*2*np.pi; G.append(tube(cc+np.stack([.0066*np.sin(a),.0092*np.cos(a),0*a],1)@R.T,.0012,GOLD,4,closed=True,up=arad(np.array(0.))))
    for p in e: Q.append(ball(at(np.array(p))+aup(np.array(p))*(hb(p)+.0008)+arad(np.array(p))*.0008,.0021,(.945,.018,60),4,6))
    return join(G),join(J),join(Q)
def neck_ring(a):
    """首飾りの線：首の付け根から鎖骨の上へ、前がゆるく下がる"""
    import trimesh; global _nk
    try: _nk
    except NameError: import head; P,T,_,_=head.skin(); k=(P[:,1]<.99)&(P[:,1]>.88); f=T[k[T].all(1)]; u,i=np.unique(f,return_inverse=True); _nk=trimesh.Trimesh(P[u],i.reshape(-1,3),process=False)
    s,c=np.sin(a),np.cos(a); y=.9505-.0185*np.clip(c,0,1)**1.3+.006*np.clip(-c,0,1); d=np.stack([s,0*a,c],1); o=np.stack([0*a,y,0*a+.012],1); loc,ir,_=_nk.ray.intersects_location(o+d*.2,-d,multiple_hits=False); P=o.copy(); P[ir]=loc; return P,d
def necklace():
    a=np.arange(30)/30*2*np.pi; P,d=neck_ring(a); r=mix(.0026,.0037,smooth(-.6,1,np.cos(a))); L=[ball(P[i]+d[i]*r[i]*.75,r[i],(.945-.02*(i%2),.018,55),4,7) for i in range(30)]; P0=P[0]+d[0]*.003; R=fr(d[0]+[0,.25,0],[0,1.,0]); J=cut(P0+[0,-.0112,.0006],R,.0044,.0060,.0034,BLUE); t=np.arange(14)/14*2*np.pi; G=[tube(P0+[0,-.0112,.0]+np.stack([.0052*np.sin(t),.0069*np.cos(t),0*t],1)@R.T,.0010,GOLD,4,closed=True,up=R[:,2]),ball(P0+[0,-.0040,.0004],.0017,GOLD,4,6)]; return join(L),J,join(G)
def clasps():
    """マントを肩で留める金の花"""
    o=[];w=[]
    for s in(1,-1): p=K.cape_pt(np.array(s*.97),np.array(.02))+[0,.004,.003]; n=norm(np.array([s*.55,.45,.62])); R=fr(n,[0,1.,0]); a=np.arange(6)/6*2*np.pi; o.append(join([ball(p+R@np.array([.0052*np.cos(q),.0052*np.sin(q),0]),.0036,GOLD,4,6,(1,1,.6),R) for q in a]+[ball(p+n*.0014,.0034,(.945,.018,55),4,6)]))
    return join(o)
def buckles():
    o=[]
    for s in(1,-1): o.append(ball(np.array([s*.0785,.0625,.0405]),.0040,GOLD,4,8,(1,1,.55),fr(np.array([0,.5,1.]),[0,1.,0])))
    return join(o)
