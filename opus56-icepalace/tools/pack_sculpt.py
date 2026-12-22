"""彫刻3体（形・なめらか版・中軸・厚み・AO・曲率）を量子化して1ファイルに"""
from pack import *
from melt_tree import build,poses,branch_poses,ss
r=load_raw(); P=Pack(); no=lambda x,y,z:False
CF={'unicorn':(.675,(.35,.86,0),.10,.072,lambda x,y,z:x<-.02 and y>1.05,lambda x,y,z:(y>1.965 and x<-.42) or x>.90 or (x<-.10 and y<1.02) or (y<.80 and x>.45)),'swan':(.622,(.02,.86,0),.10,.075,lambda x,y,z:(x<-.12 and y>.8) or y<.70,lambda x,y,z:x>-.10 and y>.98),'lily':(.24,(0,.40,0),.05,.075,no,no)}
SC={'unicorn':lambda t:dict(drop=ss(t/.45),sy=1-.30*ss((t-.25)/.75),sx=1-.22*ss((t-.2)/.8),sz=1+.10*ss((t-.3)/.7),sig=.018+.105*t,vol=1-.52*t)}
SC['swan']=lambda t:dict(drop=ss(t/.45),sy=1-.35*ss((t-.25)/.75),sx=1-.12*ss((t-.2)/.8),sz=1+.05*ss((t-.3)/.7),sig=.014+.085*t,vol=1-.52*t); SC['lily']=lambda t:dict(drop=0,sy=1-.35*ss((t-.25)/.75),sx=1.,sz=1.,sig=.010+.05*t,vol=1-.45*t)
PL={'unicorn':(np.array([-.535,1.83,.035]),.095,lambda P:(P[:,0]<-.46)&(P[:,1]>1.45),.13,np.array([-.27,1.66,.0]),.30),'swan':(np.array([-.395,1.525,.0]),.058,lambda P:(P[:,0]<-.37)&(P[:,1]>1.42),.13,np.array([-.29,1.43,.0]),.34)} # 頭は丸くなりながら首へ沈む（鼻づら・くちばしが糸のように残らない）
for n in ['unicorn','swan','lily']:
    p=r[n+'@p']; order,i=reorder(p,r[n+'@i']); P.quant(n+'.p',p[order]); P.index(n+'.i',i); P.snorm(n+'.n',r[n+'@n'][order]); P.quant(n+'.s',r[n+'@s'][order]-p[order],8 if 0 else 16); P.quant(n+'.c',r[n+'@c'][order],16)
    P.quant(n+'.d',r[n+'@d'][order][:,None],8 if 0 else 16); P.quant(n+'.t',r[n+'@t'][order][:,None],8); P.quant(n+'.k',np.column_stack([r[n+'@o'][order],np.clip(r[n+'@f'][order],-.12,.12),r[n+'@y'][order]]),8); nd,f_,tb,vx=build(p[order],np.asarray(i).reshape(-1,3),CF[n][0],np.array(CF[n][1]),*CF[n][2:]); P.raw(n+'.g',nd); P.quant(n+'.f',f_[:,None],8); P.raw(n+'.tb',tb); Q,N_,kx=poses(p[order],nd,tb,vx,CF[n][0],SC[n],K=6,pull=PL.get(n),tris=np.asarray(i).reshape(-1,3)); P.raw(n+'.bp',branch_poses(p[order],nd,tb,Q,kx,CF[n][0]).reshape(-1,6)); [P.quant(n+'.q%d'%k,np.round(Q[k][kx]*4096)/4096,16) for k in range(6)]; [P.raw(n+'.m%d'%k,(np.round(np.clip(N_[k][kx],-1,1)*62)*2).astype('i1'),q=127) for k in range(6)]; print(n,len(order),len(i)//3)
P.raw('eyes',r['eyes@e'].astype('f4'))
P.write('assets/sculpt.bin')
