"""網目の掃除：つぶれた三角形・極端に短い辺をなくし、4枚が共有する辺を解く。自動リグの計算（熱の拡散など）が解けなくなる原因を取り除く"""
import numpy as np
from common import *
def clean(V,T,C,N,hmin=5e-5,lmin=1.2e-4,rounds=14,own=None,ring=None):
    """own があるとき（帯を入れる前）は、部品の境目の線をその線の上でだけ縮める。無いときは、色の違う点どうしを寄せない"""
    V=V.copy();C=C.copy();N=N.copy(); T=[tuple(t) for t in T.tolist()]; alive=[True]*len(T); inc=[set() for _ in range(len(V))]
    for i,t in enumerate(T):
        for v in t: inc[v].add(i)
    P=V.tolist(); on=V[:,0]==0; lab=None if own is not None else to_oklab(C); late=False; LB=to_oklab(C).tolist()
    if own is not None:
        own=list(own); ow=[set() for _ in range(len(V))]
        for t,o in zip(T,own):
            for v in t: ow[v].add(o)
    def alt(t):
        a,b,c=(np.array(P[v]) for v in t); n=np.linalg.norm(np.cross(b-a,c-a)); l=[np.linalg.norm(b-a),np.linalg.norm(c-b),np.linalg.norm(a-c)]; return n/max(max(l),1e-12),l
    def fn(a,b,c): a,b,c=np.array(P[a]),np.array(P[b]),np.array(P[c]); return np.cross(b-a,c-a)
    def nb(v): return {w for i in inc[v] for w in T[i]}-{v}
    def wide(t):                                                # 色の段差が太い三角形になるか
        a,b,c=(LB[v] for v in t); d=max(sum(abs(p-q) for p,q in zip(x,y)) for x,y in((a,b),(b,c),(c,a))); return d>.12 and alt(t)[0]>.00036
    def collapse(k,r):                                          # r を k へ寄せる
        if on[r] and not on[k]: return False
        if ring is not None and ring[r]==ring[r] and .15<ring[r]<1.15 and not abs(ring[k]-ring[r])<.03: return False      # 黒目の輪郭と瞳孔のふちを崩さない
        if lab is not None and np.abs(lab[k]-lab[r]).sum()>(.10 if late else .05): return False
        sh=inc[k]&inc[r]
        if own is not None:
            if not ow[r]<=ow[k]: return False
            if len(ow[r])>1 and len({own[i] for i in sh})<2: return False
        op={w for i in sh for w in T[i]}-{k,r}
        if nb(k)&nb(r)!=op or len(sh)>2: return False
        if on[r] and on[k] and len(sh)!=1: return False
        for i in inc[r]-sh:                                     # 裏返りを許さない
            t=T[i]; u=tuple(k if v==r else v for v in t); a,b=fn(*t),fn(*u); la,lb=np.linalg.norm(a),np.linalg.norm(b)
            if la>4e-9 and (lb<1e-13 or a@b<.2*la*lb): return False
            if lab is not None and wide(u) and not wide(t): return False
        for i in list(sh):
            alive[i]=False
            for v in T[i]: inc[v].discard(i)
        for i in list(inc[r]): T[i]=tuple(k if v==r else v for v in T[i]); inc[k].add(i)
        inc[r].clear(); return True
    def flip(a,b):
        sh=inc[a]&inc[b]
        if len(sh)!=2: return False
        i,j=sh
        if own is not None and own[i]!=own[j]: return False
        c=(set(T[i])-{a,b}).pop();d=(set(T[j])-{a,b}).pop()
        if d in nb(c) or c==d: return False
        t=T[i]; k=t.index(a); fwd=t[(k+1)%3]==b
        if not fwd: i,j=j,i;c,d=d,c
        n0=fn(a,b,c)+fn(b,a,d); u,w=(c,a,d),(d,b,c); 
        if fn(*u)@n0<0 or fn(*w)@n0<0: return False
        if min(alt(u)[0],alt(w)[0])<=min(alt(T[i])[0],alt(T[j])[0]): return False
        if lab is not None and (wide(u) or wide(w)) and not (wide(T[i]) or wide(T[j])): return False
        for v in(a,b): inc[v]-={i,j}
        for v in(c,d): inc[v]-={i,j}
        T[i],T[j]=u,w
        for v in u: inc[v].add(i)
        for v in w: inc[v].add(j)
        return True
    done=0
    for rd in range(rounds):
        late=rd>=rounds-3
        A=np.array(T);al=np.array(alive); X=np.array(P); a,b,c=X[A[:,0]],X[A[:,1]],X[A[:,2]]; e=np.stack([np.linalg.norm(b-a,axis=1),np.linalg.norm(c-b,axis=1),np.linalg.norm(a-c,axis=1)],1); h=np.linalg.norm(np.cross(b-a,c-a),axis=1)/np.maximum(e.max(1),1e-12); q=np.nonzero(al&((h<hmin)|(e.min(1)<lmin)))[0]; ch=0
        for i in q[np.argsort(h[q])]:
            if not alive[i]: continue
            if own is not None and not any(len(ow[v])>1 for v in T[i]) and h[i]>=5e-5: continue      # 境目から離れた細かい所（目・ティアラなど）は触らない
            hh,l=alt(T[i])
            if hh>=hmin and min(l)>=lmin: continue
            t=T[i]; ok=False
            for k in np.argsort(l)[:2]:
                x,y=t[k],t[(k+1)%3]
                if l[k]>max(lmin,6*hmin)*(1+rd*.25) : break
                if collapse(x,y) or collapse(y,x): ok=True;break
            if not ok: k=int(np.argmax(l)); ok=flip(t[k],t[(k+1)%3])
            ch+=ok
        done+=ch
        if ch==0 and not late: late=True; rd=rounds-3
    if own is not None: return np.array([t for t,s in zip(T,alive) if s]),np.array([o for o,s in zip(own,alive) if s]),done
    T=np.array([t for t,s in zip(T,alive) if s]); V,T,(C,N)=compact(np.array(P),T,[C,N]); print('  掃除',done,'箇所, 残り',len(q)-ch if len(q) else 0); return V,T,C,N
