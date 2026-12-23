"""自区画の確認描画: 1回の組立で複数の画角を撮る(待ち行列の節約)。
 shots.py --only farshore --res 960x540 --spp 12 名:画角名 | 名:x,y,z:x,y,z:fov[:露出[:解像度]] ..."""
import argparse,sys,os,time,fcntl,numpy as np
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument
A('views',nargs='+');A('--only',default='town');A('--res',default='960x540');A('--spp',type=int,default=12);A('--exp',type=float,default=.8);A('--day',action='store_true');A('--fine',action='store_true');A('--depth',type=int,default=5);a=ap.parse_args()
import threading,queue   # 共有の2枠に従う: 両方の錠を先着順で待ち、先に取れた方だけを使う(もう一方は取れ次第すぐ返す)
_q=queue.Queue();_got=threading.Event();_mx=threading.Lock();tw=time.time()
def _wait(i):
    f=open(f'/tmp/harbor_render_{i}.lock','w');fcntl.flock(f,fcntl.LOCK_EX)
    with _mx:
        if _got.is_set(): f.close();return
        _got.set()
    _q.put(f)
for i in range(2): threading.Thread(target=_wait,args=(i,),daemon=True).start()
lk=_q.get();print('待ち',round(time.time()-tw),'s',flush=True)
t0=time.time()
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS,integ,cameras
from render import post
import cv2
day=np.ones((8,16,3),np.float32)*np.array([.75,.86,1.05],np.float32) if a.day else None
if day is not None: day[:3]*=1.6
s=AS.Asm(a.only.split(','),sky=day,fine=a.fine);O=(.35,-5.3,35.95)
for v in a.views:
    q=v.split(':');n=q[0]
    if q[1] in cameras.CAM: c=cameras.CAM[q[1]];o,t,fov,ex=c['o'],c['t'],c['fov'],float(q[2]) if len(q)>2 else a.exp
    else: o=O if q[1]=='O' else [float(x) for x in q[1].split(',')];t=[float(x) for x in q[2].split(',')];fov=float(q[3]);ex=float(q[4]) if len(q)>4 and q[4] else a.exp
    w,h=map(int,(q[5] if len(q)>5 else q[3] if q[1] in cameras.CAM and len(q)>3 else a.res).split('x'));t1=time.time();r=integ.render(s.scene,s.sensor(o,t,fov,w,h),fov,w,h,a.spp,max_depth=a.depth,clamp=30.,lanes=5_000_000);x=post.denoise(r);e=post.grade(post.bloom(x*ex,.05),1.);cv2.imwrite(f'{R}/wip/town/{n}.png',e[...,::-1]);print(n,f'{time.time()-t1:.0f}s',flush=True)
print('計',round(time.time()-t0),'s',flush=True)
