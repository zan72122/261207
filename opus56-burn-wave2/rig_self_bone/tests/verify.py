"""納品する GLB そのものを読み、骨を動かして数える検査（作るときのコードの計算結果は使わない）。
python verify.py [x.glb] [--step 2]"""
import bpy, sys, json, numpy as np; from pathlib import Path; from mathutils.bvhtree import BVHTree; from collections import Counter
R=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(R/'src')); from glb import read, acc
fn=next((a for a in sys.argv[1:] if a.endswith('.glb')),str(R/'princess_rigged.glb')); step=int(sys.argv[sys.argv.index('--step')+1]) if '--step' in sys.argv else 2
j,d=read(fn); pr=j['meshes'][0]['primitives'][0]; at=pr['attributes']; V=acc(j,d,at['POSITION']).astype(float); T=acc(j,d,pr['indices']).reshape(-1,3).astype(int); JI=acc(j,d,at['JOINTS_0']).astype(int); Wq=acc(j,d,at['WEIGHTS_0']).astype(int); W=Wq/65535.
sk=j['skins'][0]; jn=sk['joints']; nm=[j['nodes'][i]['name'] for i in jn]; IB=acc(j,d,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float); par={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])}
z=np.load(R/'data/labels.npz'); L=z['names'][z['label']]
if __name__=='__main__': print('骨',len(jn),'／重みの合計が 65535 でない点',int((Wq.sum(1)!=65535).sum()),'／影響する骨の最大',int((Wq>0).sum(1).max()),'／重み 0 の点',int((Wq.max(1)==0).sum()),'／動き',[(a['name'],round(float(j['accessors'][a['samplers'][0]['input']]['max'][0]),3)) for a in j['animations']])
def qm(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def tracks(a):
    o={}
    for c in a['channels']: s=a['samplers'][c['sampler']]; o[(c['target']['node'],c['target']['path'])]=(acc(j,d,s['input'])[:,0].astype(float),acc(j,d,s['output']).astype(float))
    return o
def pose(tr,t):
    G={}
    def g(i):
        if i in G: return G[i]
        n=j['nodes'][i]; q=np.array(n.get('rotation',[0,0,0,1.])); x=np.array(n.get('translation',[0,0,0.]))
        for p in('rotation','translation'):
            if (i,p) in tr:
                ts,v=tr[(i,p)]; k=int(np.clip(np.searchsorted(ts,t)-1,0,len(ts)-2)); u=np.clip((t-ts[k])/(ts[k+1]-ts[k]),0,1); r=v[k]*(1-u)+v[k+1]*u
                if p=='rotation': q=r/np.linalg.norm(r)
                else: x=r
        M=np.eye(4); M[:3,:3]=qm(q); M[:3,3]=x; G[i]=g(par[i])@M if i in par else M; return G[i]
    return np.array([g(i) for i in jn])
def deform(G): M=G@IB; Q=np.einsum('vk,vkij->vij',W,M[JI]); return np.einsum('vij,vj->vi',Q[:,:3,:3],V)+Q[:,:3,3]
grp=lambda *n:np.isin(L,n); tri=lambda m:T[m[T].all(1)]
G_={'スカート':grp('skirt','hem','flakes','flakes1'),'脚':grp('legs','boots','boots1','bootcuffs')|(grp('bloomers')&(V[:,1]<.50)),'左脚':(grp('legs','boots','boots1','bootcuffs','bloomers'))&(V[:,0]>.004)&(V[:,1]<.50),'右脚':(grp('legs','boots','boots1','bootcuffs','bloomers'))&(V[:,0]<-.004)&(V[:,1]<.50),
 '前腕と手':(grp('cuffs','gloves')|(grp('bodice','trims')&(np.abs(V[:,0])>.27))),'腰から下の服':grp('skirt','hem','flakes','flakes1','sash','bows','bows1'),'胴':grp('bodice','trims','trims1')&(np.abs(V[:,0])<.085),'髪':grp('hair','hair1')&(V[:,1]<1.04),'襟と肩':grp('collar','bodice')&(V[:,1]>.86)}
PAIRS=[('スカート','脚'),('左脚','右脚'),('前腕と手','腰から下の服'),('前腕と手','胴'),('髪','襟と肩')]; TR={k:tri(m) for k,m in G_.items()}
def hits(P,a,b): A=BVHTree.FromPolygons(P.tolist(),TR[a].tolist(),all_triangles=True); B=BVHTree.FromPolygons(P.tolist(),TR[b].tolist(),all_triangles=True); return A.overlap(B)
E=np.unique(np.sort(np.concatenate([T[:,[i,(i+1)%3]] for i in range(3)]),1),axis=0); l0=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1); big=l0>.0015
if __name__=='__main__': print('Tポーズでの重なり（組）',{f'{a}×{b}':len(hits(V,a,b)) for a,b in PAIRS})
def test(a):
    out=[]
    tr=tracks(a); ts=next(iter(tr.values()))[0]; H=Counter(); worst={}; ymin=[];st=[];foot=[];prev=None;tip=[];ang=[]
    for f in range(0,len(ts),step):
        G=pose(tr,ts[f]); P=deform(G); r=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1); q=r[big]/l0[big]; st.append((np.percentile(q,99.5),(q>2).sum(),(r-l0).max()*1000,(q<.35).sum())); ymin.append(P[:,1].min()*1000); foot.append((P[G_['左脚'],1].min(),P[G_['右脚'],1].min()))
        for a_,b_ in PAIRS:
            h=len(hits(P,a_,b_)); H[(a_,b_)]=max(H[(a_,b_)],h)
            if h and h==H[(a_,b_)]: worst[(a_,b_)]=round(float(ts[f]),2)
        tip.append(P[[int(np.argmax(V[:,1])),int(np.argmin(np.linalg.norm(V-[0,.86,.09],axis=1)))]])
    st=np.array(st); ymin=np.array(ymin); tip=np.array(tip); out.append(f"【{a['name']}】{len(ts)} コマ  伸び 99.5%点 {st[:,0].max():.2f} 倍・2 倍超の辺 {int(st[:,1].max())}・最大の伸び {st[:,2].max():.1f} mm・35% 未満に縮む辺 {int(st[:,3].max())}  足もとの最低 {ymin.min():.1f}〜{ymin.max():.1f} mm  頭頂の動く幅 {np.ptp(tip[:,0],axis=0).round(4)*1000} mm 胸 {np.ptp(tip[:,1],axis=0).round(4)*1000} mm")
    out.append('   重なり（最大の組数 @秒） '+str({f'{x}×{y}':(H[(x,y)],worst.get((x,y))) for x,y in PAIRS}))
    e=[max(np.abs(tr[k][1][0]-tr[k][1][-1]).max() if np.dot(tr[k][1][0],tr[k][1][-1])>0 or k[1]!='rotation' else np.abs(tr[k][1][0]+tr[k][1][-1]).max() for k in tr)]; out.append(f'   最初と最後のコマの差の最大 {e[0]:.1e}'); return '\n'.join(out)
if __name__=='__main__':
    import multiprocessing as mp
    with mp.get_context('fork').Pool(3) as p: [print(x) for x in p.imap(test,j['animations'])]
