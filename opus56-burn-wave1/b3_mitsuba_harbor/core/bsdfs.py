"""Mitsuba 3 (llvm_ad_spectral) 用の自作BSDF。
HarborBSDF  : 不透明材質すべて。面属性 face_data=(材質番号, 乱数, 予備) で材質表を引き、手続き模様(板/石/レンガ/布/雪/木目)を面UV(メートル)上で評価
WaterBSDF   : 海面。波数スペクトルの和で法線、未解像の波は粗さへ、吸収由来の水中色
GlassBSDF   : 氷・ガラス・宝石。波長依存屈折率(コーシー)、Beer-Lambert吸収、すりガラス粗さ。影光線は eval_null で透過
si.time には積分器が「画素フットプリント(m)」を入れて渡す(模様のLOD用)
"""
import numpy as np, mitsuba as mi, drjit as dr
from . import spd
NF=40
FIELDS=['a0','a1','a2','b0','b1','b2','m0','m1','m2','rough','f0','metal','snow','cw','ch','off','mortar','jit','celld','swap','su','sv','ncol','nh','dust','sheen','sss','lap','stain','spec_tint','glint','warp']
IDX={k:i for i,k in enumerate(FIELDS)}
def hash1(x,y,s):
    h=mi.UInt32(x)*374761393+mi.UInt32(y)*668265263+mi.UInt32(s)*2246822519
    h=(h^(h>>13))*1274126177;h=(h^(h>>16))*2654435761;h^=h>>15
    return mi.Float(h&0xffffff)*(1/16777216.)
def ihash(x,y,s):
    h=mi.UInt32(x)*374761393+mi.UInt32(y)*668265263+mi.UInt32(s)*2246822519
    h=(h^(h>>13))*1274126177;return h^(h>>16)
def vnoise(x,y,seed):
    """値ノイズと解析勾配"""
    ix=dr.floor(x);iy=dr.floor(y);fx=x-ix;fy=y-iy;i=mi.Int32(ix);j=mi.Int32(iy)
    u=fx*fx*fx*(fx*(fx*6-15)+10);v=fy*fy*fy*(fy*(fy*6-15)+10);du=30*fx*fx*(fx*(fx-2)+1);dv=30*fy*fy*(fy*(fy-2)+1)
    a=hash1(i,j,seed);b=hash1(i+1,j,seed);c=hash1(i,j+1,seed);d=hash1(i+1,j+1,seed)
    k1=b-a;k2=c-a;k3=a-b-c+d
    return (a+k1*u+k2*v+k3*u*v)*2-1,(k1+k3*v)*du*2,(k2+k3*u)*dv*2
def fbm2(x,y,seed,octv=3):
    s=mi.Float(0);sx=mi.Float(0);sy=mi.Float(0);a=.55;f=1.
    for o in range(octv):
        n,dx,dy=vnoise(x*f+o*17.3,y*f-o*9.1,seed+o*31);s+=a*n;sx+=a*f*dx;sy+=a*f*dy;a*=.5;f*=2.03
    return s,sx,sy
def sig(c,wav):
    x=dr.fma(dr.fma(c[0],wav,c[1]),wav,c[2]);return dr.fma(x*dr.rsqrt(dr.fma(x,x,1)),.5,.5)
def lut(arr,wav):
    """arr: 360..830nm 5nm刻みの DrJit Float"""
    t=dr.clip((wav-360.)*(1/5.),0,93.999);o=type(wav)(0)
    for k in range(4):
        i=mi.UInt32(t[k]);f=t[k]-mi.Float(i);o[k]=dr.gather(mi.Float,arr,i)*(1-f)+dr.gather(mi.Float,arr,i+1)*f
    return o
