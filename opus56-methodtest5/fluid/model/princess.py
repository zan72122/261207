"""the princess: body pose, cloth-simulated dress, hair, jewels -> parts in world space. usage: princess.py workdir [fast]"""
import numpy as np, sys, os, pickle
sys.path.insert(0,os.path.dirname(__file__)); from face import *; from layout import *; from scipy.spatial import cKDTree
import bpy
HEAD=np.array([-.75,-.62]); HEAD/=np.linalg.norm(HEAD)
YAW=np.arctan2(HEAD[0],-HEAD[1])  # character faces -y in local space
Rw=euler(z=np.degrees(YAW))
def pose(s=1.):
    """s=0 standing, 1 seated"""
    e=euler; r={'root':e(0),'spine05':e(x=5*s),'spine04':e(x=4*s),'spine03':e(x=-2*s,y=1.5*s),'spine02':e(x=-3*s),'spine01':e(x=-1*s),
     'upperleg01.L':e(x=-76*s,z=7*s),'upperleg01.R':e(x=-72*s,z=-9*s),'lowerleg01.L':e(x=58*s),'lowerleg01.R':e(x=70*s),'foot.L':e(x=4*s,y=0),'foot.R':e(x=-16*s),
     'clavicle.L':e(y=4*s),'clavicle.R':e(y=-6*s,z=-6*s),
     'upperarm01.L':e(x=-24*s,y=26*s,z=-8*s),'lowerarm01.L':e(x=-38*s,z=-30*s),'lowerarm02.L':e(y=-14*s),'wrist.L':e(x=18*s,y=18*s,z=-10*s),
     'upperarm01.R':e(x=16*s,y=-30*s),'lowerarm01.R':e(x=26*s,y=-8*s),'wrist.R':e(x=-30*s,y=8*s),
     'neck01':e(x=2*s,z=4*s),'neck02':e(z=5*s,x=1*s),'neck03':e(z=4*s),'head':e(x=1*s,y=-4*s,z=5*s)}
    for sd,q in (('L',1),('R',-1)):
        for f in range(2,6):
            c={2:40,3:46,4:50,5:52}[f] if sd=='L' else 7
            for j in (1,2,3): r[f'finger{f}-{j}.{sd}']=e(y=q*c*s*(1.1 if j==1 else .9))
        r[f'finger1-2.{sd}']=e(y=q*8*s,z=-q*6*s)
    r['finger1-1.L']=e(y=-12*s,z=12*s); r['finger1-2.L']=e(y=22*s,z=14*s); r['finger1-3.L']=e(y=11*s,z=10*s) # thumb closes on the stems
    return r
class Princess:
    def __init__(s):
        s.h=Human(); s.h.morph(MACRO).morph(FACE); s.v0=s.h.world(); s.J=s.h.joints(s.v0); s.hip=(s.J['upperleg01.L'][0]+s.J['upperleg01.R'][0])/2; s.body=np.unique(s.h.F['body'])
        s.tree=cKDTree(s.v0[s.body]); W=np.zeros((len(s.v0),len(s.h.bones)),'f4'); s.bn=list(s.h.bones)
        for k,b in enumerate(s.bn):
            l=s.h.W.get(b) or []
            for i,w in l:
                if i<len(s.v0): W[int(i),k]+=w
        W/=np.maximum(W.sum(1,keepdims=True),1e-6); s.W=W
    def mats(s,t=1.): G,_=s.h.matrices(s.v0,pose(t),s.J); return np.stack([G[b] for b in s.bn])
    def place(s,p,rot=False): return (p@Rw.T) if rot else (p-s.hip)@Rw.T+SEAT+np.array([0,0,.095])
    def apply(s,p,W,G): h=np.concatenate([p,np.ones((len(p),1))],1); return np.einsum('nj,njk->nk',W,np.einsum('bij,nj->nbi',G[:,:3,:],h))
    def near(s,p,k=6):
        d,i=s.tree.query(p,k); w=1/(d+1e-4)**2; w/=w.sum(1,keepdims=True); return (s.W[s.body[i]]*w[...,None]).sum(1)
    def hand_down(s): pass
def ringgrid(P,close=True):
    """P (nr,na,3) grid -> mesh, closed around axis 1"""
    nr,na=P.shape[:2]; id=np.arange(nr*na).reshape(nr,na); A,B=id[:-1],id[1:]; A2,B2=np.roll(A,-1,1),np.roll(B,-1,1); 
    if not close: A,B,A2,B2=A[:,:-1],B[:,:-1],A2[:,:-1],B2[:,:-1]
    return P.reshape(-1,3),np.stack([A,B,B2,A2],-1).reshape(-1,4)
def slice_ring(P0,v,F,c,n,na,x):
    """body cross section by plane through c with normal n, as na points in angular order (convex-ish hull of the intersection)"""
    T=v[F].reshape(-1,F.shape[1],3); pts=[]
    for a in range(F.shape[1]):
        p,q=T[:,a],T[:,(a+1)%F.shape[1]]; d0,d1=(p-c)@n,(q-c)@n; m=(d0*d1)<0; t=d0[m]/(d0[m]-d1[m]); pts.append(p[m]+(q[m]-p[m])*t[:,None])
    p=np.concatenate(pts); y=np.cross(n,x); u,w=(p-c)@x,(p-c)@y; r=np.hypot(u,w); th=np.arctan2(w,u); ang=np.linspace(-np.pi,np.pi,na,endpoint=False); o=[]
    for a in ang:
        k=np.abs((th-a+np.pi)%(2*np.pi)-np.pi)<.16; o.append(np.percentile(r[k],92) if k.any() else np.nan)
    o=np.array(o); g=np.isfinite(o); o=np.interp(ang,ang[g],o[g],period=2*np.pi); return ang,o,y
