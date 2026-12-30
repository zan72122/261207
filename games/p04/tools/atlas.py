#!/usr/bin/env python3
"""部品ごとに密度を変えてライトマップUVを展開し、一枚(2048²)へ詰める"""
import numpy as np, xatlas, json, os, time, sys
W=os.environ.get('P04_WORK','/tmp/claude-0/s/536156171213/scratchpad/work'); t0=time.time()
d=np.load(W+'/parts.npz'); meta=json.load(open(W+'/parts.json')); V,N,UV,C,F,pid,nf=[d[k] for k in('V','N','UV','C','F','pid','nf')]
SIZE=2048; density=float(sys.argv[1]) if len(sys.argv)>1 else 26.0
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from scene import ground,O,FLOOR
# 地面や床に埋まって決して見えない三角形を捨てる
g=ground(V[:,0],V[:,2]); g=np.where(np.hypot(V[:,0],V[:,2])<7.9,-.02,g); do=np.hypot(V[:,0]-O[0],V[:,2]-O[1]); g=np.where(do<4.55,FLOOR-.001,g); hid=(V[:,1]<g-.02)[F].all(1)
low=np.array([m['region']!='grotto' for m in meta])[pid[F[:,0]]]; hid&=low; part_of=pid[F[:,0]]; F=F[~hid]; part_of=part_of[~hid]; nf=np.bincount(part_of,minlength=len(meta)); print('見えない面を除去',int(hid.sum()))
st=np.r_[0,np.cumsum(nf)]; vst=np.searchsorted(pid,np.arange(len(meta)+1))
def run(density):
    at=xatlas.Atlas()
    for i,m in enumerate(meta):
        if nf[i]==0: continue
        a,b=vst[i],vst[i+1]; f=F[st[i]:st[i+1]]-a; at.add_mesh((V[a:b]*m['dens']).astype(np.float32),f.astype(np.uint32),N[a:b].astype(np.float32))
    co=xatlas.ChartOptions(); co.max_iterations=1; co.normal_deviation_weight=1.0; co.max_cost=4.0; co.roundness_weight=.01
    po=xatlas.PackOptions(); po.resolution=SIZE; po.padding=1; po.bilinear=True; po.create_image=False; po.texels_per_unit=density
    at.generate(co,po); return at
while True:
    at=run(density); print('密度',round(density,2),'枚数',at.atlas_count,'charts',at.chart_count,round(time.time()-t0,1),'s')
    if at.atlas_count==1: break
    density*=.965
VV=[];NN=[];UU=[];CC=[];LU=[];FF=[];PP=[];o=0
j=0
for i,m in enumerate(meta):
    if nf[i]==0: continue
    vm,idx,uv=at[j]; j+=1; a=vst[i]; VV.append(V[a:][vm]);NN.append(N[a:][vm]);UU.append(UV[a:][vm]);CC.append(C[a:][vm]);LU.append(uv);FF.append(idx.astype(np.int64)+o);PP.append(np.full(len(vm),i));o+=len(vm)
LU=np.concatenate(LU); k=np.array([at.width,at.height])/SIZE; LU=LU*k
np.savez(W+'/world.npz',V=np.concatenate(VV),N=np.concatenate(NN),UV=np.concatenate(UU),C=np.concatenate(CC),LU=LU,F=np.concatenate(FF),pid=np.concatenate(PP),nf=nf)
json.dump(dict(density=density,size=SIZE,charts=at.chart_count),open(W+'/atlas.json','w')); print('verts',o,'tris',len(F),'max uv',LU.max(0))
