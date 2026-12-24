"""伸びすぎ・重なり・沈みの場所を表示する（調整用）"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]; from verify import *
for name,t in [x.split(':') for x in sys.argv[1].split(',')]:
    a=next(q for q in j['animations'] if q['name']==name); tr=tracks(a); G=pose(tr,float(t)); P=deform(G); r=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1); print('==',name,t,'最低',P[:,1].min()*1000, L[P[:,1].argmin()],V[P[:,1].argmin()].round(3))
    k=np.nonzero((r>2*l0)&big)[0]; c=V[E[k]].mean(1); C_=Counter(((L[E[i,0]],L[E[i,1]]),tuple((np.floor(c[n]/.03)*.03+.015).round(3))) for n,i in enumerate(k)); print('  2倍超:'); [print('   ',*x) for x in C_.most_common(12)]
    k=np.argsort(l0-r if False else -(r-l0))[:8]; print('  余計な伸び mm:',[(round((r[i]-l0[i])*1000,1),round(l0[i]*1000,1),L[E[i,0]],V[E[i]].mean(0).round(3).tolist()) for i in k])
    for a_,b_ in PAIRS:
        h=hits(P,a_,b_)
        if h: c=np.array([V[TR[a_][x]].mean(0) for x,_ in h]); c2=[L[TR[b_][y][0]] for _,y in h]; print('  重なり',a_,b_,len(h),Counter(c2),Counter(map(tuple,(np.floor(c/.04)*.04+.02).round(3))).most_common(6))
