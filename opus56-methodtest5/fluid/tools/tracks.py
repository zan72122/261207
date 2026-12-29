"""a random sample of the solver's own particles, followed by their persistent ids over the loop. tracks.py simdir N slots out.bin out.json"""
import numpy as np, sys, json, os, zlib
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../sim')); from peek import load
d,N,S,ob,oj=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]; LO=np.array([-3.5,-5.7,-1.2]); EX=10.1; rng=np.random.default_rng(3)
fr=[]; 
for k in range(N): hd,p,v,a,nr,id=load(f'{d}/f{k:04d}.bin'); fr.append((id,p,np.linalg.norm(v,axis=1),a)); 
tot=[len(f[0]) for f in fr]; frac=S/np.mean(tot); mx=max(int(f[0].max()) for f in fr)+1; pick=rng.random(mx)<frac; ids=np.unique(np.concatenate([f[0][pick[f[0]]] for f in fr])); m=np.full(mx,-1); m[ids]=np.arange(len(ids)); T=np.full((N,len(ids),4),65535,'<u2')
for k,(id,p,s,a) in enumerate(fr):
    j=m[id]; q=j>=0; T[k,j[q],:3]=np.clip((p[q]-LO)/EX,0,1)*65534; T[k,j[q],3]=np.clip(s[q]/8,0,1)*255+256*np.floor(np.clip(a[q],0,1)*255)
np.savez_compressed('/dev/null') if False else None
D=T.copy(); D[1:]=T[1:]-T[:-1]; lo=(D&255).astype('u1'); hi=(D>>8).astype('u1'); raw=np.concatenate([lo.transpose(2,0,1).ravel(),hi.transpose(2,0,1).ravel()]).tobytes(); c=zlib.compressobj(9,zlib.DEFLATED,-15); z=c.compress(raw)+c.flush(); open(ob,'wb').write(z); json.dump(dict(frames=N,slots=len(ids),lo=LO.tolist(),ex=EX,total_particles=int(np.mean(tot)),shown_per_frame=int(np.mean([(T[k,:,0]!=65535).sum() for k in range(N)]))),open(oj,'w')); print('tracks',len(ids),'bytes',len(z),'particles in solver',int(np.mean(tot)))
