"""彫刻3体（形・なめらか版・中軸・厚み・AO・曲率）を量子化して1ファイルに"""
from pack import *
from melt_tree import build,split,soften,poses,branch_poses,ss
r=load_raw(); P=Pack(); no=lambda x,y,z:False
TC=np.array([[0.705,0.470,0.000],[0.771,0.519,0.005],[0.843,0.488,0.023],[0.886,0.393,0.058],[0.889,0.279,0.104],[0.870,0.175,0.157],[0.852,0.094,0.222],[0.848,0.048,0.299],[0.874,0.032,0.373],[0.935,0.024,0.430]]); LG=[((.47,.25,.165),(.225,.185,.225),.135,.082),((.225,.185,.225),(.560,.088,.292),.080,.048),((.560,.086,.292),(.632,.078,.300),.049,.035),((.575,.060,.300),(.262,.036,.345),.041,.031),((.262,.037,.345),(.150,.036,.353),.036,.036)]
def tailL(P): # 尾の升か（native/unicorn.h の尾の芯と後ろ脚の骨に、どちらが近いか）。付け根の近くは体の続き(-1)
    q=np.asarray(P,float)-[0,.665,0]; s=np.linspace(0,9,181); i=np.minimum(s.astype(int),8); c=TC[i]+(TC[i+1]-TC[i])*(s-i)[:,None]; d=np.linalg.norm(q[:,None]-c[None],axis=2); u=s/9; w=.030+.095*ss(u/.50); e=d-w; k=e.argmin(1); dT=e[np.arange(len(q)),k]; dL=np.full(len(q),9.)
    for a,b,r1,r2 in LG:
        for sg in (1,-1): a_=np.array(a)*[1,1,sg]; d_=np.array(b)*[1,1,sg]-a_; t=np.clip((q-a_)@d_/(d_@d_),0,1); dL=np.minimum(dL,np.linalg.norm(q-a_-t[:,None]*d_,axis=1)-(r1+(r2-r1)*t))
    L=np.where((dT<dL)&(dT<.05),1,0); return np.where((L==1)&(u[k]<.16),-1,L)
CF={'unicorn':(.675,(.35,.86,0),.10,.072,lambda x,y,z:x<-.02 and (y>1.05 or x<-.10),lambda x,y,z:x>.90 or (y<.80 and x>.45)),'swan':(.622,(.02,.86,0),.10,.0,lambda x,y,z:True,no),'lily':(.24,(0,.40,0),.05,.0,lambda x,y,z:True,no)}
# 溶け姿: 物理どおりだと細い首から先に消えて「首が取れた」形に見えるので、形をたもったまま全体が丸く小さくなり、最後に台の上の丸い粒になる順番にする。s=縮み, sig=丸め, vol=残す体積（縮んだ体積に対する割合）
# 溶け姿は「全体の縮小」にしない: 背丈だけが沈み、首は胴へ短く沈み、彫りはぼやけ、横幅はほぼそのまま。終わりは台の上の低くなめらかな氷の山
def sag(sy1,sx1,y0,nk,n0,g0,g1,g2,dn): return lambda t:(lambda y,x,n:dict(drop=dn*ss((t-.05)/.40),sy=y,sx=x,sz=x,sig=g0+g1*t+g2*ss((t-.40)/.60),vol=y*x*x*(1-.10*ss(t/.8)),neck=(y0,n)))(1-(1-sy1)*(.35*t+.65*ss(t/1.02)),1-(1-sx1)*ss(t),1-nk*ss((t-n0)/(1-n0)))
SC={'unicorn':sag(.36,.86,1.12,.35,.30,.012,.012,.058,.12),'swan':sag(.40,.90,1.9,.0,.10,.011,.014,.060,.0),'lily':lambda t:dict(drop=0.,sy=1.,sx=1.,sz=1.,sig=.0095+.006*t+.010*ss((t-.45)/.55),vol=1.,thr=.40+.02*t)}
def tip(P,a,b,t,t0,t1,c1=.90): # aからbへ向かう出っぱり（鼻づら・くちばし）は、細くせずに短く縮めて頭の丸みへ（細らせると芯だけ針のように残る）。返り値=ずらす量, 重み
    a=np.array(a);d=np.array(b)-a; u=np.clip((P-a)@d/(d@d),0,1.4); r=np.linalg.norm(P-(a+u[:,None]*d),axis=1); c=c1*ss((t-t0)/(t1-t0))*(1-ss((r-.13)/.07)); return -(c*u)[:,None]*d,1-c*ss(u/.3)
