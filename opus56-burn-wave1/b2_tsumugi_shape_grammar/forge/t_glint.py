"""測定：角膜のどこに窓明かりが映るか。瞼の縁に隠れない位置へ光源を置くための逆算。"""
import sys; sys.path.insert(0,'forge'); from scene import *
C=load('eye_cornea'); D=np.load('cache/head.npz'); H=D['H']
def find(view, panel_, verbose=True):
    cp=np.array(CAMS[view]['pos']); o=np.array(panel_['p']); u=np.array(panel_['u']); v=np.array(panel_['v']); n=norm(np.cross(u,v)); out=[]
    for s in 'lr':
        m=np.fromfile(f'cache/eye_{s}.ins',np.float32)[:12].reshape(3,4); P=C['P']@m[:,:3].T+m[:,3]; N=norm(C['N']@m[:,:3].T); V=norm(cp-P); R=2*(N*V).sum(1)[:,None]*N-V; t=((o-P)@n)/(R@n); q=P+R*t[:,None]-o; a=q@u/(u@u); b=q@v/(v@v); k=(t>0)&(a>0)&(a<1)&(b>0)&(b<1); inv=lambda p:(p-H[:3,3])@H[:3,:3]
        e=D['ec'+s]; up=D['up'+s]; lo=D['lo'+s]
        if k.any(): q=inv(P[k].mean(0)); yu=np.interp(q[0],*(up[np.argsort(up[:,0])][:,:2].T)); yl=np.interp(q[0],*(lo[np.argsort(lo[:,0])][:,:2].T)); print(view,s,'n',k.sum(),'glint(mm rel eye)',np.round((q-e)*1e3,1),'lid up/lo',np.round([(yu-e[1])*1e3,(yl-e[1])*1e3],1))
        else: print(view,s,'none; uv range near', np.round([np.median(a),np.median(b)],1))
    iris=inv(m[:,3]+m[:,2]*.0128); print('  iris centre (r) mm',np.round((iris-D['ecr'])*1e3,1))
if __name__=='__main__':
    for v in ('face','port','bust'): find(v, lights()[1])
def solve(view, target=(-5.0, 1.1), dist=2.9):
    """角膜上の狙い点（眼球中心から mm）に映る窓の中心を返す：狙い点での反射方向へ dist m"""
    cp=np.array(CAMS[view]['pos']); out=[]
    for s in 'lr':
        m=np.fromfile(f'cache/eye_{s}.ins',np.float32)[:12].reshape(3,4); P=C['P']@m[:,:3].T+m[:,3]; N=norm(C['N']@m[:,:3].T); q=((P-H[:3,3])@H[:3,:3]-D['ec'+s])*1e3; i=np.argsort(np.hypot(q[:,0]-target[0],q[:,1]-target[1])+100*(q[:,2]<8))[:6]; p=P[i].mean(0); n=norm(N[i].mean(0)); V=norm(cp-p); R=2*(n@V)*n-V; out.append(p+R*dist)
    return np.array(out)
