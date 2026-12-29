#!/usr/bin/env python3
"""納品レンダ: shots.json の各カットを塊(シード別)に分けて描き、途中でも合成できるようにする
使い方: final.py render [cut ...] [--mode spec|rgb|nodisp] [--q 1.0] [--chunk 32] / final.py post [cut ...] / final.py dist"""
import json,sys,os,subprocess,argparse,glob,struct,time
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');os.chdir(R);J=json.load(open('shots.json'))
p=argparse.ArgumentParser();p.add_argument('cmd');p.add_argument('cuts',nargs='*');p.add_argument('--mode',default='spec');p.add_argument('--q',type=float,default=1.0);p.add_argument('--scale',type=float,default=1.0);p.add_argument('--chunk',type=int,default=32);p.add_argument('--dir',default='out/final');p.add_argument('--scene',default='scene/scene.txt');a=p.parse_args()
cuts=a.cuts or [k for k in J if k[0]!='_'];os.makedirs(a.dir,exist_ok=True)
def done(f):
    try: return struct.unpack('<8i',open(f,'rb').read(32))[3]
    except Exception: return 0
def run(c,mode,spp,seed,out,crop=None):
    if done(out)>=spp: return
    s=J[c];cmd=['build/spectral','--scene',a.scene,'--cam',c,'--spp',str(spp),'--seed',str(seed),'--scale',str(a.scale),'--nsun',str(s['nsun']),'--ncan',str(s.get('ncan',100000)),'--out',out]
    if mode!='spec': cmd+=['--mode','rgb']
    if mode=='nodisp': cmd+=['--nodisp']
    if crop: cmd+=['--crop',','.join(map(str,crop))]
    t=time.time();subprocess.run(cmd,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,check=True);print(f'{out} {spp}spp {time.time()-t:.0f}s',flush=True)
if a.cmd=='render':
    for c in cuts:
        s=J[c];tot=s['spp'] if a.mode=='spec' else s.get('rgb',0);tot=int(round(tot*a.q));k=0
        while tot>0: n=min(a.chunk,tot);run(c,a.mode,n,k+1,f'{a.dir}/{c}_{a.mode}_{k:02d}.raw');tot-=n;k+=1
        if a.mode=='spec':
            for i,q in enumerate(s.get('crop',[])):
                tot=int(round(q[4]*a.q));k=0
                while tot>0: n=min(a.chunk*2,tot);run(c,'spec',n,100+i*20+k,f'{a.dir}/{c}_spec_x{i}{k:02d}.raw',q[:4]);tot-=n;k+=1
elif a.cmd=='post':
    for c in cuts:
        for m in ('spec','rgb','nodisp'):
            f=sorted(glob.glob(f'{a.dir}/{c}_{m}_*.raw'));f=[x for x in f if done(x)>0]
            if f: s=J[c];subprocess.run([sys.executable,'tools/post.py',f'{a.dir}/{c}_{m}.png',*f,'--ev',str(s['ev'])]+[str(x) for x in s.get('post',[])],check=True)
