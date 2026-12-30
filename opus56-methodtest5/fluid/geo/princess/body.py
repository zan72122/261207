"""姫の体：姿勢を付け、顔と手を細かく割り、肌理と血色を置く。"""
from human import *; from layout import *; from scipy.spatial import cKDTree as KD; from scipy.ndimage import gaussian_filter1d as gf
def X(a): return rot([1,0,0],a)
def Y(a): return rot([0,1,0],a)
def Z(a): return rot([0,0,1],a)
def fb(p,f,o=3,s=0):
    """3 次元の値ノイズ（形と色むら用）"""
    p=np.asarray(p,float)*f; r=0; a=1; n=0
    for k in range(o):
        q=p*2.03**k+s*17.3+k*5.1; i=np.floor(q).astype(np.int64); t=q-i; t=t*t*(3-2*t); v=0
        for c in range(8):
            d=np.array([c&1,c>>1&1,c>>2]); h=((i+d)*np.array([73856093,19349663,83492791])).sum(-1)&0xffffffff; h=((h^(h>>15))*0x2c1b3c6d)&0xffffffff; h=((h^(h>>12))*0x297a2d39)&0xffffffff; h=(h^(h>>15))&0xffff; w=np.prod(np.where(d,t,1-t),-1); v=v+w*(h/65535-.5)
        r=r+a*v; n+=a; a*=.5
    return r/n*2
# ---- 姿勢
def palm(r,s='L'):
    """掌の芯と、掌の向き（指の付け根四点と手首の平均から）"""
    w=r.pos(f'wrist.{s}'); k=[r.pos(f'finger{q}-1.{s}') for q in (2,3,4,5)]; m=np.mean(k,0); f=nrm(m-w); n=nrm(np.cross(k[0]-w,k[3]-w))*(1 if s=='L' else -1); return w*.42+m*.58-n*.016,-n,f
def posed(verbose=True,over={}):
    V=shape(); root=np.eye(4); yaw=Y(YAW); root[:3,:3]=yaw; r=Rig(V,root); pel=r.J['root'][0]; root[:3,3]=SEAT-yaw@(pel+[0,0,.075]); r.clear()
    # 背骨：腰は脚の側に残し、胸を左前（水の側）へ回しながら傾ける。首と頭で起こす
    B={'root':X(-7)@Z(-6),'spine05':X(-2)@Z(-5)@Y(3),'spine04':X(-2)@Z(-5)@Y(4),'spine03':X(0)@Z(-4)@Y(6),'spine02':X(2)@Z(0)@Y(8),'spine01':X(3)@Z(3)@Y(8),'clavicle.L':Z(-5)@Y(-12),'shoulder01.L':Z(-5)@Y(-6),'clavicle.R':Z(3)@Y(2),'shoulder01.R':Z(4),'neck01':X(5)@Z(3)@Y(5),'neck02':X(1)@Z(3)@Y(6),'neck03':X(0)@Z(2)@Y(5)}; B.update(over)
    for k,m in B.items(): r.set(k,m)
    # 頭：掌へ向けるが、首で受け持つのは一部で、残りは目が動く
    E0=(eyeball(V,'l')[0]+eyeball(V,'r')[0])/2; P=r.world('neck03')[:3,:3]; Hw=(r.world('head')@np.append(E0,1))[:3]; g=LOOK-Hw; yw=np.radians(HEAD_YAW); pt=np.radians(HEAD_PITCH); z=np.array([np.sin(yw)*np.cos(pt),np.sin(pt),np.cos(yw)*np.cos(pt)]); up=np.array([0,1.,0]); x=nrm(np.cross(up,z)); y=np.cross(z,x); r.set('head',P.T@np.stack([x,y,z],1)@Z(HEAD_ROLL))
    # 脚：横座り。両すねを姫の右（-x）へ流して重ねる
    for s,kn,an,ft in (('L',[.02,-.045,.40],[-.33,-.060,.24],X(40)),('R',[-.235,.015,.30],[-.545,-.055,.085],X(46))):
        H=r.pos(f'upperleg01.{s}'); kn=SEAT+np.array(kn); an=SEAT+np.array(an); lu=np.linalg.norm(r.J[f'lowerleg01.{s}'][0]-r.J[f'upperleg01.{s}'][0]); kn=H+nrm(kn-H)*lu; r.limb([f'upperleg01.{s}',f'upperleg02.{s}'],[f'lowerleg01.{s}',f'lowerleg02.{s}'],f'foot.{s}',an,kn-(H+an)/2); r.set(f'foot.{s}',ft)
    def arm(sd,wr,pole,**h): a=r.limb([f'upperarm01.{sd}',f'upperarm02.{sd}'],[f'lowerarm01.{sd}',f'lowerarm02.{sd}'],f'wrist.{sd}',wr,pole); t=r.hand(sd,**h); return a,t
    # 左手：掌を水平に近く保ち、そろえた指を起こして器にする。親指は掌の上をふさがないよう脇へ
    wr=PALM+np.array([-.06,-.01,.0])
    for _ in range(9):
        a=arm('L',wr,(-.10,-1,-.55),**LEFT)
        c,_,_=palm(r); wr=wr+(PALM-c)
    b=arm('R',RWRIST,(-.8,-.25,-.55),**RIGHT)
    if verbose:
        c,n,f=palm(r); e=r.pos('lowerarm01.L'); w=r.pos('wrist.L'); hd=nrm(np.mean([r.pos(f'finger{q}-1.L') for q in (2,3,4,5)],0)-w); print('左腕の伸び %.2f ねじれ %.0f 手首の曲げ %.0f 肘の角 %.0f'%(a[0][0],a[1],np.degrees(np.arccos(hd@nrm(w-e))),np.degrees(np.arccos(nrm(r.pos('upperarm01.L')-e)@nrm(w-e)))),'掌',np.round(c,3),'向き',np.round(n,2),'指の向き',np.round(f,2)); print('右腕 %.2f ねじれ %.0f'%(b[0][0],b[1]),'目',np.round(Hw,3),'視線の方位 %.0f 仰角 %.0f'%(np.degrees(np.arctan2(g[0],g[2])),np.degrees(np.arcsin(g[1]/np.linalg.norm(g)))),'胸の方位 %.0f'%np.degrees(np.arctan2(*(r.world('spine01')[:3,:3]@[0,0,1.])[[0,2]])))
    return V,r
