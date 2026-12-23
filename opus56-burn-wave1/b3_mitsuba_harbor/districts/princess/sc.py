"""sculpt.cpp の ctypes ラッパと造形の小道具"""
import ctypes as C, numpy as np, os, subprocess, fcntl
_d=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(_d));_so=ROOT+'/build/princess_sculpt.so';_src=_d+'/sculpt.cpp'
with open(ROOT+'/build/princess_so.lock','w') as _l:
    fcntl.flock(_l,fcntl.LOCK_EX)
    if not os.path.exists(_so) or os.path.getmtime(_so)<os.path.getmtime(_src): subprocess.check_call(['g++','-O3','-march=native','-fopenmp','-shared','-fPIC','-std=c++17','-o',_so,_src])
L=C.CDLL(_so);D=C.c_double;i64=C.c_int64
def p(a): return a.ctypes.data_as(C.POINTER(D))
def pi(a): return a.ctypes.data_as(C.POINTER(C.c_int))
def _f(fn,P,k=1):
    P=np.ascontiguousarray(np.asarray(P,float).reshape(-1,3));o=np.zeros((len(P),k) if k>1 else len(P));fn(p(P),i64(len(P)),p(o));return o
# 局所座標は (x, f=前方, z)。世界(模型)座標は y=-f
def head(P): return _f(L.f_head,P)
def skull(P): return _f(L.f_skull,P)
def face_reg(P): return _f(L.f_face_reg,P,8)
def lid_curve(t): t=np.ascontiguousarray(np.asarray(t,float));o=np.zeros((len(t),3));L.lid_curve(p(t),i64(len(t)),p(o));return o
_e=np.zeros(4);L.eye_const(p(_e));EX,EF,EZ,ER=_e
class Sculpt:
    """プリミティブ列SDF。順に smin/smax で重ねる"""
    def __init__(s): s.q=[]
    def _a(s,t,op,k,c,r,R=None,ex=()):
        v=np.zeros(24);v[:3]=t,op,k;v[3:6]=c;v[6:9]=r;v[9:18]=(np.eye(3) if R is None else np.asarray(R)[:3,:3].T).ravel()   # R: 局所→世界
        v[18:18+len(ex)]=ex;s.q.append(v);return s
    def ell(s,c,r,k=.01,R=None,op=0): return s._a(0,op,k,c,r,R)
    def sph(s,c,r,k=.01,op=0): return s._a(0,op,k,c,(r,)*3)
    def box(s,c,h,rd=.002,k=.01,R=None,op=0): return s._a(2,op,k,c,h,R,(rd,))
    def bump(s,c,r,amp,R=None): return s._a(3,0,amp,c,np.broadcast_to(r,3),R)
    def cap(s,a,b,r0,r1=None,k=.01,op=0):
        v=np.zeros(24);v[:3]=1,op,k;v[3:6]=a;v[6:9]=b;v[9]=r0;v[10]=r0 if r1 is None else r1;s.q.append(v);return s
    def poly(s,P,r,k=.01):
        for i in range(len(P)-1): s.cap(P[i],P[i+1],r[i],r[i+1],k)
        return s
    def __call__(s,P,M=None):
        P=np.ascontiguousarray(np.asarray(P,float).reshape(-1,3));Q=np.ascontiguousarray(np.array(s.q));M=np.ascontiguousarray((np.eye(4) if M is None else np.asarray(M,float))[:3]);o=np.zeros(len(P));L.f_prims(p(P),i64(len(P)),p(Q),len(Q),p(M),p(o));return o
def cloth(X,W,Lu,Lv,wrap,steps,iters=12,dt=.012,g=(0,0,-9.8),wind=(0,0,0),drag=2.,damp=.02,kbend=.15,thick=.0,caps=None,table=None,eps=.004,pins=None,ramp=0,ground=(-9,0,0),fr=.3):
    a,b=X.shape[:2];X=np.ascontiguousarray(X.reshape(-1,3).astype(float)).copy();W=np.ascontiguousarray(np.broadcast_to(W,(a,b)).astype(float)).copy();Lu=np.ascontiguousarray(Lu.astype(float));Lv=np.ascontiguousarray(Lv.astype(float))
    f=lambda v:np.ascontiguousarray(np.asarray(v,float));caps=f(np.zeros((0,8)) if caps is None else caps);g=f(g);wind=f(wind);ground=f(ground)
    if table is None: nz=nth=0;z0=dz=1.;ax=f([0]);R=f([0])
    else: z0,dz,ax,R=table;nz,nth=R.shape;ax=f(ax);R=f(R)
    if pins is None: pid=np.zeros(1,np.int32);pt=f([[0,0,0]]);n=0
    else: pid=np.ascontiguousarray(np.asarray(pins[0],np.int32));pt=f(pins[1]);n=len(pid)
    L.cloth(a,b,int(wrap),p(X),p(W),p(Lu),p(Lv),steps,iters,D(dt),p(g),p(wind),D(drag),D(damp),D(kbend),D(thick),len(caps),p(caps),nz,nth,D(z0),D(dz),p(ax),p(R),D(eps),n,pi(pid),p(pt),ramp,p(ground),D(fr))
    return X.reshape(a,b,3)
