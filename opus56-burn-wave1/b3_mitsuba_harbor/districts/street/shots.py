"""確認描画をまとめて行う(場面の組立は1回、共有の2枠に従う)。python shots.py --only a,b 名;cam名または o;t;fov;露出;WxH;深さ ..."""
import sys,os,time,fcntl,argparse,numpy as np
D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(D));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument;A('v',nargs='+');A('--only',default='street');A('--spp',type=int,default=12);a=ap.parse_args();lk=None
while lk is None:
    for i in range(2):
        f=open(f'/tmp/harbor_render_{i}.lock','w')
        try: fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);lk=f;break
        except BlockingIOError: f.close()
    else: time.sleep(.05)
import signal;signal.alarm(780)   # 時間の上限は枠を取ってから数える
print('開始',time.strftime('%H:%M:%S'),'street.pkl',time.strftime('%H:%M:%S',time.gmtime(os.path.getmtime(f'{R}/build/street.pkl'))),flush=True)
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS, integ, cameras
from core import out as O_;O_.BUILD=os.environ.get('STREET_BUILD',O_.BUILD)   # 試し書きの置き場
from render import post
import cv2
t0=time.time();s=AS.Asm(a.only.split(','),fine=True,disp=bool(os.environ.get('DISP')))
for q in a.v:
    n,c,t,fov,ex,res,dep,wb,cr=(q.split(';')+['']*9)[:9];w,h=map(int,(res or '800x450').split('x'));ex=float(ex or .55)
    if ',' in c: o=[float(x) for x in c.split(',')];t=[float(x) for x in t.split(',')];fov=float(fov or 50)
    else: k=cameras.CAM[c];o,t=k['o'],k['t'];fov=float(fov or k['fov'])
    t1=time.time();r=integ.render(s.scene,s.sensor(o,t,fov,w,h),fov,w,h,a.spp,max_depth=int(dep or 5),clamp=30.,lanes=5_000_000,groups=s.groups,crop=tuple(int(v) for v in cr.split('|')) if cr else None);x=post.mix(r);W_=np.array([float(v) for v in wb.split('|')],np.float32) if wb else np.ones(4,np.float32)
    if os.environ.get('RAW'): np.savez(os.environ['RAW']+f'/{n}.npz',**{k:v for k,v in r.items() if isinstance(v,np.ndarray)})
    e=post.grade(post.bloom(x*ex*W_[:3],.05),1.,**(dict(sat=float(W_[3])) if wb else {}));cv2.imwrite(f'{R}/wip/street/{n}.png',e[...,::-1])
    print(n,f'{time.time()-t1:.1f}s 計{time.time()-t0:.1f}s 平均輝度{float(x.mean()):.3f} 白飛び画素(最大成分>250) {float((e.max(-1)>250).mean() if e.max()>1.5 else (e.max(-1)>.98).mean())*100:.2f}%',post.check(e),flush=True)
