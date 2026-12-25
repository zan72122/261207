"""B3 の全構造物の一覧を作る。戻り: WORK/structs.pkl = [dict(id,dist,name,k,M,seed,lit,lo,hi,c,tris,lights,kind)]
id は「区画.名前」(ワールド座標の1点物)か「区画.名前#番号」(複製)。番号は B3 の inst 一覧の並び順そのまま。"""
from common import *
import json
from multiprocessing import Pool
def one(n):
    d=load(n);O=[]
    for k,m in d['meshes'].items():
        if len(m['V']): O.append(dict(id=f'{n}.{k}',dist=n,name=k,k=-1,kind='mesh',M=None,seed=0,lit=1.,lo=m['V'].min(0),hi=m['V'].max(0),tris=len(m['F']),lights=0))
        else: O.append(dict(id=f'{n}.{k}',dist=n,name=k,k=-1,kind='mesh',M=None,seed=0,lit=1.,lo=np.zeros(3),hi=np.zeros(3),tris=0,lights=0))
    for k,(g,m) in d['special'].items(): O.append(dict(id=f'{n}.{k}',dist=n,name=k,k=-1,kind='special',M=None,seed=0,lit=1.,lo=m['V'].min(0),hi=m['V'].max(0),tris=len(m['F']),lights=0))
    for k in d['raw']: O.append(dict(id=f'{n}.{k}',dist=n,name=k,k=-1,kind='raw',M=None,seed=0,lit=1.,lo=np.zeros(3),hi=np.zeros(3),tris=0,lights=0))
    for k,p in d['protos'].items():
        I=d['inst'].get(k,[]);V=np.concatenate([p['mesh']['V']]+[q['V'] for q in p['special'].values()]) if len(p['mesh']['V']) or p['special'] else np.zeros((1,3))
        a,b=V.min(0),V.max(0);C=np.array([[(a,b)[i][0],(a,b)[j][1],(a,b)[l][2]] for i in(0,1) for j in(0,1) for l in(0,1)],float)
        for i,(M,seed,lit) in enumerate(I):
            w=xf(C,M);O.append(dict(id=f'{n}.{k}#{i}',dist=n,name=k,k=i,kind='inst',M=np.asarray(M,float),seed=seed,lit=lit,lo=w.min(0),hi=w.max(0),a=a,b=b,tris=len(p['mesh']['F']),lights=len(p['lights'])))
    st=dict(d['stats']);st.update(meshes=len(d['meshes']),special=len(d['special']),raw=len(d['raw']),inst0=[k for k in d['protos'] if not d['inst'].get(k)],cuts=len(d['cuts']));return n,O,st
if __name__=='__main__':
    names=[n for n in DISTRICTS+['snowfall'] if os.path.exists(f'{B3}/build/{n}.pkl')]
    with Pool(3) as p: R=p.map(one,names,chunksize=1)
    O=[];S={}
    for n,o,s in R: O+=o;S[n]=s
    for e in O: e['c']=(e['lo']+e['hi'])/2
    save('structs.pkl',O);json.dump(S,open(f'{WORK}/stats.json','w'),ensure_ascii=False,indent=1,default=float)
    for n in names: s=S[n];print(n,'生成側: 複製',s['instances'],'メッシュ',s['meshes'],'硝子水',s['special'],'raw',s['raw'],'→ 一覧',sum(e['dist']==n for e in O),'期待',s['instances']+s['meshes']+s['special']+s['raw'])
    print('合計',len(O),'重複id',len(O)-len({e['id'] for e in O}))
