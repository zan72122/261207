"""彫刻3体（形・なめらか版・中軸・厚み・AO・曲率）を量子化して1ファイルに"""
from pack import *
from melt_tree import build,poses,branch_poses,ss
r=load_raw(); P=Pack(); no=lambda x,y,z:False
CF={'unicorn':(.675,(.35,.86,0),.10,.072,lambda x,y,z:x<-.02 and y>1.05,lambda x,y,z:x>.90 or (x<-.10 and y<1.02) or (y<.80 and x>.45)),'swan':(.622,(.02,.86,0),.10,.0,lambda x,y,z:True,no),'lily':(.24,(0,.40,0),.05,.075,no,no)}
# 溶け姿: 物理どおりだと細い首から先に消えて「首が取れた」形に見えるので、形をたもったまま全体が丸く小さくなり、最後に台の上の丸い粒になる順番にする。s=縮み, sig=丸め, vol=残す体積（縮んだ体積に対する割合）
def sch(s1,s2,g0,g1,g2,y0,dn,nk=.72): return lambda t:(lambda s:dict(drop=dn*ss((t-.05)/.40),sy=s,sx=s,sz=s,sig=g0+g1*t+g2*ss((t-.45)/.55),vol=(1+.12*ss((t-.5)/.5))*s**3,neck=(y0,1-nk*ss((t-.38)/.56))))(1-s1*ss(t/.7)-s2*ss((t-.4)/.6))
early=lambda f,k:(lambda t:f(t*k)) # 後半（t>k）の「顔が消えて胴だけになる」姿は使わない。顔のある姿のまま、実行時に全体を小さくする（native/sim.cpp の FIN）
SC={'unicorn':sch(.24,.24,.012,.012,.020,1.12,.12,.50),'swan':sch(.18,.20,.011,.014,.040,.93,.0)}
SC['lily']=sch(.14,.24,.008,.014,.046,.62,.0)
def tip(P,a,b,t,t0,t1,c1=.90): # aからbへ向かう出っぱり（鼻づら・くちばし）は、細くせずに短く縮めて頭の丸みへ（細らせると芯だけ針のように残る）。返り値=ずらす量, 重み
    a=np.array(a);d=np.array(b)-a; u=np.clip((P-a)@d/(d@d),0,1.4); r=np.linalg.norm(P-(a+u[:,None]*d),axis=1); c=c1*ss((t-t0)/(t1-t0))*(1-ss((r-.13)/.07)); return -(c*u)[:,None]*d,1-c*ss(u/.3)
TK={'unicorn':.62,'swan':.62,'lily':.44}
HN=(np.array([-.640,1.985,.052]),np.array([-.812,2.206,.146])) # 角の付け根と先
def PLu(P,t): # 角と耳は子どもが「ユニコーン」と見分ける印なので、体と同じ割合で縮めて最後まで残す（細くて溶け消えないよう中身を厚くする）。前足が溶けるぶん、胸は台へ伏せていく
    D,w=tip(P,[-.56,1.80,.03],[-.76,1.58,.10],t,.40,1.10,.45); d=HN[1]-HN[0]; u=np.clip((P-HN[0])@d/(d@d),-.1,1.2); rh=np.linalg.norm(P-(HN[0]+u[:,None]*d),axis=1); hn=ss((.050-rh)/.02)*ss((P[:,1]-1.99)/.03); er=ss((P[:,1]-1.99)/.03)*(1-hn)
    D[:,1]-=.135*ss((.12-P[:,0])/.55)*ss((t-.004)/.15); return D,(w*(1+1.1*ss(t/.45)*ss((-.05-P[:,0])/.35)*ss((P[:,1]-1.20)/.30)))*(1-.6*hn)*(1-.4*er)
