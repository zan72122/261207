"""骨の配置図（Tポーズの輪郭の上に関節と骨の名前を描く）。正面と、左から見た側面"""
import sys, numpy as np; from pathlib import Path; from PIL import Image, ImageDraw, ImageFont
R=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(R/'src')); from rig import *
_,V,N,C,T=load(SRC); K=1300; Wd,H=1720,1720; I=Image.new('RGB',(Wd+900,H),(236,230,246)); d=ImageDraw.Draw(I); c=np.where(C<=.0031308,12.92*C,1.055*np.maximum(C,1e-9)**(1/2.4)-.055)
def draw(ax,sgn,ox,depth):
    o=np.argsort(V[T].mean(1)[:,depth[0]]*depth[1]); P=np.stack([ox+sgn*V[:,ax]*K,H-60-V[:,1]*K],1); sh=.75+.25*np.abs(N[T].mean(1)[:,depth[0]])
    for t in o[::1]: q=c[T[t]].mean(0)*sh[t]; q=q*.45+np.array([.93,.90,.96])*.55; d.polygon([tuple(P[i]) for i in T[t]],fill=tuple(int(x*255) for x in q))
    f=lambda x:(ox+sgn*x[ax]*K,H-60-x[1]*K); col=lambda n:(196,60,110) if n.startswith('skirt') else (150,100,20) if n.startswith('hair') else (30,130,130) if 'half' in n else (70,40,130)
    for i,n in enumerate(NAMES):
        if PAR[i]>=0: d.line([f(REST[PAR[i]]),f(REST[i])],fill=col(n),width=4)
    for i,n in enumerate(NAMES): x,y=f(REST[i]); r=13 if 'half' in n else 8; d.ellipse([x-r,y-r,x+r,y+r],outline=col(n) if 'half' in n else (250,246,240),width=3,fill=None if 'half' in n else col(n))
    return f
f=draw(0,1,Wd/2,(2,1)); g=draw(2,1,Wd+430,(0,1)); ft=ImageFont.load_default(24)
for n,(dx,dy) in {'hips':(16,8),'spine':(12,-34),'chest':(14,0),'neck':(16,-22),'head':(14,-26),'shoulder_L':(0,14),'upperarm_L':(-20,-52),'forearm_L':(-40,-66),'hand_L':(-34,-80),'fingers_L':(-24,40),'fingertips_L':(-20,-50),'thumb_L':(-60,76),'thigh_L':(18,0),'shin_L':(56,-14),'foot_L':(56,-10),'toe_L':(56,0),'skirt_SL':(18,-14),'hair_L':(80,-14)}.items(): x,y=f(REST[IX[n]]); d.text((x+dx,y+dy),n,fill=(50,25,90),font=ft)
(R/'extra').mkdir(exist_ok=True); I.resize((I.width*2//3,I.height*2//3),Image.LANCZOS).save(R/'extra/bones.png',optimize=True)
