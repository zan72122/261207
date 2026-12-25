"""B3 の灯りを1つずつ取り出し、持ち主の構造物と「灯りの群」を決める。戻り WORK/lights.pkl
点灯の乱数は B3 の組み立て(core/assemble.py)と同じ手順なので、点いている窓の並びは納品画と一致する"""
from common import *
import mats as MT, time, json
from groups import target, TG, TN
from scipy.spatial import cKDTree
G=json.load(open(f'{B3}/render/gains.json'));WB=np.array(G['wb'])*G['exp'];_,GK,GLA,GW,GF=G['gain']
def gain(n,c,L):
    if np.hypot(c[0]-.6,c[1])<7.5: return GK
    if n in('harbor','farshore','mountains'): return GF
    return GW if L<60 else GLA
t0=time.time();S=get('structs.pkl');IDX={e['id']:i for i,e in enumerate(S)};WALK=walk_points();E=[]   # 要素: (V,F,spd,L,obj or -1,dist)
def mesh(V,F,sp,L,o,n):
    """向かい合う窓など、離れた平らな面が1つにまとまっている灯りは、面ごとに分ける(まとめたままだと向きが打ち消し合い、中心も家の中に来る)"""
    a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])/2
    if np.linalg.norm(a.sum(0))<=.5*np.linalg.norm(a,axis=1).sum():
        lb=comps(V,F);k=[np.flatnonzero(lb==c) for c in np.unique(lb)]
        if 1<len(k)<=12 and all(np.linalg.norm(a[q].sum(0))>.9*np.linalg.norm(a[q],axis=1).sum() for q in k):
            for q in k: u,iv=np.unique(F[q],return_inverse=True);E.append((V[u],iv.reshape(-1,3),sp,L,o,n))
            return
    E.append((V,F,sp,L,o,n))
near=lambda n,k:n!='farshore' or k.startswith('lighthouse_')
for n in('street','town','harbor','farshore'):
    d=load(n)
    for k,p in d['protos'].items():
        if not p['lights'] or not near(n,k): continue
        for i,(M,seed,lit) in enumerate(d['inst'].get(k,[])):
            r=np.random.default_rng(seed*7919+13);on={}
            for l in p['lights']:
                gk=l['group'] or id(l)
                if gk not in on: on[gk]=r.random()<l['p']*lit
                q=r.random()                                    # B3 は点く・点かないに関わらず、灯りごとに明るさの揺れを1回引く
                if not on[gk] or lit<=0: continue
                if l['kind']=='sphere': E.append((xf(l['c'][None],M),l['r'],str(l['spd']),float(l['L']),IDX[f'{n}.{k}#{i}'],n))
                else: mesh(xf(l['V'],M),np.asarray(l['F'],int)[:,::-1] if np.linalg.det(np.asarray(M,float)[:3,:3])<0 else np.asarray(l['F'],int),str(l['spd']),float(l['L'])*(.72+.56*q),IDX[f'{n}.{k}#{i}'],n)
    for l in d['lights']:
        if l['kind']=='sphere':
            c=np.asarray(l['c'],float)[None]
            if n!='farshore' or (c[0,0]<-70 and c[0,1]<520 and c[0,0]>-280): E.append((c,l['r'],str(l['spd']),float(l['L']),-1,n))
            continue
        V=np.asarray(l['V'],float);F=np.asarray(l['F'],int)
        if n=='farshore' and not(-290<V[:,0].mean()<-70 and V[:,1].mean()<520): continue
        lb=comps(V,F);o=np.argsort(lb,kind='stable')
        for ix in np.split(o,np.flatnonzero(np.diff(lb[o]))+1): u,iv=np.unique(F[ix],return_inverse=True);E.append((V[u],iv.reshape(-1,3),str(l['spd']),float(l['L']),-1,n))
print('灯りの要素',len(E),round(time.time()-t0,1),flush=True)
C=np.array([e[0].mean(0) for e in E]);ob=np.array([e[4] for e in E]);ds=np.array([e[5] for e in E])
# 持ち主: 向きつき箱(0.4m ふくらませる)に入る構造物のうち一番小さい物
KD=cKDTree(C);best=np.full(len(E),1e18)
SK=('fence','hedge','folk','goat','firbr','srock','duck','gull','row0','row1','row2','floe','bush','bare','fir_','pine_')
for i,e in enumerate(S):
    if e['kind']!='inst' or e['dist'] not in('town','harbor','farshore') or (e['dist']=='farshore' and not e['name'].startswith('lighthouse')) or any(e['name'].startswith(k) for k in SK): continue
    q=np.array(KD.query_ball_point(e['c'],np.linalg.norm(e['hi']-e['lo'])/2+.5),int)
    if not len(q): continue
    q=q[(ob[q]<0)|(best[q]<1e18)]
    if not len(q): continue
    p=(C[q]-e['M'][:3,3])@np.linalg.inv(e['M'][:3,:3]).T;v=float(np.prod(e['b']-e['a']));k=((p>e['a']-.4)&(p<e['b']+.4)).all(1)&(best[q]>v)&(ds[q]==e['dist']);ob[q[k]]=i;best[q[k]]=v
