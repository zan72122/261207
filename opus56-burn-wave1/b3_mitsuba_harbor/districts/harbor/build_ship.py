import sys,os,time;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(H)),H]
import numpy as np
from core.mb import *
from core import out as O
import ship as SH
def build():
    o=O.Out('harbor_ship');t=time.time()
    for n,s,sp in(('ship1',1,SH.SHIP1),('ship2',2,SH.SHIP2)):
        c=SH.tallship(s,sp);o.proto(n,c.m,c.L,{'icicle':c.ice.build()} if c.ice.n else {});print(n,len(o.d['protos'][n]['mesh']['F']),'灯',len(c.L),'索',c.nl,round(time.time()-t,1))
    o.place('ship1',trans(-22,232,0)@rotz(PL1),seed=3);o.place('ship2',trans(-70,330,0)@rotz(PL2),seed=5);o.save();return o
PL1,PL2=205.,-28.
if __name__=='__main__': build()
