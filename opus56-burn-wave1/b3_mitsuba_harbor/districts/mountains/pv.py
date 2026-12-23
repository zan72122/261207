"""(harbor/pv.py の写しに画面外の木立の間引きを足したもの) 軽い形状プレビュー(C++ラスタの流用、数秒)。Mitsuba の順番待ちを避けて浮き・貫通・裏返り・配置を確かめる用。
pv.py 出力.png --o x,y,z --t x,y,z --fov 40 [--res 1200x700] [--only harbor,town] [--proto harbor_ship:ship1 --az --el]"""
import sys,os,argparse;H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));sys.path[:0]=[R,H]
import numpy as np,cv2
from core import native as nt, out as O, okl, mats as BM, cameras as C, ground as GR
from core.mb import xf
ap=argparse.ArgumentParser();A=ap.add_argument;A('--nogrove',action='store_true');A('out');A('--o');A('--t');A('--fov',type=float,default=40.);A('--res',default='1200x700');A('--only',default='harbor');A('--cam',default='');A('--proto',default='');A('--az',type=float,default=30);A('--el',type=float,default=12);A('--zoom',type=float,default=1.);A('--look',default='');A('--ground',type=int,default=1);a=ap.parse_args();W,Hh=map(int,a.res.split('x'));SS=2;w,h=W*SS,Hh*SS
import importlib.util
M=dict(BM.MATS)
for n in('princess','street','town','harbor','farshore','mountains'):
    f=f'{R}/districts/{n}/mats.py'
    if os.path.exists(f): q=importlib.util.spec_from_file_location('m_'+n,f);z=importlib.util.module_from_spec(q);q.loader.exec_module(z);M.update(getattr(z,'MATS',{}))
col={k:np.clip(np.array(okl.lch(*v['a'])),0,None) for k,v in M.items()};parts=[]
def add(m,X=None,c=None):
    if len(m['F']): V=m['V'] if X is None else xf(m['V'],np.asarray(X,float));C_=np.array([col.get(q,[.5,.5,.5]) for q in m['mats']])[m['M']] if c is None else np.tile(c,(len(m['F']),1));parts.append((V.astype(np.float32),m['F'].astype(np.int64)if X is None or np.linalg.det(np.asarray(X)[:3,:3])>0 else m['F'][:,::-1].astype(np.int64),C_.astype(np.float32)))
def lights(L,X=None):
    for l in L:
        if l['kind']=='mesh': hue={'lantern_red':[4,.3,.2],'lantern_green':[.3,4,.8],'lantern_blue':[.4,.8,4]}.get(l['spd'],[4,2.6,1.]);V=l['V'] if X is None else xf(l['V'],np.asarray(X,float));parts.append((V.astype(np.float32),l['F'].astype(np.int64),np.tile(np.array(hue,np.float32),(len(l['F']),1))))
if a.proto:
    dn,pn=a.proto.split(':');p=O.load(dn)['protos'][pn];add(p['mesh']);lights(p['lights']);[add(dict(m,mats=['ice'],M=np.zeros(len(m['F']),int)),c=[.6,.8,1.]) for m in p['special'].values()];V=p['mesh']['V'];lo,hi=V.min(0),V.max(0);c=(lo+hi)/2 if not a.look else np.array([float(x) for x in a.look.split(',')]);r=np.linalg.norm(hi-lo)/2/a.zoom;D=r/np.tan(np.radians(a.fov/2))*1.05;az,el=np.radians(a.az),np.radians(a.el);o=c+D*np.array([np.sin(az)*np.cos(el),-np.cos(az)*np.cos(el),np.sin(el)]);t=c
else:
    if a.cam: q=C.CAM[a.cam];o,t,a.fov=np.array(q['o'],float),np.array(q['t'],float),q['fov']
    else: o,t=[np.array([float(x) for x in s.split(',')]) for s in(a.o,a.t)]
    cu=[];de=[];fw=(t-o)/np.linalg.norm(t-o)
    for n in a.only.split(','):
        d=O.load(n);[add(m) for m in d['meshes'].values()];lights(d['lights'])
        for g,m in d['special'].values(): add(dict(m,mats=['x'],M=np.zeros(len(m['F']),int)),c=[.10,.20,.27] if g=='water' else [.55,.75,.85])
        for k,I in d['inst'].items():
            for X,_,lit in I:
                v=np.asarray(X,float)[:3,3]-o;l=np.linalg.norm(v)
                if v@fw<l*np.cos(np.radians(min(a.fov*.62+3,89))) or a.nogrove and 'grove' in k and k!='grove_single': continue   # 画面の外の木立は読まない
                add(d['protos'][k]['mesh'],X);lit>0 and lights(d['protos'][k]['lights'],X)
    if a.ground: [add(g) for g in GR.build(cu,de,False)]
f=t-o;f/=np.linalg.norm(f);rr=np.cross(f,[0,0,1.]);rr/=np.linalg.norm(rr);u=np.cross(rr,f);k=w/2/np.tan(np.radians(a.fov/2))
PV=[];PF=[];PC=[];NN=[];n0=0
for V,F,c in parts:
    q=V-o;z=q@f;ok=z>.3;zz=np.maximum(z,.3);P=np.stack([w/2+q@rr/zz*k,h/2+q@u/zz*k,1000./zz],-1);G=F[ok[F].all(1)]
    if not len(G): continue
    b=P[G];vis=(b[...,0].max(1)>0)&(b[...,0].min(1)<w)&(b[...,1].max(1)>0)&(b[...,1].min(1)<h);cc=c[ok[F].all(1)][vis];G=G[vis]
    if not len(G): continue
    nn=np.cross(V[G[:,1]]-V[G[:,0]],V[G[:,2]]-V[G[:,0]]);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12;vd=V[G[:,0]]-o;back=(nn*vd).sum(1)>0;s=np.where(back,-1,1)[:,None];nn=nn*s
    sh=.30+.55*np.clip(nn@np.array([-.45,-.5,.74]),0,1)+.25*(nn[:,2]*.5+.5);cc=np.where(cc.max(1,keepdims=True)>1.,cc,cc*sh[:,None]*np.where(back,np.array([1.25,.6,1.25])[:,None],1.).T if False else cc*sh[:,None]);w_,inv=np.unique(G,return_inverse=True);PV.append(P[w_]);PF.append(inv.reshape(-1,3)+n0);n0+=len(w_);PC.append(cc)
V=np.concatenate(PV).astype(np.float32);F=np.concatenate(PF);Cc=np.concatenate(PC);e=V[F];flip=np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0])[:,2]<0;F[flip]=F[flip][:,::-1]
Z,_,ID=nt.raster_top(V,F.astype(np.uint32),0.,0.,1.,w,h);im=np.where((ID>=0)[...,None],Cc[np.maximum(ID,0)],np.array([.35,.5,.75]));im=im[::-1];im=im.reshape(Hh,SS,W,SS,3).mean((1,3));im=np.clip(im,0,1)**(1/2.2);cv2.imwrite(a.out,(im[...,::-1]*255).astype(np.uint8));print(a.out,len(F))