def simulate_skirt(P,G,frames=(44,42),na=230,nl=60,L=.70):
    """circle skirt gathered at the waist; the pose goes from standing to seated while the cloth runs, then settles"""
    v0=P.v0; F=P.h.F['body']; zw=P.J['spine04'][0][2]+.005; c=np.array([0,P.J['spine04'][0][1]-.005,zw]); torso=F[(np.abs(v0[F][:,:,0]).max(1)<.17)]
    ang,r,y=slice_ring(P,v0,torso,c,np.array([0,0,1.]),na,np.array([1.,0,0])); t=np.linspace(0,1,nl)
    rows=[]; ple=np.sin(ang*23)*.55+np.sin(ang*37+1.3)*.45
    for a in t:
        flare=.02+.40*a**.85; amp=.010+.022*a**.7; rr=r+.012+flare+amp*ple*(1-.15*a); 
        if a==0: rr=r+.010+.004*ple
        rows.append(np.stack([c[0]+rr*np.cos(ang),c[1]+rr*np.sin(ang),np.full(na,zw-a*L*.93)],1))
    S,Q=ringgrid(np.array(rows)); 
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.frame_start=1; f1,f2=frames; sc.frame_end=f1+f2+1; sc.render.fps=24
    W=P.near(S[:na]); 
    # collision body with shape keys along the pose path
    keep=F[(v0[F][:,:,2].max(1)<P.J['neck01'][0][2])&(np.abs(v0[F][:,:,0]).max(1)<.30)]; vv,ff,(ww,),u=compact(v0,keep,[P.W]); ns=9
    me=bpy.data.meshes.new('b'); me.from_pydata(vv.tolist(),[],ff.tolist()); me.update(); ob=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(ob); ob.shape_key_add(name='Basis')
    seat=[P.apply(S[:na],W,P.mats(k/(ns-1))) for k in range(ns)]
    for k in range(ns):
        sk=ob.shape_key_add(name=f'k{k}'); sk.data.foreach_set('co',P.apply(vv,ww,P.mats(k/(ns-1))).astype('f4').ravel()); f0=1+f1*(k-1)/(ns-1);fm=1+f1*k/(ns-1);fe=1+f1*(k+1)/(ns-1)
        for f,val in ((f0,0),(fm,1),(fe,0)): sk.value=1 if (k==ns-1 and f==fe) else val; sk.keyframe_insert('value',frame=f)
        if k==ns-1: sk.value=1; sk.keyframe_insert('value',frame=fe+200)
    ad=ob.data.shape_keys.animation_data.action
    try: curves=ad.fcurves
    except Exception: curves=[fc for l in ad.layers for st in l.strips for cb in st.channelbags for fc in cb.fcurves]
    for fc in curves:
        for kp in fc.keyframe_points: kp.interpolation='LINEAR'
    ob.modifiers.new('c','COLLISION'); ob.collision.thickness_outer=.006; ob.collision.cloth_friction=14; ob.collision.damping=.6
    # the rock rises into place under her
    rk=np.load(P.wd+'/world.npz'); i=list(rk['names']).index('seat'); rv=rk[f'v{i}'].astype(float); rf=rk[f'f{i}']; inv=(rv-SEAT-np.array([0,0,.095]))@Rw+P.hip; mr=bpy.data.meshes.new('r'); mr.from_pydata(inv.tolist(),[],rf.tolist()); mr.update(); ro=bpy.data.objects.new('r',mr); bpy.context.collection.objects.link(ro); ro.location=(0,0,-.9); ro.keyframe_insert('location',frame=1); ro.location=(0,0,-.004); ro.keyframe_insert('location',frame=f1-6); ro.modifiers.new('c','COLLISION'); ro.collision.thickness_outer=.006; ro.collision.cloth_friction=25
    ms=bpy.data.meshes.new('s'); ms.from_pydata(S.tolist(),[],Q.tolist()); ms.update(); so=bpy.data.objects.new('s',ms); bpy.context.collection.objects.link(so); g=so.vertex_groups.new(name='pin'); g.add(list(range(na)),1.,'REPLACE'); g.add(list(range(na,2*na)),.6,'REPLACE')
    so.shape_key_add(name='Basis')
    for k in range(ns):
        sk=so.shape_key_add(name=f'k{k}'); X=S.copy(); X[:na]=seat[k]; d=(seat[k]-S[:na]).mean(0); X[na:2*na]=S[na:2*na]+(seat[k]-S[:na]); sk.data.foreach_set('co',X.astype('f4').ravel()); 
        for f,val in ((1+f1*(k-1)/(ns-1),0),(1+f1*k/(ns-1),1),(1+f1*(k+1)/(ns-1),1 if k==ns-1 else 0)): sk.value=val; sk.keyframe_insert('value',frame=f)
    m=so.modifiers.new('cl','CLOTH'); st=m.settings; st.quality=6; st.mass=.16; st.air_damping=1.2; st.tension_stiffness=18; st.compression_stiffness=14; st.shear_stiffness=6; st.bending_stiffness=.10; st.vertex_group_mass='pin'; st.pin_stiffness=1.; co=m.collision_settings; co.collision_quality=3; co.distance_min=.005; co.use_self_collision=True; co.self_distance_min=.0035; co.self_friction=4; m.point_cache.frame_end=f1+f2+1
    import time; t0=time.time()
    for f in range(1,f1+f2+2):
        sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get(); q=so.evaluated_get(dg).to_mesh(); X=np.zeros(len(q.vertices)*3,'f4'); q.vertices.foreach_get('co',X); print('cloth',len(S),'verts',round(time.time()-t0,1),'s'); X=X.reshape(-1,3).astype(float); return X.reshape(nl,na,3),Q
def smooth_v(v,F,n,lam=.5,fix=None):
    e=np.concatenate([F[:,[i,(i+1)%F.shape[1]]] for i in range(F.shape[1])]); e=np.concatenate([e,e[:,::-1]]); d=np.bincount(e[:,0],minlength=len(v))[:,None]; v=v.copy()
    for _ in range(n):
        a=np.zeros_like(v); np.add.at(a,e[:,0],v[e[:,1]]); w=v+(a/np.maximum(d,1)-v)*lam; v=np.where(fix[:,None],v,w) if fix is not None else w
    return v
def boundary_loops(F):
    from collections import defaultdict
    c=defaultdict(int); dirn={}
    for q in F.tolist():
        for i in range(len(q)): a,b=q[i],q[(i+1)%len(q)]; c[(min(a,b),max(a,b))]+=1; dirn[(min(a,b),max(a,b))]=(a,b)
    nx={}; 
    for k,n in c.items():
        if n==1: a,b=dirn[k]; nx[a]=b
    o=[]; 
    while nx:
        s=next(iter(nx)); l=[s]; k=nx.pop(s)
        while k!=s and k in nx: l.append(k); k=nx.pop(k)
        o.append(l)
    return o
def closed_tube(P,r,n=8,m=240):
    P=np.asarray(P); d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(np.vstack([P,P[:1]]),axis=0),axis=1))]); Q=np.vstack([P,P[:1]]); t=np.linspace(0,d[-1],m,endpoint=False); C=np.stack([np.interp(t,d,Q[:,k]) for k in range(3)],1)
    for _ in range(3): C=(np.roll(C,1,0)+2*C+np.roll(C,-1,0))/4
    T=np.roll(C,-1,0)-np.roll(C,1,0); T/=np.linalg.norm(T,axis=1,keepdims=True); c0=C.mean(0); N=C-c0; N-=T*(N*T).sum(1,keepdims=True); N/=np.linalg.norm(N,axis=1,keepdims=True); B=np.cross(T,N); a=np.linspace(0,2*np.pi,n,endpoint=False); V=C[:,None]+(N[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None])*r; id=np.arange(m*n).reshape(m,n); A=id;A1=np.roll(id,-1,0); f=np.concatenate([np.stack([A,np.roll(A,-1,1),np.roll(A1,-1,1)],-1).reshape(-1,3),np.stack([A,np.roll(A1,-1,1),A1],-1).reshape(-1,3)]); return M(V.reshape(-1,3),f)
