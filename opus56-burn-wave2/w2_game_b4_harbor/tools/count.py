#!/usr/bin/env python3
"""count.py DIR — 生成コード側の一覧（structures.json）と semantics.json の件数・id を数え直して照合し、GLB の三角形数も実物から数える"""
import json,struct,collections,sys
g=json.load(open(sys.argv[1]+'/structures.json'));d=json.load(open('semantics.json'));E=d if isinstance(d,list) else d.get('entries')
parts=sum(len(s['parts']) for s in g);ids=[e['id'] for e in E];S={s['id'] for s in g}
ns=sum(i in S for i in ids);np_=sum(any(i.startswith(p+'/') for p in ['/'.join(i.split('/')[:3])] if p in S) and i not in S for i in ids);nh=ids.count('hero/princess')
print('生成側 構造物',len(g),'部品',parts,'姫 1 合計',len(g)+parts+1);print('semantics 構造物',ns,'部品',np_,'姫',nh,'合計',len(ids),'重複',len(ids)-len(set(ids)),'構造物の不足',len(S-set(ids)))
c=collections.Counter('/'.join(i.split('/')[:3]) for i in ids if i not in S);bad=[s['id'] for s in g if c['/'.join(s['id'].split('/')[:3])]!=len(s['parts'])];print('部品の数が合わない構造物',len(bad),bad[:3])
print('interact',dict(collections.Counter((e.get('interact') or {}).get('action') for e in E)));print('movable',dict(collections.Counter((e.get('movable') or {}).get('kind') for e in E)))
print('欠けた項目',{k:n for k in ['id','type','position','bounds','movable','interact','collision'] if (n:=sum(k not in e for e in E))},'collision が空',sum(not e.get('collision') for e in E))
t=0
for f in ['harbor','princess']:
    b=open('dist/%s.glb'%f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);k=sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives']);t+=k;print(f,k,'三角形',round(len(b)/1e6,2),'MB')
print('GLB 合計',t,'三角形')
