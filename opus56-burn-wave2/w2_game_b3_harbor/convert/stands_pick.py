"""tools/stands.mjs の候補から、よく見えて、歩く距離と首ふりが短い順路を選ぶ → convert/stands.json"""
import json, sys, random, math
from common import HERE
R={}
for f in sys.argv[1:]: R.update({int(k):v for k,v in json.load(open(f)).items()})
assert len(R)==31 and all(R.values()),[k for k in range(31) if not R.get(k)]
import groups;SC=[t[1] for t in groups.TG];random.seed(4);W=lambda a:abs((a+math.pi)%(2*math.pi)-math.pi)
def cost(o,c):
    s=0;p=None
    for i in o:
        q=R[i][c[i]];s-=q[0]*1.6
        if p: d=math.hypot(p[0][0]-q[1][0][0],p[0][1]-q[1][0][1]);s+=.055*min(d,40)+.10*W(p[1]+p[4]-q[1][1]-q[1][4])+(.15 if d<.8 and W(p[1]-q[1][1])<.2 else 0)
        p=q[1]
    return s
LAST=groups.TI['ship1'];o=sorted(range(31),key=lambda i:(SC[i],i));o.remove(0);o.remove(LAST);o=[0]+o+[LAST];c={i:0 for i in o};best=cur=cost(o,c);B=(o[:],dict(c));T=.5   # 最初は街灯、最後は帆船(そのまま港のお祝いへ);c={i:0 for i in o};best=cur=cost(o,c);B=(o[:],dict(c));T=.5
for n in range(160000):
    T=.5*(1-n/160000)+1e-3;a=o[:];d=dict(c)
    if random.random()<.5: i=random.randrange(1,30);j=random.choice([k for k in range(1,30) if SC[a[k]]==SC[a[i]]]);x=a.pop(i);a.insert(j,x)
    else: k=random.randrange(31);d[k]=random.randrange(len(R[k]))
    if any(SC[a[k]]>SC[a[k+1]] for k in range(30)): continue
    e=cost(a,d)
    if e<cur or random.random()<math.exp((cur-e)/T):
        o,c,cur=a,d,e
        if e<best: best=e;B=(a[:],dict(d))
o,c=B;json.dump(dict(order=o,stands=[R[i][c[i]][1] for i in range(31)],hints=[R[i][c[i]][5] for i in range(31)]),open(HERE+'/stands.json','w'),separators=(',',':'))
L=0;p=None
for i in o:
    q=R[i][c[i]];d=math.dist(p,q[1][0]) if p else 0;L+=d;p=q[1][0];print(SC[i],q[3],q[0],q[1],q[2],round(d,1))
print('歩く距離',round(L))
