"""他区画の形状と、港の船・桟橋・舟小屋・氷の重なり検査(水際 coast_dist<20 と水上のみ)。clash.py [区画...]"""
import sys,os;H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));sys.path[:0]=[R,H]
import numpy as np
from scipy.spatial import cKDTree
from core import out as O, terrain as T
import layout as Y
P=[];N=[]
def add(n,V):
    s=(V[:,2]>-.6)&(V[:,2]<9.)&(V[:,1]<700);V=V[s]
    if len(V): cd=T.coast_dist(V[:,0],V[:,1]);V=V[cd<20];P.append(V[:,:2]);N.extend([n]*len(V))
vert=lambda p:(p['mesh'] if 'mesh' in p else p)['V']
for part in sys.argv[1:] or ['farshore','street','town']:
    d=O.load(part)
    for k,m in d['meshes'].items(): add(f'{part}:{k}',np.asarray(m['V']))
    for k,I in d['inst'].items():
        V=np.asarray(vert(d['protos'][k]));V=V[::max(1,len(V)//1500)]
        for M,_,_ in I:
            if M[1,3]<760: add(f'{part}:{k}',V@M[:3,:3].T+M[:3,3])
P=np.concatenate(P);N=np.array(N);print('他区画の点',len(P),{n:int((N==n).sum()) for n in np.unique(N) if (N==n).sum()>300});t=cKDTree(P)
h=O.load('harbor');SZ={**Y.LB,'bh0':(9.,6.8),'bh1':(9.,6.8),'bh2':(9.,6.8),'bh3':(9.,6.8),'bh4':(9.,6.8),'jetty0':(12.,2.),'jetty1':(17.,2.)};bad={}
for k,I in h['inst'].items():
    if k.startswith(('folk','gull','fly','duck')): L,B=(.6,.6)
    else: L,B=SZ.get(k,(2.,2.))
    for M,_,_ in I:
        x,y=M[0,3],M[1,3]
        if float(T.coast_dist(x,y))>20 or k.startswith('fly'): continue
        u=np.array([M[0,0],M[1,0]]);u/=np.linalg.norm(u);i=t.query_ball_point([x,y],max(L,B)*(1. if k[:3]=='jet' else .5)+.3)
        if not i: continue
        q=P[i]-[x,y];al=q@u;ac=np.abs(q@np.array([-u[1],u[0]]));s=((al>0)&(al<L) if k[:3]=='jet' else np.abs(al)<L/2)&(ac<B/2)
        if s.any(): bad.setdefault(k,[]).append((round(float(x)),round(float(y)),int(s.sum()),np.unique(N[np.array(i)[s]])[0]))
for k,v in bad.items(): print(k,len(v),v[:9])
F=np.asarray(h['meshes']['floes']['V']);print('蓮葉氷の頂点と接触',int((t.query(F[:,:2],distance_upper_bound=.35)[0]<.35).sum()),'/',len(F))
