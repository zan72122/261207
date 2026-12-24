"""遠岸区画。使い方: build.py [部品名...]  部品ごとに build/farshore_<部品>.pkl を作り、最後に build/farshore.pkl へ統合する。"""
import sys,os;H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);sys.path.insert(0,os.path.dirname(os.path.dirname(H0)))
import importlib,time
from core import out as O
PARTS=['town','lighthouse','castle','harbor','sea','landmarks']
BAKE=dict(lighthouse=(34.,.60),town=(86.,.70),castle=(40.,.62),harbor=(80.,.70),sea=(420.,.25),landmarks=(40.,.33))   # 部品ごとの (束ねる升目 m, 灯具(L>=60)の輝度倍率)
SW=dict(sea=.28,castle=1.15,landmarks=.75)   # 窓の倍率(島は控えめ、城は窓を主にする)
AZ0=-18.83;EYE=(.35,-5.3)   # 主灯台の方位: 背後の灯りを沈めて灯台を浮かせる
import fitcheck as FC
def panes(V,F,r):
    """四角い窓を室内の濃淡へ割る: 左右のカーテン/窓辺の棚/上の飾り布/人影。戻り [(V,F,倍率)]"""
    import numpy as np
    if len(V)!=4 or len(F)!=2: return [(V,F,1.)]
    w=np.linalg.norm(V[1]-V[0]);h=np.linalg.norm(V[3]-V[0])
    if abs(V[1][2]-V[0][2])>abs(V[3][2]-V[0][2])*.5 or w*h<.45: return [(V,F,1.)]
    up=V[3][2]>V[0][2];q=r.random();e=r.uniform(.18,.32)
    if q<.40: C=[(0,e,0,1,.28),(e,1-e,0,1,1.),(1-e,1,0,1,.28)]
    elif q<.62: C=[(0,1,0,e+.12,.22),(0,1,e+.12,1,1.)]
    elif q<.76: C=[(0,1,0,1-e,1.),(0,1,1-e,1,.25)]
    elif q<.88: a=r.uniform(.2,.5);C=[(0,a,0,1,1.),(a,a+.24,0,.66,.05),(a,a+.24,.66,1,1.),(a+.24,1,0,1,1.)]
    else: return [(V,F,1.)]
    P=lambda s,t:(V[0]*(1-s)+V[1]*s)*(1-(t if up else 1-t))+(V[3]*(1-s)+V[2]*s)*(t if up else 1-t);O_=[]
    for s0,s1,t0,t1,k in C:
        lo,hi=(t0,t1) if up else (t1,t0);O_.append((np.array([P(s0,lo),P(s1,lo),P(s1,hi),P(s0,hi)]),F,k))
    return O_
