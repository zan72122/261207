"""world.npz + mill -> work/geo (render meshes). usage: build_world.py workdir"""
import numpy as np, sys, os
sys.path.insert(0,os.path.dirname(__file__)); from geo import *; from layout import *; from packio import *; import mill, world as W  # world re-runs with same argv
wd=sys.argv[1]; P=Pack(wd+'/geo'); amb0=np.array([.55,.62,.75])
def hemi(n,ao=1.): k=.5+.5*n[:,2:3]; return np.concatenate([amb0*(.35+.65*k)*ao*1.0,np.full((len(n),1),1.)],1)
def boards(lst,name,mat,extra=None):
    v=[];f=[];c=[];mk=[];tg=[];o=0
    for m,pn,s in lst:
        r=np.random.default_rng(int(s)+17); L,C,H=PAL[pn]; L,C=(L*.88,C*.72) if name=='wheel' and pn=='wood' else (L,C); col=srgb(oklch(L*(1+r.normal()*.055),C*(1+r.normal()*.12),H+r.normal()*4)); rough={'iron':.45,'glow':.2,'plaster':.92}.get(pn,.82); vv=m['v'][m['f']].reshape(-1,3); fn=np.cross(vv[1::3]-vv[0::3],vv[2::3]-vv[0::3]); 
        q=m['v']-m['v'].mean(0); ax=np.linalg.eigh(q.T@q)[1][:,2]; tg.append(np.tile(ax,(len(q),1))); v.append(m['v']);f.append(m['f']+o);o+=len(m['v']); c.append(np.tile([*col,rough],(len(m['v']),1))); mk.append(np.stack([0*q[:,0],(ss(.9,.1,m['v'][:,2])*.75 if mat=='rock' else 0*q[:,0]),0*q[:,0]+({'glow':1.,'curtain':.92}.get(pn,0.)),0*q[:,0]+r.random()],1)); 
        if pn in('glow','curtain'): b=np.linalg.norm(m['v']-m['v'].mean(0),axis=1); mk[-1][:,1]=(.16+.84*np.exp(-(((m['v'][:,2]-m['v'][:,2].mean()+.02)/.20)**2+(b/.26)**2)) if pn=='glow' else np.repeat(.20+.13*np.cos(np.linspace(0,1,25)*2*np.pi*4),14)*np.tile(np.interp(np.linspace(0,1,14),[0,.45,1],[.8,1.5,1.]),25))
    v,f,c,mk=np.concatenate(v),np.concatenate(f),np.concatenate(c),np.concatenate(mk); n=normals(M(v,f)); tg=np.concatenate(tg)
    if name=='wheel': d_=v-WHEEL['c']; d_=d_-(d_@WA)[:,None]*WA; rr_=np.linalg.norm(d_,axis=1)/WHEEL['R']; mk[:,0]=.28+.44*ss(.50,.90,rr_); mk[:,1]=.44*ss(.70,.98,rr_) # soaked rim and buckets
    P.add(name,mat,v,f,n,c,mk,hemi(n),extra=extra,more={'aTan':(np.concatenate([np.round(tg*127),0*tg[:,:1]],1).astype(np.int8),4)}); print(name,len(f))
TREES=[(-4.7,4.6,3.4,1.7,.35,-.5,330),(-2.7,6.4,3.9,1.9,.2,-.5,330),(.6,7.4,3.9,1.9,-.2,-.4,300),(4.6,6.8,4.8,2.1,0,-.4,300),(-6.3,1.0,3.7,1.8,.5,-.2,260),(6.4,3.2,4.2,1.9,-.3,-.3,240)]
SIMP=dict(cliff=[.0045,.30],stones=[.0022,.28],pebbles=[.0016,.22])
def rocks(groups,name,mat,pn):
    v=[];f=[];c=[];o=0
    for i,(nm,g,m,col) in enumerate(W.objs):
        if g not in groups: continue
        r=np.random.default_rng(i); L,C,H=PAL[pn if g!='pebble' else r.choice(['pebbleA','pebbleB','pebbleC'])]; cc=srgb(oklch(L*(1+r.normal()*.07),C,H+r.normal()*6)); v.append(m['v']);f.append(m['f']+o);o+=len(m['v']);c.append(np.tile([*cc,.8],(len(m['v']),1)))
    v,f,c=np.concatenate(v),np.concatenate(f),np.concatenate(c); n=normals(M(v,f)); dq=WT_.query(v,distance_upper_bound=.6)[0]; dq=np.minimum(dq,.6); wet=np.maximum(ss(.16,.05,dq),.55*ss(.55,.15,dq)); moss=ss(.25,.9,n[:,2])*np.clip(1-1.05*ss(.30,.07,dq),0,1); P.add(name,mat,v,f,n,c,np.stack([wet,moss,wet*0,wet*0],1),hemi(n),extra=dict(simp=SIMP[name])); print(name,len(f))
