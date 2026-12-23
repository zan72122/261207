import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core import out as O,trees as TR
from core.mb import *
o=O.Out('_tree');t=time.time();m=MB()
for i,x in enumerate((TR.conifer(np.random.default_rng(1),8,0),TR.conifer(np.random.default_rng(2),9,1),TR.conifer(np.random.default_rng(3),9,2),TR.bare(np.random.default_rng(4),7))): print(i,len(x['F']),round(time.time()-t,2));m.add(x,trans(i*4.2,0,0))
o.proto('t',m);o.place('t',I4());o.save()
