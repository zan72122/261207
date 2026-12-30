"""World geometry shared by the solver (collision) and the renderer. usage: world.py out_dir [quality]"""
import numpy as np, sys, json, os
sys.path.insert(0,os.path.dirname(__file__)); from geo import *; from layout import *
out=sys.argv[1]; os.makedirs(out,exist_ok=True); rng=np.random.default_rng(7)
from scipy.interpolate import PchipInterpolator as PI
fcx,fhw,fbz=PI(Y,CX),PI(Y,HW),PI(Y,BZ)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def bed(x,y):
    p=np.stack([x,y,x*0],-1); yy=np.clip(y,-7,.4); d=np.abs(x-fcx(yy))-fhw(yy)
    n1=fbm(p*.55+3,4,3); n2=fbm(p*2.1,3,5); n3=noise(p*7.,8)
    side=np.where(x<fcx(yy),1.,1.0); bank=.62*ss(-.25,.55,d+n2*.18)+.30*ss(.5,2.6,d)*(1+n1*.6)+np.maximum(d-2.2,0)*.22
    st=fbz(yy)+bank+n2*.035+n3*.008
    r=np.sqrt(((x+.95)/1.85)**2+((y-1.35)/1.25)**2)+n2*.06; pool=-.08+.62*ss(.72,1.28,r)+np.maximum(r-1.3,0)*.45+n2*.03
    # tail race under the wheel, joins the pool/stream
    q=np.stack([x-WHEEL['c'][0],y-WHEEL['c'][1]],-1); a=q@WA[:2]; t=q@WT[:2]; w=np.maximum(np.abs(a)-.42,0); tr=.10+.75*ss(.0,.42,w+n2*.03)+np.maximum(-t-1.45,0)*0+ .7*ss(1.25,1.75,np.abs(t+.1)); 
    ch=np.stack([x-1.0,y-.05],-1)@np.array([[.93,-.36],[.36,.93]]).T; link=.12+.8*ss(.36,.9,np.abs(ch[...,1])+n2*.08)+.8*ss(1.05,1.5,np.abs(ch[...,0]))
    h=smin(smin(st,pool,.18),smin(tr,link,.12),.12)
    # hill behind and to the sides
    back=3.05*ss(2.75,3.45,y+n1*.35-.25*ss(1.2,2.4,x))*(1-.15*ss(-2,-4.5,x))+n1*.12*ss(3,4,y); back=np.where(y>2.3-.0*x,back,-9.)
    chn=np.maximum(np.abs(x-(LIP['x0']+LIP['x1'])/2)-(LIP['x1']-LIP['x0'])/2,0); chan=3.08+.5*ss(0,.4,chn)
    h=np.maximum(h,back); h=np.where((y>2.9)&(chn<.5),np.minimum(h,chan),h)+.30*ss(3.3,5.5,y)*(chn>.3)
    return h
def terrain(x0,x1,y0,y1,s,zb=-2.2,bed=bed):
    xs=np.arange(x0,x1+1e-6,s);ys=np.arange(y0,y1+1e-6,s); X,Yy=np.meshgrid(xs,ys,indexing='ij'); Z=bed(X,Yy); nx,ny=X.shape; v=np.stack([X,Yy,Z],-1).reshape(-1,3); id=np.arange(nx*ny).reshape(nx,ny); q=np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,4); return M(v,np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])),id
_bv=None
def bed_view(x,y):
    """the ground that is drawn: identical to bed() inside the simulated box, smoothed outside of it, and closed behind the boulders where the brook disappears"""
    global _bv; x=np.asarray(x,float); y=np.asarray(y,float)
    if _bv is None:
        from scipy.ndimage import gaussian_filter; from scipy.interpolate import RegularGridInterpolator as RI
        gx=np.arange(-11,11.01,.1); gy=np.arange(-13,10.01,.1); X,Y_=np.meshgrid(gx,gy,indexing='ij'); H=bed(X,np.maximum(Y_,-6.4)); d=np.abs(X-fcx(-6.4))-fhw(-6.4)
        fill=ss(-6.05,-6.9,Y_)*ss(1.5,.2,d); H=H*(1-fill)+np.maximum(H,fbz(-6.4)+.86+.10*fbm(np.stack([X,Y_,0*X],-1)*.9,3,9))*fill
        L=gaussian_filter(H,9,mode='nearest'); w=np.maximum(ss(3.45,5.2,np.abs(X)),ss(-6.2,-7.6,Y_))*ss(1.6,.2,Y_); _bv=(RI((gx,gy),w,bounds_error=False,fill_value=None),RI((gx,gy),fill,bounds_error=False,fill_value=None),RI((gx,gy),H,bounds_error=False,fill_value=None),RI((gx,gy),L,bounds_error=False,fill_value=None))
    q=np.stack([np.clip(x,-11,11),np.clip(y,-13,10)],-1); w,f,H,L=[g(q) for g in _bv]; b=np.where((f>0)|(y<-6.4),H,bed(x,y)); n=noise(np.stack([x*3.1,y*3.1,0*x],-1),4)*.012; return b*(1-w)+(L+n)*w
