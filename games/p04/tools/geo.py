"""形状の道具箱（numpy）。部品 = dict(V,N,UV,C,F,layer,...)"""
import numpy as np
from numpy import sin,cos,pi
rng=np.random.default_rng(261207)
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
# ---------- ノイズ ----------
_p=np.random.default_rng(9).permutation(256); _p=np.concatenate([_p,_p,_p])
_g=nrm(np.random.default_rng(10).standard_normal((256,3)))
def perlin(P):
    P=np.asarray(P,float); i=np.floor(P).astype(int); f=P-i; i&=255; u=f*f*f*(f*(f*6-15)+10); r=0
    for dx in (0,1):
        for dy in (0,1):
            for dz in (0,1):
                h=_p[_p[_p[(i[...,0]+dx)&255]+((i[...,1]+dy)&255)]+((i[...,2]+dz)&255)]&255
                d=(_g[h]*(f-np.array([dx,dy,dz]))).sum(-1)
                w=(u[...,0] if dx else 1-u[...,0])*(u[...,1] if dy else 1-u[...,1])*(u[...,2] if dz else 1-u[...,2])
                r=r+w*d
    return r*1.6
def fbm(P,o=4,l=2.0,g=0.5):
    P=np.asarray(P,float); a=1;s=0
    for k in range(o): s=s+a*perlin(P*l**k+k*17.3); a*=g
    return s
def ridged(P,o=4):
    P=np.asarray(P,float); a=1;s=0
    for k in range(o): s=s+a*(1-2*np.abs(perlin(P*2.0**k+k*11.1))); a*=0.5
    return s
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
# ---------- 部品 ----------
def part(V,F,N=None,UV=None,C=(1,1,1),layer=0,**k):
    V=np.asarray(V,float); F=np.asarray(F,int); C=np.asarray(C,float)
    if C.ndim==1: C=np.repeat(C[None],len(V),0)
    if N is None: V,F,N,UV,C=autosmooth(V,F,k.pop('crease',40),UV,C)
    if UV is None: UV=np.zeros((len(V),2))
    return dict(V=V,F=F,N=np.asarray(N,float),UV=np.asarray(UV,float),C=C,layer=layer,**k)
def fnorm(V,F): return np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
def autosmooth(V,F,ang=40,UV=None,C=None):
    """折れ角より鋭い辺で法線を割る"""
    _,w=np.unique(np.round(V,5),axis=0,return_inverse=True); w=w.ravel()
    fn=fnorm(V,F); ar=np.linalg.norm(fn,axis=1); ok=ar>1e-12; F=F[ok]; fn=fn[ok]; un=nrm(fn)
    corner=F.ravel(); cw=w[corner]; cf=np.repeat(np.arange(len(F)),3)
    o=np.argsort(cw,kind='stable'); cs=cw[o]; st=np.flatnonzero(np.r_[True,cs[1:]!=cs[:-1]]); en=np.r_[st[1:],len(cs)]
    CN=np.zeros((len(corner),3)); ct=cos(np.radians(ang))
    for a,b in zip(st,en):
        idx=o[a:b]; f=cf[idx]; m=(un[f]@un[f].T)>=ct; CN[idx]=m@fn[f]
    CN=nrm(CN)
    key=np.concatenate([corner[:,None],np.round(CN*200).astype(int)],1)
    _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    return V[corner[first]],inv.reshape(-1,3),CN[first],(None if UV is None else np.asarray(UV)[corner[first]]),(None if C is None else C[corner[first]])
def xf(p,R=None,t=None,s=None):
    q=dict(p); V=p['V']; N=p['N']
    if s is not None: s=np.broadcast_to(np.asarray(s,float),3); V=V*s; N=nrm(N/s)
    if R is not None: V=V@R.T; N=N@R.T
    if t is not None: V=V+np.asarray(t,float)
    q['V']=V;q['N']=N; return q
