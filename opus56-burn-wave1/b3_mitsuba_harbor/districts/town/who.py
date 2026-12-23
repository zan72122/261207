"""監査カメラの画素が何に当たるか: who.py カメラ名 区画,区画 x,y x,y ...  (cameras.json は critique/r2)"""
import sys,json,os,numpy as np;R0=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,R0)
from core import out as O
from core.mb import xf
L={c['name']:c for c in json.load(open(R0+'/critique/r2/cameras.json'))};cn=[k for k in L if sys.argv[1] in k][0];c=L[cn];W,H=1280,720
o=np.array(c['o'],float);t=np.array(c['t'],float);f=t-o;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1.]);r/=np.linalg.norm(r);u=np.cross(r,f);k=W/2/np.tan(np.radians(c['fov']/2))
Q=[tuple(float(v) for v in a.split(',')) for a in sys.argv[3:]];R=np.array([f*k+r*(x-W/2)-u*(y-H/2) for x,y in Q]);R/=np.linalg.norm(R,axis=1,keepdims=True)
best=[(1e9,'-',None)]*len(Q)
def hit(V,F,mats,M,tag):
    A=V[F[:,0]];B=V[F[:,1]]-A;C=V[F[:,2]]-A
    for i,d in enumerate(R):
        p=np.cross(d,C);det=(B*p).sum(1);det=np.where(abs(det)<1e-12,1e-12,det);T=o-A;a=(T*p).sum(1)/det;q=np.cross(T,B);b=(q@d)/det;s=(C*q).sum(1)/det;ok=(a>=0)&(b>=0)&(a+b<=1)&(s>.3)
        if ok.any():
            j=np.where(ok,s,1e9).argmin()
            if s[j]<best[i][0]: best[i]=(s[j],tag+' / '+mats[M[j]],(o+d*s[j]).round(1))
for n in sys.argv[2].split(','):
    d=O.load(n)
    for a,m in d['meshes'].items():
        if len(m['F']): hit(m['V'].astype(float),m['F'].astype(int),m['mats'],m['M'],f'{n}:{a}')
    for a,p in d['protos'].items():
        V=p['mesh']['V'].astype(float)
        if len(V)==0: continue
        cc=(V.min(0)+V.max(0))/2;RR=np.linalg.norm(V.max(0)-V.min(0))/2
        for M,_,_ in d['inst'].get(a,[]):
            M=M.astype(float);q=xf(cc[None],M)[0]-o;rr=RR*np.linalg.norm(M[:3,0])
            if (np.linalg.norm(q-np.outer(R@q,np.ones(3))*R,axis=1)<rr).any(): hit(xf(V,M),p['mesh']['F'].astype(int),p['mesh']['mats'],p['mesh']['M'],f'{n}:{a}@({M[0,3]:.0f},{M[1,3]:.0f})')
print(cn)
for q,b in zip(Q,best): print(' ',q,round(b[0],1),b[1],b[2])