def closed(m,id,zb):
    v,f=m['v'],m['f']; per=np.concatenate([id[:,0],id[-1,1:],id[-2::-1,-1],id[0,-2:0:-1]]); k=len(per); o=len(v); b=v[per].copy(); b[:,2]=zb; c=v.mean(0)[None].copy();c[0,2]=zb; j=np.roll(np.arange(k),-1); i=np.arange(k); return M(np.concatenate([v,b,c]),np.concatenate([f,np.stack([per[i],o+i,o+j],1),np.stack([per[i],o+j,per[j]],1),np.stack([o+i,np.full(k,o+k),o+j],1)]))
objs=[] # (name, group, mesh, collide)
def add(name,grp,m,col=True): objs.append((name,grp,m,col))
ter,tid=terrain(-3.6,3.6,-7,4.5,.045); add('terrain_col','collision_only',closed(ter,tid,-2.2))
bz=lambda x,y: float(bed(np.array([x]),np.array([y]))[0])
# --- cliff: one continuous jointed rock face swept along a stepped profile (lip, ledge 1, ledge 2, pool)
def cliff():
    xs=np.arange(-4.3,2.05,.027); fall=ss(-2.12,-1.90,xs)*ss(.02,-.20,xs); right=ss(.0,.45,xs); left=ss(-2.0,-2.7,xs); L2=ss(-.62,-.92,xs)*ss(-2.35,-2.05,xs)
    top=LIP['z']-.13+ (1-fall)*(.16+.24*left-.16*right)+.10*np.sin(xs*2.7)*(1-fall); by=.16*right-.45*left-.45*ss(-2.9,-4.0,xs)
    Z1=2.24+.05*np.sin(xs*3.1); Z2=1.22+.05*np.sin(xs*4.3+1)
    rc=ss(-1.95,-1.70,xs)*ss(-.10,-.38,xs); rr=rc*ss(-1.42,-1.18,xs); prof=[(4.3+0*xs,top+.05),(3.35+by,top+.02),(2.90+by,top-.015),(2.84+by,top-.10),(2.82+by+.20*rc,top-.22),(2.80+by+.24*rc,Z1+.10),(2.72+by+.20*rc,Z1+.01),(2.50+by-.02*fall+.12*(1-fall)+.36*rr,Z1-.02),(2.43+by+.12*(1-fall)+.40*rr,Z1-.14),(2.34+by+.08*(1-fall)+.34*rr,Z2+.10),(2.28+by-.02*L2,Z2),(2.24+by-.36*L2,Z2-.03),(2.17+by-.32*L2,Z2-.15),(2.10+by-.26*L2,.55+0*xs),(2.02+by-.24*L2,.05+0*xs),(1.96+by-.24*L2,-.45+0*xs)]
    PY=np.stack([q[0] for q in prof],1);PZ=np.stack([q[1] for q in prof],1); mid=len(xs)//2; d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(PY[mid]),np.diff(PZ[mid])))]); t=np.arange(0,d[-1],.026); Yp=np.stack([np.interp(t,d,PY[i]) for i in range(len(xs))]);Zp=np.stack([np.interp(t,d,PZ[i]) for i in range(len(xs))])
    B=np.stack([np.repeat(xs[:,None],len(t),1),Yp,Zp],-1); T=np.gradient(B,axis=1); n=np.stack([0*Yp,T[...,2],-T[...,1]],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; n=np.where((n[...,1:2]>0),-n,n)
    for _ in range(3): n[:,1:-1]=(n[:,:-2]+2*n[:,1:-1]+n[:,2:])/4
    wp=B+np.stack([fbm(B*1.6+k*9,3,60+k) for k in range(3)],-1)*.16; wp[...,2]+=wp[...,0]*.10
    c1,e1=worley_id(wp*np.array([1.15,1.0,1.9]),11); c2,e2=worley_id(wp*np.array([2.7,2.4,4.3]),12); c3,e3=worley_id(wp*np.array([6.5,6.,10.]),13)
    damp=1-.55*fall[:,None]*(n[...,2]>.6); D=(c1[...,0]-.5)*.30*damp+(c2[...,0]-.5)*.115*damp+(c3[...,0]-.5)*.030-.075*(1-ss(.0,.10,e1))-.034*(1-ss(.0,.13,e2))-.010*(1-ss(0,.16,e3))+fbm(B*3.1,4,71)*.05+(ridged(B*7.,3,72)-.5)*.022
    tilt=((c1[...,1:2]-.5)*(B-np.floor(B*1.1)/1.1)[...,0:1])*.22; D=D+tilt[...,0]*damp; lipk=fall[:,None]*np.exp(-((Zp-top[:,None])/.10)**2); D=D*(1-.8*lipk); P=B+n*D[...,None]; P[...,0]+=(c1[...,2]-.5)*.05
    nx,nt=P.shape[:2]; bk=P.copy(); bk[...,1]=np.maximum(P[...,1]+.4,4.6); V=np.concatenate([P.reshape(-1,3),bk.reshape(-1,3)]); id=np.arange(nx*nt).reshape(nx,nt); q=np.stack([id[:-1,:-1],id[:-1,1:],id[1:,1:],id[1:,:-1]],-1).reshape(-1,4); f=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); o=nx*nt; per=np.concatenate([id[:,0],id[-1,1:],id[-2::-1,-1],id[0,-2:0:-1]]); j=np.roll(per,-1); side=np.concatenate([np.stack([per,j,j+o],1),np.stack([per,j+o,per+o],1)]); full=M(V,np.concatenate([f,f[:,::-1]+o,side])); 
    # orientation: front face should look towards -y
    vis=M(P.reshape(-1,3),f); nn=np.cross(vis['v'][f[:,1]]-vis['v'][f[:,0]],vis['v'][f[:,2]]-vis['v'][f[:,0]]); 
    if nn[:,1].sum()>0: vis['f']=f[:,::-1]
    return full,vis
