"""1回の読込で複数の視点を描く。shots.py [--only a,b] 名前:ox,oy,oz:tx,ty,tz:fov:exp:WxH:spp ... （名前だけの指定は cameras.CAM）"""
import sys,os,time,fcntl;H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));sys.path[:0]=[R,H]
import numpy as np,cv2
a=sys.argv[1:];only='harbor'
if a[0]=='--only': only=a[1];a=a[2:]
lk=None;t0=time.time()
if os.environ.get('SLOT'): lk=open(f"/tmp/harbor_render_{os.environ['SLOT']}.lock",'w');fcntl.flock(lk,fcntl.LOCK_EX)   # 順番待ち(先着順)
while lk is None:
    for i in(0,1):
        f=open(f'/tmp/harbor_render_{i}.lock','w')
        try: fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);lk=f;break
        except BlockingIOError: f.close()
    else: time.sleep(.1)
print('待ち',round(time.time()-t0),'s',flush=True)
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS, integ, cameras as C
from render import post
s=AS.Asm(only.split(','),fine=False)
for q in a:
    p=q.split(':');n=p[0]
    if ',' not in (p[1] if len(p)>1 else ''): c=C.CAM[n];o,t,fov=c['o'],c['t'],c['fov'];e=float(p[1]) if len(p)>1 else 1.;w,h=map(int,(p[2] if len(p)>2 else '1200x675').split('x'));spp=int(p[3]) if len(p)>3 else 8   # 名前:露出:WxH:spp
    else: o,t=[[float(v) for v in x.split(',')] for x in p[1:3]];fov=float(p[3]);e=float(p[4]) if len(p)>4 else 1.;w,h=map(int,(p[5] if len(p)>5 else '1100x620').split('x'));spp=int(p[6]) if len(p)>6 else 8
    t1=time.time();r=integ.render(s.scene,s.sensor(o,t,fov,w,h),fov,w,h,spp,max_depth=5,clamp=30.,seed=0,lanes=5_000_000);im=post.grade(post.bloom(post.denoise(r)*e,.05),1.);cv2.imwrite(f'{R}/wip/harbor/m_{n}.png',im[...,::-1]);print(n,round(time.time()-t1),'s',post.check(im),flush=True)
