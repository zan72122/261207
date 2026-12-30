"""駅の猫を彫って companion/cat.bin に書き出す。 python3 -B cat.py [出力先]
距離の式 → 網 → 間引き → 骨の重み → 遮蔽 → 姫と同じ 24 バイト頂点。単位は作業中 cm、書き出しで m。+Y 上、+Z 前、+X 本人の左"""
import sys, json, struct, time, numpy as np
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'princess/src'))
from common import *; import sdf as D, build as B, skeleton as K0
from sdf import smin, smax, cone, ellipsoid
a_=np.asarray
# ---- 骨: 名前, 親, 立ち姿での関節の位置
BO=[('pelvis',-1,(0,25.5,-13.5)),('spine1',0,(0,26,-5)),('spine2',1,(0,26,3.5)),('chest',2,(0,25.6,11)),('neck',3,(0,28.4,17.5)),('head',4,(0,33.6,22.4)),
    ('earL',5,(3.3,38.6,22.6)),('earR',5,(-3.3,38.6,22.6)),('lidL',5,(2.50,35.35,27.35)),('lidR',5,(-2.50,35.35,27.35)),
    ('scapL',3,(3.8,28.5,11.5)),('armL',10,(4.7,21,15.2)),('foreL',11,(4.7,15.2,10)),('pawL',12,(4.7,5.6,11.9)),
    ('scapR',3,(-3.8,28.5,11.5)),('armR',14,(-4.7,21,15.2)),('foreR',15,(-4.7,15.2,10)),('pawR',16,(-4.7,5.6,11.9)),
    ('thighL',0,(4.1,23.5,-13.5)),('shinL',18,(5.0,15.4,-9.3)),('metaL',19,(4.7,8.3,-17.8)),('toeL',20,(4.7,2.0,-14.6)),
    ('thighR',0,(-4.1,23.5,-13.5)),('shinR',22,(-5.0,15.4,-9.3)),('metaR',23,(-4.7,8.3,-17.8)),('toeR',24,(-4.7,2.0,-14.6))]
