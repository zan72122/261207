"""姫の体：姿勢を付け、顔と手を細かく割り、肌理と血色を置く。目・まつげ・眉・産毛も実体で植える。"""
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
def posed(verbose=True):
    V=shape(); root=np.eye(4); yaw=Y(YAW); root[:3,:3]=yaw; r=Rig(V,root); pel=r.J['root'][0]; root[:3,3]=SEAT-yaw@pel; r.clear(); f=yaw@[0,0,1.]; l=yaw@[1.,0,0]
    # 背骨：左前（水の側）へ身を傾け、胸と首で起こす
    for k,m in {'root':X(6)@Z(-9)@Y(5),'spine05':X(4)@Z(-6),'spine04':X(3)@Z(-4)@Y(3),'spine03':X(4)@Z(-3)@Y(4),'spine02':X(4)@Z(-1)@Y(4),'spine01':X(2)@Z(1)@Y(2),'clavicle.L':Z(-7)@Y(-14),'shoulder01.L':Z(-4)@Y(-8),'clavicle.R':Z(1)@Y(6),'neck01':X(0)@Z(3)@Y(-3),'neck02':X(-2)@Z(4)@Y(-3),'neck03':X(-1)@Z(3)}.items(): r.set(k,m)
    # 頭：視線の先へ。ただし首で受け持つのは一部で、残りは目が動く
    E0=(eyeball(V,'l')[0]+eyeball(V,'r')[0])/2; P=r.world('neck03')[:3,:3]; Hw=(r.world('head')@np.append(E0,1))[:3]; g=nrm(GAZE-Hw); g2=nrm(g*[1,.62,1]+np.array([.10,0,.12])); z=g2; up=nrm(np.array([-.10,1,.02])); x=nrm(np.cross(up,z)); y=np.cross(z,x); r.set('head',P.T@np.stack([x,y,z],1))
    # 脚：横座り。腿は縁石に沿って左へ、すねは後ろ（姫の左）へ畳む
    for s,kn,an in (('R',SEAT+[-.36,-.03,.02],SEAT+[-.04,-.055,-.20]),('L',SEAT+[-.30,.035,.12],SEAT+[.06,-.005,-.12])):
        H=r.pos(f'upperleg01.{s}'); kn=np.array(kn); an=np.array(an); lu=np.linalg.norm(r.J[f'lowerleg01.{s}'][0]-r.J[f'upperleg01.{s}'][0]); kn=H+nrm(kn-H)*lu; q=r.limb([f'upperleg01.{s}',f'upperleg02.{s}'],[f'lowerleg01.{s}',f'lowerleg02.{s}'],f'foot.{s}',an,kn-(H+an)/2); r.set(f'foot.{s}',X(48))
    def arm(sd,wr,pole,**h): a=r.limb([f'upperarm01.{sd}',f'upperarm02.{sd}'],[f'lowerarm01.{sd}',f'lowerarm02.{sd}'],f'wrist.{sd}',wr,pole); t=r.hand(sd,**h); return a,t
    tip=np.array([FINGER[0],.0030,FINGER[1]]); wr=tip+np.array([.06,.150,-.06])
    for _ in range(8): # 左の人差し指の先が水に触れるまで手首を動かす
        a=arm('L',wr,(.95,.10,-.35),point=(-.42,-.84,.34),back=(.10,.42,.90),curl=[(10,10,10),(4,5,4),(12,34,20),(17,38,22),(18,38,22)],spread=[9,-3,0,2,5]); t=r.pos('finger2-3.L',1); wr=wr+(tip-t)*(1 if a[0][0]<1 else .5)
    # 右手は縁石（布ごし）について体を支える。布の高さに手の関節を沿わせる最適化（tools/lapfit.py）で値を求めた。手首の反りは約 59 度
    b=arm('R',np.array([.655,.186,-1.215]),(-.55,.0,-.75),point=(-.85,-.50,.32),back=(.15,1,.05),curl=[(-18,5,8),(-9,3,8),(-25,3,8),(-13,3,8),(6,9,8)],spread=[14,-5,-1,3,7])
    if verbose: print('左腕の伸び %.2f 指先'%a[0][0],np.round(r.pos('finger2-3.L',1),3),'右腕 %.2f'%b[0][0],'右手',np.round(r.pos('finger3-1.R'),3),'目',np.round(Hw,3))
    return V,r
