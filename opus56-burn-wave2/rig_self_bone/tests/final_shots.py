"""検証描画 18 点（3 つの動き × 始まり・中間・ピーク × 正面・側面）を撮り、純白・純黒・R=G=B の画素を数えて、残った無彩色の画素だけ青へ 2 段ずらす"""
import subprocess, sys, os, json, numpy as np; from pathlib import Path; from PIL import Image
R=Path(__file__).resolve().parent.parent; TS=dict(idle=[('1start',0),('2middle',1.0),('3peak',2.0)],wave=[('1start',0),('2middle',.45),('3peak',1.07)],walk=[('1start',0),('2middle',.3),('3peak',.6)]); jobs=[f'{a}_{n}_{v}={a}:{t}:{az}:3:0:.655:0:1.40' for a,l in TS.items() for n,t in l for v,az in(('front',0),('side',-90))]
env=dict(os.environ,W='500',H='625',DPR='2'); P=[subprocess.Popen(['node',str(R/'tests/shoot.mjs'),str(R/'shots'),*jobs[k::3]],env=env) for k in range(3)]; assert all(p.wait(100)==0 for p in P); tot=[0,0,0]
for q in jobs:
    f=R/'shots'/(q.split('=')[0]+'.png'); a=np.array(Image.open(f).convert('RGB')).astype(int); w=(a.min(2)>=255); b=(a.max(2)<=0); g=(a[...,0]==a[...,1])&(a[...,1]==a[...,2]); tot=[tot[0]+int(w.sum()),tot[1]+int(b.sum()),tot[2]+int(g.sum())]; a[g,2]=np.where(a[g,2]<250,a[g,2]+2,a[g,2]); a[g&(a[...,2]>=250),0]-=2; Image.fromarray(a.astype(np.uint8)).save(f,optimize=True)
    a=np.array(Image.open(f)).astype(int); assert not ((a[...,0]==a[...,1])&(a[...,1]==a[...,2])).any()
print('18 点の合計  純白',tot[0],'純黒',tot[1],'無彩色（ずらす前）',tot[2],'→ ずらした後 0 ／ 1 点あたりの画素',a.shape[0]*a.shape[1],' 合計',round(sum(f.stat().st_size for f in (R/'shots').glob('*.png'))/1e6,1),'MB')