HN=(np.array([-.640,1.985,.052]),np.array([-.812,2.206,.146])) # 角の付け根と先
NB=(np.array([-.20,1.20]),np.array([-.46,1.90])); HB=np.array([-.80,1.55]) # 首の付け根・うなじ・鼻先（横から見た x,y）
def sgd(P,a,b): d=b-a; u=np.clip((P-a)@d/(d@d),0,1); return np.linalg.norm(P-a-u[:,None]*d,axis=1),(P-a)@d/(d@d)
def bow(P,t): # 眠るように伏せる: 首は前へたわんで短くなり、頭は鼻先を前へ伸ばして台に横たわる。首だけ細って切り株に見える段階を作らない。返り値=ずらす量, 首の重み
    k=float(ss((t-.03)/.56)); q=P[:,:2]; C,B=NB; dn,s=sgd(q,C,B); dh,_=sgd(q,B+[-.05,-.01],HB); h=ss((dn-dh)/.16+.5)*ss((q[:,1]-1.36)/.14); s=np.clip(s,0,1); L=np.linalg.norm(B-C); a=(B-C)/L; lam=1-.46*k
    n=33; u=np.linspace(0,1,n); th=np.radians(98)*k*ss(u/.62); dr=np.stack([a[0]*np.cos(th)-a[1]*np.sin(th),a[0]*np.sin(th)+a[1]*np.cos(th)],1); cl=C+np.vstack([[0,0],np.cumsum((dr[1:]+dr[:-1])/2*(L*lam/(n-1)),0)])
    R=lambda x,g:np.stack([x[:,0]*np.cos(g)-x[:,1]*np.sin(g),x[:,0]*np.sin(g)+x[:,1]*np.cos(g)],1); g=np.interp(s,u,th); c1=np.stack([np.interp(s,u,cl[:,0]),np.interp(s,u,cl[:,1])],1); N1=c1+R(q-(C+(s*L)[:,None]*a),g); H1=cl[-1]+R(q-B,np.full(len(q),np.radians(-27)*k))*(1-.10*k)
    up=ss(((q-C)@a)/.10); Q=q+(N1-q)*up[:,None]; Q=Q+(H1-Q)*h[:,None]; D=np.zeros_like(P); D[:,:2]=Q-q; return D,1-(1-lam)*up*(1-h)
def PLu(P,t): # 角と耳は子どもが「ユニコーン」と見分ける印なので、体と同じ割合で縮めて最後まで残す（細くて溶け消えないよう中身を厚くする）。前足が溶けるぶん、胸は台へ伏せていく
    D,w=tip(P,[-.56,1.80,.03],[-.76,1.58,.10],t,.62,1.20,.35); d=HN[1]-HN[0]; u=np.clip((P-HN[0])@d/(d@d),-.1,1.2); rh=np.linalg.norm(P-(HN[0]+u[:,None]*d),axis=1); hn=ss((.050-rh)/.02)*ss((P[:,1]-1.99)/.03); er=ss((P[:,1]-1.99)/.03)*(1-hn)
    D[:,1]-=.135*ss((.12-P[:,0])/.55)*ss((t-.004)/.15); lg=ss((-.26-P[:,0])/.20)*ss((1.17-P[:,1])/.09); kl=float(ss((t-.01)/.42)); D[:,1]-=lg*.70*kl*np.maximum(P[:,1]+D[:,1]-.675,0) # 前脚は、ひざから台の雪へゆっくり沈む（先端から消すと、途中で切れた脚に見える）
    D2,w2=bow(P,t); D+=D2; return D,(w*w2*(1+.45*lg)*(1+1.1*ss(t/.45)*ss((-.05-P[:,0])/.35)*ss((P[:,1]-1.20)/.30)))*(1-.6*hn)*(1-.4*er)
