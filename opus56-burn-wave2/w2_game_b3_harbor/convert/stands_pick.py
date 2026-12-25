"""tools/stands.mjs の候補から、よく見えて、歩く距離と首ふりが短い順路を選ぶ → convert/stands.json"""
import json, sys, random, math
from common import HERE
R={}
for f in sys.argv[1:]: R.update({int(k):v for k,v in json.load(open(f)).items()})
assert len(R)==31 and all(R.values()),[k for k in range(31) if not R.get(k)]
import groups;TI=groups.TI;SC=[t[1] for t in groups.TG];random.seed(4);W=lambda a:abs((a+math.pi)%(2*math.pi)-math.pi)
# 1回さわると、いっしょに雪が落ちていく組(先頭が立ち位置と案内の標的)。どれをさわっても、さわった物から始まる
STOPS=[['keylamp','balustrade'],['backstreet','bakery','shops'],['snowmen','starhouse','hill_w'],['row_r1','snowman_mid','hill_e'],['row_l1','row_r2'],['ftree','market'],['row_r3','row_l3'],['bigtree','church','row_4','gatehouses'],['quay_e','east_shore'],['pier','packet','boats'],['quay_w','west_village'],['lighthouse','ship2'],['ship1']]
STOPS=[[TI[n] for n in s] for s in STOPS];assert sorted(sum(STOPS,[]))==list(range(31));M=[s[0] for s in STOPS]
def cost(o,c):
    s=0;p=None
    for i in o:
        q=R[i][c[i]];s-=q[0]*1.6
        if p: d=math.hypot(p[0][0]-q[1][0][0],p[0][1]-q[1][0][1]);s+=.055*min(d,70)+.10*W(p[1]+p[4]-q[1][1]-q[1][4])+(.15 if d<.8 and W(p[1]-q[1][1])<.2 else 0)
        p=q[1]
    return s
FIRST,LAST=M[0],M[-1];o=[FIRST]+sorted([i for i in M if i not in(FIRST,LAST)],key=lambda i:(SC[i],M.index(i)))+[LAST];n_=len(o);c={i:0 for i in o};best=cur=cost(o,c);B=(o[:],dict(c))   # 最初は街灯、最後は帆船(そのまま港のお祝いへ)
for n in range(160000):
    T=.5*(1-n/160000)+1e-3;a=o[:];d=dict(c)
    if random.random()<.5: i=random.randrange(1,n_-1);j=random.choice([k for k in range(1,n_-1) if SC[a[k]]==SC[a[i]]]);x=a.pop(i);a.insert(j,x)
    else: k=random.choice(o);d[k]=random.randrange(len(R[k]))
    if any(SC[a[k]]>SC[a[k+1]] for k in range(n_-1)): continue
    e=cost(a,d)
    if e<cur or random.random()<math.exp((cur-e)/T):
        o,c,cur=a,d,e
        if e<best: best=e;B=(a[:],dict(d))
o,c=B
for s in STOPS:   # つられて落ちる側の起点は、先頭の立ち位置にいちばん近い候補
    for i in s[1:]: c[i]=min(range(len(R[i])),key=lambda k:math.dist(R[i][k][1][0],R[s[0]][c[s[0]]][1][0]))
json.dump(dict(order=o,stops=STOPS,stands=[R[i][c[i]][1] for i in range(31)],hints=[R[i][c[i]][5] for i in range(31)]),open(HERE+'/stands.json','w'),separators=(',',':'))
L=0;p=None
for i in o:
    q=R[i][c[i]];d=math.dist(p,q[1][0]) if p else 0;L+=d;p=q[1][0];print(SC[i],q[3],q[0],q[1],q[2],round(d,1))
print('歩く距離',round(L))
