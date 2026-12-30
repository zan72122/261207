#!/usr/bin/env python3
"""盆のまわりを回る連続カット(orb00〜orb32)。止めても続きから再開できる。 orbit.py render [--spp 40] [--dir out/final] / orbit.py post"""
import os,sys,subprocess,argparse,struct,time
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));p=argparse.ArgumentParser();p.add_argument('cmd');p.add_argument('--spp',type=int,default=40);p.add_argument('--scale',type=float,default=1.);p.add_argument('--dir',default='out/final');a=p.parse_args()
C=[l.split()[1] for l in open('scene/scene.txt') if l.startswith('camera orb')];mid=len(C)//2;Q=dict(stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,check=True);os.makedirs(a.dir,exist_ok=True)
ok=lambda f:os.path.exists(f) and struct.unpack('<8i',open(f,'rb').read(32))[3]>=a.spp
for i in sorted(range(len(C)),key=lambda i:(i%4!=0,i%2!=0,i)):      # 飛び飛びに描いて間を埋める(途中で止めても回せる)
    c=C[i];r=f'{a.dir}/{c}.raw';t=time.time()
    if a.cmd=='render' and not ok(r): subprocess.run(['build/spectral2','--scene','scene/scene.txt','--cam',c,'--spp',str(a.spp),'--seed','1','--scale',str(a.scale),'--nsun','800000','--ncan','0','--out',r],**Q);print(c,f'{time.time()-t:.0f}s',flush=True)
def post(c):
    r=f'{a.dir}/{c}.raw';ct=f'{a.dir}/{c}.ct'
    if not os.path.exists(r): return
    if not os.path.exists(ct): subprocess.run(['build/contact','scene/scene.txt',c,str(a.scale),'.012',ct],**Q)
    for e in ({},{'P3':'1'}): subprocess.run([sys.executable,'tools/post.py',f'{a.dir}/{c}_spec.png',r,'--contact',ct],env={**os.environ,**e},**Q)
    print(c,'現像',flush=True)
if a.cmd=='post':
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as ex: list(ex.map(post,C))
