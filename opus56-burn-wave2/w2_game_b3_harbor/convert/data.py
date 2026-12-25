"""画面側が読む小さなデータ: data.json(材質表・灯り群・物の一覧・当たりの形・雪の落ちる先)、walk.png(歩ける升目と高さ)、cam.png(視点だけが避ける地面と立体の升)、sky.png(空)、street_n/c.webp(街路の細かい凹凸と色)"""
from common import *
import json, collections, sys, time, cv2, rt, mats as MT
from groups import TG, TN
from scipy.spatial import cKDTree
from scipy import ndimage
t0=time.time();OUT=sys.argv[1] if len(sys.argv)>1 else ROOT+'/dist';log=lambda *a:print(f'[{time.time()-t0:5.1f}]',*a,flush=True);rng=np.random.default_rng(3)
S=get('structs.pkl');E=get('sem.pkl');I=json.load(open(f'{WORK}/obj_ids.json'))['ids'];L=get('lights.pkl');six={e['id']:i for i,e in enumerate(S)};Z=np.load(f'{WORK}/baked.npz');V,N,F,cap,ob=Z['V'],Z['N'],Z['F'].astype(np.int64),Z['cap'],Z['obj'].astype(int);GF=json.load(open(B3+'/render/gains.json'));K=np.array(GF['wb'])*GF['exp']
G0=len(S);oi=np.where(ob>=65534,G0+ob-65534,ob);fo=oi[F[:,0]];fc=(cap[F]>0).any(1)
# ---- 空
sky=np.load(B3+'/build/sky.npy')*K*GF['gain'][0];H,W=sky.shape[:2]   # 行=天頂→天底, 列=方位角(北=0,東=90)
th=(np.arange(H)+.5)/H*np.pi;ph=(np.arange(W)+.5)/W*2*np.pi;st,ct=np.sin(th),np.cos(th);s=sky[::8,::8];th,ph=th[::8],ph[::8];D=np.stack(np.broadcast_arrays(np.sin(th)[:,None]*np.sin(ph)[None],np.sin(th)[:,None]*np.cos(ph)[None],np.cos(th)[:,None]),-1);w=np.sin(th)[:,None]*(np.pi/len(th))*(2*np.pi/len(ph))
up=s.copy();up[D[...,2]<-.02]=0;x,y,z=D[...,0],D[...,1],D[...,2];Bs=[.282095*np.ones_like(x),.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)];SH=[[float((up[...,c]*b*w).sum())*a for c in range(3)] for b,a in zip(Bs,[np.pi]+[2.0944]*3+[.785398]*5)]   # 放射照度(E)の係数
r0,r1=0,int(H*.56);im=cv2.resize(sky[r0:r1],(1024,288),interpolation=cv2.INTER_AREA);e=np.clip((np.log2(np.maximum(im,2**-8))+8)/12.5,0,1)*65535;e=e.round().astype(np.uint32);hi=(e>>8).astype(np.uint8);lo=(e&255).astype(np.uint8);cv2.imwrite(OUT+'/sky.png',np.concatenate([hi,lo],0)[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,9]);log('空 放射照度 上向き',[round(SH[0][c]*.282095+SH[2][c]*.488603+SH[6][c]*.315392*2,3) for c in range(3)])
# ---- 街路の凹凸と色
R=get('street_raster.pkl');h=R['H'];M=R['M'];b4=cv2.GaussianBlur(h,(0,0),4);gy,gx=np.gradient(h-b4,R['res']);cav=h-cv2.GaussianBlur(h,(0,0),9);tb=MT.table();CA=np.array([np.array(t['a'])*.5+np.array(t['b'])*.5 for t in tb]);SW=np.array([t['snow'] for t in tb])[:,None];CA=CA*(1-SW)+np.array([.79,.85,.90])*SW;C=CA[np.minimum(M,len(CA)-1)];sn=np.array(['snow' in t['name'] or t['snow']>.5 for t in tb])[M].astype(np.float32)
C=cv2.GaussianBlur(C.astype(np.float32),(0,0),.6);sg=lambda c:np.clip(np.where(c<=.0031308,12.92*c,1.055*np.maximum(c,1e-9)**(1/2.4)-.055),0,1);u8=lambda x:np.clip(np.round(x*255),0,255).astype(np.uint8)
nim=np.stack([u8(.5+.5*np.clip(gx,-1,1)),u8(.5+.5*np.clip(gy,-1,1)),u8(.5+np.clip(cav/.12,-.5,.5))],-1);cim=u8(sg(C))
def cols(im):
    im=cv2.resize(im,(500,8960),interpolation=cv2.INTER_AREA);q=np.pad(im,((32,32),(6,6),(0,0)),'edge');return np.concatenate([q[k*2240:k*2240+2304] for k in range(4)],1)
