"""遠岸区画。使い方: build.py [部品名...]  部品ごとに build/farshore_<部品>.pkl を作り、最後に build/farshore.pkl へ統合する。"""
import sys,os;H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);sys.path.insert(0,os.path.dirname(os.path.dirname(H0)))
import importlib,time
from core import out as O
PARTS=['town','lighthouse','castle','harbor','sea','landmarks']
def merge():
    o=O.Out('farshore')
    for p in PARTS:
        f=f'{O.BUILD}/farshore_{p}.pkl'
        if not os.path.exists(f): continue
        d=O.load(f'farshore_{p}')
        for k in('meshes','special','raw'): o.d[k].update({f'{p}_{n}':v for n,v in d[k].items()})
        for n,v in d['protos'].items(): o.d['protos'][f'{p}_{n}']=v;o.d['inst'][f'{p}_{n}']=d['inst'][n]
        o.d['lights']+=d['lights'];o.d['cuts']+=d['cuts'];o.d['delta']+=d['delta']
    o.save();n=sum(len(o.d['protos'][k]['lights'])*len(v) for k,v in o.d['inst'].items())+len(o.d['lights']);print('灯りの素子数(束ねる前)',n)
if __name__=='__main__':
    t=time.time();A=sys.argv[1:] or PARTS
    for p in A:
        if p=='merge' or not os.path.exists(f'{H0}/{p}.py'): continue
        o=O.Out(f'farshore_{p}');importlib.import_module(p).build(o);o.save();print(p,round(time.time()-t,1),'秒',flush=True)
    merge()
