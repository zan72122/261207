#!/usr/bin/env python3
"""全シーン生成: build.py [lo|hi] [髪の本数(0=姫なし)]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *;import time;t0=time.time()
import treasure;from vault import SUND,CH
q=sys.argv[1] if len(sys.argv)>1 else 'lo';nh=int(sys.argv[2]) if len(sys.argv)>2 else 40000
s=SceneW2();s.raw('haze 0.150 g=0.55');I=treasure.build(s);print('宝物庫 %.0f秒'%(time.time()-t0));f=lambda v:','.join('%.5f'%x for x in v)
if nh>0: import lady;P=lady.build(s,I,q,nh);hand=I['hand'];e=(P['eye_l']+P['eye_r'])/2
else: hand=np.array([.17,1.15,-.28]);e=np.array([.5,1.55,-.45])
s.raw(f"sundir sun d={f(SUND)}")
def ap(n,tg,hw,hz,E,frac,t=2.2,haze=1): v=np.cross(SUND,[0,0,1.]);c=np.asarray(tg,float)-SUND*t;s.raw(f"aperture {n} c={f(c)} u={f(v*hw)} v=0,0,{hz} E={E} spd=sun frac={frac} glint=0.02 haze={haze}")
egg=I['egg'];ap('sunE',egg+[0,.03,0],.075,.090,170,4,haze=.40);ap('sunH',hand+[0,.008,0],.021,.019,10,2,haze=8.4);tow,surf=I['ch'];ap('sunT',I['tray']+[0,.03,.004],.078,.070,10,3,haze=.6);ap('sunC',tow([.02,.43,.05]),.075,.10,60,3,haze=.5)
s.raw(f"camera main p=0.10,1.42,3.45 at=0.085,1.145,-0.4 fov=37.4 w=2400 h=1500 lens=0.004 fp=0.3,1.3,-0.5")
s.raw(f"camera egg p={f(egg+[.16,.10,.86])} at={f(egg+[0,-.010,0])} fov=22 w=1300 h=1400 lens=0.0025 fp={f(egg+[0,.0,.09])}")
c=tow([.02,.40,.10]);s.raw(f"camera pearls p={f(c+[.16,.30,.52])} at={f(c+[-.005,-.015,0])} fov=27 w=1500 h=1000 lens=0.0022 fp={f(c+[0,.01,.03])}")
c=I['tray'];s.raw(f"camera tray p={f(c+[-.075,.215,.235])} at={f(c+[-.001,.020,.004])} fov=32.5 w=1500 h=1050 lens=0.0014 fp={f(c+[0,.03,.02])}")
c=I['shell'];s.raw(f"camera shell p={f(c+[-.055,.150,.36])} at={f(c+[.0,.037,.005])} fov=32 w=1400 h=1000 lens=0.0018 fp={f(c+[0,.012,.02])}")
s.raw(f"camera hand p={f(hand+[-.10,.24,.42])} at={f(hand+[.03,-.005,0])} fov=26 w=1300 h=1100 lens=0.0022 fp={f(hand+[0,.01,.01])}")
s.raw(f"camera h2 p={f(hand+[-.34,.10,.22])} at={f(hand+[.03,-.005,0])} fov=26 w=1100 h=1100 lens=0.0022 fp={f(hand+[0,.01,.01])}")
s.raw(f"camera h3 p={f(hand+[.0,.45,.05])} at={f(hand)} fov=26 w=1100 h=1100 lens=0.0022 fp={f(hand+[0,.01,.01])}")
s.raw(f"camera face p={f(e+[-0.62,0.05,1.25])} at={f(e+[0.0,-0.045,0])} fov=19 w=1250 h=1500 lens=0.006 fp={f(e+[-0.02,0,0.06])}")
s.raw(f"camera dress p=0.06,1.44,1.80 at=0.42,1.13,-0.45 fov=40 w=1200 h=1500 lens=0.004 fp={f(e+[0,-0.2,0.05])}")
s.raw(f"camera chest p={f(CH+[.75,.95,1.65])} at={f(CH+[.02,.30,.05])} fov=33 w=1500 h=1100 lens=0.003 fp={f(CH+[.05,.35,.2])}")
NO=33;c=I['tray']+[0,.024,.012]      # 盆のまわりを回る連続カット(見る角度で斑が変わる)
for k in range(NO): az=np.radians(-34+68*k/(NO-1));el=np.radians(43);p=c+.40*np.array([np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)]);s.raw(f"camera orb{k:02d} p={f(p)} at={f(c)} fov=24 w=1080 h=760 lens=0.0010 fp={f(c+[0,.004,.004])}")
s.save('scene.txt');print('行数',len(s.L),'%.0f秒'%(time.time()-t0))
