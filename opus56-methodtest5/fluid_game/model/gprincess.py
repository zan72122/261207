"""the walking princess: the figure, garments, hair and jewels of the method scene (../fluid/model/princess.py) in a standing pose, a gown draped by cloth simulation over a petticoat, and a skeleton of 22 bones"""
import os,numpy as np; import princess as PR; from princess import *; from blob import Part; import blob
PR.SEG=12; C=oklch
BONES=['pelvis','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR','skFL','skFR','skBL','skBR','hair']
PARENT=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15,0,0,0,0,2]
def gbone(b):
    s='L' if b.endswith('.L') else 'R'
    if b in('root','spine05') or b.startswith('pelvis'): return 0
    if b in('spine04','spine03'): return 1
    if b.startswith(('spine0','breast','clavicle','shoulder')): return 2
    if b.startswith('neck'): return 3
    if b.startswith('upperarm'): return 5 if s=='L' else 8
    if b.startswith('lowerarm'): return 6 if s=='L' else 9
    if b.startswith(('wrist','metacarpal','finger')): return 7 if s=='L' else 10
    if b.startswith('upperleg'): return 11 if s=='L' else 14
    if b.startswith('lowerleg'): return 12 if s=='L' else 15
    if b.startswith(('foot','toe')): return 13 if s=='L' else 16
    return 4
def gown(P,na=176,nl=44):
    """circle skirt falling over a bell shaped petticoat"""
    v0=P.v0; F=P.h.F['body']; zw=P.J['spine04'][0][2]+.005; c=np.array([0,P.J['spine04'][0][1]-.005,zw]); torso=F[(np.abs(v0[F][:,:,0]).max(1)<.17)]; z0=v0[P.body][:,2].min(); L=zw-z0-.035
    ang,r,_=slice_ring(P,v0,torso,c,np.array([0,0,1.]),na,np.array([1.,0,0])); t=np.linspace(0,1,nl); ple=np.sin(ang*17)*.6+np.sin(ang*29+1.3)*.4; rows=[]
    for a in t: rr=r+.016+.33*a**.62+(.004+.030*a**.8)*ple; rr=r+.010+.004*ple if a==0 else rr; rows.append(np.stack([c[0]+rr*np.cos(ang),c[1]+rr*np.sin(ang),np.full(na,zw-a*L)],1))
    S,Q=ringgrid(np.array(rows)); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; nf=64; sc.frame_start=1; sc.frame_end=nf; sc.render.fps=24
    b=np.linspace(0,1,24); pet=[np.stack([c[0]+(np.interp(k,[0,.10,.25,.55,1],[.02,.105,.185,.262,.318]))*np.cos(ang),c[1]+(np.interp(k,[0,.10,.25,.55,1],[.02,.100,.180,.262,.318]))*np.sin(ang),np.full(na,zw-.02-k*(L-.03))],1) for k in b]; pv,pq=ringgrid(np.array(pet))
    keep=F[(v0[F][:,:,2].max(1)<zw+.06)&(v0[F][:,:,2].min(1)>zw-.20)&(np.abs(v0[F][:,:,0]).max(1)<.24)]; vv,ff,_,_=compact(v0,keep)
    for nm,vx,fx in (('b',vv,ff),('p',pv,pq)): me=bpy.data.meshes.new(nm); me.from_pydata(vx.tolist(),[],fx.tolist()); me.update(); ob=bpy.data.objects.new(nm,me); bpy.context.collection.objects.link(ob); ob.modifiers.new('c','COLLISION'); ob.collision.thickness_outer=.006; ob.collision.cloth_friction=10
    ms=bpy.data.meshes.new('s'); ms.from_pydata(S.tolist(),[],Q.tolist()); ms.update(); so=bpy.data.objects.new('s',ms); bpy.context.collection.objects.link(so); g=so.vertex_groups.new(name='pin'); g.add(list(range(na)),1.,'REPLACE'); g.add(list(range(na,2*na)),.5,'REPLACE')
    m=so.modifiers.new('cl','CLOTH'); st=m.settings; st.quality=6; st.mass=.16; st.air_damping=1.5; st.tension_stiffness=18; st.compression_stiffness=14; st.shear_stiffness=6; st.bending_stiffness=.12; st.vertex_group_mass='pin'; co=m.collision_settings; co.collision_quality=3; co.distance_min=.005; co.use_self_collision=True; co.self_distance_min=.004; m.point_cache.frame_end=nf
    for f in range(1,nf+1): sc.frame_set(f)
    q=so.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); X=np.zeros(len(q.vertices)*3,'f4'); q.vertices.foreach_get('co',X); return X.reshape(nl,na,3).astype(float)
