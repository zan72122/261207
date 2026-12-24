"""頂点ごとの部品名を作る（一度だけ走らせて data/labels.npz に保存する）。
前の担当の生成コードを複製して走らせ、同じ GLB ができることを確かめたうえで、和でつなぐ前の部品の面のうち一番近いものの名前を付ける。
使い方: python labels.py 生成コードの複製フォルダ（src/.cache に部品が入っているもの）"""
import sys, glob as g, numpy as np, bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from glb import load, ROOT, SRC
def main():
    parts={}
    for f in sorted(g.glob(sys.argv[1]+'/src/.cache/*.npz')):
        z=np.load(f); n=f.split('/')[-1].rsplit('_',1)[0]
        for i in range(int(z['n'])): parts[f'{n}{i or ""}']=(z[f'{i}_V'].astype(float),z[f'{i}_T'].astype(int))
    j,V,N,C,T=load(SRC); names=sorted(parts); D=np.full((len(names),len(V)),9.); Q=np.abs(V*[1,0,0])+V*[0,1,1]
    for k,n in enumerate(names):
        P,F=parts[n]; b=BVHTree.FromPolygons(P.tolist(),F.tolist(),all_triangles=True); lo,hi=P.min(0)-.003,P.max(0)+.003
        for q in(Q,Q*[-1,1,1]):
            for i in np.nonzero(((q>=lo)&(q<=hi)).all(1))[0]:
                d=b.find_nearest(Vector(q[i]),.003)[3]
                if d is not None and d<D[k,i]: D[k,i]=d
    # 継ぎ目では後の部品の側に細い帯が入る。迷う点は少しだけ小物を優先せず、単純に一番近いものにする
    L=D.argmin(0); far=D.min(0); print('一番近い部品までの距離 mm: 中央',np.median(far)*1e3,'最大',far.max()*1e3)
    for k,n in enumerate(names): m=L==k; print(f'{n:10s} {m.sum():6d}',(V[m].min(0).round(3),V[m].max(0).round(3)) if m.any() else '')
    (ROOT/'data').mkdir(exist_ok=True); np.savez_compressed(ROOT/'data/labels.npz',label=L.astype(np.uint8),names=np.array(names))
main()
