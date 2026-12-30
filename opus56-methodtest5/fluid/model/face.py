"""princess: face morphs, painted skin, eyes, lashes, brows (all geometry)"""
import numpy as np
from human import *; from geo import *; from packio import oklch, pal
FACE={'eyes/l-eye-scale-incr':.85,'eyes/l-eye-height2-incr':.12,'eyes/l-eye-height1-incr':.10,'eyes/l-eye-height3-incr':.15,'eyes/l-eye-corner2-up':.45,'eyes/l-eye-eyefold-up':.25,'eyes/l-eye-trans-out':.10,'eyes/l-eye-bag-decr':.6,
 'nose/nose-scale-horiz-decr':.45,'nose/nose-scale-vert-decr':.35,'nose/nose-point-up':.35,'nose/nose-width2-decr':.3,'nose/nose-width3-decr':.45,'nose/nose-point-width-decr':.45,'nose/nose-scale-depth-decr':.15,'nose/nose-hump-decr':.3,
 'mouth/mouth-upperlip-volume-incr':.12,'mouth/mouth-lowerlip-volume-incr':.18,'mouth/mouth-scale-horiz-decr':.25,'mouth/mouth-angles-up':.35,'mouth/mouth-cupidsbow-incr':.2,'mouth/mouth-trans-up':.1,
 'chin/chin-width-decr':.55,'chin/chin-height-decr':.35,'chin/chin-prominent-decr':.15,'cheek/l-cheek-volume-incr':.2,'cheek/l-cheek-bones-decr':.2,'head/head-oval':.6,'head/head-age-decr':.55,'head/head-fat-decr':.18,'head/head-scale-vert-decr':.25,
 'neck/neck-scale-horiz-decr':.35,'neck/neck-scale-depth-decr':.35,'fu/mouthSmileLeft':.42,'fu/cheekSquintLeft':.2,'fu/browInnerUp':.15}
def tmask(h,names,p=1.):
    m=np.zeros(len(h.v))
    for n in names:
        for q in (n,n.replace('/l-','/r-')):
            a=np.array(h.T[q]); m[a[:,0].astype(int)]=np.maximum(m[a[:,0].astype(int)],np.linalg.norm(a[:,1:],axis=1))
    return (m/m.max())**p
def eye_frames(h,v):
    o=[]
    for s in 'lr': i=np.unique(h.F[f'helper-{s}-eye']); p=v[i]; lo,hi=p.min(0),p.max(0); c=(lo+hi)/2; r=(hi[0]-lo[0])/2; o.append((c,r))
    return o
SK=dict(base=(.835,.050,52),warm=(.735,.100,30),lip=(.635,.120,16),lipIn=(.45,.12,18),lid=(.70,.075,35),deep=(.55,.10,35),brow=(.44,.062,60),lash=(.20,.03,40))
def skin_colors(h,v):
    """vertex colour (linear) and masks from morph supports and positions"""
    c=np.tile(oklch(*SK['base']),(len(v),1)); mix=lambda c,k,w:c*(1-w[:,None])+oklch(*SK[k])*w[:,None]
    J=h.joints(v); (el,rl),(er,rr)=eye_frames(h,v); mid=(el+er)/2; e=np.abs(v-np.array([0,0,0])); 
    w=lambda c0,s: np.exp(-(((np.abs(v[:,0])-abs(c0[0]))/s[0])**2+((v[:,1]-c0[1])/s[1])**2+((v[:,2]-c0[2])/s[2])**2))
    nose=v[np.array(h.T['nose/nose-point-up'])[:,0].astype(int)]; tip=nose[np.argmin(nose[:,1])]
    c=mix(c,'warm',.75*w((el[0]*1.35,el[1]+.0,el[2]-.040),(.021,.05,.017)))      # cheeks
    c=mix(c,'warm',.42*w(tip,(.012,.03,.010))); c=mix(c,'warm',.25*w((0,tip[1],mid[2]-.115),(.02,.05,.012)))
    ear=tmask(h,['ears/l-ear-scale-incr'] if 'ears/l-ear-scale-incr' in h.T else ['ears/'+sorted(k[5:] for k in h.T if k.startswith('ears/l-'))[0]]); c=mix(c,'warm',.35*np.clip(ear*1.5,0,1)*(np.abs(v[:,0])>.068)*(np.abs(v[:,2]-el[2]+.02)<.045))
    c=mix(c,'lid',.55*w((el[0],el[1]-.01,el[2]+.013),(.020,.03,.0075)))
    up=tmask(h,['mouth/mouth-upperlip-volume-incr']); lo=tmask(h,['mouth/mouth-lowerlip-volume-incr']); lip=np.clip((np.maximum(up,lo)-.10)*3.0,0,1); c=mix(c,'lip',.92*lip)
    return c,lip
