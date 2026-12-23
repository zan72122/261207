"""確認描画をまとめて行う(場面の組立は1回)。python shots.py [--only a,b] 名:cam名|az,el,dist,dx,dy,dz:fov:露出:WxH ...  az等は姫の足元中心"""
import sys,os,time,fcntl,argparse,numpy as np
D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(D));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument;A('v',nargs='+');A('--only',default='princess,princess_testlight');A('--spp',type=int,default=16);A('--depth',type=int,default=5);A('--day',action='store_true');A('--look',action='store_true');A('--nofig',action='store_true',help='姫と連れを消し、雪面は残す');a=ap.parse_args()
import threading,queue   # 共有の2枠に従う: 2つの錠を待ち行列で待ち、先に取れた方だけを使う(もう一方は取れ次第すぐ返す)
_q=queue.Queue();_got=threading.Event();_mx=threading.Lock()
def _wait(i):
    f=open(f'/tmp/harbor_render_{i}.lock','w');fcntl.flock(f,fcntl.LOCK_EX)
    with _mx:
        if _got.is_set(): f.close();return
        _got.set()
    _q.put(f)
for _i in range(2): threading.Thread(target=_wait,args=(_i,),daemon=True).start()
lk=_q.get()
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS, integ, cameras, streetsurf as SS
from core import out as O
def _load(n,f=O.load):   # 他区画の作りかけの pkl に頂点0個の灯りがあっても確認描画を続ける(読み飛ばした数は必ず表示)
    d=f(n);k=[l for l in d['lights'] if l['kind']=='sphere' or len(l['V'])]
    if len(k)<len(d['lights']): print('注意:',n,'の空の灯りを読み飛ばした',len(d['lights'])-len(k),flush=True);d['lights']=k
    return d
O.load=_load
from render import post
import cv2
t0=time.time();s=AS.Asm(a.only.split(','),fine=False,figure=not a.nofig);z=float(SS.base(.62,0))-.035
for q in a.v:
    n,c,fov,ex,res=(q.split(':')+['']*4)[:5];w,h=map(int,(res or '640x640').split('x'));ex=float(ex or 1.)
    if ',' in c:
        az,el,ds,dx,dy,dz=[float(x) for x in c.split(',')];t=np.array([.62+dx,dy,z+dz]);u,l=np.radians(az),np.radians(el);o=t+ds*np.array([np.sin(u)*np.cos(l),-np.cos(u)*np.cos(l),np.sin(l)]);fov=float(fov or 25)
    else: k=cameras.CAM[c];o,t=k['o'],k['t'];fov=float(fov or k['fov'])
    t1=time.time();r=integ.render(s.scene,s.sensor(o,t,fov,w,h),fov,w,h,a.spp,max_depth=a.depth,clamp=30.,lanes=5_000_000,groups=s.groups if a.look else None);x=post.mix(r) if a.look else post.denoise(r);e=post.grade(post.bloom(x*ex,.05),1.);cv2.imwrite(f'{R}/wip/princess/{n}.png',e[...,::-1]);print(n,f'{time.time()-t1:.1f}s 計{time.time()-t0:.1f}s',flush=True)