free=np.flatnonzero(ob<0);print('持ち主なし',len(free),{n:int((ds[free]==n).sum()) for n in np.unique(ds[free])})
# 残り: 近くの構造物(無ければ場所だけで標的を決める)
cand=[i for i,e in enumerate(S) if e['kind']=='inst' and e['dist'] in('street','town','harbor','farshore') and (e['dist']!='farshore' or e['name'].startswith('lighthouse')) and not any(e['name'].startswith(k) for k in SK)];KS=cKDTree(np.array([S[i]['c'] for i in cand]));dd,ii=KS.query(C[free]);ow=np.array(cand)[ii];tg=np.array([target(S[o]) for o in ow]);ob2=ob.copy();ob2[free]=-1
T_=np.full(len(E),-1);T_[ob>=0]=[target(S[o]) for o in ob[ob>=0]];T_[free]=tg
# 強さ
n=len(E);cen=np.zeros((n,3));nn=np.zeros((n,3));I=np.zeros((n,3));Le=np.zeros((n,3));area=np.zeros(n);sph=np.zeros(n,bool)
for i,e in enumerate(E):
    g=gain(e[5],C[i],e[3]);rgb=MT.light_rgb(e[2])*WB*g*e[3];Le[i]=rgb;cen[i]=C[i]
    if not isinstance(e[1],np.ndarray): sph[i]=True;area[i]=np.pi*e[1]**2;I[i]=rgb*area[i];continue
    a=np.cross(e[0][e[1][:,1]]-e[0][e[1][:,0]],e[0][e[1][:,2]]-e[0][e[1][:,0]])/2;A=np.linalg.norm(a,axis=1).sum();s=a.sum(0);sn=np.linalg.norm(s)
    if sn>.5*A: nn[i]=s/sn;area[i]=A;I[i]=rgb*A          # 平らな窓: 余弦則
    else: sph[i]=True;area[i]=A/4;I[i]=rgb*A/4           # 閉じた炎・球
D=np.sqrt(((C[:,None,:2]-WALK[None,::3,:2])**2).sum(-1).min(1)) if n<60000 else np.concatenate([np.sqrt(((C[a:a+20000,None,:2]-WALK[None,::3,:2])**2).sum(-1).min(1)) for a in range(0,n,20000)])
# 灯りの群(255 まで): 近い構造物は1つずつ、遠い物は標的と升目ごと
Y=I@[.2126,.7152,.0722];key=[]
pw={};[pw.__setitem__(int(o),pw.get(int(o),0)+y) for o,y in zip(ob,Y) if o>=0]
for i in range(n):
    if ob[i]>=0 and D[i]<34 and pw[int(ob[i])]>.25: key.append(('o',int(ob[i])))
    elif D[i]<34: key.append(('t',int(T_[i]),int(C[i,1]//12)))
    else: key.append(('f',int(T_[i]),int(C[i,0]//75),int(C[i,1]//75)))
import collections
P_=collections.Counter();[P_.update({k:y}) for k,y in zip(key,Y)];keep=[k for k,_ in P_.most_common(250)];sid={k:i+1 for i,k in enumerate(keep)};print('群の種類',len(P_),'上位250の割合',round(sum(P_[k] for k in keep)/sum(P_.values()),4),collections.Counter(k[0] for k in keep))
ks=np.array([k for k in range(n) if key[k] in sid]);KT={t:cKDTree(C[[i for i in ks if T_[i]==t]]) for t in set(T_[ks].tolist())};KI={t:np.array([i for i in ks if T_[i]==t]) for t in KT};slot=np.zeros(n,int)
for i in range(n):
    if key[i] in sid: slot[i]=sid[key[i]]
    else:
        t=T_[i];slot[i]=sid[key[KI[t][KT[t].query(C[i])[1]]]] if t in KT else 1
SL=[dict(c=[0,0,0],t=-1,rgb=[1,1,1],y=0,obj=-1)]
for s in range(1,len(sid)+1):
    k=slot==s;w=Y[k]+1e-9;o=keep[s-1];SL.append(dict(c=(C[k]*w[:,None]).sum(0)/w.sum(),t=int(np.bincount(T_[k]+1).argmax()-1),rgb=I[k].sum(0)/max(I[k].sum(0)@[.2126,.7152,.0722],1e-9),y=float(Y[k].sum()),obj=o[1] if o[0]=='o' else -1))
save('lights.pkl',dict(geo=[(e[0],e[1]) for e in E],c=cen,n=nn,I=I,Le=Le,area=area,sph=sph,slot=slot,obj=ob2,tg=T_,D=D,slots=SL,spd=[e[2] for e in E]))
print('標的ごとの灯り',{TN[t] if t>=0 else '-':int((T_==t).sum()) for t in np.unique(T_)},round(time.time()-t0,1))
