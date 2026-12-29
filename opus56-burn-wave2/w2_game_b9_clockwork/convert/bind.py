#!/usr/bin/env python3
"""二つの時刻に組んだ世界を比べ、動いた物がどの軸に付いているかを決める。usage: bind.py DIR_A DIR_B MECH.json DT OUT.tsv"""
import sys,json,numpy as np,collections
A_,B_,mj,dt,out=sys.argv[1:6]; dt=float(dt)
def rd(d):
    I=[l.rstrip('\n').split('\t') for l in open(d+'/insts.tsv')]
    return [(int(i[1]),int(i[2])) for i in I],np.array([[float(v) for v in i[5].split()] for i in I]),np.array([int(i[4]) for i in I])
ka,Xa,sa=rd(A_); kb,Xb,_=rd(B_)
pa=[];pb=[];i=j=0
while i<len(ka) and j<len(kb):
    if ka[i]==kb[j]: pa.append(i);pb.append(j);i+=1;j+=1;continue
    for s in range(1,9):
        if ka[i:i+4]==kb[j+s:j+s+4]: j+=s;break
        if ka[i+s:i+s+4]==kb[j:j+4]: i+=s;break
    else: i+=1;j+=1
pa=np.array(pa);pb=np.array(pb);A=Xa[pa];B=Xb[pb];mv=np.abs(A-B).max(1)>2e-5
S=json.load(open(mj))['shafts'];sp=np.array([s['p'] for s in S]);sA=np.array([s['A'] for s in S]);sw=np.array([s['w'] for s in S])
M=lambda x:np.array(x[:9]).reshape(3,3).T
n=0;miss=0
with open(out,'w') as f:
    for i,s in enumerate(sa):
        if s>=0: f.write(f'{i}\t{s}\n')
    for q in np.nonzero(mv)[0]:
        if sa[pa[q]]>=0: continue
        a,b=A[q],B[q];R=M(b)@np.linalg.inv(M(a));w=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]])/2;s=np.linalg.norm(w);ang=np.arctan2(s,(np.trace(R)-1)/2)
        if s<1e-6: miss+=1;continue
        c=[]
        for k in np.nonzero(np.abs(sA@(w/s))>.999)[0]:
            th=sw[k]*dt;ax=sA[k];p=a[9:]-sp[k];pr=sp[k]+p*np.cos(th)+np.cross(ax,p)*np.sin(th)+ax*(ax@p)*(1-np.cos(th));c.append((np.linalg.norm(pr-b[9:])+abs(th*np.sign(ax@w)-ang),k))
        c.sort()
        if c and c[0][0]<2e-3: f.write(f'{pa[q]}\t{c[0][1]}\n');n+=1
        else: miss+=1
print(f'moved {mv.sum()}, bound to a shaft {n} (+ gears and shafts), left for keyframes {miss}')
