"""焼いた町を GLB に詰める。頂点: 位置u16x3 / 法線i8x3 / UV i16x2(1/256m) / _A=(材質下位, 材質上位+種別, 乱数, 空の見え方) / _B=(物の番号, 空の照り返し) / _W=(灯り3群の強さ, 予備) / _G=(灯り3群の番号, 予備) / _D=(灯りの来る向き)"""
from common import *
import mats as MT, json, time, sys, rt
from glb import Glb
from groups import target, TG
from scipy.spatial import cKDTree
OUT=sys.argv[1] if len(sys.argv)>1 else ROOT+'/dist';t0=time.time();S=get('structs.pkl');Z=np.load(f'{WORK}/baked.npz');A={k:Z[k] for k in Z.files};F=A.pop('F').astype(np.int64);V=A['V'];WALK=walk_points();KW=cKDTree(WALK)
NAM=np.array(MT.NAMES+MT.EXTRA);mn=NAM[A['mat']];ob=A['obj'].astype(np.int64)
K_=dict(solid=0,cap=1,glow=2,glass=3,sail=4,cloth=5,ice=6,ground=7)
name=np.array([e['name'] for e in S]+['ground0','ground1']);oi=np.where(ob>=65534,len(S)+ob-65534,ob);on=name[oi]
kind=np.zeros(len(V),np.uint8);kind[A['cap']>0]=1;kind[A['mat']>=len(MT.NAMES)]=3;kind[np.char.startswith(mn,'harbor_sail')]=4;kind[np.char.startswith(mn,'harbor_flag')]=5
kind[np.isin(on,['thinice','floes','trails'])|np.char.startswith(on,'lighthouse_floe')]=6;kind[np.isin(on,['ground0','ground1','roads','trods','stairs','plots','plaza_snow','pave','sledruts','furrows'])&(kind==0)]=7
spare=np.zeros(len(V),np.uint8)
# 帆: 上端からの距離(12m=255)
i=np.flatnonzero((kind==4)[F].all(1)&np.isin(on[F[:,0]],['ship1','ship2']))
lb=comps(V[:],F[i]);top=np.full(lb.max()+1,-1e9);np.maximum.at(top,lb,V[F[i]][:,:,2].max(1));spare[F[i].ravel()]=np.clip((np.repeat(top[lb],3)-V[F[i].ravel(),2])/12*255,0,255)
# 焼き込みの外れ値(灯りのすぐそばの1点だけ極端に明るい)を、同じ灯りの隣の頂点と比べて抑える
def despike(gw,gi,F,V):
    _,w=np.unique(np.round(V*500).astype(np.int64)@np.array([1,2000003,4000037*1009],dtype=np.int64),return_inverse=True);w=w.ravel();P=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]],F[:,[1,0]],F[:,[2,1]],F[:,[0,2]]]);o=gw.copy();n=0
    for k in range(3):
        a=gi[P[:,0],k];b=np.where(gi[P[:,1]]==a[:,None],gw[P[:,1]],0).sum(1);m=np.zeros(w.max()+1);s=m.copy();c=m.copy();np.maximum.at(m,w[P[:,0]],b);np.add.at(s,w[P[:,0]],b);np.add.at(c,w[P[:,0]],1);lim=1.6*np.maximum(m,0)[w]+.05;bad=(gw[:,k]>2.2*m[w]+.10)&(c[w]>0);o[bad,k]=lim[bad];n+=int(bad.sum())
    print('外れ値を抑えた',n,'/',gw.size);return o
