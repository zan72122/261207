#!/usr/bin/env python3
"""対照用: 過去作の手直し値（face_shape.inc）を今回の59遺伝子へ写す。  past_faces.py NAME=path/to/face_shape.inc ... > pdca/breeding/control_genomes.txt
写せない変形（鼻翼の開き・人中・耳など）は捨て、その一覧を標準エラーへ出す。"""
import sys,re
D=[]
for l in open('params/face_params.txt'):
    if l.strip() and l[0]!='#':
        t=l.split();D.append((t[0],t[1],t[2],t[3],float(t[4]),float(t[5]),float(t[6])))
print('# id '+' '.join(d[0] for d in D))
for a in sys.argv[1:]:
    nm,fn=a.split('=',1);V={}
    for f,k,v in re.findall(r'\b(T|LR)\("([^"]+)",\s*(-?[\d.]+)f?\)',open(fn).read()):V[k]=V.get(k,0)+float(v)
    g=[];used=set()
    for n,kind,neg,pos,gain,lo,hi in D:
        x=0
        if kind in 'MB':
            for key,s in ((neg,-1),(pos,1)):
                for q in ({key} if '#' not in key else {key.replace('#','Left'),key.replace('#','Right')}):
                    if q in V:x+=s*V[q]/gain*(.5 if '#' in key else 1);used.add(q)
        g.append(max(lo,min(hi,x)))
    if 'eyebrows/eyebrows-trans-up' in V:g[[d[0] for d in D].index('brow_y')]=min(1,V['eyebrows/eyebrows-trans-up']*2.0);used.add('eyebrows/eyebrows-trans-up')
    if 'eyebrows/eyebrows-angle-up' in V:g[[d[0] for d in D].index('brow_angle')]=min(1,V['eyebrows/eyebrows-angle-up']*2.0);used.add('eyebrows/eyebrows-angle-up')
    print(nm,' '.join('%.4f'%x for x in g));print(nm,'mapped',len(used),'dropped',sorted(set(V)-used),file=sys.stderr)
