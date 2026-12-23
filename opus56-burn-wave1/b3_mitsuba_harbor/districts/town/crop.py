"""画像の切り出しを拡大して横に並べる: crop.py 出力 倍率 画像:x0,y0,x1,y1 ..."""
import sys,cv2,numpy as np
o=[]
for a in sys.argv[3:]:
    p,b=a.rsplit(':',1);x0,y0,x1,y1=map(int,b.split(','));k=float(sys.argv[2]);o.append(cv2.resize(cv2.imread(p)[y0:y1,x0:x1],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC))
h=max(q.shape[0] for q in o);cv2.imwrite(sys.argv[1],np.hstack([np.pad(q,((0,h-q.shape[0]),(0,8),(0,0))) for q in o]))
