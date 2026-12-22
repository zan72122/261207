"""彫刻3体（形・なめらか版・中軸・厚み・AO・曲率）を量子化して1ファイルに"""
from pack import *
from melt_tree import build,poses,branch_poses,ss
r=load_raw(); P=Pack(); no=lambda x,y,z:False
CF={'unicorn':(.675,(.35,.86,0),.10,.072,lambda x,y,z:x<-.02 and y>1.05,lambda x,y,z:(y>1.965 and x<-.42) or x>.90 or (x<-.10 and y<1.02) or (y<.80 and x>.45)),'swan':(.622,(.02,.86,0),.10,.0,lambda x,y,z:True,no),'lily':(.24,(0,.40,0),.05,.075,no,no)}
# 溶け姿: 物理どおりだと細い首から先に消えて「首が取れた」形に見えるので、形をたもったまま全体が丸く小さくなり、最後に台の上の丸い粒になる順番にする。s=縮み, sig=丸め, vol=残す体積（縮んだ体積に対する割合）
def sch(s1,s2,g0,g1,g2,y0,dn): return lambda t:(lambda s:dict(drop=dn*ss((t-.05)/.40),sy=s,sx=s,sz=s,sig=g0+g1*t+g2*ss((t-.45)/.55),vol=(1+.12*ss((t-.5)/.5))*s**3,neck=(y0,1-.72*ss((t-.38)/.56))))(1-s1*ss(t/.7)-s2*ss((t-.4)/.6))
SC={'unicorn':sch(.20,.22,.013,.020,.045,1.12,.13),'swan':sch(.18,.20,.011,.014,.040,.93,.0)}
SC['lily']=sch(.14,.24,.008,.014,.046,.62,.0)
def tip(P,a,b,t,t0,t1,c1=.90): # aからbへ向かう出っぱり（鼻づら・くちばし）は、細くせずに短く縮めて頭の丸みへ（細らせると芯だけ針のように残る）。返り値=ずらす量, 重み
    a=np.array(a);d=np.array(b)-a; u=np.clip((P-a)@d/(d@d),0,1.4); r=np.linalg.norm(P-(a+u[:,None]*d),axis=1); c=c1*ss((t-t0)/(t1-t0))*(1-ss((r-.13)/.07)); return -(c*u)[:,None]*d,1-c*ss(u/.3)
def PLu(P,t): D,w=tip(P,[-.56,1.80,.03],[-.76,1.58,.10],t,.16,.60); return D,w*(1+.9*ss(t/.45)*ss((-.05-P[:,0])/.35)*ss((P[:,1]-1.20)/.30))
def PLs(P,t): D,w=tip(P,[-.41,1.52,.0],[-.56,1.47,.0],t,.12,.50); return D,w*(1+1.3*ss(t/.45)*np.maximum(ss((-.10-P[:,0])/.15)*ss((P[:,1]-.95)/.15),.8*ss((P[:,1]-.98)/.2)*(P[:,0]>-.10)))
def PLl(P,t): # 花びらは薄い板のまま細らせると破片になるので、中心へ引っこめながら厚みを増し、最後は丸いつぼみの形にする（下のがく＝葉は先に、上の杯はゆっくり）
    q=P[:,[0,2]]; rr=np.linalg.norm(q,axis=1)+1e-9; low=1-ss((P[:,1]-.66)/.10); c=low*.80*ss((t-.04)/.42)+(1-low)*.42*ss((t-.10)/.75); k=c*ss((rr-.07)/.16); D=np.zeros_like(P); D[:,[0,2]]=-(k*(1-.09/np.maximum(rr,.09)))[:,None]*q; D[:,1]=low*ss((rr-.10)/.25)*(.66-P[:,1])*.35*ss(t/.5)
    return D,1+(1.5+.9*low)*ss(t/.40)*ss((rr-.08)/.14)*ss((P[:,1]-.36)/.08)
PL={'unicorn':PLu,'swan':PLs,'lily':PLl} # 頭と首（と翼）は氷を厚めに残し、頭でっかちのまま小さくなる
for n in ['unicorn','swan','lily']:
    p=r[n+'@p']; order,i=reorder(p,r[n+'@i']); P.quant(n+'.p',p[order]); P.index(n+'.i',i); P.snorm(n+'.n',r[n+'@n'][order]); P.quant(n+'.s',r[n+'@s'][order]-p[order],8 if 0 else 16); P.quant(n+'.c',r[n+'@c'][order],16)
    P.quant(n+'.d',r[n+'@d'][order][:,None],8 if 0 else 16); P.quant(n+'.t',r[n+'@t'][order][:,None],8); P.quant(n+'.k',np.column_stack([r[n+'@o'][order],np.clip(r[n+'@f'][order],-.12,.12),r[n+'@y'][order]]),8); nd,f_,tb,vx=build(p[order],np.asarray(i).reshape(-1,3),CF[n][0],np.array(CF[n][1]),*CF[n][2:]); P.raw(n+'.g',nd); P.quant(n+'.f',f_[:,None],8); P.raw(n+'.tb',tb); Q,N_,kx=poses(p[order],nd,tb,vx,CF[n][0],SC[n],K=6,fat=PL.get(n),tris=np.asarray(i).reshape(-1,3)); P.raw(n+'.bp',branch_poses(p[order],nd,tb,Q,kx,CF[n][0]).reshape(-1,6)); [P.quant(n+'.q%d'%k,np.round(Q[k][kx]*4096)/4096,16) for k in range(6)]; [P.raw(n+'.m%d'%k,(np.round(np.clip(N_[k][kx],-1,1)*62)*2).astype('i1'),q=127) for k in range(6)]; print(n,len(order),len(i)//3)
P.raw('eyes',r['eyes@e'].astype('f4'))
P.write('assets/sculpt.bin')
