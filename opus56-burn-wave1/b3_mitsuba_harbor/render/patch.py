#!/usr/bin/env python
"""場面の一部だけを直した時の差し替え描画。全画角を描き直さず、変わった範囲だけを本番と同じ標本数で描いて生データ(cache/shot_*.npz)へ継ぐ。
 1) render/patch.py diff --old wip/build_prev   旧・新の場面を同じ標本位置で1次光線だけ描き比べ、深度・反射率・法線が変わった画素を囲む範囲を cache/patch.json へ
 2) render/patch.py fix [--only 03_princess]    その範囲を final.json の標本数で描き、縁をぼかして継ぐ(元の生データは wip/cache_prev へ残し、毎回そこから継ぐ)
 照明の回り込みの変化(範囲の外へ出る影や照り返し)は反映されない。小さな色・形の直しにだけ使う。"""
import argparse,os,sys,json,time,shutil,numpy as np,cv2
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument;A('mode');A('--old',default='wip/build_prev');A('--only',default='');A('--pad',type=int,default=28);A('--fe',type=int,default=12);A('--sheet',default='wip/patch_sheet');a=ap.parse_args()
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS,integ,cameras,out as O
S=[s for s in json.load(open(R+'/render/final.json')) if not a.only or s['name'] in a.only.split(',')];NEW=O.BUILD
key=lambda s:(s.get('hide',''),s.get('disp',0));wh=lambda s:tuple(map(int,s['res'].split('x')))
def scene(b,k): O.BUILD=b;return AS.Asm([x for x in AS.DISTRICTS if x not in set(k[0].split(','))-{'princess'}],figure='princess' not in k[0],disp=bool(k[1]))
def cam(s,q): c=cameras.CAM[q['shot']];w,h=wh(q);return s.sensor([float(v) for v in c['o']],[float(v) for v in c['t']],c['fov'],w,h),c['fov'],w,h
if a.mode=='diff':
    G={};P=json.load(open(R+'/cache/patch.json')) if os.path.exists(R+'/cache/patch.json') else {}
    for tag,b in(('old',os.path.join(R,a.old)),('new',NEW)):
        for hide in sorted({s.get('hide','') for s in S}):
            sc=scene(b,(hide,0))
            for q in S:
                if q.get('hide','')!=hide: continue
                sen,fov,w,h=cam(sc,q);t=time.time();r=integ.render(sc.scene,sen,fov,w,h,4,max_depth=1,seed=5,groups=sc.groups);G[tag,q['name']]={n:r[n].astype(np.float32) for n in('alb','nrm','depth')};print(tag,q['name'],round(time.time()-t,1),'s',flush=True)
            del sc
    os.makedirs(R+'/'+a.sheet,exist_ok=True)
    for q in S:
        n=q['name'];w,h=wh(q);u,v=G['old',n],G['new',n];m=(np.abs(u['alb']-v['alb']).max(-1)>.012)|(np.abs(u['nrm']-v['nrm']).max(-1)>.03)|(np.abs(u['depth']-v['depth'])>2e-3*np.maximum(u['depth'],.5))
        m8=m.astype(np.uint8);c0=int(m.sum());m8=cv2.dilate(m8,np.ones((2*a.pad+1,)*2,np.uint8));k,_,st,_=cv2.connectedComponentsWithStats(m8);B=[[int(x),int(y),int(x+W),int(y+H)] for x,y,W,H,_ in st[1:]]
        ch=True   # 重なる範囲、つなげても面積がほとんど増えない範囲はまとめる
        while ch:
            ch=False
            for i in range(len(B)):
                for j in range(i+1,len(B)):
                    p,r=B[i],B[j];z=[min(p[0],r[0]),min(p[1],r[1]),max(p[2],r[2]),max(p[3],r[3])];ar=lambda b:(b[2]-b[0])*(b[3]-b[1])
                    if ar(z)<=1.15*(ar(p)+ar(r)): B[i]=z;B.pop(j);ch=True;break
                if ch: break
        P[n]=B;ar=sum((b[2]-b[0])*(b[3]-b[1]) for b in B);print(n,'変わった画素',c0,'範囲',len(B),f'面積 {100*ar/w/h:.2f}%',B[:6],flush=True)
        im=cv2.imread(f'{R}/shots/{n}.png')
        if im is not None:
            im[m]=(255,0,255)
            for b in B: cv2.rectangle(im,(b[0],b[1]),(b[2],b[3]),(0,255,255),3)
            cv2.imwrite(f'{R}/{a.sheet}/{n}.jpg',cv2.resize(im,None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA))
    json.dump(P,open(R+'/cache/patch.json','w'),indent=1)
else:
    P=json.load(open(R+'/cache/patch.json'));os.makedirs(R+'/wip/cache_prev',exist_ok=True)
    for k in sorted({key(s) for s in S if P.get(s['name'])}):
        sc=scene(NEW,k);air=None
        for q in S:
            n=q['name']
            if key(q)!=k or not P.get(n): continue
            f=f'{R}/cache/shot_{n}.npz';b0=f'{R}/wip/cache_prev/shot_{n}.npz'
            if not os.path.exists(b0): shutil.copy(f,b0)
            z=np.load(b0);st={x:z[x] for x in z.files};N=int(st['spp']);sen,fov,w,h=cam(sc,q);air=sc.air(q['air']) if q.get('air') else None;t=time.time()
            for b in P[n]:
                x0,y0,x1,y1=b;ac=None;done=0
                while done<N:
                    c=min(q.get('chunk',8),N-done);r=integ.render(sc.scene,sen,fov,w,h,c,max_depth=q.get('depth',7),clamp=q.get('clamp',30.),seed=1000+done,first=done,lanes=q.get('lanes',6_000_000),air=air,groups=sc.groups,crop=tuple(b));c=r['spp']
                    g={x:r[x].astype(np.float64)*c for x in('env','g1','g2','g3','g4','alb','nrm','depth')};ac=g if ac is None else {x:ac[x]+g[x] for x in g};done+=c
                fx=np.minimum(np.arange(x1-x0)+1 if x0>0 else 1e9,(x1-x0-np.arange(x1-x0)) if x1<w else 1e9);fy=np.minimum(np.arange(y1-y0)+1 if y0>0 else 1e9,(y1-y0-np.arange(y1-y0)) if y1<h else 1e9)
                W=np.clip(np.minimum(np.broadcast_to(fy,(y1-y0,))[:,None],np.broadcast_to(fx,(x1-x0,))[None])/a.fe,0,1).astype(np.float32)
                for x in ac:
                    o=st[x][y0:y1,x0:x1].astype(np.float32);v=(ac[x]/done).astype(np.float32);u=W[...,None] if v.ndim==3 else W;st[x][y0:y1,x0:x1]=(o*(1-u)+v*u).astype(st[x].dtype)
            np.savez(f+'.tmp.npz',**st);os.replace(f+'.tmp.npz',f);print(n,'継いだ範囲',len(P[n]),N,'spp',round(time.time()-t),'s',flush=True)
        del sc