def tri(Q): return np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def bodice_top(P,x,front): ax=np.abs(x); zb=P.J['breast.L'][1][2]; return np.where(front,zb+.062-.030*np.exp(-(ax/.022)**2)-.10*np.maximum(ax-.085,0),zb+.045)
def bodice(P,G):
    """boned bodice, cut like the real thing: cloth is pulled tight around every cross-section of the torso (convex hull), then evened out; the figure underneath does not print through"""
    from scipy.spatial import ConvexHull
    from scipy.ndimage import gaussian_filter
    J=P.J; F=P.h.F['body']; up=[k for k,b in enumerate(P.bn) if b.startswith(('upperarm','lowerarm','wrist','finger','metacarpal'))]; uw=P.W[:,up].sum(1); k=uw[F].max(1)<.30; v,f,_,_=compact(P.v0,F[k]); v,T,_=subdiv(v,f,2,[v]); zb=J['breast.L'][1][2]; z0=J['spine04'][0][2]-.055; z1=zb+.085
    yc=float(v[(v[:,2]>z0)&(v[:,2]<z1)][:,1].mean()); nz,na=72,192; zs=np.linspace(z0-.03,z1,nz); th=np.arange(na)*2*np.pi/na; D=np.stack([np.sin(th),-np.cos(th)],1); H=np.zeros((nz,na)); R=np.zeros((nz,na))
    for i,z in enumerate(zs):
        q=v[(np.abs(v[:,2]-z)<.007)&(np.abs(v[:,0])<.17)][:,:2]-[0,yc]; h=ConvexHull(q); n=h.equations[:,:2]; c=-h.equations[:,2]; d=D@n.T; H[i]=np.min(np.where(d>1e-6,c[None]/np.maximum(d,1e-6),9.),1)
        t=np.arctan2(q[:,0],-q[:,1])%(2*np.pi); r=np.linalg.norm(q,axis=1); o=np.argsort(t); t=t[o]; r=r[o]; b=(t/(2*np.pi)*na).astype(int)%na; m=np.zeros(na); np.maximum.at(m,b,r); g=np.flatnonzero(m>0); R[i]=np.interp(np.arange(na),np.concatenate([g-na,g,g+na]),np.tile(m[g],3))
    dz=zs[1]-zs[0]; H=gaussian_filter(H,[.020/dz,3.0],mode=['nearest','wrap'])+.0065; Rs=gaussian_filter(R,[.003/dz,1.0],mode=['nearest','wrap'])+.0045
    front=np.cos(th)>.05; nr=56; u=np.linspace(0,1,nr)[:,None]; r0=np.array([np.interp(zb+.04,zs,Rs[:,j]) for j in range(na)]); tp=bodice_top(P,np.sin(th)*r0,front); w=np.maximum(ss(-.05,.25,np.cos(th)),0); tp=(zb+.045)*(1-w)+bodice_top(P,np.sin(th)*r0,np.ones(na,bool))*w; Z=z0+(tp[None]-z0)*u
    S=lambda A:np.stack([np.interp(Z[:,j],zs,A[:,j]) for j in range(na)],1); k=ss(.032,.004,tp[None]-Z); r=S(H)*(1-k)+S(Rs)*k; r=np.where(tp[None]-Z<.02,np.maximum(r,S(Rs)-.001),r); X=np.stack([np.sin(th)[None]*r,yc-np.cos(th)[None]*r,Z],-1); V,q=ringgrid(X); T=tri(q); c=normals(M(V,T)); 
    if (c[:,1]*(V[:,1]-yc)).mean()<0: T=T[:,::-1]
    edge=closed_tube(X[-1]+np.array([0,0,.0005]),.0030); return (V,T,P.near(V)),(edge['v'],edge['f'],P.near(edge['v']))
def sleeves(P):
    o=[]
    for sd,sg in (('L',1),('R',-1)):
        a,b=P.J[f'upperarm01.{sd}'][0],P.J[f'lowerarm01.{sd}'][0]; ax=(b-a)/np.linalg.norm(b-a); L=np.linalg.norm(b-a); R=rot_to(ax,[0,-1,0]); na=120; t=np.linspace(.06,.62,34); ph=np.linspace(0,2*np.pi,na,endpoint=False); q=(t-t[0])/(t[-1]-t[0]); base=np.interp(t,[0,.06,.3,.62],[.049,.049,.043,.039]); puff=base+.004+.036*np.sin(np.pi*q**.85)**.62; pl=np.cos(ph*17)[None]*(.0050*(1-.65*np.sin(np.pi*q))+.0008)[:,None]*ss(-.02,.14,q)[:,None]+np.cos(ph*7+1)[None]*.0022*np.sin(np.pi*q)[:,None]; r=puff[:,None]+pl; C=a+ax*(t*L)[:,None]+np.array([0,0,1])*(.010*np.sin(np.pi*q))[:,None]; X=C[:,None]+(R[:,0]*np.cos(ph)[:,None]+R[:,1]*np.sin(ph)[:,None])[None]*r[...,None]; o.append(ringgrid(X)+('silk',))
        th=np.linspace(0,2*np.pi,na,endpoint=False); Xb=C[0]+(R[:,0]*np.cos(th)[:,None]+R[:,1]*np.sin(th)[:,None])*r[0].mean(); mb=closed_tube(Xb,.0042,8,120); o.append((mb['v'],mb['f'],'silk')); t2=np.linspace(0,1,9); r2=base[-1]+.003+.020*t2[:,None]**1.2+.0065*t2[:,None]*np.cos(ph*15)[None]; C=a+ax*((t[-1]*L)+t2*.030)[:,None]; X=C[:,None]+(R[:,0]*np.cos(ph)[:,None]+R[:,1]*np.sin(ph)[:,None])[None]*r2[...,None]; o.append(ringgrid(X)+('lace',)); th=np.linspace(0,2*np.pi,na,endpoint=False); C=a+ax*(t[-1]*L); X=C+(R[:,0]*np.cos(th)[:,None]+R[:,1]*np.sin(th)[:,None])*(base[-1]+.006); m=closed_tube(X,.0035,8,120); o.append((m['v'],m['f'],'gold'))
    r=[]
    for v,f,k in o: r.append((v,tri(f) if f.shape[1]==4 else f,P.near(v,10),k))
    return r
def sash(P,ang,rad,c):
    from scipy.ndimage import gaussian_filter1d; rad=gaussian_filter1d(rad,5,mode='wrap'); zz=np.linspace(-.023,.026,30); na=len(ang); X=[]
    for i,z in enumerate(zz): k=i/29; r=rad+.0205+.0050*np.sin(k*np.pi)**.6+.0011*np.sin(k*np.pi*6+np.sin(ang*2)*1.2)*np.sin(k*np.pi)-.016*k; X.append(np.stack([c[0]+r*np.cos(ang),c[1]+r*np.sin(ang),np.full(na,c[2]+z)],1))
    v,q=ringgrid(np.array(X)); return v,tri(q)