def HDu(P): # 角と、左右の耳: (付け根, 重み, 細り, 縮み, 軸)
    d=HN[1]-HN[0]; L=np.linalg.norm(d); d=d/L; u=(P-HN[0])@d; rh=np.linalg.norm(P-(HN[0]+u[:,None]*d),axis=1); hn=ss((.052-rh)/.010)*ss((u-.010)/.030); o=[(HN[0],hn,.30,.42,d)]
    for b,s in (([-.478,1.990,.082],(P[:,2]>.044)),([-.532,1.990,-.052],(P[:,2]<-.018))): o.append((np.array(b),ss((P[:,1]-1.994)/.018)*ss((-.440-P[:,0])/.012)*s*(1-hn),.20,.40,np.array([0,1.,0])))
    return o
def PLs(P,t): D,w=tip(P,[-.41,1.52,.0],[-.56,1.47,.0],t,.20,1.2,.45); return D,w*(1+1.3*ss(t/.45)*np.maximum(ss((-.10-P[:,0])/.15)*ss((P[:,1]-.95)/.15),.8*ss((P[:,1]-.98)/.2)*(P[:,0]>-.10)))
def PLl(P,t): # 花びらは薄い板のまま細らせると破片になるので、中心へ引っこめながら厚みを増し、最後は丸いつぼみの形にする（下のがく＝葉は先に、上の杯はゆっくり）
    q=P[:,[0,2]]; rr=np.linalg.norm(q,axis=1)+1e-9; low=1-ss((P[:,1]-.66)/.10); c=low*.80*ss((t-.04)/.42)+(1-low)*.42*ss((t-.10)/.75); k=c*ss((rr-.07)/.16); D=np.zeros_like(P); D[:,[0,2]]=-(k*(1-.09/np.maximum(rr,.09)))[:,None]*q; D[:,1]=low*ss((rr-.10)/.25)*(.66-P[:,1])*.35*ss(t/.5)
    return D,1+(1.5+.9*low)*ss(t/.40)*ss((rr-.08)/.14)*ss((P[:,1]-.36)/.08)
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
PL={'unicorn':PLu,'swan':PLs,'lily':PLl} # 頭と首（と翼）は氷を厚めに残し、頭でっかちのまま小さくなる
for n in ['unicorn','swan','lily']:
    p=r[n+'@p']; FP=flat(n); order,i=reorder(p,r[n+'@i']); P.quant(n+'.p',p[order]); P.index(n+'.i',i); P.snorm(n+'.n',r[n+'@n'][order]); P.quant(n+'.s',r[n+'@s'][order]-p[order],8 if 0 else 16); P.quant(n+'.c',r[n+'@c'][order],16)
    P.quant(n+'.d',soft(p,r[n+'@d'],.05 if n=='unicorn' else .03)[order][:,None],16); P.quant(n+'.t',r[n+'@t'][order][:,None],8); P.quant(n+'.k',np.column_stack([r[n+'@o'][order],np.clip(r[n+'@f'][order],-.12,.12),r[n+'@y'][order]]),8); nd,f_,tb,vx=build(p[order],np.asarray(i).reshape(-1,3),CF[n][0],np.array(CF[n][1]),*CF[n][2:]); P.raw(n+'.g',nd); P.quant(n+'.f',f_[:,None],8); P.raw(n+'.tb',tb); Q,N_,kx=poses(FP[order],nd,tb,vx,CF[n][0],early(SC[n],TK[n]),K=6,fat=(lambda P,t,f=PL[n],k=TK[n]:f(P,t*k)),hard=HDu if n=='unicorn' else None,nrm=r[n+'@n'][order].astype('f8'),tris=np.asarray(i).reshape(-1,3)); P.raw(n+'.bp',branch_poses(p[order],nd,tb,Q,kx,CF[n][0]).reshape(-1,6)); [P.quant(n+'.q%d'%k,np.round(Q[k][kx]*4096)/4096,16) for k in range(6)]; [P.raw(n+'.m%d'%k,(np.round(np.clip(N_[k][kx],-1,1)*62)*2).astype('i1'),q=127) for k in range(6)]; print(n,len(order),len(i)//3)
P.raw('eyes',r['eyes@e'].astype('f4'))
P.write('assets/sculpt.bin')
