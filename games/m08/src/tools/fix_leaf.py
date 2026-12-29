# 鉢植えの葉先が一番下の棚の右はしを突き抜けるので、手前へ逃がす。  python fix_leaf.py <out>/geo/room_paint.npz
import sys, numpy as np
p=sys.argv[1]; z=dict(np.load(p)); v=z['v'].copy(); c=z['col'].astype(float); g=(c[:,1]>c[:,0]*1.05)&(c[:,1]>c[:,2]*1.15)&(v[:,2]<-1.45)&(v[:,1]>.70)&(v[:,1]<1.15)
t=np.clip((1.66-v[:,0])/.14,0,1); w=t*t*(3-2*t)*g; v[:,2]+=.16*w*np.clip((-1.50-v[:,2])/.10,0,1); v[:,1]-=.03*w; z['v']=v; np.savez(p,**z); print('moved',int((w>0).sum()))
