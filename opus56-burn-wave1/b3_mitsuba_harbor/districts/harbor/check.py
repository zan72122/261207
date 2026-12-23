"""自己検査: 船同士・桟橋・岸との重なり, 灯り/三角数"""
import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(H)),H]
import numpy as np
from core import out as O, terrain as T, scatter as SC
import layout as Y
d=O.load('harbor');P=[]
for k,I in d['inst'].items():
    if k not in Y.LB or k in('candle',): continue
    for M,_,_ in I:
        if M[2,3]>.4: continue
        yaw=np.degrees(np.arctan2(M[1,0],M[0,0]));P.append((k,M[0,3],M[1,3],Y.rect(M[0,3],M[1,3],yaw,*Y.LB[k])))
S=[('桟橋頭',0,0,Y.strip(*Y.PIER_HEAD)),('桟橋腕',0,0,Y.strip(*Y.PIER_ARM))]+[(f'西桟橋{i}',0,0,Y.strip(*p)) for i,p in enumerate(Y.west_piers())]
def hit(a,b):
    o=SC.Occupancy();o.add(a);return not o.free(b)
bad=0
for i,(k,x,y,p) in enumerate(P):
    for k2,x2,y2,q in P[i+1:]+S:
        if hit(p,q): print('重なり',k,round(x),round(y),'x',k2,round(x2),round(y2));bad+=1
    if T.coast_dist(p[:,0],p[:,1]).max()>-.3: print('岸に接触',k,round(x),round(y),T.coast_dist(p[:,0],p[:,1]).max().round(1));bad+=1
print('船',len(P),'問題',bad,d['stats'])
