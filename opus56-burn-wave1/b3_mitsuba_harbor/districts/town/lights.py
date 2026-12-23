"""灯りの束ね: 複製元の窓明かり(数万枚)を、近所(格子)×色×明るさ段ごとに1枚の発光メッシュへまとめて o.light に渡す。
点灯/消灯は窓グループ単位の乱数、明るさは段(対数0.7刻み)+家ごとの色で変化を残す。"""
import numpy as np
from core.mb import xf
from core.out import Out
class Bag:
    def __init__(s): s.b={};s.n=0;s.w=[0,0];s.wl=[];s.pre={}
    def prep(s,key,lights):
        if key in s.pre: return s.pre[key]
        P=[]
        for l in lights:
            if l['kind']=='sphere':   # 球は正二十面体(菱形に見えないように)
                p_=(1+5**.5)/2;v=np.array([(-1,p_,0),(1,p_,0),(-1,-p_,0),(1,-p_,0),(0,-1,p_),(0,1,p_),(0,-1,-p_),(0,1,-p_),(p_,0,-1),(p_,0,1),(-p_,0,-1),(-p_,0,1)],float);v/=np.linalg.norm(v[0]);F=np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]);V=l['c']+v*l['r']*1.08
            else: V,F=np.asarray(l['V'],float),np.asarray(l['F'],int)
            P.append((V,F,l['spd'],l['L'],l['p'],l['group'] or -len(P)-1))
        s.pre[key]=P;return P
    def add(s,key,lights,M,seed,lit,cell,fine=True,eye=0.):
        """eye: 主カメラを向く窓の点灯率の上乗せ。cell: 束ねる格子の一辺m。fine=False なら明るさ段も1つに"""
        P=s.prep(key,lights);r=np.random.default_rng(seed*7919+13);on={};fac={};hs=key[:4] in('cot_','two_','thr_','fou_','ware','row_','cour','inn','barn','town','mans','wind','chap');M=np.asarray(M,float);c=(int(M[0,3]//cell),int(M[1,3]//cell),cell)
        for V,F,spd,L,p,g in P:
            if g not in on:
                q=p*lit*(1.72 if hs else 1.)
                if eye>0:
                    a,b,c_=xf(V[F[0]],M);N=np.cross(b-a,c_-a);d=np.array([.35,-5.3,35.95])-a;q*=1+(.35 if hs else 1.)*eye*(N@d>.25*np.linalg.norm(N)*np.linalg.norm(d))
                if hs and 4<L<40: q=min(q,.86)
                on[g]=r.random()<q
                if L>4 and key[:4] in('cot_','two_','thr_','fou_','ware','row_','cour','inn'): s.w[0]+=on[g];s.w[1]+=1
            if hs and 4<L<40 and spd in('window','tungsten','oil','window_dim'):   # 家の窓: 中央値4、1〜8に散らし、点いている窓の10%は薄暗い
                if g not in fac: fac[g]=(.45 if r.random()<.10 else float(np.clip(4.2*np.exp(r.normal(0,.55)),1.,8.)))/L; s.wl.append(fac[g]*L*on[g])
                L=L*fac[g];fin=1
            elif hs and L<=4 and spd=='window_dim': L=L*fac.get(g,.42);fin=1   # 同じ窓のカーテンは同じ比で
            else: fin=0
            if not on[g]: continue
            s.n+=1;A=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum();L=L*(r.uniform(.8,1.25) if not fin else 1.)
            if fine: k=(spd,int(np.round(np.log(L)/.7)),*c)
            else: spd2='window' if L<45 else spd;k=(spd2,int(np.round(np.log(L)/1.6)),*c)
            e=s.b.setdefault(k,dict(V=[],F=[],n=0,LA=0.,A=0.));e['V'].append(xf(V,M));e['F'].append(F+e['n']);e['n']+=len(V);e['LA']+=L*A;e['A']+=A
    def addw(s,m,spd,L,x,y,cell,fine=True):
        '''ワールド座標の発光メッシュを直接束ねる'''
        V,F=np.asarray(m['V'],float),np.asarray(m['F'],int);A=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum();k=(spd,int(np.round(np.log(L)/(.7 if fine else 1.6))),int(x//cell),int(y//cell),cell);e=s.b.setdefault(k,dict(V=[],F=[],n=0,LA=0.,A=0.));e['V'].append(V);e['F'].append(F+e['n']);e['n']+=len(V);e['LA']+=L*A;e['A']+=A;s.n+=1
    def flush(s,o):
        for k,e in s.b.items(): o.light(Out.light_mesh(dict(V=np.concatenate(e['V']).astype(np.float32),F=np.concatenate(e['F']).astype(np.uint32)),spd=k[0],L=e['LA']/max(e['A'],1e-9)))
        return len(s.b),s.n