def hairline(p):
    """生え際。正で髪が生える。p は目の中点を原点にした mm"""
    x,y,z=p.T; ax=np.abs(x); th=np.degrees(np.arctan2(ax,z+78)); yl=np.interp(th,[0,14,28,40,50,58,68,78,90,103,118,140,180],[61,62,59,51,38,24,6,-14,4,8,-34,-62,-70]); return y-yl
def soften(A,V,F,r,it=9):
    """手首の曲がりを前腕側へ分散させる：骨の影響の割合を、手首の近くだけ隣どうしで混ぜる"""
    e=np.concatenate([F[:,[k,(k+1)%4]] for k in range(4)]); e=np.concatenate([e,e[:,::-1]]); n=len(V); cnt=np.maximum(np.bincount(e[:,0],minlength=n),1); w=np.zeros(n)
    for s in 'LR': J=r.J[f'wrist.{s}'][0]; f=nrm(r.J[f'lowerarm01.{s}'][0]-J); c=J+f*.018; w=np.maximum(w,np.exp(-(np.linalg.norm(V-c,axis=1)/.050)**4))
    for _ in range(it): m=np.zeros_like(A); np.add.at(m,e[:,0],A[e[:,1]]); A=A+(m/cnt[:,None,None]-A)*(w*.75)[:,None,None]
    return A
