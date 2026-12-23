"""自区画の確認描画(1回の組立で複数画角)。 shots.py [--only mountains] 名:方位,仰角,fov[:露出[:WxH[:spp]]] | 名:full|aerial | 名:x,y,z>x,y,z>fov"""
import argparse,sys,os,time,fcntl,inspect,numpy as np
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument
A('views',nargs='+');A('--only',default='mountains');A('--res',default='960x540');A('--spp',type=int,default=12);A('--exp',type=float,default=1.);A('--fine',action='store_true');a=ap.parse_args()
lk=None;tw=time.time()
while lk is None:
    for i in range(2):
        f=open(f'/tmp/harbor_render_{i}.lock','w')
        try: fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);lk=f;break
        except BlockingIOError: f.close()
    else: time.sleep(.2)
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
    x=post.mix(r);im=post.grade(post.bloom(x*ex,.05),1.)   # 本番と同じ光源群の倍率(render/gains.json);cv2.imwrite(f'{R}/wip/mountains/{n}.png',im[...,::-1]);print(n,f'{time.time()-t1:.0f}s 平均{x.mean():.3f}',flush=True)
print('計',round(time.time()-t0),'s',flush=True)