if __name__=='__main__':
    from scipy.spatial import cKDTree; _b=open(sys.argv[2],'rb').read(); _k=int(np.frombuffer(_b,'<u8',1)[0]); WT_=cKDTree(np.frombuffer(_b,'<f4',3*_k,40).reshape(3,_k).T.astype(float))
    rocks(('cliff',),'cliff','rock','rock'); rocks(('stone',),'stones','rock','rockLight'); rocks(('pebble',),'pebbles','rock','pebbleA')
    w=WHEEL; boards(mill.wheel(),'wheel','wood',dict(wheel=1,c=w['c'].tolist(),x=WT.tolist(),y=[0,0,1],z=WA.tolist())); boards(mill.flume()+mill.bearing(),'flume','wood'); hh=mill.house(); boards([b for b in hh if b[1] not in('plaster','mortar','stoneWall')],'house','wood'); boards([b for b in hh if b[1] in('mortar','stoneWall')],'masonry','rock'); boards([b for b in hh if b[1]=='plaster'],'plaster','plaster')
    # plants
    import plants as L; b=open(sys.argv[2],'rb').read(); k=int(np.frombuffer(b,'<u8',1)[0]); ck=np.frombuffer(b,'<f4',3*k,40).reshape(3,k); r_=np.random.default_rng(31)
    pz=np.load(wd+'/princess.npz'); pl=[i for i,a in enumerate(pz['names']) if a in('skirt','skin_body')]
    sets,hm,free,dW=L.plant_world(P,W,[(pz[f'{i}v'].astype(float),pz[f'{i}f'].astype(int)) for i in pl],[c.astype(float) for c in ck],wd); print('plants',sum(a[1] for a in sets),'tris',sum(a[2] for a in sets)); [print('  ',a) for a in sets]
    m,_=W.terrain(-9.6,9.6,-11,9,.092,bed=W.bed_view); gv=m['v']; n=normals(m); g=ss(.10,.55,dW(m['v'][:,0],m['v'][:,1]))[:,None]; col=srgb(pal('soil')*(1-g)*1.3+pal('grassDark')*g); P.add('ground','ground',m['v'],m['f'],n,np.concatenate([col,np.full((len(col),1),.95)],1),np.stack([ss(.30,.02,dW(m['v'][:,0],m['v'][:,1])),g[:,0]*ss(.06,.30,dW(m['v'][:,0],m['v'][:,1])),ss(.55,.12,dW(m['v'][:,0],m['v'][:,1])),0*g[:,0]],1),hemi(n))
    tm=L.trees(P,W,r_,TREES,hm); n=normals(tm); q=np.tile([*srgb(oklch(.36,.03,62)),.95],(len(n),1)); P.add('bark','bark',tm['v'],tm['f'],n,q,np.tile([0,.35,0,.4],(len(n),1)),hemi(n),more={'aTan':(np.tile(np.array([0,0,127,0],np.int8),(len(n),1)),4)})
    hs,hp,hh_=L.hills(r_,W.bed_view); n=normals(hs); P.add('hills','ground',hs['v'],hs['f'],n,np.tile([*srgb(pal('grassDark')*.6),.95],(len(n),1)),np.tile([0,1.,0,0],(len(n),1)),hemi(n),extra=dict(noShadow=1,noBake=1,noOcc=1)); az=r_.uniform(0,6.28,len(hp)); dq=np.hypot(hp[:,0],hp[:,1]); az_=np.arctan2(hp[:,0],hp[:,1]); grove=fbm(np.stack([az_*5.+dq*.03,dq*.06,0*dq+2],-1),3,6)+r_.normal(0,.05,len(hp)); w=np.where(dq<19,0,np.where(grove>np.quantile(grove[dq>=19],.62),2,1)); k_=w==2; hp[k_,2]+=hp[k_,3]*.75*.55; hp[k_,3]*=1.55 # conifers stand in groves
    for i in range(3): e=w==i; kk=int(e.sum()); P.addInst(f'crown{i}','far',L.conifer(3) if i==2 else L.crown(i,3 if i==0 else 2),hp[e],L.quat(L.basis(np.tile([0,0,1.],(kk,1)),az[e])),1+r_.normal(0,.12,(kk,1))+r_.normal(0,.05,(kk,3)),0.,False,None); print('far',i,kk)
    # grass on the slopes behind the bank
    q_=np.random.default_rng(78); n_=5200; a_=q_.uniform(-2.3,2.3,n_); d_=9.3+7.5*q_.random(n_)**1.3; x_=np.sin(a_)*d_; y_=np.cos(a_)*d_+1.; z_=hh_(x_,y_,d_); ok_=np.hypot(x_,y_)>9.2; ok_&=~((np.abs(x_)<9.5)&(y_>-10.9)&(y_<8.9)); p_=np.stack([x_,y_,z_],1)[ok_]; P.addInst('slope','leaf',L.tuft(52,11,.30,.13,.016,3),np.concatenate([p_,q_.uniform(.7,1.35,(len(p_),1))],1),L.quat(L.basis(np.tile([0,0,1.],(len(p_),1)),q_.uniform(0,6.28,len(p_)))),np.clip(1+q_.normal(0,.14,(len(p_),1))+q_.normal(0,.05,(len(p_),3)),.6,1.5),1.2,False,.55); print('slope tufts',len(p_))
    e=w==0; cp,cn,_=L.clumps_on(hp[e],az[e],L.crown(0,3),r_); P.addInst('leafc','leaf',L.leafclump(5),cp,L.quat(L.basis(cn,r_.uniform(0,6.28,len(cp)),1.)),np.clip(1.0+r_.normal(0,.10,(len(cp),1))+r_.normal(0,.04,(len(cp),3)),.5,1.4),.35,False,.4); print('leaf tufts',len(cp))
    # princess: parts of one material become one mesh
    q=np.load(wd+'/princess.npz'); mt=q['mats'];nm=q['names']; grp={}
    for i,(a,b) in enumerate(zip(nm,mt)): grp.setdefault((b,'emb' if f'{i}u' in q else ('fine' if a=='hair' else '')),[]).append(i)
    for (b,k),ids in grp.items():
        cat=lambda s:np.concatenate([q[f'{i}{s}'] for i in ids]); o=np.cumsum([0]+[len(q[f'{i}v']) for i in ids]); v,n,c,mk=cat('v'),cat('n'),cat('c'),cat('m'); f=np.concatenate([q[f'{i}f']+o[j] for j,i in enumerate(ids)]); more={}
        if b=='hair': more['aTan']=(np.concatenate([np.clip(np.round(cat('t')*127),-127,127),np.zeros((len(v),1))],1).astype(np.int8),4)
        ex=dict(live=1,noWet=1); 
        if b in('hairfine',) or (b=='hair' and k=='fine'): ex['noOcc']=1
        if k=='fine': # a quarter of the strands is enough for the shadow
            from princess import SEG; K=(SEG+1)*3; nstr=len(v)//K
            # strands are stored in random order, so the viewer can draw any fraction of them (fewer and wider when far away)
            pm=np.random.default_rng(8).permutation(nstr); ps=len(f)//nstr; f=f[np.argsort(f[:,0]//K,kind='stable')]; fs_=f.reshape(nstr,ps,3); assert (fs_//K==np.arange(nstr)[:,None,None]).all(); cen=v.reshape(-1,3,3).mean(1,keepdims=True); v=(cen+(v.reshape(-1,3,3)-cen)*1.22).reshape(-1,3)
            for ids_,tag in ((pm[:nstr//4],'A'),(pm[nstr//4:nstr*3//4],'B')):
                u=(ids_[:,None]*K+np.arange(K)).ravel(); ff=(fs_[ids_]-(ids_*K)[:,None,None]+(np.arange(len(ids_))*K)[:,None,None]).reshape(-1,3); P.add('p_hair'+tag,b,v[u],ff,n[u],c[u],mk[u],hemi(n[u]),extra=dict(ex,strand=ps,**({'noShadow':1} if tag=='B' else {})),more={'aTan':(more['aTan'][0][u],4)},keepOrder=True); print('p_hair'+tag,len(ff))
            continue
        P.add(f'p_{b}{k}',b,v,f,n,c,mk,hemi(n),uv=cat('u') if k=='emb' else None,extra=dict(ex,**({'simp':[.0005,.5],'bk':3} if b=='skin' else {'simp':[.0007,.55]} if k=='emb' else {})),more=more); print(f'p_{b}{k}',len(f))
    # stand-in water sheets
    cx_,cy_,cz_=ck; yb=np.arange(-5.5,2.0,.25); lz=[]
    for y0 in yb: k=(np.abs(cy_-y0)<.13)&(cz_<.75)&(np.abs(cx_-W.fcx(min(y0,.4)))<.75*W.fhw(min(y0,.4))); lz.append(np.percentile(cz_[k],88)+.012 if k.sum()>40 else np.nan)
    lz=np.array(lz); ok_=np.isfinite(lz); lev=lambda y:np.interp(y,yb[ok_],lz[ok_]); xs=np.arange(-3,3.01,.06);ys=np.arange(-5.6,2.7,.06);X,Y=np.meshgrid(xs,ys,indexing='ij');Z=lev(Y);B=W.bed(X,Y);ok=B<Z+.12;id=np.arange(X.size).reshape(X.shape);q=np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,4);q=q[ok.ravel()[q].all(1)];v=np.stack([X,Y,Z],-1).reshape(-1,3);f=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);sp=np.interp(Y,[-5,-.2,.3,2],[-.9,-.9,-.25,-.15]).ravel();vel=np.stack([sp*0,sp,sp*0],1);r=np.hypot((v[:,0]+1.05)/1.1,(v[:,1]-1.75)/.9);fo=np.exp(-r*r*1.2)*.8+np.exp(-((v[:,1]+.1)/.25)**2)*.35
    vs=[v];fs=[f];vl=[vel];fm=[fo];ed=[np.ones(len(v))];o=len(v)
    def sheet(pr,x0,x1,foam,ax=None):
        global o
        pr=np.array(pr,float);d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]);t=np.arange(0,d[-1],.05);c=np.stack([np.interp(t,d,pr[:,k]) for k in range(pr.shape[1])],1);u=np.arange(x0,x1+.01,.05);tg=np.gradient(c,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);s=1+2.6*np.clip(-tg[:,1],0,1);A=np.zeros((len(t),len(u),3));A[...,0]=u;A[...,1]=c[:,None,0];A[...,2]=c[:,None,1];Ve=np.zeros_like(A);Ve[...,1]=(tg[:,0]*s)[:,None];Ve[...,2]=(tg[:,1]*s)[:,None];id=np.arange(A.shape[0]*A.shape[1]).reshape(A.shape[:2])+o;q=np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,4);fs.append(np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]));vv=A.reshape(-1,3);vv2=Ve.reshape(-1,3)
        if ax is not None: R=np.stack([WA,WT,[0,0,1]],1);vv=vv@R.T+[WHEEL['c'][0],WHEEL['c'][1],0];vv2=vv2@R.T
        vs.append(vv);vl.append(vv2);ed.append(np.tile(np.clip(np.minimum(u-x0,x1-u)/.42,0,1),len(t)));fm.append(np.full(len(vv),0.)+np.repeat(foam*np.clip(-tg[:,1],0.05,1),len(u)));o+=len(vv)
    tb=np.linspace(0,.755,16); sheet([(4.1,3.27),(3.3,3.25),(2.95,3.22)]+[(2.82-1.05*t_,3.19-4.905*t_*t_) for t_ in tb],-1.58,-.52,.50); sheet([(2.02,1.30),(1.80,1.25),(1.62,1.05),(1.50,.75),(1.44,lev(1.44)+.01)],-1.95,-.62,.55); sheet([(2.75,3.27),(.32,3.185),(.10,3.07)],-.2,.2,.3,1)
    v,f,vel,fo,ed=map(np.concatenate,(vs,fs,vl,fm,ed));n=normals(M(v,f));n[n[:,2]<-.2]*=-1;P.add('fake','fake',v,f,n,np.concatenate([np.clip(vel/16+.5,0,1),np.ones((len(v),1))],1),np.stack([fo,ed,fo*0,fo*0],1),extra=dict(noShadow=1))
    # bed height map (for caustics)
    w,h=256,358; H=np.full((h,w),-1.2); 
    for nm,g,m,c in W.objs:
        if g in('flume',) or m['v'][:,2].min()>.5: continue
        F=m['f'];V=m['v']; pts=[V]; 
        for a in ((.5,.5,0),(.5,0,.5),(0,.5,.5),(.34,.33,.33)): pts.append(V[F[:,0]]*a[0]+V[F[:,1]]*a[1]+V[F[:,2]]*a[2])
        p=np.concatenate(pts); x=((p[:,0]+3.5)/7*w).astype(int);y=((p[:,1]+5.7)/9.8*h).astype(int);k=(x>=0)&(x<w)&(y>=0)&(y<h);np.maximum.at(H,(y[k],x[k]),p[k,2])
    # height the camera has to stay above (ground, hills, cliff, mill), 0.5 m cells
    from scipy.ndimage import maximum_filter,gaussian_filter,distance_transform_edt
    cw,ch=60,48; CM=np.full((ch,cw),-9.); 
    for q in [gv,hs['v']]+[o[2]['v'] for o in W.objs if o[1] in('stone','cliff')]+[b[0]['v'] for b in hh]:
        x=np.floor((q[:,0]+15)*2).astype(int);y=np.floor((q[:,1]+17)*2).astype(int);k=(x>=0)&(x<cw)&(y>=0)&(y<ch);np.maximum.at(CM,(y[k],x[k]),q[k,2])
    i_=distance_transform_edt(CM<-8,return_distances=False,return_indices=True); CM=CM[tuple(i_)]; CM=np.maximum(gaussian_filter(maximum_filter(CM,3),1.),gaussian_filter(CM,.6)); P.extra['cam']=dict(w=cw,h=ch,x=-15,y=-17,s=.5,data=np.round(CM.ravel(),2).tolist())
    P.extra['bed']=dict(w=w,h=h,data=np.round(H.ravel(),3).tolist()); P.close()
