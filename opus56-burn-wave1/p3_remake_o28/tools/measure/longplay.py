# 長く遊んだ場面の地面の色の配分と変化。python3 tools/measure/longplay.py <撮影フォルダ/s13>
import sys,glob,json,os
from PIL import Image
import numpy as np
d=sys.argv[1];fs=sorted(glob.glob(d+'/frames/*.jpg'));L=json.load(open(d+'/log.json'))
def cls(a):
    a=a.astype(float);r,g,b=a[...,0],a[...,1],a[...,2];mx=a.max(-1);mn=a.min(-1);sat=(mx-mn)/(mx+1)
    green=(g>r+8)&(g>b+12);blue=(b>r+18)&(b>=g-6)&(sat>.15);pink=(r>g+14)&(b>g-12)&(r>150);white=(mn>195)&(sat<.12)
    return [float(x.mean()) for x in(green,blue,pink,white)]
print('コマ  緑%  水% 桃% 白%  前のコマとの違い%')
p=None;R=[]
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB');w,h=im.size;a=np.array(im.crop((0,int(h*.42),w,int(h*.83))).resize((256,80)))
    c=cls(a);dif=0 if p is None else float((np.abs(a.astype(int)-p).sum(-1)>60).mean());p=a.astype(int);R.append(c+[dif])
    if i%max(1,len(fs)//18)==0:print(f'{i:3d}  '+'  '.join(f'{100*v:4.0f}' for v in c)+f'   {100*dif:4.0f}')
R=np.array(R);h=R[len(R)//2:]
print('後半の平均',(100*h.mean(0)).round(0),'／後半に3色以上(各8%超)が見えるコマの割合',round(float(((h[:,:4]>.08).sum(1)>=3).mean()),2),'／1色が55%を超えるコマの割合',round(float((h[:,:4].max(1)>.55).mean()),2),'／errors',len(L['errors']))