def bow(c,R,s=1.):
    """soft ribbon bow: two loops, knot, two tails; closed thin strips"""
    o=[]; 
    def strip(C,Wd,tw): # centre line, half width, width direction
        C=np.array(C);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);n=27;u=np.linspace(-1,1,n); tw=np.array(tw,float); N=np.cross(T,tw); X=C[:,None]+tw[None,None]*(u[None,:,None]*Wd[:,None,None])+N[:,None]*(np.cos(u*6.3)*.0017)[None,:,None]; v,q=ringgrid(X,False); return v,tri(q)
    t=np.linspace(0,1,64)
    for sg in (-1,1):
        a=t*2*np.pi; C=np.stack([sg*(.004+.050*(1-np.cos(a))/2*1.0),-.010-.016*np.sin(a),.010*np.sin(a*.5)],1); o.append(strip(C,.010+.014*np.sin(np.pi*t)**.8,[0,0,1]))
        C=np.stack([sg*(.004+.040*t+.012*np.sin(t*5)),-.010-.010*np.sin(t*4),-.150*t],1); o.append(strip(C,.010+.012*t,[1,0,0]))
    m=ico(3); kv=m[0]*np.array([.0115,.0100,.0125])+[0,-.012,0]; o.append((kv,m[1])); r=[]
    for v,f in o: r.append(((v*s)@R.T+c,f))
    return r
