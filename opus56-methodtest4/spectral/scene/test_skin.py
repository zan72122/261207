"""検証シーン: 肌材質の平板(厚さ5cm)を一様な D65 の部屋に置き、拡散反射色を測る"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from geolib import *;import princess
s=SceneW();s.mat('e',type='emit',emit='d65',lum=1);s.mesh('sk_e',sphere([0,0,0],20,32,16).xf(M=np.diag([-1.,1,1])),'e',flat=True);princess.skin_material(s)
for k,(m,b) in enumerate([(0.0105,0.0150),(0.0105,0.0330),(0.012,0.130)]):   # 地肌 / 頬 / 唇
    q=box([k*0.12-0.17,-0.05,-0.05],[k*0.12-0.07,0.05,0]);q.C=np.repeat([[m,b,1.0]],len(q.P),0);s.mesh(f'sk_{k}',q.flat(),'skin',flat=True)
s.raw('camera c p=0,0,1 at=0,0,0 fov=8 w=360 h=120');s.save('test_skin.txt')
