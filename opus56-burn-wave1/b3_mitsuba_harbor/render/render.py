#!/usr/bin/env python
"""描画CLI。例:
 render/render.py --cam full --only street,town --res 960x540 --spp 16 --out /tmp/a.png
 render/render.py --o 0,-5,36 --t 0,80,28 --fov 60 ...        任意カメラ
 render/render.py --solo town:house_03 --res 800x600           複製元を単体で確認(自動で枠に収める。--az --el --dist)
同時実行は flock で2本に制限。中間描画は timeout 90 を付けて使うこと。"""
import argparse, sys, os, time, fcntl, json, numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument
A('--cam',default='');A('--o');A('--t');A('--fov',type=float);A('--only',default='all');A('--hide',default='');A('--solo',default='');A('--mesh',default='');A('--az',type=float,default=35);A('--el',type=float,default=18);A('--dist',type=float,default=1.);A('--look',default='')
A('--res',default='960x540');A('--spp',type=int,default=16);A('--depth',type=int,default=5);A('--exp',type=float,default=.55);A('--out',default='');A('--raw',default='');A('--seed',type=int,default=0);A('--clamp',type=float,default=30.);A('--bloom',type=float,default=.05);A('--no-denoise',action='store_true');A('--no-ground',action='store_true');A('--day',action='store_true',help='形の確認用の明るい曇り空');A('--ambient',type=float,default=1.);A('--lanes',type=int,default=5_000_000);A('--slots',type=int,default=2);A('--quality',type=float,default=1.);A('--coarse',action='store_true',help='足元の細かい地面を省く')
a=ap.parse_args();w,h=map(int,a.res.split('x'))
lk=None
while lk is None:
    for i in range(a.slots):
        f=open(f'/tmp/harbor_render_{i}.lock','w')
        try: fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);lk=f;break
        except BlockingIOError: f.close()
    else: time.sleep(1)
t0=time.time()
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS, integ, cameras, out as O, terrain as T
from render import post
hide=[x for x in a.hide.split(',') if x]
day=np.ones((8,16,3),np.float32)*np.array([.75,.86,1.05],np.float32) if a.day else None
if day is not None: day[:3]*=1.6
if a.solo:
    dn,pn=a.solo.split(':');d=O.load(dn);pr=d['protos'].get(pn);m=pr['mesh'] if pr else d['meshes'][pn]
    lo,hi=m['V'].min(0),m['V'].max(0);c=(lo+hi)/2;r=np.linalg.norm(hi-lo)/2
    if a.look: c=np.array([float(x) for x in a.look.split(',')]);
    s=AS.Asm([],ground_on=False,sky=day,water=False,verbose=False);
    s.nl=0;dd=dict(d,meshes={} if pr else {pn:m},protos={pn:pr} if pr else {},inst={pn:[(np.eye(4,dtype=np.float32),1,1.)]} if pr else {},lights=[],special={},raw={} if pr else d['raw']);s.district(dd,True,None);s.flush()
    g=dict(V=np.array([[c[0]-60*r,c[1]-60*r,lo[2]],[c[0]+60*r,c[1]-60*r,lo[2]],[c[0]+60*r,c[1]+60*r,lo[2]],[c[0]-60*r,c[1]+60*r,lo[2]]],np.float32),N=np.tile([[0,0,1.]],(4,1)),UV=np.zeros((4,2)),F=np.array([[0,1,2],[0,2,3]]),M=np.zeros(2,int),R=np.zeros(2),mats=['snow_far']);s.sc['g']=s.shape('g',g);s.scene=mi.load_dict(s.sc)
    fov=a.fov or 35.;D=a.dist*r/np.tan(np.radians(fov/2))*1.15;az,el=np.radians(a.az),np.radians(a.el);o=c+D*np.array([np.sin(az)*np.cos(el),-np.cos(az)*np.cos(el),np.sin(el)]);sen=s.sensor(o,c,fov,w,h)
else:
    n=AS.DISTRICTS if a.only=='all' else [x for x in a.only.split(',') if x];n=[x for x in n if x not in hide]
    s=AS.Asm(n,ground_on=not a.no_ground,sky=day,quality=a.quality,fine=not a.coarse)
    if a.o: o,t,fov=[float(x) for x in a.o.split(',')],[float(x) for x in a.t.split(',')],a.fov or 50.
    else: c=cameras.CAM[a.cam or 'full'];o,t,fov=c['o'],c['t'],a.fov or c['fov']
    sen=s.sensor(o,t,fov,w,h)
t1=time.time();r=integ.render(s.scene,sen,fov,w,h,a.spp,max_depth=a.depth,clamp=a.clamp,seed=a.seed,lanes=a.lanes);t2=time.time()
if a.raw: np.savez(a.raw,**{k:v for k,v in r.items()})
x=r['rgb'] if a.no_denoise else post.denoise(r);e=post.grade(post.bloom(x*a.exp,a.bloom),1.)
import cv2;out=a.out or f'{R}/wip/last.png';os.makedirs(os.path.dirname(os.path.abspath(out)),exist_ok=True);cv2.imwrite(out,e[...,::-1])
import resource;print(f'{out} {w}x{h} spp{r["spp"]} 準備{t1-t0:.1f}s 描画{t2-t1:.1f}s 計{time.time()-t0:.1f}s mem{resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6:.1f}GB 平均輝度{float(x.mean()):.3f} {post.check(e)}')
