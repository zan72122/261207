"""納品画角と投影。origin/target はワールド座標m、fov は水平画角(度)"""
import numpy as np
from . import terrain as T
Z0=float(T.street_z(0.))
PRINCESS=(.62,.0)            # 姫の立ち位置(両足の中心)。-Y(カメラ=坂上)へ歩いてくる
KEY_LAMP=(-3.50,1.80,3.20)   # 主光源の街灯: x,y と路面からの火屋の高さ(姫の斜め後ろ左)
CAM=dict(
 full=dict(o=(.35,-5.3,Z0+1.95),t=(-6.6,80.,Z0-5.6),fov=66.),
 princess=dict(o=(.15,-3.1,Z0+1.55),t=(.62,0.,Z0+.66),fov=34.),
 face=dict(o=(.18,-1.25,Z0+1.32),t=(.62,-.02,Z0+1.10),fov=22.),
 mid=dict(o=(-5.6,16.,T.street_z(16.)+4.6),t=(-13.,150.,12.8),fov=40.),
 far=dict(o=(.35,-5.3,Z0+1.95),t=(-165.,480.,14.),fov=11.),
 far2=dict(o=(.35,-5.3,Z0+1.95),t=(-20.,760.,24.),fov=16.),
 aerial=dict(o=(-120.,-330.,420.),t=(-20.,330.,0.),fov=58.),
 material=dict(o=(-2.9,-3.4,Z0+1.35),t=(-4.6,-.6,Z0+.85),fov=30.),
)
def project(P,cam='full',res=(3840,2160)):
    """ワールド座標→画素(x,y)と距離。画面外/背面の確認に使う"""
    c=CAM[cam];o=np.asarray(c['o'],float);f=np.asarray(c['t'],float)-o;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1.]);r/=np.linalg.norm(r);u=np.cross(r,f);q=np.atleast_2d(np.asarray(P,float))-o;z=q@f;k=res[0]/2/np.tan(np.radians(c['fov']/2));return np.stack([res[0]/2+q@r/z*k,res[1]/2-q@u/z*k,z],-1)
