"""遠岸区画の共有部品: 道の割り付け、低面数の灯り、小物の複製元。"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core.mb import *
from core import out as O, terrain as T, grammar as G, snow as S, scatter as SC, trees as TR, sdf as D, native as nt
LQ=O.Out.light_quad;LM=O.Out.light_mesh;LS=O.Out.light_sphere
CASTLE=(50.,866.);PLAZA=(-62.,787.)
def H(x,y): return T.height(x,y)
def h1(x,y): return float(T.height(float(x),float(y)))
def ball(c,r,n=6,k=4):
    m=MB();m.sphere(c,r,'x',n,k);return m
def snowed(m,depth=.18,res=.12,**k):
    """build 済み + 積雪"""
    b=m.build() if hasattr(m,'build') else m;c=S.cap(b,depth=depth,res=res,**k);f=MB();f.add(b);f.add(c);return f.build()
def fan(m,P,mat,**k): m.poly(np.asarray(P,float),mat,**k)
def lights_filter(L,back=.35,maxn=None):
    """遠岸では北向き(裏)の窓灯りの多くは見えない: 点灯確率を落として灯り数を節約"""
    o=[]
    for l in L:
        if l['kind']=='mesh':
            V,F=l['V'],l['F'];n=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]])
            if n[1]>.7*np.linalg.norm(n): l=dict(l,p=l['p']*back)
            if l['spd'] in('oil','tungsten') and l['L']<60: l=dict(l,spd='window' if l['spd']=='tungsten' else 'window_dim')
        o.append(l)
    return o
def road_lines(d,xr=(-420,330),yr=(655,1130)):
    """遠岸側の等距離線。向きは必ず『左=内陸』にそろえる"""
    o=[]
    for q in T.iso_road(d,step=3.,xr=xr,yr=yr):
        if len(q)<8: continue
        i=len(q)//2;t=nrm(q[i+1]-q[i-1]);n=np.array([-t[1],t[0]]);
        if T.coast_dist(*(q[i]+n*6))<T.coast_dist(*(q[i]-n*6)): q=q[::-1]
        # 角を丸める
        k=np.array([1,2,3,2,1.]);k/=k.sum();p=np.pad(q,((2,2),(0,0)),'edge');q=np.stack([np.convolve(p[:,j],k,'valid') for j in(0,1)],-1);o.append(q)
    return o
def resample(L,step):
    L=np.asarray(L,float);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(L[:,:2],axis=0),axis=1))]);n=max(2,int(s[-1]/step)+1);t=np.linspace(0,s[-1],n);return np.stack([np.interp(t,s,L[:,j]) for j in range(L.shape[1])],-1),t
def tangents(P): t=nrm(np.gradient(P[:,:2],axis=0));return t,np.stack([-t[:,1],t[:,0]],-1)
