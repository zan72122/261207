"""bake.py geodir bakeBinary spp bounces : writes the light description from the OKLCH palette and runs the baker on every mesh of the manifest"""
import json,sys,subprocess,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../model')); from packio import pal; import numpy as np
g,b,spp,nb=sys.argv[1:5]; m=json.load(open(g+'/manifest.json')); s=lambda n,k=1:' '.join('%.5f'%(v*k) for v in pal(n)); sun=json.load(open(os.path.join(os.path.dirname(__file__),'../web/light.json')))
L=[f"sky {s('skyZenith')} {s('skyHorizon')} {s('skyGlow')} {s('groundBounce')}",f"sun {' '.join(map(str,sun['dir']))} {s('sun',sun['power'])}"]
only=os.environ.get('ONLY'); C=g+'/amb'; os.makedirs(C,exist_ok=True); names=[]; import shutil
for q in m['meshes']:
    e=q['extra']; 
    if q['mat']=='fake': continue
    nm=q['name']+('_pts' if e.get('inst') else ''); names.append(nm); c=f'{C}/{nm}'; f=f'{g}/{nm}.aAmb'
    if only and not q['name'].startswith(only) and os.path.exists(c) and os.path.getsize(c)==os.path.getsize(f): shutil.copy(c,f); L.append(f"mesh {g}/{q['name']} {0 if e.get('wheel') or e.get('noOcc') or e.get('inst') else 1} 0 1"); continue
    if e.get('inst'): L.append(f"mesh {g}/{q['name']}_pts 0 1 {e.get('bk',1)}"); continue
    L.append(f"mesh {g}/{q['name']} {0 if e.get('wheel') or e.get('noOcc') else 1} {0 if e.get('wheel') or e.get('noBake') else 1} {e.get('bk',1)}")
open(g+'/bake.txt','w').write('\n'.join(L)); print(subprocess.run([b,g+'/bake.txt',spp,nb],capture_output=True,text=True))

SEG=int(next(l for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../model/princess.py')) if l.startswith('SEG=')).split('=')[1].split('#')[0]) # rings per hair strand - 1
def even_out(q):
    """per-vertex path tracing leaves grain: average it over the surface (figure, cloth) or along every strand (hair)"""
    nm=q['name']; a=np.fromfile(f'{g}/{nm}.aAmb','u1').reshape(-1,4).astype('f4')
    if nm in('p_hairA','p_hairB'):
        w=np.exp(-.5*(np.arange(-6,7)/2.6)**2); w/=w.sum(); r=a.reshape(-1,SEG+1,3,4).mean(2); r=sum(np.take(r,np.clip(np.arange(SEG+1)+k-6,0,SEG),1)*w[k] for k in range(13)); a=np.repeat(r[:,:,None],3,2).reshape(-1,4)
    else:
        from scipy.sparse import coo_matrix
        v=np.fromfile(f'{g}/{nm}.pos','f4').reshape(-1,3); i=np.fromfile(f'{g}/{nm}.idx','u4').reshape(-1,3); _,u=np.unique(np.round(v,5),axis=0,return_inverse=True); u=u.ravel(); n=u.max()+1; t=u[i]; e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; d=np.maximum(np.asarray(A.sum(1)),1); c=np.bincount(u,minlength=n)[:,None]; x=np.stack([np.bincount(u,a[:,k],n) for k in range(4)],1)/c
        for _ in range({'p_skin':3}.get(nm,5)): x=x*.45+(A@x)/d*.55
        x=np.maximum(x,np.median(x,0)*.42) # cloth folded against hair still lets some light through
        a=x[u]
    np.clip(np.round(a),0,255).astype('u1').tofile(f'{g}/{nm}.aAmb')
for q in m['meshes']:
    if q['name'] in('p_hairA','p_hairB','p_skin','p_silk','p_silkemb') and (not only or q['name'].startswith(only)): even_out(q)
[shutil.copy(f'{g}/{n}.aAmb',f'{C}/{n}') for n in names if os.path.exists(f'{g}/{n}.aAmb')]
