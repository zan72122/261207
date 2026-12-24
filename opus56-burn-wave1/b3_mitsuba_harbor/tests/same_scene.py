#!/usr/bin/env python
"""2つの build フォルダの場面を部品ごとに突き合わせる(三角形数・頂点座標の和・複製の行列の和・灯りの数)。
 使い方: tests/same_scene.py wip/build_prev build"""
import pickle,sys,numpy as np
def sig(d):
    s=lambda v:float(np.abs(v).sum(dtype=np.float64))
    return {**{'m:'+k:(len(m['F']),s(m['V'])) for k,m in d['meshes'].items()},**{'p:'+k:(len(p['mesh']['F']),s(p['mesh']['V']),len(d['inst'].get(k,[])),sum(s(np.asarray(i[0])) for i in d['inst'].get(k,[]))) for k,p in d['protos'].items()}}
T=[0,0,0]
for n in('street','town','harbor','farshore','mountains','princess'):
    A,B=[pickle.load(open(f'{d}/{n}.pkl','rb')) for d in sys.argv[1:3]];a,b=sig(A),sig(B)
    df=[k for k in sorted(set(a)|set(b)) if k not in a or k not in b or a[k][0]!=b[k][0] or a[k][2:3]!=b[k][2:3] or any(abs(p-q)>1e-6*abs(p)+1e-9 for p,q in zip(a[k][1::2],b[k][1::2]))]
    T[0]+=len(set(a)|set(b));T[1]+=len(df);T[2]+=len(B['lights']);print(f'{n}: 部品 {len(a)}/{len(b)} 違う物 {len(df)} 灯り {len(A["lights"])}/{len(B["lights"])}',[(k,a.get(k,(0,))[0],b.get(k,(0,))[0]) for k in df[:8]])
print('合計 部品',T[0],'違う物',T[1],'灯り',T[2])
