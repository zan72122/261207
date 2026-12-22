"""覗き窓：人物と衣装と髪。python3 forge/t_person.py view w h spp"""
import sys; sys.path.insert(0,'forge'); from look import *; import dress, stance, hair, jewel
from scene import MATS2
v=sys.argv[1]; w,h,spp=[int(x) for x in sys.argv[2:5]]; mode=sys.argv[5] if len(sys.argv)>5 else ''
D=np.load('cache/head.npz'); H=D['H']; c=facehair.tr(H,D['E']-[0,.03,.03]); f=H[:3,2]; r=H[:3,0]; u=H[:3,1]
objs=person()+[dict(file=k,mat=m) for k,m in dress.PARTS]+[dict(file='hair',mat='hair')]+[dict(file=k,mat=m) for k,m in hair.PARTS+jewel.PARTS if os.path.exists(path(k))]
m=dict(MATS); m.update(MATS2); m.update(hair.MATS); m.update(dress.MATS)
b=c-[0,.22,0]
C=dict(port=cam([-.42,1.52,1.75],c-[0,.10,0],17),half=cam([-.10,1.30,3.2],b-[.1,.1,0],19),front=cam(c+f*1.5-[0,.05,0],c-[0,.07,0],16),side=cam(c-r*1.6,c-[0,.12,0],20),left=cam(c+r*1.6,c-[0,.12,0],20),back=cam(c-f*2.0+[0,.2,0],c-[0,.2,0],24),face=cam([-.42,1.52,1.75],c,8.5))[v]
sc=dict(objects=objs,materials=m,cam=C,lights=[dict(p=c+[-2.4,-.1,.7],u=[0,1.5,0],v=[1.1,0,1.1],le=light(.95,.045,72,6.5)),dict(p=c+[.5,.2,-1.9],u=[1.3,0,.4],v=[0,1.3,0],le=light(.88,.05,235,4.0))],env=dict(up=light(.75,.04,240,.55),mid=light(.80,.03,235,.45),down=light(.62,.045,300,.35)))
print(peek(sc,'p_'+v,w,h,spp,ev=.35,mode=mode))
