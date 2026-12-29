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
    back=3.05*ss(2.75,3.45,y+n1*.35-.25*ss(1.2,2.4,x))*(1-.15*ss(-2,-4.5,x))+n1*.12*ss(3,4,y); up=np.where(y>3.2,1,0)
    chn=np.maximum(np.abs(x-(LIP['x0']+LIP['x1'])/2)-(LIP['x1']-LIP['x0'])/2,0); chan=3.08+.5*ss(0,.4,chn)
    h=np.maximum(h,back); h=np.where((y>2.9)&(chn<.5),np.minimum(h,chan),h)+.30*ss(3.3,5.5,y)*(chn>.3)
    return h
def terrain(x0,x1,y0,y1,s,zb=-2.2):
    xs=np.arange(x0,x1+1e-6,s);ys=np.arange(y0,y1+1e-6,s); X,Yy=np.meshgrid(xs,ys,indexing='ij'); Z=bed(X,Yy); nx,ny=X.shape; v=np.stack([X,Yy,Z],-1).reshape(-1,3); id=np.arange(nx*ny).reshape(nx,ny); q=np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,4); return M(v,np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])),id
def closed(m,id,zb):
    v,f=m['v'],m['f']; per=np.concatenate([id[:,0],id[-1,1:],id[-2::-1,-1],id[0,-2:0:-1]]); k=len(per); o=len(v); b=v[per].copy(); b[:,2]=zb; c=v.mean(0)[None].copy();c[0,2]=zb; j=np.roll(np.arange(k),-1); i=np.arange(k); return M(np.concatenate([v,b,c]),np.concatenate([f,np.stack([per[i],o+i,o+j],1),np.stack([per[i],o+j,per[j]],1),np.stack([o+i,np.full(k,o+k),o+j],1)]))
objs=[] # (name, group, mesh, collide)
def add(name,grp,m,col=True): objs.append((name,grp,m,col))
ter,tid=terrain(-3.6,3.6,-7,4.5,.05); add('terrain_col','collision_only',closed(ter,tid,-2.2))
bz=lambda x,y: float(bed(np.array([x]),np.array([y]))[0])
# --- cliff: stacked ledges. (x,y,z, sx,sy,sz, box, strata)
L=[(-1.05,3.35,2.62,1.15,.62,.50,.85,.5),(-2.65,3.15,2.45,.75,.70,.85,.7,.5),(-1.45,2.88,1.75,.80,.55,.52,.8,.5),(-.45,3.05,1.75,.62,.50,.60,.75,.5),(-1.75,2.45,.85,.60,.55,.42,.8,.5),(-.55,2.88,.60,.95,.50,.72,.75,.5),(-2.75,2.60,1.05,.72,.75,.85,.7,.5),(-2.95,1.75,.65,.55,.60,.55,.6,.4),(.42,3.12,1.35,.62,.62,1.00,.75,.5),(1.15,3.20,.85,.60,.55,.95,.7,.5),(.45,2.55,.45,.50,.45,.50,.6,.4),(-3.5,3.3,1.6,.8,.9,1.5,.7,.5),(.62,3.55,2.35,.55,.50,.62,.7,.5)]
for i,(x,y,z,a,b,c,bx,st) in enumerate(L): add(f'cliff{i}','cliff',rock((x,y,z),(a,b,c),100+i,5,bx,10,.09,st*.5,rz=rng.uniform(-.28,.28),tilt=.09,smooth=.02,cut=(.72,.92)))
# splitters on the lip and small ledge stones
for i,(x,y,z,s) in enumerate([(-1.22,3.02,3.18,.17),(-.62,2.98,3.16,.12),(-1.95,3.05,3.35,.30),(-.27,3.10,3.32,.22),(-1.02,2.42,1.30,.20),(-1.95,2.62,2.28,.24),(-.95,2.62,2.22,.16),(-1.15,2.05,.42,.30),(-.25,2.18,.35,.34),(-2.3,1.95,.45,.36)]): add(f'ledge{i}','cliff',rock((x,y,z),(s,s*.85,s*.75),140+i,4,.35,8,.10,.2))
# --- stream stones
S=[(-.95,.12,.30),(-.42,-.02,.25),(.35,.02,.27),(-1.35,-.15,.38),(.78,-.28,.33),(-.12,-.42,.20),(-.62,-1.05,.24),(.30,-1.22,.17),(-.95,-1.75,.36),(.15,-2.25,.28),(-.42,-2.95,.22),(-1.42,-3.05,.40),(.42,-3.25,.34),(-.72,-3.75,.24),(-1.75,-4.25,.38),(-.2,-4.35,.36),(-1.15,-4.75,.26),(-1.9,-5.35,.34),(-.62,-5.45,.30),(1.18,-2.62,.42),(.98,-.95,.25),(-1.52,-.98,.40),(-2.5,.55,.42),(-2.85,1.05,.36),(-1.95,-2.35,.46),(.92,-3.9,.5)]
for i,(x,y,s) in enumerate(S):
    r=np.random.default_rng(i+50); f=r.uniform(.55,.8); add(f'stone{i}','stone',rock((x,y,bz(x,y)+s*f*.42),(s,s*r.uniform(.7,.95),s*f),200+i,5 if s>.3 else 4,r.uniform(0,.35),7,.09,0,smooth=.05,cut=(.7,.95)))
# princess seat: flat rock
add('seat','stone',rock((SEAT[0]+.12,SEAT[1]+.05,SEAT[2]-.36),(.52,.46,.34),77,5,.75,7,.06,.15,rz=.5,tilt=.04,smooth=.05,cut=(.8,.95)))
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
