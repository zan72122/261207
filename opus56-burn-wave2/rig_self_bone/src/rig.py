"""骨格とスキンウェイト（自作）。骨の向きは全部「世界と同じ向き」で始まる（Tポーズで回転ゼロ）。+X が本人の左、+Z が正面。"""
import json, numpy as np, scipy.sparse as sp
from glb import load, ROOT, SRC
J=json.load(open(ROOT/'data/joints.json')); P=lambda k:np.array(J[k],float)
SK_C=np.array([0,0,.026]); WAIST=.712; HEM=.375                       # スカートの中心軸と上下の高さ（造形側の設計値。外形でも確認した）
SK_AZ=dict(FL=30,SL=90,BL=150,BR=-150,SR=-90,FR=-30)                    # スカートの骨の向き（度。正面 0、本人の左が +）
def smooth(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
def skeleton():
    """[(名前, 親, 位置)]。親は必ず先に出る"""
    B=[('hips',None,P('hips')),('spine','hips',P('spine')),('chest','spine',P('chest')),('neck','chest',P('neck')),('head','neck',P('head'))]
    for s,g in(('L',1),('R',-1)):
        m=np.array([g,1,1]); q=lambda k:P(k)*m
        B+=[(f'shoulder_{s}','chest',q('shoulder')),(f'upperarm_{s}',f'shoulder_{s}',q('upperarm')),(f'forearm_{s}',f'upperarm_{s}',q('forearm')),(f'hand_{s}',f'forearm_{s}',q('hand')),
            (f'fingers_{s}',f'hand_{s}',q('fingers')),(f'fingertips_{s}',f'fingers_{s}',q('fingertips')),(f'thumb_{s}',f'hand_{s}',q('thumb')),
            (f'thigh_{s}','hips',q('thigh')),(f'shin_{s}',f'thigh_{s}',q('shin')),(f'foot_{s}',f'shin_{s}',q('foot')),(f'toe_{s}',f'foot_{s}',q('toe')),
            # 補助の骨：関節の曲がりの半分だけ回り、つぶれを防ぐ
            (f'upperarm_half_{s}',f'shoulder_{s}',q('upperarm')),(f'forearm_half_{s}',f'upperarm_{s}',q('forearm')),(f'shin_half_{s}',f'thigh_{s}',q('shin'))]
    for n,az in SK_AZ.items():
        a=np.radians(az); B.append((f'skirt_{n}','hips',SK_C+np.array([.066*np.sin(a),.695,.046*np.cos(a)])))
    for s,g in(('L',1),('R',-1)): B.append((f'hair_{s}','head',np.array([g*.055,1.075,-.020])))
    return B
BONES=skeleton(); NAMES=[b[0] for b in BONES]; IX={n:i for i,n in enumerate(NAMES)}; PAR=np.array([IX[b[1]] if b[1] else -1 for b in BONES]); REST=np.array([b[2] for b in BONES])
# ---------------------------------------------------------------- 場所ごとの重みの式（x は絶対値で考え、側 s を後で割り当てる）
class Acc:
    """頂点×骨の重みをためる"""
    def __init__(s,n): s.W=np.zeros((n,len(NAMES)))
    def add(s,i,name,w): s.W[i,IX[name]]+=w
def chain(u):
    """u: 0→1 を 親・半分の骨・子 の 3 つに分ける（なめらかに受け渡す）"""
    a=1-smooth(0,.5,u); c=smooth(.5,1,u); return a,1-a-c,c
UNDER=(0,.024); INNER=(0,.018)                                     # 脇の下とひじの内側の受け渡しの（ずらし, 片側の幅 m）
def collar(A,i,p): torso(A,i,p,neck=True)
def torso(A,i,p,neck=False):
    """胴・肩・腕。身頃・帯・飾りに共通。襟（neck）は腕の重みを持たず、鎖骨の骨に少しだけ付いていく"""
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]; L=p[:,0]>=0
    sp_=smooth(.665,.765,y); ch=smooth(.755,.865,y); core={'hips':1-sp_,'spine':sp_-ch*sp_,'chest':ch*sp_}
    U=P('upperarm'); lo=smooth(U[1]+.012,U[1]-.030,y); s=(x-U[0])-np.maximum(y-U[1],0)*.18+lo*UNDER[0]; h=.034+lo*(UNDER[1]-.034); a,b,c=chain((s+h)/(2*h))   # 肩の上は幅広く、脇の下は狭く受け渡す（脇が角ばって開くのを防ぐ）
    if neck: a,b,c=1+0*x,0*x,0*x
    cl=smooth(.018,.100,x)*smooth(.845,.925,y)*(.75 if neck else 1)                         # 鎖骨の骨：肩の上のほうほど強い
    F=P('forearm'); q=smooth(-.004,.022,y-F[1]); hh=.039+q*(INNER[1]-.039); e,f,g=chain((x-F[0]+q*INNER[0]+hh)/(2*hh))      # ひじの内側（腕を上げて曲げたときの折り目＝上側）は狭く
    for n,w in core.items(): A.add(i,n,w*(1-cl)*a)
    for S,m in(('L',L),('R',~L)):
        k=i[m]; A.add(k,f'shoulder_{S}',(cl*a)[m]); A.add(k,f'upperarm_half_{S}',b[m]); A.add(k,f'upperarm_{S}',(c*e)[m]); A.add(k,f'forearm_half_{S}',(c*f)[m]); A.add(k,f'forearm_{S}',(c*g)[m])
