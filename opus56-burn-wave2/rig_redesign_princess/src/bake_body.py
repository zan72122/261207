"""B4 と同じ素体（MakeHuman CC0）＋同じ顔の値（g12_23、左右差は 0）を Python で組み直し、data/body.npz に固める。
使い方: python bake_body.py <b4_breeding_face_harbor のフォルダ>   （B4 は別ブランチにあるので、取り出した場所を渡す）"""
import sys, gzip, json, re, numpy as np
from pathlib import Path
B4 = Path(sys.argv[1]); D = B4/'data/makehuman_cc0'; OUT = Path(__file__).resolve().parent.parent/'data/body.npz'
P=[];VT=[];F=[];FT=[];G=[];grp={};cur=-1
for l in gzip.open(D/'base.obj.gz','rt'):
    if l.startswith('v '): P.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
    elif l.startswith('g '): cur=grp.setdefault(l[2:].strip(),len(grp))
    elif l.startswith('f '):
        t=[x.split('/') for x in l.split()[1:]]; F.append([int(a[0])-1 for a in t]); FT.append([int(a[1])-1 for a in t]); G.append(cur)
P=np.array(P);VT=np.array(VT);F=np.array(F);FT=np.array(FT);G=np.array(G)
used=[]
def add(n,w):
    if w==0 or n=='-': return
    used.append((n,round(w,4)))
    for l in gzip.open(D/'targets'/(n+'.target.gz'),'rt'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); P[int(a[0])]+=w*np.array([float(a[1]),float(a[2]),float(a[3])])
def side(n,left): return n.replace('@','l' if left else 'r').replace('#','Left' if left else 'Right')
def LR(n,w): add(side(n,1),w); add(side(n,0),w)
for n,w in [("macro/universal-female-young-averagemuscle-averageweight",.55),("macro/universal-female-young-averagemuscle-minweight",.45),("macro/caucasian-female-young",.55),("macro/asian-female-young",.45),("macro/female-young-averagemuscle-averageweight-idealproportions",.55),
  ("neck/neck-scale-horiz-decr",.35),("neck/measure-neck-circ-decr",.35),("torso/measure-waist-circ-decr",.30),("torso/measure-bust-circ-decr",.85),("torso/measure-hips-circ-decr",.35),("torso/measure-shoulder-dist-decr",.35)]: add(n,w)
LR("hands/@-hand-fingers-length-incr",.20);LR("hands/@-hand-fingers-diameter-decr",.35);LR("arms/@-upperarm-fat-decr",.2);LR("ears/@-ear-scale-decr",.30);LR("ears/@-ear-wing-decr",.45)
gen={l.split()[0]:float(l.split()[1]) for l in open(B4/'params/face_final.txt') if l.strip() and l[0]!='#'}
for k in list(gen):
    if k.startswith('asym_'): gen[k]=0.0
for l in open(B4/'params/face_params.txt'):
    if not l.strip() or l[0]=='#': continue
    n,k,neg,pos,gain,lo,hi,_=l.split()[:8]; v=min(float(hi),max(float(lo),gen.get(n,0)))*float(gain)
    if k=='M': add(pos if v>0 else neg,abs(v))
    elif k=='B': LR(pos if v>0 else neg,abs(v))
add("eyebrows/eyebrows-trans-up" if gen['brow_y']>0 else "eyebrows/eyebrows-trans-down",.6*abs(gen['brow_y']))
add("eyebrows/eyebrows-angle-up" if gen['brow_angle']>0 else "eyebrows/eyebrows-angle-down",.4*abs(gen['brow_angle']))
# masks (2048x2048) -> per vertex
def mask(n): return np.frombuffer(gzip.open(D/f'mask_{n}.gray.gz').read(),np.uint8).reshape(2048,2048)/255.
def smp(m,uv):
    x=np.clip(uv[:,0],0,1)*2047;y=(1-np.clip(uv[:,1],0,1))*2047;i=np.minimum(2046,x.astype(int));j=np.minimum(2046,y.astype(int));a=x-i;b=y-j
    return (m[j,i]*(1-a)+m[j,i+1]*a)*(1-b)+(m[j+1,i]*(1-a)+m[j+1,i+1]*a)*b
body=G==grp['body']; Fb=F[body]; FTb=FT[body]
masks={}
for n in ['lips','fingernails','eyelids','ears','inside-mouth']:
    v=np.zeros(len(P)); np.maximum.at(v,Fb.ravel(),smp(mask(n),VT[FTb.ravel()])); masks[n]=v
# joints and bones
J=json.load(gzip.open(D/'rig.json.gz')); joints={}
for k,r in J['groups'].items():
    if k.startswith('joint-'): joints[k]=P[np.concatenate([np.arange(a,b+1) for a,b in r])].mean(0)
bones={}
def pos(e):
    s=e['strategy']
    if s=='CUBE': return joints[e['cube_name']]
    if s=='VERTEX': return P[e['vertex_index']]
    return P[e['vertex_indices']].mean(0)
names=list(J['bones'])
bh=np.array([pos(J['bones'][n]['head']) for n in names]);bt=np.array([pos(J['bones'][n]['tail']) for n in names])
bp=[J['bones'][n].get('parent','') or '' for n in names]
nb=int(Fb.max())+1
W=np.zeros((nb,len(names)),np.float32)
for i,n in enumerate(names):
    for v,w in J['weights'].get(n,[]):
        if int(v)<nb: W[int(v),i]=w
eyes={}
for s in 'lr':
    v=np.unique(F[G==grp[f'helper-{s}-eye']]); lo,hi=P[v].min(0),P[v].max(0); eyes[s]=np.r_[(lo+hi)/2,(hi[0]-lo[0])/2]
# 使うのは頭・首と両手だけ。胴・腕・脚はここで捨てる（服の形は parts.py が自分で組み立てる）
x,y=np.abs(P[:nb,0]),P[:nb,1]
hand=W[:,[i for i,n in enumerate(names) if n.startswith(('wrist','finger','metacarpal','lowerarm02'))]].sum(1)
kh=(y>4.72)&(x<.80)&((P[:nb,2]>-.05)|(y>5.0)); kd=hand>.80
keep=np.concatenate([Fb[kh[Fb].all(1)],Fb[kd[Fb].all(1)]]); u,Fk=np.unique(keep,return_inverse=True); Fk=Fk.reshape(-1,4)
m=lambda k: masks[k][u].astype(np.float32)
UP=[14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786];LO=[14776,14777,14778,14779,14780,14781,14782,14783,14784]   # まつ毛の生え際（左目）
np.savez_compressed(OUT,lash_up=P[UP],lash_lo=P[LO],P=P[u].astype(np.float32),F=Fk.astype(np.int32),src=u.astype(np.int32),lips=m('lips'),nails=m('fingernails'),lids=m('eyelids'),ears=m('ears'),mouth=m('inside-mouth'),
  bone_names=np.array(names),bone_parent=np.array(bp),bone_head=bh,bone_tail=bt,W=W[u],joint_names=np.array(list(joints)),joint_pos=np.array(list(joints.values())),eye_l=eyes['l'],eye_r=eyes['r'],
  genome=np.array(json.dumps(gen)),targets=np.array(json.dumps(used)))
print('kept verts',len(u),'faces',len(Fk),OUT.stat().st_size)