_full,_vis=cliff(); add('cliff_col','collision_only',_full); add('cliff_face','cliff',_vis,False)
for i,(x,y,z,a,b,c) in enumerate([(-2.42,3.25,3.22,.46,.42,.34),(-2.95,3.05,2.95,.5,.5,.5),(.12,3.42,3.18,.30,.36,.30),(1.45,3.35,2.75,.55,.45,.42),(-3.65,1.95,1.05,.66,.6,.80),(-2.80,1.72,.58,.52,.46,.52),(.62,2.52,.34,.40,.34,.40),(-3.5,2.6,2.35,.55,.5,.5),(-2.35,2.05,.95,.36,.32,.36),(1.35,2.75,.75,.45,.40,.62)]): add(f'cap{i}','cliff',rock((x,y,z),(a,b,c),600+i,5,.62,11,.09,.18,smooth=.018,cut=(.68,.93)))
for i,(x,y,z,s_) in enumerate([(-1.34,2.93,3.06,.10),(-1.93,3.00,3.27,.29),(-.26,2.98,3.24,.25),(-1.02,2.20,1.36,.17),(-1.72,2.40,2.36,.17),(-.62,2.44,2.32,.13),(-1.28,1.72,.36,.27),(-.28,2.02,.32,.30),(-2.2,1.72,.40,.33),(-.85,1.98,.62,.20)]): add(f'ledge{i}','cliff',rock((x,y,z),(s_,s_*.85,s_*.75),640+i,4,.45,9,.10,.12,smooth=.02))
# --- stream stones
S=[(-.95,.12,.30),(-.42,-.02,.25),(.35,.02,.27),(-1.35,-.15,.38),(.78,-.28,.33),(-.12,-.42,.20),(-.62,-1.05,.24),(.30,-1.22,.17),(-.95,-1.75,.36),(.15,-2.25,.28),(-.42,-2.95,.22),(-1.42,-3.05,.40),(.42,-3.25,.34),(-.72,-3.75,.24),(-1.75,-4.25,.38),(-.2,-4.35,.36),(-1.15,-4.75,.26),(-1.9,-5.35,.34),(-.62,-5.45,.30),(1.18,-2.62,.42),(.98,-.95,.25),(-1.52,-.98,.40),(-2.5,.55,.42),(-2.85,1.05,.36),(-1.95,-2.35,.46),(.92,-3.9,.5)]
for i,(x,y,s) in enumerate(S):
    r=np.random.default_rng(i+50); f=r.uniform(.55,.8); add(f'stone{i}','stone',rock((x,y,bz(x,y)+s*f*.42),(s,s*r.uniform(.7,.95),s*f),200+i,5 if s>.3 else 4,r.uniform(.15,.6),10,.075,.05,smooth=.022,cut=(.66,.95)))
# princess seat: flat rock
add('seat','stone',rock((SEAT[0]+.12,SEAT[1]+.05,SEAT[2]-.36),(.52,.46,.34),77,5,.75,7,.06,.15,rz=.5,tilt=.04,smooth=.05,cut=(.8,.95)))
if os.path.exists(out+'/legs.pkl'):
    import pickle
    for i,m in enumerate(pickle.load(open(out+'/legs.pkl','rb'))): add(f'leg{i}','collision_only',m)