def glove(A,i,p):
    q=np.abs(p*[1,0,0])+p*[0,1,1]; x=q[:,0]; H=P('hand'); w=smooth(H[0]-.004,H[0]+.020,x)
    # 親指：付け根から外れた所。手のひらの縁との距離で分ける
    t0,t1=P('thumb'),np.array([.4923,.8855,.0657]); d=(t1-t0); t=np.clip(((q-t0)@d)/(d@d),0,1); dt=np.linalg.norm(q-(t0+t[:,None]*d),axis=1); m0,m1=np.array([.444,.923,.012]),np.array([.497,.922,.018]); e=m1-m0; u=np.clip(((q-m0)@e)/(e@e),0,1); dm=np.linalg.norm((q-(m0+u[:,None]*e))*[1,1,.55],axis=1)
    th=smooth(-.004,.010,dm-dt)*smooth(.0,.35,t); th=np.where(x>.497,np.where(q[:,1]<.905,1,0)*th,th)
    f=smooth(.484,.503,x)*(1-th); g=smooth(.511,.526,x)*(1-th)
    for S,m in(('L',p[:,0]>=0),('R',p[:,0]<0)):
        k=i[m]; A.add(k,f'forearm_{S}',(1-w)[m]); A.add(k,f'thumb_{S}',(w*th)[m]); A.add(k,f'fingers_{S}',(w*(f-g*f))[m]); A.add(k,f'fingertips_{S}',(w*g*f)[m]); A.add(k,f'hand_{S}',(w*(1-th)*(1-f))[m])
def legs(A,i,p):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]; H=P('thigh'); top=smooth(H[1]+.012,H[1]-.085,y+.15*(z-.02)); K=P('shin'); a,b,c=chain((K[1]-y+.036)/.072)
    F=P('foot'); ft=smooth(F[1]+.022,F[1]-.018,y-.35*(z-F[2])); T=P('toe'); to=smooth(T[2]-.016,T[2]+.016,z)*(y<.09)
    for S,g in(('L',1),('R',-1)):
        t=top*smooth(-.022,.026,g*p[:,0]); A.add(i,f'thigh_{S}',t*a); A.add(i,f'shin_half_{S}',t*b); A.add(i,f'shin_{S}',t*c*(1-ft)); A.add(i,f'foot_{S}',t*c*ft*(1-to)); A.add(i,f'toe_{S}',t*c*ft*to)
    A.add(i,'hips',1-top*(smooth(-.022,.026,p[:,0])+smooth(-.022,.026,-p[:,0])))
def skirt_uv(p): return (WAIST-p[:,1])/(WAIST-HEM), np.degrees(np.arctan2(p[:,0]/1.07,p[:,2]-SK_C[2]))
def skirt(A,i,p):
    v,az=skirt_uv(p); g=smooth(.035,.62,v); B0=Acc(len(p)); torso(B0,np.arange(len(p)),np.stack([0*p[:,0],p[:,1],p[:,2]],1)); A.W[i]+=B0.W*(1-g)[:,None]
    ks=[(IX[f'skirt_{n}'],a) for n,a in SK_AZ.items()]
    for b,a in ks:
        d=np.abs((az-a+180)%360-180); A.W[i,b]+=g*np.where(d<60,.5+.5*np.cos(np.pi*d/60),0)
def head(A,i,p):
    """首と頭の肌。あごは頭、うなじは首に付く斜めの境目"""
    N_,H=P('neck'),P('head'); y,z=p[:,1],p[:,2]; n=smooth(N_[1]-.006,N_[1]+.022,y); h=smooth(-.020,.020,(y-H[1])+.55*(z-H[2])); h=np.maximum(h,smooth(.066,.082,z)); A.add(i,'chest',(1-n)); A.add(i,'neck',n*(1-h)); A.add(i,'head',n*h)
def hair(A,i,p):
    x,y,z=p.T; r=smooth(1.075,.940,y); l=smooth(-.045,.045,x); A.add(i,'head',1-r); A.add(i,'hair_L',r*l); A.add(i,'hair_R',r*(1-l))
