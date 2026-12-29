"""検証シーン: (1) SF11 プリズムのスペクトル位置 (2) OKLCH 色票の往復"""
import numpy as np,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geolib import *
def prism(side,length,ang=0):
    r=side/np.sqrt(3);a=np.radians([90,210,330]);q=np.stack([r*np.cos(a),r*np.sin(a)],1);P=np.concatenate([np.column_stack([q,np.full(3,-length/2)]),np.column_stack([q,np.full(3,length/2)])])
    return hull(P).flat()
s=SceneW()
s.mat('glass',type='diel',n='sf11',caster=1); s.mat('wall',type='princ',lch=(0.93,0.01,90),f0=0)
s.mesh('t_prism',prism(0.06,0.10),'glass',flat=True)
# 最小偏角(589nm)入射: 入射角 i = asin(n sin30)
n=1.7845; i=np.degrees(np.arcsin(n/2)); d=2*i-60; phi=-d/2   # 入射方向は水平から +d/2 上向き…頂点上向きなら底辺側(下)へ曲がる
u=np.array([np.cos(np.radians(d/2)),np.sin(np.radians(d/2)),0]); out=np.array([np.cos(np.radians(d/2)),-np.sin(np.radians(d/2)),0])
D=1.0; ex=np.array([0.02,0,0]); en=np.array([-0.02,0,0]); c=ex+out*D; # 出射方向に垂直な壁
t=np.array([-out[1],out[0],0]); w=np.array([0,0,1.]); hw=0.35
P=np.array([c-t*hw-w*hw,c+t*hw-w*hw,c+t*hw+w*hw,c-t*hw+w*hw]); s.mesh('t_wall',Mesh(P,[[0,1,2],[0,2,3]]),'wall',flat=True)
ap=en-u*0.5; v=np.cross(u,w); s.raw(f"sundir sun d={','.join(map(str,u))}"); s.raw(f"aperture sun c={','.join(map(str,ap))} u={','.join(map(str,v*0.0005))} v=0,0,0.02 E=1 spd=d65 cone=0.0002")
cam=c-out*0.45+w*0.0
s.raw(f"camera wall p={','.join(map(str,c-out*0.55+t*0.0))} at={','.join(map(str,c))} up={','.join(map(str,t))} fov=22 w=400 h=800")
s.save('test_prism.txt'); np.save(os.path.join(DATA,'t_info.npy'),np.array([d,D]))
# 色票: 白色 D65 の広い面光源の下で
s=SceneW(); cols=[(0.62,0.21,25),(0.75,0.15,85),(0.7,0.17,145),(0.6,0.12,230),(0.45,0.18,295),(0.9,0.03,60),(0.3,0.04,290),(0.82,0.1,350)]
s.mat('lamp',type='emit',emit='d65',lum=1)
s.mesh('t_lamp',sphere([0,0,0],50,32,16).xf(M=np.diag([-1.,1,1])),'lamp',flat=True)
for k,q in enumerate(cols):
    s.mat(f'c{k}',type='princ',lch=q,f0=0); x=(k%4-1.5);y=(k//4-0.5); s.mesh(f't_c{k}',Mesh([[x-.4,y-.4,0],[x+.4,y-.4,0],[x+.4,y+.4,0],[x-.4,y+.4,0]],[[0,1,2],[0,2,3]]),f'c{k}',flat=True)
s.raw('camera c p=0,0,4 at=0,0,0 fov=32 w=400 h=200'); s.save('test_color.txt')
