#!/usr/bin/env python3
"""全シーン生成: build.py [lo|hi] [髪の本数]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from geolib import *;import room,make_princess
q=sys.argv[1] if len(sys.argv)>1 else 'lo';nh=int(sys.argv[2]) if len(sys.argv)>2 else 45000
s=SceneW();s.raw('haze 0.018 g=0.55');I=room.build(s);f=lambda v:','.join('%.5f'%x for x in v)
YAW=-12.0;pos=np.array([0.565,0.012,-0.56])
P=make_princess.build(s,(rotm([0,1,0],YAW),pos),skirt=q,hair=nh);print('掌',P['palm'],'目',P['eye_r'],P['eye_l'])
e=(P['eye_l']+P['eye_r'])/2;d=I['gems']['diamond'][0]
s.raw(f"camera main p=0.12,1.42,3.45 at=0.10,1.22,-0.4 fov=36 w=1600 h=1000 lens=0.004 fp={f([0.3,1.3,-0.4])}")
s.raw(f"camera face p={f(e+[-0.62,0.05,1.25])} at={f(e+[0.0,-0.045,0])} fov=19 w=1000 h=1200 lens=0.006 fp={f(e+[-0.02,0,0.06])}")
s.raw(f"camera prism p={f(room.PR+[0.25,0.30,1.05])} at={f(room.PR+[0.22,0.05,0])} fov=30 w=1400 h=900 lens=0.004 fp={f(room.PR+[0,0,0.06])}")
s.raw(f"camera wall p=0.9,1.75,1.4 at=2.05,1.85,-0.29 fov=42 w=1400 h=900")
s.raw(f"camera gems p={f(d+[0.10,0.19,0.27])} at={f(d+[0.055,0.0,-0.002])} fov=26 w=1400 h=900 lens=0.0035 fp={f(d+[0.0,0.004,0.008])}")
s.raw(f"camera bubble p=0.15,1.75,0.95 at=-0.12,1.86,-0.10 fov=13 w=1200 h=1000 lens=0.004 fp=-0.12,1.86,-0.05")
s.raw(f"camera oil p=0.02,1.05,0.62 at=-0.13,0.79,0.22 fov=24 w=1200 h=900 lens=0.003 fp=-0.13,0.79,0.22")
s.save('scene.txt');print('行数',len(s.L))