def subdiv(v,F,n,attrs=()):
    """catmull-clark via blender's subsurf; attributes are carried along"""
    import bpy
    me=bpy.data.meshes.new('t'); me.from_pydata(v.tolist(),[],F.tolist()); me.update(); 
    for k,a in enumerate(attrs): x=me.attributes.new(f'a{k}','FLOAT_VECTOR','POINT'); x.data.foreach_set('vector',np.asarray(a,'f4').ravel())
    o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o); m=o.modifiers.new('s','SUBSURF'); m.levels=n; m.render_levels=n; m.use_limit_surface=True; d=bpy.context.evaluated_depsgraph_get(); q=o.evaluated_get(d).to_mesh(); q.calc_loop_triangles(); V=np.zeros(len(q.vertices)*3,'f4'); q.vertices.foreach_get('co',V); T=np.zeros(len(q.loop_triangles)*3,'i4'); q.loop_triangles.foreach_get('vertices',T); A=[]
    for k in range(len(attrs)): z=np.zeros(len(q.vertices)*3,'f4'); q.attributes[f'a{k}'].data.foreach_get('vector',z); A.append(z.reshape(-1,3))
    o.evaluated_get(d).to_mesh_clear(); bpy.data.objects.remove(o); return V.reshape(-1,3).astype(float),T.reshape(-1,3),A
def compact(v,F,attrs=()):
    u,inv=np.unique(F,return_inverse=True); return v[u],inv.reshape(F.shape),[a[u] for a in attrs],u
def eyeball(c,r,gaze,n=(40,56)):
    """sphere with cornea bulge; returns mesh, per-vertex angle from the gaze axis (deg) and azimuth"""
    R=rot_to(gaze,[0,0,1]); t=np.concatenate([np.linspace(0,.62,22)[:-1],np.linspace(.62,np.pi*.62,16)]); a=np.linspace(0,2*np.pi,n[1],endpoint=False); T,Az=np.meshgrid(t,a,indexing='ij'); bul=1+.075*ss(.60,.0,T)**.8; p=np.stack([np.sin(T)*np.cos(Az),np.sin(T)*np.sin(Az),np.cos(T)],-1)*bul[...,None]*r; id=np.arange(T.size).reshape(T.shape); A,B=id[:-1],id[1:]; f=np.concatenate([np.stack([A,B,np.roll(B,-1,1)],-1).reshape(-1,3),np.stack([A,np.roll(B,-1,1),np.roll(A,-1,1)],-1).reshape(-1,3)]); return M(p.reshape(-1,3)@R.T+c,f),np.degrees(T.ravel()),Az.ravel()
IRIS=[(.25,.045,250),(.46,.062,238),(.60,.058,205)]  # rim, body, centre
def eye_colors(th,az,iris=33.5):
    s=oklch(.93,.012,60)*np.ones((len(th),1)); s=s*(1-.35*ss(45,85,th)[:,None]*np.array([.4,1,1.])); r=th/iris; k=.5+.5*np.sin(az*37+3*np.sin(az*9)); body=oklch(*IRIS[1])*(.65+.55*k[:,None]); inn=oklch(*IRIS[2])*(.75+.4*k[:,None]); w=ss(.72,.36,r)[:,None]; ir=body*(1-w)+inn*w; rm=ss(.80,1.,r)[:,None]; ir=ir*(1-rm)+oklch(*IRIS[0])*rm; pu=ss(.45,.39,r)[:,None]; ir=ir*(1-pu)+oklch(.12,.02,260)*pu; w=ss(1.06,.97,r)[:,None]; return s*(1-w)+ir*w
def hairs(roots,dirs,L,r,curl,k=6,n=3,seed=0):
    """short curved hairs as closed tapered tubes"""
    o=[]; 
    for i in range(len(roots)):
        t=np.linspace(0,1,k)[:,None]; P=roots[i]+dirs[i]*L[i]*t+curl[i]*L[i]*t*t; o.append(tube(P,r[i]*(1-.85*t[:,0]**1.5),n))
    return merge(o)
def surface_y(v,F,x,z):
    """front-most surface point of the face mesh at given x,z (ray along +y)"""
    T=v[F]; a,b,c=T[:,0],T[:,1],T[:,2]; d=(b[:,0]-a[:,0])*(c[:,2]-a[:,2])-(b[:,2]-a[:,2])*(c[:,0]-a[:,0]); d=np.where(np.abs(d)<1e-14,1e-14,d); u=((x-a[:,0])*(c[:,2]-a[:,2])-(z-a[:,2])*(c[:,0]-a[:,0]))/d; w=((b[:,0]-a[:,0])*(z-a[:,2])-(b[:,2]-a[:,2])*(x-a[:,0]))/d; k=(u>=0)&(w>=0)&(u+w<=1); y=a[:,1]+u*(b[:,1]-a[:,1])+w*(c[:,1]-a[:,1]); y=np.where(k,y,1e9); i=np.argmin(y); n=np.cross(b[i]-a[i],c[i]-a[i]); n/=np.linalg.norm(n)+1e-12; return np.array([x,y[i],z]),n*(-1 if n[1]>0 else 1)