def ry(a): c,s=cos(a),sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rx(a): c,s=cos(a),sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rz(a): c,s=cos(a),sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def boxuv(V,N,off=(0,0)):
    a=np.argmax(np.abs(N),1); uv=np.where((a==0)[:,None],V[:,[2,1]],np.where((a==1)[:,None],V[:,[0,2]],V[:,[0,1]])); return uv+np.asarray(off)
def tint(base,j=0.08,h=0.03,r=rng): 
    k=1+r.uniform(-j,j); return np.clip(np.asarray(base)*k*(1+r.uniform(-h,h,3)),0,2)
def box(size,b=0.012,layer=0,C=(1,1,1),grain=0,off=None,**k):
    """面取りした箱。面の頂点は面法線を持つので、面取りが丸く光る。grain=木目の向く軸"""
    hx,hy,hz=np.asarray(size,float)/2; b=min(b,hx*.6,hy*.6,hz*.6); V=[];N=[];F=[];H=np.array([hx,hy,hz])
    def vid(sg,ax):
        p=np.array(sg)*(H-b); p[ax]=sg[ax]*H[ax]; n=np.zeros(3); n[ax]=sg[ax]; V.append(p);N.append(n); return len(V)-1
    ids={}
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):
                for ax in range(3): ids[(sx,sy,sz,ax)]=vid((sx,sy,sz),ax)
    def quad(a,b_,c,d,out):
        n=np.cross(V[b_]-V[a],V[c]-V[a])
        F.extend([[a,b_,c],[a,c,d]] if n@out>0 else [[a,c,b_],[a,d,c]])
    for ax in range(3):
        o1,o2=[i for i in range(3) if i!=ax]
        for s in(-1,1):
            def g(a,b_): sg=[0,0,0]; sg[ax]=s; sg[o1]=a; sg[o2]=b_; return ids[(*sg,ax)]
            o=np.zeros(3);o[ax]=s; quad(g(-1,-1),g(1,-1),g(1,1),g(-1,1),o)
        for s1 in(-1,1):
            for s2 in(-1,1):
                def e(s,a): sg=[0,0,0]; sg[ax]=s; sg[o1]=s1; sg[o2]=s2; return ids[(*sg,a)]
                o=np.zeros(3);o[o1]=s1;o[o2]=s2; quad(e(-1,o1),e(1,o1),e(1,o2),e(-1,o2),o)
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):
                t=[ids[(sx,sy,sz,a)] for a in range(3)]; n=np.cross(V[t[1]]-V[t[0]],V[t[2]]-V[t[0]]); F.append(t if n@np.array([sx,sy,sz])>0 else t[::-1])
    V=np.array(V);N=np.array(N); off=rng.uniform(0,4,2) if off is None else off
    a=np.argmax(np.abs(N),1); oth=np.array([[1,2],[0,2],[0,1]])[a]; uv=np.stack([V[np.arange(len(V)),oth[:,0]],V[np.arange(len(V)),oth[:,1]]],1)
    sw=oth[:,1]==grain; uv[sw]=uv[sw][:,::-1]
    return part(V,F,N,uv+off,C,layer,**k)