def bake(o,cell,kl=1.,kw=1.,part=''):
    """複製の灯りを世界座標へ焼き込み、升目×光源種×明るさ段 で1つの発光メッシュに束ねる(組立時間と灯り数の節約)。
    窓は中央値3・1〜8に散らし、約3割は薄暗い(<=.5)。上段の家と灯台の背後は控えめにする"""
    import numpy as np
    from core.mb import xf
    bag={};n0=0;LW=[]
    for k,pr in o.d['protos'].items():
        if not pr['lights']: continue
        G_=[(l,l['group'] or -i-1) for i,l in enumerate(pr['lights'])]
        for M,seed,lit in o.d['inst'][k]:
            r=np.random.default_rng(seed*7919+13);on={};r2=np.random.default_rng(int(abs(M[0,3]*91+M[1,3]*57)*10)%(2**31)+seed);hi=part=='town' and M[2,3]>34
            for l,g in G_:
                if g not in on: on[g]=r.random()<l['p']*lit
                u=r.random()
                if not on[g]: continue
                V=xf(l['V'],M) if l['kind']!='sphere' else xf(l['c'][None],M);c=V.mean(0);az=np.degrees(np.arctan2(c[0]-EYE[0],c[1]-EYE[1]));kb=1-.72*np.exp(-((az-AZ0)/2.1)**2) if c[1]>560 else 1.;win=l['L']<60;sp=l['spd'] if not win else {'oil':'window_dim','tungsten':'window','candle':'window_dim','stained_blue':'stained_gold'}.get(l['spd'],l['spd'])
                if win:
                    q=r2.random()
                    if hi and r2.random()<.34: continue
                    L=(r2.uniform(.2,.5) if q<.29 else float(np.clip(4.*np.exp(r2.normal(0,.50)),1.,8.)))*kw*kb*(.62 if hi else 1.)*(.55 if sp.startswith('stained') else 1.)
                    if r2.random()<.16: sp='hearth' if r2.random()<.4 else 'window_dim'
                else: L=l['L']*(.62+.80*u*u+.15*u)*(1. if part=='lighthouse' and sp in('lighthouse','lantern_red','lantern_green') else kl)*kb
                if l['kind']=='sphere': o.light(dict(l,c=c,L=L));n0+=1;continue
                F=l['F'];F=F[:,::-1] if np.linalg.det(M[:3,:3])<0 else F
                if win: LW.append(L)
                for V_,F_,m in (panes(V,F,r2) if win else [(V,F,1.)]):
                    q=L*m;key=(sp,0 if q<.7 else 1 if q<2.2 else 2 if q<4.6 else 3 if q<60 else 4 if q<220 else 5,int(c[0]//cell),int(c[1]//cell));bag.setdefault(key,[]).append((V_,F_,q));n0+=1
        pr['lights']=[]
    for key,v in bag.items():
        VV=[];FF=[];q=0;A=0;B=0
        for V,F,L in v: VV.append(V);FF.append(F+q);q+=len(V);a=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum();A+=a*L;B+=a
        o.light(dict(kind='mesh',V=np.concatenate(VV).astype(np.float32),F=np.concatenate(FF).astype(np.uint32),spd=key[0],L=float(A/max(B,1e-9)),p=1.,group=0))
    print('灯り',n0,'→',len(o.d['lights']),'束',('窓の中央値 %.2f 暗い窓 %.0f%%'%(np.median(LW),100*np.mean(np.array(LW)<=.5)) if LW else ''))
ALIAS={**{f'sea_{n}':f'harbor_{n}' for n in('schooner','bark','steamer','cutter','tug')},**{f'harbor_rock{i}':f'castle_boulder{i}' for i in range(6)},**{f'sea_rk{i}':f'castle_boulder{i}' for i in range(6)},**{f'harbor_folk{i}':f'landmarks_folk{i}' for i in range(10)}}   # 同じ形は1つの複製元で共有
def merge():
    o=O.Out('farshore')
    for p in PARTS:
        f=f'{O.BUILD}/farshore_{p}.pkl'
        if not os.path.exists(f): continue
        d=O.load(f'farshore_{p}')
        for k in('meshes','special','raw'): o.d[k].update({f'{p}_{n}':v for n,v in d[k].items()})
        for n,v in d['protos'].items(): o.d['protos'][f'{p}_{n}']=v;o.d['inst'][f'{p}_{n}']=d['inst'][n]
        o.d['lights']+=d['lights'];o.d['cuts']+=d['cuts'];o.d['delta']+=d['delta']
    for a,b in ALIAS.items():
        if a in o.d['protos'] and b in o.d['protos']: o.d['inst'][b]=list(o.d['inst'].get(b,[]))+list(o.d['inst'].pop(a));o.d['protos'].pop(a)
    o.save();n=sum(len(o.d['protos'][k]['lights'])*len(v) for k,v in o.d['inst'].items())+len(o.d['lights']);print('灯りの素子数(束ねる前)',n)
if __name__=='__main__':
    t=time.time();A=sys.argv[1:] or PARTS
    for p in A:
        if p=='merge' or not os.path.exists(f'{H0}/{p}.py'): continue
        o=O.Out(f'farshore_{p}');importlib.import_module(p).build(o);FC.add_stays(o,p);(bake(o,*BAKE[p],SW.get(p,1.),p) if p in BAKE else None);o.save();print(p,round(time.time()-t,1),'秒',flush=True)
    merge()
