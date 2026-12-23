#!/usr/bin/env python
"""現像: cache/shot_<name>.npz → png。--env/--loc は空と灯りの寄与の倍率(線形なので再描画なしで光量配分を変えられる)"""
import argparse,os,sys,numpy as np,cv2
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
from render import post
ap=argparse.ArgumentParser();A=ap.add_argument
A('name');A('--out',default='');A('--exp',type=float,default=1.);A('--env',type=float,default=1.);A('--loc',type=float,default=1.);A('--dn',type=float,default=.85);A('--bloom',type=float,default=.05);A('--sat',type=float,default=1.06);A('--contrast',type=float,default=1.08);A('--white',type=float,default=9.);A('--scale',type=float,default=1.);A('--jpg',type=int,default=0)
a=ap.parse_args();q=np.load(f'{R}/cache/shot_{a.name}.npz');g={k:q[k].astype(np.float32) for k in q.files if k!='spp'}
E=post.denoise(dict(g,rgb=g['env']),a.dn);L=post.denoise(dict(g,rgb=g['rgb']-g['env']),a.dn);x=np.maximum(E*a.env+L*a.loc,0)*a.exp
e=post.grade(post.bloom(x,a.bloom),1.,contrast=a.contrast,white=a.white,sat=a.sat);print(a.name,int(q['spp']),'spp',post.check(e))
if a.scale!=1: e=cv2.resize(e,None,fx=a.scale,fy=a.scale,interpolation=cv2.INTER_AREA)
o=a.out or f'{R}/shots/{a.name}.png';os.makedirs(os.path.dirname(os.path.abspath(o)),exist_ok=True);cv2.imwrite(o,e[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,a.jpg] if o.endswith('jpg') else [cv2.IMWRITE_PNG_COMPRESSION,9])