def build():
    V,r=posed(); Vw,A=r.skin(); _,F,b,reg=base(); F=F[b]; A=soften(A,V,F,r); f,u,v,a,rg=compact(F,V,A[:,:3,:].reshape(-1,12),reg); np.savez(C_+'/coarse.npz',v=Vw[u],f=f,rest=v)
    ec={s:eyeball(V,s) for s in 'lr'}; E=(ec['l'][0]+ec['r'][0])/2; R=ec['l'][1]; Xv=np.concatenate([v,a,rg],1)
    for _ in range(3): Xv,f=catmull(Xv,f)
    I=tris(f); hands=[r.J[f'finger3-1.{s}'][0] for s in 'LR']
    def want(X):
        p=X[:,:3]; y=p[:,1]-E[1]; w=np.full(len(p),.0040); hd=y>-.115; fr=ss(.030,.075,p[:,2]-(E[2]-.075))*hd; w=np.where(y>-.26,.0022,w); w=np.where(hd,.0016-.00118*fr,w); w=np.where(((X[:,15]>.25)|(X[:,16]>.2))&hd,.00030,w); w=np.where((X[:,17]>.5)&hd,.0007,w)
        for h in hands: w=np.minimum(w,.00055+.0045*ss(.10,.24,np.linalg.norm(p-h,axis=1)))
        return w
    Xv,I=refine(Xv,I,want); P,Am,(lip,lid,ear,nail,inm)=Xv[:,:3],Xv[:,3:15].reshape(-1,3,4),Xv[:,15:20].T; N=vnormals(P,I); x,y,z=((P-E)*1e3).T; ax=np.abs(x); head=ss(-118,-95,y); front=ss(-55,-25,z)*head; print('肌 頂点',len(P),'三角形',len(I))
    # 瞼の縁：眼球の中心から見て、正面に最も近い点を方位ごとに拾う
    lids={}
    for s in 'lr':
        c=ec[s][0]; q=P-c; d=np.linalg.norm(q,axis=1); m=np.where((d<R*1.30)&(d>R*.93)&(q[:,2]>0))[0]; q=q[m]; th=np.arctan2(np.hypot(q[:,0],q[:,1]),q[:,2]); ph=np.arctan2(q[:,1],q[:,0]*(1 if s=='l' else -1)); nb=220; L=np.zeros((nb,3))
        for i in range(nb):
            a0=-np.pi+2*np.pi*(i+.5)/nb; w=np.abs((ph-a0+np.pi)%(2*np.pi)-np.pi)<.045; j=np.argmin(np.where(w,th,9)); L[i]=q[j]
        L=gf(L,2.2,axis=0,mode='wrap'); lids[s]=L+c   # 方位 -π..π、0=外側（耳側）
    g=lambda cx,cy,sx,sy:np.exp(-((ax-cx)/sx)**2-((y-cy)/sy)**2); lipm=ss(.40,.62,lip)*front; near=np.minimum(np.linalg.norm(P-ec['l'][0],axis=1),np.linalg.norm(P-ec['r'][0],axis=1))*1e3
    # ---- 彫り（mm）
    ds=.10*fb(P,1/.014,3,5)*front*(1-lipm); u_=x+1.4*fb(P,1/.006,2,11); lw=np.abs((u_/1.35)%1-.5)*2; lw2=np.abs((u_/.6+.3)%1-.5)*2; am=.5+.5*fb(P,1/.004,2,12); ds+=lipm*(-(1-ss(0,.55,lw))*.10*(.3+am)-(1-ss(0,.6,lw2))*.035*am); ds+=np.clip(lid,0,1)*front*(-.022*(1-ss(0,.5,np.abs((y/.9+.5*fb(P,1/.005,2,15))%1-.5)*2)))
    for s in 'LR': # 鎖骨・胸鎖乳突筋
        c0,c1=r.J[f'clavicle.{s}']; sx=np.sign(c1[0]); a0=np.array([sx*.017,c0[1]-.004]); a1=np.array([c1[0]*.97,c1[1]+.012]); q=P[:,:2]; e=a1-a0; t=((q-a0)@e)/(e@e); yl=a0[1]+e[1]*t-.006*np.sin(np.clip(t,0,1)*np.pi*1.6); dy=(P[:,1]-yl)*1e3; w=ss(-.06,.10,t)*(1-ss(.72,1.02,t))*ss(.1,.55,N[:,2])*(1-head); ds+=w*(2.6*np.exp(-(dy/4.8)**2)-2.6*np.exp(-((dy-12)/8)**2)-1.1*np.exp(-((dy+11)/7)**2)); e0=np.array([sx*.058,E[1]-.055]); e1=np.array([sx*.013,a0[1]+.004]); e=e1-e0; t=((q-e0)@e)/(e@e); dl=np.abs((q[:,0]-e0[0])*e[1]-(q[:,1]-e0[1])*e[0])/np.linalg.norm(e)*1e3; ds+=1.6*np.exp(-(dl/5.5)**2)*ss(.15,.55,t)*(1-ss(.96,1.06,t))*ss(0,.4,N[:,2])
    red=np.zeros(len(P))
    for s in 'LR': # 手の甲の腱・拳・関節の皺・爪の溝
        J=lambda n,e=0:r.J[f'{n}.{s}'][e]; Wr=J('wrist'); h=np.where(np.linalg.norm(P-J('finger3-1'),axis=1)<.13)[0]; p,n=P[h],N[h]; n0=nrm(np.cross(J('finger2-1')-Wr,J('finger5-1')-Wr)); nw=nail[h]>.6; n0=n0*(np.sign((n[nw]@n0).mean()) if nw.any() else 1); dor=ss(.1,.55,n@n0); D=np.zeros(len(h)); kr=np.zeros(len(h)); fl=lambda v:v-(v@n0)[...,None]*n0
        for q in range(1,6):
            k=J(f'finger{q}-1')
            if q>1:
                a_=Wr+(k-Wr)*.1; e=fl(k-a_); w_=fl(p-a_); t=(w_@e)/(e@e); la=np.linalg.norm(w_-t[:,None]*e,axis=1); D+=.55*np.exp(-(la/.0021)**2)*dor*ss(.1,.55,t)*(1-ss(.9,1.04,t)); rr=np.linalg.norm(fl(p-k),axis=1); D+=.8*np.exp(-(rr/.0064)**2)*dor; kr+=.7*np.exp(-(rr/.0075)**2)*dor
                if q<5: mid=(k+J(f'finger{q+1}-1'))/2; D-=.6*np.exp(-(np.linalg.norm(fl(p-mid),axis=1)/.0065)**2)*dor
            for e_,am_,of in ((2,1.,(-3.2,-1.7,-.4,1.,2.4)),(3,.7,(-1.5,-.3,1.))):
                j=J(f'finger{q}-{e_}'); t_=nrm(J(f'finger{q}-{e_}',1)-j); X_=(p-j)@t_*1e3; la=np.linalg.norm(fl(p-j)-((p-j)@t_)[:,None]*fl(t_),axis=1); win=np.exp(-(la/.0066)**4)*dor; wob=.5*fb(p,1/.004,2,40+q); D+=win*(.32*am_*np.exp(-(X_/4.6)**2)-.17*am_*sum(np.exp(-((X_-o-wob)/.42)**2) for o in of)); kr+=am_*np.exp(-(X_/5.)**2)*win
        D+=-.18*np.exp(-((nail[h]-.34)/.16)**2)+.10*ss(.5,.8,nail[h]); ds[h]+=D; red[h]=np.clip(kr,0,1.2)
    P=P+N*(ds*1e-3)[:,None]
    # 唇を閉じる：上唇の下面と下唇の上面の向かい合う点を探し、隙間の半分ずつ寄せる（笑みで口の端が開いて黒い線になるのを防ぐ）
    lz=(lip>.35)&(head>.5)&(z>-60); up_,lo_=np.where(lz&(N[:,1]<-.15))[0],np.where(lz&(N[:,1]>.15))[0]; mv=np.zeros_like(P); gap=[]
    for a_,b_ in ((up_,lo_),(lo_,up_)):
        q=P[b_]; d,j=KD(P[a_]*[1,.35,1]).query(q*[1,.35,1]); v=P[a_[j]]-q; dy=v[:,1]*(1 if b_ is up_ else -1)*-1; face=(np.hypot(v[:,0],v[:,2])<.0007)&(np.abs(v[:,1])<.0028)&(dy>-.0002); w=face*ss(.0028,.0018,np.abs(v[:,1])); mv[b_,1]=v[:,1]*.5*w+np.sign(v[:,1])*.00006*w; gap.append((int(face.sum()),float(np.abs(v[face,1]).max()*1e3) if face.any() else 0))
    P=P+mv; print('唇の隙間（点の数, 最大 mm）',gap)
    # ---- 色
    n1,n2,n3=fb(P,1/.020,3,21),fb(P,1/.0042,3,22),fb(P,1/.0016,2,23); L=.838+.010*n1+.012*n2+.010*n3; C=.049+.006*n1+.006*n2+.005*n3; H=47+4*n1-4*n2
    def tint(w,dL,dC,th):
        nonlocal L,C,H; L=L+dL*w; C=C+dC*w; H=H+(th-H)*np.clip(w,0,1)*.8
    tint(g(30,-13,17,6.5)*front,.050,-.016,55); tint(g(35,-29,19,14)*front,-.022,.030,22); tint(g(24,-25,13,10)*front,-.008,.010,26); tint(g(0,-42,10,8)*front,-.028,.024,26); tint(ss(.4,.8,ear)*head,-.03,.034,26); tint(g(0,-96,13,8)*front,-.012,.014,30); tint((1-ss(15,26,near))*front,-.026,.012,24); tint(np.clip(lid,0,1)*front,-.040,.022,20); tint(g(0,-52,24,7)*front*.5,0,.008,36)
    for s in 'lr':
        d=KD(lids[s]).query(P)[0]*1e3; up=P[:,1]>ec[s][0][1]; tint(np.exp(-(d/1.25)**2)*front*up,-.36,.0,36); tint(np.exp(-(d/2.8)**2)*front*up,-.05,.014,30); tint(np.exp(-(d/.6)**2)*front*~up,-.07,.022,24)
    inner=ss(.55,1.,lip); lc=np.stack([.690-.055*inner+.02*n2,.098+.024*inner+.008*n1,15+4*n1],1)
    for s in 'LR':
        for q in range(1,6):
            for e_,w,rr in (('3',1,.010),('2',0,.008),('1',0,.010)): tint(np.exp(-(np.linalg.norm(P-r.J[f'finger{q}-{e_}.{s}'][w],axis=1)/rr)**2)*.7,-.018,.022,26)
    sc=ss(1,7,hairline(np.stack([x,y,z],1)))*head*(ear<.2); tint(sc,-.20,.030,48)
    tint(red,-.018,.018,24); nm=ss(.45,.62,nail)*(1-head); tint(np.exp(-((nail-.34)/.14)**2)*(1-head),-.04,.02,26); tint(nm,.02,.030,12)
    col=oklch(np.clip(L,.2,.93),np.clip(C,.012,.2),H)*(1-lipm[:,None])+oklch(*lc.T)*lipm[:,None]; mo=ss(.3,.7,inm)*(1-lipm)*head; col=col*(1-mo[:,None])+oklch(.42,.10,20)*mo[:,None]
    aux=np.clip(1-front*.9+lipm*.9+nm,0,1)+np.clip(lipm+nm,0,1)   # 毛穴の弱い所ほど 1。唇と爪は 2（艶を強める）
    N=vnormals(P,I); Pw=np.einsum('nij,nj->ni',Am[:,:,:3],P)+Am[:,:,3]; Nw=vnormals(Pw,I); write_mesh('body.msh',Pw,I,Nw,col,aux)
    H4=r.world('head'); tr=lambda q:np.asarray(q)@H4[:3,:3].T+H4[:3,3]; fm=y>-160; k=np.full(len(P),-1); k[fm]=np.arange(fm.sum()); fI=k[I]; fI=fI[(fI>=0).all(1)]
    np.savez(C_+'/head.npz',P=P[fm],N=N[fm],I=fI,lip=lipm[fm],lid=lid[fm],ear=ear[fm],E=E,H=H4,R=R,cl=ec['l'][0],cr=ec['r'][0],lidl=lids['l'],lidr=lids['r']); np.savez(C_+'/joints.npz',**{k.replace('.','_'):np.stack([r.pos(k),r.pos(k,1)]) for k in r.J}); eyes(ec,R,H4,lids)
