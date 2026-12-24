"""早見: ラスタライズだけの形確認(描画器を使わず数秒)。pv.py out.png (--cam 名 | --o x,y,z --t x,y,z --fov) [--solo proto] [--res WxH] [--only a,b]"""
import sys,os;R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,R)
import numpy as np, argparse, cv2
from core import out as O, mats as BM, native as nt, cameras as C, okl, terrain as T, ground
O.BUILD=os.environ.get('STREET_BUILD',O.BUILD)   # 試し書きの置き場
import importlib.util
ap=argparse.ArgumentParser();A=ap.add_argument;A('out');A('--cam',default='full');A('--o');A('--t');A('--fov',type=float);A('--res',default='1280x720');A('--only',default='street');A('--solo');A('--ground',type=int,default=1);A('--light',default='.5,-.6,.75');a=ap.parse_args();w,h=map(int,a.res.split('x'))
if a.o: o,t,fov=[np.array([float(x) for x in v.split(',')]) for v in(a.o,a.t)]+[a.fov or 50.]
else: c=C.CAM[a.cam];o,t,fov=np.array(c['o'],float),np.array(c['t'],float),a.fov or c['fov']
f=t-o;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1.]);r/=np.linalg.norm(r);u=np.cross(r,f);K=w/2/np.tan(np.radians(fov/2));M=dict(BM.MATS)
for n in a.only.split(','):
    p=f'{R}/districts/{n}/mats.py'
    if os.path.exists(p): s=importlib.util.spec_from_file_location('m',p);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);M.update(m.MATS)
VV=[];FF=[];CC=[];NN=[];n0=0
def add(m,X=None,col=None):
    global n0
    V=m['V'].astype(float);V=V if X is None else V@X[:3,:3].T+X[:3,3];q=V-o;z=q@f;F=m['F'].astype(np.int64);F=F[:,::-1] if X is not None and np.linalg.det(X[:3,:3])<0 else F;k=(z[F]>.05).all(1);
    if not k.any(): return
    zz=np.maximum(z,.05);P=np.stack([w/2+q@r/zz*K,h/2-q@u/zz*K,1/zz],-1);F=F[k];S=P[F];b=(S[...,0].max(1)>0)&(S[...,0].min(1)<w)&(S[...,1].max(1)>0)&(S[...,1].min(1)<h);F=F[b]
    if not len(F): return
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    cc=np.tile(col,(len(F),1)) if col is not None else np.array([okl.lch(*M[x]['a']) if x in M else (1,0,1) for x in m['mats']])[m['M'][k][b]]*(.85+.3*m['R'][k][b][:,None])
    VV.append(P);FF.append(F+n0);n0+=len(P);CC.append(cc);NN.append(n)
def lights(L,X=None):
    for l in L:
        c=np.array([1.6,1.0,.45])*min(1.5,.6+l['L']/60)
        if l['kind']=='mesh': add(l,X,c)
        else:
            from core.mb import MB;m=MB(1);m.sphere(l['c'],l['r'],'snow',10,7);add(m.build(),X,c)
for n in a.only.split(','):
    d=O.load(n)
    if a.solo:
        p=d['protos'].get(a.solo);p=p or dict(mesh=d['meshes'][a.solo],lights=[],special={});add(p['mesh']);lights(p['lights']);[add(g,None,np.array([.45,.7,.9])) for g in p['special'].values()];continue
    [add(m) for m in d['meshes'].values()];lights(d['lights']);[add(m,None,np.array([.45,.7,.9])) for _,m in d['special'].values()]
    for k,p in d['protos'].items():
        for X,_,_ in d['inst'].get(k,[]): X=np.asarray(X,float);add(p['mesh'],X);lights(p['lights'],X);[add(g,X,np.array([.45,.7,.9])) for g in p['special'].values()]
if a.ground and not a.solo:
    d=[O.load(n) for n in a.only.split(',')]
    for g in ground.build([c for q in d for c in q['cuts']],[c for q in d for c in q['delta']]): add(g)
V=np.concatenate(VV);F=np.concatenate(FF);C_=np.concatenate(CC);N=np.concatenate(NN);k=(np.abs(V[:,:2])<1e6).all(1);Z,_,ID=nt.raster_top(np.clip(V,-3e4,3e4)*[1,1,1000],F,0.,0.,1.,w,h)
L=np.array([float(x) for x in a.light.split(',')]);L/=np.linalg.norm(L);hit=ID>=0;i=np.maximum(ID,0);nn=N[i];vd=np.stack(np.broadcast_arrays(*((np.arange(w)[None]-w/2)/K*r[q]-(np.arange(h)[:,None]-h/2)/K*u[q]+f[q] for q in range(3))),-1);back=(nn*vd).sum(-1)>0;s=.35+.65*np.clip((nn*L).sum(-1),0,1)+.12*nn[...,2];img=np.where(hit[...,None],C_[i]*s[...,None],np.array([.45,.5,.62]));img=np.where((hit&back)[...,None],img*np.array([1.,.35,.35]),img)
cv2.imwrite(a.out,(np.clip(img,0,1)**(1/2.2)*255).astype(np.uint8)[...,::-1]);print(a.out,len(F))