def HDu(P): # 角と、左右の耳: (付け根, 重み, 細り, 縮み, 軸)
    d=HN[1]-HN[0]; L=np.linalg.norm(d); d=d/L; u=(P-HN[0])@d; rh=np.linalg.norm(P-(HN[0]+u[:,None]*d),axis=1); hn=ss((.052-rh)/.010)*ss((u-.010)/.030); o=[(HN[0],hn,.92,.92,d)]
    for b,s in (([-.478,1.990,.082],(P[:,2]>.044)),([-.532,1.990,-.052],(P[:,2]<-.018))): o.append((np.array(b),ss((P[:,1]-1.994)/.018)*ss((-.440-P[:,0])/.012)*s*(1-hn),.55,.97,np.array([0,1.,0])))
    return o
def bs(K,n=361): # 首の芯（native/sculpt.cpp の initSwan と同じ3次Bスプライン）
    K=np.asarray(K,float); m=len(K)-3; f=np.linspace(0,1,n)*m; i=np.minimum(f.astype(int),m-1); f=(f-i)[:,None]; return K[i]*((1-f)**3/6)+K[i+1]*((4-6*f**2+3*f**3)/6)+K[i+2]*((1+3*f+3*f**2-3*f**3)/6)+K[i+3]*(f**3/6)
SO=np.array([.03,.58]); SK0=bs([(-.10,.13),(-.24,.17),(-.385,.265),(-.450,.42),(-.395,.575),(-.290,.705),(-.228,.835),(-.262,.965),(-.355,.985),(-.425,.925),(-.48,.90)])+SO
SK1=bs([(-.10,.13),(-.23,.16),(-.345,.205),(-.420,.275),(-.385,.355),(-.265,.395),(-.150,.435),(-.170,.535),(-.275,.560),(-.350,.505),(-.405,.480)])+SO # 眠る白鳥: 首をたたみ、くちばしを胸の上に休める
SR=np.interp(np.linspace(0,1,361),np.linspace(0,1,8),[.14,.12,.09,.068,.057,.052,.050,.052])
def fold(P,t): # 首の太さと頭の形はそのまま、芯だけを低くたたむ。返り値=ずらす量, 首の割合, 首の重み
    k=float(ss((t-.03)/.52)); q=P[:,:2]; C=SK0+(SK1-SK0)*k; T0=np.gradient(SK0,axis=0); T1=np.gradient(C,axis=0); l0=np.linalg.norm(T0,axis=1); l1=np.linalg.norm(T1,axis=1); a=np.unwrap(np.arctan2(T1[:,1],T1[:,0]))-np.unwrap(np.arctan2(T0[:,1],T0[:,0])); e_=ss(np.linspace(0,1,84)); a[-84:]=a[-84:]*(1-e_)+e_*np.radians(6)*k # 芯は細かく刻む（粗いと、曲がりの外側で首の輪郭が折れ線になる）
    from scipy.spatial import cKDTree
    d,i=cKDTree(SK0).query(q); g=SK0[1:]-SK0[:-1]; i=np.clip(i,1,359); f=((q-SK0[i-1])*(SK0[i+1]-SK0[i-1])).sum(1)/((SK0[i+1]-SK0[i-1])**2).sum(1)*2-1+i; f=np.clip(f,0,360)/6; I=np.arange(361.)/6; ip=lambda A:np.interp(f,I,A)
    c0=np.stack([ip(SK0[:,0]),ip(SK0[:,1])],1); c1=np.stack([ip(C[:,0]),ip(C[:,1])],1); r=q-c0; g=ip(a); r1=np.stack([r[:,0]*np.cos(g)-r[:,1]*np.sin(g),r[:,0]*np.sin(g)+r[:,1]*np.cos(g)],1); d=np.hypot(np.linalg.norm(r,axis=1),P[:,2]*np.where(f<18,.6,1.))
    dh,_=sgd(q,np.array([-.425,.930])+SO,np.array([-.575,.885])+SO); m=ss(f/60/.22)*np.maximum(1-ss((d/ip(SR)-1.15)/.45),(f>50)*(1-ss((np.hypot(dh,P[:,2])-.075)/.03))); D=np.zeros_like(P); D[:,:2]=(c1+r1-q)*m[:,None]; return D,m,1-(1-ip(l1/l0))*m*(f<52)*.8