class HarborBSDF(mi.BSDF):
    TABLE=None   # np(nmat,NF)
    def __init__(s,props):
        mi.BSDF.__init__(s,props)
        s.tab=mi.Float(HarborBSDF.TABLE.astype(np.float32).ravel());s.snow=mi.Float(spd.SNOW.astype(np.float32))
        s.bump=props.get('bump',1.0);fl=mi.BSDFFlags.DiffuseReflection|mi.BSDFFlags.GlossyReflection|mi.BSDFFlags.FrontSide|mi.BSDFFlags.BackSide|mi.BSDFFlags.SpatiallyVarying
        s.m_components=[mi.BSDFFlags.DiffuseReflection|mi.BSDFFlags.FrontSide|mi.BSDFFlags.BackSide,mi.BSDFFlags.GlossyReflection|mi.BSDFFlags.FrontSide|mi.BSDFFlags.BackSide];s.m_flags=fl
    def _shade(s,si,active):
        d=si.shape.eval_attribute_3('face_data',si,active);m=mi.UInt32(dr.round(d.x))*NF
        g=lambda k:dr.gather(mi.Float,s.tab,m+IDX[k],active)
        fp=dr.maximum(si.time,1e-5);wav=si.wavelengths;rnd=d.y
        n0=si.sh_frame.n;flip=si.wi.z<0
        swap=g('swap')>.5;U=dr.select(swap,si.uv.y,si.uv.x);Vv=dr.select(swap,si.uv.x,si.uv.y);sd=mi.UInt32(rnd*4096)
        # --- 異方ノイズ
        su,sv=g('su'),g('sv');nx,ndx,ndy=fbm2(U*su+rnd*61.7,Vv*sv+rnd*23.1,7);lod=dr.square(fp*dr.maximum(su,sv)*1.5);kn=1/(1+lod*lod)
        warp=g('warp')*nx*kn;U2=U+warp;V2=Vv+warp*.7
        # --- 目地つきセル
        cw,ch=g('cw'),g('ch');has=cw>0;cw=dr.select(has,cw,1);ch=dr.select(has,ch,1)
        row=dr.floor(V2/ch);fy=V2-row*ch;rr=hash1(mi.Int32(row),sd,3);uu=U2+(g('off')*row+rr*g('jit')*.6)*cw;col=dr.floor(uu/cw);fx=uu-col*cw
        cr=hash1(mi.Int32(col),mi.Int32(row),sd+11);mo=dr.maximum(g('mortar'),1e-4)
        ex=dr.minimum(fx,cw-fx);ey=dr.minimum(fy,ch-fy);inx=ex<ey;e=dr.minimum(ex,ey)
        t=dr.clip(e/mo,0,1);cov=t*t*(3-2*t);dc=6*t*(1-t)/mo;celld=g('celld');kc=has&True;fadec=1/(1+dr.square(dr.square(fp/dr.maximum(mo*1.5,ch*.12))))
        sx=dr.select(fx<cw*.5,1.,-1.);sy=dr.select(fy<ch*.5,1.,-1.);lap=g('lap')
        hu=dr.select(kc&inx,celld*dc*sx,0)*fadec;hv=dr.select(kc,dr.select(~inx,celld*dc*sy,0)*(1-lap)-lap*celld*3/ch,0)*fadec
        mask=dr.select(kc,(1-cov)*fadec+(1-fadec)*dr.minimum(2.*mo*.5*(1/cw+1/ch),1),0)
        nh=g('nh')*kn*s.bump;hu=hu*s.bump+nh*su*ndx;hv=hv*s.bump+nh*sv*ndy
        # --- 色
        mix=dr.clip(.5+dr.select(kc,g('jit')*(cr-.5)*1.6,0)+g('ncol')*nx*(.35+.65*kn)+.55*(rnd-.5),0,1)
        A=mi.Vector3f(g('a0'),g('a1'),g('a2'));B=mi.Vector3f(g('b0'),g('b1'),g('b2'));M=mi.Vector3f(g('m0'),g('m1'),g('m2'))
        R=sig(A,wav)*(1-mix)+sig(B,wav)*mix;R=dr.lerp(R,sig(M,wav),mask)
        p=si.p;w1,_,_=vnoise((p.x+p.z*.37)*.42,(p.y-p.z*.53)*.42,77);w2,_,_=vnoise((p.x-p.z*.9)*2.3,(p.y+p.z*.7)*2.3,78)
        R=R*dr.clip(1-g('stain')*(.5+.5*w1)*(.6+.4*w2),.05,1)
        # --- 法線
        tu=dr.normalize(si.to_local(si.dp_du));tv=dr.normalize(si.to_local(si.dp_dv));gu=dr.select(swap,hv,hu);gv=dr.select(swap,hu,hv)
        gl=dr.sqrt(gu*gu+gv*gv);lim=dr.minimum(1,1.2/dr.maximum(gl,1e-6));gu*=lim;gv*=lim
        ok=dr.isfinite(tu.x)&dr.isfinite(tv.x)&(dr.abs(si.wi.z)>1e-4)
        n=dr.normalize(mi.Vector3f(0,0,1)-dr.select(ok,1,0)*(gu*tu+gv*tv));wi=mi.Vector3f(si.wi);wi.z=dr.abs(wi.z)
        n=dr.select(dr.dot(n,wi)<.02,dr.normalize(n+wi*(.04-dr.dot(n,wi))),n)
        # --- 上向き面の雪まぶし + 雪材質
        up=dr.select(flip,-n0.z,n0.z);w3,_,_=vnoise(p.x*5.1+p.z,p.y*5.1,79)
        dust=g('dust');td=dr.clip((up+.22*w3+.18*w2-(1.02-.75*dust))/.22,0,1);dst=dr.select(dust>0,td*td*(3-2*td),0);sn=dr.maximum(g('snow'),dst)
        Rs=lut(s.snow,wav);R=dr.lerp(R,Rs*(.93+.05*w2+.02*nx),sn)
        rough=dr.lerp(g('rough'),.75,sn);f0=g('f0')*(1-sn)+.018*sn;metal=g('metal')*(1-sn)
        return dict(R=R,rough=dr.maximum(rough,.03),f0=f0,metal=metal,n=n,fr=mi.Frame3f(n),wi=wi,flip=flip,sheen=g('sheen')*(1-sn),sss=g('sss'),sn=sn,glint=g('glint')*(si.time<.02),fp=fp,uv=si.uv,wav=wav)
    def _ps(s,q): return dr.lerp(dr.clip(.12+1.2*q['f0']+.18*(1-q['rough']),.1,.6),1.,q['metal']*.92)
    def _ep(s,q,wo_,active):
        wo=mi.Vector3f(wo_);wo.z=dr.select(q['flip'],-wo.z,wo.z);ok=active&(wo.z>1e-5)&(q['wi'].z>1e-5)
        fr=q['fr'];wi=fr.to_local(q['wi']);w=fr.to_local(wo);ci=dr.maximum(wi.z,1e-3);co=w.z;ok2=ok&(co>0)
        wav=q['wav'];sss=q['sss'];wr=sss*dr.clip((wav-430)/250,0.03,1);cd=dr.maximum((co+wr)/dr.square(1+wr),0)*dr.select(sss>0,dr.clip(co*8,0,1),1)
        h=dr.normalize(wi+w);md=mi.MicrofacetDistribution(mi.MicrofacetType.GGX,dr.square(q['rough']),True)
        D=md.eval(h);G=md.G(wi,w,h);c5=dr.power(dr.clip(1-dr.dot(w,h),0,1),5)
        F0=dr.lerp(mi.Spectrum(q['f0']),q['R'],q['metal']);F=F0+(1-F0)*c5*dr.square(1-.6*q['rough'])
        spec=F*D*G/(4*ci)
        kd=(1-q['metal']);dif=q['R']*kd*(1-q['f0'])*cd*dr.inv_pi
        sh=q['sheen']*dr.power(dr.clip(1-dr.dot(w,h),0,1),4)*co*(.3+.7*q['R'])
        # 雪の煌めき(氷晶の小面): セルごとに乱れた小面法線、半ベクトルが揃った時だけ光る
        lv=dr.maximum(dr.ceil(dr.log2(dr.maximum(q['fp']*1.2,1e-6)/.003)),0);cs=.003*dr.power(2.,lv);gx=mi.Int32(dr.floor(q['uv'].x/cs));gy=mi.Int32(dr.floor(q['uv'].y/cs))
        a=hash1(gx,gy,mi.UInt32(lv)+501)*dr.two_pi;b=hash1(gx,gy,mi.UInt32(lv)+502)*.95;mr=dr.sqrt(b)*.75;mn=mi.Vector3f(mr*dr.cos(a),mr*dr.sin(a),dr.safe_sqrt(1-mr*mr))
        gd=dr.dot(mn,h);gl=dr.select(gd>.9965,(gd-.9965)/.0035,0);spec+=dr.select(q['glint']>0,q['glint']*q['sn']*gl*gl*co*6.,0)
        ps=s._ps(q);pdf=(1-ps)*dr.maximum(co,0)*dr.inv_pi+ps*md.pdf(wi,h)/(4*dr.maximum(dr.dot(w,h),1e-4))
        return dr.select(ok2,dif+spec+sh,0),dr.select(ok2,pdf,0)
    def _smp(s,q,si,s1,s2,active):
        ps=s._ps(q);fr=q['fr'];wi=fr.to_local(q['wi']);md=mi.MicrofacetDistribution(mi.MicrofacetType.GGX,dr.square(q['rough']),True)
        sp=s1<ps;h,_=md.sample(wi,s2);w=dr.select(sp,mi.reflect(wi,h),mi.warp.square_to_cosine_hemisphere(s2));wo=fr.to_world(w);wo2=mi.Vector3f(wo);wo2.z=dr.select(q['flip'],-wo.z,wo.z)
        val,pdf=s._ep(q,wo2,active);bs=dr.zeros(mi.BSDFSample3f);bs.wo=wo2;bs.pdf=pdf;bs.eta=1.;bs.sampled_type=mi.UInt32(+mi.BSDFFlags.GlossyReflection);bs.sampled_component=mi.UInt32(1)
        ok=active&(pdf>1e-8);return bs,dr.select(ok,val/pdf,0)
    def sample(s,ctx,si,s1,s2,active=True): q=s._shade(si,active);return s._smp(q,si,s1,s2,active)
    def eval(s,ctx,si,wo,active=True): return s._ep(s._shade(si,active),wo,active)[0]
    def pdf(s,ctx,si,wo,active=True): return s._ep(s._shade(si,active),wo,active)[1]
    def eval_pdf(s,ctx,si,wo,active=True): return s._ep(s._shade(si,active),wo,active)
    def eval_pdf_sample(s,ctx,si,wo,s1,s2,active=True):
        q=s._shade(si,active);v,p=s._ep(q,wo,active);b,w=s._smp(q,si,s1,s2,active);return v,p,b,w
    def eval_features(s,si,active=True):
        q=s._shade(si,active);n=mi.Vector3f(q['n']);n.z=dr.select(q['flip'],-n.z,n.z);f=dr.zeros(mi.BSDFFeatures3f);f.diffuse_albedo=q['R'];f.sh_frame=mi.Frame3f(si.to_world(n));f.roughness=q['rough'];return f
    def to_string(s): return 'HarborBSDF[]'
