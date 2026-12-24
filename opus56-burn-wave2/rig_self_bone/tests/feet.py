import sys; from verify import *
a=[q for q in j['animations'] if q['name']=='walk'][0]; tr=tracks(a); ts=next(iter(tr.values()))[0]; sole=(L=='boots1'); 
for f in range(0,37,2):
    G=pose(tr,float(ts[f])); P=deform(G); o=[]
    for s,g in(('左',1),('右',-1)):
        m=sole&(V[:,0]*g>0); i=np.nonzero(m)[0]; k=i[P[i,1].argmin()]; c=i[V[i,1]<.008]; low=c[P[c,1]<.003]; h=nm.index('hips'); th,sh,ft=[G[nm.index(f"{b}_{'L' if g>0 else 'R'}")] for b in('thigh','shin','foot')]; kn=np.degrees(np.arccos(np.clip((np.trace(th[:3,:3].T@sh[:3,:3])-1)/2,-1,1))); o.append(f"{s} 最低 {P[k,1]*1000:6.1f}mm(元z {V[k,2]:.3f}) 接地点 {len(low):3d} かかとz {P[i[V[i,2].argmin()],2]*100:6.1f} つま先z {P[i[V[i,2].argmax()],2]*100:6.1f} ひざ {kn:4.0f}°")
    print(f'{f:2d}',' | '.join(o))
