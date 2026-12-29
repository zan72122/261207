import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geolib import *;import make_princess
s=SceneW();i=make_princess.build(s,skirt='lo',hair=26000);print('palm',i['palm'])
s.mat('l',type='emit',emit='curtain',lum=5);s.mat('l2',type='emit',emit='sky',lum=2);s.mat('fl',type='princ',lch=(0.4,0.05,50),rough=0.3)
def quad(c,to,w,h):
    z=nrm(np.array(to,float)-np.array(c));x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);c=np.array(c,float);return Mesh([c-x*w-y*h,c+x*w-y*h,c+x*w+y*h,c-x*w+y*h],[[0,1,2],[0,2,3]])
s.mesh('pp_l',quad([-2.5,2.6,2],[0,1,0],0.7,0.7),'l',flat=True);s.mesh('pp_l2',quad([3,1.5,1],[0,1,0],1.2,1.2),'l2',flat=True);s.mesh('pp_f',box([-3,-0.1,-3],[3,0,3]),'fl',flat=True);s.mesh('pp_b',box([-4,-0.1,-3],[4,4,-2.9]),'fl',flat=True)
s.raw('camera j p=-0.5,1.52,1.0 at=0.0,1.44,0.07 fov=22 w=640 h=760');s.raw('camera hem p=0.6,0.6,2.2 at=0.0,0.30,0.4 fov=22 w=640 h=640');s.raw('camera ti p=-0.35,1.72,0.75 at=0.0,1.62,0.05 fov=17 w=640 h=480');s.raw('camera hl p=-1.6,1.7,1.2 at=-0.02,1.5,0.02 fov=17 w=480 h=640');s.raw('camera f p=0,1.0,5 at=0,0.85,0 fov=21 w=420 h=640');s.raw('camera q p=-3,1.4,4 at=0,0.85,0 fov=21 w=420 h=640');s.raw('camera up p=-1.2,1.5,2.0 at=-0.03,1.36,0.05 fov=20 w=480 h=640');s.raw('camera back p=2,1.4,-4 at=0,0.85,0 fov=21 w=420 h=640');s.save('test_dress.txt')
