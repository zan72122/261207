"""フォトン層と総当たり層の明るさの一致を測る: validate.py フォトン接頭辞 総当たり接頭辞 [出力png]"""
import sys,numpy as np; sys.path.insert(0,__file__.rsplit('/',1)[0]); from pfm import load
from PIL import Image
a,b=load(sys.argv[1]+'_C.pfm'),load(sys.argv[2]+'_C.pfm'); 
def box(x,k): h,w=x.shape[:2]; h-=h%k; w-=w%k; return x[:h,:w].reshape(h//k,k,w//k,k,3).mean((1,3))
print('総量の比 photon/brute (RGB):',np.round(a.sum((0,1))/b.sum((0,1)),4))
for k in (4,12,30):
    A,B=box(a,k),box(b,k); m=B.max(2)>B.max()*.02; e=(A-B)[m]; print(f'{k}px 平均ごと: 相対RMSE {np.sqrt((e**2).mean())/B[m].mean():.4f}  片寄り {e.mean()/B[m].mean():+.4f}')
if len(sys.argv)>3: 
    t=lambda x:(np.clip(x/np.percentile(b.max(2),99.7),0,1)**(1/2.2)*255).astype(np.uint8); Image.fromarray(np.concatenate([t(a),t(b)],1)).save(sys.argv[3])
