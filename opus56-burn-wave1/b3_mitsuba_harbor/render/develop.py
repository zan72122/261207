#!/usr/bin/env python
"""現像: cache/shot_<name>.npz → png。--gain 空,主光,街灯,窓,遠景 は光源群ごとの倍率(光輸送は光源強度に線形なので再描画なしで変えられる)"""
import argparse,os,sys,numpy as np,cv2
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
from render import post
ap=argparse.ArgumentParser();A=ap.add_argument
A('name');A('--out',default='');A('--exp',type=float,default=1.,help='gains.json の露出への追加倍率');A('--gain',default='',help='例 1,1,1,1,1。省略時は render/gains.json');A('--dn',type=float,default=.85);A('--bloom',type=float,default=.05);A('--sat',type=float,default=1.06);A('--contrast',type=float,default=1.08);A('--white',type=float,default=9.);A('--wb',default='',help='例 .85,1,1.3 この画角だけの色温度補正(カメラの白バランス)');A('--scale',type=float,default=1.);A('--jpg',type=int,default=0)
a=ap.parse_args();q=np.load(f'{R}/cache/shot_{a.name}.npz');g={k:q[k].astype(np.float32) for k in q.files if k!='spp'}
x=post.mix(g,[float(v) for v in a.gain.split(',')] if a.gain else None,a.dn,each=True)*a.exp*(np.array([float(v) for v in a.wb.split(',')],np.float32) if a.wb else 1.)
e=post.grade(post.bloom(x,a.bloom),1.,contrast=a.contrast,white=a.white,sat=a.sat);print(a.name,int(q['spp']),'spp',post.check(e),post.grade.fixed)
if a.scale!=1: e=cv2.resize(e,None,fx=a.scale,fy=a.scale,interpolation=cv2.INTER_AREA)
o=a.out or f'{R}/shots/{a.name}.png';os.makedirs(os.path.dirname(os.path.abspath(o)),exist_ok=True);cv2.imwrite(o,e[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,a.jpg] if o.endswith('jpg') else [cv2.IMWRITE_PNG_COMPRESSION,9])

import json;d=R+'/docs/develop_fixed.json';z=json.load(open(d)) if os.path.exists(d) else {}
if not a.out: z[a.name]=dict(post.grade.fixed,pixels=int(e.shape[0]*e.shape[1]),spp=int(q['spp']));json.dump(z,open(d,'w'),indent=1)
