"""free-flying particles -> compact flight events. drops.py simdir N M fps out.bin out.json cap r"""
import numpy as np, sys, json, os
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../sim')); from peek import load
d,N,M,fps,ob,oj,cap,r=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5],sys.argv[6],int(sys.argv[7]),float(sys.argv[8])
LO=np.array([-3.5,-5.7,-1.2]); EX=10.1; I=[];K=[];P=[];Vv=[]; k0=M//2
for k in range(k0,N+k0):
    hd,p,v,a,nr,id=load(f'{d}/f{k:04d}.bin'); m=(nr<5)|((nr<10)&((v*v).sum(1)>1.44)); I.append(id[m]);K.append(np.full(m.sum(),k));P.append(p[m]);Vv.append(v[m])
I,K,P,Vv=map(np.concatenate,(I,K,P,Vv)); o=np.lexsort((K,I)); I,K,P,Vv=I[o],K[o],P[o],Vv[o]; dt=1/fps
pred=P[:-1]+Vv[:-1]*dt+np.array([0,0,-4.905])*dt*dt if len(P)>1 else P[:0]; cont=(I[1:]==I[:-1])&(K[1:]==K[:-1]+1)&(np.linalg.norm(P[1:]-pred,axis=1)<.05); st=np.concatenate([[True],~cont]); s=np.flatnonzero(st); e=np.concatenate([s[1:],[len(I)]]); L=e-s
life=np.minimum(L*dt,1.19); t0=((K[s]-.5)%N)*dt; p0=P[s]-Vv[s]*dt*.5-np.array([0,0,4.905])*(dt*.5)**2; v0=Vv[s]+np.array([0,0,9.81])*dt*.5
rng=np.random.default_rng(1); print('isolated samples',len(I),'flights',len(s),'mean life',life.mean())
w=np.flatnonzero(np.linalg.norm(Vv[s],axis=1)>.40) # a lone particle resting on a stone is not a flying drop
if len(w)>cap: pr=life[w]+.02; pr=pr/pr.sum(); w=rng.choice(w,cap,replace=False,p=pr)
n=len(w); A=np.zeros((n,8),'<u2'); A[:,:3]=np.clip((p0[w]-LO)/EX,0,1)*65535; A[:,3]=np.clip(t0[w]/(N*dt),0,1)*65535; A[:,4:7]=np.clip(v0[w]/24+.5,0,1)*65535; rs=rng.beta(1.3,3.2,n); A[:,7]=(np.round(rs*255).astype(int)*256+np.clip(np.round(life[w]/1.2*255),1,255).astype(int))
A=A[np.lexsort((A[:,3],np.digitize((A[:,7]&255)/255*1.2,[.09,.2,.45])))]; A.tofile(ob) # by length of flight, then by birth: the viewer skips whole groups that are not in the air
json.dump(dict(n=n,lo=LO.tolist(),ex=EX,T=N*dt,r=r,flights_total=int(len(s)),isolated_samples=int(len(I))),open(oj,'w'))
