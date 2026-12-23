"""遠岸区画。使い方: build.py [部品名...]  部品ごとに build/farshore_<部品>.pkl を作り、最後に build/farshore.pkl へ統合する。"""
import sys,os;H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);sys.path.insert(0,os.path.dirname(os.path.dirname(H0)))
import importlib,time
from core import out as O
PARTS=['town','lighthouse','castle','harbor','sea','landmarks']
BAKE=dict(town=(52.,.78,.80),castle=(40.,.58,1.),harbor=(70.,.75,.95),sea=(420.,.9,1.),landmarks=(40.,.55,.9))   # 部品ごとの (束ねる升目 m, 窓の輝度倍率, 灯具の輝度倍率)。窓は寄りで白飛びせず色が残る明るさへ
def bake(o,cell,kw=1.,kl=1.):
    """複製の灯りを世界座標へ焼き込み、升目×光源種×明るさ3段×向き で1つの発光メッシュに束ねる(組立時間と灯り数の節約)"""
    import numpy as np
    from core.mb import xf
    bag={};n0=0
    for k,pr in o.d['protos'].items():
        if not pr['lights']: continue
        G_=[(l,l['group'] or -i-1) for i,l in enumerate(pr['lights'])]
        for M,seed,lit in o.d['inst'][k]:
            r=np.random.default_rng(seed*7919+13);on={}
            for l,g in G_:
                if g not in on: on[g]=r.random()<l['p']*lit
                u=r.random()
                if not on[g]: continue
                L=l['L']*(.62+.80*u*u+.15*u)*(kw if l['L']<60 else kl)
                if l['kind']=='sphere': o.light(dict(l,c=xf(l['c'][None],M)[0],L=L));n0+=1;continue
                V=xf(l['V'],M);F=l['F'];F=F[:,::-1] if np.linalg.det(M[:3,:3])<0 else F;n=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);n/=np.linalg.norm(n)+1e-12;c=V.mean(0)
                fc=0;sp=l['spd'] if L>60 else {'oil':'window_dim','tungsten':'window','candle':'window_dim'}.get(l['spd'],l['spd']);key=(sp,(0 if L<7 else 1 if L<14 else 2 if L<50 else 3),fc,int(c[0]//cell),int(c[1]//cell));bag.setdefault(key,[]).append((V,F,L));n0+=1
        pr['lights']=[]
    for key,v in bag.items():
        VV=[];FF=[];q=0;A=0;B=0
        for V,F,L in v: VV.append(V);FF.append(F+q);q+=len(V);a=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum();A+=a*L;B+=a
        o.light(dict(kind='mesh',V=np.concatenate(VV).astype(np.float32),F=np.concatenate(FF).astype(np.uint32),spd=key[0],L=float(A/max(B,1e-9)),p=1.,group=0))
    print('灯り',n0,'→',len(o.d['lights']),'束')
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
        o=O.Out(f'farshore_{p}');importlib.import_module(p).build(o);(bake(o,*BAKE[p]) if p in BAKE else None);o.save();print(p,round(time.time()-t,1),'秒',flush=True)
    merge()