SEG=28 # rings per strand - 1
def hair(P,pv,pf,G,seed=5,nclump=230,per=22,seg=20,band=None):
    """strands grouped in locks. guides are integrated down the posed head and shoulders with collision."""
    r=np.random.default_rng(seed); hb=P.bn.index('head'); H=G[hb][:3]; el,er=[e[0] for e in eye_frames(P.h,P.v0)]; ez=el[2]; v0=P.v0[P.body]; hc=np.array([0,-.022,ez+.028]); d=v0-hc; ay=np.arctan2(np.abs(v0[:,0]),-(v0[:,1]-hc[1])); # 0 front .. pi back
    line=np.interp(ay,[0,.45,.8,1.15,1.45,1.75,2.1,np.pi],[.061,.059,.050,.028,.012,.004,-.045,-.058]); sc=(v0[:,2]-ez>line)&(np.linalg.norm(d,axis=1)<.16)&(np.abs(v0[:,0])<.083+.02*(v0[:,2]>ez+.02)); Vh=v0[sc]; 
    Pn=normals(M(pv,pf)); kt=cKDTree(pv)
    def push(p,off,cap=None):
        dd,i=kt.query(p,8); w=1/(dd+1e-4)**2; w/=w.sum(1,keepdims=True); q=(pv[i]*w[...,None]).sum(1); n=(Pn[i]*w[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; s=((p-q)*n).sum(1); t=np.maximum(s,off); t=t if cap is None else np.where(s<.06,np.minimum(t,cap),t); return p+n*(t-s)[:,None],n,s
    def face(p,sd): # nothing hangs in front of the face: such points move sideways to the outline of the cheek
        l=(p-H[:,3])@H[:,:3]; zz=l[...,2]-ez; w=np.interp(zz,[-.20,-.13,-.06,0,.03,.050,.064],[.045,.058,.067,.069,.062,.040,0.])*ss(-.020,-.055,l[...,1]); d=np.maximum(w-l[...,0]*sd,0); return p+(sd*d)[...,None]*H[:,0]
    pick=[r.integers(len(Vh))]; dm=np.linalg.norm(Vh-Vh[pick[0]],axis=1)
    for _ in range(nclump-1): j=int(np.argmax(dm*r.uniform(.85,1,len(dm)))); pick.append(j); dm=np.minimum(dm,np.linalg.norm(Vh-Vh[j],axis=1))
    root0=Vh[pick]; T=lambda p:p@H[:,:3].T+H[:,3]; Td=lambda p:p@H[:,:3].T
    st_=pf[sc[pf].all(1)]; tv=v0[st_]; ar=np.linalg.norm(np.cross(tv[:,1]-tv[:,0],tv[:,2]-tv[:,0]),axis=1); ns_=nclump*per; tc=tv.mean(1); wt=ar*(1+2.6*np.exp(-((tc[:,0]-.012)/.016)**2)*ss(.045,.075,tc[:,2]-ez)); it_=r.choice(len(st_),ns_,p=wt/wt.sum()); u_=np.sqrt(r.random(ns_)); w_=r.random(ns_); RO=tv[it_,0]*(1-u_)[:,None]+tv[it_,1]*(u_*(1-w_))[:,None]+tv[it_,2]*(u_*w_)[:,None]
    part=.012; side=np.where(root0[:,0]>part,1.,-1.); a=ay[sc][pick]; topk=ss(.03,.095,root0[:,2]-ez); L=.56+.10*r.random(len(root0))-.10*ss(1.2,.2,a)*r.random(len(root0)); n=seg*2; ds=L/n
    p=T(root0); fr=side<0; frontlock=(r.random(len(root0))<np.where(fr,.55,.18))&(a<2.3); path=[p]; off=.004+.020*topk*r.uniform(.5,1,len(p))+.010*r.random(len(p)); up=Td(np.array([[0,0,1.]]))[0]; bk=Td(np.array([[0,1.,0]]))[0]; sdv=Td(np.array([[1.,0,0]]))[0]; g=np.array([0,0,-1.]); vel=None; hcw=T(hc[None])[0]; phs=r.uniform(0,6.28,len(p))
    for k in range(n):
        rel=(p-hcw); zz=rel@up; bb=rel@bk; onhead=ss(-.060,.035,zz); 
        want=(bk[None]*(1.05*(1-ss(.02,.11,bb)))[:,None]+sdv[None]*(side*.80*ss(.02,.085,zz))[:,None]-up[None]*.62)*onhead[:,None]+g[None]*(1.25*(1-onhead)+.12)[:,None]
        s=k/n; fl=np.where(frontlock,1.,0.)[:,None]; want=want+fl*(1-onhead[:,None])*(np.array([0,-1.,0])*.62*np.exp(-((s-.36)/.16)**2)+np.stack([side*.25*np.exp(-((s-.30)/.12)**2),0*side,0*side],1)); want=want+(1-fl)*(1-onhead[:,None])*np.array([0,.22,0])*np.exp(-((s-.35)/.2)**2)
        want/=np.linalg.norm(want,axis=1,keepdims=True); vel=want if vel is None else vel*.55+want*.45; vel/=np.linalg.norm(vel,axis=1,keepdims=True); p=p+vel*ds[:,None]; p,nn,sd=push(p,off*(1-.35*s)*ss(0,.16,s)+.0015); p=face(p,side); path.append(p)
    PA=np.array(path).transpose(1,0,2) # clump, n+1, 3
    for _ in range(2): PA[:,1:-1]=(PA[:,:-2]+2*PA[:,1:-1]+PA[:,2:])/4
    s=np.linspace(0,1,n+1); Tn=np.gradient(PA,axis=1); Tn/=np.linalg.norm(Tn,axis=2,keepdims=True); up0=np.array([0,-1.,.2]); N1=np.cross(Tn,up0); N1/=np.linalg.norm(N1,axis=2,keepdims=True)+1e-9; N2=np.cross(Tn,N1); 
    amp=.0125*ss(.22,.75,s)[None]*r.uniform(.6,1.2,(len(PA),1)); w=2*np.pi*(s[None]*L[:,None]/.150)+phs[:,None]; PA=PA+(N1*np.cos(w)[...,None]+N2*np.sin(w)[...,None]*.7)*amp[...,None]
    # face-framing locks: swept from the parting over the temples, in front of the ears, then falling on the collar
    from scipy.interpolate import CubicSpline
    fr_=[];ft=[]; cand=np.where((ay[sc]<1.05)&(Vh[:,2]-ez<np.interp(ay[sc],[0,.45,.8,1.15],[.061,.059,.050,.028])+.012))[0]
    for sd_ in (1,-1):
        cs_=cand[Vh[cand][:,0]*sd_>.002]; cs_=cs_[np.argsort(np.abs(Vh[cs_][:,0]))]; pickb=cs_[np.linspace(0,len(cs_)-1,17).astype(int)]
        for q_,ii in enumerate(pickb):
            u=q_/16; b0=Vh[ii]; j=lambda s_:r.normal(0,s_); out_=.010*(1-u)+.004; w1=.066+.010*r.random(); 
            C_=np.array([b0,b0+[sd_*.010*(1-u)+sd_*.004,-.007,.0065*(1-u)+.001],[sd_*(w1*.80),min(b0[1]+.012,-.070+.020*u)-out_,ez+.034-.010*u+j(.003)],[sd_*(w1+.010+out_*.6),-.060+.022*u+j(.003),ez-.006+j(.004)],[sd_*(.085+out_*.4+j(.002)),-.047+.018*u+j(.004),ez-.055],[sd_*(.081+j(.004)),-.050+.016*u+j(.005),ez-.110],[sd_*(.083+j(.005)),-.066+.016*u+j(.006),ez-.175],[sd_*(.084+j(.006)),-.080+.02*u+j(.008),ez-.250-.05*r.random()]])
            d_=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C_,axis=0),axis=1))]); g_=CubicSpline(d_,C_)(np.linspace(0,d_[-1],n+1)); fr_.append(T(g_)); ft.append(ii)
    FA=np.array(fr_)
    for it in range(4): q_,_,_=push(FA.reshape(-1,3),np.full(FA.shape[0]*FA.shape[1],.0065)); FA=q_.reshape(FA.shape); FA[:,1:-1]=(FA[:,:-2]+2*FA[:,1:-1]+FA[:,2:])/4
    Tn2=np.gradient(FA,axis=1); Tn2/=np.linalg.norm(Tn2,axis=2,keepdims=True); M1=np.cross(Tn2,up0); M1/=np.linalg.norm(M1,axis=2,keepdims=True)+1e-9; nmain=len(PA); PA=np.concatenate([PA,FA]);N1=np.concatenate([N1,M1]);N2=np.concatenate([N2,np.cross(Tn2,M1)]); root0=np.concatenate([root0,Vh[ft]])
    cs_side=np.concatenate([side,np.repeat([1.,-1.],17)]); P3=[];RR=[];SH=[]; rs_=np.where(RO[:,0]>part,1.,-1.); near=cKDTree(np.c_[root0[:nmain],side*.2]).query(np.c_[RO,rs_*.2],1)[1]
    # rings are dense over the head, where the curve is tight, and sparse in the hanging lengths; positions come from a cubic through the integrated guide
    si=np.linspace(0,1,SEG+1); si=.60*si+.40*si**2.; res=lambda X:CubicSpline(s,X,axis=1)(si); PG=res(PA); N1=res(N1); N2=res(N2)
    for c in range(len(PA)):
        bang=c>=nmain; mem=RO[np.argsort(np.linalg.norm(RO-root0[c],axis=1)+(rs_!=cs_side[c])*.2)[:per]] if bang else RO[near==c]; 
        for j in range(len(mem)):
            ro=mem[j]+r.normal(0,.0008,3)
            o0=T(ro[None])[0]-PG[c,0]; rad=(.0062 if bang else .0125)*np.sqrt(r.random()); th=r.uniform(0,6.28); tw=th+si*r.uniform(-2.5,2.5); loose=r.random()<.45; gather=1-ss(.10,.80,si) if loose else 1-ss(0,.38,si); bd=(np.sin(np.pi*np.clip(si*1.02,0,1))**.5*.85+.15)*(1-.72*ss(.7,1,si)); q=PG[c]+o0*gather[:,None]+(N1[c]*np.cos(tw)[:,None]+N2[c]*np.sin(tw)[:,None])*(rad*bd*(1-gather*.8))[:,None]; q=q+np.stack([np.sin(si*r.uniform(8,22)+r.uniform(0,6.28)) for _ in range(3)],1)*.0016*si[:,None]; cut=r.uniform(.80,1.0); 
            if cut<1: q=np.stack([np.interp(si*cut,si,q[:,k]) for k in range(3)],1)
            P3.append(q); RR.append(r.uniform(.00040,.00076)); SH.append((c,r.random()))
    P3=np.array(P3); ns=len(P3); lift=.0045*ss(.015,.10,si)-.0022 # the root starts inside the scalp
    if band is not None: # the wreath presses the hair down: allowed height above the scalp near the band
        dd=np.concatenate([cKDTree(band).query(P3[i:i+400].reshape(-1,3))[0] for i in range(0,ns,400)]).reshape(ns,-1); cap=.0065+.05*ss(.012,.050,dd)
    else: cap=np.full(P3.shape[:2],1.)
    vary=np.array([x[1] for x in SH])[:,None]; sd3=cs_side[np.array([x[0] for x in SH])][:,None]*np.ones((1,P3.shape[1]))
    for it in range(11): # resolve body contact and the wreath, then relax the kinks this leaves along each strand
        lo_=np.broadcast_to(lift+.0016*vary*(si>.05),cap.shape); hi=np.maximum(cap*(.45+.55*vary),lo_+.0004); r0=P3[:,:1].copy()
        P3=push(P3.reshape(-1,3),lo_.ravel(),hi.ravel())[0].reshape(P3.shape)
        if it<9: P3=face(P3,sd3)
        if it<10:
            for _ in range(1+(it>4)): P3[:,1:-1]=(P3[:,:-2]+2*P3[:,1:-1]+P3[:,2:])/4
            P3[:,:1]=r0
    for _ in range(12): # what is left of sharp bends (a strand meeting the chest or a sleeve) is rounded off
        a_=P3[:,1:-1]-P3[:,:-2]; b_=P3[:,2:]-P3[:,1:-1]; co=(a_*b_).sum(2)/(np.linalg.norm(a_,axis=2)*np.linalg.norm(b_,axis=2)+1e-9); w_=(.5*ss(.985,.94,co))[...,None]; P3[:,1:-1]=P3[:,1:-1]*(1-w_)+(P3[:,:-2]+P3[:,2:])*.5*w_
    a_=P3[:,1:-1]-P3[:,:-2]; b_=P3[:,2:]-P3[:,1:-1]; ok=((a_*b_).sum(2)/(np.linalg.norm(a_,axis=2)*np.linalg.norm(b_,axis=2)+1e-9)).min(1)>.955; print('hair strands',ns,'dropped for sharp bends',int((~ok).sum()))
    return P3[ok],np.array(RR)[ok],np.array(SH)[ok],si,PG