HEAD_YAW,HEAD_PITCH,HEAD_ROLL=66.,-16.,-8.
LEFT=dict(point=(.96,-.02,.22),back=(-.13,-1,-.03),curl=[(1.5,10,8),(25,30,19),(26,31,19.5),(24,29,18),(23,28,17.5)],spread=[-5.3,4.9,0,-1.9,-6.2],cup=(0,2.5,5.4,8.3),thumb=(.7,0,0))   # 掌にたまる水の量が増える形を探索で選び、指の曲げを 1 割ほど浅くした値
RWRIST=np.array([-.4585,.5721,.8945])
RIGHT=dict(point=(-.457,.042,.888),back=(-.207,1,.099),curl=[(-24,6,6),(.3,7.1,5.3),(-8.4,5.7,4.4),(-4.5,4.7,3.8),(3.8,8.8,6.3)],spread=[2.8,-3,0,2,5],thumb=(26.7,0,0))   # rhand.py で腿に沿わせた値

def part(z): return 11*ss(-120,-20,z)   # 分け目（姫の左寄り）の x [mm]
def hairline(p):
    """生え際。正で髪が生える。p は目の中点を原点にした mm。額の角をわずかに丸め、こめかみへ下ろす"""
    x,y,z=p.T; ax=np.abs(x); th=np.degrees(np.arctan2(ax,z+78)); yl=np.interp(th,[0,8,16,28,38,48,56,66,78,90,103,118,140,180],[53,54.5,55,51,44,31,17,2,-12,6,8,-34,-60,-68]); return y-yl
def soften(A,V,F,r,it=9):
    """手首の曲がりを前腕側へ分散させる：骨の影響の割合を、手首の近くだけ隣どうしで混ぜる"""
    e=np.concatenate([F[:,[k,(k+1)%4]] for k in range(4)]); e=np.concatenate([e,e[:,::-1]]); n=len(V); cnt=np.maximum(np.bincount(e[:,0],minlength=n),1); w=np.zeros(n)
    for s in 'LR': J=r.J[f'wrist.{s}'][0]; f=nrm(r.J[f'lowerarm01.{s}'][0]-J); c=J+f*.018; w=np.maximum(w,np.exp(-(np.linalg.norm(V-c,axis=1)/.050)**4))
    for _ in range(it): m=np.zeros_like(A); np.add.at(m,e[:,0],A[e[:,1]]); A=A+(m/cnt[:,None,None]-A)*(w*.75)[:,None,None]
    return A

def unfold_tris(P,N,J,rounds=6,again=3):
    """間引きで裏返って隣へ重なった三角形を直す：三本しか辺の無い頂点なら抜き、そうでなければ隣と対角線を入れ替える"""
    J=[tuple(int(v) for v in t) for t in J]; from collections import defaultdict
    g=lambda t:float(np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]])@(N[t[0]]+N[t[1]]+N[t[2]])); X=np.array(J); f=(np.cross(P[X[:,1]]-P[X[:,0]],P[X[:,2]]-P[X[:,0]])*N[X].sum(1)).sum(1); bad=[int(b) for b in np.where(f<0)[0]]; n0=len(bad)
    if not n0: return X
    V=defaultdict(set)
    for k,t in enumerate(J):
        for v in t: V[v].add(k)
    def put_(k,t):
        for v in J[k] or (): V[v].discard(k)
        J[k]=t
        for v in t or (): V[v].add(k)
    for _ in range(rounds):
        nx=[]
        for k in bad:
            t=J[k]
            if t is None or g(t)>=0: continue
            done=False
            for v in t:
                if len(V[v])==3 and len(set(q for h in V[v] for q in J[h]))==4: # 抜ける頂点
                    ks=list(V[v]); o=[h for h in ks if h!=k]; r=[]
                    for a,b in ((q,J[h][(e+1)%3]) for h in ks for e,q in enumerate(J[h])):
                        if v not in (a,b): r.append((a,b))
                    nt=(r[0][0],r[0][1],next(q for e in r for q in e if q not in r[0]))
                    if g(nt)>0: put_(k,nt); [put_(h,None) for h in o]; done=True; break
            if done: continue
            best=None
            for e in range(3):
                a,b,c=t[e],t[(e+1)%3],t[(e+2)%3]; h=[q for q in V[a]&V[b] if q!=k]
                if len(h)!=1: continue
                d=next(q for q in J[h[0]] if q not in (a,b)); 
                if d==c or V[c]&V[d]: continue
                t1,t2=(a,d,c),(d,b,c); m=min(g(t1),g(t2))
                if best is None or m>best[0]: best=(m,h[0],t1,t2)
            if best and best[0]>min(g(t),g(J[best[1]])): put_(k,best[2]); put_(best[1],best[3]); nx+=[k,best[1]]
            else: nx.append(k)
        bad=nx
    K_=np.array([t for t in J if t is not None],np.int64)
    for _ in range(3): # 同じ三点を表と裏で使う、厚みの無い羽は対で捨てる
        _,iv,ct=np.unique(np.sort(K_,1),axis=0,return_inverse=True,return_counts=True); K_=K_[ct[iv.ravel()]==1]
    f=(np.cross(P[K_[:,1]]-P[K_[:,0]],P[K_[:,2]]-P[K_[:,0]])*N[K_].sum(1)).sum(1)<0; r=int(f.sum())
    if again and r: return unfold_tris(P,N,K_,rounds,again-1)
    print('  裏返った面 残り',r); return K_
