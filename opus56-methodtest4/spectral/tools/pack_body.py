#!/usr/bin/env python3
"""MakeHuman (CC0) の原本から、この作品が使う分だけを scene/assets/makehuman_subset.npz へまとめる。MH_RAW=1 MH_DATA=<.../makehuman/data> で実行"""
import os,sys,json,gzip;os.environ['MH_RAW']='1';R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');sys.path.insert(0,R+'/scene')
import numpy as np,body,princess,pose,dress
b=body.Body(princess.FACE_REF);b=body.Body(princess.FACE);princess.skin_attr(b);princess.masks(len(b.V))
V,T,G=body.load_obj();use=['body','helper-tights','helper-l-eye','helper-r-eye']+[k for k in G if 'eyelashes' in k];use=[k for k in G if k in use];t=list(body._cache)
sk=json.load(open(body.MH+'/rigs/default.mhskel'));w=json.load(open(body.MH+'/rigs/default_weights.mhw'))['weights'];sk={'bones':{k:{q:v[q] for q in ('head','tail','parent')} for k,v in sk['bones'].items()},'joints':sk['joints']}
d=dict(V=V,T=T.astype('f4'),groups=np.array(json.dumps(use)),targets=np.array(json.dumps(t)),skel=np.array(json.dumps(sk)),weights=np.array(json.dumps(w)))
for i,k in enumerate(use): d['F%d'%i]=G[k][0].astype('i4');d['FT%d'%i]=G[k][1].astype('i4')
for i,k in enumerate(t): d['ti%d'%i]=body._cache[k][0].astype('i4');d['td%d'%i]=body._cache[k][1].astype('f4')
os.makedirs(R+'/scene/assets',exist_ok=True);np.savez_compressed(R+'/scene/assets/makehuman_subset.npz',**d);print(use,len(t),os.path.getsize(R+'/scene/assets/makehuman_subset.npz'))