def strands(P3,R,si,sides=3):
    """tapered closed-section strands as one mesh. returns v,f,tangent,t"""
    ns,nk=P3.shape[:2]; T=np.gradient(P3,axis=1); T/=np.linalg.norm(T,axis=2,keepdims=True)+1e-12; u=np.where(np.abs(T[...,2:3])<.9,np.array([0,0,1.]),np.array([1.,0,0])); N=np.cross(T,u); N/=np.linalg.norm(N,axis=2,keepdims=True); B=np.cross(T,N); a=np.linspace(0,2*np.pi,sides,endpoint=False); rr=R[:,None]*(1-.8*si[None]**3)*np.interp(si,[0,.03,.12],[.12,.5,1])[None]; off=(N[:,:,None]*np.cos(a)[None,None,:,None]+B[:,:,None]*np.sin(a)[None,None,:,None]); v=P3[:,:,None]+off*rr[...,None,None]; id=np.arange(ns*nk*sides).reshape(ns,nk,sides); A,A1=id[:,:-1],id[:,1:]; f=np.concatenate([np.stack([A,np.roll(A,-1,2),np.roll(A1,-1,2)],-1).reshape(-1,3),np.stack([A,np.roll(A1,-1,2),A1],-1).reshape(-1,3)]); return v.reshape(-1,3),f,off.reshape(-1,3),np.repeat(T.reshape(-1,3),sides,0),np.tile(np.repeat(si,sides),ns)
def flower(c,n,s,seed,petals=5,x=None):
    r=np.random.default_rng(seed); R=rot_to(n,[.3,.2,1]); o=[]
    for k in range(petals):
        a=2*np.pi*k/petals+r.normal()*.06; u=np.linspace(0,1,8);w=np.linspace(-1,1,7); U,Wd=np.meshgrid(u,w,indexing='ij'); wd=.42*np.sin(np.pi*np.clip(U*.86+.07,0,1))**.75*(1-.12*np.exp(-(Wd/.25)**2)*ss(.8,1,U)); X=np.stack([U*1.0-.06*Wd**2*U,Wd*wd,.18+.30*U-.34*U**2.2+.18*(Wd**2)*U*.5],-1); v=X.reshape(-1,3)@rotm([0,0,1],a).T; id=np.arange(56).reshape(8,7); q=np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,4); o.append(M(v*s@R.T+c,tri(q)))
    b=ico(1); return merge(o),M((b[0]*np.array([.20,.20,.13])+[0,0,.22])*s@R.T+c,b[1])