def simplify(P,N,C,A,I,R,target,wn=.0016,wc=.0045):
    """領域ごとに三角形を間引く。法線と色の差も誤差に数える。頂点は元の物を選ぶだけなので、細かな肌理の法線はそのまま残る"""
    import subprocess; f=C_+f'/sp_{os.getpid()}'; at=np.concatenate([N*wn,C*wc,(A*wn*.3)[:,None]],1).astype(np.float32)
    with open(f+'.in','wb') as h: h.write(struct.pack('<4I',len(P),len(I),7,len(target))); h.write(np.ascontiguousarray(P,np.float32).tobytes()); h.write(at.tobytes()); h.write(np.ascontiguousarray(I,np.uint32).tobytes()); h.write(R.astype(np.uint8).tobytes()); h.write(np.array(target,np.uint32).tobytes())
    subprocess.run([BIN+'/simp',f+'.in',f+'.out'],check=True); b=open(f+'.out','rb').read(); os.remove(f+'.in'); os.remove(f+'.out'); J=np.frombuffer(b,np.uint32,offset=4).reshape(-1,3).astype(np.int64); J=unfold_tris(P,N,J); u,J2=np.unique(J,return_inverse=True); return u,J2.reshape(-1,3)
# 肌の間引きの目標（三角形数）：0 胴と脚、1 顔の前、2 頭の残り、3 左手、4 右手、5 首・肩・腕、6 足
TARGET=[16000,62000,9000,22000,16000,16000,8000]
def build(levels=3):
    V,r=posed(); Vw,A=r.skin(); _,F,b,reg=base(); F=F[b]; A=soften(A,V,F,r); f,u,v,a,rg=compact(F,V,A[:,:3,:].reshape(-1,12),reg)
    ec={s:eyeball(V,s) for s in 'lr'}; E=(ec['l'][0]+ec['r'][0])/2; Re=ec['l'][1]; Xv=np.concatenate([v,a,rg],1)
    for _ in range(levels): Xv,f=catmull(Xv,f)
    I=tris(f); hands=[r.J[f'finger3-1.{s}'][0] for s in 'LR']
    def want(Q):
        p=Q[:,:3]; y=p[:,1]-E[1]; w=np.full(len(p),.0060); hd=y>-.115; fr=ss(.030,.075,p[:,2]-(E[2]-.075))*hd; w=np.where(y>-.26,.0030,w); w=np.where(hd,.0018-.00100*fr,w); w=np.where(((Q[:,15]>.25)|(Q[:,16]>.2))&hd,.00042,w); w=np.where((Q[:,17]>.5)&hd,.0009,w)
        for h in hands: w=np.minimum(w,.00085+.0045*ss(.10,.24,np.linalg.norm(p-h,axis=1)))
        return w
    Xv,I=refine(Xv,I,want); P,Am,(lip,lid,ear,nail,inm)=Xv[:,:3],Xv[:,3:15].reshape(-1,3,4),Xv[:,15:20].T; N=vnormals(P,I); x,y,z=((P-E)*1e3).T; ax=np.abs(x); head=ss(-118,-95,y); front=ss(-55,-25,z)*head; print('肌（間引く前） 頂点',len(P),'三角形',len(I))
    # 瞼の縁：眼球の中心から見て、正面に最も近い点を方位ごとに拾う
    lids={}
    for s in 'lr':
        c=ec[s][0]; q=P-c; d=np.linalg.norm(q,axis=1); m=np.where((d<Re*1.30)&(d>Re*.93)&(q[:,2]>0))[0]; q=q[m]; th=np.arctan2(np.hypot(q[:,0],q[:,1]),q[:,2]); ph=np.arctan2(q[:,1],q[:,0]*(1 if s=='l' else -1)); nb=220; L=np.zeros((nb,3))
        for i in range(nb): a0=-np.pi+2*np.pi*(i+.5)/nb; w=np.abs((ph-a0+np.pi)%(2*np.pi)-np.pi)<.045; L[i]=q[np.argmin(np.where(w,th,9))]
        lids[s]=gf(L,2.2,axis=0,mode='wrap')+c   # 方位 -π..π、0=外側（耳側）
    g=lambda cx,cy,sx,sy:np.exp(-((ax-cx)/sx)**2-((y-cy)/sy)**2); lipm=ss(.40,.62,lip)*front; near=np.minimum(np.linalg.norm(P-ec['l'][0],axis=1),np.linalg.norm(P-ec['r'][0],axis=1))*1e3
    ds=relief(P,N,r,E,ec,x,y,z,head,front,lip,lipm,lid,nail); ds,red=ds; P=P+N*(ds*1e-3)[:,None]
    # 唇を閉じる：上唇の下面と下唇の上面の向かい合う点を探し、隙間の半分ずつ寄せる
    lz=(lip>.35)&(head>.5)&(z>-60); up_,lo_=np.where(lz&(N[:,1]<-.15))[0],np.where(lz&(N[:,1]>.15))[0]; mv=np.zeros_like(P); gap=[]
    for a_,b_ in ((up_,lo_),(lo_,up_)): q=P[b_]; d,j=KD(P[a_]*[1,.35,1]).query(q*[1,.35,1]); v=P[a_[j]]-q; dy=v[:,1]*(-1 if b_ is up_ else 1); fc=(np.hypot(v[:,0],v[:,2])<.0007)&(np.abs(v[:,1])<.0028)&(dy>-.0002); w=fc*ss(.0028,.0018,np.abs(v[:,1])); mv[b_,1]=v[:,1]*.5*w+np.sign(v[:,1])*.00006*w; gap.append((int(fc.sum()),round(float(np.abs(v[fc,1]).max()*1e3),2) if fc.any() else 0))
    P=P+mv; print('唇の隙間（点の数, 最大 mm）',gap)
    col,aux=paint(P,N,r,E,ec,lids,x,y,z,ax,g,head,front,lip,lipm,lid,ear,nail,inm,near,red)
    N=vnormals(P,I); Pw=np.einsum('nij,nj->ni',Am[:,:,:3],P)+Am[:,:,3]; Pw=unfold(Pw,I,(P[:,1]<1.30)&(np.abs(P[:,0])<.30)&(P[:,1]>.9)); Nw=vnormals(Pw,I)
    H4=r.world('head'); fm=y>-160; k=np.full(len(P),-1); k[fm]=np.arange(fm.sum()); fI=k[I]; fI=fI[(fI>=0).all(1)]
    np.savez(C_+'/head.npz',P=P[fm],N=N[fm],I=fI,lip=lipm[fm],lid=lid[fm],ear=ear[fm],E=E,H=H4,R=Re,cl=ec['l'][0],cr=ec['r'][0],lidl=lids['l'],lidr=lids['r']); np.savez(G+'/joints.npz',**{k.replace('.','_'):np.stack([r.pos(k),r.pos(k,1)]) for k in r.J},head_matrix=H4,eye_center=H4[:3,:3]@E+H4[:3,3],eye_l=H4[:3,:3]@ec['l'][0]+H4[:3,3],eye_r=H4[:3,:3]@ec['r'][0]+H4[:3,3],look=LOOK,palm_center=palm(r)[0],palm_normal=palm(r)[1],finger_dir=palm(r)[2])
    # 間引き：口の中と眼窩の奥は捨てる
    reg3=np.zeros(len(P),int); wr={s:r.J[f'wrist.{s}'][0] for s in 'LR'}; arm=np.abs(P[:,0])>.165; reg3[(P[:,1]>1.10)|arm]=5; reg3[y>-125]=2; reg3[front>.35]=1; reg3[P[:,1]<.11]=6
    for q,s in ((3,'L'),(4,'R')): e=nrm(wr[s]-r.J[f'lowerarm01.{s}'][0]); reg3[((P-wr[s])@e>-.010)&(np.linalg.norm(P-wr[s],axis=1)<.22)]=q
    T=np.array([np.bincount(t,minlength=7).argmax() for t in reg3[I]]) if len(I)<1 else np.where(reg3[I[:,0]]==reg3[I[:,1]],reg3[I[:,0]],reg3[I[:,2]]); Rt=T
    keep=~((inm[I]>.75).all(1)&(lip[I]<.2).all(1)&(head[I]>.5).all(1)&(z[I]<-26).all(1)); I,Rt=I[keep],Rt[keep]
    np.savez(C_+'/skin_full.npz',P=Pw.astype(np.float32),I=I.astype(np.int32),R=Rt.astype(np.int8),N=Nw.astype(np.float32),C=col.astype(np.float32),A=aux.astype(np.float32),rest=P.astype(np.float32))
    # body.msh はここでは書かない。衣装ができた後、dress.py が隠れた肌を捨てて書く
    hand_col(r,A,F,V); eyes(ec,Re,H4,lids)
