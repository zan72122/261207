"""posed bare body as collision object for the solver (feet and shins stand in the stream). legs.py workdir"""
import sys; from princess import *
P=Princess(); G=P.mats(1.); F=P.h.F['body']; W=P.W; v=P.apply(P.v0,W,G); w=P.place(v); f=F[(P.v0[F][:,:,2].max(1)<P.J['upperleg01.L'][0][2]-.02)&(np.abs(P.v0[F][:,:,0]).max(1)<.32)]; vv,ff,_,_=compact(w,f)
o=[]
for sd in (1,-1):
    m=(P.v0[f][:,:,0].mean(1)*sd)>0; a,b,_,_=compact(w,f[m]); L=boundary_loops(b); 
    for l in L: # cap the thigh cut
        c=len(a); a=np.vstack([a,a[l].mean(0)]); 
        for i in range(len(l)): b=np.vstack([b,[l[(i+1)%len(l)],l[i],c,c]])
    t=np.concatenate([b[:,[0,1,2]],b[:,[0,2,3]]]); t=t[(t[:,0]!=t[:,2])&(t[:,1]!=t[:,2])]; o.append(M(a,t))
import pickle; pickle.dump(o,open(sys.argv[1]+'/legs.pkl','wb'))
for n in ('foot.L','foot.R','lowerleg01.L','lowerleg01.R','head','wrist.L','wrist.R'): print(n,P.place(P.apply(P.J[n][:1],P.near(P.J[n][:1]),G)).round(3))
for m in o: print('leg z',m['v'].min(0).round(3),m['v'].max(0).round(3))