NT=9; TL=4.0
for i in range(NT): BO.append((f'tail{i+1}',0 if i==0 else len(BO)-1,(0,27.2,-19.2-TL*i)))
IX={n:i for i,(n,_,_) in enumerate(BO)}; NB=len(BO); J={n:a_(p,float) for n,_,p in BO}
def m(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return q
# ---- 体
def tail(p):
    d=None
    r=[1.9,2.15,2.4,2.6,2.7,2.65,2.5,2.2,1.75,1.0]
    for i in range(NT):
        c=cone(p,(0,27.2,-18.2-TL*i),(0,27.2,-18.2-TL*(i+1)),r[i],r[i+1]); d=c if d is None else smin(d,c,.8)
    return d
def leg_f(q):
    d=cone(q,J['scapL']+[-.4,-1.5,.5],J['armL'],3.6,3.3); d=smin(d,cone(q,J['armL'],J['foreL'],3.2,2.45),2.); d=smin(d,cone(q,J['foreL'],J['pawL'],2.35,1.75),1.5)
    d=smin(d,cone(q,J['pawL'],(4.7,2.0,13.0),1.75,1.8),1.); t=ellipsoid(q,(4.7,1.75,14.0),(2.15,1.72,2.75))
    for x in(-1.05,0,1.05): t=smax(t,-cone(q,(4.7+x*.96,1.2,16.9),(4.7+x*.9,2.6,15.5),.10,.02),.5)
    return smin(d,t,1.1)
def leg_h(q):
    d=ellipsoid(q,(4.0,19.6,-12.6),(3.5,7.0,5.9)); d=smin(d,cone(q,J['thighL'],J['shinL'],4.2,3.1),2.2); d=smin(d,cone(q,J['shinL'],J['metaL'],2.9,1.75),1.8)
    d=smin(d,cone(q,J['metaL'],J['toeL']+[0,.1,0],1.75,1.65),1.2); t=ellipsoid(q,(4.7,1.7,-13.4),(2.1,1.68,2.8))
    for x in(-1.0,0,1.0): t=smax(t,-cone(q,(4.7+x*.96,1.2,-10.4),(4.7+x*.9,2.6,-11.8),.10,.02),.5)
    return smin(d,t,1.1)
def torso(q):
    d=ellipsoid(q,(0,22.8,10.6),(6.5,7.7,8.6)); d=smin(d,ellipsoid(q,(0,22.6,-1.5),(6.5,6.9,12)),4.5); d=smin(d,ellipsoid(q,(0,23.4,-12.4),(6.3,7.2,8.2)),4.)
    d=smin(d,cone(q,(0,26.6,14),(0,32.0,21.0),5.7,4.5),3.0); return smin(d,ellipsoid(q,(0,26.2,18.4),(5.0,5.6,4.9)),2.2)   # 首と胸の飾り毛
EC=a_([2.58,35.35,27.35]); ER=1.74; _f=norm(a_([.30,.04,1.])); _x=norm(np.cross([0,1,0],_f)); EF=np.stack([_x,np.cross(_f,_x),_f],1)
def head(q):
    d=ellipsoid(q,(0,35.2,24.2),(6.0,5.2,5.5)); d=smin(d,ellipsoid(q,(3.5,33.4,25.2),(3.0,2.7,2.9)),1.8); d=smin(d,ellipsoid(q,(0,33.0,28.6),(2.5,1.95,2.5)),1.5)
    d=smin(d,ellipsoid(q,(1.08,32.75,30.0),(1.42,1.2,1.35)),.55); d=smin(d,ellipsoid(q,(0,31.5,28.9),(1.35,1.05,1.5)),.7)
    d=smin(d,cone(q,(0,37.4,27.2),(0,34.3,30.5),1.25,.72),1.5)                                                     # 鼻すじ
    d=smin(d,ellipsoid(q,(0,34.05,31.15),(.72,.46,.55)),.25)                                                        # 鼻
    d=smax(d,-cone(q,(0,33.5,32.0),(0,32.4,31.5),.10,.06),.3)   # 鼻の下のすじ（口の線は色で描く）
    e=(q-EC.astype(np.float32))@EF.astype(np.float32); u=e[...,0]; v=e[...,1]-.10*u; w=e[...,2]; hole=np.maximum(np.sqrt(u*u+(v+1.02)**2)-2.02,np.sqrt(u*u+(v-.98)**2)-1.98)   # 杏形に開いた目の穴
    ball=np.sqrt(u*u+e[...,1]**2+w*w)-ER; d=smin(d,smax(ball-.20,-(w-.2),.3),.9); d=np.where(w>-.4,smax(d,-hole,.22),d)                                       # まぶたの厚みを足してから抜く
    return d
def ear(q):
    b=a_([3.45,38.6,22.8]); u=norm(a_([.27,1,-.05])); f=norm(a_([.30,0,1.])); f=norm(f-u*(f@u)); s=np.cross(u,f); r=q-b.astype(np.float32); y=r@u.astype(np.float32); z=r@f.astype(np.float32); x=r@s.astype(np.float32)
    t=np.clip(y/6.6,0,1); w=2.75*(1-t)**.72+.10; k=np.abs(x)/w; shell=z+.95*(1-k*k)*(1-t)*1.25-.15   # 前へ開いた薄い殻
    d=smax(smax((np.abs(x)-w)*.75,np.abs(shell)-(.42-.20*t),.35),smax(y-6.3,-1.9-y,.3),.3); return d
def body(p):
    q=m(p); d=smin(torso(q),head(q),2.4); d=smin(d,ear(q),.7); d=smin(d,smin(leg_f(q),leg_h(q),.4),1.7); return smin(d,tail(p),2.2)
# ---- 重み
def seg(p,a,b): ab=b-a; t=np.clip(((p-a)@ab)/max(ab@ab,1e-9),0,1); return np.linalg.norm(p-a-t[:,None]*ab,axis=1)
CH={n:[] for n in IX}
for n,p,_ in BO:
    if p>=0: CH[BO[p][0]].append(n)
def tip(n): return {'head':a_([0,34.5,30.]),'earL':a_([5.2,45,22.5]),'earR':a_([-5.2,45,22.5]),'pawL':a_([4.7,1.6,16]),'pawR':a_([-4.7,1.6,16]),'toeL':a_([4.7,1.6,-11]),'toeR':a_([-4.7,1.6,-11]),f'tail{NT}':a_([0,27.2,-19.2-TL*NT])}.get(n)
NEXT=dict(pelvis='spine1',spine1='spine2',spine2='chest',chest='neck',neck='head',scapL='armL',armL='foreL',foreL='pawL',scapR='armR',armR='foreR',foreR='pawR',thighL='shinL',shinL='metaL',metaL='toeL',thighR='shinR',shinR='metaR',metaR='toeR',**{f'tail{i}':f'tail{i+1}' for i in range(1,NT)})
RAD=dict(pelvis=6.5,spine1=7,spine2=7,chest=7,neck=5.5,head=6.0,earL=.9,earR=.9,scap=2.6,arm=3.0,fore=2.2,paw=1.9,thigh=4.2,shin=2.6,meta=1.8,toe=1.9,tail=2.4)
def weights(V,T):
    W=np.zeros((len(V),NB)); x=V[:,0]
    for n,i in IX.items():
        if n.startswith('lid'): continue
        a=J[n]; b=J[NEXT[n]] if n in NEXT else tip(n); r=RAD.get(n) or RAD[n.rstrip('LR0123456789')]; d=np.maximum(seg(V,a,b)-r*.62,0); s=.9 if n[:3]in('paw','toe','ear') else 1.15 if n[:4] in('meta','fore','tail') else 1.9; w=np.exp(-(d/s)**1.35)
        if n[-1]=='L' : w*=smooth(-.8,.8,x)
        if n[-1]=='R' : w*=smooth(.8,-.8,x)
        if n[:3]=='ear': w*=smooth(38.4,40.6,V[:,1])*3
        if n.startswith('tail'): w*=smooth(-17.6,-20.2,V[:,2])*2.0
        if n=='head': w*=smooth(29.6,32.8,V[:,1]+.35*(V[:,2]-22))*2.2
        if n[:4]=='scap': w*=.7
        if n[:5]=='thigh': w*=1.0*smooth(-3.,-7.5,V[:,2])
        if n[:3]in('arm','sca'): w*=smooth(3.,7.,V[:,2])
        W[:,i]=w
    W/=np.maximum(W.sum(1,keepdims=True),1e-9); A=lap(T,len(V))
    for _ in range(10): W=.45*W+.55*(A@W)
    return W/W.sum(1,keepdims=True)
# ---- 毛色: 生成りの地に、背・頭・尾の茶とら。原典の「駅の猫」（砂色と生成り）と同じ組み合わせ
CR=oklch(.905,.028,82); OR=oklch(.700,.112,62); DK=oklch(.560,.105,52); PK=oklch(.720,.085,20); IN=oklch(.800,.060,35)
def color(V,N):
    x,y,z=V.T; n=fbm(V*.16+3.1,3); n2=fbm(V*.55,2)
    sad=smooth(22.8,26.0,y+1.7*n+.10*np.abs(z))*smooth(17.5,12.5,z+1.6*n)                                        # 背
    side=smooth(.15,.55,np.sin(z*.55+1.2+1.1*n))*smooth(17.5,20.5,y+1.5*n)*smooth(14,10,z)*smooth(-20.5,-17,z)*.8  # 脇へ下りる縞
    tl=smooth(-17,-19,z)*smooth(21,23,y)*smooth(-51,-48.5,z+.5*n); hd=smooth(35.3,37.6,y+.9*n-.16*np.abs(x)*0)*smooth(30.2,28.4,z)*smooth(16,19,z); eyeR=np.exp(-((np.abs(x)-3.9)**2/7+(y-35.6)**2/9+(z-26)**2/9))*1.0
    blaze=1-np.exp(-((x-.15*n)/1.05)**2)*smooth(38.6,36.4,y)                                                       # 額から鼻への白い筋
    o=np.maximum.reduce([sad,side,tl,sat(hd+eyeR*smooth(33.2,34.8,y))*blaze]); th=np.exp(-((z+12)/6.)**2)*smooth(14.5,18,y+n)*.9; o=np.maximum(o,th*smooth(.1,.6,np.sin(z*.62+.35*y+n)+.5)); o=sat(o)
    st=np.zeros(len(V)); st=np.maximum(st,sad*smooth(.35,.85,np.sin(z*.95+.9*n+.05*x*x))); st=np.maximum(st,tl*smooth(.2,.75,np.sin(z*1.25+.4*n))); st=np.maximum(st,sat(hd)*blaze*smooth(.30,.85,np.cos(x*1.75+.3*n))*smooth(20,23.5,z)); st=np.maximum(st,smooth(-47.6,-50.2,z))
    c=mix(CR*(1+.05*n2[:,None]),OR*(1+.07*n2[:,None]),o); c=mix(c,DK,sat(st)*o*.62)
    q=np.abs(x); E=(np.c_[q,y,z]-EC)@EF; v=E[:,1]-.10*E[:,0]; hole=np.maximum(np.hypot(E[:,0],v+1.02)-2.02,np.hypot(E[:,0],v-.98)-1.98); c=mix(c,oklch(.36,.045,45),smooth(.20,.02,hole)*(E[:,2]>0)*.86); c=mix(c,CR,np.exp(-((hole-.75)/.35)**2)*(E[:,2]>0)*.35)   # 目のふちと、まわりの明るい毛
    no=np.exp(-((x/.72)**2+((y-34.1)/.46)**2+((z-31.3)/.75)**2)**2); c=mix(c,PK,sat(no*1.3)); mo=np.exp(-((y-(32.35-.55*np.sin(np.clip(q/1.9,0,1)*2.6)))/.13)**2)*smooth(2.1,1.6,q)*(z>29.); mo=np.maximum(mo,np.exp(-(q/.17)**2-((y-33.)/.7)**2)*(z>30.6)); c=mix(c,oklch(.56,.07,32),sat(mo)*.75)
    b=a_([3.45,38.6,22.8]); u=norm(a_([.27,1,-.05])); f=norm(a_([.30,0,1.])); f=norm(f-u*(f@u)); Q=np.c_[q,y,z]-b; NN=np.c_[N[:,0]*np.sign(x+1e-9),N[:,1:]]; hh=Q@u; inn=smooth(.05,.5,NN@f)*smooth(.3,1.6,hh)*smooth(5.9,4.4,hh); c=mix(c,IN,inn*.85); c=mix(c,OR,(1-inn)*smooth(.4,1.4,hh)*.9*(np.abs(Q@np.cross(u,f))<3.2)*(z<27)*(hh<7)*(y>38.4))
    pad=(y<.55)*smooth(-.3,-.8,N[:,1]); return mix(c,PK,pad*.9)
def fur(V):
    """毛の長さ 0..1。顔と足先は短く、胸・尾・脇は長い"""
    x,y,z=V.T; l=.62+.0*x; l=l+.38*smooth(-18,-24,z); l=l+.30*np.exp(-((z-17)/5.)**2)*smooth(31,27,y); l*=1-.72*smooth(30.5,33.5,y)*smooth(20,25,z); l*=.25+.75*smooth(4,13,y+.0*z)*1.; l*=1-.80*smooth(38.6,40.2,y); nose=np.exp(-((x/2.6)**2+((y-33.2)/2.3)**2+((z-30.4)/2.2)**2)); l*=1-.92*sat(nose*1.4); q=np.abs(x); l*=1-.9*np.exp(-(((q-2.50)/2.2)**2+((y-35.35)/1.9)**2)**2)*(z>25.); return sat(l)
# ---- 目とまぶた
def eye():
    n=26; u=np.linspace(0,1,n)[:,None]; th=u*1.75; k=40; ph=np.arange(k)/k*2*np.pi; P=np.stack([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)*np.ones(k)],-1).reshape(-1,3); T=grid(n,k); R=EF; r=np.hypot(P[:,0],P[:,1])
    ir=mix(oklch(.83,.105,95),oklch(.66,.095,104),smooth(.25,.80,r)); ir=ir*(1+.16*np.sin(np.arctan2(P[:,1],P[:,0])*23)[:,None]*smooth(.3,.7,r)[:,None]); ir=mix(ir,oklch(.30,.05,90),smooth(.80,.90,r)); pu=np.sqrt((P[:,0]/.40)**2+(P[:,1]/.56)**2); c=mix(oklch(.16,.03,70),ir,smooth(.92,1.06,pu)); c=mix(c,oklch(.40,.04,50),smooth(.93,1.0,r)+(P[:,2]<0))
    gl=np.exp(-(((P[:,0]+.24)/.15)**2+((P[:,1]-.30)/.15)**2)**2); c=mix(c,oklch(.985,.012,85),gl); gl=np.exp(-(((P[:,0]-.26)/.08)**2+((P[:,1]+.24)/.08)**2)**2); c=mix(c,oklch(.93,.02,240),gl*.7)
    V=EC+(P*ER)@R.T; return V,orient(V,T),c,P@R.T