def untie(V,T,C,N):
    """4枚で共有する辺の片方の組に、真ん中の点を足して別の辺にする"""
    for _ in range(4):
        T=np.asarray(T); e=np.concatenate([T[:,[i,(i+1)%3]] for i in range(3)]); k=np.sort(e,1); u,inv,ct=np.unique(k,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel(); bad=np.nonzero(ct>2)[0]
        if len(bad)==0: break
        drop=set();add=[];nv=[];used=set()
        for b in bad:
            h=np.nonzero(inv==b)[0]; f=h%len(T)
            if any(x in used for x in f): continue
            used|=set(f.tolist()); x,y=u[b]; fw=[i for i in h if e[i,0]==x]; bw=[i for i in h if e[i,0]==y]
            if not fw or not bw: continue
            g=[fw[0],bw[0]]; op=[T[i%len(T)][(i//len(T)+2)%3] for i in g]
            if op[0]==op[1] and len(bw)>1: g[1]=bw[1]
            m=len(V)+len(nv); d=norm(N[x]+N[y]); nv.append((V[x]+V[y])/2-d*2e-5)
            for i in g: r=i%len(T);s=i//len(T); a_,b_,c_=T[r][s],T[r][(s+1)%3],T[r][(s+2)%3]; drop.add(r); add+=[(a_,m,c_),(m,b_,c_)]
            C=np.r_[C,[(C[x]+C[y])/2]];N=np.r_[N,[d]]
        if not nv: break
        V=np.r_[V,np.array(nv)]; T=np.r_[np.delete(T,sorted(drop),0),np.array(add)]
    return V,T,C,N
def apart(V,T,d=.00015):
    """同じ位置に重なった別々の点を、それぞれ自分の面の側へ d だけ離す。読み込む側が近い点をまとめても、面のつながりが乱れないように"""
    from scipy.spatial import cKDTree
    V=V.copy()
    for _ in range(5):
        p=cKDTree(V).query_pairs(2e-5,output_type='ndarray')
        if len(p)==0: break
        W=V.copy()
        for v in np.unique(p):
            nb=np.unique(T[(T==v).any(1)]); nb=nb[nb!=v]; m=V[nb].mean(0)-V[v]; L=np.linalg.norm(m)
            if L>1e-9: W[v]=V[v]+m/L*min(d,L*.5)*(np.array([0,1,1]) if V[v,0]==0 else 1)
        V=W
    return V
def unfold(V,T,C,N,lim=.12,rounds=8,tag=''):
    """間引きで折れ返った三角形（面の向きが、頂点の陰影の向きと合わない所）を、辺の入れ替えか寄せで平らに戻す。肌の細い傷のような線を消す"""
    P=np.asarray(V).tolist();NN=np.asarray(N).tolist();LB=to_oklab(C).tolist(); T=[tuple(t) for t in np.asarray(T).tolist()]; alive=[True]*len(T); inc=[set() for _ in P]
    for i,t in enumerate(T):
        for v in t: inc[v].add(i)
    on=[p[0]==0 for p in P]
    def q(t):                                                   # (向きの合い方, 高さ, 色の段差)
        a,b,c=P[t[0]],P[t[1]],P[t[2]]; ux,uy,uz=b[0]-a[0],b[1]-a[1],b[2]-a[2]; vx,vy,vz=c[0]-a[0],c[1]-a[1],c[2]-a[2]; x,y,z=uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx; l=(x*x+y*y+z*z)**.5
        if l<1e-14: return -1.,0.,0.
        n=[NN[t[0]][k]+NN[t[1]][k]+NN[t[2]][k] for k in range(3)]; m=(n[0]**2+n[1]**2+n[2]**2)**.5 or 1; wx,wy,wz=c[0]-b[0],c[1]-b[1],c[2]-b[2]; e=max(ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz,wx*wx+wy*wy+wz*wz)**.5; A,B,D=LB[t[0]],LB[t[1]],LB[t[2]]; return (x*n[0]+y*n[1]+z*n[2])/l/m,l/e,max(sum(abs(p-r) for p,r in zip(g,h)) for g,h in((A,B),(B,D),(D,A)))
    ok=lambda new,old: not any(d>.12 and h>.00036 for _,h,d in new) or any(d>.12 and h>.00036 for _,h,d in old)
    dn=lambda a,b:sum(p*r for p,r in zip(NN[a],NN[b]))
    li=lambda t: .75 if min(dn(t[0],t[1]),dn(t[1],t[2]),dn(t[2],t[0]))>.93 else lim          # まわりがなめらかな所では、少しの傾きも傷に見えるので厳しく
    first=None; done=0
    for r in range(rounds):
        bad=sorted((q(t)[0],i) for i,t in enumerate(T) if alive[i]); bad=[(d,i) for d,i in bad if d<.75 and d<li(T[i])]; first=len(bad) if first is None else first; ch=0
        for d0,i in bad:
            if not alive[i] or q(T[i])[0]>=li(T[i]): continue
            t=T[i]; best=None
            for k in range(3):
                a,b=t[k],t[(k+1)%3]; c=t[(k+2)%3]; sh=inc[a]&inc[b]
                if len(sh)==2:                                  # 辺の入れ替え
                    j=(sh-{i}).pop(); e=(set(T[j])-{a,b}).pop()
                    if e!=c and not inc[c]&inc[e]:
                        u,w=(c,a,e),(e,b,c); old=[q(T[i]),q(T[j])]; new=[q(u),q(w)]; g=min(x[0] for x in new)-min(x[0] for x in old)
                        if g>.05 and min(x[1] for x in new)>4e-5 and ok(new,old) and (best is None or g>best[0]): best=(g,'f',i,j,u,w)
                for x,y in((a,b),(b,a)):                        # y を x へ寄せる
                    if on[y] and not(on[x] and len(sh)==1): continue
                    if len(sh)>2 or sum(abs(p-s) for p,s in zip(LB[x],LB[y]))>.05: continue
                    op={v for s in sh for v in T[s]}-{x,y}
                    if ({v for s in inc[x] for v in T[s]}&{v for s in inc[y] for v in T[s]})-{x,y}!=op: continue
                    mv=inc[y]-sh; old=[q(T[s]) for s in inc[y]]; nt=[tuple(x if v==y else v for v in T[s]) for s in mv]; new=[q(s) for s in nt]
                    if not new: continue
                    g=min(s[0] for s in new)-min(s[0] for s in old)
                    if g>.05 and min(s[1] for s in new)>4e-5 and ok(new,old) and (best is None or g>best[0]+.05): best=(g,'c',x,y,sh,mv)
            if best is None:                                    # 点を、まわりの点の真ん中へ寄せて平らにする（色がほぼ同じ所だけ）
                for v in t:
                    if on[v]: continue
                    nb=list({w for s in inc[v] for w in T[s]}-{v}); 
                    if max(sum(abs(p-s) for p,s in zip(LB[v],LB[w])) for w in nb)>.12: continue
                    old=min(q(T[s])[0] for s in inc[v]); p0=P[v]; m=[sum(P[w][k] for w in nb)/len(nb) for k in range(3)]; n=NN[v]; h=sum((m[k]-p0[k])*n[k] for k in range(3)); m=[m[k]-h*n[k]*.7 for k in range(3)]
                    for f in(1.,.5):
                        P[v]=[p0[k]+(m[k]-p0[k])*f for k in range(3)]; g=min(q(T[s])[0] for s in inc[v])-old
                        if g>.05 and (best is None or g>best[0]): best=(g,'m',v,P[v])
                    P[v]=p0
                if best is not None: P[best[2]]=best[3]; ch+=1
                continue
            if best[1]=='f':
                _,_,i1,j1,u,w=best
                for s in(i1,j1):
                    for v in T[s]: inc[v].discard(s)
                T[i1],T[j1]=u,w
                for s in(i1,j1):
                    for v in T[s]: inc[v].add(s)
            else:
                _,_,x,y,sh,mv=best
                for s in list(sh):
                    alive[s]=False
                    for v in T[s]: inc[v].discard(s)
                for s in list(mv): T[s]=tuple(x if v==y else v for v in T[s]); inc[x].add(s)
                inc[y].clear()
            ch+=1
        done+=ch
        if ch==0: break
    T=np.array([t for t,s in zip(T,alive) if s]); left=sum(q(t)[0]<li(t) for t in T.tolist()); print(f'  折れ返り{tag}',first,'→',left,'直した回数',done); V,T,(C,N)=compact(np.asarray(P,float),T,[np.asarray(C),np.asarray(N)]); return V,T,C,N
