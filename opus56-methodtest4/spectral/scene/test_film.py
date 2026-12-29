"""検証シーン: (1) 膜厚が 0〜1500nm で直線的に変わる石けん膜・水面の油膜を 30度入射で見る (2) 炉試験(一様輝度の部屋に透明体・膜・髪を置く→どこも輝度1)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from geolib import *;import gems
for n,mt in (('shell',dict(type='shell',film='water')),('oil',dict(type='filmw',film='oil',n='water'))):
    s=SceneW();s.mat('f',**mt);s.mat('e',type='emit',emit='d65',lum=1)
    m=grid(4,400,lambda U,V:np.stack([(U-.5)*0.5,(V-.5)*1.0,0*U],-1));m.C=np.repeat((1500*(1-m.UV[:,1]))[:,None],3,1)
    if m.N[:,2].mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    s.mesh('tf_'+n,m,'f');a=np.radians(30);u=np.array([-np.sin(a),0,np.cos(a)]);x=np.array([np.cos(a),0,np.sin(a)]);y=np.array([0,1.,0]);c=u*3;s.mesh('tf_e',Mesh([c-x*2-y*2,c+x*2-y*2,c+x*2+y*2,c-x*2+y*2],[[0,2,1],[0,3,2]]).flat(),'e',flat=True)
    s.raw(f'camera c p={8*np.sin(a)},0,{8*np.cos(a)} at=0,0,0 fov=7.2 w=60 h=600');s.save(f'test_film_{n}.txt')
s=SceneW();s.mat('e',type='emit',emit='d65',lum=1);s.mesh('fu_e',sphere([0,0,0],20,48,24).xf(M=np.diag([-1.,1,1])),'e',flat=True)
s.mat('dia',type='diel',n='diamond');s.mat('sf',type='diel',n='sf11');s.mat('film',type='shell',film='water');s.mat('oil',type='filmw',film='oil',n='water');s.mat('hair',type='hair',eum=0.0,phe=0.0,bm=0.2,bn=0.3,hvar=0);s.mat('white',type='princ',lch=(1.0,0.0,0),f0=0)
s.mesh('fu_d',gems.brilliant().xf(scale=[.42]*3,M=rotm([1,0,0],60),t=[-1.5,0.5,0]),'dia',flat=True);b=sphere([0,0,0],1,96,48);b.C=np.full((len(b.P),3),420.);s.mesh('fu_f',b.xf(scale=[.42]*3,t=[-.5,.5,0]),'film');s.mesh('fu_o',b.xf(scale=[.42]*3,t=[.5,.5,0]),'oil');s.mesh('fu_s',box([-.3,-.3,-.3],[.3,.3,.3]).xf(M=rotm([1,1,0],35),t=[1.5,.5,0]),'sf',flat=True);s.mesh('fu_w',sphere([-.5,-.5,0],.42),'white')
s.curves('fu_h',[np.array([[0.5+(k-20)*0.02,-.9,0],[0.5+(k-20)*0.02,-.5,0],[0.5+(k-20)*0.02,-.1,0]]) for k in range(41)],'hair',0.0085,1.0);s.raw('camera c p=0,0,6 at=0,0,0 fov=22 w=400 h=200');s.save('test_furnace.txt')
