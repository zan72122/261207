"""分光表現の実測。A 分散角(自作 GlassBSDF と スネル則) B 氷板の透過(Beer-Lambert) C 積雪アルベド(体積散乱の実計算 vs 採用した近似) D 分光とRGBの色差
使い方: python tests/spectral_check.py A|B|C|D"""
import sys,os,json,time;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
import numpy as np,mitsuba as mi;mi.set_variant('llvm_ad_spectral');import drjit as dr
from core import spd,bsdfs as BS,okl
BS.HarborBSDF.TABLE=np.zeros((1,BS.NF));BS.register();T=sys.argv[1];t0=time.time();out={}
def si_flat(n,wi,wav,t=1.):
    si=dr.zeros(mi.SurfaceInteraction3f,n);si.wi=mi.Vector3f(*[float(x) for x in wi]);si.wavelengths=wav;si.sh_frame=mi.Frame3f(mi.Vector3f(0,0,1));si.t=mi.Float(t);return si
if T=='A':
    for name in('ice','crown','flint','diamond'):
        A,B=spd.IOR[name];b=mi.load_dict(dict(type='harbor_glass',A=A,B=B,absorb='none'));rows=[]
        for lam in(405.,436.,486.,546.,589.,656.,700.):
            th=np.radians(55.);n=4096;wav=mi.Spectrum(lam,550,600,650);si=si_flat(n,(np.sin(th),0,np.cos(th)),wav);bs,w=b.sample(mi.BSDFContext(),si,mi.Float(np.full(n,.999)),dr.zeros(mi.Point2f,n));wo=np.array(bs.wo)[:,0];got=np.degrees(np.arctan2(-wo[0],-wo[2]));ex=np.degrees(np.arcsin(np.sin(th)/(A+B/(lam*1e-3)**2)));rows.append((lam,round(float(got),4),round(float(ex),4)))
        out[name]=dict(屈折角=rows,最大誤差deg=float(max(abs(a-b) for _,a,b in rows)),分散角_405_700deg=round(float(rows[-1][1]-rows[0][1]),3),他波長の重み=[float(np.array(w[k]).ravel()[0]) for k in range(1,4)])
elif T=='B':
    b=mi.load_dict(dict(type='harbor_glass',A=1.3018,B=.00335,absorb='ice'));rows=[]
    for d in(.05,1.,10.):
        for lam in(450.,550.,650.,750.):
            wav=mi.Spectrum(lam);si=si_flat(1,(0,0,-1),wav,d);bs,w=b.sample(mi.BSDFContext(),si,mi.Float(.999),mi.Point2f(0));eta=1.3018+.00335/(lam*1e-3)**2;got=float(np.array(w[0]).ravel()[0])*eta**-2 if False else float(np.array(w[0]).ravel()[0])/eta**2;ex=float(np.exp(-np.interp(lam,spd.W,spd.A_ICE)*d));rows.append((d,lam,round(got,5),round(ex,5)))
    out=dict(行='厚さm,波長nm,実測透過,exp(-αd)',値=rows,最大誤差=max(abs(a-b) for _,_,a,b in rows))
elif T=='C':
    # 半無限に近い雪層(厚さ相当 τ=120)を HG 位相 g=0.89 の体積散乱で解き、拡散アルベドを測る。σ_s は粒径 r=0.55mm・密度0.3 の幾何光学近似
    rho,ri,r=300.,917.,.55e-3;ext=1.5*rho/(ri*r);g=.89;rows=[];n=60000;rng=np.random.default_rng(0)
    for lam in(450.,550.,650.,750.,800.):
        a=np.interp(lam,spd.W,spd.A_ICE)+.004;ka=a*rho/ri*1.6   # 1.6=粒内の光路伸長係数
        n=60000;w=1-ka/ext;W=np.ones(n);z=np.zeros(n);mu=np.sqrt(rng.random(n));Rd=0.;alive=np.ones(n,bool)  # 重みつき一次元輸送モンテカルロ
        z=-np.log(rng.random(n))*mu
        for k in range(20000):
            W*=w;c=(1+g*g-((1-g*g)/(1-g+2*g*rng.random(n)))**2)/(2*g);ph=rng.random(n)*2*np.pi;mu=mu*c+np.sqrt(np.maximum((1-mu*mu)*(1-c*c),0))*np.cos(ph);mu=np.clip(mu,-1,1);z=z-np.log(rng.random(n)+1e-300)*mu
            up=alive&(z<0);Rd+=W[up].sum();alive&=~up&(z<3000);
            if not alive.any(): break
            if k%200==0 and k: i=np.flatnonzero(alive);z,mu,W,alive=z[i],mu[i],W[i],np.ones(len(i),bool);m=len(i);n=m
        rows.append((lam,round(float(Rd/60000),4),round(float(np.interp(lam,spd.W,spd.SNOW)),4),round(float(W[alive].sum()/60000),4)))
    out=dict(行='波長nm, 体積散乱MC, 採用テーブル(煤と経年の減光0.985込み), 未脱出の残り',値=rows)
elif T=='D':
    from core.spd import W as WL
    import drjit as dr
    wl=np.arange(360,831,5.);X=np.array([np.array(mi.cie1931_xyz(mi.Float(float(w)))).ravel() for w in wl]);M=np.array([[3.2404542,-1.5371385,-.4985314],[-.969266,1.8760108,.041556],[.0556434,-.2040259,1.0572252]]);tr=lambda s:M@(X*s[:,None]).sum(0)
    from core import mats as MM
    rows=[]
    for name in('plank_red','door_blue','plank_green','plank_violet','snow','slate','brick'):
        c=okl.lch(*MM.MATS[name]['a']);co=np.array(mi.srgb_model_fetch(mi.ScalarColor3f([float(x) for x in c])));x=(co[0]*wl+co[1])*wl+co[2];Rf=.5+.5*x/np.sqrt(1+x*x)
        if name=='snow': Rf=spd.SNOW
        for l in('gas','candle','sodium','lantern_green'):
            L=spd.LIGHT[l];sp=tr(L*Rf);white=tr(L);d65=np.array([np.array(mi.cie_d65(mi.Float(float(w))))[0] for w in wl]);cr=tr(d65*Rf)/tr(d65);rg=white*cr;n=max(sp.max(),1e-9);dE=float(np.linalg.norm(okl.lin2oklab(np.maximum(sp,0)/white.max())-okl.lin2oklab(np.maximum(rg,0)/white.max())));rows.append((name,l,round(dE,3)))
    out=dict(行='材質, 光源, ΔE_OK(分光 と RGB掛け算 の差)',値=rows,平均=round(float(np.mean([r[2] for r in rows])),4),最大=max(rows,key=lambda r:r[2]))
out['秒']=round(time.time()-t0,1);os.makedirs(R+'/docs',exist_ok=True);json.dump(out,open(f'{R}/docs/spectral_{T}.json','w'),ensure_ascii=False,indent=0);print(json.dumps(out,ensure_ascii=False)[:1800])
