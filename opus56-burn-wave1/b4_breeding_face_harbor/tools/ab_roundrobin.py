#!/usr/bin/env python3
"""伏せた総当たり比較の絵を作る。どの顔も同じ回数だけ出るので、回数から出所を当てられない。
  ab_roundrobin.py make OUTDIR KEY.json SEED NAME=IMG [NAME=IMG ...]
  ab_roundrobin.py tally KEY.json VOTES.txt [VOTES.txt ...]     VOTES: 1行に「組番号 自然さ(A/B) 好ましさ(A/B)」
"""
import sys,json,random,itertools,os
from PIL import Image,ImageDraw,ImageFont
def make(out,key,seed,items):
    r=random.Random(int(seed));it=[x.split('=',1) for x in items];pr=list(itertools.combinations(range(len(it)),2));r.shuffle(pr);os.makedirs(out,exist_ok=True);K={}
    for k,(a,b) in enumerate(pr,1):
        if r.random()<.5:a,b=b,a
        ims=[]
        for q in (a,b):
            im=Image.open(it[q][1]).convert('RGB');w,h=im.size;im=im.crop((int(w*.12),int(h*.07),int(w*.88),int(h*.82)));ims.append(im.resize((540,int(im.height*540/im.width)),Image.LANCZOS))
        S=Image.new('RGB',(1096,ims[0].height+48),(40,44,70));d=ImageDraw.Draw(S);f=ImageFont.load_default(26);S.paste(ims[0],(0,48));S.paste(ims[1],(556,48));d.text((10,8),f'Q{k:02d}  A',fill=(255,225,150),font=f);d.text((566,8),'B',fill=(255,225,150),font=f)
        S.save(f'{out}/Q{k:02d}.png');K[k]=[it[a][0],it[b][0]]
    json.dump(K,open(key,'w'),indent=1);print(len(pr),'pairs')
def tally(key,vs):
    K={int(k):v for k,v in json.load(open(key)).items()};S={}
    for fn in vs:
        for l in open(fn):
            t=l.replace('|',' ').split()
            if len(t)<3 or not t[0].lstrip('Q').isdigit() or t[1] not in 'AB' or t[2] not in 'AB':continue
            p=K[int(t[0].lstrip('Q'))]
            for j,c in enumerate(t[1:3]):
                w=p['AB'.index(c)];l2=p[1-'AB'.index(c)];S.setdefault(w,[0,0,0,0])[j]+=1;S.setdefault(l2,[0,0,0,0])[2+j]+=1
    for k,v in sorted(S.items(),key=lambda x:-(x[1][0]+x[1][1])):print(f'{k:12s} 自然さ {v[0]}勝{v[2]}敗  好ましさ {v[1]}勝{v[3]}敗')
{'make':lambda a:make(a[0],a[1],a[2],a[3:]),'tally':lambda a:tally(a[0],a[1:])}[sys.argv[1]](sys.argv[2:])
