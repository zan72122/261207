"""town 区画の組み立て。 timeout 120 /opt/mi3/bin/python districts/town/build.py"""
import sys,os;D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(os.path.dirname(D)));sys.path.insert(0,D)
import numpy as np, time
from core.mb import *
from core import out as O, terrain as T, grammar as G, snow as S, scatter as SC, trees as TR, native as nt
import field as FD, layout as LY, houses as HS, lights as LT
from collections import Counter
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:5.1f}s]',*a,flush=True)
o=O.Out('town');F=FD.Field();occ=LY.Occ(F);H=HS.load_all();log('家の複製元',len(H),sum(len(h['mesh']['F']) for h in H.values() if 'mesh' in h))
rng=np.random.default_rng(20261223)
for n in LY.COT:   # 背の低い小屋(同じ複製元を0.84倍): 眺望の制限がきつい上の段に使う
    h=H[n];k=.84;H[n+'_s']=dict(base=n,sc=k,lights=h['lights'],bbox=tuple(k*v for v in h['bbox']),top=k*h['top'],size={a:(k*v if a!='axis' else v) for a,v in h['size'].items()})
occ.add(LY.PLAZA,8);occ.add(LY.CHURCH,8);import heroes as HR;LY.reserve(F,occ,HR.load_all())
R=LY.roads(F,occ);log('横道',len(R),sum(len(q)*.4 for _,q in R))
LN=LY.lanes(F,occ,R,rng);log('石段',len(LN))
HH=LY.houses(F,occ,R,H,rng);log('家',len(HH),Counter(h[6] for h in HH),Counter(h[0] for h in HH))
B=LT.Bag()
for n,h in H.items(): o.proto(n,h['mesh'],[],h['special']) if 'base' not in h else None
for i,(n,x,y,yaw,z,lit,sec,d,side) in enumerate(HH):
    M=trans(x,y,z)@rotz(yaw)@scale(H[n].get('sc',1.));o.place(H[n].get('base',n),M);v=LY.in_view(x,y);r=np.hypot(x,y);az=np.degrees(np.arctan2(x-.35,y+5.3));ns=-36<az<-24.5 and r<115   # 氷の白鳥と氷の灯籠の背後の天窓は消しておく(近いと一色の板に見える)
    B.add(n+'_ns' if ns else n,[l for l in H[n]['lights'] if not l.get('sky')] if ns else H[n]['lights'],M,i+1,lit,(20. if r<150 else 26. if r<260 else 40.) if v else 64.,fine=v,eye=.7 if v and r<260 else 0.)
for k,f in (('details','details'),):
    if os.path.exists(f'{D}/{f}.py'): __import__(f).build(o,F,occ,R,LN,HH,H,rng,log,B)
np.savez(O.BUILD+'/town_occ.npz',g=occ.g)
import json;ST={}
for n,I in o.d['inst'].items():
    for M,_,_ in I: k='T3' if (-53<M[0,3]<-14 and 123<M[1,3]<181) else LY.sector(float(M[0,3]),float(M[1,3]));k='T1' if k=='T3' and M[0,3]<-53 else k;c=ST.setdefault(k,Counter());c[n]+=1
json.dump({k:dict(c.most_common()) for k,c in sorted(ST.items())},open(O.BUILD+'/town_stats.json','w'),ensure_ascii=False,indent=0)
log('灯り',*B.flush(o),'窓の点灯率',round(B.w[0]/max(B.w[1],1),3),B.w);q=np.array(B.wl);print('窓の輝度: 中央値(点灯)',round(float(np.median(q[q>0])),2),'0.5以下か消灯',round(float((q<=.5).mean()),3),'四分位',np.percentile(q[q>0],[10,25,75,90]).round(1));o.ground_delta(F.x0,F.y0,F.res,F.delta().astype(np.float32));log('保存');__import__('stance').apply(o.d);__import__('hang').apply(o.d['protos']);o.save();log('完了')