def build(put,wd):
    P=Princess(); P.wd=wd; r={}
    for sd,q in (('L',1),('R',-1)):
        for f in range(2,6):
            for j in (1,2,3): r[f'finger{f}-{j}.{sd}']=euler(y=q*(12+3*f)*(.8 if j==1 else 1))
        r[f'finger1-2.{sd}']=euler(y=q*8,z=-q*8)
    Gd,_=P.h.matrices(P.v0,r,P.J); G=np.stack([Gd[b] for b in P.bn]); sk=wd+'/gown.npy'; 
    if os.path.exists(sk) and not os.environ.get('REGOWN'): X=np.load(sk)
    else: X=gown(P); np.save(sk,X)
    parts=assemble(P,X,G,nclump=104,per=6); J=P.J; mp=np.array([gbone(b) for b in P.bn]); foot=P.v0[P.body][:,2].min(); org=np.array([0,P.hip[1],foot])
    def weights(v,k=6):
        W=P.near(v,k); B=np.zeros((len(v),len(BONES)))
        for i,b in enumerate(mp): B[:,b]+=W[:,i]
        return B
    zh=P.hip[2]; zn=J['neck01'][0][2]; zc=J['spine02'][0][2]; ze=J['head'][0][2]
    def skirtw(v,q): a=np.arctan2(v[:,1]-P.hip[1],v[:,0]); s=ss(.04,.85,q)*.96; l=ss(-.75,.75,np.cos(a)); fr=ss(.75,-.75,np.sin(a)); B=np.zeros((len(v),len(BONES))); B[:,0]=1-s; B[:,17]=s*l*fr;B[:,18]=s*(1-l)*fr;B[:,19]=s*l*(1-fr);B[:,20]=s*(1-l)*(1-fr); return B
    zw=J['spine04'][0][2]; br=J['breast.L'][0][2]; grp={}
    for p in parts:
        nm,mat=p['name'],p['mat']
        if nm in('stems','posy','posyc','posyl'): continue
        if nm=='hairbase': # thick locks carry the volume, the strands lie on them
            K=PR.SEG+1; R_=p['v'].reshape(-1,K,6,3); ce=R_.mean(2,keepdims=True); u_=np.linspace(0,1,K); rr=np.interp(u_,[0,.08,.25,.6,.88,1],[.0035,.0095,.0135,.0140,.0110,.0030]); d_=(R_-ce); d_/=np.linalg.norm(d_,axis=3,keepdims=True)+1e-9; out_=ce-np.array([0,.0,0])-ce.mean((0,1,2)); p=dict(p,v=(ce+d_*rr[None,:,None,None]).reshape(-1,3)); g_=np.random.default_rng(8).uniform(.86,1.10,len(R_)); p['col']=np.asarray(p['col'])*np.repeat(g_,K*6)[:,None]*np.tile(np.repeat(np.interp(u_,[0,.3,1],[.80,1.,1.18]),6),len(R_))[:,None]*1.10
        v,f=p['v'],p['f']; N=len(v); n=p['n'] if p.get('n') is not None else normals(M(v,f)); m=np.zeros((N,4)); rough=np.broadcast_to(np.reshape(np.asarray(p.get('rough',.5),float),(-1,)),(N,)) if np.size(p.get('rough',.5)) in (1,N) else np.full(N,.5)
        m[:,0]=np.exp(-((v[:,2]-br)/.095)**2)*ss(.02,-.08,v[:,1]); col=np.array(p['col']); uv=p.get('uv')
        if nm in('skirt','hem'):
            q=(zw-v[:,2])/(zw-foot); B=skirtw(v,q); m[:,0]=0; m[:,1]=ss(.25,1.,q)*.8
            if nm=='skirt':
                u=uv[:,0]; t=f[(u[f].max(1)-u[f].min(1))>.5]; keep=f[(u[f].max(1)-u[f].min(1))<=.5]; ids=np.unique(t[u[t]<.5]); mpp=np.arange(N); mpp[ids]=N+np.arange(len(ids)); t=np.where(u[t]<.5,mpp[t],t); f=np.concatenate([keep,t]); uv=np.vstack([uv,uv[ids]+[1,0]]); dup=lambda a:np.concatenate([a,a[ids]]); v,n,m,col,B,rough=map(dup,(v,n,m,col,B,rough))
        elif mat=='hair': k=ss(zn-.01,ze-.01,v[:,2]); lo=ss(zn-.02,zn-.26,v[:,2]); B=np.zeros((N,len(BONES))); B[:,4]=k; B[:,21]=(1-k)*(.35+.65*lo); B[:,2]=(1-k)*(.65-.65*lo); d=P.tree.query(v)[0]; m[:,0]=0; m[:,1]=ss(.35,1.,p['t'])*ss(.004,.05,d)*.8; K=(PR.SEG+1)*(3 if nm=='hair' else 6); m[:,3]=np.repeat(np.random.default_rng(3).random(N//K+1),K)[:N]; mat='hair' if nm=='hair' else 'hairb'
        elif mat in('eye','hairfine') or nm in('tiara','gem','flower','fcenter','hleaf','skin_head') or (nm=='pearl' and v[:,2].min()>ze-.05): 
            B=np.zeros((N,len(BONES))); B[:,4]=1
            if nm=='skin_head': k=ss(ze-.055,ze-.01,v[:,2])[:,None]; B=B*k+weights(v)*(1-k); m[:,2]=p['lip']
            if mat=='eye': m[:,0]=np.clip(p['th']/113,0,1); m[:,1:4]=p['gaze'][None]*.5+.5
        else: B=weights(v,10 if nm.startswith('sleeve') else 6)
        if nm=='skin_body': # her own feet are inside the slippers
            kf=(v[f][:,:,2].max(1)>foot+.075); f=f[kf]
        i=np.argsort(-B,1)[:,:4]; w=np.take_along_axis(B,i,1); w/=w.sum(1,keepdims=True); key='skirt' if nm=='skirt' else mat; grp.setdefault(key,[]).append((v-org,f,n,col,m,i,w,rough,uv,p.get('tan')))
    # slippers
    for sg,b,fj,tj in ((1,13,'foot.L','toe1-1.L'),(-1,16,'foot.R','toe1-1.R')):
        a=J[fj][0]; x=a[0]; ys=a[1]; Vb=P.v0[P.body]; fv=Vb[(Vb[:,2]<foot+.07)&(Vb[:,0]*sg>0)]; y0,y1=fv[:,1].min(),fv[:,1].max(); xt=fv[fv[:,1]<y0+.05][:,0].mean(); xh=fv[fv[:,1]>y1-.05][:,0].mean(); ps=[Part([xh,y1-.030,foot+.040],[xh*.7+xt*.3,ys-.02,foot+.045],.037,.040,(.80,.10,8),0,.03),Part([xh*.6+xt*.4,ys-.02,foot+.045],[xt,y0+.055,foot+.030],.040,.047,(.80,.10,8),0,.03,(1,1,.8)),Part([xt,y0+.055,foot+.030],[xt*1.0,y0+.018,foot+.025],.046,.026,(.80,.10,8),0,.03,(1,1,.8))]
        V,Fc,N_,col,_,_=blob.model(ps,.0075,C); V[:,2]=np.maximum(V[:,2],foot+.002); i=np.zeros((len(V),4),int); i[:,0]=b; w=np.zeros((len(V),4)); w[:,0]=1; grp['silk'].append((V-org,Fc,N_,col,np.zeros((len(V),4)),i,w,np.full(len(V),.4),None,None))
    simp=dict(skin=[.0010,.10],skirt=[.0028,.20],silk=[.0016,.17],gold=[.0012,.13],pearl=[.0014,.10],petal=[.0018,.18],hairfine=[.0007,.28],hairb=[.0014,.5],hair=[.0014,.46],eye=[.0005,.25],gem=[.0010,.16]); nosh=dict(eye=1,hairfine=1,pearl=1,gem=1,gold=1)
    for k,l in grp.items():
        off=np.cumsum([0]+[len(q[0]) for q in l]); cat=lambda j:np.concatenate([q[j] for q in l]); f=np.concatenate([q[1]+o for q,o in zip(l,off)]); tan=cat(9) if l[0][9] is not None else None; mat={'skirt':'silk','hairb':'hair'}.get(k,k)
        n=cat(2); v=cat(0); tn=tan
        if k in('silk','skirt'): pass
        put('p_'+k,mat,v,f,np.clip(cat(3),0,1),n=n,rough=cat(7),msk=cat(4),bones=(cat(5),cat(6)),tan=tn,uv=cat(8) if k=='skirt' else None,solo='princess',nb=len(BONES),live=1,**({'simp':simp[k]} if simp.get(k) else {}),**({'noShadow':1} if nosh.get(k) else {}))
    jt=lambda n,e=0:(J[n][e]-org).round(4).tolist(); hip=(P.hip-org).round(4); sk=[[.0,.0,0]]*4
    R=dict(pelvis=hip.tolist(),spine=jt('spine04'),chest=jt('spine02'),neck=jt('neck01'),head=jt('head'),armL=jt('upperarm01.L'),foreL=jt('lowerarm01.L'),handL=jt('wrist.L'),armR=jt('upperarm01.R'),foreR=jt('lowerarm01.R'),handR=jt('wrist.R'),legL=jt('upperleg01.L'),shinL=jt('lowerleg01.L'),footL=jt('foot.L'),legR=jt('upperleg01.R'),shinR=jt('lowerleg01.R'),footR=jt('foot.R'),hair=[0,float((J['neck01'][0]-org)[1])+.05,float(J['neck03'][0][2]-foot)])
    for q in ('skFL','skFR','skBL','skBR'): R[q]=[0,0,float(zw-foot-.05)]
    palm=lambda s:(P.apply((J[f'finger3-1.{s}'][0]*.6+J[f'wrist.{s}'][0]*.4)[None],P.near(J[f'finger3-1.{s}'][0][None]),G)[0]-org).round(4).tolist()
    import actors_out; actors_out.EX['rig']=dict(names=BONES,parent=PARENT,joint=[R[b] for b in BONES],palmL=palm('L'),palmR=palm('R'),height=float(P.v0[P.body][:,2].max()-foot)); print({k:np.round(v,2).tolist() for k,v in R.items()})