def unfold(P,I,ok,rounds=4):
    """骨で曲げた時に折れ重なった皺（脇の前など）を、その周りだけならす。ok は直してよい頂点（手と顔は触らない）"""
    from scipy.sparse import coo_matrix; n=len(P); e=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); W=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr(); W=W+W.T; W.data[:]=1; dg=np.asarray(W.sum(1)).ravel(); P=P.copy(); tot=0
    for _ in range(rounds):
        N=vnormals(P,I); f=nrm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])); bad=((f[:,None]*N[I]).sum(-1).min(1)<.72)&ok[I].all(1); w=np.zeros(n); w[I[bad]]=1; tot=max(tot,int(bad.sum()))
        if not bad.any(): break
        for _ in range(9): w=np.maximum(w,(W@w)/dg)
        w=np.clip(w*2.2,0,1)*ok
        for _ in range(14): P+=w[:,None]*.6*((W@P)/dg[:,None]-P)
    print('折れた面',tot,'→',int(bad.sum())); return P
def cull(hid):
    """衣装に隠れた面を捨ててから間引き、body.msh を書く。hid は間引く前の頂点の印。隠れた肌を残したままでは書き出さない（裸の網を配布物に入れないため）"""
    z=np.load(C_+'/skin_full.npz'); I,Rt=z['I'],z['R'].astype(int); k=(~hid[I].any(1))&(Rt!=6); y=z['rest'][:,1]; I,Rt=I[k],Rt[k]; T=[4000,64000,14000,24000,18000,22000,0]; assert y[I].min()>.80 and not hid[I].any()
    n=np.bincount(Rt,minlength=7); T=[min(int(a),int(b)) for a,b in zip(T,n)]; P,N,C,A=(z[q].astype(float) for q in 'PNCA'); u,J=simplify(P,N,C,A,I,Rt,T); write_mesh('body.msh',P[u],J,N[u],C[u],A[u]); print('body.msh 頂点',len(u),'三角形',len(J),'隠れて捨てた面の割合 %.2f'%(1-len(I)/len(z['I'])))
