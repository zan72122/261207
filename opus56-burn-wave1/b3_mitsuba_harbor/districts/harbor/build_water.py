import sys,os,time;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(H)),H]
from core import out as O
import water as W
if __name__=='__main__': t=time.time();o=O.Out('harbor_water');W.build(o);o.save();print(round(time.time()-t,1))
