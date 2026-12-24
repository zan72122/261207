"""入力の外形を輪切りにして関節の位置を実測する。左右対称なので +X 側（本人の左）だけ測り、反対側は鏡写し。
使い方: python measure.py  → joints.json と一覧を出す
決め方：高さや横位置は「太さの変わり目」で決め、奥行きは断面の中心（骨の少し前後の寄りは関節ごとに明記）を使う。"""
import json, numpy as np
from glb import load, ROOT, SRC
def loops(V,T,ax,c,keep=None):
    """軸 ax の位置 c での断面の輪。輪ごとに 中心・幅・面積・外形の点"""
    o=[k for k in range(3) if k!=ax]; s=V[:,ax]-c; s=np.where(np.abs(s)<1e-9,1e-9,s); q=s[T]; t=T[(q.min(1)<0)&(q.max(1)>0)]
    n=len(V); a=t[:,[0,1,2]].ravel(); b=t[:,[1,2,0]].ravel(); x=(s[a]*s[b]<0); lo=np.minimum(a,b)[x]; hi=np.maximum(a,b)[x]; k=lo*n+hi; u,i=np.unique(k,return_inverse=True); i=i.reshape(-1,2); A,B=u//n,u%n; w=s[A]/(s[A]-s[B]); P=(V[A]*(1-w)[:,None]+V[B]*w[:,None])[:,o]
    import scipy.sparse as sp, scipy.sparse.csgraph as cg
    m=len(u); G=sp.coo_matrix((np.ones(len(i)*2),(np.r_[i[:,0],i[:,1]],np.r_[i[:,1],i[:,0]])),(m,m)).tocsr(); nc,l=cg.connected_components(G,directed=False); out=[]
    for c_ in range(nc):
        idx=np.nonzero(l==c_)[0]
        if len(idx)<6: continue
        order=cg.depth_first_order(G,idx[0],directed=False,return_predecessors=False); p=P[order]; X,Y=p.T; cr=X*np.roll(Y,-1)-np.roll(X,-1)*Y; ar=cr.sum()/2
        if abs(ar)<1e-6: continue
        cen=np.array([((X+np.roll(X,-1))*cr).sum(),((Y+np.roll(Y,-1))*cr).sum()])/(6*ar); out.append(dict(c=cen,lo=p.min(0),hi=p.max(0),size=np.ptp(p,axis=0),area=abs(ar)))
    return sorted(out,key=lambda d:-d['area'])