def relief(P,N,r,E,ec,x,y,z,head,front,lip,lipm,lid,nail):
    """彫り（mm）：唇の縦皺、瞼の横皺、鎖骨、首の筋、手の甲の腱・拳・関節の皺・掌の線・爪の溝"""
    ds=.10*fb(P,1/.014,3,5)*front*(1-lipm); u_=x+1.4*fb(P,1/.006,2,11); lw=np.abs((u_/1.35)%1-.5)*2; lw2=np.abs((u_/.6+.3)%1-.5)*2; am=.5+.5*fb(P,1/.004,2,12); lv_=ss(.25,.8,fb(P,1/.0035,2,17)*.5+.5); ds+=lipm*(-(1-ss(0,.55,lw))*.055*lv_*(.3+am)-(1-ss(0,.6,lw2))*.030*am*(1-.6*lv_)); ds+=np.clip(lid,0,1)*front*(-.022*(1-ss(0,.5,np.abs((y/.9+.5*fb(P,1/.005,2,15))%1-.5)*2)))
    for s in 'LR':
        c0,c1=r.J[f'clavicle.{s}']; sx=np.sign(c1[0]); a0=np.array([sx*.017,c0[1]-.004]); a1=np.array([c1[0]*.97,c1[1]+.012]); q=P[:,:2]; e=a1-a0; t=((q-a0)@e)/(e@e); yl=a0[1]+e[1]*t-.006*np.sin(np.clip(t,0,1)*np.pi*1.6); dy=(P[:,1]-yl)*1e3; w=ss(-.06,.10,t)*(1-ss(.72,1.02,t))*ss(.1,.55,N[:,2])*(1-head); ds+=w*(2.6*np.exp(-(dy/4.8)**2)-2.6*np.exp(-((dy-12)/8)**2)-1.1*np.exp(-((dy+11)/7)**2)); e0=np.array([sx*.058,E[1]-.055]); e1=np.array([sx*.013,a0[1]+.004]); e=e1-e0; t=((q-e0)@e)/(e@e); dl=np.abs((q[:,0]-e0[0])*e[1]-(q[:,1]-e0[1])*e[0])/np.linalg.norm(e)*1e3; ds+=1.6*np.exp(-(dl/5.5)**2)*ss(.15,.55,t)*(1-ss(.96,1.06,t))*ss(0,.4,N[:,2])
    red=np.zeros(len(P))
    for s in 'LR':
        J=lambda n,e=0:r.J[f'{n}.{s}'][e]; Wr=J('wrist'); h=np.where(np.linalg.norm(P-J('finger3-1'),axis=1)<.13)[0]; p,n=P[h],N[h]; n0=nrm(np.cross(J('finger2-1')-Wr,J('finger5-1')-Wr)); nw=nail[h]>.6; n0=n0*(np.sign((n[nw]@n0).mean()) if nw.any() else 1); dor=ss(.1,.55,n@n0); D=np.zeros(len(h)); kr=np.zeros(len(h)); fl=lambda v:v-(v@n0)[...,None]*n0; pal=ss(.1,.55,-(n@n0))
        for q in range(1,6):
            k=J(f'finger{q}-1')
            if q>1:
                a_=Wr+(k-Wr)*.1; e=fl(k-a_); w_=fl(p-a_); t=(w_@e)/(e@e); la=np.linalg.norm(w_-t[:,None]*e,axis=1); D+=.55*np.exp(-(la/.0021)**2)*dor*ss(.1,.55,t)*(1-ss(.9,1.04,t)); rr=np.linalg.norm(fl(p-k),axis=1); D+=.8*np.exp(-(rr/.0064)**2)*dor; kr+=.7*np.exp(-(rr/.0075)**2)*dor
                if q<5: mid=(k+J(f'finger{q+1}-1'))/2; D-=.6*np.exp(-(np.linalg.norm(fl(p-mid),axis=1)/.0065)**2)*dor
                # 指の腹側：関節の折れ目
                for e_ in (1,2,3):
                    j=J(f'finger{q}-{e_}')+(J(f'finger{q}-2')-J(f'finger{q}-1'))*(.72 if e_==1 else 0); t_=nrm(J(f'finger{q}-{e_}',1)-J(f'finger{q}-{e_}')); X_=(p-j)@t_*1e3; la=np.linalg.norm(fl(p-j)-((p-j)@t_)[:,None]*fl(t_),axis=1); win=np.exp(-(la/.0072)**4)*pal; D-=win*(.30*np.exp(-(X_/.55)**2)+.16*np.exp(-((X_-1.5)/.4)**2)*(e_<3)); D+=win*.28*np.exp(-((X_-6.5)/4.2)**2); kr+=.55*np.exp(-((X_-.0)/1.6)**2)*win
            for e_,am_,of in ((2,1.,(-3.2,-1.7,-.4,1.,2.4)),(3,.7,(-1.5,-.3,1.))):
                j=J(f'finger{q}-{e_}'); t_=nrm(J(f'finger{q}-{e_}',1)-j); X_=(p-j)@t_*1e3; la=np.linalg.norm(fl(p-j)-((p-j)@t_)[:,None]*fl(t_),axis=1); win=np.exp(-(la/.0066)**4)*dor; wob=.5*fb(p,1/.004,2,40+q); D+=win*(.32*am_*np.exp(-(X_/4.6)**2)-.17*am_*sum(np.exp(-((X_-o-wob)/.42)**2) for o in of)); kr+=am_*np.exp(-(X_/5.)**2)*win
        # 掌の三本の線（感情線・頭脳線・生命線）と、付け根のふくらみ
        K=[J(f'finger{q}-1') for q in range(1,6)]; ux=nrm(fl(K[1]-K[4])); uy=nrm(fl((K[2]-Wr)-((K[2]-Wr)@ux)*ux)); L_=(K[2]-Wr)@uy; W_=np.linalg.norm(K[1]-K[4]); cu,cv=((p-Wr)@ux-((K[2]-Wr)@ux))/W_,(p-Wr)@uy/L_   # cu: 親指側が +、cv: 手首 0 → 指の付け根 1
        def ln(pts,w,dp): c_=spline(np.array(pts),60); d=KD(c_*[W_,L_]).query(np.stack([cu*W_,cv*L_],1))[0]*1e3; return -dp*np.exp(-(d/w)**2)*pal
        D+=ln([[-.62,.80],[-.25,.80],[.10,.88],[.34,1.02]],.55,.34)+ln([[.62,.74],[.30,.66],[-.10,.56],[-.45,.42]],.55,.30)+ln([[.62,.76],[.34,.62],[.16,.36],[.14,.06]],.65,.36); kr+=-.5*(ln([[-.62,.80],[-.25,.80],[.10,.88],[.34,1.02]],1.4,1)+ln([[.62,.76],[.34,.62],[.16,.36],[.14,.06]],1.4,1))
        D+=-.18*np.exp(-((nail[h]-.34)/.16)**2)+.10*ss(.5,.8,nail[h]); ds[h]+=D; red[h]=np.clip(kr,0,1.2)
    return ds,red
