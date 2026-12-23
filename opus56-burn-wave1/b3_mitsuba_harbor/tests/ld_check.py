"""準乱数(R3)で画素内位置と先頭波長を散らした時の雑音の減り方。同じ標本数・別の種で2枚ずつ描き、差の半分から雑音を測る"""
import sys,os,json,time,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
import mitsuba as mi;mi.set_variant('llvm_ad_spectral');import cv2
from core import assemble as AS,integ,okl
from render import post
s=AS.Asm(['street'],disp=True);W,H=240,150;o,t,f=(-2.9,-3.4,35.35),(-4.6,-.6,34.85),14.;o2={}
for ld in(False,True):
    I=[];t0=time.time()
    for sd in(1,2):   # ld は回転が画素ごとに固定なので、2枚目は列の別の区間(first)を使う
        I.append(integ.render(s.scene,s.sensor(o,t,f,W,H),f,W,H,48,max_depth=14,clamp=30.,groups=s.groups,seed=sd,first=(sd-1)*48,ld=ld))
    x=[np.minimum(q['rgb'],8.) for q in I];d=(x[0]-x[1])/2**.5;Y=d@np.array([.2126,.7152,.0722]);C=d-Y[...,None]
    o2['準乱数' if ld else '乱数']=dict(輝度の雑音=float(np.sqrt((Y**2).mean())),色の雑音=float(np.sqrt((C**2).mean())),秒=round(time.time()-t0,1))
    cv2.imwrite(R+f'/wip/ld_{int(ld)}.png',post.grade(np.maximum(I[0]['rgb'],0)*np.array([.6,.65,.75]))[...,::-1])
print(json.dumps(o2,ensure_ascii=False,indent=1));json.dump(o2,open(R+'/docs/ld_check.json','w'),ensure_ascii=False,indent=1)