def joints(V,T,L):
    """外形の特徴から関節を決める。L は頂点ごとの部品名。返り値：名前 → 座標（m）"""
    J={}; arm=lambda x:[q for q in loops(V,T,0,x) if .85<q['c'][0]<1.0][0]; leg=lambda y:[q for q in loops(V,T,1,y) if q['lo'][0]>-.001 and q['size'][0]<.16][0]
    # 肩：胴から離れて袖の太さに落ち着く所（高さが x=0.14 の 1.05 倍以下になる最初の x）
    ref=arm(.140)['size'][0]; xs=np.arange(.08,.14,.002); sh=next(x for x in xs if arm(x)['size'][0]<=1.05*ref); c=arm(sh)['c']; J['upperarm']=[sh,c[0],c[1]]
    # 手首：毛皮の袖口を出て、断面が一番細くなる所
    xs=np.arange(.436,.456,.001); wr=xs[np.argmin([arm(x)['area'] for x in xs])]; c=arm(wr)['c']; J['hand']=[wr,c[0],c[1]]
    # ひじ：肩と手首の中点（袖のしわの帯 x=0.25〜0.31 の中に入ることを確かめる）
    el=(sh+wr)/2; assert .25<el<.31; c=arm(el)['c']; J['forearm']=[el,c[0],c[1]]
    # 指の付け根：手の幅（奥行き）が親指を除いて一番広い所。親指：手のひらから分かれる所
    g=(L=='gloves')&(V[:,0]>0); J['fingers']=[.495,*np.median(V[g&(abs(V[:,0]-.495)<.004)&(V[:,2]<.045)][:,1:],0)]; J['fingertips']=[.519,*np.median(V[g&(abs(V[:,0]-.519)<.004)&(V[:,2]<.05)][:,1:],0)]; J['thumb']=[.458,.920,.032]
    # ひざ：横から見て前へ一番出る高さと、そのすぐ下の一番細い高さの間（出っ張り寄り 7:3。曲げの中心は膝頭のすぐ下にあるため）
    ys=np.arange(.29,.38,.003); s=[leg(y) for y in ys]; bump=ys[np.argmax([q['c'][1] for q in s])]; thin=ys[np.argmin([q['area'] for q in s])]; kn=thin+.7*(bump-thin); c=leg(kn)['c']; J['shin']=[c[0],kn,c[1]]
    # 足首：靴の筒の一番細い奥行きの 1.35 倍になる（足の甲が始まる）高さ
    ys=np.arange(.050,.125,.002); d=np.array([leg(y)['size'][1] for y in ys]); an=ys[np.nonzero(d>=1.35*d.min())[0].max()]; c=leg(an+.01)['c']; J['foot']=[c[0],an,c[1]]
    # 股関節：左右の脚が分かれる高さの断面の中心から x を取り、高さは「ひざが股関節と足首の中点」から決める
    ys=np.arange(.47,.53,.004); top=max(y for y in ys if len([q for q in loops(V,T,1,y) if q['lo'][0]>-.001 and .05<q['size'][0]<.16])); c=leg(top)['c']; J['thigh']=[c[0],2*kn-an,c[1]-.006]
    J['crotch_y']=float(top)
    # つま先：足の長さの 67%（足の指の付け根）
    f=(np.isin(L,['boots','boots1']))&(V[:,0]>0)&(V[:,1]<.04); z0,z1=V[f,2].min(),V[f,2].max(); J['toe']=[float(np.median(V[f,0])),.020,z0+.67*(z1-z0)]; J['toe_end']=[J['toe'][0],.020,z1]
    # 首：肌の横幅が一番細い高さ。頭：そこから上がってあごの付け根
    ys=np.arange(.975,1.02,.004); sk=L=='skin'; w=[np.abs(V[sk&(abs(V[:,1]-y)<.004),0]).max() for y in ys]; thin=ys[np.argmin(w)]; q=sk&(abs(V[:,1]-thin)<.006)&(V[:,2]<.07); zc=(V[q,2].min()+V[q,2].max())/2; J['neck']=[0,thin-.030,zc-.012]; J['head']=[0,thin+.030,zc+.002]
    # 胴：腰の帯の高さに spine、帯と肩の中間に chest。奥行きは身頃の面の前後の中心
    ws=float(np.median(V[L=='sash'][:,1])); J['waist_y']=ws; bo=(L=='bodice')&(abs(V[:,0])<.05)
    def zc(y): q=bo&(abs(V[:,1]-y)<.012); return (V[q,2].min()+V[q,2].max())/2
    cy=(ws+J['upperarm'][1])/2; J['spine']=[0,ws-.006,zc(ws+.02)-.006]; J['chest']=[0,cy,zc(cy)-.006]; J['hips']=[0,J['thigh'][1]+.012,zc(.62)-.004]
    J['shoulder']=[.022,J['upperarm'][1]+.004,J['upperarm'][2]]; J['head_end']=[0,float(V[:,1].max()),J['head'][2]]
    return {k:(np.round(np.array(v,float),4).tolist() if not np.isscalar(v) else round(v,4)) for k,v in J.items()}
if __name__=='__main__':
    j,V,N,C,T=load(SRC)
    z=np.load(ROOT/'data/labels.npz'); J=joints(V,T,z['names'][z['label']]); json.dump(J,open(ROOT/'data/joints.json','w'),indent=1); [print(k,v) for k,v in J.items()]
    if '-v' not in __import__('sys').argv: raise SystemExit
    print('腕 x: 中心y 中心z 高さ 奥行 面積cm2')
    for x in np.arange(.06,.48,.01):
        l=loops(V,T,0,x); l=[q for q in l if q['c'][0]>.8 and q['c'][0]<1.0][:3]; print(f'{x:.3f}',*[f"[{q['c'][0]:.4f} {q['c'][1]:.4f} | {q['size'][0]*100:.1f} {q['size'][1]*100:.1f} | {q['area']*1e4:.1f}]" for q in l])
    print('脚 y: 中心x 中心z 幅 奥行')
    for y in np.arange(.01,.64,.015):
        l=[q for q in loops(V,T,1,y) if q['lo'][0]>-.001 and q['size'][0]<.16]; print(f'{y:.3f}',*[f"[{q['c'][0]:.4f} {q['c'][1]:.4f} | {q['size'][0]*100:.1f} {q['size'][1]*100:.1f} | {q['area']*1e4:.1f}]" for q in l[:2]])
    print('胴と首 y')
    for y in np.arange(.60,1.06,.015):
        l=[q for q in loops(V,T,1,y) if abs(q['c'][0])<.01]; print(f'{y:.3f}',*[f"[{q['c'][1]:.4f} | {q['size'][0]*100:.1f} {q['size'][1]*100:.1f}]" for q in l[:3]])
