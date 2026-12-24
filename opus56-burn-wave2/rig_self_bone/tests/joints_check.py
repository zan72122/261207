"""関節の太さ（Tポーズを 1 としたとき、曲げたときの断面の太さ）と、スカートのすそ・髪の毛先の揺れ幅"""
from verify import *; from scipy.spatial import ConvexHull
def ring(m,P):
    q=P[m]; c=q-q.mean(0); u=np.linalg.svd(c,full_matrices=False)[2]; return np.sqrt(ConvexHull(c@u[:2].T).volume)
X=np.abs(V[:,0]); arm=grp('bodice')&(X>.13); leg=grp('legs'); J_=json.load(open(R/'data/joints.json')); RG={}
for s,g in(('左',V[:,0]>0),('右',V[:,0]<0)):
    for n,c,m,h in(('ひじ',J_['forearm'][0],arm,.007),):
        for o in(-.02,0,.02): RG[f'{s}ひじ{o*100:+.0f}cm']=np.nonzero(g&m&(abs(X-c-o)<h))[0]
    for o in(-.02,0,.02): RG[f'{s}ひざ{o*100:+.0f}cm']=np.nonzero(g&leg&(abs(V[:,1]-J_['shin'][1]-o)<.012))[0]
    RG[f'{s}肩']=np.nonzero(g&grp('bodice')&(abs(X-.135)<.006)&(V[:,1]>.86))[0]; RG[f'{s}足首']=np.nonzero(g&grp('boots')&(abs(V[:,1]-.085)<.006))[0]; RG[f'{s}手首']=np.nonzero(g&grp('gloves')&(abs(X-.449)<.006))[0]
base={k:ring(v,V) for k,v in RG.items()}; hem=[np.nonzero(grp('hem')&(np.abs((np.degrees(np.arctan2(V[:,0],V[:,2]-.026))-az+180)%360-180)<8))[0] for az in(0,90,180,-90)]; tip=[np.nonzero(grp('hair')&(V[:,1]<.95)&(s*V[:,0]>.03))[0] for s in(1,-1)]; hi=nm.index('head'); hp=nm.index('hips')
for a in j['animations']:
    tr=tracks(a); ts=next(iter(tr.values()))[0]; mn={k:9 for k in RG}; H=[];K=[]
    for t in ts[::2]:
        G=pose(tr,float(t)); P=deform(G); [mn.__setitem__(k,min(mn[k],ring(v,P)/base[k])) for k,v in RG.items()]
        loc=lambda q,b:(q-G[b][:3,3])@G[b][:3,:3]; H.append([loc(P[h],hp).mean(0) for h in hem]); K.append([loc(P[h],hi).mean(0) for h in tip])
    H=np.array(H);K=np.array(K); print(f"【{a['name']}】いちばん細くなったとき:",{k:round(float(v),2) for k,v in mn.items() } if "-v" in sys.argv else ("最小",round(float(min(mn.values())),3),min(mn,key=mn.get))); print('   骨盤から見たすその揺れ幅 mm（前・左・後・右）',np.linalg.norm(np.ptp(H,axis=0),axis=1).round(3)*1000,' 頭から見た毛先の揺れ幅 mm（左・右）',np.linalg.norm(np.ptp(K,axis=0),axis=1).round(4)*1000)