for n,im,q in(('street_n',nim,86),('street_c',cim,84)): cv2.imwrite(f'{OUT}/{n}.webp',cols(im)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
log('街路の画像',[os.path.getsize(f'{OUT}/{n}.webp')//1000 for n in('street_n','street_c')],'KB')
# ---- 歩ける升目
names=np.array([e['name'] for e in S]+['core0','core1']);dist=np.array([e['dist'] for e in S]+['core','core']);types=np.array([e['type'] for e in E]+['ground','ground']);RES=.25;X0,Y0,X1,Y1=-50.,-10.,32.,332.;nx,ny=int((X1-X0)/RES),int((Y1-Y0)/RES);xx=X0+(np.arange(nx)+.5)*RES;yy=Y0+(np.arange(ny)+.5)*RES;XX,YY=np.meshgrid(xx,yy)
gn=np.array([(t=='ground' and n not in('litter',)) or n in('core0','core1','pier_deck','pave') for t,n in zip(types,names)]);skip=np.array([n in('strings','eavewire','festoon','lines','trails','thinice','quay_ice','coping_ice') or n.startswith(('crumb','chunk','litter')) for n in names]);gf=gn[fo]&~fc;solid=~gn[fo]&~skip[fo]&~fc
c=V[F].mean(1);near=(c[:,0]>X0-4)&(c[:,0]<X1+4)&(c[:,1]>Y0-4)&(c[:,1]<Y1+4);sg_=rt.scene([(V,F[gf&near])]);ss=rt.scene([(V,F[solid&near])]);sx=T.street_x(np.clip(YY,-26,204));stz=T.street_z(np.clip(YY,-26,204));street=(np.abs(XX-sx)<5.6)&(YY<204);quay=(YY>186)&(YY<206)&(XX>-48)&(XX<30);tt_=np.clip((YY-204.6)/125.4,0,1);pier=(YY>=203)&(np.abs(XX-(-13-10*tt_))<9);plaza=(XX>-20)&(XX<-3)&(YY>92)&(YY<106);A=street|quay|pier|plaza
zr=np.where(street,stz,np.where(plaza,15.2,2.6));i=np.flatnonzero(A.ravel());o=np.stack([XX.ravel()[i],YY.ravel()[i],zr.ravel()[i]+2.6],-1);dn=np.broadcast_to([0,0,-1.],o.shape);tt,_,_=rt.hit(sg_,o,dn);g=o[:,2]-tt;ok=np.isfinite(tt)&(np.abs(g-zr.ravel()[i])<2.4);g=np.where(ok,g,0)
o2=o.copy();o2[:,2]=g+1.7;b=np.zeros(len(i),bool);b|=rt.blocked(ss,o2,dn,np.full(len(i),1.52))
for zz in(.35,.9,1.45):
    for a in np.arange(12)*np.pi/6: d=np.broadcast_to([np.cos(a),np.sin(a),0],o.shape);o3=o.copy();o3[:,2]=g+zz;b|=rt.blocked(ss,o3,d,np.full(len(i),.40))
hg=np.zeros(nx*ny);hg[i]=g;hg=hg.reshape(ny,nx);wk=np.zeros(nx*ny,bool);wk[i]=ok&~b;wk=wk.reshape(ny,nx)
CO=[];wp=walk_points();KW2=cKDTree(wp[:,:2])
for e in E:
    c_=e['collision']
    if not c_['solid']: continue
    if c_.get('parts'):
        CO+=[[0]+q['center']+[round(q['size'][0]/2,2),round(q['size'][2]/2,2),round(q['size'][1]/2,2),q.get('yaw',0)] for q in c_['parts'] if KW2.query(q['center'][:2])[0]-max(q['size'][0],q['size'][2])/2<16];continue
    r=c_['radius'] if c_['shape']=='cylinder' else np.hypot(c_['size'][0],c_['size'][2])/2
    if KW2.query(c_['center'][:2])[0]-r>16: continue
    CO.append([1]+c_['center']+[c_['radius'],c_['height']/2,0,0] if c_['shape']=='cylinder' else [0]+c_['center']+[round(c_['size'][0]/2,2),round(c_['size'][2]/2,2),round(c_['size'][1]/2,2),c_['yaw']])
def sdf(P):   # 画面側の nav.js と同じ形
    m=np.full(len(P),9.)
    for t,x,y,z,a_,b_,c_,w in CO:
        r=(a_ if t==1 else np.hypot(a_,b_))+.4;j=np.flatnonzero((np.abs(P[:,0]-x)<r)&(np.abs(P[:,1]-y)<r))
        if not len(j): continue
        q=P[j]-[x,y,z]
        if t==1: D=np.stack([np.hypot(q[:,0],q[:,1])-a_,np.abs(q[:,2])-b_],1)
        else: D=np.stack([np.abs(q[:,0]*np.cos(w)+q[:,1]*np.sin(w))-a_,np.abs(-q[:,0]*np.sin(w)+q[:,1]*np.cos(w))-b_,np.abs(q[:,2])-c_],1)
        m[j]=np.minimum(m[j],np.minimum(D.max(1),0)+np.linalg.norm(np.maximum(D,0),axis=1))
    return m
j=np.flatnonzero(wk.ravel());P0=np.stack([XX.ravel()[j],YY.ravel()[j],hg.ravel()[j]],-1);bad=(sdf(P0+[0,0,.5])<.17)|(sdf(P0+[0,0,1.1])<.17);wk.ravel()[j[bad]]=False;log('当たりの形で閉じた升',int(bad.sum()),'/',len(j))
sl=np.hypot(*np.gradient(np.where(wk,hg,np.nan),RES));wk&=~(np.nan_to_num(sl)>.75)
hb=hg.copy();hb[~wk]=np.nan   # 高さをなめらかに(滑走)
w_=ndimage.gaussian_filter(wk.astype(float),1.6);hs=ndimage.gaussian_filter(np.where(wk,hg,0),1.6)/np.maximum(w_,1e-6);lb,n=ndimage.label(wk);s0=lb[int((0-Y0)/RES),int((.62-X0)/RES)];wk=lb==s0;log('歩ける升',int(wk.sum()),'開始点の番号',s0,'y の端',yy[wk.any(1)].min(),yy[wk.any(1)].max(),'x',xx[wk.any(0)].min(),xx[wk.any(0)].max())
e=np.clip((hs+4)/48*65535,0,65535).round().astype(np.uint32)*wk;cv2.imwrite(OUT+'/walk.png',np.stack([wk*255,e&255,e>>8],-1).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9]);np.save(f'{WORK}/walk.npy',np.where(wk,hs,np.nan))
# ---- 視点だけが避ける形: cam.png = [地面の高さ | 立体の升 下24段 | 上24段]。当たりの箱から外へ出ている壁・軒・石垣と、歩けない丘もここに入る
CR=.3;cx0,cy0,cw_,ch_=-60.,-21.,340,800;VX,VY=np.meshgrid(cx0+(np.arange(cw_)+.5)*CR,cy0+(np.arange(ch_)+.5)*CR);qw=np.stack([VX.ravel(),VY.ravel()],-1);al=gn[fo]&(c[:,0]>cx0-9)&(c[:,0]<cx0+cw_*CR+9)&(c[:,1]>cy0-9)&(c[:,1]<cy0+ch_*CR+9)
tt=rt.hit(rt.scene([(V,F[al])]),np.concatenate([qw,np.full((len(qw),1),70.)],1),np.broadcast_to([0,0,-1.],(len(qw),3)))[0];fl=np.where(np.isfinite(tt),70-tt,.35).clip(.35,60).reshape(ch_,cw_);base=np.floor(fl/CR).astype(int)-1
kt=np.isin(types,['building','fence','church','lighthouse','rock','crane','pier','ship'])&~np.isin(names,['strings','eavewire','festoon','lines']);j=np.flatnonzero(kt[fo]&(KW2.query(c[:,:2],distance_upper_bound=16)[0]<16));tr=V[F[j]].astype(float);sz=np.ptp(tr,axis=1).max(1);nn_=np.clip(np.ceil(sz/.12),1,60).astype(int);bits=np.zeros((ch_,cw_),np.uint64);PK=[]
for k in np.unique(nn_):
    q=tr[nn_==k]
    for q in np.array_split(q,max(1,len(q)*k*k//4000000+1)):
        u=(np.arange(k)+.5)/k if k>1 else np.array([1/3]);a_,b_=np.meshgrid(u,u);m=a_+b_<=1.0001;a_,b_=a_[m],b_[m];p=(q[:,None,0]*(1-a_-b_)[None,:,None]+q[:,None,1]*a_[None,:,None]+q[:,None,2]*b_[None,:,None]).reshape(-1,3)
        g3=np.floor((p-[cx0,cy0,0])/CR).astype(int);m=(g3[:,0]>=0)&(g3[:,0]<cw_)&(g3[:,1]>=0)&(g3[:,1]<ch_);p,g3=p[m],g3[m];lv=g3[:,2]-base[g3[:,1],g3[:,0]];m=(lv>=0)&(lv<48);p,g3,lv=p[m],g3[m],lv[m]
        if len(p): h_=np.floor((p-[cx0,cy0,0])/.1).astype(np.int64);PK.append(np.concatenate([p,g3[:,:2],lv[:,None]],1)[np.unique((h_[:,0]*3000+h_[:,1])*2000+h_[:,2],return_index=True)[1]])
PK=np.concatenate(PK);h_=np.floor((PK[:,:3]-[cx0,cy0,0])/.1).astype(np.int64);PK=PK[np.unique((h_[:,0]*3000+h_[:,1])*2000+h_[:,2],return_index=True)[1]];PK=PK[np.argsort(PK[:,1],kind='stable')];p=PK[:,:3];g3=PK[:,3:].astype(int)
sd=np.full(len(p),9.)
for t,x,y,z,a_,b_,c_,w in CO:   # sdf と同じ形。点を y の順に並べ、近い所だけ計算する
    r=(a_ if t==1 else np.hypot(a_,b_))+.1;s0_,s1_=np.searchsorted(p[:,1],[y-r,y+r]);k=s0_+np.flatnonzero(np.abs(p[s0_:s1_,0]-x)<r)
    if not len(k): continue
    q=p[k]-[x,y,z]
    if t==1: D=np.stack([np.hypot(q[:,0],q[:,1])-a_,np.abs(q[:,2])-b_],1)
    else: D=np.stack([np.abs(q[:,0]*np.cos(w)+q[:,1]*np.sin(w))-a_,np.abs(-q[:,0]*np.sin(w)+q[:,1]*np.cos(w))-b_,np.abs(q[:,2])-c_],1)
    sd[k]=np.minimum(sd[k],D.max(1))
jw=np.flatnonzero(wk.ravel());d_,q=cKDTree(np.stack([XX.ravel()[jw],YY.ravel()[jw]],-1)).query(np.stack([cx0+(g3[:,0]+.5)*CR,cy0+(g3[:,1]+.5)*CR],-1));hz=hs.ravel()[jw][q];m=(sd>.03)&~((d_<.56)&(p[:,2]>hz-.3)&(p[:,2]<hz+1.75));g3=g3[m];np.bitwise_or.at(bits,(g3[:,1],g3[:,0]),np.uint64(1)<<g3[:,2].astype(np.uint64))
pl=lambda s:((bits>>np.uint64(s))&np.uint64(255)).astype(np.uint8);e=np.clip((fl+4)/72*65535,0,65535).round().astype(np.uint32);e3=np.stack([e>>8,e&255,e*0],-1).astype(np.uint8);im=np.concatenate([e3,np.stack([pl(0),pl(8),pl(16)],-1),np.stack([pl(24),pl(32),pl(40)],-1)],1);cv2.imwrite(OUT+'/cam.png',im[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,9]);log('視点の升',int(sum(((bits>>np.uint64(k))&np.uint64(1)).sum() for k in range(48))),'個',os.path.getsize(OUT+'/cam.png')//1000,'KB')
# ---- 雪の落ちる先: 冠の上の点 → 軒の外へ → 真下
i=np.flatnonzero(fc&(fo<G0));a=np.linalg.norm(np.cross(V[F[i,1]]-V[F[i,0]],V[F[i,2]]-V[F[i,0]]),axis=1)/2;KW=cKDTree(walk_points());D=KW.query(c[i])[0];tg=np.array([TN.index(e['snow']['group']) if e['snow'] else -1 for e in E]);k=(tg[fo[i]]>=0)&(N[F[i]].mean(1)[:,2]>.15);i,a,D=i[k],a[k],D[k];tot=np.bincount(fo[i],a,G0);dm=np.full(G0,1e9);np.minimum.at(dm,fo[i],D)
ns=np.where(dm<45,np.clip(np.round(tot*.55),1,16),np.where(dm<160,np.clip(np.round(tot*.05),1,3),1));ns[tot<.03]=0;ex=ns[fo[i]]*a/np.maximum(tot[fo[i]],1e-9);pick=np.repeat(i,rng.poisson(ex));rb=rng.random((len(pick),2));fl=rb.sum(1)>1;rb[fl]=1-rb[fl];p=V[F[pick,0]]*(1-rb.sum(1))[:,None]+V[F[pick,1]]*rb[:,:1]+V[F[pick,2]]*rb[:,1:];nn=N[F[pick]].mean(1);sl=nn[:,:2].astype(float);l=np.linalg.norm(sl,axis=1);r=rng.random(len(pick))*6.283;sl=np.where(l[:,None]>.22,sl/np.maximum(l,1e-6)[:,None],np.stack([np.cos(r),np.sin(r)],-1))
bare=rt.scene([(V,F[~fc])]);best=np.full((len(p),4),np.nan);dn=np.broadcast_to([0,0,-1.],p.shape)
for step in np.r_[np.arange(.25,3,.3),np.arange(3,9,.6)]:
    j=np.flatnonzero(np.isnan(best[:,0]));o=p[j].astype(float).copy();o[:,:2]+=sl[j]*step;o[:,2]+=.3;tt,_,pr=rt.hit(bare,o,dn[j]);z=o[:,2]-tt;g=np.isfinite(tt)&(z<p[j,2]-np.minimum(.75,.3+0*z));q=np.maximum(0,p[j,2]-z);best[j[g]]=np.c_[o[g,:2]+sl[j[g]]*(.12+.05*np.minimum(q[g],6))[:,None],z[g],step*np.ones(g.sum())]
g=~np.isnan(best[:,0]);o=best[g,:3].copy();o[:,2]+=.6;tt,_,_=rt.hit(bare,o,dn[:g.sum()]);best[g,2]=np.where(np.isfinite(tt),o[:,2]-tt,best[g,2]);ix={six.get(k,-9):j for j,k in enumerate(I)};own=fo[pick];P=[[ix[own[j]]]+np.round(np.r_[p[j],best[j,:3]],2).tolist() for j in np.flatnonzero(g&(best[:,2]>-.6)) if own[j] in ix];log('雪の落ちる点',len(P),'/',len(p))
# ---- 物の一覧(番号=GLB の _B.x)
TY=['prop','building','lamp','church','ship','lighthouse','tree','snowman','character','animal','boat','buoy','ice','rock','fence','ground','light_string','pier','crane','vehicle','water','snow_effect'];O=[]
for k in I:
    if k in six: e=E[six[k]];s=S[six[k]];O.append([tg[six[k]],TY.index(e['type'])]+[round(float(x),2) for x in((s['lo'][0]+s['hi'][0])/2,(s['lo'][1]+s['hi'][1])/2,s['lo'][2],s['hi'][2]-s['lo'][2],max(s['hi'][0]-s['lo'][0],s['hi'][1]-s['lo'][1])/2)])
    else: O.append([-1,15,0,0,0,1,1])
ch=[];mn=np.array(MT.NAMES+MT.EXTRA)[Z['mat']];brk=np.array([any(q in n for q in('brick','stone','stucco','ashlar','chim')) for n in MT.NAMES+MT.EXTRA])[Z['mat']];hv=np.flatnonzero(brk&(oi<G0)&(cap==0));to=np.full(G0,-1e9);np.maximum.at(to,oi[hv],V[hv,2])
for j,k in enumerate(I):
    if k not in six: continue
    q=six[k];e=E[q];s=S[q]
    if e['type']!='building' or tg[q]<0 or to[q]<s['lo'][2]+.80*(s['hi'][2]-s['lo'][2]): continue
    m=hv[(oi[hv]==q)&(V[hv,2]>to[q]-.12)];p=V[m];p=p[np.linalg.norm(p[:,:2]-p[0,:2],axis=1)<1.];d=KW.query(p.mean(0))[0]
    if d<110: ch.append((d,[round(float(x),2) for x in p.mean(0)]+[j]))
ch=[c for _,c in sorted(ch,key=lambda c:c[0])];CH=[]
for c in ch:
    if len(CH)<30 and all(np.hypot(c[0]-o[0],c[1]-o[1])>7 for o in CH): CH.append(c)
log('煙突',len(ch),'→',len(CH))
LP=[];j=np.flatnonzero(L['D']<11);j=j[(L['I'][j]@[.2126,.7152,.0722])>.02];cel=collections.defaultdict(list)   # 姫に当てる灯り: 1.6m の升ごとにまとめる
for q in j: cel[(int(L['slot'][q]),)+tuple(np.floor(L['c'][q]/1.6).astype(int))].append(q)
for k,q in cel.items():
    w=L['I'][q]@[.2126,.7152,.0722];
    if w.sum()>.10: LP.append([k[0]]+[round(float(x),2) for x in (L['c'][q]*w[:,None]).sum(0)/w.sum()]+[round(float(x),3) for x in L['I'][q].sum(0)])
log('姫に当てる灯り',len(LP));AC=['','shake_snow','hop','glow','wobble','far_glow','lantern_up','sail_up','ring_bell'];act=lambda e:AC.index(e['interact']['reaction']) if e and e['interact'] else 0
FARG=[dict(id=e['id'],p=e['interact']['point']) for e in E if e['interact'] and e['id'] not in set(I)]
SL=[[int(s['t'])]+[round(float(x),4) for x in s['rgb']]+[round(float(s['y']),2)]+[round(float(x),1) for x in s['c']] for s in L['slots']]
mt=[t['a']+[t['rough']]+t['b']+[t['f0']]+t['m']+[t['metal']]+[t['snow'],t['dust'],t['sheen'],t['sss'],t['cw'],t['ch'],t['off'],t['mortar'],t['jit'],t['celld'],t['lap'],t['swap'],t['su'],t['sv'],t['ncol'],t['nh'],t['stain'],t['glint'],t['warp'],0] for t in tb];GLN=[MT.IDS[g] for g in MT.GL]
TGT=[]
for n,s,m in TG:
    e=E[six[m]];j=[x for x in range(len(E)) if tg[x]==TN.index(n)];TGT.append(dict(n=n,s=s,lm=ix[six[m]],p=e['interact']['point'],c=np.median([E[x]['position'] for x in j],0).round(1).tolist(),num=len(j)))
ST=json.load(open(HERE+'/stands.json')) if os.path.exists(HERE+'/stands.json') else {}
for i,t in enumerate(TGT):
    if ST: t['p']=ST['hints'][i]
ST.pop('hints',None)
json.dump(dict(**ST,z0=float(T.street_z(0.)),view=dict(a=[0.,-2.,float(T.street_z(-2.))+2.2],b=[-14.,214.,6.2]),beam=[-164.99,480.,32.15],festView=[[-11.1,198.1],[[-11.1,198.1],.12,.44,6.2,.17,50],[[-11.1,198.1],-.62,.10,5.4,.19,50]],ids=I,types=TY,obj=O,slots=SL,mats=[[float('%.4g'%x) for x in r] for r in mt],glass=GLN,glow=MT.IDS['lampglow'],sh=np.round(SH,4).tolist(),sky=dict(rows=[0,.56]),targets=TGT,falls=P,chimneys=CH,lamps=LP,act=[act(E[six[k]] if k in six else None) for k in I],off=FARG,colliders=CO,walk=dict(x=X0,y=Y0,res=RES,nx=nx,ny=ny),cam=dict(x=cx0,y=cy0,res=CR,nx=cw_,ny=ch_),street=dict(y0=float(R['yy'][0]-R['res']/2),y1=float(R['yy'][-1]+R['res']/2),hw=R['hw'])),open(OUT+'/data.json','w'),ensure_ascii=False,separators=(',',':'),default=lambda x:x.item() if hasattr(x,'item') else x)
log('data.json',os.path.getsize(OUT+'/data.json')//1000,'KB 当たりの形',len(CO));print([os.path.getsize(f'{OUT}/{n}')//1000 for n in('sky.png','walk.png')])