def lathe(prof,n=32,layer=0,C=(1,1,1),a0=0,a1=2*pi,crease=30,uvr=None,**k):
    """prof=[(r,y)...] 下から上へ。外向き。折れ角で法線を割る"""
    P=np.asarray(prof,float); seg=np.diff(P,axis=0); sn=nrm(np.stack([seg[:,1],-seg[:,0]],1)); L=np.r_[0,np.cumsum(np.linalg.norm(seg,axis=1))]
    rows=[]
    for i in range(len(P)):
        if i==0: rows.append((P[i],sn[0],L[i]))
        elif i==len(P)-1: rows.append((P[i],sn[-1],L[i]))
        else:
            if sn[i-1]@sn[i]>=cos(np.radians(crease)): rows.append((P[i],nrm(sn[i-1]+sn[i]),L[i]))
            else: rows.append((P[i],sn[i-1],L[i])); rows.append((P[i],sn[i],L[i]))
    th=np.linspace(a0,a1,n+1); V=[];N=[];UV=[];F=[]; rr=uvr or max(P[:,0].max(),.05)
    for p,nn,l in rows:
        V.append(np.stack([p[0]*sin(th),np.full(n+1,p[1]),p[0]*cos(th)],1)); N.append(np.stack([nn[0]*sin(th),np.full(n+1,nn[1]),nn[0]*cos(th)],1)); UV.append(np.stack([th*rr,np.full(n+1,l)],1))
    m=n+1
    for j in range(len(rows)-1):
        if np.allclose(rows[j][0],rows[j+1][0]): continue
        a=j*m+np.arange(n); q=np.stack([a,a+1,a+m+1,a,a+m+1,a+m],1).reshape(-1,3); F.append(q)
    V=np.concatenate(V);N=np.concatenate(N);UV=np.concatenate(UV);F=np.concatenate(F)
    ok=np.linalg.norm(fnorm(V,F),axis=1)>1e-10
    return part(V,F[ok],N,UV,C,layer,**k)
def prism(poly,y0,y1,b=0.015,layer=0,C=(1,1,1),off=None,flat=0.0,bottom=False,**k):
    """上面を面取りした多角柱（敷石など）。poly は xz 平面。uv は上から"""
    P=np.asarray(poly,float); A=0.5*np.sum(P[:,0]*np.roll(P[:,1],-1)-np.roll(P[:,0],-1)*P[:,1])
    if A>0: P=P[::-1]
    n=len(P); e=np.roll(P,-1,0)-P; en=nrm(np.stack([-e[:,1],e[:,0]],1)); vn=nrm(en+np.roll(en,1,0)); cs=np.clip((vn*en).sum(1),.35,1)
    ins=P-vn*(b/cs)[:,None]; off=rng.uniform(0,6,2) if off is None else off
    V=[];N=[]
    for p,y,nn in ((ins,y1,None),(P,y1-b,vn),(P,y0+(b if bottom else 0),vn)):
        V.append(np.c_[p[:,0],np.full(n,y),p[:,1]]); N.append(np.tile([0,1.,0],(n,1)) if nn is None else np.c_[nn[:,0],np.zeros(n),nn[:,1]])
    c=ins.mean(0); V.append([[c[0],y1+flat,c[1]]]); N.append([[0,1.,0]]); V=np.concatenate(V);N=np.concatenate(N)
    F=[]
    for i in range(n):
        j=(i+1)%n; F.append([3*n,i,j])
        for r in(0,1): a,b_,c_,d=r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i; F+= [[a,c_,b_],[a,d,c_]]
    if bottom:   # 下の面と、その縁の面取り（立てて使う石や板は、裏からも見える）
        m=len(V); V=np.r_[V,np.c_[ins[:,0],np.full(n,y0),ins[:,1]],[[c[0],y0,c[1]]]]; N=np.r_[N,np.tile([0,-1.,0],(n+1,1))]
        for i in range(n): j=(i+1)%n; F+=[[m+n,m+i,m+j],[2*n+i,2*n+j,m+j],[2*n+i,m+j,m+i]]
    F=np.array(F); fn=fnorm(V,F); want=N[F].sum(1); fl=(fn*want).sum(1)<0; F[fl]=F[fl][:,::-1]
    uv=V[:,[0,2]].copy(); uv[2*n:3*n]+=vn*(y1-y0)
    return part(V,F,N,uv+off,C,layer,**k)