# ---- 目
def eyes(ec,R,H4,lids):
    ri=.00605*R/.0147*1.03; tl=np.arcsin(ri*1.03/R); pup=.0021; parts={k:[] for k in ('sclera','iris','cornea')}; na=512
    def polar(nr,fz):
        a=np.arange(na)*2*np.pi/na; A,S=np.meshgrid(a,np.linspace(0,1,nr),indexing='ij'); p,c=fz(A,S); return p.reshape(-1,3),grid_faces(na,nr,True),c.reshape(-1,3)
    def scl(A,S):
        th=tl*.97+(np.pi*.75-tl)*S**1.3; p=np.stack([np.sin(th)*np.cos(A),np.sin(th)*np.sin(A),np.cos(th)],-1)*R*.998; d=(th-tl)*R*1e3; q=np.stack([np.cos(A)*d,np.sin(A)*d,0*d],-1); v=np.zeros_like(d)
        for f,w,sd in ((.9,.045,1),(1.7,.035,2)): t=np.abs(fb(np.stack([np.cos(A)*3,np.sin(A)*3,d*.22],-1),f*1.4,3,sd)); v=np.maximum(v,np.exp(-(t/w)**2)*ss(1.2,6,d)*.8)
        lim=np.exp(-(np.maximum(d,0)/.55)**1.5); L=.915-.03*ss(2,9,d)-.10*v-.36*lim; C=.012+.02*ss(1.5,8,d)+.06*v+.012*lim; h=np.where(lim>.3,225,60*(1-v)+22*v); return p,oklch(L,C,h)
    zl=R*np.cos(tl)
    def iri(A,S):
        rr=pup+(ri*1.03-pup)*S; q=S; f=0; tw=A+.05*np.sin(q*5)
        for n,a_,sd in ((70,.5,1),(140,.32,2),(280,.2,3)): t=np.stack([np.cos(tw)*n/6.283,np.sin(tw)*n/6.283,q*2.2+sd],-1); f=f+a_*(1-np.abs(fb(t,1.,2,sd))*2.2)
        cz=.30; ring=np.exp(-((q-cz)/.05)**2); cr=ss(.10,.42,fb(np.stack([np.cos(tw)*4.4,np.sin(tw)*4.4,q*3.4],-1),1.,2,8))*ss(.3,.42,q)*(1-ss(.68,.82,q)); z=zl-.0006+.00022*np.sin(q*np.pi)+.00016*(f-.5)*ss(0,.1,q)+.00016*ring-.0002*cr
        w=np.clip(f,0,1); inn=1-ss(cz-.08,cz+.16,q); L=.52+.24*w-.14*cr+.05*ring; o=oklch(np.clip(L,.2,.9),.058+.012*(1-w),205-18*w); o=o*(1-inn[...,None])+oklch(np.clip(L*.92,.2,.9),.070,78)*inn[...,None]; lim=ss(.78,1.,q+.04*(f-.5))[...,None]*.88; o=o*(1-lim)+oklch(.27,.045,245)*lim; o=o*(1-.8*(1-ss(0,.05,q)))[...,None]; return np.stack([rr*np.cos(A),rr*np.sin(A),z],-1),o
    def pp(A,S): rr=pup*1.2*S; return np.stack([rr*np.cos(A),rr*np.sin(A),0*rr+zl-.0009],-1),np.broadcast_to(oklch(.12,.02,300),A.shape+(3,))
    # 角膜：強膜の外に薄い膜として全体を包む（前だけ膨らむ）。中は前房水
    Rc=R*.62; z0=R*1.004*np.cos(tl*1.02)-np.sqrt(Rc**2-(R*1.004*np.sin(tl*1.02))**2)
    def cor(A,S):
        th=np.pi*.62*S; o=R*1.004; p1=np.stack([np.sin(th)*np.cos(A),np.sin(th)*np.sin(A),np.cos(th)],-1); rho=np.sin(th)*o; zc=z0+np.sqrt(np.maximum(Rc**2-rho**2,0)); zs=np.cos(th)*o; k=ss(tl*1.22,tl*.86,th); zz=np.where(th<tl*1.3,zs+(np.maximum(zc,zs)-zs)*k,zs); return np.stack([rho*np.cos(A),rho*np.sin(A),zz],-1),np.ones(A.shape+(3,))
    H=H4[:3,:3]; g=EYES
    for s in 'lr':
        c=ec[s][0]; cw=H@c+H4[:3,3]; z=nrm(H.T@nrm(g-cw)); z=nrm(z); x=nrm(np.cross([0,1,0],z)); y=np.cross(z,x); M=H@np.stack([x,y,z],1); print('視線',s,np.round(z,3))
        lw=(lids[s]@H.T+H4[:3,3]-cw)@M; nb=len(lw); az=-np.pi+2*np.pi*(np.arange(nb)+.5)/nb; U=lw[(az>.12)&(az<np.pi-.12)]; D_=lw[(az<-.12)&(az>.12-np.pi)]   # 瞼の縁（視線の座標）
        for n,(nr,fz) in dict(sclera=(120,scl),iris=(110,iri),cornea=(160,cor)).items():
            p,i,cc=polar(nr,fz)
            if n!='cornea': # 上瞼と睫毛が落とす柔らかな影（青紫へ）
                k=KD(U[:,:2]); d,j=k.query(p[:,:2]); d=np.where(p[:,1]>U[j,1],0,d)*1e3; w=.52*np.exp(-(d/2.3)**1.6)+.20*np.exp(-(KD(D_[:,:2]).query(p[:,:2])[0]*1e3/.9)**2); cc=cc*(1-w[:,None]*np.array([1.,.97,.80]))
            parts[n].append((p@M.T+cw,i,cc))
        q=lids[s][0]*.5+lids[s][-1]*.5; sx=1 if s=='l' else -1; a_,b_=np.meshgrid(np.linspace(0,np.pi,24),np.linspace(0,2*np.pi,33),indexing='ij'); B=np.stack([np.sin(a_)*np.cos(b_)*2.7,np.cos(a_)*1.7,np.sin(a_)*np.sin(b_)*2.0],-1)*1e-3+q+np.array([-sx*.0004,-.0006,-.0030]); B=B.reshape(-1,3)@H.T+H4[:3,3]; parts['sclera'].append((B,grid_faces(24,33,False),np.broadcast_to(oklch(.75,.080,24),B.shape)))   # 目頭の肉
        p,i,cc=polar(4,pp); parts['iris'].append((p@M.T+cw,i,cc))
    for n,l in parts.items(): P,I=merge([(a,b) for a,b,_ in l]); N=vnormals(P,I); ctr=np.repeat([(H@ec[s][0]+H4[:3,3]) for s in 'lr'],len(P)//2,0) if n!='iris' else None; 
    for n,l in parts.items():
        P,I=merge([(a,b) for a,b,_ in l]); C=np.concatenate([c for *_,c in l]); fw=H@np.array([0,0,1.]); a=P[I]; nn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]); k=len(l[0][1]); I=I if (nn[:k//4]@fw).sum()>0 or n!='iris' and np.einsum('ij,ij->',nn[:k],a[:k,0]-(H@ec['l'][0]+H4[:3,3]))>0 else I[:,[0,2,1]]; write_mesh(f'eye_{n}.msh',P,I,vnormals(P,I),C)
    np.savez(C_+'/eyes.npz',cl=H@ec['l'][0]+H4[:3,3],cr=H@ec['r'][0]+H4[:3,3],R=R)
if __name__=='__main__': build()
