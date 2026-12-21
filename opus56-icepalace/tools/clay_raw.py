import sys; sys.path.insert(0,'tools')
from pack import load_raw; from clay_lib import *
# python3 tools/clay_raw.py out views names w h cols
out,views,names,w,h,cols=sys.argv[1:7]; r=load_raw(); ms=[]
for k,n in enumerate(names.split(',')):
    p=r[n+'@p'].copy(); p[:,0]+=k*20; ms.append(mesh(p,r[n+'@i'].reshape(-1,3),0xcfe6ea,.35))
shoot(ms,out,views,int(w),int(h),int(cols))