def lid():
    """上まぶた。開いている間は額の中へ回しておき、閉じるときに目の上へ下ろす（骨 lid が回す）"""
    n=12; k=28; th=np.linspace(0,1.62,n)[:,None]; ph=np.arange(k)/k*2*np.pi; P=np.stack([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)*np.ones(k)],-1).reshape(-1,3); T=grid(n,k); R=EF; V=EC+(P*[ER*1.075,ER*1.075,ER*1.075])@R.T; q=np.radians(50.); yc=P[:,1]*np.cos(q)+P[:,2]*np.sin(q); c=mix(CR,OR,smooth(-.35,.35,yc+.35*P[:,0])*.9); c=mix(c,oklch(.33,.05,42),smooth(.16,.07,np.abs(yc+.46-.30*P[:,0]**2))*smooth(1.0,.85,np.abs(P[:,0]))*(P[:,2]>-.3)); return V,orient(V,T),c,P@R.T
def whisk():
    o=[]
    for s in(1,-1):
        for k in range(5):
            a=a_([s*(1.55+.2*(k%2)),33.15-.32*k*.9,30.1-.15*k]); d=norm(a_([s*1.0,.42-.19*k,-.02-.10*k])); L=6.6-.5*abs(k-2); t=np.linspace(0,1,7)[:,None]; c=a+d*t*L+a_([0,-.95,-.9])*t*t*(1+.25*k); r=.055*(1-t*.75); e1=norm(np.cross(d,[0,1,0])); e2=np.cross(e1,d); ring=[c+r*(e1*np.cos(q)+e2*np.sin(q)) for q in(0,2.09,4.19)]; V=np.stack(ring,1).reshape(-1,3); T=grid(7,3); N=norm(V-np.repeat(c,3,0)); o.append((V,orient(V,T),np.repeat(oklch(.95,.015,85)[None],len(V),0),N))
    return join(o)