A['gw']=despike(np.asarray(A['gw'],float),A['gi'].astype(int),F,V)
enc=lambda w:np.round(np.clip(w/60.,0,1)**(1/3)*255).astype(np.uint8)
R=dict(V=V,N=A['N'],UV=A['UV'],mat=A['mat'].astype(np.int64),kind=kind,r=A['r'],ao=A['ao'],skyb=A['skyb'],obj=oi,w=enc(A['gw']),g=A['gi'],dir=A['dir'],sp=spare)
# --- 光る窓と電球
L=get('lights.pkl');sc=rt.scene([(V,F[~(A['cap']>0)[F].any(1)])]);C=np.load(f'{WORK}/cams.npy');rng=np.random.default_rng(2);n=len(L['geo']);vis=np.zeros(n,bool)
# 灯りの面から無作為に1点ずつ選び、カメラの来る場所から見えるか調べる(中心の1点だけだと、針の軸に隠れた時計盤などを捨ててしまう)
fq=[];fn_=[];cnt_=np.ones(n,int)
for i in range(n):
    v,f=L['geo'][i]
    if isinstance(f,np.ndarray): w=np.asarray(v,float)[f];cr=np.cross(w[:,1]-w[:,0],w[:,2]-w[:,0]);fq.append(w);fn_.append(nrm(cr));cnt_[i]=len(f)
    else: fq.append(np.repeat(L['c'][i][None,None],3,1));fn_.append(np.zeros((1,3)))
fq=np.concatenate(fq);fn_=np.concatenate(fn_);st_=np.r_[0,np.cumsum(cnt_)[:-1]]
for _ in range(120):
    i=np.flatnonzero(~vis);k=st_[i]+(rng.random(len(i))*cnt_[i]).astype(int);bc=rng.dirichlet([1,1,1],len(i));o=(fq[k]*bc[:,:,None]).sum(1)+fn_[k]*.012;d=C[rng.integers(0,len(C),len(i))]-o;l=np.linalg.norm(d,axis=1);d/=l[:,None];off=np.where(np.abs(fn_[k]).sum(1)>0,.004,np.sqrt(L['area'][i])*.8+.05);ok=(np.abs(fn_[k]).sum(1)==0)|((fn_[k]*d).sum(1)>.03);b=rt.blocked(sc,o+d*off[:,None],d,l-off-.02);vis[i[ok&~b]]=True
print('見える灯り',int(vis.sum()),'/',n,round(time.time()-t0,1));oc=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1.]]);of=np.array([[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])
te=np.array([[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1.]])/3**.5;tf=np.array([[0,1,3],[0,2,1],[0,3,2],[1,2,3]]);gV=[];gN=[];gU=[];gF=[];gi=[];b=0
gk=[]
def put(v,f,nn,uv,i,k=1.):
    global b
    gV.append(v);gN.append(nn);gU.append(uv);gF.append(f+b);gi.append(np.full(len(v),i));gk.append(np.full(len(v),k));b+=len(v)
for i in np.flatnonzero(vis):
    v,f=L['geo'][i];D=L['D'][i];c=L['c'][i];ball=not isinstance(f,np.ndarray)
    if L['sph'][i] and (ball or D>14 or len(f)>60 and D>6):
        if ball: P=[(c,float(f))]
        else:                                                # つながった電球の列は、1つぶずつの球にする
            v=np.asarray(v,float);f=np.asarray(f);lb=comps(v,f);a=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1)/2;P=[(v[np.unique(f[lb==q])].mean(0),np.sqrt(a[lb==q].sum()/4/np.pi)) for q in range(lb.max()+1)]
        far=D>45
        for c,r in P: r=max(r,.0011*D);nn=te if far else oc;put(c+nn*r*(1.5 if far else 1.15),tf if far else of,nn,np.zeros((len(nn),2)),i)
        continue
    v=np.asarray(v,float);f=np.asarray(f);k=1.
    if L['sph'][i]: put(v,f,nrm(v-c),np.zeros((len(v),2)),i);continue
    ax=nrm(np.cross([0,0,1.],L['n'][i])) if abs(L['n'][i][2])<.95 else np.array([1.,0,0]);ay=nrm(np.cross(L['n'][i],ax))
    if D>45 and len(f)>2:                                    # 遠い窓: 桟で割れたガラスを1枚の四角にまとめ、明るさは面積の比で合わせる
        x=(v-v[0])@ax;y=(v-v[0])@ay;ar=(x.max()-x.min())*(y.max()-y.min())
        if ar<1.6*L['area'][i]: v=v[0]+np.array([[x.min(),y.min()],[x.max(),y.min()],[x.max(),y.max()],[x.min(),y.max()]])@np.array([ax,ay]);f=np.array([[0,1,2],[0,2,3]]);k=min(1.,L['area'][i]/ar)
    put(v,f,np.tile(L['n'][i],(len(v),1)),np.c_[(v-v.min(0))@ax,v[:,2]-v[:,2].min()],i,k)
