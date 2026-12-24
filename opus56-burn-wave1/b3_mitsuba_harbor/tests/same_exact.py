#!/usr/bin/env python
"""2つの場面フォルダの中身を、配列の要素まで全部比べる(頂点・法線・UV・面・材質番号・複製の行列・灯り・材質表・空)。same_scene.py より厳しい。
 使い方: tests/same_exact.py <旧> <新> street town harbor farshore mountains princess"""
import pickle,sys,numpy as np,collections
def walk(a,b,p,out):
    if type(a)!=type(b): out.append((p,'型',type(a).__name__,type(b).__name__));return
    if isinstance(a,dict):
        if set(a)!=set(b): out.append((p,'鍵',list(set(a)^set(b))[:4]))
        for k in a:
            if k in b: walk(a[k],b[k],f'{p}/{k}',out)
    elif isinstance(a,(list,tuple)):
        if len(a)!=len(b): out.append((p,'長さ',len(a),len(b)));return
        for i,(x,y) in enumerate(zip(a,b)): walk(x,y,f'{p}[{i}]',out)
    elif isinstance(a,np.ndarray):
        if a.shape!=b.shape: out.append((p,'形',a.shape,b.shape))
        elif not np.array_equal(a,b): out.append((p,'値',float(np.abs(a.astype(np.float64)-b.astype(np.float64)).max()) if a.dtype.kind in'fiub' else '?'))
    else:
        try: e=bool(a==b)
        except Exception: e=True
        if not e: out.append((p,'値',str(a)[:60],str(b)[:60]))
for n in sys.argv[3:]:
    A,B=[pickle.load(open(f'{d}/{n}.pkl','rb')) for d in sys.argv[1:3]];o=[];walk(A,B,n,o);print(n,'違い',len(o));[print('  ',x) for x in o[:8]]
a,b=np.load(sys.argv[1]+'/sky.npy'),np.load(sys.argv[2]+'/sky.npy');print('空',a.shape,'最大差',np.abs(a-b).max(),'相対',(np.abs(a-b)/(np.abs(a)+1e-6)).max())
