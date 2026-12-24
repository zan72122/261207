"""突き抜けの点検: 吊り物・留め物が屋根や壁の両側へ 5cm(屋根)・12cm(壁) を超えて出ていないか。あわせて広場の吊り綱(festoon)と小物の端の留め先を世界座標で測る。poke.py [pkl]"""
import sys,pickle,collections;import hang as H;import numpy as np;from hang import *
def parts(ms):
    b=np.r_[True,(ms['M'][1:]!=ms['M'][:-1])|(ms['R'][1:]!=ms['R'][:-1])];c=np.flatnonzero(b);X=ms['V'][ms['F']].astype(float);return c,X,np.minimum.reduceat(X.min(1),c),np.maximum.reduceat(X.max(1),c),[ms['mats'][i] for i in ms['M'][c]]
def side(T,V):
    """各点の、真下(+)/真上(-)の屋根までの距離。無ければ 0"""
    out=np.zeros(len(V))
    for i,v in enumerate(V):
        Z=T[((T.max(1)[:,:2]>=v[:2])&(T.min(1)[:,:2]<=v[:2])).all(1)]
        if len(Z): dn=ray(Z,v,(0,0,-1.));up=ray(Z,v,(0,0,1.));out[i]=dn if dn<up and dn<1.2 else -up if up<1.2 else 0
    return out
if __name__=='__main__':
    d=pickle.load(open(sys.argv[1] if len(sys.argv)>1 else W+'/build/town.pkl','rb'));S={}
    for f in('houses','heroes'):
        q=pickle.load(open(f'{W}/build/town_{f}.pkl','rb'));S.update({k:v['size'] for k,v in (q.get('p') or q.get('h')).items() if 'size' in v})
    A=collections.defaultdict(list);nr=nw=0
    for n,p in d['protos'].items():
        if n not in S: continue
        ms=p['mesh'];c,X,lo,hi,mt=parts(ms);ro=np.isin(ms['M'],[i for i,x in enumerate(ms['mats']) if x in('rooftile','slate','shingle')]);big=np.linalg.norm(np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]),axis=1)>.6;T=X[ro&big];e=np.r_[c[1:],len(X)]
        for i,a in enumerate(mt):
            if a in('iron','brass','gold_paint','gold','fir','berry','rope','wood_light','wood_mid','wood_dark','steel') or a[:5] in('cloth','canva','sailc'):
                nr+=1
                if hi[i][2]>S[n]['H']-.3 and len(T):
                    V=np.unique(X[c[i]:e[i]].reshape(-1,3).round(3),axis=0);V=V[np.linspace(0,len(V)-1,min(len(V),14)).astype(int)];s=side(T,V)
                    if s.max()>.05 and s.min()<-.05: A['屋根 '+a].append((n,round(s.min(),2),round(s.max(),2),((lo[i]+hi[i])/2).round(2).tolist(),(hi[i]-lo[i]).round(2).tolist()))
                w,dp=S[n]['w']/2,S[n]['d'];z=lo[i][2]<S[n]['H']-.1 and hi[i][2]>.2;inx=lo[i][0]<w-.12 and hi[i][0]>-w+.12;iny=lo[i][1]<dp-.12 and hi[i][1]>.12
                if z and (inx and (lo[i][1]<-.12 and hi[i][1]>.12 or lo[i][1]<dp-.12 and hi[i][1]>dp+.12) or iny and (lo[i][0]<-w-.12 and hi[i][0]>-w+.12 or lo[i][0]<w-.12 and hi[i][0]>w+.12)): A['壁 '+a].append((n,((lo[i]+hi[i])/2).round(2).tolist(),(hi[i]-lo[i]).round(2).tolist()))
    print('調べた部品',nr,'型',len([n for n in d['protos'] if n in S]))
    for k,L in sorted(A.items()): print(k,len(L),collections.Counter(x[0] for x in L).most_common(5),L[:4])
    # 世界座標の吊り綱・小物
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    I=[(n,M) for n,J in d['inst'].items() for M,*_ in J];C=np.array([M[:3,3] for _,M in I])
    for nm in('festoon','plaza_misc'):
        m=d['meshes'][nm];F=m['F'].astype(int);k=len(m['V']);t,l=connected_components(coo_matrix((np.ones(2*len(F)),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(k,k)));u=l[F[:,0]];X=m['V'][F].astype(float);print('##',nm,'連結成分',t)
        for j in range(t):
            P=X[u==j]
            if not len(P) or nm=='festoon' and np.ptp(P.reshape(-1,3),0).max()<1: continue
            c=P.mean((0,1));near=[i for i in np.flatnonzero(np.hypot(*(C-c)[:,:2].T)<np.hypot(*np.ptp(P.reshape(-1,3),0)[:2])/2+24)];ln=np.ptp(P.reshape(-1,3),0);V=P.reshape(-1,3);ax=int(ln[:2].argmax());E=[V[V[:,ax].argmin()],V[V[:,ax].argmax()]] if ln.max()>1.5 else [V[V[:,2].argmin()]];r=[]
            for v in E:
                b=(9.,'')
                for i in near:
                    n,M=I[i];q=d['protos'][n]['mesh'];bb=np.linalg.inv(M)@np.r_[v,1];lo,hi=q['V'].min(0),q['V'].max(0)
                    if ((bb[:3]>lo-.6)&(bb[:3]<hi+.6)).all(): T=q['V'][q['F']].astype(float);T=T[((T.max(1)>bb[:3]-.6)&(T.min(1)<bb[:3]+.6)).all(1)];g=tie.near((bb[:3]+np.array([[0,0,0],[1e-3,0,0],[0,1e-3,0]]))[None],T,.6)[0] if len(T) else 9.;b=min(b,(g,n))
                for w_,q in d['meshes'].items():
                    if w_==nm: T=X[(u!=j)&(np.linalg.norm(X.mean(1)-c,axis=1)>4.5)] if nm=='festoon' else X[u!=j]   # 綱は自分の端のふたを相手に数えない
                    else: T=q['V'][q['F']].astype(float)
                    T=T[((T.max(1)>v-.6)&(T.min(1)<v+.6)).all(1)]
                    if len(T): g=tie.near((v+np.array([[0,0,0],[1e-3,0,0],[0,1e-3,0]]))[None],T,.6)[0];b=min(b,(g,w_))
                r.append((round(b[0],3),b[1]))
            print('  ',c.round(1).tolist(),'長さ',ln.round(1).tolist(),r)
