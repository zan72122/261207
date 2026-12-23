#!/usr/bin/env python
"""本番描画(途中保存・再開つき)。
 render/shoot.py --shot full --res 3840x2160 --spp 256 [--hide princess] [--name 01_full] [--air 1] [--budget 秒]
 生データは cache/shot_<name>.npz (env=空の寄与, g1..g4=光源群 key/lamp/window/far の寄与, alb/nrm/depth の累積)。--budget 秒で必ず区切って保存し終了する。続きは同じ引数で再実行。"""
import argparse,os,sys,time,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument
A('--shot',default='full');A('--name',default='');A('--res',default='1920x1080');A('--spp',type=int,default=64);A('--hide',default='');A('--only',default='all');A('--depth',type=int,default=7);A('--clamp',type=float,default=30.);A('--disp',type=int,default=0,help='1: 波長分散を計算(氷の寄り用)');A('--air',type=float,default=0.);A('--chunk',type=int,default=16);A('--budget',type=float,default=1e9);A('--lanes',type=int,default=6_000_000);A('--quality',type=float,default=1.);A('--extra',default='',help='追加区画(例 snowfall)');A('--fresh',action='store_true')
A('--o');A('--t');A('--fov',type=float)
a=ap.parse_args();t0=time.time();w,h=map(int,a.res.split('x'));name=a.name or a.shot;f=f'{R}/cache/shot_{name}.npz';os.makedirs(R+'/cache',exist_ok=True)
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS,integ,cameras
st=None
if os.path.exists(f) and not a.fresh:
    q=np.load(f);
    if q['env'].shape[:2]==(h,w): st={k:q[k] for k in q.files}
done=int(st['spp']) if st else 0
if done>=a.spp: print(name,'既に',done,'spp');sys.exit(0)
hide=set(a.hide.split(','));n=[x for x in (AS.DISTRICTS if a.only=='all' else a.only.split(',')) if x not in hide-{'princess'}]+[x for x in a.extra.split(',') if x]
s=AS.Asm(n,quality=a.quality,figure='princess' not in hide,disp=bool(a.disp));c=cameras.CAM.get(a.shot) or {}
o=[float(x) for x in a.o.split(',')] if a.o else c['o'];t=[float(x) for x in a.t.split(',')] if a.t else c['t'];fov=a.fov or c['fov'];sen=s.sensor(o,t,fov,w,h);air=s.air(a.air) if a.air>0 else None
t1=time.time();print(f'{name} 準備 {t1-t0:.1f}s 開始spp {done}',flush=True);last=0
while done<a.spp:
    tc=time.time();k=min(a.chunk,a.spp-done);r=integ.render(s.scene,sen,fov,w,h,k,max_depth=a.depth,clamp=a.clamp,seed=1000+done,first=done,lanes=a.lanes,air=air,groups=s.groups);k=r['spp']
    new={q:r[q].astype(np.float32) for q in('env','g1','g2','g3','g4','alb','nrm','depth')};lum=r['rgb'].mean(-1).astype(np.float32)
    if st is None: st=dict(new,m2=lum**2*k,spp=k)
    else:
        for q in new: st[q]=(st[q]*done+new[q]*k)/(done+k)
        st['m2']=st['m2']+lum**2*k;st['spp']=done+k
    done+=k;last=time.time()-tc;el=time.time()-t0
    if done>=a.spp or el+last*1.3>a.budget or time.time()-globals().get('ts',0)>120:
        np.savez(f+'.tmp.npz',**{q:(v.astype(np.float16) if q in('alb','nrm') else v) for q,v in st.items()});os.replace(f+'.tmp.npz',f);ts=time.time()
    print(f'  {name} {done}/{a.spp}spp {last:.1f}s 累計{el:.0f}s',flush=True)
    if el+last*1.3>a.budget: break
print(name,'完了' if done>=a.spp else '中断',done,'spp',round(time.time()-t0),'秒')
