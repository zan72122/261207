"""princess parts -> workdir/princess.npz (world space, attributes ready for packing). usage: princess_pack.py workdir [skirt.npy cache]"""
import sys,os; from princess import *; from packio import srgb
wd=sys.argv[1]; sk=sys.argv[2] if len(sys.argv)>2 else wd+'/skirt.npy'; P=Princess(); P.wd=wd; G=P.mats(1.)
if os.path.exists(sk): X=np.load(sk)
else: X,_=simulate_skirt(P,G); np.save(sk,X)
parts=assemble(P,X,G,nclump=int(os.environ.get('CLUMP',230)),per=int(os.environ.get('PER',27))); J=P.J
jp=lambda n:P.place(P.apply(P.J[n][:1],P.near(P.J[n][:1]),G))[0]
br,sp,nk=jp('breast.L')[2],jp('spine04')[2],jp('neck01')[2]; bx=P.place(P.apply(P.v0[P.body],P.W[P.body],G)); axis=bx[(bx[:,2]>br-.05)&(bx[:,2]<br+.05)].mean(0); fw=np.array([HEAD[0],HEAD[1],0]); tb=cKDTree(bx)
def breath(w): # spatial weight so skin, cloth and hair move together
    d=(w-axis)@fw; h=np.exp(-((w[:,2]-(br+.01))/.095)**2); return np.clip(h*ss(-.03,.09,d)*ss(nk+.02,nk-.05,w[:,2]) if False else h*ss(-.03,.09,d),0,1)
out={}; order=[]
for i,p in enumerate(parts):
    v=P.place(p['v']); n=P.place(p['n'],True) if p.get('n') is not None else normals(M(v,p['f'])); f=p['f']; N=len(v); m=np.zeros((N,4)); m[:,0]=breath(v); mat=p['mat']; col=p['col']; uv=p.get('uv'); tan=P.place(p['tan'],True) if p.get('tan') is not None else None
    if mat=='eye': m[:,0]=np.clip(p['th']/113,0,1); m[:,1:4]=P.place(p['gaze'][None],True)*.5+.5
    if mat=='skin' and p.get('lip') is not None: m[:,2]=p['lip']
    if mat=='hair':
        d=tb.query(v)[0]; m[:,1]=ss(.35,1.,p['t'])*ss(.004,.05,d); m[:,3]=np.repeat(np.random.default_rng(3).random(N//3+1),3)[:N] if p['name']!='hair' else np.repeat(np.random.default_rng(3).random(N//((SEG+1)*3)+1),(SEG+1)*3)[:N]
    if p['name']=='skirt':
        d=tb.query(v)[0]; m[:,1]=ss(.45,1.,uv[:,1])*ss(.02,.10,d); u=uv[:,0]; t=f[(u[f].max(1)-u[f].min(1))>.5]; keep=f[(u[f].max(1)-u[f].min(1))<=.5]; ids=np.unique(t[u[t]<.5]); mp=np.arange(N); mp[ids]=N+np.arange(len(ids)); t=np.where(u[t]<.5,mp[t],t); f=np.concatenate([keep,t]); uv=np.vstack([uv,uv[ids]+[1,0]]); v=np.vstack([v,v[ids]]);n=np.vstack([n,n[ids]]);m=np.vstack([m,m[ids]]);col=np.vstack([col,col[ids]])
    if p['name']=='hem': d=tb.query(v)[0]; m[:,1]=ss(.02,.10,d)
    r=np.full((len(v),1),float(np.mean(p.get('rough',.5)))) if np.ndim(p.get('rough',.5))==0 else np.asarray(p['rough'])[:,None]
    out[f'{i}v']=v.astype('f4');out[f'{i}f']=f.astype('u4');out[f'{i}n']=n.astype('f4');out[f'{i}c']=np.concatenate([srgb(col),r],1).astype('f4');out[f'{i}m']=m.astype('f4')
    if uv is not None and p.get('emb'): out[f'{i}u']=uv.astype('f4')
    if tan is not None: out[f'{i}t']=tan.astype('f4')
    order.append((p['name'],mat)); print(p['name'],mat,len(v),len(f),v.min(0).round(2),v.max(0).round(2))
np.savez(wd+'/princess.npz',names=np.array([a for a,_ in order]),mats=np.array([b for _,b in order]),**out)