def tube(path,rad,n=8,layer=0,C=(1,1,1),cap=True,vscale=1.0,**k):
    P=np.asarray(path,float); m=len(P); rad=np.broadcast_to(np.asarray(rad,float),(m,)); T=nrm(np.gradient(P,axis=0))
    up=np.array([0,1.,0]) if abs(T[0][1])<.9 else np.array([1.,0,0]); X=nrm(np.cross(T[0],up)); fr=[]
    for t in T: X=nrm(X-t*(X@t)); fr.append((X,np.cross(t,X)))
    th=np.linspace(0,2*pi,n+1); V=[];N=[];UV=[];F=[]; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    for i in range(m):
        d=np.outer(cos(th),fr[i][0])+np.outer(sin(th),fr[i][1]); V.append(P[i]+d*rad[i]); N.append(d); UV.append(np.c_[th/(2*pi)*max(rad.max()*2*pi,0.05),np.full(n+1,L[i]*vscale)])
    q=n+1
    for i in range(m-1): a=i*q+np.arange(n); F.append(np.stack([a,a+1,a+q+1,a,a+q+1,a+q],1).reshape(-1,3))
    V=np.concatenate(V);N=np.concatenate(N);UV=np.concatenate(UV);F=np.concatenate(F)
    if cap:
        for i,s in((0,-1),(m-1,1)):
            if rad[i]<1e-3: continue
            b=len(V); V=np.r_[V,P[i]+np.outer(cos(th),fr[i][0])*rad[i]+np.outer(sin(th),fr[i][1])*rad[i],[P[i]]]; N=np.r_[N,np.tile(T[i]*s,(q+1,1))]; UV=np.r_[UV,np.c_[cos(th),sin(th)]*rad[i],[[0,0]]]
            t=np.array([[b+q,b+j,b+j+1] for j in range(n)]); F=np.r_[F,t]
    fn=fnorm(V,F); fl=(fn*N[F].sum(1)).sum(1)<0; F[fl]=F[fl][:,::-1]
    return part(V,F,N,UV,C,layer,**k)
def torus(R,r,n=48,m=8,**k):
    a=np.linspace(0,2*pi,n+1); 
    th=np.linspace(0,2*pi,m+1); A,T=np.meshgrid(a,th,indexing='ij')
    N=np.stack([cos(A)*cos(T),sin(T),sin(A)*cos(T)],-1); V=np.stack([(R+r*cos(T))*cos(A),r*sin(T),(R+r*cos(T))*sin(A)],-1); UV=np.stack([A*R,T*r],-1)
    F=[]
    for i in range(n):
        b=i*(m+1)+np.arange(m); q=m+1; F.append(np.stack([b,b+1,b+q+1,b,b+q+1,b+q],1).reshape(-1,3))
    V=V.reshape(-1,3);N=N.reshape(-1,3);F=np.concatenate(F); fn=fnorm(V,F); fl=(fn*N[F].sum(1)).sum(1)<0; F[fl]=F[fl][:,::-1]
    return part(V,F,N,UV.reshape(-1,2),k.pop('C',(1,1,1)),k.pop('layer',0),**k)
def ico(sub=2):
    t=(1+5**.5)/2; V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]]
    F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
    V=nrm(np.array(V,float)); F=np.array(F)
    for _ in range(sub):
        e=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,inv=np.unique(e,axis=0,return_inverse=True); inv=inv.ravel(); m=nrm(V[u].mean(1)); n=len(V); V=np.r_[V,m]; k=len(F)
        a,b,c=inv[:k]+n,inv[k:2*k]+n,inv[2*k:]+n; F=np.concatenate([np.stack([F[:,0],a,c],1),np.stack([F[:,1],b,a],1),np.stack([F[:,2],c,b],1),np.stack([a,b,c],1)])
    return V,F
def sphere(r,sub=3,**k): V,F=ico(sub); return part(V*r,F,V,boxuv(V*r,V),k.pop('C',(1,1,1)),k.pop('layer',0),**k)
def simplify(V,F,target,agg=7):
    import fast_simplification as fs
    v,f=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=int(target),agg=agg); return v.astype(float),f.astype(int)
def merge(ps):
    o=0;V=[];N=[];U=[];C=[];F=[]
    for p in ps: V.append(p['V']);N.append(p['N']);U.append(p['UV']);C.append(p['C']);F.append(p['F']+o);o+=len(p['V'])
    q=dict(ps[0]); q.update(V=np.concatenate(V),N=np.concatenate(N),UV=np.concatenate(U),C=np.concatenate(C),F=np.concatenate(F)); return q