def PLs(P,t):
    D,m,w=fold(P,t); D2,w2=tip(P,[-.41,1.52,.0],[-.56,1.47,.0],t,.02,.50,.50); w2=w2*.4+.6; a_=np.array([-.39,1.52]); b_=np.array([-.50,1.49]); dh_,_=sgd(P[:,:2],a_,b_); w2=w2*(1+1.1*ss(t/.35)*(1-ss((np.hypot(dh_,P[:,2])-.045)/.05)))/1. # くちばしは針のように細らせず、短く丸くする。頭の丸みは最後まで保つ
    n=1-.84*ss((t-.10)/.90); e=P[:,1]-.93; y=np.where(e>0,.93+e*n+(1-n)*.05*(1-np.exp(-np.maximum(e,0)/.05)),P[:,1]); D[:,1]+=(y-P[:,1])*(1-m); D+=D2*m[:,None] # 翼は背へ沈む
    return D,w*w2*(1+1.3*ss(t/.45)*.8*ss((P[:,1]-.98)/.2)*(1-m))
def PLl(P,t): # 睡蓮は、葉→茎→花の順に溶ける: 葉が先に細り、茎が台へ沈んで花が降りてきて、花の形のまま台の上の水へ座る（茎だけが残る終わり方にしない）。縮めた分だけ中身も減らす（減らさないと詰まって太り、風船や座布団に見える）
    q=P[:,[0,2]]; rr=np.linalg.norm(q,axis=1)+1e-9; cut_=.24; yb=.665; low=1-ss((P[:,1]-(yb-.03))/.06); up=ss((P[:,1]-.36)/.08); c=.36*low*ss(t/.60); k=c*ss((rr-.07)/.16); r1=rr*(1-k)+.09*k
    an=np.arctan2(q[:,1],q[:,0]); R=(.84-(.50+.14*(1-ss((P[:,1]-.72)/.16)))*ss(t/.86))*(1-low)+(.84-.72*ss(t/.44))*low; R=np.maximum(R*(1+.10*np.sin(an*3+1.7)*ss(t/.2)*(1-ss(t/.6))),.115); sc=1-.20*ss((t-.20)/.60)*(1-low); s=.045; o=r1-(R-s); r2=np.where(o>0,R-s*np.exp(-np.maximum(o,0)/s),r1); m=up*ss((rr-.10)/.05); D=np.zeros_like(P); D[:,[0,2]]=((1+(r2/rr-1)*m)*sc-1)[:,None]*q
    a=.95*ss((t-.10)/.52); sy=1-.34*ss((t-.10)/.70); y=P[:,1]; e=np.maximum(y-cut_,0); y1=np.where(y<yb,np.minimum(y,cut_)+e*(1-a),cut_+(yb-cut_)*(1-a)+(y-yb)*sy); D[:,1]=y1-y; vy=(1-a)*low+sy*(1-low)
    return D,(1-m*(1-(1-k)**2*(1-ss((r1-(R-.045))/.07))*(1-.10*ss(t/.55))))*sc**2*vy*(1-.0*low)
def soft(p,d,R): # 厚みは半径Rでならす: 目のくぼみやあごの段で急に変わると、透けた氷が切り紙のような継ぎはぎに見える
    from scipy.spatial import cKDTree
    u,iv=np.unique(np.round(p/(R*.22)).astype(int),axis=0,return_inverse=True); iv=iv.ravel(); c=np.bincount(iv); q=np.stack([np.bincount(iv,p[:,k])/c for k in range(3)],1); v=np.bincount(iv,d)/c; t=cKDTree(q); dd,ii=t.query(p,k=48,distance_upper_bound=R*2,workers=4); w=np.exp(-.5*(np.minimum(dd,9)/(R*.62))**2)*(ii<len(q)); return ((np.r_[v,0][ii]*w).sum(1)/w.sum(1)).astype('f4')
