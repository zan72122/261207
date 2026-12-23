"""港区画の統合。部品ごとの pkl を結合し、船を配置して build/harbor.pkl を作る。
再生成: build.py [ship boats quay water west east all]  引数なしは既存の部品を結合するだけ"""
import sys,os,time,subprocess;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(H)),H]
import numpy as np
from core.mb import *
from core import out as O, terrain as T
import layout as Y
PARTS=['ship','boats','quay','water','west','east','life','shoreline']
def compact(L,rng,cell=11.,omni=False):
    """複製元の灯りをまとめる。窓は明・暗の2段(分光も別)へ、灯具は同じ分光で近い物どうしを1つの発光メッシュへ(見た目は同じで発光体数だけ減らす)"""
    g={};on={}
    for l in L:
        k=l['group'] or id(l)
        if k not in on: on[k]=rng.random()<l['p']
        if not on[k]: continue
        V,F=l['V'],l['F'];A=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum();c=V.mean(0);w=l['L']<60 and l['spd'] in('window','window_dim','tungsten','oil');Lv=l['L']
        if w and Lv>8: Lv=float(np.clip(Lv*.17,1.2,6.))
        key=('w',Lv>3.2) if w else (l['spd'],round(np.log(Lv)/1.6),*((0,0,0) if omni else np.floor(c/cell).astype(int)));sp='window' if w and Lv>3.2 else 'window_dim' if w else l['spd'];g.setdefault(key,[]).append((V,F,Lv,A,sp))
    o=[]
    for v in g.values():
        n=0;VV=[];FF=[]
        for V,F,*_ in v: VV.append(V);FF.append(F+n);n+=len(V)
        o.append(O.Out.light_mesh(dict(V=np.concatenate(VV),F=np.concatenate(FF)),spd=v[0][4],L=sum(a*l for _,_,l,a,_ in v)/sum(q[3] for q in v),p=1.,group=len(o)+1))
    return o
def merge():
    o=O.Out('harbor');d=o.d
    for p in PARTS:
        f=f'{O.BUILD}/harbor_{p}.pkl'
        if not os.path.exists(f): print('未生成',p);continue
        q=O.load('harbor_'+p)
        for k in('meshes','protos','special','raw'):
            for n,v in q[k].items(): assert n not in d[k] or k=='protos',(p,k,n);d[k][n]=v
        if p not in('ship','boats'):
            for n,v in q['inst'].items(): d['inst'].setdefault(n,[]).extend([e for e in v if not(p=='west' and Y.in_haul(e[0][0,3],e[0][1,3],1.5 if n[:3] in('rac','fis','log') else .3))])
        else:
            for n in q['inst']: d['inst'].setdefault(n,[])
        d['lights']+=q['lights'];d['cuts']+=q['cuts'];d['delta']+=q['delta']
    ins=lambda x,y,m:any(a-m<x<c+m and b-m<y<e+m for a,b,c,e in Y.HOUSES)
    for n in d['inst']:   # 隣の区画の家・露店と重なる小物と人を外す
        if n not in Y.LB: k0=len(d['inst'][n]);d['inst'][n]=[q for q in d['inst'][n] if not ins(q[0][0,3],q[0][1,3],.4 if n[:3] in('fol','gul','qla') else 1.3)];k0-len(d['inst'][n]) and print('重なりで除外',n,k0-len(d['inst'][n]))
    rng=np.random.default_rng(12);import water as WA;Fo,cd=WA.field();sh=lambda x,y:float(WA.height(np.array([float(x)]),np.array([float(y)]),Fo,cd)[0])   # 船・浮標・水鳥をうねりの面に載せる
    for n in('duck','row0','row1','row2','fish4','fish0','fish1'):
        for q in d['inst'].get(n,[]):
            if q[0][2,3]<.3: q[0][2,3]+=sh(q[0][0,3],q[0][1,3])
    for i,(n,x,y,a) in enumerate(Y.BOATS):
        if n not in d['protos']: n={'fish3s':'fish3'}.get(n,n)
        s=1. if n in('ship1','ship2','packet') else rng.uniform(.94,1.05);o.place(n,trans(x,y,sh(x,y)+(.03 if n[:3] in('row','lam') else 0))@rotz(a)@rotx(rng.normal(0,.7))@roty(rng.normal(0,.35))@scale(s),seed=i+100)
    for i,(k,v) in enumerate(d['protos'].items()): v['lights']=compact([l for l in v['lights'] if not(k in('fish0','fish1','fish4') and l['spd'] in('lantern_red','lantern_green'))],np.random.default_rng(900+i),16. if k in('ship1','ship2','packet') else 30.,omni=k[:3] in('jet','fis','bar','tug','bh0','bh1','bh2','bh3','bh4','sta','tre','war'))
    d['protos']={k:v for k,v in d['protos'].items() if d['inst'].get(k)};d['inst']={k:v for k,v in d['inst'].items() if v};o.save();return o
def count(o):
    """描画時の発光体数(まとめた後)の見積り"""
    c={k:sum(1 for x in I if x[2]>0)*len(o.d['protos'][k]['lights']) for k,I in o.d['inst'].items()};print(sorted([(v,k) for k,v in c.items() if v],reverse=True)[:16]);return sum(c.values())+len(o.d['lights'])
if __name__=='__main__':
    t=time.time();a=sys.argv[1:];a=PARTS if a==['all'] else a
    for p in a: subprocess.run([sys.executable,f'{H}/build_{p}.py'],check=True,timeout=115)
    o=merge();print('灯り見積り',count(o),'cuts',len(o.d['cuts']),round(time.time()-t,1),'s')