def rigid(n,k): W=np.zeros((k,NB)); W[:,IX[n]]=1; return W
def make():
    V,T=D.mesh(body,(-13,-.6,-58),(13,47.5,34),.30,mirror=True) if False else D.mesh(body,(-9.5,-.4,-59),(9.5,47,34),.27); V=D.relax(body,V,T,2,.05); N=norm(np.stack([(body(V+e)-body(V-e)) for e in np.eye(3)*.06],-1)); C=color(V,N); W=weights(V,T); P={}
    print('素体',len(T),V.min(0).round(1),V.max(0).round(1)); b=B.Part('fur','fur',V,T,C,N,W,tip=fur(V)); P['fur']=b
    e=two(*eye()); W=rigid('head',len(e[0])); P['eye']=B.Part('eye','eye',*e,W); l=two(*lid()); W=np.zeros((len(l[0]),NB)); W[l[0][:,0]>0,IX['lidL']]=1; W[l[0][:,0]<0,IX['lidR']]=1; P['lid']=B.Part('lid','fur',*l,W); w=whisk(); P['whisker']=B.Part('whisker','whisker',*w,rigid('head',len(w[0]))); return P
def bake(P,rays=72,far=9.):
    from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
    S=rs.EmbreeScene(); [TriangleMesh(S,(P[n].V[P[n].T]).astype(np.float32)) for n in('fur','eye')]; k=np.arange(rays)+.5; z=np.sqrt(1-k/rays); r=np.sqrt(k/rays); a=k*2.399963; Q=np.stack([r*np.cos(a),r*np.sin(a),z],-1)
    for n,p in P.items():
        if n in('whisker',): continue
        N=p.N; x=norm(np.cross(N,np.where(np.abs(N[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]))); y=np.cross(N,x); d=(Q[None,:,:1]*x[:,None]+Q[None,:,1:2]*y[:,None]+Q[None,:,2:]*N[:,None]).reshape(-1,3).astype(np.float32); q=np.repeat(p.V+N*.08,rays,0).astype(np.float32); t=S.run(q,d,query='DISTANCE'); t=np.where((t<=0)|(t>far),far,t).reshape(-1,rays); o=((t/far)**.8).mean(1); A=lap(p.T,len(p.V)); o=.4*o+.6*(A@o); fl=.62 if n in('eye','lid') else .34; p.ao=np.clip(fl+(1-fl)*np.clip(o*1.2,0,1),0,1)
def write(fn,P,Q):
    class K: SCALE=.01; limit=staticmethod(K0.limit)
    B.K=K; buf=bytearray(); od=['fur','lid','eye','whisker']; L=[dict(name=n,parts=B.encode([p[k] for k in od if k in p],buf)) for n,p in(('lo0',P),('lo1',Q))]
    for l in L: l['tris']=sum(p['iCount'] for p in l['parts'])//3
    meta=dict(version=1,unit='m',up='Y',front='+Z',bones=[dict(name=n,parent=p,rest=[round(v*.01,5) for v in x]) for n,p,x in BO],lods=L,tailLen=TL*.01); js=json.dumps(meta,separators=(',',':')).encode(); js+=b' '*(-(len(js)+4)%4); Path(fn).write_bytes(struct.pack('<I',len(js))+js+bytes(buf)); return meta,len(js)+4+len(buf)
def imp(V):
    x,y,z=V.T; return 1+1.6*np.exp(-(((np.abs(x)-1.5)/3.2)**2+((y-34.5)/3.)**2+((z-29)/3.4)**2))
if __name__=='__main__':
    t=time.time(); out=sys.argv[1] if len(sys.argv)>1 else str(Path(__file__).resolve().parent.parent/'cat.bin'); P=make(); P['fur']=P['fur'].reduce(10500,imp,wc=1.1,wn=.05); P['eye']=P['eye'].reduce(1300,wc=1.2,wn=.02); bake(P); Q={k:p for k,p in P.items() if k!='whisker'}; Q['fur']=P['fur'].reduce(2100,imp,wc=.4,wn=.04); Q['eye']=P['eye'].reduce(260,wc=1.,wn=.02); Q['lid']=P['lid'].reduce(260,wc=.3); mt,sz=write(out,P,Q); print([(l['name'],l['tris'],sum(p['vCount'] for p in l['parts'])) for l in mt['lods']],'骨',NB,'容量',sz,round(time.time()-t,1),'s')
