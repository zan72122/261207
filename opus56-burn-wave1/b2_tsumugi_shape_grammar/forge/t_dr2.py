"""覗き窓：衣装だけ。python3 forge/t_dr2.py view w h spp [除く部品…]"""
import sys; sys.path.insert(0,'forge'); from look import *; import dress, stance
v=sys.argv[1]; w,h,spp=[int(x) for x in sys.argv[2:5]]; skip=sys.argv[5:]
objs=person()+[dict(file=k,mat=m) for k,m in dress.PARTS if k not in skip]
from scene import MATS2
m=dict(MATS); m.update(MATS2); m.update(dress.MATS)
c=stance.ORIGIN+[0,.75,0]
C=dict(full=cam([.35,1.35,4.6],c+[-.1,.05,0],22),bod=cam([.1,1.35,1.9],stance.ORIGIN+[-.02,1.20,.03],15),trim=cam([.25,1.35,1.4],stance.ORIGIN+[-.02,1.30,.10],7),skirt=cam([.2,.9,1.7],stance.ORIGIN+[-.05,.70,.2],16),slv=cam([.9,1.4,1.7],stance.ORIGIN+[.2,1.25,.0],13),back=cam([2.2,1.3,-3.8],c,22))[v]
sc=dict(objects=objs,materials=m,cam=C,lights=[dict(p=[-2.4,1.2,2.2],u=[0,1.5,0],v=[1.1,0,1.1],le=light(.95,.045,72,6.5)),dict(p=[1.5,1.6,-2.4],u=[1.3,0,.4],v=[0,1.3,0],le=light(.88,.05,235,4.0))],env=dict(up=light(.75,.04,240,.55),mid=light(.80,.03,235,.45),down=light(.62,.045,300,.35)))
print(peek(sc,'e_'+v,w,h,spp,ev=.35))
