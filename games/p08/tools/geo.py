"""Small mesh kit used by gen_world.py / gen_chars.py. Units are metres, y is up, +z is the sea."""
import numpy as np, math
LAY=dict(cobble=0,ashlar=1,plaster=2,wood=3,tile=4,rock=5,iron=6,rope=7,paint=8,grass=9,flag=10,wicker=11)
TS=[2.4,3,4,2,2,4,1,1,2,3,3.2,.4]                # metres per texture tile
MEAN=[.150,.185,.68,.155,.107,.17,.053,.24,.66,.055,.175,.10]  # mean linear albedo (for bounce light)
rng=np.random.default_rng(8)
def V(*a): return np.array(a,float)
def norm(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rotY(a): c,s=math.cos(a),math.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotX(a): c,s=math.cos(a),math.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rotZ(a): c,s=math.cos(a),math.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
def basis(d,up=(0,1,0)):
    z=norm(d); x=np.cross(up,z)
    if np.linalg.norm(x)<1e-3: x=np.cross((1,0,0),z)
    x=norm(x); return np.stack([x,np.cross(z,x),z],1)

class Mesh:
    """accumulates objects; every object keeps one id so the baker can choose its 3 light groups"""
    def __init__(s): s.P=[];s.N=[];s.UV=[];s.C=[];s.O=[];s.X=[];s.F=[];s.nv=0;s.nobj=0;s.M=[(np.eye(3),np.zeros(3))]
    def push(s,R=np.eye(3),t=(0,0,0)): R0,t0=s.M[-1]; s.M.append((R0@R,R0@np.asarray(t,float)+t0))
    def pop(s): s.M.pop()
    def add(s,p,n,uv,f,lay,tint,x=None,obj=None):
        R,t=s.M[-1]; p=np.asarray(p,float)@R.T+t; n=np.asarray(n,float)@R.T; k=len(p)
        lay=LAY[lay] if isinstance(lay,str) else lay
        uv=np.asarray(uv,float); uv=uv-np.floor(uv.min(0))
        s.P.append(p);s.N.append(n);s.UV.append(uv)
        c=np.empty((k,4)); c[:,:3]=np.asarray(tint,float); c[:,3]=lay; s.C.append(c)
        if obj is None: obj=s.nobj; s.nobj+=1
        s.O.append(np.full(k,obj)); s.X.append(np.zeros((k,4)) if x is None else np.broadcast_to(np.asarray(x,float),(k,4)))
        s.F.append(np.asarray(f,int).reshape(-1,3)+s.nv); s.nv+=k; return obj
    def newobj(s): s.nobj+=1; return s.nobj-1
    def arrays(s):
        return dict(P=np.concatenate(s.P),N=norm(np.concatenate(s.N)),UV=np.concatenate(s.UV),C=np.concatenate(s.C),O=np.concatenate(s.O),X=np.concatenate(s.X),F=np.concatenate(s.F))
    # ---------- primitives
    _top={}
    def _topo(s,n):
        if n in s._top: return s._top[n]
        f=[]
        for i in range(n):
            for j in range(8): a=i*8+j;b=i*8+(j+1)%8; f+=[(a,b,a+8),(b,b+8,a+8)]
        e0=8*(n+1); e1=e0+4
        f+=[(e0,e0+2,e0+1),(e0,e0+3,e0+2),(e1,e1+1,e1+2),(e1,e1+2,e1+3)]
        # ring verts: corner k owns verts 2k,2k+1 ; caps connect
        for k in range(4):
            a=2*k;b=2*k+1;b2=(2*k+2)%8
            f+=[(e0+k,b,a),(e0+k,e0+(k+1)%4,b2),(e0+k,b2,b)]
            q=8*n; f+=[(e1+k,q+a,q+b),(e1+k,q+b2,e1+(k+1)%4),(e1+k,q+b,q+b2)]
        s._top[n]=np.array(f); return s._top[n]
    def box(s,c,size,lay='wood',tint=(1,1,1),R=None,ch=.012,seg=None,obj=None,x=None,uvs=1.,axis=None):
        """chamfered box; the long axis carries the grain. c = centre"""
        size=np.asarray(size,float); lay='rock' if lay=='ashlar' and np.sort(size)[1]<.75 else lay   # a single cut stone, not a wall of them
        a=int(np.argmax(size)) if axis is None else axis; b,d=(a+1)%3,(a+2)%3
        L,W,H=size[a],size[b],size[d]; ch=min(ch,.45*min(L,W,H)); n=max(1,int(round(L/.9))) if seg is None else seg
        w,h=W/2,H/2
        ring=[( w,-h+ch,1,0),(w,h-ch,1,0),(w-ch,h,0,1),(-w+ch,h,0,1),(-w,h-ch,-1,0),(-w,-h+ch,-1,0),(-w+ch,-h,0,-1),(w-ch,-h,0,-1)]
        ring=[ring[(i+1)%8] for i in range(8)]   # corner pairs: (1,2),(3,4),(5,6),(7,0)
        r=np.array(ring); ts=np.linspace(-L/2+ch,L/2-ch,n+1); P=[];N=[];UV=[]; o=rng.random(2)*3
        T=TS[LAY[lay] if isinstance(lay,str) else lay]/uvs
        for t in ts:
            p=np.zeros((8,3)); p[:,a]=t; p[:,b]=r[:,0]; p[:,d]=r[:,1]; q=np.zeros((8,3)); q[:,b]=r[:,2]; q[:,d]=r[:,3]
            lat=np.where(np.abs(r[:,2])>.5,r[:,1],r[:,0]+W); P.append(p);N.append(q);UV.append(np.stack([np.full(8,t),lat],1)/T+o)
        for sg in(-1,1):
            cor=np.array([(w-ch,h-ch),(-w+ch,h-ch),(-w+ch,-h+ch),(w-ch,-h+ch)]); p=np.zeros((4,3)); p[:,a]=sg*L/2; p[:,b]=cor[:,0]; p[:,d]=cor[:,1]
            q=np.zeros((4,3)); q[:,a]=sg; P.append(p);N.append(q);UV.append(cor/T+o)
        P=np.concatenate(P);N=np.concatenate(N);UV=np.concatenate(UV); f=s._topo(n)
        if R is not None: P=P@np.asarray(R).T; N=N@np.asarray(R).T
        return s.add(P+np.asarray(c,float),N,UV,f,lay,tint,x,obj)
    def beam(s,p0,p1,w,h,lay='wood',tint=(1,1,1),up=(0,1,0),**k):
        p0=np.asarray(p0,float);p1=np.asarray(p1,float); d=p1-p0; L=np.linalg.norm(d); B=basis(d,up)
        return s.box((p0+p1)/2,(w,h,L),lay,tint,R=B,axis=2,**k)
    def quad(s,o,du,dv,lay='plaster',tint=(1,1,1),nu=1,nv=1,uvo=(0,0),obj=None,x=None,uvr=None):
        o,du,dv=map(lambda q:np.asarray(q,float),(o,du,dv)); lu,lv=np.linalg.norm(du),np.linalg.norm(dv); n=norm(np.cross(du,dv))
        a,b=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1)); a=a.ravel();b=b.ravel(); P=o+a[:,None]*du+b[:,None]*dv
        T=TS[LAY[lay] if isinstance(lay,str) else lay]; UV=np.stack([a*lu/T+uvo[0],b*lv/T+uvo[1]],1) if uvr is None else np.stack([a*uvr[0],b*uvr[1]],1)
        f=[]
        for j in range(nv):
            for i in range(nu): q=j*(nu+1)+i; f+=[(q,q+1,q+nu+2),(q,q+nu+2,q+nu+1)]
        return s.add(P,np.broadcast_to(n,P.shape),UV,f,lay,tint,x,obj)
    def lathe(s,prof,c=(0,0,0),seg=12,lay='iron',tint=(1,1,1),R=None,obj=None,x=None,smooth=True,uvs=1.,a0=0,a1=2*math.pi,fn=None):
        """prof = [(r,y)...] bottom to top; breaks in the profile stay sharp when the turn is > 40 deg"""
        lay='rock' if lay=='ashlar' else lay; pr=np.asarray(prof,float); segs=np.diff(pr,axis=0); ln=np.linalg.norm(segs,axis=1); keep=ln>1e-6; 
        nn=np.stack([segs[:,1],-segs[:,0]],1)/np.maximum(ln,1e-9)[:,None]
        rows=[]; vl=np.concatenate([[0],np.cumsum(ln)])
        for i in range(len(pr)):
            prev=nn[i-1] if i>0 and keep[i-1] else None; nx=nn[i] if i<len(nn) and keep[i] else None
            if prev is None or nx is None: rows.append((pr[i],nx if prev is None else prev,vl[i],0))
            elif prev@nx>.76: rows.append((pr[i],norm(prev+nx),vl[i],0))
            else: rows.append((pr[i],prev,vl[i],1)); rows.append((pr[i],nx,vl[i],0))
        th=np.linspace(a0,a1,seg+1); ct,st=np.cos(th),np.sin(th); P=[];N=[];UV=[];T=TS[LAY[lay] if isinstance(lay,str) else lay]/uvs; rm=max(pr[:,0].max(),.02)
        circ=max(1,round((a1-a0)*rm/T)) if (a1-a0)*rm/T>.6 else (a1-a0)*rm/T
        for (r,y),(nr,ny),v,_ in rows:
            P.append(np.stack([r*st,np.full_like(ct,y),r*ct],1)); N.append(np.stack([nr*st,np.full_like(ct,ny),nr*ct],1)); UV.append(np.stack([th/(a1-a0)*circ,np.full_like(ct,v/T)],1))
        f=[]; w=seg+1
        for i in range(len(rows)-1):
            if rows[i][3]: continue
            for j in range(seg): a=i*w+j; f+=[(a,a+1,a+w),(a+1,a+w+1,a+w)]
        P=np.concatenate(P);N=np.concatenate(N);UV=np.concatenate(UV)
        if fn is not None: P,N=fn(P,N)
        if R is not None: P=P@np.asarray(R).T;N=N@np.asarray(R).T
        return s.add(P+np.asarray(c,float),N,UV,f,lay,tint,x,obj)
    def cyl(s,p0,p1,r0,r1=None,seg=8,lay='wood',tint=(1,1,1),caps=True,obj=None,x=None,n=1,ch=0,uvs=1.):
        p0=np.asarray(p0,float);p1=np.asarray(p1,float); r1=r0 if r1 is None else r1; L=np.linalg.norm(p1-p0); B=basis(p1-p0); R=np.stack([B[:,1],B[:,2],B[:,0]],1)
        ys=np.linspace(0,L,n+1); pr=[(r0+(r1-r0)*y/L,y) for y in ys]
        if caps:
            if ch: pr=[(1e-4,0),(r0-ch,0),(r0,ch)]+pr[1:-1]+[(r1,L-ch),(r1-ch,L),(1e-4,L)]
            else: pr=[(1e-4,0)]+pr+[(1e-4,L)]
        return s.lathe(pr,p0,seg,lay,tint,R=R,obj=obj,x=x,uvs=uvs)
    def tube(s,path,r,seg=6,lay='rope',tint=(1,1,1),obj=None,x=None,closed=False,uvs=1.,rf=None,flat=1.):
        lay='rock' if lay=='ashlar' else lay; P0=np.asarray(path,float); n=len(P0); t=np.gradient(P0,axis=0) if not closed else np.roll(P0,-1,0)-np.roll(P0,1,0); t=norm(t)
        if closed: P0=np.concatenate([P0,P0[:1]]); t=np.concatenate([t,t[:1]]); n+=1
        u=np.cross(t[0],(0,1,0)); u=np.cross(t[0],(1,0,0)) if np.linalg.norm(u)<.1 else u; u=norm(u); Ps=[];Ns=[];UV=[]; d=0; T=TS[LAY[lay] if isinstance(lay,str) else lay]/uvs
        th=np.linspace(0,2*np.pi,seg+1); obj=s.newobj() if obj is None else obj
        for i in range(n):
            u=norm(u-t[i]*(u@t[i])); v=np.cross(t[i],u); rr=r if rf is None else r*rf(i/(n-1))
            nrm=np.cos(th)[:,None]*u+np.sin(th)[:,None]*v; off=np.cos(th)[:,None]*u+flat*np.sin(th)[:,None]*v
            Ps.append(P0[i]+rr*off);Ns.append(nrm); d+=0 if i==0 else np.linalg.norm(P0[i]-P0[i-1]); UV.append(np.stack([np.full(seg+1,d/T),th/(2*np.pi)*max(2*np.pi*r/T,.2)],1))
        f=[]; w=seg+1
        for i in range(n-1):
            for j in range(seg): a=i*w+j; f+=[(a,a+1,a+w),(a+1,a+w+1,a+w)]
        P=np.concatenate(Ps);N=np.concatenate(Ns)
        f=np.array(f); fn=np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]); 
        if (fn*N[f[:,0]]).sum()<0: f=f[:,::-1]
        return s.add(P,N,np.concatenate(UV),f,lay,tint,x,obj)
    def prism(s,poly,depth,lay='paint',tint=(1,1,1),bev=0,obj=None,x=None):
        """extrude a 2D polygon (xy, ccw) along z, centred"""
        p=np.asarray(poly,float); 
        if area(p)<0: p=p[::-1]
        n=len(p); T=TS[LAY[lay] if isinstance(lay,str) else lay]; obj=s.newobj() if obj is None else obj
        tr=np.array(earclip(p)); e=np.roll(p,-1,0)-p; en=norm(np.stack([e[:,1],-e[:,0]],1)); vn=norm(en+np.roll(en,1,0)); inn=p-vn*bev
        for sg in(1,-1):
            P=np.column_stack([inn,np.full(n,sg*depth/2)]); f=tr if sg>0 else tr[:,::-1]; s.add(P,np.tile((0,0,sg),(n,1)),inn/T,f,lay,tint,x,obj)
        zb=depth/2-bev; rows=[(inn,depth/2,(0,0,1)),(p,zb,None),(p,-zb,None),(inn,-depth/2,(0,0,-1))] if bev else [(p,depth/2,None),(p,-depth/2,None)]
        sm_=n>12; P=[];N=[];UV=[]
        for i in range(n):
            j=(i+1)%n
            for (q,z,nz) in rows:
                for k,m in((i,vn[i] if sm_ else en[i]),(j,vn[j] if sm_ else en[i])): P.append((*q[k],z)); N.append(nz if nz else (*m,0)); UV.append((k*.05,z/T))
        R_=len(rows); f=[]
        for i in range(n):
            for r in range(R_-1): a=i*R_*2+r*2; f+=[(a,a+2,a+1),(a+1,a+2,a+3)]
        return s.add(P,N,UV,f,lay,tint,x,obj)
