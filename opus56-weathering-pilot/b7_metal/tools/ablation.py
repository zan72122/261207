# 各層を切った時の、全部入りとの差（OKLab の距離）。金属の画素だけを数える
import glob,os;import numpy as np;from PIL import Image
def lab(f):
    c=np.asarray(Image.open(f).convert('RGB'))/255.;c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    l=np.cbrt(c@[.4122214708,.5363325363,.0514459929]);m=np.cbrt(c@[.2119034982,.6806995451,.1073969566]);s=np.cbrt(c@[.0883024619,.2817188376,.6299787005])
    return np.stack([.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s],-1)
N=dict(a='辺・角の摩耗',b='凹部の汚れ',c='上向き面の埃',d='光沢のムラ',e='色のムラ',f='錆・緑青')
K=['01_front','03_numerals','04_bell','05_spire','06_lamp','07_weak_east_shade'];D={k:{n:lab(f'work/abl/{k}_{n}.png') for n in ['all','none',*N]} for k in K}
print('層を1つ切った時の差（実測, OKLab距離）。面積=差が0.02を超える画素の割合。金属の画素のみ。各欄は「平均 面積」')
print('層'.ljust(12),*[k[:16].ljust(18) for k in K],'6画角の平均')
M={k:np.linalg.norm(D[k]['all']-D[k]['none'],axis=-1)>.004 for k in K}
for n,j in N.items():
    r=[];t=[]
    for k in K:
        d=np.linalg.norm(D[k]['all']-D[k][n],axis=-1)[M[k]];r.append(f'{d.mean():.4f} {(d>.02).mean()*100:5.1f}%'.ljust(18));t.append((d.mean(),(d>.02).mean()*100,np.percentile(d,99)))
    t=np.array(t).mean(0);print(f'({n}) {j}'.ljust(12),*r,f'平均{t[0]:.4f} 面積{t[1]:.1f}% 強い所{t[2]:.3f}')
