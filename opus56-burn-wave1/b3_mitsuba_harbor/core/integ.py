"""自作の分光経路積分器。Mitsuba 3.10 の Embree・エミッターツリー・ヌル透過影光線を使い、
分散(先頭波長への縮約を1回だけ4倍補正)・氷/ガラスの透過影・間接光の外れ値抑制・補助出力(アルベド/法線/深度)を1回の描画で得る。"""
import numpy as np, mitsuba as mi, drjit as dr
def mis(a,b): a2=a*a;return dr.select(a>0,a2/(a2+b*b),0)
@dr.syntax
def trace(scene,ray,rng,max_depth,rr,pix,clamp,air=None):
    ctx=mi.BSDFContext();L=mi.Spectrum(0);beta=mi.Spectrum(1);depth=mi.UInt32(0);active=mi.Bool(True)
    prev=dr.zeros(mi.SurfaceInteraction3f);prev.p=ray.o;ppdf=mi.Float(1);pdelta=mi.Bool(True);diffused=mi.Bool(False);col=mi.Bool(False)
    alb=mi.Color3f(0);nrm=mi.Normal3f(0);dist=mi.Float(0);first=mi.Bool(True);fp=mi.Float(0);wav=mi.Spectrum(ray.wavelengths);opl=mi.Float(0)
    ray=mi.Ray3f(ray);mask=mi.UInt32(+mi.RayMask.Primary)
    while dr.hint(active,max_iterations=max_depth+1,label='harbor'):
        si=scene.ray_intersect(ray,ray_flags=mi.RayFlags.Default,coherent=False,ray_mask=mask,active=active)
        val=si.is_valid();opl+=dr.select(val,si.t,2e4);fp=dr.select(diffused,opl*.02+.004,opl*pix)
        # 発光面・空
        em=si.emitter(scene,ray_mask=mask);ds=mi.DirectionSample3f(scene,si,prev)
        epdf=scene.pdf_emitter_direction(prev,ds,True,active&~pdelta)
        w=dr.select(pdelta,dr.select(diffused,0.,1.),mis(ppdf,epdf))
        C=beta*w*em.eval(si,active&(w>0));
        cl=dr.select(diffused,dr.minimum(1,clamp/dr.maximum(dr.mean(C),1e-9)),1.);L+=dr.select(dr.isfinite(cl)&active,C*cl,0)
        si.time=fp;bsdf=si.bsdf()
        isd=bsdf.has_flag(mi.BSDFFlags.DeltaTransmission)
        act=active&val&(depth+1<max_depth)
        # 次イベント推定(エミッターツリー、氷ガラスは透過影)
        dsn,ew=scene.sample_emitter_direction(si,rng.next_2d(),True,True,act&~isd)
        wo=si.to_local(dsn.d);ne=act&~isd&(dsn.pdf>0)
        bv,bp,bs,bw=bsdf.eval_pdf_sample(ctx,si,wo,rng.next_1d(),rng.next_2d(),act)
        D=beta*bv*ew*dr.select(dsn.delta,1.,mis(dsn.pdf,bp))
        cl2=dr.select(depth>0,dr.minimum(1,clamp/dr.maximum(dr.mean(D),1e-9)),1.);L+=dr.select(ne&dr.isfinite(cl2),D*cl2,0)
        # 補助出力: 最初の非デルタ面
        tk=first&active&(~val|~isd)
        if dr.hint(True,mode='scalar'):
            ft=bsdf.eval_features(si,tk&val);a3=mi.spectrum_to_srgb(ft.diffuse_albedo,wav,tk&val)
            alb[tk]=dr.select(val,a3,mi.Color3f(0));nrm[tk]=dr.select(val,mi.Normal3f(ft.sh_frame.n),mi.Normal3f(0));dist[tk]=opl;first&=~tk
        # 次の頂点へ
        beta*=bw;hero=(bs.sampled_component==7)&act;beta=dr.select(hero&~col,beta*4,beta);col|=hero
        delta=isd;nodelta=act&~delta
        prev=dr.select(nodelta,si,prev) if False else prev
        prev.p=dr.select(act,si.p,prev.p);prev.n=dr.select(act,si.n,prev.n);prev.sh_frame.n=dr.select(act,si.sh_frame.n,prev.sh_frame.n)
        ppdf=dr.select(act,bs.pdf,ppdf);pdelta=dr.select(act,delta,pdelta);diffused|=nodelta
        ray=si.spawn_ray(si.to_world(bs.wo));ray.wavelengths=wav
        mask=dr.select(diffused,mi.UInt32(+mi.RayMask.Secondary),mask)
        depth[act]+=1
        bm=dr.max(beta);act&=(bm>0)&dr.isfinite(bm)
        q=dr.minimum(bm,.95);r=rng.next_1d();rrd=depth>=rr;act&=~rrd|(r<q);beta[act&rrd]=beta*dr.rcp(q)
        active=act
    return L,alb,nrm,dist
def render(scene,sensor,fov,w,h,spp,max_depth=6,rr=4,clamp=40.,seed=0,lanes=6_000_000,progress=None,crop=None,min_passes=1):
    """戻り値 dict(rgb,alb,nrm,depth,var) 線形sRGB float32。crop=(x0,y0,x1,y1)画素"""
    x0,y0,x1,y1=crop or (0,0,w,h);cw,ch=x1-x0,y1-y0;n=cw*ch;per=max(1,min(spp,lanes//n));passes=max(min_passes,int(np.ceil(spp/per)))
    pix=2*np.tan(np.radians(fov/2))/w
    acc=np.zeros((n,3),np.float64);acc2=np.zeros(n);aa=np.zeros((n,3));an=np.zeros((n,3));ad=np.zeros(n)
    idx=dr.arange(mi.UInt32,n*per);px=idx//per
    for k in range(passes):
        s=mi.load_dict({'type':'independent'});s.seed(seed*9176+k*7+1,n*per)
        x=mi.Float(px%cw+x0);y=mi.Float(px//cw+y0);u=(mi.Vector2f(x,y)+s.next_2d())/mi.Vector2f(w,h)
        ray,rw=sensor.sample_ray(0.,s.next_1d(),mi.Point2f(u),s.next_2d())
        L,a,nn,d=trace(scene,ray,s,max_depth,rr,pix,clamp)
        rgb=mi.spectrum_to_srgb(L*rw,ray.wavelengths);ok=dr.all(dr.isfinite(rgb));rgb=dr.select(ok,rgb,0)
        def red(v): o=dr.zeros(mi.Float,n);dr.scatter_add(o,v,px);return o
        outs=[red(rgb[i]) for i in range(3)]+[red(a[i]) for i in range(3)]+[red(nn[i]) for i in range(3)]+[red(d)]
        dr.eval(*outs);o=[np.array(v)/per for v in outs]
        c=np.stack(o[:3],-1);acc+=c;acc2+=(c.mean(-1))**2;aa+=np.stack(o[3:6],-1);an+=np.stack(o[6:9],-1);ad+=o[9]
        if progress: progress(k+1,passes)
    r=lambda v:(v/passes).astype(np.float32).reshape((ch,cw)+v.shape[1:]);m=acc.mean(-1)/passes
    return dict(rgb=r(acc),alb=np.clip(r(aa),0,1),nrm=r(an),depth=r(ad),var=np.maximum(acc2/passes-m*m,0).astype(np.float32).reshape(ch,cw)/max(passes-1,1),spp=per*passes)
