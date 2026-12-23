"""組立と同じ規則で灯り数を数える"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core import out as O
from collections import Counter
d=O.load('street');n=Counter();bag=set()
def add(l,M,nm):
    if l['kind']=='sphere': n[nm]+=1;return
    V=l['V']@M[:3,:3].T+M[:3,3];c=V.mean(0);r=np.hypot(c[0],c[1])
    if r<70: n[nm]+=1;return
    g=9. if r<260 else 22.;F=l['F'];q=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);q=q/(np.linalg.norm(q)+1e-12);k=(l['spd'],round(np.log(l['L'])/.4),*np.round(q*1.3).astype(int),*(c//g).astype(int))
    if k not in bag: bag.add(k);n['bag']+=1
for pn,pr in d['protos'].items():
    for M,seed,lit in d['inst'].get(pn,[]):
        if not pr['lights'] or lit<=0: continue
        r=np.random.default_rng(seed*7919+13);on={};acc={}
        for l in pr['lights']:
            gk=l['group'] or id(l)
            if gk not in on: on[gk]=r.random()<l['p']*lit
            if not on[gk]: r.random();continue
            L=l['L']*(.72+.56*r.random())
            if l['kind']=='sphere': add(l,M,pn);continue
            V,F=l['V'],l['F'];q=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);q=q/(np.linalg.norm(q)+1e-12);acc.setdefault((l['spd'],round(np.log(L)/.35),*np.round(q*1.4).astype(int)),[]).append((V,F,L))
        for (sp,*_),v in acc.items(): V=np.concatenate([x[0] for x in v]);add(dict(kind='mesh',V=V,F=v[0][1],spd=sp,L=float(np.mean([x[2] for x in v]))),M,pn)
for l in d['lights']: add(l,np.eye(4),'world')
print(sum(n.values()),n.most_common(40))