def rigid(A,i,name): A.add(i,name,1.)
KIND=dict(collar=['collar'],torso=['bodice','sash','trims','trims1','trims2','cuffs'],glove=['gloves'],legs=['legs','bloomers','boots','boots1','bootcuffs'],skirt=['skirt','hem','flakes','flakes1','bows','bows1'],head=['skin'],hair=['hair','hair1'],top=['eyes','lashes','tiara','tiara1','bows2'])
def raw_weights(V,L):
    A=Acc(len(V))
    for f,parts in KIND.items():
        i=np.nonzero(np.isin(L,parts))[0]
        if f=='top': rigid(A,i,'head')
        else: globals()[f](A,i,V[i])
    return A.W
def adjacency(T,n):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); e=np.unique(np.sort(e,1),axis=0); return e,sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr()
def seams(W,V,T,L,jump=.10,reach=.012,it=14):
    """部品の継ぎ目で重みが急に変わる所だけ、まわりの平均でならす"""
    e,A=adjacency(T,len(V)); d=np.abs(W[e[:,0]]-W[e[:,1]]).sum(1); bad=e[(d>jump)&(L[e[:,0]]!=L[e[:,1]])].ravel(); 
    if not len(bad): return W,0
    from scipy.spatial import cKDTree
    q=cKDTree(V[np.unique(bad)]).query(V,distance_upper_bound=reach)[0]; m=np.where(np.isfinite(q),smooth(reach,0,np.where(np.isfinite(q),q,reach)),0); near=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(it): W=W+(.7*m)[:,None]*(near@W-W)
    return W,len(np.unique(bad))
def limit(W,k=4):
    """影響する骨を 4 本までにし、合計をちょうど 65535 にする（符号なし 16 ビット）"""
    o=np.argsort(-W,1,kind='stable')[:,:k]; w=np.take_along_axis(W,o,1); w[w<.004]=0; w/=w.sum(1,keepdims=True); q=np.floor(w*65535).astype(int); q[:,0]+=65535-q.sum(1); o=np.where(q>0,o,0); return o.astype(np.uint8),q.astype(np.uint16)
def build(verbose=True):
    _,V,N,C,T=load(SRC); z=np.load(ROOT/'data/labels.npz'); L=z['names'][z['label']]; W=raw_weights(V,L); s=W.sum(1)
    if verbose: print('重みの合計のずれ（式の段階）',abs(s-1).max().round(6)); 
    W/=s[:,None]; W,n=seams(W,V,T,L)
    i,w=limit(W); 
    if verbose: print('骨',len(NAMES),'継ぎ目でならした点',n,'4 本を超えて捨てた重みの最大',(1-np.sort(W,1)[:,-4:].sum(1)).max().round(4))
    return V,N,C,T,L,i,w
# ---------------------------------------------------------------- 骨を動かす（numpy）
def quat_mat(q):
    x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0); return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(np.shape(x)+(3,3))
def fk(R,t=None):
    """R: 骨ごとの親から見た回転（3x3）、t: hips のずれ。返り値：世界の回転と関節の位置"""
    n=len(NAMES); G=np.zeros((n,3,3)); X=np.zeros((n,3))
    for i in range(n):
        p=PAR[i]
        if p<0: G[i]=R[i]; X[i]=REST[i]+(0 if t is None else t)
        else: G[i]=G[p]@R[i]; X[i]=X[p]+G[p]@(REST[i]-REST[p])
    return G,X
def skin(V,i,w,G,X):
    M=np.concatenate([G,(X-np.einsum('bij,bj->bi',G,REST))[:,:,None]],2); w=w/65535.; Q=np.einsum('vk,vkij->vij',w,M[i]); return np.einsum('vij,vj->vi',Q[:,:,:3],V)+Q[:,:,3]
if __name__=='__main__':
    V,N,C,T,L,i,w=build(); e,_=adjacency(T,len(V)); W=np.zeros((len(V),len(NAMES))); [np.add.at(W,(np.arange(len(V)),i[:,k]),w[:,k]/65535) for k in range(4)]; d=np.abs(W[e[:,0]]-W[e[:,1]]).sum(1); l=np.linalg.norm(V[e[:,0]]-V[e[:,1]],axis=1)
    k=np.argsort(-d/np.maximum(l,.002))[:3000]; from collections import Counter; print('重みが急に変わる辺の部品',Counter(tuple(sorted((L[a],L[b]))) for a,b in e[k]).most_common(14)); print('1 mm あたりの変化の最大',(d/np.maximum(l*1000,2)).max().round(3))
    for n in NAMES: print(f'{n:18s}',REST[IX[n]].round(4),'重みを持つ点',int((W[:,IX[n]]>0).sum()))