def tiara(P,G):
    """gold band following the head with arches, pearls and drops"""
    H=G[P.bn.index('head')][:3]; T=lambda p:p@H[:,:3].T+H[:,3]; ez=eye_frames(P.h,P.v0)[0][0][2]; v0=P.v0[P.body]; hc=np.array([0,-.018,ez+.045]); gold=[];pearl=[];gem=[]
    a=np.linspace(-1.50,1.50,81); pts=[]; 
    tl=np.array([0,.30,1.]); tl/=np.linalg.norm(tl)
    for t in a:
        d=np.array([np.sin(t),-np.cos(t),0]); e=d+tl*.62; e/=np.linalg.norm(e); k=((v0-hc)@e)/np.maximum(np.linalg.norm(v0-hc,axis=1),1e-6); i=np.argsort(-k)[:6]; rr=((v0[i]-hc)@e).mean(); pts.append(hc+e*(rr+.0175))
    B=np.array(pts); 
    for _ in range(6): B[1:-1]=(B[:-2]+2*B[1:-1]+B[2:])/4
    up=np.array([0,-.06,1.]);up/=np.linalg.norm(up); gold.append(tube(B,.0021,8)); gold.append(tube(B+up*.0068,.0012,6)); f=lambda x:np.stack([np.interp(x,a,B[:,k]) for k in range(3)],-1)
    for x in np.linspace(-1.35,1.35,31): m=ico(2); pearl.append(M(m[0]*.0021+f(x)+up*.0034,m[1]))
    n=9; cs=np.linspace(-1.02,1.02,n)
    for i,cx in enumerate(cs):
        h=.040*np.exp(-(cx/.62)**2)+.010; wd=.115; u=np.linspace(0,1,24); 
        for sg in (-1,1): C=f(cx+sg*wd*np.cos(u*np.pi/2)**.8)+up*(.007+h*np.sin(u*np.pi/2)**1.15)[:,None]; gold.append(tube(C,.00125,6)); 
        for sg in (-1,1): u2=np.linspace(0,1,18); C=f(cx+sg*(.060*np.sin(u2*np.pi*1.15)))+up*(.007+h*.62*u2)[:,None]; gold.append(tube(C,.0008,5))
        m=ico(2); pearl.append(M(m[0]*(.0026+.0012*(i==n//2))+f(cx)+up*(.0105+h),m[1])); m=ico(2); gem.append(M(m[0]*np.array([.0024,.0018,.0040])*(1+.7*(i==n//2))+f(cx)+up*(.007+h*.42),m[1]))
    X=lambda l:[M(T(m['v']),m['f']) for m in l]; return X(gold),X(pearl),X(gem),T(B),H[:,:3]@up
def assemble(P,X,G,nclump=230,per=22):
    """all parts in posed character space: list of dict(name,mat,v,f,col(lin rgb),n?,tan?,uv?,rough)"""
    out=[]; A=lambda v,W:P.apply(v,W,G); add=lambda name,mat,v,f,col,**k:out.append(dict(name=name,mat=mat,v=v,f=f,col=np.broadcast_to(np.asarray(col,float),(len(v),3)),**k)); C=lambda *a:oklch(*a)
    h=P.h;v0=P.v0;F=h.F['body'];J=P.J; col,lip=skin_colors(h,v0); el_=eye_frames(h,v0)[0][0]; ay_=np.arctan2(np.abs(v0[:,0]),-(v0[:,1]+.022)); ln_=np.interp(ay_,[0,.45,.8,1.15,1.45,1.75,2.1,np.pi],[.061,.059,.050,.028,.012,.004,-.045,-.058]); sm=ss(-.007,.010,v0[:,2]-el_[2]-ln_)*(np.abs(v0[:,0])<.083+.02*(v0[:,2]>el_[2]+.02)); col=col*(1-sm[:,None]*.88)+oklch(.47,.075,68)*sm[:,None]*.88; zw=J['spine04'][0][2]; zb=J['breast.L'][1][2]
    # nails: fingertip vertices furthest along the last bone, facing up
    c=v0[F].mean(1); ax=np.abs(c[:,0]); keep=(c[:,2]>bodice_top(P,c[:,0],c[:,1]<J['spine02'][0][1])-.016)|(ax>.165)|(c[:,2]<J['lowerleg01.L'][0][2]+.03); f=F[keep]; fine=(v0[f][:,:,2].mean(1)>J['neck03'][0][2]-.01)
    vv,ff,(cc,ww,ll),u=compact(v0,f,[col,P.W,np.stack([lip,lip,lip],1)]); V,T,(cc,ll)=subdiv(vv,ff,2,[cc,ll]); W=P.near(V,4); PV=A(V,W); n=normals(M(PV,T))
    hd=V[:,2]>J['neck02'][0][2]
    # split: head keeps 2 levels of subdivision, body 1
    ht=hd[T].any(1); hv,hf,(hc_,hl,hn),_=compact(PV,T[ht],[cc,ll,n]); add('skin_head','skin',hv,hf,hc_,n=hn,rough=.42-.14*hl[:,0],lip=hl[:,0])
    V1,T1,(c1,)=subdiv(vv,ff,1,[cc[:0] if False else col[u]]); W1=P.near(V1,4); P1=A(V1,W1); n1=normals(M(P1,T1)); ht1=~(V1[:,2]>J['neck02'][0][2]+.004)[T1].any(1); bv,bf,(bc,bn),_=compact(P1,T1[ht1],[c1,n1]); add('skin_body','skin',bv,bf,bc,n=bn,rough=.46)
    Hm=G[P.bn.index('head')][:3]; hx=lambda p:p@Hm[:,:3].T+Hm[:,3]; gz=np.array([.10,-1,-.05])
    for (c_,r_),sg in zip(eye_frames(h,v0),(1,-1)):
        m,th,az=eyeball(c_,r_*.995,gz+np.array([sg*-.03,0,0])); add('eye','eye',hx(m['v']),m['f'],eye_colors(th,az),rough=.05,th=th,az=az,gaze=(gz+np.array([sg*-.03,0,0]))/np.linalg.norm(gz+np.array([sg*-.03,0,0]))@Hm[:,:3].T)
    hv0,hf0,_,_=compact(V,T[ht]); L=make_lashes(h,v0); add('lash','hairfine',hx(L['v']),L['f'],C(*SK['lash']),rough=.5); q=make_liner(h,v0); add('liner','hairfine',hx(q['v']),q['f'],C(*SK['lash']),rough=.5); b=make_brows(eye_frames(h,v0),hv0,hf0); add('brow','hairfine',hx(b['v']),b['f'],C(*SK['brow']),rough=.6)
    # garments
    ROSE=(.72,.105,8); PALE=(.89,.034,20); GOLD=(.78,.115,82); BLUE=(.74,.085,240)
    (bv,bf,bw),(ev,ef,ew)=bodice(P,G); th=np.arctan2(bv[:,0],-(bv[:,1]+.02)); seam=np.zeros(len(bv)); 
    for t in (0.,.42,-.42,1.0,-1.0): seam=np.maximum(seam,np.exp(-((th-t)/.018)**2))
    bc=C(*ROSE)*(1-.25*seam[:,None]); add('bodice','silk',A(bv,bw),bf,bc,rough=.5); add('trim','gold',A(ev,ew),ef,C(*GOLD),rough=.28)
    for v,f,w,k in sleeves(P): add('sleeve_'+k,'gold' if k=='gold' else 'silk',A(v,w),f,C(*{'silk':PALE,'lace':(.96,.012,60),'gold':GOLD}[k]),rough=.28 if k=='gold' else .55,thin=1)
    torso=F[(np.abs(v0[F][:,:,0]).max(1)<.17)]; cw=np.array([0,J['spine04'][0][1]-.005,zw+.005]); ang,rad,y=slice_ring(P,v0,torso,cw,np.array([0,0,1.]),180,np.array([1.,0,0])); sv,sf=sash(P,ang,rad,cw); add('sash','silk',A(sv,P.near(sv,60)),sf,C(*BLUE),rough=.42)
    k=np.argmin(np.abs(ang-(-np.pi*.5+1.0))); bp=np.array([cw[0]+(rad[k]+.018)*np.cos(ang[k]),cw[1]+(rad[k]+.018)*np.sin(ang[k]),cw[2]+.002]); bn_=np.array([np.cos(ang[k]),np.sin(ang[k]),0]); Rb=np.stack([np.cross(-bn_,[0,0,1]),-bn_,[0,0,1]],1)
    for v,f in bow(bp,Rb,1.05): add('bow','silk',A(v,np.repeat(P.near(bp[None]),len(v),0)),f,C(*BLUE),rough=.42,thin=1)
    # skirt: cloth result, refined once
    nl,na=X.shape[:2]; vq,Q=ringgrid(X); tt=np.repeat(np.linspace(0,1,nl),na); uu=np.tile(np.arange(na)/na,nl); csu=np.stack([np.cos(uu*2*np.pi),np.sin(uu*2*np.pi),tt],1); V,T,(cs,)=subdiv(vq,Q,1,[csu]); tt=cs[:,2]; uu=np.mod(np.arctan2(cs[:,1],cs[:,0])/(2*np.pi),1); sk=C(.69,.110,8)*(1-ss(.05,.95,tt)[:,None])+C(.79,.076,13)*ss(.05,.95,tt)[:,None]; add('skirt','silk',V,T,sk,rough=.5,uv=np.stack([uu,tt],1),emb=1,thin=1)
    hem=closed_tube(X[-1],.0032,6,460); add('hem','gold',hem['v'],hem['f'],C(*GOLD),rough=.3)
    # hair on the posed body incl. dress; it runs under the wreath
    TI=tiara(P,G)
    bv2,bf2,(bw2,),_=compact(v0,F,[P.W]); pb=A(bv2,bw2); pf=tri(bf2); P3,R,SH,si,PA=hair(P,pb,pf,G,nclump=nclump,per=per,band=TI[3]); hv,hf,hn,ht_,hs=strands(P3,R,si,3); L0=np.clip(.66+.07*(SH[:,1]-.5)*2+.03*np.sin(SH[:,0]*2.4),.4,.82); hcol=np.repeat(oklch(L0,.085+.02*SH[:,1],72+5*np.sin(SH[:,0])),len(si)*3,0)*(.60+.58*hs[:,None]**.7); add('hair','hair',hv,hf,hcol,n=hn,tan=ht_,rough=.38,t=hs)
    ur=np.interp(si,[0,.05,.13,.30,.42,1],[.0002,.0009,.0022,.0018,.0,.0]); PA=PA[:nclump]; uv,uf,un,ut,us=[],[],[],[],[]; q=strands(PA,np.ones(len(PA)),si*0,6); vv=q[0].reshape(len(PA),len(si),6,3); ce=PA[:,:,None]; vv=ce+(vv-ce)*ur[None,:,None,None]/.6; add('hairbase','hair',vv.reshape(-1,3),q[1],C(.55,.082,70),n=q[2],tan=q[3],rough=.6,t=q[4])
    g,p,j,band,up=TI; m=merge(g); add('tiara','gold',m['v'],m['f'],C(*GOLD),rough=.22); m=merge(p); add('pearl','pearl',m['v'],m['f'],C(.94,.015,70),rough=.2); m=merge(j); add('gem','gem',m['v'],m['f'],C(.62,.15,235),rough=.06)
    # wreath of small flowers behind the tiara
    r=np.random.default_rng(4); hw=Hm; ez=eye_frames(h,v0)[0][0][2]; hc=hx(np.array([[0,-.018,ez+.045]]))[0]; fl=[];cn=[];lf=[]
    cols=[(.95,.02,90),(.84,.09,5),(.80,.085,285),(.90,.06,60)]; 
    for i in range(34):
        k=int(3+i*(len(band)-7)/33); q0=band[k]; d=(q0-hc)/np.linalg.norm(q0-hc); s=r.uniform(.0095,.0165); m,b=flower(q0+d*.009-up*(.004+.005*r.random())+ r.normal(0,.0015,3),d+r.normal(0,.25,3),s,i,5); cc=C(*cols[int(r.choice(4,p=[.42,.28,.18,.12]))]); fl.append((m,cc)); cn.append(b)
        for z in range(2): e=rot_to(d+r.normal(0,.3,3)); t=np.linspace(-1,1,9); dr=np.cross(d,r.normal(size=3)); dr/=np.linalg.norm(dr); C_=q0+d*.005+dr*(t[:,None]*.013)+d*(.004*(1-t[:,None]**2)); w=np.cross(d,dr); lv=np.stack([C_+w*(.0045*np.sqrt(1-t**2+1e-6))[:,None],C_+d*.0012,C_-w*(.0045*np.sqrt(1-t**2+1e-6))[:,None]],1); vq,qq=ringgrid(lv,False); lf.append(M(vq,tri(qq)))
    for m,cc in fl: add('flower','petal',m['v'],m['f'],cc,rough=.6,thin=1)
    m=merge(cn); add('fcenter','petal',m['v'],m['f'],C(.80,.14,85),rough=.8); m=merge(lf); add('hleaf','petal',m['v'],m['f'],C(.52,.11,135),rough=.6,thin=1)
    # necklace + earrings
    nk=[]; jn=J['neck01'][0]; a=np.linspace(-1.75,1.75,61); vb=v0[P.body]; tk=cKDTree(vb); nb=normals(M(v0,tri(F)))[P.body]
    for t in a:
        q=np.array([np.sin(t)*.062,jn[1]-np.cos(t)*.075,jn[2]+.012-.050*(np.cos(t)*.5+.5)**1.6]); _,i=tk.query(q,4); nk.append(vb[i].mean(0)+nb[i].mean(0)*.0022)
    nk=np.array(nk); 
    nk[:,1]-=.0017
    for _ in range(26): nk[1:-1]=(nk[:-2]+2*nk[1:-1]+nk[2:])/4
    d_=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(nk,axis=0),axis=1))]); q_=np.linspace(0,d_[-1],118); bd=np.stack([np.interp(q_,d_,nk[:,k]) for k in range(3)],1); b_=ico(1); m=merge([tube(nk,.0004,4)]+[M(b_[0]*(.00098 if i%6 else .0016)+p_,b_[1]) for i,p_ in enumerate(bd)]); add('chain','gold',A(m['v'],P.near(m['v'])),m['f'],C(*GOLD),rough=.25); b=ico(2); pd=nk[30]; m=M(b[0]*np.array([.0042,.0030,.0060])+pd+[0,-.002,-.0075],b[1]); add('pendant','gem',A(m['v'],P.near(m['v'])),m['f'],C(.62,.15,235),rough=.06)
    e=v0[np.array(h.T['ears/'+sorted(k[5:] for k in h.T if k.startswith('ears/l-'))[0]])[:,0].astype(int)]
    for sg in (1,-1): q=e[np.argmin(e[:,2]+(np.abs(e[:,0])<.05)*1)]; q=np.array([abs(q[0])*sg,q[1]-.003,q[2]-.004]); m=M(b[0]*.0042+q,b[1]); add('pearl','pearl',hx(m['v']),m['f'],C(.94,.015,70),rough=.2)
    # a small bunch of flowers in the left hand: the stems run through the closed fingers
    pj=lambda n,k=0:A(J[n][k][None],P.near(J[n][k][None]))[0]; ax_=pj('finger2-1.L')-pj('finger5-1.L'); ax_/=np.linalg.norm(ax_); gc=(pj('finger3-1.L')+pj('finger3-2.L')*.8+pj('finger3-3.L',1)*1.4+pj('finger4-3.L',1)*.4)/3.6; r=np.random.default_rng(12); s1=np.cross(ax_,[0,1.,0]); s1/=np.linalg.norm(s1); s2=np.cross(ax_,s1); st=[];fl=[];cn=[];lf=[]
    for i in range(13):
        a_=i*2.4+r.normal()*.2; rd=np.sqrt((i+.4)/13); out_=s1*np.cos(a_)+s2*np.sin(a_); H_=(.150-.035*rd+r.normal()*.008)*(1 if i%4 else 1.12); top=gc+ax_*H_+out_*rd*.058; low=gc-ax_*(.050+.02*r.random())-out_*rd*.020; mid=gc+out_*rd*.0035; t=np.linspace(0,1,14)[:,None]; C_=(1-t)**2*low+2*t*(1-t)*(2*mid-.5*(low+top))+t*t*top; st.append(tube(C_,np.linspace(.0011,.0009,14),6)); dn=C_[-1]-C_[-2]; dn/=np.linalg.norm(dn); dn=dn+out_*.35+np.array([0,-.25,.1]); dn/=np.linalg.norm(dn); m,b=flower(top,dn,r.uniform(.0125,.0185),40+i,[5,6,8,5][i%4]); fl.append((m,C(*[(.95,.02,90),(.70,.12,300),(.88,.10,95),(.82,.10,5)][i%4]))); cn.append(b)
        for z in range(2): p0=C_[6+z*3]; d0=out_*r.uniform(.5,1)+ax_*.7+np.cross(out_,ax_)*r.normal()*.5; d0/=np.linalg.norm(d0); sd=np.cross(d0,ax_); sd/=np.linalg.norm(sd)+1e-9; nn_=np.cross(sd,d0); t2=np.linspace(0,1,9)[:,None]; c2=p0+d0*(t2*r.uniform(.030,.048))-ax_*(.012*t2**2); wd=(.0052*np.sin(np.pi*np.clip(t2*.95+.03,0,1))**.8); vq,qq=ringgrid(np.stack([c2+sd*wd+nn_*wd*.3,c2,c2-sd*wd+nn_*wd*.3],1),False); lf.append(M(vq,tri(qq)))
    m=merge(st); add('stems','petal',m['v'],m['f'],C(.50,.09,130),rough=.6)
    for m,cc in fl: add('posy','petal',m['v'],m['f'],cc,rough=.6,thin=1)
    m=merge(cn); add('posyc','petal',m['v'],m['f'],C(.80,.14,85),rough=.8); m=merge(lf); add('posyl','petal',m['v'],m['f'],C(.50,.10,133),rough=.6,thin=1)
    # open surfaces must face outwards: the ambient light is baked for the side of the normal
    for q in out:
        if q['name'] in('sleeve_silk','sleeve_lace','sash','bow','hleaf'):
            n=q['n'] if q.get('n') is not None else normals(M(q['v'],q['f']))
            if ((n*(q['v']-q['v'].mean(0))).sum(1)>0).mean()<.3: q['f']=q['f'][:,::-1]; q['n']=-n if q.get('n') is not None else None
    return out
