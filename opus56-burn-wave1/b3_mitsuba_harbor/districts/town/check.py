"""自己検査: build/town.pkl を読み、浮き・貫通・越境・屋根高さ・予算を数える。"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from field import *
import layout as LY
from core import out as O
F=Field();d=O.load('town');F.Z=F.base+d['delta'][0]['dz'];F.mask=np.ones_like(F.mask);F._F=None
P=d['protos'];HN=[n for n in P if n[:4] in('cot_','two_','thr_','fou_','ware','row_','cour','barn') or n in('inn','townhall','mansion','chapel')];bad=dict(float_=0,buried=0,out=0,roof34=0,overlap=0);Q=[];top=[]
for n in HN:
    V=P[n]['mesh']['V'];g=V[V[:,2]>.6];b=(g[:,0].min(),g[:,0].max(),max(g[:,1].min(),-.2),g[:,1].max());zt=float(V[:,2].max())
    for M,_,_ in d['inst'][n]:
        s=np.linalg.norm(M[:3,0]);yaw=np.degrees(np.arctan2(M[1,0],M[0,0]));f=LY.fbox(M[0,3],M[1,3],yaw,[s*v for v in b]);z=F.H(f[:,0],f[:,1]);bad['float_']+=z.min()<M[2,3]+(V[:,2].min()+.03)*s;c=f.mean(0);(z.min()<M[2,3]+(V[:,2].min()+.03)*s or z.max()>M[2,3]+1.4) and print('  要確認',n,np.round(c,1),'床',round(float(M[2,3]),2),'地面',z.min().round(2),z.max().round(2));bad['buried']+=bool(z.max()>M[2,3]+1.4);bad['out']+=not allowed(f[:,0],f[:,1],-.2).all();Q.append((n,f,s));t=M[2,3]+s*zt
        if LY.sector(*c) in('T1',) and LY.in_view(*c) and n!='townhall': top.append(t);bad['roof34']+=t>34
def sep(p,q):
    for A in(p,q):
        for i in range(4):
            e=A[(i+1)%4]-A[i];k=np.array([-e[1],e[0]])/np.linalg.norm(e);a=p@k;b=q@k
            if a.max()<=b.min()+.02 or b.max()<=a.min()+.02: return True
    return False
C=np.array([f.mean(0) for _,f,_ in Q])
for i in range(len(Q)):
    for j in np.flatnonzero(np.linalg.norm(C[i+1:]-C[i],axis=1)<26)+i+1: o_=not sep(Q[i][1],Q[j][1]);bad['overlap']+=o_;o_ and print('  重なり',Q[i][0],C[i].round(1),Q[j][0],C[j].round(1))
print('家',len(Q),'異常',{k:int(v) for k,v in bad.items()},'T1視界内の屋根最高',round(max(top),1));fl=0;nn=0
for n in P:
    if n in HN or n[:4] in('chur','bigt','folk','stal','slei','cat','swee','wind'): continue
    for M,_,_ in d['inst'][n]:
        if -53<M[0,3]<-14 and 123<M[1,3]<181: continue
        nn+=1;e=M[2,3]-float(F.H(M[0,3],M[1,3]));fl+=abs(e)>.45;abs(e)>.45 and print('  要確認',n,np.round(M[:3,3],1),round(e,2))
print('小物',nn,'地面との差>0.45m',fl,'統計',d['stats'])