def flat(n): # 目のくぼみの内張りは、溶ける前に「平らな円」へ開いておく（お椀のまま動かすと裏返って重なり、うつろな輪の目が残る）。陰の焼き込みも消す（溶ける前は目の玉で隠れている所）
    p=r[n+"@p"].astype("f8"); P1=p.copy()
    if n!='unicorn': return P1
    e=np.array(r['eyes@e']).reshape(-1,3); nn=r[n+'@n']; ao=r[n+'@o'].copy(); f=r[n+'@f'].copy()
    for k in (0,4):
        c,o,R=e[k],e[k+1],e[k+3][0]; q=p-c; h=q@o; g=q-h[:,None]*o; rh=np.linalg.norm(g,axis=1)+1e-9; m=(np.linalg.norm(q,axis=1)<R*1.35)&((-(nn*q).sum(1)>.1*np.linalg.norm(q,axis=1))|(ao<.35)); w=m*ss((.85*R-h)/(.3*R)); ao=ao+(.95-ao)*w; f=f*(1-w)
    import scipy.sparse as sp; from scipy.sparse.linalg import spsolve # まぶたごと、まわりの縁に張った石けん膜の形に張り直す（調和写像なので面は裏返らない）
    t=r[n+'@i'].reshape(-1,3); E=np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); E=np.vstack([E,E[:,::-1]]); A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(p),)*2).tocsr(); A.data[:]=1
    I=np.where(np.minimum(*[np.linalg.norm(p-(e[k]+e[k+1]*e[k+3][0]*.7),axis=1)/e[k+3][0] for k in (0,4)])<1.75)[0]; o_=np.ones(len(p),bool); o_[I]=False; J=np.where(o_)[0]; L=sp.diags(np.asarray(A[I].sum(1)).ravel())-A[I][:,I]; P1[I]=spsolve(L.tocsc(),A[I][:,J]@p[J]); T=r[n+'@t'].astype('f8').ravel().copy(); T[I]=spsolve(L.tocsc(),A[I][:,J]@T[J]); r[n+'@t']=T.astype('f4').reshape(r[n+'@t'].shape); cu=r[n+'@y'].copy(); cu[I]*=0; r[n+'@y']=cu; print('  目のまわりを張り直す頂点',len(I))
    r[n+'@o']=ao; r[n+'@f']=f; return P1
def beak(X,S): # くちばし: ならした形（細い所ほど芯へ寄って針になる）は使わず、太さを保ったまま短く丸くなる
    a=np.array([-.415,1.512,0.]); d=np.array([-.585,1.452,0.])-a; u=(X-a)@d/(d@d); r_=np.linalg.norm(X-(a+np.clip(u,0,1.2)[:,None]*d),axis=1); w=(ss((u+.15)/.35)*(1-ss((r_-.060)/.03)))[:,None]; q=a+u[:,None]*d; print('  くちばしの頂点',int((w>.5).sum()))
    return S*(1-w)+w*(a+(np.where(u>0,u-.42*u*ss(u/.9),u))[:,None]*d+(X-q)*(.97+.06*ss((u-.5)/.4))[:,None])
