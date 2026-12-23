import sys,os,time;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(H)),H]
import numpy as np
from core.mb import *
from core import out as O
import boats as B
def protos():
    P={}
    for k in range(5): P[f'fish{k}']=B.fishing(11+k,k)
    P['fish3s']=B.fishing(19,3,True)
    P['tug']=B.tug();P['packet']=B.packet();P['barge0']=B.barge(21,0);P['barge1']=B.barge(22,1);P['lampboat']=B.lamp_boat();P['row0']=B.row(31,'harbor_hull_white','harbor_hull_red',False);P['row1']=B.row(32,'harbor_hull_green','harbor_hull_ochre',True);P['row2']=B.row(33,'harbor_hull_oak','harbor_hull_blue',False)
    for k in range(3): P[f'buoy{k}']=B.buoy(k)
    P['pile0']=B.pile(1,2.2);P['pile1']=B.pile(2,3.1);P['dolphin']=B.dolphin(3)
    P['lograft']=B.lograft();P['weir']=B.weir()
    return P
if __name__=='__main__':
    t=time.time();o=O.Out('harbor_boats');P=protos()
    for i,(n,c) in enumerate(P.items()): o.proto(n,c.m,c.L,{'icicle':c.ice.build()} if c.ice.n else {});print(n,len(o.d['protos'][n]['mesh']['F']),len(c.L));o.place(n,trans((i%5)*24-48,(i//5)*22+230,0)@rotz(30),seed=i)
    o.save();print(round(time.time()-t,1))