def paint(P,N,r,E,ec,lids,x,y,z,ax,g,head,front,lip,lipm,lid,ear,nail,inm,near,red):
    """肌の色（OKLCH）：血色、そばかす、瞼の線、唇、爪。戻り値は線形の反射率と aux（0 肌、1 毛穴の弱い所、2 唇と爪）"""
    n1,n2,n3=fb(P,1/.020,3,21),fb(P,1/.0042,3,22),fb(P,1/.0016,2,23); L=.852+.010*n1+.014*n2+.013*n3; C=.047+.006*n1+.007*n2+.006*n3; H=48+5*n1-5*n2
    def tint(w,dL,dC,th):
        nonlocal L,C,H; L=L+dL*w; C=C+dC*w; H=H+(th-H)*np.clip(w,0,1)*.8
    tint(g(30,-13,17,6.5)*front,.034,-.012,55); tint(g(33,-25,17,12)*front*(1+.25*n2),-.010,.020,19); tint(g(23,-24,13,10)*front,-.010,.014,26); tint(g(0,-41,10,8)*front,-.030,.028,26); tint(ss(.4,.8,ear)*head,-.03,.034,26); tint(g(0,-96,13,8)*front,-.012,.016,30); tint((1-ss(14,25,near))*front,-.022,.012,26); tint(np.clip(lid,0,1)*front,-.034,.022,22); tint(g(0,-52,24,7)*front*.5,0,.008,36); tint(g(0,34,34,14)*front*.5,.006,.006,40)
    # そばかす：鼻筋と頬にごく薄く
    q=P/.0036; c=np.floor(q).astype(np.int64); fr=np.zeros(len(P)); fw=np.clip(g(24,-20,20,11)+.8*g(0,-22,16,9),0,1)*front; m=np.where(fw>.06)[0]
    for i in range(27):
        d=np.array([i%3-1,i//3%3-1,i//9-1]); k=c[m]+d; h=((k*np.array([73856093,19349663,83492791])).sum(-1)&0xffffffff); h=((h^(h>>15))*0x2c1b3c6d)&0xffffffff; h=((h^(h>>12))*0x297a2d39)&0xffffffff; h=h^(h>>15); o=np.stack([h&1023,h>>10&1023,h>>20&1023],-1)/1023.; on=((h>>5)&255)/255.<.34; rr=.10+.13*(((h>>13)&255)/255.); fr[m]=np.maximum(fr[m],on*np.exp(-(np.linalg.norm(q[m]-k-o,axis=1)/rr)**2))
    tint(fr*fw,-.060,.022,52)
    for s in 'lr':
        d=KD(lids[s]).query(P)[0]*1e3; up=P[:,1]>ec[s][0][1]; tint(np.exp(-(d/1.05)**2)*front*up,-.34,.0,36); tint(np.exp(-(d/2.6)**2)*front*up,-.06,.016,30); tint(np.exp(-(d/.6)**2)*front*~up,-.09,.026,24)
    inner=ss(.55,1.,lip); lc=np.stack([.740-.050*inner+.030*n2,.078+.026*inner+.008*n1,17+4*n1],1)
    for s in 'LR':
        for q in range(1,6):
            for e_,w,rr in (('3',1,.010),('2',0,.008),('1',0,.010)): tint(np.exp(-(np.linalg.norm(P-r.J[f'finger{q}-{e_}.{s}'][w],axis=1)/rr)**2)*.7,-.018,.024,26)
    sc=ss(1,8,hairline(np.stack([x,y,z],1)))*head*(ear<.2); ln_=np.exp(-(np.abs(x-part(z))/1.25)**4)*ss(30,42,y)*ss(-120,-100,z); tint(sc*(1-.22*ln_),-.34,.032,58)   # 地肌は毛の根元の色。分け目の芯だけ、わずかに肌を透かす（日が当たると赤い線に見えるので控えめに）
    tint(red,-.022,.020,26); nm=ss(.45,.62,nail)*(1-head); tint(np.exp(-((nail-.34)/.14)**2)*(1-head),-.04,.02,26); tint(nm,.02,.032,14)
    col=oklch(np.clip(L,.2,.93),np.clip(C,.012,.2),H)*(1-lipm[:,None])+oklch(*lc.T)*lipm[:,None]; mo=ss(.3,.7,inm)*(1-lipm)*head; col=col*(1-mo[:,None])+oklch(.42,.10,20)*mo[:,None]
    aux=np.clip(np.clip(1-front*.9-(1-head)*.0,0,1)*head+ss(.2,.8,np.clip(lid,0,1))*front*.6,0,1)*(1-np.clip(lipm+nm,0,1))+2*np.clip(lipm+nm,0,1); return col,aux
def hand_col(r,A,F,V):
    """水の当たり用：左の手と前腕だけの閉じた網（世界座標）"""
    a=A[:,:3,:]; Pw=np.einsum('nij,nj->ni',a[:,:,:3],V)+a[:,:,3]; el,wr=r.J['lowerarm01.L'][0],r.J['wrist.L'][0]; e=nrm(wr-el); t=(V-el)@e; k=(t>.045)&(V[:,0]>.25)&(V[:,1]>.7); f=F[k[F].all(1)]; f,u,X_=compact(f,Pw)
    # 切り口の輪を探し、扇でふさぐ
    ed=np.concatenate([f[:,[i,(i+1)%4]] for i in range(4)]); key={(p,q) for p,q in ed}; nx={p:q for p,q in ed if (q,p) not in key}; s0=next(iter(nx)); lp=[s0]
    while nx[lp[-1]]!=s0: lp.append(nx[lp[-1]])
    assert len(lp)==len(nx),'切り口が一つの輪でない'; c=len(X_); X_=np.concatenate([X_,X_[lp].mean(0)[None]]); 
    def sub(X_,f,lp,c): # ふさいだまま二度割る：縁の輪はそのまま追跡できるよう、中心を含む四角形で閉じる
        n=len(lp); assert n%2==0; q=[[lp[(i+1)%n],lp[i],lp[i-1],c] for i in range(1,n,2)]; return np.concatenate([f,np.array(q)])
    f=sub(X_,f,lp,c)
    for _ in range(2): X_,f=catmull(X_,f)
    I=tris(f); ed=np.sort(np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]),1); _,n=np.unique(ed,axis=0,return_counts=True); a_,b_,c_=X_[I[:,0]],X_[I[:,1]],X_[I[:,2]]; vol=np.einsum('ij,ij->',a_,np.cross(b_,c_))/6; assert (n==2).all() and vol>0; write_mesh('hand_col.msh',X_,I,vnormals(X_,I)); print('hand_col.msh 三角形',len(I),'閉じている','体積 %.0f cm3'%(vol*1e6))
