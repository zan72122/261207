from pack import *
r=load_raw(); P=Pack()
for n in ['hallBack','hallSide','arcade','pillars','windows','caps','knots']:
    if n=='arcade': # 柱身は上下に同じ断面なので、向き・陰・稜線の丸みを上下方向にだけならす（網目の互い違いが溝の縁に歯のような模様を作る）
        from scipy.spatial import cKDTree
        q=r[n+'@p']; m=np.where((q[:,1]>.36)&(q[:,1]<2.10)&(q[:,0]<-4.40))[0]; zc=np.array([-4.9,-2.4,.1,2.6]); m=m[(np.abs(q[m][:,2:]-zc[None]).min(1)<.20)&(np.abs(q[m][:,0]+4.62)<.20)]; f=np.array([1/.0065,1/.16,1/.0065]); t=cKDTree(q[m]*f); d,j=t.query(q[m]*f,k=48,distance_upper_bound=2.6,workers=4); w=np.exp(-d*d*.9)*(j<len(m)); j=np.minimum(j,len(m)-1); same=(r[n+'@n'][m][j]*r[n+'@n'][m][:,None]).sum(-1)>.55; w*=same; w/=w.sum(1,keepdims=True)
        for k in ('@n','@l','@e'): v=r[n+k].reshape(len(q),-1).copy(); v[m]=(v[m][j]*w[...,None]).sum(1); v=v/np.linalg.norm(v,axis=1,keepdims=True) if k=='@n' else v; r[n+k]=v.astype('f4')
    p=r[n+'@p']; order,i=reorder(p,r[n+'@i']); P.quant(n+'.p',p[order]); P.snorm(n+'.n',r[n+'@n'][order],8 if n[:4]=='hall' or n in('windows','caps','knots') else 16); P.index(n+'.i',i)
    if n+'@l' in r: P.quant(n+'.l',np.sqrt(np.maximum(r[n+'@l'][order],0)))
    if n=='arcade': # 稜線の丸みは、稜線に沿った長い辺を重く見て隣どうしでならす（細長い三角形の互い違いが、溝の縁に歯のような白い三角を作る）
        import scipy.sparse as sp; t=r[n+'@i'].reshape(-1,3); E=np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); E=np.vstack([E,E[:,::-1]]); nn=r[n+'@n']; L=np.linalg.norm(p[E[:,0]]-p[E[:,1]],axis=1); w=(L/.02)**2*np.exp(-(1-(nn[E[:,0]]*nn[E[:,1]]).sum(1))/.03); A=sp.coo_matrix((w,(E[:,0],E[:,1])),shape=(len(p),)*2).tocsr()+sp.identity(len(p))*.6; A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A; e=r[n+'@e'].reshape(-1,1).astype('f8')
        for _ in range(14): e=A@e
        P.quant(n+'.e',e.astype('f4')[order])
    if n=='pillars': P.quant(n+'.a',r[n+'@a'].reshape(-1,1)[order])
    if n=='windows': P.quant(n+'.a',r[n+'@a'][order])
L=r['floor@l'].reshape(400,320,4); P.half('floor.l',L.reshape(-1,4)); P.quant('floor.h',r['floor@h'].reshape(-1,1))
P.half('probe',r['probe@sh'])
P.write('assets/hall.bin')
