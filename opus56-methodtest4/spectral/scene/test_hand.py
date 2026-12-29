"""左手と衣装の試し描き(部屋なし)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geolib import *;import make_princess
s=SceneW();i=make_princess.build(s,skirt='lo',hair=0,jewels=False);b=i['b'];h=i['V'][b.joints[b.bones['finger3-1.L']['head']]].mean(0);f=lambda v:','.join('%.5f'%x for x in v)
s.mat('l',type='emit',emit='curtain',lum=5);s.mat('l2',type='emit',emit='sky',lum=2);s.mat('fl',type='princ',lch=(0.4,0.05,50),rough=0.3)
def quad(c,to,w,h):
    z=nrm(np.array(to,float)-np.array(c));x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);c=np.array(c,float);return Mesh([c-x*w-y*h,c+x*w-y*h,c+x*w+y*h,c-x*w+y*h],[[0,1,2],[0,2,3]])
s.mesh('pp_l',quad([-2.5,2.6,2],[0,1,0],0.7,0.7),'l',flat=True);s.mesh('pp_l2',quad([3,1.5,1],[0,1,0],1.2,1.2),'l2',flat=True);s.mesh('pp_b',box([-4,-0.1,-3],[4,4,-2.9]),'fl',flat=True)
s.raw(f'camera a p={f(h+[-0.10,0.12,0.62])} at={f(h)} fov=24 w=420 h=420');s.raw(f'camera b p={f(h+[-0.55,0.10,0.35])} at={f(h)} fov=24 w=420 h=420');s.save('test_hand.txt')
