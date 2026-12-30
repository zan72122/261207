# 髪：頭皮から生えた導き毛を風の中で解き、8 秒の輪にして焼く。見える毛は、ブラウザ側で導き毛のあいだを補って生やす
import cloth as _c
from scipy.spatial import cKDTree
HC=np.array([0,1.599,.045]);HL=np.array([[0,1.6165],[18,1.6170],[34,1.6140],[47,1.6060],[57,1.598],[67,1.590],[76,1.585],[84,1.587],[92,1.589],[102,1.580],[113,1.558],[130,1.530],[155,1.512],[181,1.506]])
az=lambda p:np.degrees(np.arctan2(p[...,0],p[...,2]-HC[2]))
def hairline(a):a=np.abs(a);i=np.clip(np.searchsorted(HL[:,0],a,side='right')-1,0,len(HL)-2);t=(a-HL[i,0])/(HL[i+1,0]-HL[i,0]);return HL[i,1]+(HL[i+1,1]-HL[i,1])*ss(0,1,t)
hF=S1['F'];hR=S1['R'];hP=S1['P'];ctr=hR[hF].mean(1);nn=np.cross(hR[hF[:,1]]-hR[hF[:,0]],hR[hF[:,2]]-hR[hF[:,0]]);ar=np.linalg.norm(nn,axis=1);nn/=ar[:,None]+1e-12;ok=(ctr[:,1]>1.49)&~((np.abs(ctr[:,0])>.0772)&(ctr[:,1]<1.589))&(ctr[:,1]>hairline(az(ctr))-.006)&(np.einsum('ij,ij->i',nn,ctr-HC)>.01)
sf=np.where(ok)[0];cum=np.cumsum(ar[sf]);hNP=normals(hP,hF);log('頭皮の面',len(sf),'面積(cm2)',round(cum[-1]/2*1e4,1))
def roots(n,r):
    f=sf[np.searchsorted(cum,r.random(n)*cum[-1])];u=r.random((n,2));k=u.sum(1)>1;u[k]=1-u[k];b=np.c_[1-u.sum(1),u];F=hF[f];m=lambda A:np.einsum('ijk,ij->ik',A[F],b);p=m(hR);e=p[:,1]-hairline(az(p));k=e>-.0030+.0100*r.random(n)**1.5;return p[k],m(hP)[k],nrm(m(hNP))[k]
hr=np.random.default_rng(5);HH,Ht=R.G['head'];toP=lambda p:qrot(HH,p)+Ht;dirP=lambda d:qrot(HH,d)
# 導き毛の根：まんべんなく
cr,cp,cn=roots(9000,hr);NG=460;K=24;sel=[0];d=np.linalg.norm(cr-cr[0],axis=1)
for _ in range(NG-1):i=int(np.argmax(d));sel.append(i);d=np.minimum(d,np.linalg.norm(cr-cr[i],axis=1))
gr,gp,gn=cr[sel],cp[sel],cn[sel];ga=az(gr);aa=np.abs(ga);PART=.013;side=np.where(gr[:,0]>PART,1.,-1.);hgt=ss(1.52,1.70,gr[:,1]);rank=np.clip(.15+.85*hgt+hr.normal(0,.10,NG),0,1);GL=(.60+.10*hr.random(NG))*(1-.22*ss(100,60,aa)*(gr[:,1]<1.66))
def grad(p,e=.004):
    s=lambda q:np.array([_c.sd(SD['D'],SD['lo'],SD['h'],*x) for x in q]);E=np.eye(3)*e;return nrm(np.stack([s(p+E[k])-s(p-E[k]) for k in range(3)],1)),s(p)
