"""C++ 増幅器の ctypes ラッパ。初回 import 時に自動ビルドする。"""
import ctypes as C, numpy as np, os, subprocess, fcntl
_d=os.path.dirname(os.path.abspath(__file__)); _so=_d+'/hb.so'; _src=_d+'/hb.cpp'
with open(_d+'/.lock','w') as _l:
    fcntl.flock(_l,fcntl.LOCK_EX)
    if not os.path.exists(_so) or os.path.getmtime(_so)<os.path.getmtime(_src):
        subprocess.check_call(['g++','-O3','-march=native','-fopenmp','-shared','-fPIC','-std=c++17','-o',_so,_src])
L=C.CDLL(_so)
def _p(a,t): return a.ctypes.data_as(C.POINTER(t))
f32=C.c_float
def fbm(P,freq=1.,oct=5,lac=2.,gain=.5,seed=0,kind='fbm'):
    """P: (...,2|3) → 同形 (...)。値域おおよそ[-1,1]。kind: fbm|ridged|billow"""
    P=np.asarray(P,np.float32); sh=P.shape[:-1]
    if P.shape[-1]==2: P=np.concatenate([P,np.zeros(sh+(1,),np.float32)+.37],-1)
    P=np.ascontiguousarray(P.reshape(-1,3)); o=np.zeros(len(P),np.float32)
    L.fbm(_p(P,f32),C.c_int64(len(P)),f32(freq),oct,f32(lac),f32(gain),C.c_uint32(seed&0xffffffff),{'fbm':0,'ridged':1,'billow':2}[kind],_p(o,f32)); return o.reshape(sh)
def raster_top(V,F,x0,y0,res,nx,ny):
    V=np.ascontiguousarray(V,np.float32);F=np.ascontiguousarray(F,np.uint32)
    Z=np.zeros((ny,nx),np.float32);N=np.zeros((ny,nx),np.float32);I=np.zeros((ny,nx),np.int32)
    L.raster_top(_p(V,f32),_p(F,C.c_uint32),C.c_int64(len(F)),C.c_double(x0),C.c_double(y0),C.c_double(res),nx,ny,_p(Z,f32),_p(N,f32),_p(I,C.c_int32)); return Z,N,I
L.snow_relax.restype=C.c_double
def snow_relax(B,mask,S,res,tan_rep=1.2,iters=60):
    B=np.ascontiguousarray(B,np.float32);m=np.ascontiguousarray(mask,np.uint8);S=np.array(S,np.float32,order='C')
    mv=L.snow_relax(_p(B,f32),_p(m,C.c_uint8),_p(S,f32),B.shape[1],B.shape[0],f32(res),f32(tan_rep),iters); return S,mv
def edt(mask):
    m=np.ascontiguousarray(mask,np.uint8);o=np.zeros(m.shape,np.float32);L.edt(_p(m,C.c_uint8),m.shape[1],m.shape[0],_p(o,f32));return o
def fastscape(H,U,dx,steps=50,K=2e-3,m=.45,diff=.05,sea=0.):
    """河川浸食。H(ny,nx) m, U: 1stepの隆起量。戻り値 (H, 集水面積)"""
    H=np.array(H,np.float32,order='C');U=np.ascontiguousarray(np.broadcast_to(U,H.shape),np.float32);A=np.zeros_like(H)
    L.fastscape(_p(H,f32),_p(U,f32),H.shape[1],H.shape[0],f32(dx),steps,f32(K),f32(m),f32(diff),f32(sea),_p(A,f32));return H,A