# pebbles large enough to matter for the flow
for i in range(150):
    y=rng.uniform(-5.4,1.9); x=(fcx(min(y,.4))+rng.uniform(-1.05,1.05)*fhw(min(y,.4))) if y<.4 else rng.uniform(-2.4,.8); s=rng.uniform(.05,.13); add(f'peb{i}','pebble',rock((x,y,bz(x,y)+s*.2),(s,s*rng.uniform(.7,1),s*rng.uniform(.45,.7)),400+i,3,.1,4,.07,0,smooth=.1))
# --- flume: wooden trough from the cliff to the wheel top
c=WHEEL['c']; f0=c+WT*2.75; f1=c+WT*.32; fz=FLUME_Z; ln=np.linalg.norm(f1-f0); mid=(f0+f1)/2; R=np.stack([WA,WT,[0,0,1]],1); fw=.21; tk=.03; sl=.035
Rf=R@rotm([1,0,0],sl); 
def fb(o,h): return boxm(np.array([mid[0],mid[1],fz])+Rf@np.array(o),h,Rf,.15,(1,8,1))
add('flume_floor','flume',fb((0,0,-tk),(fw+2*tk,ln/2,tk)));
for s in (-1,1): add(f'flume_side{s}','flume',fb((s*(fw+tk),0,.10),(tk,ln/2,.13)))
add('flume_gate','flume',fb((0,ln/2-.30,.14),(fw+2*tk,.03,.17)))
# boulders below the simulated reach: the brook disappears between them (not part of the collision field)
for i,(x,y,z,a_,b_,c_) in enumerate([(-2.95,4.20,3.12,.46,.40,.40),(-2.30,4.36,3.10,.50,.38,.42),(-1.66,4.22,3.02,.40,.26,.32),(-1.08,4.38,3.12,.42,.36,.42),(-.45,4.22,3.10,.38,.38,.38),(-1.95,5.10,3.25,.62,.45,.50),(-.75,5.20,3.22,.58,.45,.48)]): add(f'top{i}','stone',rock((x,y,z),(a_,b_,c_),840+i,5,.35,10,.075,.10,smooth=.022,cut=(.66,.95)),False) # bank behind the spring, outside the simulated box
for i,(x,y,z,a_,b_,c_) in enumerate([(-2.35,-6.05,-.10,.62,.50,.62),(-1.38,-6.28,-.22,.66,.52,.60),(-.42,-6.10,-.14,.58,.48,.60),(-1.95,-6.95,-.05,.60,.55,.55),(-.85,-6.95,-.08,.62,.50,.58),(.25,-6.55,.10,.42,.40,.42)]): add(f'end{i}','stone',rock((x,y,z),(a_,b_,c_),820+i,5,.35,10,.075,.10,smooth=.022,cut=(.66,.95)),False)
col=[o for o in objs if o[3]]; write_tri(out+'/collision.tri',[o[2] for o in col])
np.savez_compressed(out+'/world.npz',names=np.array([o[0] for o in objs]),groups=np.array([o[1] for o in objs]),**{f'v{i}':o[2]['v'].astype('f4') for i,o in enumerate(objs)},**{f'f{i}':o[2]['f'].astype('i4') for i,o in enumerate(objs)})
fe=np.array([mid[0],mid[1],fz])+Rf@np.array([-fw+.01,ln/2-.36,.005]); fd=-(Rf[:,1])
w=WHEEL
cfg=f"""domain {' '.join(map(str,DOMAIN))}
wheel {c[0]} {c[1]} {c[2]} {WA[0]} {WA[1]} {WA[2]} {w['R']} {w['Ri']} {w['W']} {w['th']} {w['n']} {w['tilt']}
emit {LIP['x0']+.1} 3.95 {LIP['z']-.02} 1 0 0 0 -1 0 {LIP['x1']-LIP['x0']-.2} 0.16 1.15
emit {fe[0]} {fe[1]} {fe[2]} {WA[0]} {WA[1]} {WA[2]} {fd[0]} {fd[1]} {fd[2]} {2*fw-.02} 0.13 1.05
fill -3.2 3.2 -0.10 2.6 -0.2 0.46 0
fill -3.2 3.2 -2.9 -0.10 -0.1 0.20 0.05
fill -3.2 3.2 -4.9 -2.9 -0.6 0.02 0.12
"""
open(out+'/scene.cfg','w').write(cfg); print('objects',len(objs),'tris',sum(len(o[2]['f']) for o in objs)); print(cfg)
