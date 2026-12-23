"""共有地形。単位m、X=東 Y=北 Z=上、海面 z=0。全区画がこの関数を使う(変更禁止)。
coast_dist(x,y): 内陸側が正の海岸線距離 / height(x,y): 積雪面の高さ / street_x(y), street_z(y): 主街路の中心線
"""
import numpy as np, os
from . import native as nt
from scipy.ndimage import map_coordinates, gaussian_filter
COAST=np.array([(-1400,20),(-1000,60),(-800,90),(-620,110),(-480,70),(-360,95),(-250,150),(-160,190),(-90,205),(90,205),(140,215),(175,250),(200,310),(225,380),(250,450),(270,520),(290,580),(285,640),(240,690),(170,720),(80,735),(0,745),(-90,740),(-180,760),(-260,790),(-330,830),(-370,880),(-380,940),(-400,1010),(-470,1100),(-600,1200),(-1000,1350),(-1400,1450)],float)
BASIN=(-1000.,1300.,-600.,1250.)   # x0,x1,y0,y1: 盆地(町と湾)の範囲。外側は山の区画が作る
STREET_Y=(-26.,204.); STREET_HALF=4.6  # 主街路の区間と半幅
QUAY_Z=2.2
_G=dict(x0=-1400.,x1=1700.,y0=-900.,y1=1700.,r=2.)
def _sstep(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def _grid():
    global _D
    try: return _D
    except NameError: pass
    g=_G;c=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','cache');os.makedirs(c,exist_ok=True);f=c+'/coast_d.npy'
    if os.path.exists(f): _D=np.load(f);return _D
    from skimage.draw import polygon2mask
    nx=int((g['x1']-g['x0'])/g['r'])+1;ny=int((g['y1']-g['y0'])/g['r'])+1
    sea=np.concatenate([COAST,[(-1400,1450)]]);m=polygon2mask((ny,nx),np.stack([(sea[:,1]-g['y0'])/g['r'],(sea[:,0]-g['x0'])/g['r']],-1))
    m[:, :1]=m[:,1:2]
    D=np.where(m,-nt.edt(m),nt.edt(~m))*g['r'];D=gaussian_filter(D,2.);np.save(f+f'.{os.getpid()}.npy',D.astype(np.float32));os.replace(f+f'.{os.getpid()}.npy',f);_D=D;return D
def coast_dist(x,y):
    g=_G;x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));return map_coordinates(_grid(),[np.atleast_1d((y-g['y0'])/g['r']),np.atleast_1d((x-g['x0'])/g['r'])],order=1,mode='nearest').reshape(x.shape)
def street_x(y): return -8*_sstep(14,75,y)+12*_sstep(75,150,y)-4*_sstep(150,204,y)
def prof(d):
    """海岸からの距離→標高(町の斜面)"""
    d=np.asarray(d,float);t=np.clip((d-26)/179,0,None);z=QUAY_Z+31.8*np.where(t<1.35,t**1.15,1.35**1.15+(t-1.35)*.9);return np.where(z<130,z,130+90*np.tanh((z-130)/90))
def street_z(y): return prof(205-np.asarray(y,float))
def height(x,y):
    x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));d=coast_dist(x,y);P=np.stack([x,y],-1)
    land=prof(d);k=_sstep(35,130,d)
    land=land+k*(5.0*nt.fbm(P,1/240.,3,seed=11)+1.6*nt.fbm(P,1/60.,3,seed=12))
    far=_sstep(500,1000,y)*_sstep(60,500,d);land=land+far*70*(.5+nt.fbm(P,1/600.,4,seed=13))   # 遠岸は背後へ急に高まる
    sea=-np.clip(1.2-d*.10,0,14)
    z=np.where(d>0,np.where(d<3,sea*0-1.2+(QUAY_Z+1.2)*np.clip(d/3,0,1),land),sea)
    # 主街路の回廊: 横断方向に平ら。西側(左)は石垣で落として眺望を開く
    dx=x-street_x(y);zs=street_z(y);w=(1-_sstep(STREET_HALF+1.2,STREET_HALF+22,np.abs(dx)))*_sstep(-60,-30,y)*(1-_sstep(196,212,y))
    zc=zs-5.0*_sstep(6.2,13.,-dx)*_sstep(-24,-12,y)*(1-_sstep(24,48,y))
    return np.where(d>3,z*(1-w)+zc*w,z)
def normal(x,y,e=1.):
    n=np.stack([height(x-e,y)-height(x+e,y),height(x,y-e)-height(x,y+e),np.full(np.broadcast(x,y).shape,2*e)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)
def iso_road(d0,step=4.,xr=(-600,400),yr=(-300,1100)):
    """海岸線からの距離 d0 の等距離線(=等高線に近い横道)を折れ線のリストで返す"""
    from skimage.measure import find_contours
    g=_G;out=[]
    for c in find_contours(_grid(),d0):
        p=np.stack([c[:,1]*g['r']+g['x0'],c[:,0]*g['r']+g['y0']],-1);k=(p[:,0]>xr[0])&(p[:,0]<xr[1])&(p[:,1]>yr[0])&(p[:,1]<yr[1]);idx=np.flatnonzero(np.diff(np.concatenate([[0],k.astype(int),[0]])))
        for a,b in zip(idx[::2],idx[1::2]):
            q=p[a:b]
            if len(q)<4: continue
            L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]);t=np.arange(0,L[-1],step);out.append(np.stack([np.interp(t,L,q[:,0]),np.interp(t,L,q[:,1])],-1))
    return out
