"""地面。(1) 街路の帯: 路面・踏み跡・雪堤を真上から 2.5cm 刻みで測り、20cm 格子の面と、法線・材質の画像にする (2) それ以外の雪面: B3 の地形を距離に応じて軽くする"""
from common import *
import mats as MT, time, sys, cv2
import rt
from core import ground as GR
from reduce import GROUND, tiles, pack, WALK
RES=.025;W=256*2;HW=W*RES/2;Y0,Y1=-26.,204.4;NY=int(round((Y1-Y0)/RES))
if __name__=='__main__':
    t0=time.time();data=[load(n) for n in DISTRICTS];cuts=[c for d in data for c in d['cuts']];dl=[c for d in data for c in d['delta']];Z=GR.build(cuts,dl,True,1.);print('雪面',[len(z['F']) for z in Z],round(time.time()-t0,1))
    save('ground_zones.pkl',Z);st=data[1];src=[];tag=[]
    for k,m in st['meshes'].items():
        if k in GROUND or k.startswith('lane') and not k=='lanewall' or k=='plaza' or k=='kerb': src.append(m);tag.append(k)
    src.append(data[0]['meshes']['snow']);tag.append('snow');src+=Z[:2];tag+=['z0','z1'];src.append(data[3]['meshes']['pave']);tag.append('pave')
    for k in('roads','plots','stairs','trods','sledruts'): src.append(data[2]['meshes'][k]);tag.append('town_'+k)
    sc=rt.scene([(m['V'],m['F']) for m in src]);off=np.cumsum([0]+[len(m['F']) for m in src]);mat=np.concatenate([np.array([MT.IDS[q] for q in m['mats']])[m['M']] for m in src])
    yy=Y0+(np.arange(NY)+.5)*RES;sx=T.street_x(yy);uu=(np.arange(W)+.5)*RES-HW;X=sx[:,None]+uu[None];Y=np.repeat(yy[:,None],W,1);zt=T.street_z(np.clip(yy,-26,204))[:,None]+3.2
    o=np.stack([X.ravel(),Y.ravel(),np.broadcast_to(zt,X.shape).ravel()],-1).astype(np.float32);tt,sh,pr=rt.hit(sc,o,np.broadcast_to(np.array([0,0,-1.],np.float32),o.shape));tt=tt.reshape(NY,W);sh=sh.reshape(NY,W);ok=np.isfinite(tt);M=np.where(ok,mat[np.minimum(off[sh]+pr.reshape(NY,W),len(mat)-1)],MT.IDS['snow']);H=np.where(ok,np.broadcast_to(zt,X.shape)-tt,np.nan)
    print('外れ',(~ok).mean(),'当たった元',{tag[k]:round(float((sh==k).mean()),3) for k in np.unique(sh)});H=np.where(np.isnan(H),np.broadcast_to(zt-3.2,X.shape),H).astype(np.float32)
    save('street_raster.pkl',dict(H=H,M=M.astype(np.uint16),sx=sx,yy=yy,res=RES,hw=HW));import collections;c=collections.Counter(M.ravel().tolist());print({(MT.NAMES+MT.EXTRA)[k]:round(v/M.size,3) for k,v in c.most_common(20)},round(time.time()-t0,1))
    # 20cm 格子
    S=9;Hs=cv2.GaussianBlur(H,(0,0),2.2);iy=np.r_[np.arange(0,int((62-Y0)/RES),9),np.arange(int((62-Y0)/RES),NY-1,12),NY-1];ix=np.r_[np.arange(0,W-1,S),W-1];gz=Hs[np.ix_(iy,ix)];gx=X[np.ix_(iy,ix)];gy=Y[np.ix_(iy,ix)];a,b=gz.shape;ex=np.r_[0,b-1];gz[:,ex]-=.05
    dzy,dzx=np.gradient(cv2.GaussianBlur(H,(0,0),4),RES);dsx=np.gradient(sx,RES)[:,None];N=nrm(np.stack([-dzx,-(dzy-dzx*dsx),np.ones_like(dzx)],-1))[np.ix_(iy,ix)]
    I=np.arange(a*b).reshape(a,b);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);dg=np.abs(gz.ravel()[q[:,0]]-gz.ravel()[q[:,2]])<np.abs(gz.ravel()[q[:,1]]-gz.ravel()[q[:,3]]);F=np.concatenate([q[dg][:,[0,1,2]],q[dg][:,[0,2,3]],q[~dg][:,[0,1,3]],q[~dg][:,[1,2,3]]])
    g=dict(V=np.stack([gx,gy,gz],-1).reshape(-1,3),N=N.reshape(-1,3),UV=np.stack([np.broadcast_to(uu[ix][None],gx.shape),gy],-1).reshape(-1,2),F=F);save('street_ground.pkl',g);print('街路の面',len(F))
    # ほかの雪面: 街路の帯の内側は除く
    O=[]
    for i,z in enumerate(Z[1:],1):
        V=z['V'];F=z['F'].astype(np.int64);c=V[F].mean(1);k=np.ones(len(F),bool)
        if i<3: k&=~((np.abs(c[:,0]-T.street_x(c[:,1]))<HW-1.2)&(c[:,1]>Y0+1)&(c[:,1]<Y1-3))
        if i==2: k&=c[:,1]<470
        if i==3: k&=(c[:,1]<470)&(np.abs(c[:,0])<700)&(c[:,1]>-420)
        q=tiles(dict(z,F=F[k],M=z['M'][k],R=z['R'][k]),0,[MT.IDS[a] for a in z['mats']],'ground','ground',emin=.03 if i==1 else .15);O.append(q)
    q=pack([(o['V'],o['N'],o['UV'],o['F'],o['mat'],o['r'],0) for o in O]);save('ground_rest.pkl',q);print('そのほかの雪面',len(q['F']),round(time.time()-t0,1))
