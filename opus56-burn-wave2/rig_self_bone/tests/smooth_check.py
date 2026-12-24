"""なめらかさ：1 コマごとの回転の速さと、手先・足先の加速度。つなぎ目の失速とがくつきを見つける"""
from verify import *
PT={'右の指先':np.argmin(V[:,0]),'左の指先':np.argmax(V[:,0]),'頭頂':np.argmax(V[:,1])}
for a in j['animations']:
    tr=tracks(a); ts=np.arange(0,next(iter(tr.values()))[0][-1]+1e-6,1/30); Gs=np.array([pose(tr,float(t)) for t in ts]); M=Gs@IB; loop=a['name']!='wave'; o=[]
    for n,i in PT.items():
        P=np.einsum('k,fkij,j->fi',W[i],M[:,JI[i]],np.r_[V[i],1])[:,:3]; P=np.r_[P[-3:-1],P,P[1:3]] if loop else P; ac=np.linalg.norm(np.diff(P,2,axis=0),axis=1)*900; o.append(f'{n} 最大 {ac.max():.1f} m/s2 @{(ac.argmax()-(1 if loop else -1))/30:.2f}秒')
    print(f"【{a['name']}】",' / '.join(o))
    if a['name']=='wave':
        F=Gs[:,nm.index('forearm_R'),:3,:3]; d=[np.degrees(np.arccos(np.clip((np.trace(x.T@y)-1)/2,-1,1))) for x,y in zip(F[:-1],F[1:])]; print('   右前腕の回転（度/コマ）',' '.join(f'{x:.1f}' for x in d))
    if a['name']=='walk':
        K=[np.degrees(np.arccos(np.clip((np.trace(Gs[f,nm.index('thigh_L'),:3,:3].T@Gs[f,nm.index('shin_L'),:3,:3])-1)/2,-1,1))) for f in range(len(ts))]; print('   左ひざの曲がり（度）',' '.join(f'{x:.0f}' for x in K))
