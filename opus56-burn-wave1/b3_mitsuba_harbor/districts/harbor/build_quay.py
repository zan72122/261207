import sys,os,time;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(H)),H]
from core import out as O
import quay as Q
if __name__=='__main__': t=time.time();o=O.Out('harbor_quay');Q.build(o);o.save();print({k:len(v['mesh']['F']) for k,v in o.d['protos'].items()},{k:len(v['F']) for k,v in o.d['meshes'].items()},round(time.time()-t,1))
