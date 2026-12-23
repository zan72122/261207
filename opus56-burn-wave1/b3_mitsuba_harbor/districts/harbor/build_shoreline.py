import sys,os,time,pickle;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(H)),H]
from collections import defaultdict
from core import out as O
import shoreline as W
if __name__=='__main__':
    # 他部品の複製元(qlamp, crates 等)も置くので、結合前提で直接書き出す
    t=time.time();o=O.Out('harbor_shoreline');o.d['inst']=defaultdict(list);W.build(o);o.d['inst']=dict(o.d['inst'])
    with open(f'{O.BUILD}/harbor_shoreline.pkl','wb') as h: pickle.dump(o.d,h,4)
    print({k:len(v['mesh']['F']) for k,v in o.d['protos'].items()},{k:len(v['F']) for k,v in o.d['meshes'].items()},{k:len(v) for k,v in o.d['inst'].items()},round(time.time()-t,1))
