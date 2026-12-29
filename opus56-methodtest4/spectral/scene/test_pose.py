import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geolib import *;from body import *;import princess,pose
b=Body(princess.FACE);rot,W,p=pose.build(b);V=b.pose(rot)
F,FT=b.G['body'];P,Fq,UV,A=subdivide(V,F,b.T,FT,None,1);m=quadmesh(P,Fq) if 0 else princess.quadmesh(P,Fq)
s=SceneW();s.mat('clay',type='princ',lch=(0.75,0.03,60),f0=0.02);s.mesh('pp_body',m,'clay');s.mat('l',type='emit',emit='curtain',lum=4);s.mat('l2',type='emit',emit='sky',lum=1.5)
def quad(c,to,w,h):
    z=nrm(np.array(to,float)-np.array(c));x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);c=np.array(c,float);return Mesh([c-x*w-y*h,c+x*w-y*h,c+x*w+y*h,c-x*w+y*h],[[0,1,2],[0,2,3]])
s.mesh('pp_l',quad([-2,3,3],[0,1,0],1,1),'l',flat=True);s.mesh('pp_l2',quad([3,1,2],[0,1,0],1,1),'l2',flat=True)
s.raw('camera f p=0,1.0,5 at=0,0.85,0 fov=21 w=360 h=560');s.raw('camera q p=-3,1.3,4 at=0,0.85,0 fov=21 w=360 h=560');s.raw('camera s p=-5,1.0,0.3 at=0,0.85,0.1 fov=21 w=360 h=560');s.raw('camera hand p=-0.7,1.6,1.0 at=-0.38,1.2,0.38 fov=30 w=480 h=560');s.save('test_pose.txt')