def lashes(h,v,seed=1):
    r=np.random.default_rng(seed); out=[]
    for s in 'lr':
        for k,(cnt,Lk,rk) in {'1':(64,1.0,.00020),'2':(30,.55,.00013)}.items():
            F=h.F[f'helper-{s}-eyelashes-{k}']; i=np.unique(F); out.append((s,k,i))
    return out
def lid_curves(h,v,s,k,n=60):
    i=np.unique(h.F[f'helper-{s}-eyelashes-{k}']); P=v[i]; c,_=eye_frames(h,v)[0 if s=='l' else 1]; d=np.linalg.norm(P-c,axis=1); x=P[:,0]; b=np.linspace(x.min(),x.max(),13); rt=[];tp=[]
    for a,e in zip(b[:-1],b[1:]):
        m=(x>=a-1e-5)&(x<=e+1e-5)
        if m.sum()<2: continue
        q=P[m]; dd=d[m]; rt.append(q[np.argmin(dd)]); tp.append(q[np.argmax(dd)])
    rt,tp=np.array(rt),np.array(tp); o=[]
    X=np.linspace(rt[:,0].min(),rt[:,0].max(),n)
    for q in (rt,tp): o.append(np.stack([X]+[np.polyval(np.polyfit(q[:,0]-c[0],q[:,a],4),X-c[0]) for a in (1,2)],1))
    return o,c
def make_lashes(h,v,seed=2):
    r=np.random.default_rng(seed); R=[];D=[];L=[];W=[];C=[]
    for s in 'lr':
        sg=1 if s=='l' else -1
        for k,cnt,ln,wd,up in (('2',74,.0082,.00024,1.),('1',30,.0034,.00011,-1.)):
            (rt,tp),c=lid_curves(h,v,s,k); t=np.linspace(.02,.90 if up>0 else .84,cnt)+r.normal(0,.004,cnt); t=np.clip(t,0,1); t=t if sg>0 else 1-t; idx=t*(len(rt)-1); f=lambda q:np.stack([np.interp(idx,np.arange(len(q)),q[:,a]) for a in range(3)],1); a=f(rt); out=(t if sg>0 else 1-t); d=np.stack([sg*(out-.38)*1.25,-np.full(cnt,1.),up*np.full(cnt,.02)],1); d/=np.linalg.norm(d,axis=1,keepdims=True); d+=r.normal(0,.05,(cnt,3)); l=ln*(.62+.55*np.sin(np.pi*np.clip(out*.86+.10,0,1))**.8)*r.uniform(.82,1.12,cnt); R.append(a);D.append(d);L.append(l);W.append(np.full(cnt,wd));C.append(np.stack([sg*(out-.4)*.15,np.full(cnt,.12),up*np.full(cnt,.58)],1))
    R,D,L,W,C=map(np.concatenate,(R,D,L,W,C)); return hairs(R,D,L,W,C,7,4)
def make_liner(h,v):
    """thin dark lid margin line"""
    o=[]
    for s in 'lr':
        (rt,tp),c=lid_curves(h,v,s,'2',40); d=rt-c; d/=np.linalg.norm(d,axis=1,keepdims=True); t=np.linspace(0,1,40); o.append(tube(rt+d*.0002,.00055*np.sin(np.pi*np.clip(t,.03,.97))**.5,6))
    return merge(o)
def make_brows(eyes,v,F,seed=3):
    r=np.random.default_rng(seed); R=[];D=[];L=[];W=[];C=[]; j=np.unique(F); near=F[(v[F].mean(1)[:,1]<eyes[0][0][1]+.03)]
    for (c,rad),sg in zip(eyes,(1,-1)):
        cnt=620; t=.03+.97*np.clip((np.arange(cnt)*.61803%1)+r.normal(size=cnt)*.012,0,1)**1.08; hw=.0031*np.interp(t,[0,.15,.55,1],[.75,1.,.85,.12]); x=c[0]+sg*np.interp(t,[0,1],[-.0175,.0245]); z=c[2]+np.interp(t,[0,.3,.66,1],[.0170,.0199,.0224,.0174])+((np.arange(cnt)*.75488%1)*2-1)*hw*r.uniform(.8,1.08,cnt)
        for i in range(cnt):
            p,n=surface_y(v,near,x[i],z[i]); up=np.interp(t[i],[0,.12,.5,1],[1.5,.75,.25,-.35]); d=np.array([sg*1.,0,up+ (c[2]+.0199-z[i])*60*.35]); d=d-n*(d@n); d/=np.linalg.norm(d); d=d+n*.22; R.append(p-n*.0004);D.append(d);L.append(.0062*r.uniform(.75,1.2)*np.interp(t[i],[0,.2,1],[.75,1,.8]));W.append(.00021);C.append(-n*.20+np.array([0,0,-.12]))
    return hairs(np.array(R),np.array(D),np.array(L),np.array(W),np.array(C),5,3)
