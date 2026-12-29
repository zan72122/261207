"""宝石カット: 平面群の半空間交差で実際のファセット配置を作る"""
import numpy as np
from scipy.spatial import HalfspaceIntersection, ConvexHull
from geolib import *
def poly(planes):
    """planes: (n(3), d) で n·x<=d。原点は内部。共面三角形は同一面法線になる(flat 書き出し)"""
    A=np.array([[*n,-d] for n,d in planes],float);hs=HalfspaceIntersection(A,np.zeros(3));P=np.unique(np.round(hs.intersections,9),axis=0);h=ConvexHull(P,qhull_options='QJ Pp') if False else ConvexHull(P);F=[];c=P.mean(0)
    # 面ごとに多角形を作り直す(平面の法線で正確に)
    for n,d in planes:
        n=np.asarray(n,float);i=np.where(np.abs(P@n-d)<1e-6)[0]
        if len(i)<3: continue
        q=P[i];m=q.mean(0);u=nrm(q[0]-m);v=np.cross(n,u);a=np.arctan2((q-m)@v,(q-m)@u);i=i[np.argsort(a)]
        for k in range(1,len(i)-1): F.append([i[0],i[k],i[k+1]])
    return Mesh(P,F)
def pl(az,ang,r,h,sx=1,sy=1):
    """方位 az、水平からの傾き ang の面が (半径r, 高さh) を通る。sx,sy は楕円化"""
    a=np.radians(az);t=np.radians(ang);n=np.array([np.sin(t)*np.cos(a),np.cos(t),np.sin(t)*np.sin(a)]);p=np.array([r*np.cos(a),h,r*np.sin(a)]);d=n@p
    if sx!=1 or sy!=1: n=n/np.array([sx,1,sy]);l=np.linalg.norm(n);n=n/l;d=d/l
    return n,d
def brilliant(table=0.56,crown=34.5,pav=40.8,girdle=0.035,sx=1,sy=1,star=22,ug=41.0,lg=42.0,ng=64):
    hg=girdle/2;ht=hg+(1-table)*np.tan(np.radians(crown));L=[(np.array([0,1.,0]),ht)];c=np.cos(np.radians(11.25))
    for k in range(8): L+=[pl(45*k,crown,1,hg,sx,sy),pl(45*k+22.5,star,table*np.cos(np.radians(22.5)),ht,sx,sy)];n,d=pl(45*k,pav,1,hg,sx,sy);L.append((n*[1,-1,1],d))
    for k in range(16): L.append(pl(11.25+22.5*k,ug,c,hg,sx,sy));n,d=pl(11.25+22.5*k,lg,c,hg,sx,sy);L.append((n*[1,-1,1],d))
    for k in range(ng): L.append(pl(360*(k+.5)/ng,90,1,0,sx,sy))
    L.append((np.array([0,-1.,0]),hg+np.tan(np.radians(pav))*0.985));return poly(L)
def step(lx=1.0,ly=0.78,corner=0.80,crown=((52,0.0),(42,0.10),(32,0.22)),pavn=((55,0.0),(46,0.16),(38,0.36)),girdle=0.05,table=0.24):
    """エメラルドカット(ステップカット)。辺4+角4 を段ごとに"""
    L=[];hg=girdle/2
    dirs=[(0,lx),(180,lx),(90,ly),(270,ly)]+[(a,corner*np.hypot(lx,ly)*0.98) for a in (45,135,225,315)]
    def prof(steps,ins): # 段の内側へ ins だけ入った点の高さを積み上げる
        out=[];h=hg;prev=0;pa=steps[0][0]
        for a,i in steps: h+=(i-prev)*np.tan(np.radians(pa));out.append((a,i,h));prev=i;pa=a
        return out,h,prev,pa
    cr,h,prev,pa=prof(crown,0);ht=h+(table+0.08-prev)*np.tan(np.radians(pa))
    pv,h2,p2,pb=prof(pavn,0)
    for az,r in dirs:
        L.append(pl(az,90,r,0))
        for a,i,hh in cr: L.append(pl(az,a,r-i,hh))
        for a,i,hh in pv: n,d=pl(az,a,r-i,hh);L.append((n*[1,-1,1],d))
    L.append((np.array([0,1.,0]),ht));return poly(L)
def rose_drop(n=8):
    """雫形ペンダント(ブリオレット風)"""
    L=[]
    for k in range(n):
        for a,r,h,o in ((90,1,0,0),(62,0.97,0.30,.5),(28,0.45,1.75,0)): L.append(pl(360*(k+o)/n,a,r,h))
        for a,r,h,o in ((60,0.96,0.35,.5),(35,0.62,0.78,0)): q,d=pl(360*(k+o)/n,a,r,h);L.append((q*[1,-1,1],d))
    return poly(L)
