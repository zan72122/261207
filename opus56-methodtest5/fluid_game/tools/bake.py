"""bake.py geodir bakeBinary spp bounces outdir : indirect light of the valley by path tracing; the ground's share goes to outdir/amb.bin (one texel per grid cell, sqrt(x/4))"""
import json,sys,subprocess,os; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../../fluid/model'); import packio; from packio import PAL,oklch; import numpy as np
PAL.update(json.load(open(H+'/../web/palette.json'))); g,b,spp,nb,out=sys.argv[1:6]; m=json.load(open(g+'/manifest.json')); D=json.load(open(H+'/../web/daylight.json')); d=D['noon'] if 'noon' in D else D[1]
c=lambda q,k=1.:' '.join('%.5f'%(v*k) for v in np.ravel(oklch(*(PAL[q] if isinstance(q,str) else q)))); n=np.array(d['dir'],float); n/=np.linalg.norm(n)
L=[f"sky {c('skyZenith')} {c('skyHorizon')} {c('skyGlow')} {c('groundBounce')}",f"sun {n[0]:.5f} {n[1]:.5f} {n[2]:.5f} {c('sun',d['power'])}"]
for q in m['meshes']:
    e=q['extra']; p=f"{g}/{q['name']}"
    if e.get('solo'): continue
    if e.get('proto') or e.get('glow') or q['mat']=='far': 
        if e.get('inst'): L.append(f"mesh {p}_pts 0 1 .25")
        continue
    L.append(f"mesh {p}_pts 0 1 .5" if e.get('inst') else f"mesh {p} 1 1 {e.get('bk',1)}")
L.append(f'mesh {g}/deckpts 0 1 2')
open(g+'/bake.txt','w').write('\n'.join(L)); r=subprocess.run([b,g+'/bake.txt',spp,nb],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-500:]); assert r.returncode==0
# movable things: each group by itself under an even sky; the light of the place is multiplied in later
from collections import defaultdict
G=defaultdict(list); [G[q['extra']['solo']].append(q) for q in m['meshes'] if q['extra'].get('solo') and not q['extra'].get('dyn')]
for k,l in G.items():
    open(g+'/bake.txt','w').write('\n'.join(['sky .62 .64 .68 .60 .60 .60 0 0 0 .55 .54 .50','sun 0 0 1 .5 .49 .47']+[f"mesh {g}/{q['name']} 1 1 1" for q in l])); r=subprocess.run([b,g+'/bake.txt',str(max(32,int(spp))),'1'],capture_output=True,text=True); assert r.returncode==0,r.stderr
    for q in l: # even out the grain of the sampling over the surface
        from scipy.sparse import coo_matrix
        nm=f"{g}/{q['name']}"; a=np.fromfile(nm+'.aAmb','u1').reshape(-1,4).astype('f4'); v=np.fromfile(nm+'.pos','f4').reshape(-1,3); i=np.fromfile(nm+'.idx','u4').reshape(-1,3); _,u=np.unique(np.round(v,5),axis=0,return_inverse=True); u=u.ravel(); N=u.max()+1; t=u[i]; E=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); A=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(N,N)).tocsr(); A.data[:]=1; d=np.maximum(np.asarray(A.sum(1)),1); c_=np.bincount(u,minlength=N)[:,None]; x=np.stack([np.bincount(u,a[:,k],N) for k in range(4)],1)/c_
        for _ in range(4): x=x*.45+(A@x)/d*.55
        np.clip(np.round(np.maximum(x,np.median(x,0)*.35)[u]),0,255).astype('u1').tofile(nm+'.aAmb')
w=m['amb']; a=np.fromfile(g+'/terrain.aAmb','u1').reshape(w['h'],w['w'],4); d=a.copy().reshape(-1,4); d[np.fromfile(g+'/deckpts.cell','<u4')]=np.fromfile(g+'/deckpts.aAmb','u1').reshape(-1,4); open(out+'/amb.bin','wb').write(a.tobytes()+d.tobytes()); m['meshes']=[q for q in m['meshes'] if not q['extra'].get('bakeOnly')]; json.dump(m,open(g+'/manifest.json','w'))