class WaterBSDF(mi.BSDF):
    """海面。mss: 二乗平均勾配(さざ波の強さ)"""
    def __init__(s,props):
        mi.BSDF.__init__(s,props);s.m_components=[mi.BSDFFlags.GlossyReflection|mi.BSDFFlags.FrontSide|mi.BSDFFlags.BackSide];s.m_flags=s.m_components[0]
        rng=np.random.default_rng(5);n=44;lam=np.geomspace(.07,9.,n)*rng.uniform(.92,1.08,n);mss=props.get('mss',.0055);th=np.radians(props.get('wind',205.))+rng.normal(0,.75,n)
        w=np.exp(-np.square(np.log(lam/.55)/1.45));sl=np.sqrt(2*mss*w/w.sum());k=2*np.pi/lam
        s.kx=mi.Float((k*np.cos(th)).astype(np.float32));s.ky=mi.Float((k*np.sin(th)).astype(np.float32));s.sl=mi.Float(sl.astype(np.float32));s.lam=mi.Float(lam.astype(np.float32));s.ph=mi.Float(rng.uniform(0,6.28,n).astype(np.float32));s.n=n;s.body=mi.Float(spd.WATER_BODY.astype(np.float32));s.scale=props.get('scale',1.0)
    def _shade(s,si,active):
        p=si.p;fp=dr.maximum(si.time,1e-4);n0=si.sh_frame.n;gx=mi.Float(0);gy=mi.Float(0);var=mi.Float(0)
        cosv=dr.maximum(dr.abs(si.wi.z),.02);fx=fp/dr.sqrt(cosv)   # かすめ角では伸びる
        wx,_,_=vnoise(p.x*.013,p.y*.021,901);wy,_,_=vnoise(p.x*.06+7,p.y*.09,902);gust=dr.clip(.62+.55*wx+.28*wy,.12,1.5)*s.scale
        px=p.x+1.3*wy;py=p.y+1.1*wx
        for i in range(s.n):
            kx=dr.gather(mi.Float,s.kx,mi.UInt32(i));ky=dr.gather(mi.Float,s.ky,mi.UInt32(i));a=dr.gather(mi.Float,s.sl,mi.UInt32(i));l=dr.gather(mi.Float,s.lam,mi.UInt32(i));r=dr.square(dr.square(2.2*fx/l));res=1/(1+r)
            c=dr.cos(kx*px+ky*py+dr.gather(mi.Float,s.ph,mi.UInt32(i)));q=a*l*(1/(2*dr.pi));gx+=q*kx*c*res;gy+=q*ky*c*res;var+=a*a*.5*(1-res)
        gx*=gust;gy*=gust;var*=gust*gust
        n=dr.normalize(mi.Vector3f(si.to_local(mi.Vector3f(dr.normalize(n0-mi.Vector3f(gx,gy,0))))));wi=mi.Vector3f(si.wi);wi.z=dr.abs(wi.z)
        d=dr.dot(n,wi);n=dr.select(d<.02,dr.normalize(n+wi*(.04-d)),n);al=dr.sqrt(dr.square(.012)+2*var)
        return dict(fr=mi.Frame3f(n),wi=wi,al=al,wav=si.wavelengths,flip=si.wi.z<0)
    def _ep(s,q,wo_,active):
        wo=mi.Vector3f(wo_);wo.z=dr.select(q['flip'],-wo.z,wo.z);ok=active&(wo.z>1e-5);fr=q['fr'];wi=fr.to_local(q['wi']);w=fr.to_local(wo);h=dr.normalize(wi+w);md=mi.MicrofacetDistribution(mi.MicrofacetType.GGX,q['al'],True)
        F,_,_,_=mi.fresnel(dr.clip(dr.dot(wi,h),0,1),1.334);sp=F*md.eval(h)*md.G(wi,w,h)/(4*dr.maximum(wi.z,1e-3));dif=lut(s.body,q['wav'])*dr.maximum(w.z,0)*dr.inv_pi
        pdf=.88*md.pdf(wi,h)/(4*dr.maximum(dr.dot(w,h),1e-4))+.12*dr.maximum(w.z,0)*dr.inv_pi;ok&=w.z>0
        return dr.select(ok,dif+sp,0),dr.select(ok,pdf,0)
    def _smp(s,q,s1,s2,active):
        fr=q['fr'];wi=fr.to_local(q['wi']);md=mi.MicrofacetDistribution(mi.MicrofacetType.GGX,q['al'],True);h,_=md.sample(wi,s2);w=dr.select(s1<.88,mi.reflect(wi,h),mi.warp.square_to_cosine_hemisphere(s2));wo=fr.to_world(w);wo.z=dr.select(q['flip'],-wo.z,wo.z)
        v,p=s._ep(q,wo,active);bs=dr.zeros(mi.BSDFSample3f);bs.wo=wo;bs.pdf=p;bs.eta=1.;bs.sampled_type=mi.UInt32(+mi.BSDFFlags.GlossyReflection);return bs,dr.select(active&(p>1e-8),v/p,0)
    def sample(s,ctx,si,s1,s2,active=True): return s._smp(s._shade(si,active),s1,s2,active)
    def eval(s,ctx,si,wo,active=True): return s._ep(s._shade(si,active),wo,active)[0]
    def pdf(s,ctx,si,wo,active=True): return s._ep(s._shade(si,active),wo,active)[1]
    def eval_pdf(s,ctx,si,wo,active=True): return s._ep(s._shade(si,active),wo,active)
    def eval_pdf_sample(s,ctx,si,wo,s1,s2,active=True): q=s._shade(si,active);v,p=s._ep(q,wo,active);b,w=s._smp(q,s1,s2,active);return v,p,b,w
    def eval_features(s,si,active=True):
        q=s._shade(si,active);f=dr.zeros(mi.BSDFFeatures3f);f.diffuse_albedo=mi.Spectrum(.12);f.sh_frame=mi.Frame3f(si.to_world(q['fr'].n));f.roughness=q['al'];return f
    def to_string(s): return 'WaterBSDF[]'
