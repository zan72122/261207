"""像の溶け方の下ごしらえ: 像の中身を2cmの升目で満たし、胴の中心から枝先までの道のり（体積の中の測地線）で輪切りにして骨組みの木を作る。
細い先端から付け根へ溶けの前線が着く順番 T と、縮む先の軸を各頂点に持たせる。
返り値: node(頂点→節。0=台座, 1=胴の中心), f(節の中の位置), 節の表12列 [軸x,y,z, 親, Tin, Tout, 太さ, 接地, 残す, 座り込み, 頂点の平均半径, -]"""
import numpy as np, scipy.sparse as sp
from scipy.sparse.csgraph import dijkstra
from scipy.ndimage import label
from scipy.spatial import cKDTree
def solid(p,tris,vx):
    lo=p.min(0)-[vx*2.5,0,vx*2.5]; dim=np.ceil((p.max(0)+vx*2.5-lo)/vx).astype(int); A,B,C=p[tris[:,0]],p[tris[:,1]],p[tris[:,2]]; L=np.sqrt(np.linalg.norm(np.cross(B-A,C-A),axis=1)); S=np.zeros(dim,bool); k_=np.clip(np.ceil(L/(vx*.45)),1,60).astype(int)
    for k in np.unique(k_):
        s=k_==k; u,v=np.meshgrid(np.linspace(0,1,k+1),np.linspace(0,1,k+1)); m=u+v<=1.0001; u,v=u[m],v[m]; q=(A[s][:,None]+(B-A)[s][:,None]*u[None,:,None]+(C-A)[s][:,None]*v[None,:,None]).reshape(-1,3); i=np.clip(((q-lo)/vx).astype(int),0,dim-1); S[i[:,0],i[:,1],i[:,2]]=True
    lb,_=label(~S); return (lb!=lb[0,-1,0]),lo
