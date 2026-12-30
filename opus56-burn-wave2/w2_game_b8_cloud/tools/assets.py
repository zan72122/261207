#!/usr/bin/env python3
# 変換器（convert/）の出力を dist/assets へまとめる。使い方: python3 tools/assets.py <変換器の出力フォルダ>
import sys,os,json,shutil
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
src=sys.argv[1];dst=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist','assets');os.makedirs(dst,exist_ok=True)
for f in os.listdir(dst):
    if f.startswith('g') and f.endswith('.bin'): os.remove(os.path.join(dst,f))
w=json.load(open(src+'/world.json'));n=len(w['files'])//2
# 構造物番号を、生き残った構造物の並び（world.st の順）に付け直す
R={s['i']:k for k,s in enumerate(w['st'])};miss=set()
for q in w['pids']:
    if q[0] not in R: miss.add(q[0])
    q[0]=R.get(q[0],0)
# ゆったり行き来する飛行船のうち、列車の通り道に届くものは、動く幅を狭める
SLIDE={'airship_hoshimaru':36}
for q in w['pids']:
    if q[1]==3 and w['st'][q[0]]['id'] in SLIDE: q[8]=SLIDE[w['st'][q[0]]['id']]
L=[l for l in w['lights'] if l[7] in R]
for l in L: l[7]=R[l[7]]
print('structures',len(w['st']),'pids without structure',len(miss),'lights',len(L),'/',len(w['lights']));w['lights']=L
# 客車は同じ形を5両つなぐ。1両ずつ別の構造物として数える（触った車両だけが反応する）
c1=next(s for s in w['st'] if s['id']=='coach_1')
for k in range(2,6):
    c=dict(c1);c['id']=f'coach_{k}';c['i']=100000+k;w['st'].append(c)
for i in range(n): shutil.copy(f'{src}/g{i:02d}.bin',dst)
for f in ['c0.bin','c1.bin','c2.bin','bil.bin','sky.bin','terr.bin','nav.bin']: shutil.copy(f'{src}/{f}',dst)
Image.open(src+'/pano_a.png').save(dst+'/pano_a.jpg',quality=88,subsampling=0,optimize=True)
Image.open(src+'/pano_n.png').save(dst+'/pano_n.jpg',quality=86,subsampling=0,optimize=True)
Image.open(src+'/ground.png').save(dst+'/ground.jpg',quality=80,optimize=True)
Image.open(src+'/valley.png').save(dst+'/valley.jpg',quality=82,optimize=True)  # 谷の町の灯だまり（ground と同じ範囲）
raw=open(src+'/valley.bin','rb').read();raw=b''.join(raw[i:i+12] for i in range(0,len(raw),12) if int.from_bytes(raw[i+2:i+4],'little',signed=True)<5800)  # 雲より下の灯だけ
import zlib;z=zlib.compressobj(9,zlib.DEFLATED,-15);open(dst+'/valley.bin','wb').write(z.compress(raw)+z.flush())
Image.open(src+'/cirrus.png').convert('L').save(dst+'/cirrus.jpg',quality=90,optimize=True)
if os.path.exists(os.path.join(dst,'../../princess/princess.bin')): shutil.copy(os.path.join(dst,'../../princess/princess.bin'),dst)
if os.path.exists(os.path.join(dst,'../../companion/cat.bin')): shutil.copy(os.path.join(dst,'../../companion/cat.bin'),dst)
rd=lambda f:json.load(open(src+'/'+f))
m={'world':w,'cloud':rd('cloud.json'),'terr':rd('terr.json'),'sky':rd('sky.json'),'nav':rd('nav.json')}
m['valley']={'raw':len(raw),'n':len(raw)//12}
m['size']={f:os.path.getsize(dst+'/'+f) for f in sorted(os.listdir(dst)) if f!='scene.json'}
json.dump(m,open(dst+'/scene.json','w'),separators=(',',':'),ensure_ascii=False)
print('files',len(m['size']),'total %.1f MB'%(sum(m['size'].values())/1e6),'scene.json %.0f KB'%(os.path.getsize(dst+'/scene.json')/1e3))
