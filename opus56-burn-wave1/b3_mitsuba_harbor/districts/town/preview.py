"""形の即時確認用の簡易描画(z バッファ、平行光+灯りの色)。Mitsuba の順番待ちを避け、配置・浮き・貫通・画面構成だけを見る。
 preview.py --cam full --only town,street --out wip/town/p.png   /  --o x,y,z --t x,y,z --fov 50"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np, argparse, time, cv2
from core import out as O, mats as BM, okl, native as nt, cameras, ground
from core.mb import xf
ap=argparse.ArgumentParser();A=ap.add_argument;A('--cam',default='full');A('--o');A('--t');A('--fov',type=float);A('--only',default='town');A('--res',default='1280x720');A('--out',default='wip/town/p.png');A('--minpx',type=float,default=1.5);A('--no-ground',action='store_true');a=ap.parse_args();W,H=map(int,a.res.split('x'));t0=time.time()
if a.o: o,t,fov=[np.array([float(x) for x in v.split(',')]) for v in(a.o,a.t)]+[a.fov or 50.]
else: c=cameras.CAM[a.cam];o,t,fov=np.array(c['o'],float),np.array(c['t'],float),a.fov or c['fov']
f=t-o;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1.]);r/=np.linalg.norm(r);u=np.cross(r,f);k=W/2/np.tan(np.radians(fov/2));M_=dict(BM.MATS)
for n_ in('princess','street','town','harbor','farshore','mountains'):
    g_=f'{O.ROOT}/districts/{n_}/mats.py'
    if os.path.exists(g_): e_={'__file__':g_};exec(open(g_).read(),e_);M_.update(e_.get('MATS',{}))
col={n:np.array(okl.lch(*m['a']),float) for n,m in M_.items()};lin={}
Zb=np.full((H,W),0.,np.float32);C=np.tile(np.array([.30,.42,.60]),(H,W,1));sun=np.array([-.45,-.35,.82]);sun/=np.linalg.norm(sun)
buf=[];nb=0;tot=0
def flush():
    global buf,nb,Zb,C
    if not buf: return
    V=np.concatenate([b[0] for b in buf]);off=np.cumsum([0]+[len(b[0]) for b in buf[:-1]]);F=np.concatenate([b[1]+q for b,q in zip(buf,off)]);K=np.concatenate([b[2] for b in buf]);buf=[];nb=0
    q=V-o;z=q@f;ok=(z[F]>.25).all(1);F=F[ok];K=K[ok];P=np.stack([W/2+q@r/np.maximum(z,1e-3)*k,H/2+q@u/np.maximum(z,1e-3)*k,1000/np.maximum(z,1e-3)],-1);x=P[F][:,:,0];y=P[F][:,:,1];ok=(x.max(1)>0)&(x.min(1)<W)&(y.max(1)>0)&(y.min(1)<H);F=F[ok];K=K[ok]
    if len(F)==0: return
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;vd=V[F[:,0]]-o;back=(n*vd).sum(1)>0;n2=np.where(back[:,None],-n,n);sh=.42+.30*n2[:,2].clip(-.5,1)+.45*(n2@sun).clip(0,1);cc=np.where(K[:,3:4]>0,K[:,:3],K[:,:3]*sh[:,None])
    P=P.clip(-3000,W+3000);Z,_,I=nt.raster_top(P.astype(np.float32),F.astype(np.uint32),0.,0.,1.,W,H);Z=np.asarray(Z);I=np.asarray(I);m=(I>=0)&(Z>Zb);Zb[m]=Z[m];C[m]=cc[I[m]]
def add(V,F,K):
    global nb,tot
    buf.append((V,F.astype(np.int64),K));nb+=len(F);tot+=len(F)
    if nb>2500000: flush()
def cols(m):
    L=np.array([np.append(col.get(n,(.5,.5,.5)),0) for n in m['mats']]);return L[m['M']]
D=[O.load(n) for n in a.only.split(',') if os.path.exists(f'{O.BUILD}/{n}.pkl')]
if not a.no_ground:
    for g in ground.build([c for d in D for c in d['cuts']],[c for d in D for c in d['delta']]): add(g['V'].astype(float),g['F'],np.tile([.80,.86,.95,0],(len(g['F']),1)))
for d in D:
    for n,m in d['meshes'].items():
        if len(m['F']): add(m['V'].astype(float),m['F'],cols(m))
    for n,(g,m) in d['special'].items():
        if g!='water': add(m['V'].astype(float),m['F'],np.tile([.7,.8,.95,0],(len(m['F']),1)))
    for n,p in d['protos'].items():
        m=p['mesh']
        if len(m['F'])==0: continue
        c=(m['V'].min(0)+m['V'].max(0))/2;R=np.linalg.norm(m['V'].max(0)-m['V'].min(0))/2;K=cols(m)
        for M,s,l in d['inst'].get(n,[]):
            M=M.astype(float);q=xf(c[None],M)[0]-o;z=q@f;RR=R*np.cbrt(abs(np.linalg.det(M[:3,:3])))
            if z<-RR or abs(q@r)>(z+RR)*W/2/k*1.05+RR*1.5 or abs(q@u)>(z+RR)*H/2/k*1.05+RR*1.5 or RR/max(z,1)*k<a.minpx: continue
            add(xf(m['V'],M),m['F'],K)
            for li in p['lights']:
                if li['kind']=='mesh' and s%3: add(xf(li['V'],M),li['F'],np.tile([1.,.80,.42,1],(len(li['F']),1)))
    for li in d['lights']:
        if li['kind']=='mesh': cc=dict(lantern_red=(1,.3,.2),lantern_blue=(.4,.55,1),lantern_green=(.4,1,.5),stained_blue=(.35,.5,1)).get(li['spd'],(1.,.80,.42));add(li['V'].astype(float),li['F'],np.tile([*cc,1],(len(li['F']),1)))
flush();w=(C[...,:]).clip(0,1)[::-1];cv2.imwrite(a.out,(w[...,::-1]**(1/1.6)*255).astype(np.uint8));print(a.out,'三角',round(tot/1e6,1),'M',round(time.time()-t0,1),'s')