# ---- 目
def eyes(ec,R,H4,lids):
    ri=.00605*R/.0147*1.10; tl=np.arcsin(ri*1.03/R); pup=.0023; parts={k:[] for k in ('sclera','iris','cornea')}; na=108
    def polar(nr,fz):
        a=np.arange(na)*2*np.pi/na; A,S=np.meshgrid(a,np.linspace(0,1,nr),indexing='ij'); p,c=fz(A,S); return p.reshape(-1,3),grid_faces(na,nr,True),c.reshape(-1,3)
    def scl(A,S):
        th=tl*.97+(np.pi*.75-tl)*S**1.3; p=np.stack([np.sin(th)*np.cos(A),np.sin(th)*np.sin(A),np.cos(th)],-1)*R*.998; d=(th-tl)*R*1e3; q=np.stack([np.cos(A)*d,np.sin(A)*d,0*d],-1); v=np.zeros_like(d)
        for f,w,sd in ((.9,.045,1),(1.7,.035,2)): t=np.abs(fb(np.stack([np.cos(A)*3,np.sin(A)*3,d*.22],-1),f*1.4,3,sd)); v=np.maximum(v,np.exp(-(t/w)**2)*ss(1.2,6,d)*.8)
        lim=np.exp(-(np.maximum(d,0)/.55)**1.5); L=.93-.03*ss(2,9,d)-.08*v-.34*lim; C=.010+.02*ss(1.5,8,d)+.05*v+.010*lim; h=np.where(lim>.45,235,62*(1-v)+25*v); return p,oklch(L,C,h)
    zl=R*np.cos(tl)
    def iri(A,S):
        rr=pup+(ri*1.03-pup)*S; q=S; f=0; tw=A+.05*np.sin(q*5)
        for n,a_,sd in ((70,.5,1),(140,.32,2),(280,.2,3)): t=np.stack([np.cos(tw)*n/6.283,np.sin(tw)*n/6.283,q*2.2+sd],-1); f=f+a_*(1-np.abs(fb(t,1.,2,sd))*2.2)
        cz=.30; ring=np.exp(-((q-cz)/.05)**2); cr=ss(.10,.42,fb(np.stack([np.cos(tw)*4.4,np.sin(tw)*4.4,q*3.4],-1),1.,2,8))*ss(.3,.42,q)*(1-ss(.68,.82,q)); z=zl-.0006+.00022*np.sin(q*np.pi)+.00016*(f-.5)*ss(0,.1,q)+.00016*ring-.0002*cr
        w=np.clip(f,0,1); inn=1-ss(cz-.08,cz+.16,q); L=.60+.24*w-.13*cr+.05*ring; o=oklch(np.clip(L,.2,.9),.058+.012*(1-w),205-18*w); o=o*(1-inn[...,None])+oklch(np.clip(L*.92,.2,.9),.070,78)*inn[...,None]; lim=ss(.78,1.,q+.04*(f-.5))[...,None]*.88; o=o*(1-lim)+oklch(.27,.045,245)*lim; o=o*(1-.8*(1-ss(0,.05,q)))[...,None]; return np.stack([rr*np.cos(A),rr*np.sin(A),z],-1),o
    def pp(A,S): rr=pup*1.2*S; return np.stack([rr*np.cos(A),rr*np.sin(A),0*rr+zl-.0009],-1),np.broadcast_to(oklch(.12,.02,300),A.shape+(3,))
    # 角膜：強膜の外に薄い膜として全体を包む（前だけ膨らむ）。中は前房水
    Rc=R*.62; z0=R*1.004*np.cos(tl*1.02)-np.sqrt(Rc**2-(R*1.004*np.sin(tl*1.02))**2)
    def cor(A,S):
        th=np.pi*.62*S; o=R*1.004; p1=np.stack([np.sin(th)*np.cos(A),np.sin(th)*np.sin(A),np.cos(th)],-1); rho=np.sin(th)*o; zc=z0+np.sqrt(np.maximum(Rc**2-rho**2,0)); zs=np.cos(th)*o; k=ss(tl*1.22,tl*.86,th); zz=np.where(th<tl*1.3,zs+(np.maximum(zc,zs)-zs)*k,zs); return np.stack([rho*np.cos(A),rho*np.sin(A),zz],-1),np.ones(A.shape+(3,))
    H=H4[:3,:3]; g=LOOK
    for s in 'lr':
        c=ec[s][0]; cw=H@c+H4[:3,3]; z=nrm(H.T@nrm(g-cw)); z=nrm(z); x=nrm(np.cross([0,1,0],z)); y=np.cross(z,x); M=H@np.stack([x,y,z],1); print('視線',s,np.round(z,3))
        lw=(lids[s]@H.T+H4[:3,3]-cw)@M; nb=len(lw); az=-np.pi+2*np.pi*(np.arange(nb)+.5)/nb; U=lw[(az>.12)&(az<np.pi-.12)]; D_=lw[(az<-.12)&(az>.12-np.pi)]   # 瞼の縁（視線の座標）
        for n,(nr,fz) in dict(sclera=(24,scl),iris=(30,iri),cornea=(34,cor)).items():
            p,i,cc=polar(nr,fz)
            if n!='cornea': # 上瞼と睫毛が落とす柔らかな影（青紫へ）
                k=KD(U[:,:2]); d,j=k.query(p[:,:2]); d=np.where(p[:,1]>U[j,1],0,d)*1e3; w=.34*np.exp(-(d/1.7)**1.6)+.20*np.exp(-(KD(D_[:,:2]).query(p[:,:2])[0]*1e3/.9)**2); cc=cc*(1-w[:,None]*np.array([1.,.97,.80]))
            parts[n].append((p@M.T+cw,i,cc))
        q=lids[s][0]*.5+lids[s][-1]*.5; sx=1 if s=='l' else -1; a_,b_=np.meshgrid(np.linspace(0,np.pi,24),np.linspace(0,2*np.pi,33),indexing='ij'); B=np.stack([np.sin(a_)*np.cos(b_)*2.0,np.cos(a_)*1.35,np.sin(a_)*np.sin(b_)*1.6],-1)*1e-3+q+np.array([-sx*.0011,-.0004,-.0027]); B=B.reshape(-1,3)@H.T+H4[:3,3]; parts['sclera'].append((B,grid_faces(24,33,False),np.broadcast_to(oklch(.75,.080,24),B.shape)))   # 目頭の肉
        p,i,cc=polar(4,pp); parts['iris'].append((p@M.T+cw,i,cc))
    for n,l in parts.items(): P,I=merge([(a,b) for a,b,_ in l]); N=vnormals(P,I); ctr=np.repeat([(H@ec[s][0]+H4[:3,3]) for s in 'lr'],len(P)//2,0) if n!='iris' else None; 
    for n,l in parts.items():
        P,I=merge([(a,b) for a,b,_ in l]); C=np.concatenate([c for *_,c in l]); fw=H@np.array([0,0,1.]); a=P[I]; nn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]); k=len(l[0][1]); I=I if (nn[:k//4]@fw).sum()>0 or n!='iris' and np.einsum('ij,ij->',nn[:k],a[:k,0]-(H@ec['l'][0]+H4[:3,3]))>0 else I[:,[0,2,1]]; write_mesh(f'eye_{n}.msh',P,I,vnormals(P,I),C)
    np.savez(C_+'/eyes.npz',cl=H@ec['l'][0]+H4[:3,3],cr=H@ec['r'][0]+H4[:3,3],R=R)
if __name__=='__main__': build()