def area(p): x,y=p[:,0],p[:,1]; return .5*np.sum(x*np.roll(y,-1)-y*np.roll(x,-1))
def earclip(p):
    idx=list(range(len(p))); out=[]
    def cr(a,b,c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    g=0
    while len(idx)>3 and g<5000:
        g+=1; ok=False
        for i in range(len(idx)):
            a,b,c=idx[i-1],idx[i],idx[(i+1)%len(idx)]
            if cr(p[a],p[b],p[c])<=1e-12: continue
            if any(cr(p[a],p[b],p[k])>=0 and cr(p[b],p[c],p[k])>=0 and cr(p[c],p[a],p[k])>=0 for k in idx if k not in(a,b,c)): continue
            out.append((a,b,c)); idx.pop(i); ok=True; break
        if not ok: idx.pop(0)
    out.append(tuple(idx[:3])); return out
def caten(a,b,sag,n): 
    t=np.linspace(0,1,n)[:,None]; p=np.asarray(a,float)*(1-t)+np.asarray(b,float)*t; p[:,1]-=sag*4*(t*(1-t))[:,0]; return p
def ico(sub=2):
    t=(1+5**.5)/2; v=[(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)]
    f=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    v=[tuple(norm(np.array(q))) for q in v]
    for _ in range(sub):
        m={};g=[]
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in m: v.append(tuple(norm(np.array(v[a])+np.array(v[b])))); m[k]=len(v)-1
            return m[k]
        for a,b,c in f: x,y,z=mid(a,b),mid(b,c),mid(c,a); g+=[(a,x,z),(b,y,x),(c,z,y),(x,y,z)]
        f=g
    return np.array(v),np.array(f)
