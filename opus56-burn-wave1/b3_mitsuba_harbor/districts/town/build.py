"""town 区画の組み立て。 timeout 120 /opt/mi3/bin/python districts/town/build.py"""
import sys,os;D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(os.path.dirname(D)));sys.path.insert(0,D)
import numpy as np, time
from core.mb import *
from core import out as O, terrain as T, grammar as G, snow as S, scatter as SC, trees as TR, native as nt
import field as FD, layout as LY, houses as HS, lights as LT
from collections import Counter
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:5.1f}s]',*a,flush=True)
o=O.Out('town');F=FD.Field();occ=LY.Occ(F);H=HS.load_all();log('家の複製元',len(H),sum(len(h['mesh']['F']) for h in H.values()))
rng=np.random.default_rng(20261223)
occ.add(LY.PLAZA,8);occ.add(LY.CHURCH,8);import heroes as HR;LY.reserve(F,occ,HR.load_all())
R=LY.roads(F,occ);log('横道',len(R),sum(len(q)*.4 for _,q in R))
LN=LY.lanes(F,occ,R,rng);log('石段',len(LN))
HH=LY.houses(F,occ,R,H,rng);log('家',len(HH),Counter(h[6] for h in HH),Counter(h[0] for h in HH))
B=LT.Bag()
for n,h in H.items(): o.proto(n,h['mesh'],[],h['special'])
for i,(n,x,y,yaw,z,lit,sec,d,side) in enumerate(HH):
    M=trans(x,y,z)@rotz(yaw);o.place(n,M);v=LY.in_view(x,y);r=np.hypot(x,y);B.add(n,H[n]['lights'],M,i+1,lit,(20. if r<150 else 26. if r<260 else 40.) if v else 64.,fine=v)
for k,f in (('details','details'),):
    if os.path.exists(f'{D}/{f}.py'): __import__(f).build(o,F,occ,R,LN,HH,H,rng,log,B)
if '--dump' in sys.argv: import pickle;pickle.dump(dict(HH=HH,R=R,LN=LN),open(O.BUILD+'/town_layout.pkl','wb'))
log('灯り',*B.flush(o));o.ground_delta(F.x0,F.y0,F.res,F.delta().astype(np.float32));log('保存');o.save();log('完了')
