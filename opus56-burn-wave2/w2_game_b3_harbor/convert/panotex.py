"""パノラマの帯をつなぎ、ノイズを取り、空の画素を隣の岸の色で埋めて(縁に空の色がにじまないように)、3乗根の8ビット画像にする
  panotex.py a|b OUT"""
from common import *
import sys, cv2, time
sys.path.insert(0,B3) if 'B3' in globals() else None
v,OUT=sys.argv[1:3];t0=time.time();P=[np.load(f'{WORK}/pano_{v}_{i}.npz') for i in range(12 if v=='a' else 10)]
cat=lambda k:np.concatenate([p[k].astype(np.float32) for p in P],1)
env,alb,nr,dep=cat('env'),cat('alb'),cat('nrm'),cat('depth');lamp=np.concatenate([p['lamp'].astype(np.float32) for p in P],2).sum(0);H,W=env.shape[:2]
from render import post
def dn(x): return post.denoise(dict(rgb=x,alb=alb,nrm=nr))
try: e,l=dn(env),dn(lamp)
except Exception as q: print('denoise 失敗',repr(q)[:200]);raise
e=np.asarray(e)[...,:3];l=np.asarray(l)[...,:3];sky=(dep>=1.9e4)|(dep<=0);print('空の割合',round(float(sky.mean()),3),'岸 空の光',np.round(e[~sky].mean(0),4),'灯り',np.round(l[~sky].mean(0),4),'最大',np.round(l[~sky].max(0),1))
from scipy.ndimage import distance_transform_edt as edt
d,ix=edt(sky,return_indices=True);e=e[ix[0],ix[1]];l=l[ix[0],ix[1]]*np.exp(-np.maximum(d-2,0)/3)[...,None]
for n,x,k,q in((f'far_{v}.webp',e,1.6,84),(f'far_{v}l.webp',l,14.,82)): u=np.cbrt(np.clip(x/k,0,1));cv2.imwrite(f'{OUT}/{n}',np.round(u*255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,os.path.getsize(f'{OUT}/{n}')//1024,'KB')
print(round(time.time()-t0,1),'秒')
