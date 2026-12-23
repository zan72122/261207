#!/usr/bin/env python3
"""納品画角の画素あたり実寸。縦画角 fov・縦画素 H・注視点までの距離 d から 2 d tan(fov/2)/H。"""
import re,math,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));num=lambda s:[float(x.strip().rstrip('f')) for x in s.split(',')]
near={'full':('姫',(0,.75,0)),'princess':('姫の顔',(0,1.09,0)),'face':('姫の顔',(0,1.09,0)),'material':('ドレスの前面',(0,.62,.2)),'nohero':('桟橋の先(姫の位置)',(0,.0,0))}
far={'full':[('時計塔',(-7,14,-108)),('城',(256,88,-314)),('岩壁',(94,281,-993))],'nohero':[('時計塔',(-7,14,-108)),('城',(256,88,-314)),('岩壁',(94,281,-993))]}
print('| 画角 | 画素 | 縦画角 | 注視点の距離 | 注視点 | 主な対象ごとの 1画素の大きさ |\n|---|---|---|---|---|---|')
for l in open('src/views.inc'):
    m=re.match(r'\{"(\w+)",\s*\{([^}]*)\},\s*\{([^}]*)\},\s*([\d.f]+),\s*(\d+),(\d+)',l)
    if not m:continue
    n=m[1];P=num(m[2]);A=num(m[3]);f=float(m[4].rstrip('f'));W,H=int(m[5]),int(m[6]);k=2*math.tan(math.radians(f/2))/H
    fw=[a-b for a,b in zip(A,P)];L=math.sqrt(sum(x*x for x in fw));fw=[x/L for x in fw];dep=lambda q:sum((a-b)*c for a,b,c in zip(q,P,fw));fmt=lambda x:f'{x*1000:.2f} mm' if x<.01 else (f'{x*100:.1f} cm' if x<1 else f'{x:.2f} m')
    T=([near[n]] if n in near else [])+far.get(n,[])
    print(f'| {n} | {W}×{H} | {f:g}° | {L:.1f} m | {fmt(L*k)} | '+'、'.join(f'{t} {fmt(dep(q)*k)}' for t,q in T)+' |')
