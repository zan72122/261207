"""薄い貝殻は外の壁と内の壁が別の面なので、面を減らすと、内側の暗い壁が外へ突き出て「黒い穴」に見える。その三角だけを見つける（a6 が捨てる）"""
from a3_cull import *; from scipy.spatial import cKDTree
NAMES = ('さざえ', '刺さざえ', '法螺貝', '貝の鉢', '貝2', '貝3', '貝4', '貝5', '貝6', '帆立', '仰向け帆立', '口開き貝', 'ヤドカリ', 'clam', '巻貝', '鸚鵡貝', 'herm')
def poke(P,I,K,X,ks,eps=.002,th=.20):
    """薄い殻の内側の暗い壁が、外側の明るい壁より外へ出ている三角"""
    P=P.astype(np.float64); T=P[I]; lm=X[I].mean(1)@np.array([.3,.55,.15]); ct=T.mean(1); nn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-12); od=np.argsort(K,kind='stable'); bb=np.searchsorted(K[od],np.arange(K.max()+2)); out=np.zeros(len(I),bool)
    for k in ks:
        t=od[bb[k]:bb[k+1]]
        if len(t)<8: continue
        d=t[lm[t]<th]; b=t[lm[t]>th*1.6]
        if not len(d) or len(b)<4: continue
        cen=P[I[t]].reshape(-1,3).mean(0); q=np.concatenate([T[d],ct[d][:,None]],1).reshape(-1,3); kk=min(16,len(b)); _,c=cKDTree(ct[b]).query(q,k=kk); c=b[c.reshape(len(q),-1)]; B=T[c]; n=nn[c]; 
        h=((q[:,None]-B[:,:,0])*n).sum(-1); v0,v1,v2=B[:,:,1]-B[:,:,0],B[:,:,2]-B[:,:,0],q[:,None]-B[:,:,0]; d00,d01,d11,d20,d21=(v0*v0).sum(-1),(v0*v1).sum(-1),(v1*v1).sum(-1),(v2*v0).sum(-1),(v2*v1).sum(-1); de=np.maximum(d00*d11-d01**2,1e-18); v,u=(d11*d20-d01*d21)/de,(d00*d21-d01*d20)/de; ins=(v>-.05)&(u>-.05)&(v+u<1.05); sz=np.sqrt(np.maximum(d00,d11)); hit=ins&(np.abs(h)<.25*sz)&(h>-eps); out[d]=hit.any(1).reshape(-1,4).any(1)
    return out