def build(p,tris,cut,root,rad,thin=.07,keep=lambda x,y,z:False,no=lambda x,y,z:False,lab=None,h=.034,vx=.02):
    V,lo=solid(p,tris,vx); I=np.argwhere(V); P=lo+(I+.5)*vx; s=P[:,1]>cut; I=I[s];P=P[s]; m=len(P); id_=np.full(V.shape,-1); id_[tuple(I.T)]=np.arange(m); a=[];b=[];w=[]
    for d in [(x,y,z) for x in(-1,0,1) for y in(-1,0,1) for z in(-1,0,1) if (x,y,z)>(0,0,0)]:
        J=I+d; ok=((J>=0)&(J<V.shape)).all(1); j=np.full(m,-1); j[ok]=id_[tuple(J[ok].T)]; k=np.where(j>=0)[0]; a.append(k);b.append(j[k]);w.append(np.full(len(k),vx*np.sqrt(np.dot(d,d))))
    a,b,w=map(np.concatenate,(a,b,w))
    if lab is not None: L_=lab(P); e=(L_[a]==L_[b])|(np.minimum(L_[a],L_[b])<0); a,b,w=a[e],b[e],w[e] # 触れ合っているだけの別の部分（尾と後ろ脚）は中身もつながない
    A=sp.coo_matrix((np.r_[w,w],(np.r_[a,b],np.r_[b,a])),shape=(m,m)).tocsr(); rt=np.where(np.linalg.norm(P-root,axis=1)<rad)[0]; assert len(rt)>8
    G=dijkstra(A,indices=rt,min_only=True); far=~np.isfinite(G); G[far]=0; bi=np.where(G<=0,0,(G/h).astype(int)+1); e=bi[a]==bi[b]
    from scipy.sparse.csgraph import connected_components as CCs; _,lb=CCs(sp.coo_matrix((np.ones(e.sum()),(a[e],b[e])),shape=(m,m)),directed=False); lb[bi==0]=-1; u,nd=np.unique(lb,return_inverse=True); nd=nd+1; M=len(u)+1; R0=1
    cn=np.maximum(np.bincount(nd,minlength=M),1); cen=np.stack([np.bincount(nd,P[:,k],M) for k in range(3)],1)/cn[:,None]; lev=np.zeros(M,int); lev[nd]=bi
    ar=cn*vx**3/h; r=np.sqrt(ar/np.pi) # 輪切りの断面積から太さ
    ne=np.vstack([np.column_stack([nd[a],nd[b]]),np.column_stack([nd[b],nd[a]])]); ne=ne[lev[ne[:,1]]==lev[ne[:,0]]-1]; k_=ne[:,0].astype(np.int64)*M+ne[:,1]; uk,ct=np.unique(k_,return_counts=True); o=np.argsort(ct); par=np.full(M,R0); par[uk[o]//M]=uk[o]%M; par[0]=0; par[R0]=R0
    for _ in range(3): # 小さすぎる輪切りは親にまとめたのと同じ扱い（軸を親へ寄せる）
        cen=np.where((cn<6)[:,None]&(np.arange(M)!=0)[:,None],(cen+cen[par])/2,cen)
    ax=cen.copy()
    for _ in range(3):
        s_=ax.copy(); w_=np.ones(M); k=np.where((np.arange(M)>1)&(par!=R0))[0]; np.add.at(s_,k,ax[par[k]]); np.add.at(w_,k,1); np.add.at(s_,par[k],ax[k]); np.add.at(w_,par[k],1); q=s_/w_[:,None]; q[:2]=ax[:2]; ax=q
    cen=ax; r[R0]=rad; r[0]=1; low=np.full(M,9.); np.minimum.at(low,nd,P[:,1]-vx*.5); touch=(low<cut+vx*1.1).astype(float); touch[:2]=0; od=np.argsort(np.r_[-2,-1,lev[2:]],kind='stable')
    # 頂点 → 節と、節の中の位置 f（0=先端側..1=付け根側）
    fig=p[:,1]>cut-.004; _,nv=cKDTree(P).query(p); node=np.where(fig,nd[nv],0); dd,ii=cKDTree(P).query(p,k=6); wi=1/(dd+.004); Gv=(G[ii]*wi).sum(1)/wi.sum(1); f=np.clip(np.maximum(lev[node],1)-Gv/h,0,1)
    dv=cen-cen[par]; ln=np.linalg.norm(dv,axis=1)+1e-6; g=np.minimum(1,h/ln)[:,None]; off=np.linalg.norm(p-(cen[node]+(dv*g)[node]*(.5-f)[:,None]),axis=1); nvx=np.bincount(node,minlength=M); rv=np.where(nvx>3,np.bincount(node,off,M)/np.maximum(nvx,1),r)
    for _ in range(2): # 太さも親子でならす
        s_=rv.copy(); w_=np.ones(M); k=np.arange(2,M); np.add.at(s_,k,rv[par[k]]); np.add.at(w_,k,1); np.add.at(s_,par[k],rv[k]); np.add.at(w_,par[k],1); q=s_/w_; q[0]=rv[0]; rv=q
    # 細い枝（角・耳・脚・尾・羽根の先・花びら）は先端から消える。太い所と keep で指定した所（頭と首）は最後まで残って丸く小さくなる
    big=np.maximum(r,0); kp=((big>thin)|np.array([keep(*c_) for c_ in cen]))&~np.array([no(*c_) for c_ in cen]); kp[:2]=True
    for x in np.argsort(-lev):
        if x>1 and kp[x]: kp[par[x]]=True
    kp=kp.astype(int); od0=np.argsort(lev,kind='stable')
    dp_=np.zeros(M,int) # 太い所のただのふくらみ（ももや肩の張り）は枝ではない: 短い枝は胴と一緒に痩せさせる（1点へ吸い込むと星形の皺になる）
    for x in np.argsort(-lev):
        if x>1 and not kp[x]: dp_[par[x]]=max(dp_[par[x]],dp_[x]+1)
    for x in od0:
        if x>1 and not kp[x] and kp[par[x]] and dp_[x]+1<=3: kp[x]=2
    for x in od0:
        if x>1 and kp[par[x]]==2: kp[x]=2
    kp=kp>0
    Tin=np.zeros(M);Tout=np.zeros(M)
    for x in np.argsort(-lev):
        if x<2 or kp[x]: continue
        Tout[x]=Tin[x]+h*(r[x]/.05+.35)**.9; Tin[par[x]]=max(Tin[par[x]],Tout[x])
    mx=max(Tout.max(),1e-6); Tin/=mx; Tout/=mx; Tin[kp]=8; Tout[kp]=9
    lie_=np.zeros(M); dr=np.zeros(M) # 足が消えたあと台へ座り込む量: 節の底と台のすき間。首と頭は胸と一緒に下がる
    for x in od[2:]: dr[x]=min(max(low[x]-cut,0),dr[par[x]]+.50*ln[x])
    for x in od[2:]: # 台に寝ている枝（付け根まで接地）は、床へ消さずに先端から後退させる。立っている足先だけ接地扱い
        if touch[x] and not kp[x] and (kp[par[x]] or (touch[par[x]]==0 and lie_[par[x]])): touch[x]=0; lie_[x]=1
    for x in od[2:]:
        if not kp[x] and lie_[par[x]]: lie_[x]=1
    rk=np.empty(M,int); rk[od]=np.arange(M); node=rk[node]; T_=np.column_stack([cen,rk[par],Tin,Tout,r,touch,kp,dr,rv,lie_])[od]
    print('  節',M,'深さ',lev.max(),'接地',int(touch.sum()),'残す節',int(kp.sum()),'枝の最長',round(float(mx),3),'座り込み',round(float(dr.max()),3),'升',m,'離れ',int(far.sum())); return node.astype('u2'),f.astype('f4'),T_.astype('f4'),(P,rk[nd],G)

def ss(x): x=np.clip(x,0,1); return x*x*(3-2*x)
import os; NS=int(os.environ.get('NS','3')); GX=float(os.environ.get('GX','.015'))
def poses(p,node,tb,vox,cut,sched,K=5,f0=.42,sub=10,gx=GX,fat=None,tris=None,hard=None,nrm=None,aa=False):
    """太い所（胴・首・頭）の溶け姿 K 枚: 中身の升目を台へ座り込ませながら密度場をだんだん大きくぼかし、残る体積を決めて等値面を取り、頂点を面に沿わせて動かす。返り値 [K,n,3] の位置と法線"""
    from scipy.ndimage import gaussian_filter, map_coordinates, spline_filter
    P,vn,G=vox; keepn=tb[:,8]>.5; m=keepn[vn]; P0=P[m]; v0=vn[m]; idx=np.where(keepn[node]&(node>0))[0]; X=p[idx].copy(); ctr=tb[1,:3]
    lo=np.array([P0[:,0].min()-.40,cut-.36,P0[:,2].min()-.40]); hi=np.array([P0[:,0].max()+.40,P0[:,1].max()+.35,P0[:,2].max()+.40]); dim=np.ceil((hi-lo)/gx).astype(int)
    out=[];nor=[]; dr=tb[:,9];
    from scipy.spatial import cKDTree
    if aa: # 面にかかる升目は、面の内側に入っている割合だけ数える（満たすか空かの二択だと、升目の段が首や頭の輪郭に角として残る）
        dd_,ii_=cKDTree(p).query(P0,k=6); wi_=1/(dd_+.004)**2; sd_=(((P0[:,None]-p[ii_])*nrm[ii_]).sum(2)*wi_).sum(1)/wi_.sum(1); cov=np.clip(.5-sd_/.02,.02,1.)
    else: cov=np.ones(len(P0))
    # 面の上での隣どうしの平均（動きと向きのギザをならす）。升目の補間は3次スプライン: 1次だと向きが升ごとに折れ、氷に透けた景色が歯のようなギザになる
    nx=len(idx); mp=np.full(len(p),-1); mp[idx]=np.arange(nx); tr=mp[tris]; e=np.vstack([tr[:,[0,1]],tr[:,[1,2]],tr[:,[2,0]]]); e=e[(e>=0).all(1)]; e=np.vstack([e,e[:,::-1]]); W=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(nx,nx)).tocsr(); W.data[:]=1; W=W+sp.identity(nx)*.5; W=sp.diags(1/np.asarray(W.sum(1)).ravel())@W; P1=p[idx]; mc=lambda F,c:map_coordinates(F,c,order=3,mode='nearest',prefilter=False)
    def warp(A,t): # 氷の中身の升目と表面の点を、同じ動きで運ぶ（表面だけ取り残されると針や膜になる）
        q=sched(t); D,w=fat(A,t) if fat else (0.,np.ones(len(A))); Y=A+D
        if 'neck' in q: y0,f_=q['neck']; e=Y[:,1]-y0; Y[:,1]=np.where(e>0,y0+e*f_+(1-f_)*.05*(1-np.exp(-np.maximum(e,0)/.05)),Y[:,1]) # 首と頭は胴へ沈む
        Y[:,1]-=q['drop']; Y[:,1]=np.maximum(cut+(Y[:,1]-cut)*q['sy'],cut-.05); Y[:,0]=ctr[0]+(Y[:,0]-ctr[0])*q['sx']; Y[:,2]=ctr[2]+(Y[:,2]-ctr[2])*q['sz']; return q,Y,w
    HD=[] # 角・耳は密度場に任せると棒や玉にふくらむので、彫った形のまま頭に付けて運び、少しずつ細く短くする
    for b0,m_,kr,kl,ax_ in (hard(P1) if hard else []): HD.append((np.array(b0,float),m_,kr,kl,np.array(ax_,float)/np.linalg.norm(ax_),(np.linalg.norm(P1-b0,axis=1)<.075)&(m_<.02)))
    HM=np.max([h[1] for h in HD],0) if HD else np.zeros(nx)
    S0=P1.copy()
    for k in range(K*sub):
        t=(k+1)/(K*sub); q,Y,wt=warp(P0,t); S1=warp(P1,t)[1]; X=X+S1-S0; S0=S1
        H=np.zeros(dim); u=(Y-lo)/gx-.5; i0=np.floor(u).astype(int); f=u-i0
        for a in (0,1):
            for b in (0,1):
                for c in (0,1):
                    j=np.clip(i0+[a,b,c],0,dim-1); w=np.abs(1-a-f[:,0])*np.abs(1-b-f[:,1])*np.abs(1-c-f[:,2])*wt*cov; np.add.at(H,(j[:,0],j[:,1],j[:,2]),w)
        nb=max(int(round((cut-lo[1])/gx)),1); H[:,:nb]=np.maximum(H[:,:nb],H[:,nb:nb+3].max(1)[:,None,:]*.9) # 台の中へも続いている扱い（裾が台になじむ）
        E=gaussian_filter(H,q['sig']/gx); tt=None; fw=ss((t-f0)/.40)
        n_=int(q['vol']*(cov.sum()*1.06 if aa else len(P0))*(.02/gx)**3); tt=q['thr']*(gx/.02)**3 if 'thr' in q else np.partition(E[:,nb:].ravel(),-n_)[-n_]
        if fw>0: F_=np.maximum.accumulate(H[:,::-1],1)[:,::-1]; E=gaussian_filter(H+(F_-H)*fw,q['sig']/gx) # 終わりの山は下まで詰まった形にする（首の下のすき間や、台から浮いた端を残さない）
        far=gaussian_filter(H,.16/gx)*.03; L=np.log(E+far+1e-7); lt=np.log(tt+far.mean()*0+1e-7); Gd=np.stack([spline_filter(a,3,mode='nearest') for a in np.gradient(L,gx)],0); L=spline_filter(L,3,mode='nearest'); D=X-P1
        for _ in range(NS): D=W@D
        X=P1+D
        for it in range(4):
            c=((X-lo)/gx-.5).T; v=mc(L,c); g=np.stack([mc(Gd[a],c) for a in range(3)],1); g2=(g*g).sum(1)+4.; st=((lt-v)/g2)[:,None]*g; ln=np.linalg.norm(st,axis=1,keepdims=True); X+=st*np.minimum(1,.022/(ln+1e-9))
        for b0,m_,kr,kl,ax_,rg in HD:
            J=(warp(b0+np.eye(3)*.012,t)[1]-warp(b0[None]-0.,t)[1])/.012; U_,_,V_=np.linalg.svd(J.T); Rh=U_@np.diag([1,1,np.sign(np.linalg.det(U_@V_))])@V_ # 頭が伏せる向きに、角と耳も回る
            kt_=t if kl<.95 else float(ss(t/.62)); e=P1-b0; al=e@ax_; rd=e-al[:,None]*ax_; B=warp(b0[None],t)[1][0]+(X-S1)[rg].mean(0); H_=B-(0 if kl<.95 else .045*kt_)*(Rh@ax_)+((ax_*(al*(1-kl*kt_))[:,None]+rd*(1-kr*kt_))@Rh.T)*max(q['sy'],.62); me=m_*(1. if kl<.95 else 1-float(ss((kt_-.62)/.38))); X=X*(1-me[:,None])+H_*me[:,None]
        if (k+1)%sub==0:
            c=((X-lo)/gx-.5).T; g=np.stack([mc(Gd[a],c) for a in range(3)],1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9
            for _ in range(4): g=W@g
            g=-g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
            if HD: HM=np.max([h[1]*(1. if h[3]<.95 else (1-float(ss(t/.50)))) for h in HD],0); g=g*(1-HM[:,None])+nrm[idx]*HM[:,None]; g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9
            tv=tr[(tr>=0).all(1)]; b0_=None # 裏返った三角形をほどく: 羽根どうしの谷がつぶれて面が折り重なると、白黒の荒い点に見える
            for it in range(60):
                nt=np.cross(X[tv[:,1]]-X[tv[:,0]],X[tv[:,2]]-X[tv[:,0]]); bad=((nt*(g[tv].sum(1))).sum(1)<.25*np.linalg.norm(nt,axis=1)*np.linalg.norm(g[tv].sum(1),axis=1)); z=np.zeros(nx); z[tv[bad].ravel()]=1; b0_=b0_ or int(bad.sum())
                if not bad.any(): break
                for _ in range(2): z=np.maximum(z,(W@z>0)*1.)
                z=z*(1-HM); X=X+(W@X-X)*(z*.8)[:,None]; c=((X-lo)/gx-.5).T; v=mc(L,c); gg=np.stack([mc(Gd[a],c) for a in range(3)],1); st=((lt-v)/((gg*gg).sum(1)+4.))[:,None]*gg; ln=np.linalg.norm(st,axis=1,keepdims=True); X=X+st*np.minimum(1,.010/(ln+1e-9))*z[:,None]
            print('     裏返り',b0_,'→',int(bad.sum()))
            O=p.copy(); O[idx]=X; N=np.zeros_like(p); N[idx]=g; out.append(O);nor.append(N); print('   姿',(k+1)//sub,'台より下 %.2f 底 %.3f'%((X[:,1]<cut+.004).mean(),np.percentile(X[:,1],2)-cut),'高さ %.2f 幅 %.2f 残差 %.3f'%(X[:,1].max()-cut,np.ptp(X[:,0]),np.abs((lt-v)/np.sqrt(g2)).mean()))
    return np.array(out),np.array(nor),idx

def branch_poses(p,node,tb,Q,idx,cut):
    """細い枝の節が、胴の姿の変化についていく位置。返り値 [節, K+1, 6] = 軸の位置, 枝の付け根が消えたときの収まり先（胴の面の上）"""
    from scipy.spatial import cKDTree
    K=len(Q); M=len(tb); par=tb[:,3].astype(int); kp=tb[:,8]>.5; O=np.zeros((M,K+1,6),'f4'); O[:,:,:3]=tb[:,None,:3]; O[:,:,3:]=tb[:,None,:3]; A=np.concatenate([p[None,idx],Q[:,idx]]); kt=cKDTree(p[idx]); root=np.zeros(M,int); touch={}
    for a in range(2,M):
        if kp[a]: continue
        root[a]=a if kp[par[a]] else root[par[a]]; 
        if tb[a,7]>.5: touch[root[a]]=1
    for a in range(2,M):
        if kp[a]:
            _,i=kt.query(tb[a,:3],k=60); O[a,:,:3]+=(A[:,i]-A[0,i]).mean(1); continue
        b=root[a]; d=tb[b,:3]-tb[par[b],:3]; o=tb[b,:3]-d/(np.linalg.norm(d)+1e-6)*min(np.linalg.norm(d)*.5,.017); _,i=kt.query(o,k=40); J=A[:,i].mean(1); D=J-J[0]; w=1. if b not in touch else np.clip((tb[a,1]-cut)/max(tb[b,1]-cut,.02),0,1); O[a,:,:3]+=D*w
        if a==b: O[a,:,3:]=J
    return O

def nbr(F,n):
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); W=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr(); W.data[:]=1; return sp.diags(1/np.maximum(np.asarray(W.sum(1)).ravel(),1))@W
def soften(s,F,m,near=4,it=60):
    """切り口のまわりだけ、なめらか版をさらにならす（溶けはじめると、ふちの角が丸くなる）"""
    W=nbr(F,len(s)); z=m.astype(float)
    for _ in range(near): z=np.maximum(z,(W@z>0)*.999**1*(z.max()))
    z=z>0; w=np.where(m,1.,.5)*z; s=s.copy()
    for _ in range(it): s+=((W@s)-s)*w[:,None]*.7
    return s
def split(p,tris,node,f,tb):
    """溶ける前に触れ合っているだけの別々の部分（尾の先と後ろのひづめ、足先と台、折りたたんだ脚と腹）を切り離す。
    つながったままだと、離れるときに間の面が引き伸ばされて折り紙のような破片になる。境の三角形は両側に1枚ずつ複製し（溶ける前は完全に重なるので見た目は同じ）、切り口には扇形のふたをする。
    返り値: src(元の頂点), own(ついて行く相手の頂点), 位置, 三角形, 節, f"""
    par=tb[:,3].astype(int); kp=tb[:,8]>.5; M=len(tb); dep=np.zeros(M,int); order=np.arange(M)
    for a in order[2:]: dep[a]=0 if kp[a] else dep[par[a]]+1
    memo={}
    def anc(a):
        o=[a]
        while a>1 and not kp[a] and len(o)<5: a=par[a]; o.append(a)
        return o
    def rel(a,b):
        if a==b: return True
        if a>b: a,b=b,a
        k=(a,b)
        if k in memo: return memo[k]
        if a==0: r=bool(kp[b])
        elif kp[a] and kp[b]: r=True
        elif kp[a] or kp[b]: r=dep[b if kp[a] else a]<=2
        else:
            A,B=anc(a),anc(b); r=any(x==y and i+j<=3 for i,x in enumerate(A) for j,y in enumerate(B)) or dep[a]+dep[b]<=3
        memo[k]=r; return r
    T=np.asarray(tris).reshape(-1,3); nt=node[T].astype(int); cand=np.where((nt[:,0]!=nt[:,1])|(nt[:,1]!=nt[:,2]))[0]; cl={}
    for t in cand:
        a,b,c=nt[t]; ab,bc,ca=rel(a,b),rel(b,c),rel(c,a); s=ab+bc+ca
        if s>=2: continue
        g=[0,1,2]
        if ab: g=[0,0,1]
        elif bc: g=[0,1,1]
        elif ca: g=[0,1,0]
        cl[t]=g
    if not cl: return np.arange(len(p)),np.arange(len(p)),p.copy(),T,node.copy(),f.copy()
    adj={} # よその頂点 v → 相手側の頂点たち
    for t,g in cl.items():
        for i in range(3):
            for j in range(3):
                if g[i]!=g[j]: adj.setdefault(T[t,i],set()).add(T[t,j])
    dup={}; src=list(range(len(p))); own=list(range(len(p)))
    for v,us in adj.items():
        us=sorted(us); rest=set(us)
        while rest: # 相手側を、つながりのある組に分ける
            st=[rest.pop()]; grp=[]
            while st:
                u=st.pop(); grp.append(u); mv=[w for w in rest if rel(node[u],node[w])]
                for w in mv: rest.discard(w); st.append(w)
            grp=np.array(grp); u=grp[np.argmin(np.linalg.norm(p[grp]-p[v],axis=1))]; i=len(src); src.append(v); own.append(u)
            for w in grp: dup[(v,w)]=i
    keep=np.ones(len(T),bool); add=[]
    for t,g in cl.items():
        keep[t]=False
        for c in set(g):
            mine=[T[t,i] for i in range(3) if g[i]==c]; add.append([T[t,i] if g[i]==c else dup[(T[t,i],mine[0])] if (T[t,i],mine[0]) in dup else T[t,i] for i in range(3)])
    n0=len(p); add=np.array(add); src=np.array(src); own=np.array(own); P=p[src].copy(); nd=node[own].copy(); ff=f[own].copy()
    e=np.vstack([add[:,[0,1]],add[:,[1,2]],add[:,[2,0]]]); e=e[(e>=n0).all(1)]; key={(a,b) for a,b in e}; ring=[(a,b) for a,b in key if (b,a) not in key]
    nx={}; [nx.setdefault(b,[]).append(a) for a,b in ring]; caps=[]; ex_s=[];ex_o=[];ex_p=[];ex_n=[];ex_f=[]; used=set(); nl=0; big=0
    from scipy.sparse.csgraph import connected_components
    if ring:
        R=np.array(ring); u,iv=np.unique(R,return_inverse=True); iv=iv.reshape(R.shape); _,lb=connected_components(sp.coo_matrix((np.ones(len(R)),(iv[:,0],iv[:,1])),shape=(len(u),)*2),directed=False)
        for k in range(lb.max()+1):
            vs=u[lb==k]; rg=R[lb[iv[:,0]]==k]
            if len(rg)<3: continue
            c=P[vs].mean(0); nn=np.bincount(nd[vs]).argmax(); b=vs[nd[vs]==nn]; j=b[np.argmin(np.linalg.norm(P[b]-c,axis=1))]; n_=len(vs); L=int(np.clip(np.ceil(np.linalg.norm(P[vs]-c,axis=1).max()/.014),1,7)); at={v:q for q,v in enumerate(vs)}; base=len(src)+len(ex_s); ea=np.array([[at[a_],at[b_]] for a_,b_ in rg])
            for l in range(1,L): # 輪を何重にも内側へ張り、石けん膜のように滑らかな面にする
                w=l/L
                for q,v in enumerate(vs): ex_s.append(src[v]);ex_o.append(own[v]);ex_p.append(P[v]*(1-w)+c*w);ex_n.append(nd[v]);ex_f.append(ff[v])
            i=len(src)+len(ex_s); ex_s.append(src[j]);ex_o.append(own[j]);ex_p.append(c);ex_n.append(nn);ex_f.append(ff[j])
            lv=lambda l,q: vs[q] if l==0 else base+(l-1)*n_+q
            for a_,b_ in ea:
                for l in range(L-1): caps+=[[lv(l,b_),lv(l,a_),lv(l+1,a_)],[lv(l,b_),lv(l+1,a_),lv(l+1,b_)]]
                caps.append([lv(L-1,b_),lv(L-1,a_),i])
            nl+=1; big=max(big,np.ptp(P[vs],axis=0).max())
    src=np.r_[src,ex_s].astype(int); own=np.r_[own,ex_o].astype(int); P=np.vstack([P]+([np.array(ex_p)] if ex_p else [])); nd=np.r_[nd,np.array(ex_n,nd.dtype)]; ff=np.r_[ff,np.array(ex_f,ff.dtype)]; F_=np.vstack([T[keep],add]+([np.array(caps)] if caps else [])); m1=n0+len(dup and set(dup.values())); N_=len(P); W=nbr(F_,N_)
    for _ in range(160): P[m1:]=(W@P)[m1:]
    print('  切り離した境の三角形',len(cl),'複製した頂点',len(src)-n0,'ふた',nl,'最大の切り口 %.3f'%big); return src,own,P,F_,nd,ff