gi=np.concatenate(gi);le=L['Le'][gi]*np.concatenate(gk)[:,None];pk=le.max(1);nl=len(gi);W_=np.zeros((nl,3),np.uint8);W_[:]=np.round(np.sqrt(le/pk[:,None])*255);sp=np.round(np.clip(np.log2(np.maximum(pk,.02)/.02)/16,0,1)*255).astype(np.uint8)
ow=L['obj'][gi];G_=np.zeros((nl,3),np.uint8);G_[:,0]=L['slot'][gi];G_[:,1]=np.where(L['sph'][gi],255,0);gF=np.concatenate(gF)
R2=dict(V=np.concatenate(gV).astype(np.float32),N=np.concatenate(gN),UV=np.concatenate(gU),mat=np.full(nl,MT.IDS['lampglow']),kind=np.full(nl,2),r=rng.integers(0,256,n)[gi],ao=np.ones(nl),skyb=np.zeros(nl),obj=np.where(ow<0,len(S)+2,ow),w=W_,g=G_,dir=np.zeros((nl,3)),sp=sp)
F=np.concatenate([F,gF+len(V)]);R={k:np.concatenate([np.asarray(R[k]),np.asarray(R2[k])]) for k in R};V=R['V'];print('光る面',len(gF))
# --- 縮みやすくする: 弱い群は捨て、群の番号順に並べ、向きと法線は距離に応じて粗い刻みにする
lk=R['kind']!=2;w=R['w'].astype(int);g=R['g'].astype(int);w3=(w/255.)**3;z=(w3<.04*w3.sum(1,keepdims=True))|(w<9);z[~lk]=False;w[z]=0;g[z]=0;o=np.argsort(np.where(g==0,999,g),1,kind='stable');o[~lk]=[0,1,2];R['w']=np.where(lk[:,None],np.round(np.take_along_axis(w,o,1)/4.),w);R['g']=np.take_along_axis(g,o,1)
DV=KW.query(V)[0];q=np.where(DV<7,1,np.where(DV<40,2,4))[:,None]
d=np.round(np.clip(R['dir'],-1,1)*12/q)*q;d[np.linalg.norm(d,axis=1)<4]=0;R['dir']=d
R['N']=np.round(nrm(R['N'])*32/q)*q;R['ao']=np.round(np.sqrt(np.clip(R['ao'],0,1))*63);R['skyb']=np.round(np.asarray(R['skyb'],float)*31)
_t=MT.table();ISO=np.array([t['cw']==0 and t['ch']==0 and t['su']==t['sv'] and not t['warp'] for t in _t]);z=ISO[R['mat']]&~np.isin(R['kind'],[2,4,5,7]);R['UV'][z]=0;print('UV の要らない頂点',round(z.mean(),3))
us=np.where(DV<8,1/256.,np.where(DV<40,1/96.,1/32.))[:,None];R['UV']=np.round(R['UV']/us)*us
# --- 物の番号を詰める
u,inv=np.unique(R['obj'],return_inverse=True);inv=inv.ravel();ids=[S[i]['id'] if i<len(S) else ('core.ground' if i<len(S)+2 else 'lights.free') for i in u];R['obj']=inv
# UV は物ごとに中央を 0 にする(塊の境目で模様がずれないよう、塊ごとにはずらさない)
_n=inv.max()+1;_lo=np.full((_n,2),1e9);_hi=-_lo;[np.minimum.at(_lo[:,a],inv,R['UV'][:,a]) for a in(0,1)];[np.maximum.at(_hi[:,a],inv,R['UV'][:,a]) for a in(0,1)];_of=np.round((_lo+_hi)/2);_of[ids.index('core.ground')]=0;_nz=(np.abs(R['UV']).sum(1)>0)&(R['kind']!=2);R['UV'][_nz]-=_of[inv[_nz]];_z0=_nz&(np.abs(R['UV']).sum(1)<1e-6);R['UV'][_z0]+=1/256.;print('UV が収まらない頂点',int((np.abs(R['UV'][inv!=ids.index('core.ground')])>127).any(1).sum()))
# 塊
c=V[F].mean(1);D=KW.query(c)[0];on2=np.array(ids)[inv[F[:,0]]];cs=np.where(D<34,24.,np.where(D<120,64.,160.));cl=np.where(D<34,0,np.where(D<120,1,2));key=np.c_[cl,np.floor(c[:,0]/cs),np.floor(c[:,1]/cs)].astype(int);kf=R['kind'][F[:,0]]
key[kf==2,0]+=10;HERO={'harbor.ship1#0':50,'harbor.ship2#0':51}
for h,k in HERO.items(): m=on2==h;key[m]=[k,0,0]
key[on2=='core.ground',0]+=0;st=R['obj'][F[:,0]]==ids.index('core.ground');sg=(np.abs(c[:,0]-T.street_x(c[:,1]))<6.5)&(R['kind'][F[:,0]]==7)&(R['obj'][F[:,0]]==u.tolist().index(len(S)+1) if (len(S)+1) in u else False);key[sg]=np.c_[np.full(sg.sum(),30),np.zeros(sg.sum()),np.floor(c[sg,1]/29)]
k,ki=np.unique(key,axis=0,return_inverse=True);ki=ki.ravel();G=Glb()
for j in range(len(k)):
    f=F[ki==j];uu,i=np.unique(f,return_inverse=True);f=i.reshape(-1,3);q={a:R[a][uu] for a in R};uv=q['UV']
    if len(uv) and np.abs(uv).max()>127: uv=np.clip(uv,-127,127)
    m=q['mat'].astype(int);n_={50:'ship1',51:'ship2',30:'street'}.get(int(k[j][0]),'glow' if 10<=k[j][0]<20 else 'w');nm=f"{n_}_{k[j][0]}_{k[j][1]}_{k[j][2]}"
    at=dict(_N=(q['N'].astype(np.int8),False),TEXCOORD_0=(np.round(uv*256).astype(np.int16),False),_A=(np.stack([m&255,(m>>8)|(q['kind'].astype(int)<<2),q['r'],q['ao']],1).astype(np.uint8),False),_B=(np.stack([q['obj'],q['skyb']],1).astype(np.uint16),False),_W=(np.c_[q['w'],q['sp']].astype(np.uint8),False),_G=(np.c_[q['g'],np.zeros(len(uu))].astype(np.uint8),False),_D=(np.c_[q['dir'],np.zeros(len(uu))].astype(np.int8),False))
    stp={0:.0008,1:.003,2:.012}[int(k[j][0])%10] if k[j][0]<30 else .002;G.mesh(nm,q['V'],f,at,step=stp,extras=dict(k=n_,lv=int(k[j][0])%10 if k[j][0]<30 else 0))
os.makedirs(OUT,exist_ok=True);sz=G.save(OUT+'/harbor.glb');json.dump(dict(ids=ids),open(f'{WORK}/obj_ids.json','w'))
print('塊',len(k),'三角',G.tris,'頂点',len(V),'GLB',round(sz/1e6,2),'MB 展開',round(G.raw/1e6,1),'MB 物',len(ids),round(time.time()-t0,1))