# 櫛で後ろへ流した初めの形：頭の面に沿って後ろ下へ
comb=nrm(dirP(np.stack([side*(.20+.55*ss(60,95,aa)*(aa<120)),-.10-.50*ss(20,110,aa),-1.0+0*side],1)));comb=np.where(((aa>50)&(aa<80)&(gr[:,2]>.055)&(gr[:,1]<1.625))[:,None],nrm(dirP(np.stack([side*.55,-.95+0*side,.10+0*side],1))),comb);X=np.zeros((NG,K,3));p=gp+gn*.0008;X[:,0]=p;seg=GL/(K-1);w0=nrm(WD+np.array([0,-.55,0]));LOCK=(aa>50)&(aa<80)&(gr[:,2]>.055)&(gr[:,1]<1.625);GL=np.where(LOCK,.27+.10*hr.random(NG),GL);rank=np.where(LOCK,.9,rank);seg=GL/(K-1);log('後れ毛',int(LOCK.sum()))
dd=comb
for j in range(1,K):
    t=j/(K-1);g,s=grad(p);tg=nrm((1-ss(.25,.6,t))*dd+ss(.25,.6,t)*w0);k=s<.05;tg=np.where(k[:,None],nrm(tg-g*np.minimum(0,(tg*g).sum(1))[:,None]),tg);p=p+tg*seg[:,None];g,s=grad(p);lim=(.002+.020*rank)*min(1,j/3);p=p+g*np.maximum(0,lim-s)[:,None];X[:,j]=p;dd=nrm(dd*.7+tg*.3)
lag=hr.normal(0,.05,(NG,3));lag+=np.stack([np.zeros(NG),.10*np.sin(ga*.05),.0*ga],1);off=.0025+.021*rank;cf='work/hairsim.npz'
if '--hair' in sys.argv or not os.path.exists(cf):
    V_=np.zeros_like(X);a=(SD['D'],SD['lo'],SD['h'],np.array(WD*2.5));ev=60//_c.FPS;NF=int(_c.LOOP*_c.FPS);_c.hsim(X,V_,seg,off,lag,*a,1.,-6.,360,360,8,5.2,1.,.05);O=_c.hsim(X,V_,seg,off,lag,*a,1.,0.,int((_c.LOOP+2)*60),ev,8,5.2,1.,.05);G_=O[:NF].astype(float);b=2*_c.FPS
    for k in range(b):s=float(ss(0,1,(k+.5)/b));G_[k]=O[NF+k]*(1-s)+O[k]*s
    np.savez(cf,G=G_.astype(np.float32));log('髪の計算 済')
G_=np.load(cf)['G'].astype(float);log('導き毛',G_.shape,G_.min((0,1,2)).round(2),G_.max((0,1,2)).round(2),'動き(cm)',round(float(np.linalg.norm(G_-G_.mean(0),axis=-1).mean()*100),2))
# 大きな房：根の近い導き毛を 13 の房に分け、先へ行くほど房の芯へ寄せ、房ごとにゆるい S 字を付ける。長さの差は毛ごと・房ごとに付ける
NT=9;_t=[int(np.argmax(gr[:,1]))];_d=np.linalg.norm(gr-gr[_t[0]],axis=1)
for _ in range(NT-1):i=int(np.argmax(_d));_t.append(i);_d=np.minimum(_d,np.linalg.norm(gr-gr[i],axis=1))
tress=np.argmin(np.linalg.norm(gr[:,None]-gr[_t][None],axis=2)+(side[:,None]!=side[_t][None])*.05,1);tress=np.where(LOCK,-1,tress);_s=np.linspace(0,1,K);_w=np.cross(WD,[0,1.,0])
for q in range(NT):
    m=tress==q
    if m.sum()<3:continue
    c=G_[:,m].mean(1,keepdims=True);ph=hr.random()*6.283;wl=hr.uniform(.85,1.35);am=hr.uniform(.012,.024)*ss(.25,.75,_s);sw=(np.sin(ph+_s/wl*6.283*1.25)-np.sin(ph))*am;su=np.cos(ph*1.7+_s/wl*6.283)*am*.7;off_=sw[:,None]*_w+su[:,None]*np.array([0,1.,0]);k=(.78*ss(.25,.95,_s)**1.1)[None,None,:,None];dr=hr.uniform(-1,1,2)*[.075,.095]+np.array([0,.02]);off_=off_+(_s**2)[:,None]*(dr[0]*_w+dr[1]*np.array([0,1.,0])) # 房ごとに別の向きへ流れ、先で離れる
    G_[:,m]=G_[:,m]*(1-k)+c*k+off_[None,None]
