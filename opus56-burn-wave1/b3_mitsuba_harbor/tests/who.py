#!/usr/bin/env python
"""画像の画素が、どの区画のどの部品に当たるかを光線で調べる。
 tests/who.py 画像の場所/名前:幅:x,y[;x,y...] ...   例: critique/r3/b_far04:1280:1100,570;805,455  wip/fit3/mid:960:845,232
 (画像と同じフォルダの cameras.json を使う。名前は前方一致。幅は画像の横画素数)"""
import sys,json,os,numpy as np;R0=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R0)
from core import out as O
from core.mb import xf
Q=[]
for a in sys.argv[1:]:
    p,w,xs=a.rsplit(':',2);w=float(w);L=json.load(open(f'{R0}/{os.path.dirname(p)}/cameras.json'));c=[c for c in L if c['name'].startswith(os.path.basename(p))][0];W,H=map(float,c.get('res','16x9').split('x'));W,H=w,w*H/W
    o=np.array(c['o'],float);f=np.array(c['t'],float)-o;f/=np.linalg.norm(f);r=np.cross(f,[0,0,1.]);r/=np.linalg.norm(r);u=np.cross(r,f);k=W/2/np.tan(np.radians(c['fov']/2))
    for s in xs.split(';'): x,y=map(float,s.split(','));d=f*k+r*(x-W/2)-u*(y-H/2);Q.append((f"{c['name'][:12]} {x:.0f},{y:.0f}",o,d/np.linalg.norm(d)))
OO=np.array([q[1] for q in Q]);DD=np.array([q[2] for q in Q]);best=[(1e9,'(空)',None)]*len(Q)
def hit(V,F,mats,M,tag,ids):
    A=V[F[:,0]];B=V[F[:,1]]-A;C=V[F[:,2]]-A
    for i in ids:
        o,d=OO[i],DD[i];p=np.cross(d,C);det=(B*p).sum(1);det=np.where(abs(det)<1e-12,1e-12,det);T=o-A;a=(T*p).sum(1)/det;q=np.cross(T,B);b=(q@d)/det;s=(C*q).sum(1)/det;ok=(a>=0)&(b>=0)&(a+b<=1)&(s>.3)
        if ok.any():
            j=np.where(ok,s,1e9).argmin()
            if s[j]<best[i][0]: best[i]=(float(s[j]),tag+' / '+mats[M[j]],(o+d*s[j]).round(1).tolist())
def near(c,r): q=c-OO;t=(q*DD).sum(1);return [i for i in np.where((np.linalg.norm(q-DD*t[:,None],axis=1)<r)&(t>-r))[0] if t[i]-r<best[i][0]]
for n in('princess','street','town','harbor','farshore','mountains'):
    d=O.load(n)
    for a,m in d['meshes'].items():
        if len(m['F']): V=m['V'].astype(float);e=near((V.min(0)+V.max(0))/2,np.linalg.norm(V.max(0)-V.min(0))/2);e and hit(V,m['F'].astype(int),m['mats'],m['M'],f'{n}:{a}',e)
    for a,p in d['protos'].items():
        V=p['mesh']['V'].astype(float)
        if len(V)==0: continue
        cc=(V.min(0)+V.max(0))/2;RR=np.linalg.norm(V.max(0)-V.min(0))/2
        for M,_,_ in d['inst'].get(a,[]):
            M=M.astype(float);e=near(xf(cc[None],M)[0],RR*max(np.linalg.norm(M[:3,j]) for j in range(3)))
            if e: hit(xf(V,M),p['mesh']['F'].astype(int),p['mesh']['mats'],p['mesh']['M'],f'{n}:{a}@({M[0,3]:.0f},{M[1,3]:.0f})',e)
for q,b in zip(Q,best): print(f'{q[0]:26s} {b[0]:7.1f}m {b[1]} {b[2]}')
