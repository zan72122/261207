"""補助の骨（曲がりの半分だけ回る骨）の効き目：補助の重みを親と子へ半分ずつ戻した場合と、関節の太さを比べる"""
from verify import *; from scipy.spatial import ConvexHull
X=np.abs(V[:,0]); J_=json.load(open(R/'data/joints.json'))
def ring(m,P): q=P[m]; c=q-q.mean(0); u=np.linalg.svd(c,full_matrices=False)[2]; return np.sqrt(ConvexHull(c@u[:2].T).volume)
RG={'右ひじ':np.nonzero((V[:,0]<0)&grp('bodice')&(abs(X-J_['forearm'][0])<.007))[0],'左ひざ':np.nonzero((V[:,0]>0)&grp('legs')&(abs(V[:,1]-J_['shin'][1])<.012))[0],'左肩':np.nonzero((V[:,0]>0)&grp('bodice')&(abs(X-.135)<.006)&(V[:,1]>.86))[0]}
Wd=np.zeros((len(V),len(nm))); [np.add.at(Wd,(np.arange(len(V)),JI[:,k]),W[:,k]) for k in range(4)]; W2=Wd.copy()
for s in 'LR':
    for h,p,c in(('upperarm_half','shoulder','upperarm'),('forearm_half','upperarm','forearm'),('shin_half','thigh','shin')): q=W2[:,nm.index(f'{h}_{s}')].copy(); W2[:,nm.index(f'{h}_{s}')]=0; W2[:,nm.index(f'{p}_{s}')]+=q/2; W2[:,nm.index(f'{c}_{s}')]+=q/2
for name,t,k in(('wave',.8,'右ひじ'),('walk',27/30,'左ひざ'),('idle',0,'左肩')):
    a=[q for q in j['animations'] if q['name']==name][0]; G=pose(tracks(a),t)@IB; o=[]
    for w in(Wd,W2): P=np.einsum('vb,bij,vj->vi',w,G[:,:3,:3],V)+w@G[:,:3,3]; o.append(ring(RG[k],P)/ring(RG[k],V))
    print(k,name,t,'補助あり',round(o[0],2),'補助なし',round(o[1],2))
