"""区画 princess(Ring 0)。 python build.py [段階...]  段階: all | head | skirt | cape | tracks …(指定した段だけ作り直し、他は build/princess_*.npz を再利用)"""
import sys,os,time;D_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(D_)),D_]
import numpy as np, pickle
from core.mb import *
from core import out as O
import body as B, face as FC, sc
from body import A,W0,H
C=O.BUILD;t0=time.time();redo=set(sys.argv[1:]);log=lambda *a:print(f'[{time.time()-t0:5.1f}s]',*a,flush=True)
def cached(name,fn):
    f=f'{C}/princess_{name}.cache'
    if name in redo or 'all' in redo or not os.path.exists(f):
        r=fn();pickle.dump(r,open(f+'.tmp','wb'),4);os.replace(f+'.tmp',f);log('計算',name);return r
    return pickle.load(open(f,'rb'))
def world(m): m=m.build() if hasattr(m,'build') else m;return dict(m,V=(m['V']+W0[:3,3]).astype(np.float32))
GAZE=A(-.56,-1.50,1.165)      # 注視点(模型座標): 手灯りの先、カメラのすぐ脇
def do_head():
    mb=MB(1);Hi=np.linalg.inv(H);NS=sc.Sculpt();NS.cap(B.NECK0,A(0,-.012,1.110),.0365,.0330);NS.ell(A(0,.008,.985),(.092,.060,.050),.03);nk=lambda P:NS(P,H)
    V,F,N=FC.head_skin(.00115,nk);m,R=FC.skin_faces(V,F);Vw=xf(V,H);k=Vw[F].mean(1)[:,2]>1.000;FC.addmat(mb,Vw,F[k][:,::-1],nrm(N@np.linalg.inv(H[:3,:3])),m[k],R[k]);tg=xf(GAZE,Hi);log('注視点(頭部局所)',tg.round(3))
    for s in(1,-1): FC.eyeball(mb,s,tg,H)
    rng=np.random.default_rng(3);FC.lashes(mb,H,rng);FC.brows(mb,H,rng);return mb.build()
def do_hands():
    mb=MB(2)
    for ps,M in((B.GRIP,B.FRR),(B.PINCH,B.FRL)): S,n=B.hand(ps);B.hand_mesh(mb,S,n,M)
    B.arms(mb);B.boots(mb);B.bodice(mb);return mb.build()
def do_hair(): import hair;mb=MB(3);hair.build(mb);return mb.build()
if __name__=='__main__':
    o=O.Out('princess');import dress as DR
    skirt=cached('skirt',lambda:B.skirt()[0]);capeX=cached('cape',lambda:DR.cape(skirt));log('布')
    if 'stage' in redo:
        for n,f in(('head',do_head),('hands',do_hands),('hair',do_hair)):
            if n in redo: cached(n,f)
        sys.exit()
    for n,f in(('head',do_head),('hands',do_hands),('hair',do_hair)): o.mesh(n,world(cached(n,f)))
    mb=MB(4);DR.dress_mesh(mb,skirt);o.mesh('dress',world(mb));log('ドレス')
    mb=MB(5);br,_=DR.cape_mesh(mb,capeX);DR.brooch(mb,o,br);o.mesh('cape',world(mb));log('ケープ')
    mb=MB(6);DR.tiara(mb,o);DR.lantern(mb,o)
    for s in(1,-1): FC.catchlight(mb,s,xf(GAZE,np.linalg.inv(H)),H)
    o.mesh('props',world(mb))
    for k,(g,m) in list(o.d['special'].items()): o.d['special'][k]=(g,world(m))
    for l in o.d['lights']: l['V']=(l['V']+W0[:3,3]).astype(np.float32)
    try:
        import tracks;zf=tracks.add(o,cached,log)
    except ImportError: zf=None
    def do_fox(): import fox;mb=MB(7);fox.build(mb);return mb.build()
    from tracks import FOX;m=cached('fox',do_fox);z=float(zf(*FOX));o.mesh('fox',dict(m,V=(xf(m['V'],trans(FOX[0],FOX[1],z-.004)@rotz(8)@rotx(-np.degrees(np.arctan(B.SLOPE))))).astype(np.float32),N=(m['N']@(rotz(8)@rotx(-np.degrees(np.arctan(B.SLOPE))))[:3,:3].T).astype(np.float32)))
    o.save();log({k:len(m['F']) for k,m in o.d['meshes'].items()})