PL={'unicorn':PLu,'swan':PLs,'lily':PLl} # 頭と首（と翼）は氷を厚めに残し、頭でっかちのまま小さくなる
def one(n):
    P=Pack()
    p=r[n+'@p']; FP=flat(n); order,i=reorder(p,r[n+'@i']); nd,f_,tb,vx=build(p[order],np.asarray(i).reshape(-1,3),CF[n][0],np.array(CF[n][1]),*CF[n][2:],lab=tailL if n=='unicorn' else None)
    if n=='unicorn': # 像と台の切れ目は、足や尾の側面でなく平らな雪の上に置く（側面を切ると、台側の三角形だけ上を向いて光り、ギザギザの歯に見える）
        F0=np.asarray(i).reshape(-1,3); q0=p[order]; m0=(r[n+'@n'][order][:,1]<.975)&(q0[:,1]>CF[n][0]-.030)&(np.abs(q0[:,0]-.02)<1.0)&(np.abs(q0[:,2]-.03)<.50); c0=0
        for _ in range(12):
            a=nd[F0]; b=a.max(1); t=np.where((a.min(1)==0)&(b>0))[0]; j=a[t].argmax(1); v=F0[t]; g=np.repeat(v[np.arange(len(t)),j],3); v=v.ravel(); k=(nd[v]==0)&m0[v]
            if not k.any(): break
            v,u=np.unique(v[k],return_index=True); g=g[k][u]; nd[v]=nd[g]; f_[v]=f_[g]; c0+=len(v)
        print('  像の側へ入れた接地の頂点',c0)
    src,own,X_,T_,nd,f_=split(p[order],i,nd,f_,tb); tb[:,7]=0; o2,i=reorder(X_,T_); O0=order; order=O0[src[o2]]; own=O0[own[o2]]; X_=X_[o2]; nd=nd[o2]; f_=f_[o2]; dp=np.linalg.norm(X_-p[order],axis=1)>1e-6; FQ=np.where(dp[:,None],X_,FP[order]); du=own!=order; X_=X_.copy(); X_[du&(nd==0)]-=.0008*r[n+'@n'][order][du&(nd==0)]; P.quant(n+'.p',X_); P.index(n+'.i',i); S_=r[n+'@s'][order].astype('f8'); S_[du]=X_[du]; S_=soften(S_,np.asarray(i).reshape(-1,3),du) if du.any() else S_; S_[nd==0]=np.where(du[nd==0][:,None],X_[nd==0],r[n+'@s'][order][nd==0]); S_=beak(X_,S_) if n=='swan' else S_; P.quant(n+'.s',S_-X_,16); P.quant(n+'.c',r[n+'@c'][own],16)
    dd=soft(p,r[n+'@d'],.05 if n=='unicorn' else .03)[order]; kk=np.column_stack([r[n+'@o'][order],np.clip(r[n+'@f'][order],-.12,.12),r[n+'@y'][order]]).astype('f8'); NN=r[n+'@n'][order].astype('f8')
    from scipy.spatial import cKDTree # 足が離れたあとの台の跡: まわりの台の天面と同じ厚み・陰・向きにする（丸い皿の跡を残さない）
    q_=du&(nd==0); g_=(~du)&(nd==0)&(NN[:,1]>.9)&(kk[:,0]>.55)&(X_[:,1]>CF[n][0]-.06)
    if q_.any() and g_.sum()>50: _,j_=cKDTree(X_[g_]).query(X_[q_],k=24); dd[q_]=dd[g_][j_].mean(1); kk[q_]=kk[g_][j_].mean(1); NN[q_]=[0,1,0]; dq,_=cKDTree(X_[q_]).query(X_); w_=(ss((.075-dq)/.045)*(nd==0)*(X_[:,1]>CF[n][0]-.05))[:,None]; NN=NN*(1-w_)+np.array([0,1.,0])*w_; NN/=np.linalg.norm(NN,axis=1,keepdims=True); kk[:,1:]*=1-w_; print('  台の跡',int(q_.sum()))
    P.quant(n+'.d',dd[:,None],16); P.quant(n+'.t',r[n+'@t'][own][:,None],8); P.quant(n+'.k',kk,8); P.snorm(n+'.n',NN); P.raw(n+'.g',nd); P.quant(n+'.f',f_[:,None],8); P.raw(n+'.tb',tb); Q,N_,kx=poses(FQ,nd,tb,vx,CF[n][0],SC[n],K=6,f0=1.2 if n=='lily' else .42,fat=PL[n],hard=HDu if n=='unicorn' else None,nrm=r[n+'@n'][order].astype('f8'),aa=n!='lily',tris=np.asarray(i).reshape(-1,3)); P.raw(n+'.bp',branch_poses(X_,nd,tb,Q,kx,CF[n][0]).reshape(-1,6)); [P.quant(n+'.q%d'%k,np.round(Q[k][kx]*4096)/4096,16) for k in range(6)]; [P.raw(n+'.m%d'%k,(np.round(np.clip(N_[k][kx],-1,1)*[62,62,124,496,992,992][k])*[256,256,128,32,16,16][k]).astype('i2'),q=32767) for k in range(6)]; print(n,len(order),len(i)//3)
    return P.h,b''.join(P.b)
from multiprocessing import Pool
with Pool(3) as po:
    for h,b in po.map(one,['unicorn','swan','lily'],chunksize=1):
        while P.o%4: P.b.append(b'\0'); P.o+=1
        for k in h: h[k]['o']+=P.o
        P.h.update(h); P.b.append(b); P.o+=len(b)
P.raw('eyes',r['eyes@e'].astype('f4'))
P.write('assets/sculpt.bin')
