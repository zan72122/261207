#!/usr/bin/env python3
"""Real size covered by one pixel in every delivery view (vertical field of view, pinhole camera): 2 d tan(fov/2) / height."""
import re,math
E={'EYE_X':.35,'EYE_Y':3.2,'EYE_Z':7.6}
L=[l for l in open('src/views.inc') if l.startswith('{"')]
KEY={'full':[('姫',(0,1.3,0)),('大ゼンマイ',(-14.6,4.7,-28)),('歯車の橋',(-8,10.6,-134)),('中央の時計塔',(-8,70,-372))],'princess':[('姫の胸',(0,1.2,0))],'face':[('顔',(0,1.5,.12))],'mid':[('大ゼンマイの右縁と花壇',(-6,.4,-28))],'far':[('歯車の橋',(10,10.6,-141)),('宮殿',(66,60,-366))],'aerial':[('橋',(6,10,-139)),('宮殿',(66,60,-366))],'material':[('ゼンマイ',(-14.6,4.7,-28))]}
KEY['nohero']=KEY['full']
print('| 画角 | 画素 | 縦画角 | 被写体までの距離 → 1画素の実寸 |\n|---|---|---|---|')
for i,l in enumerate(L):
    n=re.match(r'\{"(\w+)"',l).group(1);v=[eval(x.replace('f',''),{},E) if not re.match(r'EYE',x.strip()) else E[x.strip()] for x in re.findall(r'[-\w.]+',re.sub(r'\{"\w+",','',l)) if x not in('true','false')]
    p=v[:3];fov,w,h=v[6],int(v[7]),int(v[8]);o=[]
    for k,q in KEY.get(n,[('注視点',v[3:6])]):
        d=math.dist(p,q);s=2*d*math.tan(math.radians(fov)/2)/h;o.append('%s %.1f m → %s'%(k,d,'%.2f mm'%(s*1e3) if s<.01 else '%.1f cm'%(s*100)))
    print('| (%d) %s | %d×%d | %.1f° | %s |'%(i+1,n,w,h,fov,'／'.join(o)))
