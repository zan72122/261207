"""falling water -> ballistic threads. threads.py simdir N M fps out.raw out.json cap
every particle that falls (vz < -1 m/s, above the pool) or tumbles over the ledge is followed from frame to frame; each stretch that agrees with a free flight becomes one record,
same 16-byte layout as tools/drops.py: launch place, birth time, launch velocity, seed, life"""
import numpy as np, sys, json, os
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../sim')); from peek import load
d,N,M,fps,ob,oj,cap=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5],sys.argv[6],int(sys.argv[7])
LO=np.array([-3.5,-5.7,-1.2]); EX=10.1; I=[];K=[];P=[];V=[]; k0=M//2; ns=0
for k in range(k0,N+k0):
    hd,p,v,a,nr,id=load(f'{d}/f{k:04d}.bin'); m=((v[:,2]<-1.)&(p[:,2]>.22))|((p[:,2]>.45)&(p[:,2]<2.)&(p[:,1]>1.3)&(p[:,0]<.72)&((v*v).sum(1)>.36)); # falling water, and the broken water on the ledge
    ns+=m.sum(); I.append(id[m]);K.append(np.full(m.sum(),k));P.append(p[m]);V.append(v[m])
I,K,P,V=map(np.concatenate,(I,K,P,V)); o=np.lexsort((K,I)); I,K,P,V=I[o],K[o],P[o],V[o]; dt=1/fps; g=np.array([0,0,-9.81])
c=(I[1:]==I[:-1])&(K[1:]==K[:-1]+1)&(np.linalg.norm(P[1:]-P[:-1]-V[:-1]*dt-g*dt*dt/2,axis=1)<.09); s=np.flatnonzero(np.concatenate([[True],~c])); L=np.diff(np.concatenate([s,[len(I)]]))
# least squares launch state of each stretch (fixed gravity): x - g t^2/2 = x0 + v0 t
b=np.repeat(np.arange(len(s)),L); t=(K-K[s][b])*dt; Q=P-.5*g*(t*t)[:,None]; S0=L.astype(float); S1=np.bincount(b,t); S2=np.bincount(b,t*t); q0=np.stack([np.bincount(b,Q[:,i]) for i in range(3)],1); q1=np.stack([np.bincount(b,Q[:,i]*t) for i in range(3)],1); D=S0*S2-S1*S1; ok=L>=2
v0=np.where(ok[:,None],(S0[:,None]*q1-S1[:,None]*q0)/np.maximum(D,1e-9)[:,None],V[s]); x0=np.where(ok[:,None],(q0-S1[:,None]*v0)/S0[:,None],P[s]); res=np.sqrt(np.bincount(b,((x0[b]+v0[b]*t[:,None]-Q)**2).sum(1))/S0)
h=dt*.5; life=np.minimum(L*dt,1.19); p0=x0-v0*h+.5*g*h*h; vl=v0-g*h; t0=((K[s]-k0+k0-.5)%N)*dt
w=np.flatnonzero(L>=2); rng=np.random.default_rng(2); pr=None # uniform: the threads thin out the falling particles evenly
if len(w)>cap: w=rng.choice(w,cap,replace=False,p=pr)
n=len(w); A=np.zeros((n,8),'<u2'); A[:,:3]=np.clip((p0[w]-LO)/EX,0,1)*65535; A[:,3]=np.clip(t0[w]/(N*dt),0,1)*65535; A[:,4:7]=np.clip(vl[w]/24+.5,0,1)*65535; A[:,7]=rng.integers(0,256,n)*256+np.clip(np.round(life[w]/1.2*255),1,255).astype(int)
A=A[np.lexsort((A[:,3],np.digitize((A[:,7]&255)/255*1.2,[.09,.2,.45])))]; A.tofile(ob)
json.dump(dict(n=n,lo=LO.tolist(),ex=EX,T=N*dt,r=.0054,falling_per_frame=int(ns/N),stretches=int(len(s)),fit_rms_mm=round(float(np.median(res[w])*1000),2)),open(oj,'w')); print('falling particles per frame',int(ns/N),'stretches',len(s),'kept',n,'median fit error mm',round(float(np.median(res[w])*1000),2),'mean life',round(float(life[w].mean()),3))
