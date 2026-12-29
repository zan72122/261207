#!/usr/bin/env python3
"""全シーン生成: build.py [lo|hi] [髪の本数]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from geolib import *;import room,make_princess
q=sys.argv[1] if len(sys.argv)>1 else 'lo';nh=int(sys.argv[2]) if len(sys.argv)>2 else 45000
s=SceneW();s.raw('haze 0.105 g=0.55');I=room.build(s);f=lambda v:','.join('%.5f'%x for x in v)
YAW=-12.0;pos=np.array([0.565,0.012,-0.56])
P=make_princess.build(s,(rotm([0,1,0],YAW),pos),skirt=q,hair=nh);print('掌',P['palm'],'目',P['eye_r'],P['eye_l'])
e=(P['eye_l']+P['eye_r'])/2;d=I['gems']['diamond'][0]
s.raw(f"camera main p=0.12,1.42,3.45 at=0.115,1.195,-0.4 fov=37.4 w=2400 h=1500 lens=0.004 fp={f([0.3,1.3,-0.4])}")
s.raw(f"camera face p={f(e+[-0.62,0.05,1.25])} at={f(e+[0.0,-0.045,0])} fov=19 w=1000 h=1200 lens=0.006 fp={f(e+[-0.02,0,0.06])}")
s.raw(f"camera dress p=-0.10,1.42,1.75 at=0.40,1.10,-0.45 fov=41 w=1200 h=1500 lens=0.004 fp={f(e+[0,-0.2,0.05])}")
s.raw(f"camera prism p={f(room.PR+[0.40,0.24,0.80])} at={f(room.PR+[0.115,0.022,0])} fov=26 w=1400 h=900 lens=0.0018 fp={f(room.PR+[0,0,0.05])}")
w=I['silk'];s.raw(f"camera wall p={f(w+[-1.15,-0.10,0.75])} at={f(w+[0,0.02,0])} fov=42 w=1400 h=900 lens=0.003 fp={f(w)}")
s.raw(f"camera dia p={f(d+[0.030,0.092,0.092])} at={f(d+[0.002,-0.001,0])} fov=19 w=1200 h=1000 lens=0.0010 fp={f(d+[0,0.006,0.004])}")
s.raw(f"camera gems p={f(d+[0.056,0.112,0.172])} at={f(d+[0.036,-0.004,-0.004])} fov=26 w=1400 h=900 lens=0.0016 fp={f(d+[0.02,0.004,0.004])}")
s.raw(f"camera bubble p=0.56,1.76,0.92 at=-0.125,1.862,-0.10 fov=9.6 w=1200 h=1000 lens=0.004 fp=-0.12,1.86,-0.05")
D=I['dish']+[0,0.036,0];v=nrm(np.array([0.4,3.18,-1.35])-D)*[-1,1,-1];s.raw(f"camera oil p={f(D+v*0.62)} at={f(D+[0.0,0,0.004])} fov=21 w=1200 h=900 lens=0.002 fp={f(D)}")
s.raw(f"camera chan p={f(np.array([0.36,2.24,-0.95])+[-0.25,-0.18,1.35])} at=0.36,2.24,-0.95 fov=32 w=1200 h=900 lens=0.004 fp=0.36,2.2,-0.75")
c=I['film'];v=nrm(np.array([0.12,1.42,3.45])-c);s.raw(f"camera film p={f(c+v*0.62)} at={f(c+[0,-0.006,0])} fov=15.5 w=1000 h=1000 lens=0.0025 fp={f(c)}")
s.save('scene.txt');print('行数',len(s.L))
