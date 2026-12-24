#!/usr/bin/env python
"""1回の組立で多数の画角を描く(監査・確認用)。
 render/multi.py --list a.json --dir critique/r1 --res 960x540 --spp 24      a.json=[{"name","o","t","fov"[,"res"]}]
 render/multi.py --audit 7 --dir critique/r1       乱数種7で抜き打ち: 全景(主役なし)+遠景の寄り10+俯瞰2 を生成して描く
 render/multi.py --shots full,princess,face,...    納品画角名"""
import argparse,os,sys,time,json,fcntl,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
ap=argparse.ArgumentParser();A=ap.add_argument
A('--list',default='');A('--extra',default='');A('--audit',type=int,default=-1);A('--shots',default='');A('--dir',default='wip');A('--res',default='960x540');A('--spp',type=int,default=24);A('--exp',type=float,default=1.);A('--hide',default='');A('--only',default='all');A('--depth',type=int,default=5);A('--jpg',action='store_true');A('--skip',action='store_true',help='既にある画像は描かない');A('--sheet',default='');A('--gain',default='');A('--raw',action='store_true',help='群ごとの生データも npz で残す');A('--air',type=float,default=0.);A('--prev',default='',help='前回の cameras.json。同じ位置の寄りを d_prev_* として描き直す');A('--disp',action='store_true',help='氷・硝子の波長分散を計算(寄り専用)')
a=ap.parse_args();t0=time.time();w,h=map(int,a.res.split('x'));L=[]
from core import cameras,terrain as T
if a.list: L+=json.load(open(a.list))
for n in [x for x in a.shots.split(',') if x]: c=cameras.CAM[n];L.append(dict(name=n,o=c['o'],t=c['t'],fov=c['fov']))
if a.audit>=0:
    a.hide=a.hide or 'princess';rng=np.random.default_rng(a.audit);c=cameras.CAM['full'];L.append(dict(name='a_full_noprincess',o=c['o'],t=c['t'],fov=c['fov']))
    # 遠景の抜き打ち: 主カメラ位置から、画面内の遠景帯(方位-36..27°, 仰角-7..+8°)へ層別乱数で寄る
    az=np.linspace(-36,24,10)+rng.uniform(0,6,10);el=rng.permutation(np.concatenate([rng.uniform(-6.5,-1.,6),rng.uniform(-1.,7.,4)]))
    for i,(p,q) in enumerate(zip(np.radians(az),np.radians(el))): d=np.array([np.sin(p)*np.cos(q),np.cos(p)*np.cos(q),np.sin(q)]);L.append(dict(name=f'b_far{i:02d}_az{az[i]:+.0f}_el{np.degrees(q):+.1f}',o=c['o'],t=[float(x) for x in np.array(c['o'])+d*600],fov=float(rng.uniform(6.5,12))))
    c=cameras.CAM['aerial'];L.append(dict(name='c_aerial',o=c['o'],t=c['t'],fov=c['fov']));p=rng.uniform([-250,100],[250,800]);L.append(dict(name='c_aerial_rand',o=[float(p[0]-60),float(p[1]-190),260.],t=[float(p[0]),float(p[1]),0.],fov=48.))
if a.prev: L+=[dict(c,name='d_prev_'+c['name'][2:]) for c in json.load(open(a.prev)) if c['name'][:5] in('b_far',) or c['name']=='c_aerial_rand']
L.sort(key=lambda c:{'a':0,'c':1,'b':2,'d':3}.get(c['name'][0],2) if a.audit>=0 else 0)
lk=None
while lk is None:
    for i in range(2):
        f=open(f'/tmp/harbor_render_{i}.lock','w')
        try: fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);lk=f;break
        except BlockingIOError: f.close()
    else: time.sleep(1)
import mitsuba as mi;mi.set_variant('llvm_ad_spectral');import cv2
from core import assemble as AS,integ
from render import post
hide=set(a.hide.split(','));s=AS.Asm([x for x in (AS.DISTRICTS if a.only=='all' else a.only.split(',')) if x not in hide-{'princess'}]+[x for x in a.extra.split(',') if x],figure='princess' not in hide,disp=a.disp);os.makedirs(a.dir,exist_ok=True);air=s.air(a.air) if a.air>0 else None;ims=[];GW=[float(v) for v in a.gain.split(',')] if a.gain else None
for c in L:
    if a.skip and os.path.exists(f"{a.dir}/{c['name']}."+('jpg' if a.jpg else 'png')): continue
    t=time.time();W,H=map(int,(c.get('res') or a.res).split('x'));r=integ.render(s.scene,s.sensor(c['o'],c['t'],c['fov'],W,H),c['fov'],W,H,c.get('spp',a.spp),max_depth=a.depth,clamp=30.,air=air,groups=s.groups)
    e=post.grade(post.bloom(post.mix(r,GW)*a.exp),1.)[...,::-1];fn=f"{a.dir}/{c['name']}."+('jpg' if a.jpg else 'png');cv2.imwrite(fn,e,[cv2.IMWRITE_JPEG_QUALITY,88]);ims.append((c['name'],e));a.raw and np.savez(f"{a.dir}/{c['name']}.npz",**r);print(fn,round(time.time()-t,1),'s',flush=True)
json.dump(L,open(a.dir+'/cameras.json','w'),indent=0)
if a.sheet:
    k=3;tw=640;S=[]
    for n,e in ims: q=cv2.resize(e,(tw,int(e.shape[0]*tw/e.shape[1])),interpolation=cv2.INTER_AREA);q=q[:360] if q.shape[0]>=360 else np.vstack([q,np.full((360-q.shape[0],tw,3),40,np.uint8)]);cv2.putText(q,n,(8,20),0,.5,(230,235,240),1,cv2.LINE_AA);S.append(q)
    while len(S)%k: S.append(np.full((360,tw,3),40,np.uint8))
    cv2.imwrite(a.sheet,np.vstack([np.hstack(S[i:i+k]) for i in range(0,len(S),k)]),[cv2.IMWRITE_JPEG_QUALITY,88])
print('計',round(time.time()-t0,1),'s')