class GlassBSDF(mi.BSDF):
    """n(λ)=A+B/λ²(μm)。absorb: spd.ABSORB の名前(1/m)×density。alpha: 表面粗さ(確率的微小面、デルタ扱い)
    分散透過では先頭波長だけを残す(他0)。4倍補正は積分器が経路状態を見て1回だけ行う(sampled_component=7)"""
    def __init__(s,props):
        mi.BSDF.__init__(s,props);s.A=props.get('A',1.3018);s.B=props.get('B',.00335);s.alpha=props.get('alpha',0.);s.ab=mi.Float((spd.ABSORB[props.get('absorb','ice')]*props.get('density',1.)).astype(np.float32));s.disp=props.get('dispersive',True);s.nullT=props.get('null_t',.9);s.wob=props.get('wobble',0.);s.wobs=props.get('wobble_scale',30.)
        s.m_components=[mi.BSDFFlags.DeltaReflection|mi.BSDFFlags.FrontSide|mi.BSDFFlags.BackSide,mi.BSDFFlags.DeltaTransmission|mi.BSDFFlags.FrontSide|mi.BSDFFlags.BackSide,mi.BSDFFlags.Null|mi.BSDFFlags.FrontSide|mi.BSDFFlags.BackSide];f=s.m_components[0]
        for c in s.m_components[1:]: f=f|c
        s.m_flags=f
    def sample(s,ctx,si,s1,s2,active=True):
        wav=si.wavelengths;lum=wav*1e-3;eta=s.A+s.B/dr.square(lum);e0=mi.Float(eta[0]);wi=si.wi;fr=mi.Frame3f(mi.Vector3f(0,0,1))
        if s.wob>0:  # 手仕事のうねり(厚みむら)
            _,dx,dy=fbm2(si.uv.x*s.wobs,si.uv.y*s.wobs,41,2);fr=mi.Frame3f(dr.normalize(mi.Vector3f(-dx*s.wob,-dy*s.wob,1)))
        if s.alpha>0:
            a=dr.two_pi*s2.y;r2=s.alpha*s.alpha*s2.x/dr.maximum(1-s2.x,1e-4);r=dr.minimum(dr.sqrt(r2),1.5);m=dr.normalize(mi.Vector3f(r*dr.cos(a),r*dr.sin(a),1));fr=mi.Frame3f(fr.to_world(m))
        w=fr.to_local(wi);bad=w.z*wi.z<=0;w=dr.select(bad,wi,w);fr=dr.select(bad,mi.Frame3f(mi.Vector3f(0,0,1)),fr)
        F,ct,eit,eti=mi.fresnel(w.z,e0);Fs=mi.Spectrum(0)
        for k in range(4): Fs[k]=mi.fresnel(w.z,mi.Float(eta[k]))[0]
        inside=wi.z<0;T=dr.select(inside,dr.exp(-lut(s.ab,wav)*dr.minimum(si.t,1e3)),1.)
        refl=s1<F;bs=dr.zeros(mi.BSDFSample3f);wo=dr.select(refl,mi.reflect(w),mi.refract(w,ct,eti));wo=fr.to_world(wo)
        good=dr.select(refl,wo.z*wi.z>0,wo.z*wi.z<0);bs.wo=wo;bs.pdf=dr.select(refl,F,1-F);bs.eta=dr.select(refl,1.,eit)
        bs.sampled_type=dr.select(refl,mi.UInt32(+mi.BSDFFlags.DeltaReflection),mi.UInt32(+mi.BSDFFlags.DeltaTransmission));bs.sampled_component=dr.select(refl|(not s.disp),mi.UInt32(0),mi.UInt32(7))
        wr=Fs/F;hero=mi.Spectrum(1,0,0,0) if s.disp else mi.Spectrum(1);wt=hero*dr.square(eti)
        return bs,dr.select(active&good,T*dr.select(refl,wr,wt),0)
    def eval(s,ctx,si,wo,active=True): return mi.Spectrum(0)
    def pdf(s,ctx,si,wo,active=True): return mi.Float(0)
    def eval_pdf(s,ctx,si,wo,active=True): return mi.Spectrum(0),mi.Float(0)
    def eval_pdf_sample(s,ctx,si,wo,s1,s2,active=True): b,w=s.sample(ctx,si,s1,s2,active);return mi.Spectrum(0),mi.Float(0),b,w
    def eval_null(s,si,active=True): return dr.select(active,mi.Spectrum(s.nullT),0)
    def eval_features(s,si,active=True): f=dr.zeros(mi.BSDFFeatures3f);f.diffuse_albedo=mi.Spectrum(.5);f.sh_frame=si.sh_frame;return f
    def to_string(s): return 'GlassBSDF[]'
class SpdTex(mi.Texture):
    """発光スペクトル表(5nm)×面属性なし。値は spd.LIGHT[name]×L(cd/m^2相当)"""
    def __init__(s,props): mi.Texture.__init__(s,props);s.v=mi.Float((spd.LIGHT[props['name']]*props.get('L',1.)).astype(np.float32));s.m=float(np.mean(spd.LIGHT[props['name']]))*props.get('L',1.)
    def eval(s,si,active=True): return lut(s.v,si.wavelengths)
    def mean(s): return mi.Float(s.m)
    def max(s): return s.m*4
    def is_spatially_varying(s): return False
    def to_string(s): return 'SpdTex[]'
def register():
    mi.register_bsdf('harbor',HarborBSDF);mi.register_bsdf('harbor_water',WaterBSDF);mi.register_bsdf('harbor_glass',GlassBSDF)
