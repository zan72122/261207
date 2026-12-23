import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core import grammar as G, out as O, terrain as T, scatter as SC
from core.mb import *
o=O.Out('_test');t=time.time()
S=[dict(wall='plank_red',axis='x',dormers=2),dict(wall='plank_ochre',axis='y',shutters='trim_green'),dict(wall='brick',wall0='ashlar',axis='y',stepped=True,trim='trim_cream',floors=3,w=6.2,ground='shop'),dict(wall='stucco_cream',axis='x',roof='rooftile',floors=3,shutters='trim_blue',ground='shop'),dict(wall='plank_blue',hip=1.,floors=2,w=9)]
for i,s in enumerate(S):
    h=G.house(np.random.default_rng(i+1),**s);o.proto(f'h{i}',h['mesh'],h['lights'],h['special']);print(i,len(h['mesh']['F']),len(h['lights']),{k:len(v['F']) for k,v in h['special'].items()},round(time.time()-t,2))
    for j in range(9):
        y=22+j*17+i*3;sd=1 if (i+j)%2 else -1;x=T.street_x(y)+sd*8.;o.place(f'h{i}',trans(x,y,float(T.height(x,y)))@rotz(-90*sd),seed=i*50+j)
o.save()
