"""散布増幅器: ポアソン円盤+マスク+地形投影、等高線沿いの街路割り付け。"""
import numpy as np
from . import terrain as T, native as nt
from .mb import trans, rotz, scale, I4, nrm, frame
def poisson(rng,x0,x1,y0,y1,r,mask=None,k=1.6,maxn=400000):
    """r: 最小間隔(定数か f(P)->配列)。mask(P)->0..1 の採択確率。格子揺らし+間引きの高速版"""
    rf=r if callable(r) else (lambda P:np.full(len(P),float(r)));r0=float(np.min(rf(np.stack([rng.uniform(x0,x1,4000),rng.uniform(y0,y1,4000)],-1))));n=int(min((x1-x0)*(y1-y0)/(r0*r0)*k,maxn));P=np.stack([rng.uniform(x0,x1,n),rng.uniform(y0,y1,n)],-1)
    if mask is not None: P=P[rng.random(len(P))<mask(P)]
    R=rf(P);cs=max(R.max(),1e-6);g={};keep=[]
    for i,(p,q) in enumerate(zip(P,R)):
        c=(int((p[0]-x0)//cs),int((p[1]-y0)//cs));ok=True
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                for j in g.get((c[0]+dx,c[1]+dy),()):
                    if (P[j,0]-p[0])**2+(P[j,1]-p[1])**2<max(q,R[j])**2*.999 and min(q,R[j])>0 and (P[j,0]-p[0])**2+(P[j,1]-p[1])**2<((q+R[j])/2)**2: ok=False;break
                if not ok:break
            if not ok:break
        if ok: g.setdefault(c,[]).append(i);keep.append(i)
    return P[keep]
def on_ground(P,yaw=None,s=1.,sink=0.,align=0.,rng=None,height=T.height):
    """地形に載せる 4x4 のリスト。align: 0=鉛直 1=地面法線に沿う"""
    P=np.asarray(P);z=height(P[:,0],P[:,1]);n=T.normal(P[:,0],P[:,1]) if align>0 else None;yaw=(rng.uniform(0,360,len(P)) if rng is not None else np.zeros(len(P))) if yaw is None else np.broadcast_to(yaw,(len(P),));s=np.broadcast_to(s,(len(P),));o=[]
    for i,p in enumerate(P):
        M=trans(p[0],p[1],z[i]-sink)
        if align>0: u=nrm(np.array([0,0,1.])*(1-align)+n[i]*align);x=nrm(np.cross([0,1.,0],u));M=M@frame((0,0,0),x,np.cross(u,x),u)
        o.append(M@rotz(yaw[i])@scale(s[i]))
    return o
def rows(line,widths,rng,setback=0.,gap=(.0,1.2),side=1,jitter=1.5):
    """折れ線 line に沿って家を並べる。widths: f(rng)->(番号,間口) 。戻り [(番号, x,y, yaw度)]。家は局所 -Y が正面で道を向く。side: 道の左(+1)/右(-1)"""
    line=np.asarray(line,float);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))]);s=rng.uniform(0,3);out=[]
    while True:
        k,w=widths(rng)
        if s+w>L[-1]: break
        c=s+w/2;p=np.array([np.interp(c,L,line[:,j]) for j in(0,1)]);a=np.array([np.interp(s,L,line[:,j]) for j in(0,1)]);b=np.array([np.interp(s+w,L,line[:,j]) for j in(0,1)]);t=nrm(b-a);n=np.array([-t[1],t[0]])*side;q=p+n*setback;out.append((k,q[0],q[1],np.degrees(np.arctan2(n[1],n[0]))-90+rng.normal(0,jitter)));s+=w+rng.uniform(*gap)
    return out
def foot(x,y,yaw,w,d,front=True):
    """家の敷地四隅(正面中央が (x,y)、奥行きは局所+Y)"""
    a=np.radians(yaw);c,s=np.cos(a),np.sin(a);q=np.array([[-w/2,0],[w/2,0],[w/2,d],[-w/2,d]]);return np.stack([x+q[:,0]*c-q[:,1]*s,y+q[:,0]*s+q[:,1]*c],-1)
class Occupancy:
    """敷地の重なり判定(分離軸)。区画間の衝突回避にも使う"""
    def __init__(s): s.p=[]
    def free(s,q,m=.0):
        c=q.mean(0);r=np.linalg.norm(q-c,axis=1).max()
        for p,pc,pr in s.p:
            if np.linalg.norm(pc-c)>r+pr: continue
            sep=False
            for A in(q,p):
                for i in range(len(A)):
                    e=A[(i+1)%len(A)]-A[i];n=np.array([-e[1],e[0]])/(np.linalg.norm(e)+1e-9);a=q@n;b=p@n
                    if a.max()+m<=b.min() or b.max()+m<=a.min(): sep=True;break
                if sep:break
            if not sep:return False
        return True
    def add(s,q): s.p.append((q,q.mean(0),np.linalg.norm(q-q.mean(0),axis=1).max()))
