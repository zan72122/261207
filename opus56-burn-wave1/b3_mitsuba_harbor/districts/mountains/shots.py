"""自区画の確認描画(1回の組立で複数画角)。 shots.py [--only mountains] 名:方位,仰角,fov[:露出[:WxH[:spp]]] | 名:full|aerial | 名:x,y,z>x,y,z>fov"""
import argparse,sys,os,time,fcntl,inspect,numpy as np
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument
A('views',nargs='+');A('--only',default='mountains');A('--res',default='960x540');A('--spp',type=int,default=12);A('--exp',type=float,default=1.);A('--fine',action='store_true');a=ap.parse_args()
import threading,queue   # 共有の2枠に従う: 両方の錠を先着順の待ち行列で待ち、先に取れた方だけを使う(もう一方は取れ次第すぐ返す)
_q=queue.Queue();_got=threading.Event();_mx=threading.Lock();tw=time.time()
def _wait(i):
    f=open(f'/tmp/harbor_render_{i}.lock','w');fcntl.flock(f,fcntl.LOCK_EX)
    with _mx:
        if _got.is_set(): f.close();return
        _got.set()
    _q.put(f)
for i in range(2): threading.Thread(target=_wait,args=(i,),daemon=True).start()
lk=_q.get()
t0=time.time();print('待ち',round(t0-tw),'s',flush=True)
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS,integ,cameras
from render import post
import cv2
s=AS.Asm(a.only.split(','),fine=a.fine);O=(.35,-5.3,35.95)
for v in a.views:
    q=v.split(':');n=q[0];g=q[1];ex=float(q[2]) if len(q)>2 and q[2] else a.exp;w,h=map(int,(q[3] if len(q)>3 and q[3] else a.res).split('x'));spp=int(q[4]) if len(q)>4 else a.spp
    if g in cameras.CAM: c=cameras.CAM[g];o,t,fov=c['o'],c['t'],c['fov']
    elif '>' in g: o,t,fov=g.split('>');o=[float(x) for x in o.split(',')];t=[float(x) for x in t.split(',')];fov=float(fov)
    else: az,el,fov=[float(x) for x in g.split(',')];p,e=np.radians(az),np.radians(el);o=O;t=[O[0]+1000*np.sin(p),O[1]+1000*np.cos(p),O[2]+1000*np.tan(e)]
    t1=time.time();r=integ.render(s.scene,s.sensor(o,t,fov,w,h),fov,w,h,spp,max_depth=5,clamp=30.,lanes=5_000_000,groups=s.groups)
    x=post.mix(r);im=post.grade(post.bloom(x*ex,.05),1.);cv2.imwrite(f'{R}/wip/mountains/{n}.png',im[...,::-1]);print(n,f'{time.time()-t1:.0f}s 平均{x.mean():.3f}',flush=True)
print('計',round(time.time()-t0),'s',flush=True)