# 後れ毛が風のゆるんだ時に風上へ跳ね返るのを、風下側へなめらかに止める
_r=G_-G_[:,:,:1];_u=_r@WD;_lo=(.30*GL)[None,:,None]*_s[None,None];_e=.02;_n=.5*(_u+_lo+np.sqrt((_u-_lo)**2+_e**2*_s**2));_x=_r@_w;G_=np.where(LOCK[None,:,None,None],G_+(_n-_u)[...,None]*WD-(.68*_x)[...,None]*_w,G_);_lf=LOCK&(gr[:,0]>0);_r=G_-G_[:,:,:1];G_=np.where(_lf[None,:,None,None],G_-(.52*(_r@WD))[...,None]*WD,G_) # 左の後れ毛は耳の前に垂らす
g0=G_[0];put('hr_g',g0.reshape(-1,3),'f4');put('hr_a',i16(G_-g0[None],DS).reshape(-1,3),'i2')
# ---- 房と毛：房ごとに三本の導き毛と重みを共有し、根もとのずれが先へ行くほど寄る ----
NC=1900;c_r,c_p,c_n=roots(int(NC*1.7),hr);c_r,c_p,c_n=c_r[:NC],c_p[:NC],c_n[:NC];NC=len(c_r);sd_=np.where(gr[:,0]>PART,1,-1);cs_=np.where(c_r[:,0]>PART,1,-1);tr=cKDTree(gr*[1,1,1]);dd_,ii=tr.query(c_r,k=9);same=sd_[ii]==cs_[:,None];top_=c_r[:,1]>1.665;dd_=dd_+np.where(~same&top_[:,None],1.,0);o_=np.argsort(dd_,1)[:,:3];ii=np.take_along_axis(ii,o_,1);dq=np.take_along_axis(dd_,o_,1);ww=1/(dq+.002)**2;ww*=hr.uniform(.3,1.7,ww.shape);ww/=ww.sum(1,keepdims=True)
NS=46000;s_r,s_p,s_n=roots(int(NS*1.6),hr);s_r,s_p,s_n=s_r[:NS],s_p[:NS],s_n[:NS];NS=len(s_r);tc=cKDTree(c_r);dc,ic=tc.query(s_r,k=6);sp_=np.where(s_r[:,0]>PART,1,-1);bad=(cs_[ic]!=sp_[:,None])&(s_r[:,1]>1.665)[:,None];dc=dc*hr.uniform(.6,1.5,dc.shape)+bad*1.;ic=ic[np.arange(NS),np.argmin(dc,1)];cen=np.einsum('ijk,ij->ik',g0[ii[ic]][:,:,0],ww[ic]);of=s_p-s_n*.0006-cen;fly=(hr.random(NS)<.045)*1.;edge=s_r[:,1]-hairline(az(s_r));baby=((edge<.007)&(np.abs(az(s_r))<95)&(hr.random(NS)<.62*(1-ss(.0005,.007,edge))+.18))*1.;cl_=(1-.34*hr.random(NC)**1.5)*np.r_[np.random.default_rng(77).uniform(.74,1.03,NT),1.][tress[ii[:,0]]].clip(.6,1.);ln=cl_[ic]*(1-.30*hr.random(NS)**2.2);ln=np.where(fly>0,hr.uniform(.45,1.,NS),ln);ln=np.where(baby>0,hr.uniform(.05,.22,NS),ln)
put('hs_i',np.c_[ii[ic],ic],'u2');put('hs_w',np.round(np.c_[ww[ic][:,:2],ln,np.clip(fly+baby*.5,0,1)]*255),'u1');put('hs_o',np.c_[i16(of,.05),0*of[:,0]],'i2');put('hs_r',np.round(hr.random((NS,4))*255),'u1');meta['hair']=dict(NG=NG,K=K,NF=len(G_),n=NS,nc=NC,ds=DS,os=.05,scalp=[HC.tolist()],len=float(GL.mean()));log('毛',NS,'房',NC,'ずれの最大(cm)',round(float(np.linalg.norm(of,axis=1).max()*100),2))
# 冠を置く輪：安静の頭で、前は生え際の少し後ろ、後ろは低め
