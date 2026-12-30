"""人物の造形器。符号付き距離の粘土細工 → 面 → 間引き → 色・遮蔽・骨の重みを頂点に焼く
使い方: python tools/chars.py [名前...]   出力: assets/chr/<名前>.bin（骨と部品の表＋量子化した頂点）
座標: y が上、+z が正面、+x が本人の左。単位は m
"""
import sys, os, json, struct, numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','chr'); os.makedirs(OUT,exist_ok=True)
LY=dict(plaster=0,timber=3,clay=5,cloth=8,metal=9,wicker=10,sand=11,hay=12,smooth=13,leaf=14,hair=17,fur=18); TILE=[2.4,2.4,2.0,1.0,1.0,1.0,2.0,1.0,.6,1.0,.5,1.0,.8,1.0,.5,2.0,3.0,.35,.4]
A=lambda *v:np.array(v,float); nrm=lambda v:np.linalg.norm(v,axis=-1)
def unit(v): return v/np.maximum(nrm(v)[...,None],1e-9)
# ---- 距離関数 ----
def sph(p,c,r): return nrm(p-A(*c))-r
def rot(ax=0,ay=0,az=0):
    cx,sx,cy,sy,cz,sz=np.cos(ax),np.sin(ax),np.cos(ay),np.sin(ay),np.cos(az),np.sin(az)
    return A([1,0,0],[0,cx,-sx],[0,sx,cx]).reshape(3,3).T@A([cy,0,sy],[0,1,0],[-sy,0,cy]).reshape(3,3).T@A([cz,-sz,0],[sz,cz,0],[0,0,1]).reshape(3,3).T
def ell(p,c,r,R=None):
    q=p-A(*c); q=q@R if R is not None else q; r=A(*r); k0=nrm(q/r); k1=nrm(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-9)
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=A(*a); b=A(*b); pa=p-a; ba=b-a; h=np.clip(pa@ba/(ba@ba),0,1); return nrm(pa-h[:,None]*ba)-(ra+(rb-ra)*h)
def chain(p,pts,rs): return np.minimum.reduce([cap(p,pts[i],pts[i+1],rs[i],rs[i+1]) for i in range(len(pts)-1)])
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def torus(p,c,R,r,M=None): q=p-A(*c); q=q@M if M is not None else q; return np.hypot(np.hypot(q[:,0],q[:,2])-R,q[:,1])-r
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def bez(P,n=9): # なめらかな曲線の点列（Catmull-Rom）
    P=np.array(P,float); o=[]; m=len(P)
    for i in range(m-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,m-1)]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(P[-1]); return np.array(o)
def lock(p,P,rs,n=6): # 先細りの髪房
    Q=bez(P,n); t=np.linspace(0,1,len(Q)); r=np.interp(t,np.linspace(0,1,len(rs)),rs); return chain(p,Q,r)
# ---- 色 ----
def oklch(L,C,H):
    L,C,H=np.broadcast_arrays(L,C,H); a=C*np.cos(np.radians(H)); b=C*np.sin(np.radians(H)); l=(L+.3963377774*a+.2158037573*b)**3; m=(L-.1055613458*a-.0638541728*b)**3; s=(L-.0894841775*a-1.291485548*b)**3
    x=np.stack([4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s],-1); return np.clip(x,0,1)**(1/2.2)
def mixc(a,b,t): t=np.clip(t,0,1)[...,None]; return a*(1-t)+b*t
def solid(L,C,H): return lambda p,n:np.broadcast_to(oklch(L,C,H),(len(p),3)).copy()
# ---- 部品 ----
class Fig:
    def __init__(s,name,bones): s.name=name; s.b=bones; s.bi={b[0]:i for i,b in enumerate(bones)}; s.parts=[]; s.sdf=[]; s.face=[]
    def pos(s,n): return A(*s.b[s.bi[n]][2])
    def w1(s,bone): i=s.bi[bone]; return lambda p:(np.tile(A(i,0,0,0).astype(int),(len(p),1)),np.tile(A(1,0,0,0),(len(p),1)))
    def wseg(s,names,pw=5,ends={}): # 骨の線分までの近さで重みを決める
        def f(p):
            D=[]
            for n in names:
                a=s.pos(n); ch=[b for b in s.b if b[1]==n and b[0] in names]; e=A(*ends[n]) if n in ends else (A(*ch[0][2]) if ch else a+A(0,.001,0)); ba=e-a; h=np.clip((p-a)@ba/max(ba@ba,1e-9),0,1); D.append(nrm(p-a-h[:,None]*ba)+.004)
            D=np.array(D).T; W=(D.min(1)[:,None]/D)**pw; return s.top4(W,[s.bi[n] for n in names])
        return f
    def top4(s,W,ids):
        ids=np.array(ids); k=min(4,W.shape[1]); o=np.argsort(-W,1)[:,:k]; w=np.take_along_axis(W,o,1); i=ids[o]
        if k<4: w=np.pad(w,((0,0),(0,4-k))); i=np.pad(i,((0,0),(0,4-k)))
        w[w<.02]=0; return i,w/w.sum(1)[:,None]
    def clay(s,f,lo,hi,res,tris,col,w,ly='smooth',metal=0,em=0,sheen=.3,uv='cyl',us=1.,ao=True,occ=True,smooth_n=None):
        lo=A(*lo); hi=A(*hi); n=np.maximum(((hi-lo)/res).astype(int)+1,4); ax=[lo[i]+np.arange(n[i])*res for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3); v=np.concatenate([f(g) for g in np.array_split(G,max(1,len(G)//200000))]).reshape(n)
        V,F,_,_=marching_cubes(v,0,spacing=(res,)*3,gradient_direction='ascent'); V=V+lo
        a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]
        if np.einsum('ij,ij->i',a,np.cross(b,c)).sum()<0: F=F[:,::-1]
        if len(F)>tris: V,F=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=tris,agg=4); V=V.astype(float)
        e=smooth_n or res*.6; N=unit(np.stack([f(V+A(*(e*(k==i) for i in range(3))))-f(V-A(*(e*(k==i) for i in range(3)))) for k in range(3)],-1))
        if occ: s.sdf.append(f)
        s.add(V,F,N,col,w,ly,metal,em,sheen,uv,us,ao)
    def add(s,V,F,N,col,w,ly='smooth',metal=0,em=0,sheen=.3,uv='cyl',us=1.,ao=True,UV=None):
        C=col(V,N) if callable(col) else col; s.parts.append(dict(V=V,F=np.asarray(F),N=N,C=C,W=w(V),ly=LY[ly],m=metal,em=em,sh=sheen,uv=uv,us=us,ao=ao,UV=UV))
    # 回転体・帯（格子の面）
    def grid(s,P,col,w,flip=False,both=False,close=False,**k): # P[i,j,3]
        n,m=P.shape[:2]; du=np.roll(P,-1,0)-np.roll(P,1,0) if close else np.gradient(P,axis=0); dv=np.gradient(P,axis=1); N=unit(np.cross(du,dv)); N=-N if flip else N; I=np.arange(n*m).reshape(n,m); F=[]
        for i in range(n if close else n-1):
            q=(i+1)%n
            for j in range(m-1):
                a,b,c,d=I[i,j],I[q,j],I[q,j+1],I[i,j+1]; F+=[(a,b,c),(a,c,d)] if not flip else [(a,c,b),(a,d,c)]
        ln=np.concatenate([np.zeros((n,1)),np.cumsum(nrm(np.diff(P,axis=1)),1)],1); lu=np.concatenate([np.zeros((1,m)),np.cumsum(nrm(np.diff(P,axis=0)),0)],0); UV=np.stack([lu.max(1,keepdims=True)*0+lu,ln],-1).reshape(-1,2); V=P.reshape(-1,3); N=N.reshape(-1,3); F=np.array(F)
        s.add(V,F,N,col,w,UV=UV,**k)
        if both: k2=dict(k); s.add(V-N*.002,F[:,::-1],-N,(lambda p,nn:np.clip(col(p,nn)*.62,0,1)) if callable(col) else col*.62,w,UV=UV,**k2)
    def lathe(s,prof,col,w,n=24,c=(0,0,0),M=None,rf=None,**k):
        th=np.linspace(0,2*np.pi,n,endpoint=False); prof=np.array(prof,float); R=prof[:,0][None]*(rf(th[:,None],prof[:,1][None]) if rf else 1); P=np.stack([np.sin(th)[:,None]*R,np.broadcast_to(prof[:,1],(n,len(prof))),np.cos(th)[:,None]*R],-1); nn_=np.cross(np.roll(P,-1,0)-np.roll(P,1,0),np.gradient(P,axis=1)); fl=(nn_[...,0]*P[...,0]+nn_[...,2]*P[...,2]).sum()<0; P=(P@M.T if M is not None else P)+A(*c); s.grid(P,col,w,close=True,flip=bool(fl),**k)
    def ribbon(s,pts,wd,width,th,col,w,**k): # 厚みのある帯
        pts=np.array(pts,float); n=len(pts); wd=np.broadcast_to(np.array(wd,float),(n,3)); wi=np.broadcast_to(np.array(width,float),(n,)); T=unit(np.gradient(pts,axis=0)); B=unit(np.cross(T,wd)); W=unit(np.cross(B,T)); q=[]; 
        for a in np.linspace(0,2*np.pi,10,endpoint=False): sx=np.sign(np.cos(a))*abs(np.cos(a))**.5; sy=np.sin(a); q.append(pts+W*(wi*sx*.5)[:,None]+B*(th*sy*.5))
        s.grid(np.array(q),col,w,close=True,flip=False,**k)
    def tube(s,pts,r,col,w,n=8,**k):
        pts=np.array(pts,float); T=unit(np.gradient(pts,axis=0)); up=A(0,0,1) if abs(T[:,2]).mean()<.8 else A(0,1,0); X=unit(np.cross(T,up)); Y=np.cross(X,T); r=np.broadcast_to(np.array(r,float),(len(pts),)); a=np.linspace(0,2*np.pi,n,endpoint=False); P=np.stack([pts+X*(np.cos(t)*r)[:,None]+Y*(np.sin(t)*r)[:,None] for t in a]); s.grid(P,col,w,close=True,flip=True,**k)
    def occl(s,p,n):
        o=np.zeros(len(p)); tw=0
        for d,wt in((.012,.5),(.03,.8),(.06,1.),(.11,.8)):
            q=p+n*d; f=np.minimum.reduce([g(q) for g in s.sdf]) if s.sdf else np.full(len(p),1.); o+=wt*np.clip((d-f)/d,0,1.2); tw+=wt
        return np.clip(1.08-.95*o/tw,.18,1)
    def write(s):
        V=[];N=[];C=[];X=[];T=[];BI=[];BW=[];F=[];o=0
        for q in s.parts:
            p,n=q['V'],q['N']; k=len(p); a=s.occl(p,n) if q['ao'] else np.ones(k); V.append(p);N.append(n); C.append(np.concatenate([q['C'],a[:,None]],1)); X.append(np.tile([q['ly'],round(q['m']*255),q['em'],round(q['sh']*255)],(k,1)))
            t=TILE[q['ly']]/q['us']
            if q['UV'] is not None: uv=q['UV']/t
            else: c=(p.min(0)+p.max(0))/2; R=max(.02,(p.max(0)-p.min(0))[[0,2]].mean()/2); th=np.arctan2(p[:,0]-c[0],p[:,2]-c[2]); uv=np.stack([th*R,p[:,1]],-1)/t
            T.append(uv); BI.append(q['W'][0]); BW.append(q['W'][1])
            f=q['F']; 
            if q['UV'] is None: # 円筒の継ぎ目で模様が流れないよう、またぐ三角形だけ頂点を複製
                Rr=np.pi*R/t; u=uv[:,0]; tu=u[f]; bad=(tu.max(1)-tu.min(1))>Rr; ex=[]; 
                if bad.any():
                    f=f.copy(); m={}; base=k
                    for i in np.where(bad)[0]:
                        for j in range(3):
                            v=f[i,j]
                            if u[v]<0:
                                if v not in m: m[v]=base+len(ex); ex.append(v)
                                f[i,j]=m[v]
                    ex=np.array(ex); 
                    for arr in(V,N,C,X,BI,BW): arr.append(arr[-1][ex])
                    e2=uv[ex].copy(); e2[:,0]+=2*Rr; T.append(e2); k+=len(ex)
            F.append(f+o); o+=k
        V,N,C,X,T,BI,BW,F=[np.concatenate(z) for z in(V,N,C,X,T,BI,BW,F)]; nv=len(V); assert nv<65536,nv
        w=np.round(BW*255).astype(int); w[:,0]+=255-w.sum(1); lo=V.min(0); hi=V.max(0)
        head=dict(name=s.name,nv=nv,ni=int(F.size),bones=[[b[0],s.bi[b[1]] if b[1] else -1,[round(float(x),4) for x in b[2]]] for b in s.b],lo=lo.round(3).tolist(),hi=hi.round(3).tolist(),face=0)
        buf=[np.round(V*5000).astype('<i2').tobytes(),np.round(np.clip(N,-1,1)*127).astype('i1').tobytes(),np.round(T*1024).clip(-32767,32767).astype('<i2').tobytes(),np.round(np.clip(C,0,1)*255).astype('u1').tobytes(),X.astype('u1').tobytes(),BI.astype('u1').tobytes(),w.astype('u1').tobytes()]
        if s.face: fv=np.concatenate([f[0] for f in s.face]); ft=np.concatenate([f[1] for f in s.face]); q=[];b=0
        if s.face:
            for f in s.face: q.append(f[2]+b); b+=len(f[0])
            q=np.concatenate(q); head['face']=[len(fv),int(q.size)]; buf+=[np.round(fv*5000).astype('<i2').tobytes(),np.round(ft*4096).astype('<i2').tobytes(),q.astype('<u2').tobytes()]
        buf.insert(7,F.astype('<u2').tobytes()); j=json.dumps(head,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); out=struct.pack('<I',len(j))+j
        for b in buf: out+=b+b'\0'*(-len(b)%4)
        open(f'{OUT}/{s.name}.bin','wb').write(out); print(s.name,'verts',nv,'tris',F.size//3,'KB',len(out)//1024)
    def patch(s,f,c,h,idx,n=14,m=12,bulge=.0,off=.0012,zmax=.3): # 顔の面に沿った薄い板（目・まゆ・口をシェーダで描く）
        u,v=np.meshgrid(np.linspace(-1,1,n),np.linspace(-1,1,m),indexing='ij'); x=c[0]+u*h[0]; y=c[1]+v*h[1]; P=np.stack([x,y,np.full_like(x,zmax)],-1).reshape(-1,3)
        for _ in range(60): P[:,2]-=f(P)*.8
        e=.002; N=unit(np.stack([f(P+A(*(e*(k==i) for i in range(3))))-f(P-A(*(e*(k==i) for i in range(3)))) for k in range(3)],-1)); P+=N*(off+bulge*((1-u**2)*(1-v**2)).reshape(-1,1)); I=np.arange(n*m).reshape(n,m); F=[]
        for i in range(n-1):
            for j in range(m-1): a,b,d,g=I[i,j],I[i+1,j],I[i+1,j+1],I[i,j+1]; F+=[(a,b,d),(a,d,g)]
        s.face.append((P,np.stack([u.ravel(),v.ravel(),np.full(n*m,idx/4.),N[:,0],N[:,1],N[:,2]],-1),np.array(F)))
GOLD=dict(ly='metal',metal=.92,sheen=0)
# ==================== 姫 ====================
def princess():
    Hc=(0,1.10,0); B=[('hips',None,(0,.56,0)),('chest','hips',(0,.68,0)),('head','chest',(0,.93,0))]
    for sd,x in(('L',1),('R',-1)): B+=[('arm'+sd,'chest',(.118*x,.845,-.005)),('fore'+sd,'arm'+sd,(.205*x,.715,-.01)),('hand'+sd,'fore'+sd,(.262*x,.590,.025))]
    for sd,x in(('L',1),('R',-1)): B+=[('leg'+sd,'hips',(.055*x,.52,0)),('shin'+sd,'leg'+sd,(.058*x,.29,.0)),('foot'+sd,'shin'+sd,(.060*x,.075,-.01))]
    B+=[('hair1','head',(0,1.02,-.17)),('hair2','hair1',(0,.86,-.20))]
    for i in range(6): a=i/6*2*np.pi; B.append((f'sk{i}','hips',(np.sin(a)*.07,.57,np.cos(a)*.06)))
    s=Fig('hime',B); skin=oklch(.845,.062,58); skinS=oklch(.80,.085,42)
    def head(p):
        d=ell(p,Hc,(.160,.170,.152)); 
        for x in(-1,1): d=smin(d,sph(p,(.070*x,1.040,.078),.066),.05)
        d=smin(d,ell(p,(0,.972,.088),(.040,.032,.036)),.06); d=smin(d,ell(p,(0,1.062,.153),(.012,.010,.015)),.016)
        for x in(-1,1): d=smin(d,ell(p,(.158*x,1.085,-.005),(.016,.034,.024),rot(0,.4*x,0)),.012)
        return smin(d,cap(p,(0,.86,-.005),(0,1.0,-.005),.046,.050),.03)
    def cskin(p,n):
        c=np.tile(skin,(len(p),1)); ch=np.exp(-(((np.abs(p[:,0])-.092)/.036)**2+((p[:,1]-1.032)/.030)**2))*(p[:,2]>.05); c=mixc(c,oklch(.76,.115,28),ch*.62); no=np.exp(-((p[:,0]/.018)**2+((p[:,1]-1.066)/.016)**2))*(p[:,2]>.14); c=mixc(c,skinS,no*.22); ea=ss(.150,.165,np.abs(p[:,0])); return mixc(c,skinS,ea*.6)
    s.clay(head,(-.2,.84,-.18),(.2,1.30,.2),.0045,3800,cskin,s.wseg(['head','chest'],6,{'head':(0,1.25,0),'chest':(0,.88,0)}),sheen=.35)
    for i,x in enumerate((1,-1)): s.patch(head,(.066*x,1.086),(.043,.050),i,bulge=.0050); s.patch(head,(.068*x,1.152),(.036,.018),2,8,5)
    s.patch(head,(0,1.012),(.040,.028),3,12,9)
    # 髪
    HL,HD=oklch(.66,.085,62),oklch(.46,.070,46)
    def strands(p,k=1.): th=np.arctan2(p[:,0],-(p[:,2]-.03)); return .0030*k*np.sin(th*30+2.2*np.sin(p[:,1]*13)+1.2*np.sin(p[:,1]*31+th*3))
    def hcap(p):
        d=ell(p,(0,1.118,-.010),(.175,.177,.172)); d=smax(d,-ell(p,(0,1.030,.175),(.150,.158,.120)),.02); d=smax(d,-(p[:,1]-1.0+.35*np.clip(p[:,2]+.02,0,1)),.02); return d+strands(p)
    back=[[(.0,1.20,-.12),(0,1.05,-.172),(0,.93,-.175),(.012,.83,-.150),(-.004,.735,-.150),(.010,.680,-.165)],[(.085,1.15,-.09),(.100,1.02,-.120),(.085,.90,-.145),(.066,.80,-.128),(.060,.725,-.142),(.072,.69,-.160)],[(-.085,1.15,-.09),(-.100,1.02,-.120),(-.085,.90,-.145),(-.066,.80,-.128),(-.058,.725,-.142),(-.070,.69,-.160)],[(.045,1.17,-.11),(.050,1.0,-.170),(.044,.88,-.178),(.032,.78,-.160),(.034,.70,-.165)],[(-.045,1.17,-.11),(-.052,1.0,-.170),(-.044,.88,-.178),(-.034,.78,-.160),(-.030,.705,-.168)]]
    def hback(p):
        d=np.minimum.reduce([lock(p,P,(.066,.066,.056,.044,.030,.006)) for P in back[:1]]); 
        for P in back[1:]: d=smin(d,lock(p,P,(.052,.054,.048,.036,.024,.006)),.022)
        return d+strands(p,1.25)
    fr=[]
    pt=(.045,1.292,.055)
    for P,r in[([pt,(-.02,1.285,.115),(-.085,1.225,.140),(-.145,1.135,.098),(-.160,1.055,.055)],(.020,.036,.034,.024,.005)),([pt,(-.03,1.295,.090),(-.110,1.245,.100),(-.165,1.140,.050),(-.172,1.030,.030)],(.022,.040,.038,.028,.006)),([pt,(.005,1.270,.135),(-.045,1.210,.158),(-.085,1.168,.150)],(.016,.028,.022,.004)),
               ([pt,(.080,1.270,.105),(.130,1.210,.110),(.158,1.120,.070),(.165,1.045,.045)],(.020,.034,.032,.022,.005)),([pt,(.095,1.280,.070),(.150,1.205,.060),(.174,1.110,.030),(.176,1.020,.020)],(.020,.036,.034,.026,.006)),([pt,(.075,1.262,.128),(.112,1.205,.138)],(.014,.022,.004)),
               ([(-.150,1.10,.050),(-.168,1.02,.045),(-.160,.94,.060),(-.150,.875,.075),(-.158,.83,.070)],(.018,.022,.020,.014,.004)),([(.150,1.10,.050),(.170,1.02,.040),(.164,.94,.055),(.150,.88,.070),(.156,.835,.066)],(.018,.022,.020,.014,.004))]: fr.append((P,r))
    def hfront(p): d=lock(p,*fr[0]); 
    def hfront(p):
        d=lock(p,*fr[0])
        for q in fr[1:]: d=smin(d,lock(p,*q),.009)
        return d+.0008*np.sin(p[:,0]*120+p[:,1]*70+p[:,2]*50)
    def chair(p,n):
        th=np.arctan2(p[:,0],-(p[:,2]-.03)); t=.5+.5*np.sin(th*30+2.2*np.sin(p[:,1]*13)+1.2*np.sin(p[:,1]*31+th*3)); hl=np.exp(-((p[:,1]-1.215)/.035)**2)*.45+ss(.95,.62,p[:,1])*.35; return mixc(np.tile(HD,(len(p),1)),HL,np.clip(.15+.45*(1-t)+hl,0,1))
    def chairF(p,n): t=.5+.5*np.sin(p[:,0]*120+p[:,1]*70+p[:,2]*50); hl=np.exp(-((p[:,1]-1.225)/.03)**2)*.35+ss(1.05,.85,p[:,1])*.3; return mixc(np.tile(HD,(len(p),1)),HL,np.clip(.42-.25*t+hl,0,1))
    s.clay(hcap,(-.21,.9,-.22),(.21,1.33,.2),.0045,3200,chair,s.w1('head'),ly='hair',us=1.,sheen=.30)
    s.clay(hfront,(-.21,.8,-.02),(.21,1.34,.2),.0034,9000,chairF,s.wseg(['head','chest'],8,{'head':(0,1.25,0),'chest':(0,.80,.0)}),ly='hair',us=1.,sheen=.30)
    s.clay(hback,(-.2,.63,-.3),(.2,1.28,.0),.005,4200,chair,s.wseg(['head','hair1','hair2'],5,{'head':(0,1.15,-.1),'hair1':(0,.86,-.20),'hair2':(0,.62,-.17)}),ly='hair',us=1.,sheen=.30)
    # 冠（前）と髪どめ（後ろの砂時計はゲーム側でガラスを付ける）
    gold=oklch(.80,.125,84); g=lambda p,n:np.broadcast_to(gold,(len(p),3)).copy(); hw=s.w1('head')
    hall=lambda p:np.minimum(np.minimum(hcap(p),hfront(p)),hback(p))
    def on(th,y,off): # 頭の外から髪の表面へ下ろした点（まとめて計算）
        th=np.atleast_1d(np.asarray(th,float)); d=np.stack([np.sin(th),th*0,np.cos(th)],-1); q=np.stack([th*0,np.broadcast_to(y,th.shape),th*0],-1)+d*.30
        for _ in range(30): q=q-d*hall(q)[:,None]*.7
        return q+d*off
    Y=lambda t:1.232+.026*np.cos(t*1.3); tt=np.linspace(-1.25,1.25,23); arc=on(tt,Y(tt),.004)
    for k in range(3): arc[1:-1]=(arc[:-2]+2*arc[1:-1]+arc[2:])/4
    s.ribbon(arc,(0,1,0),.013,.005,g,hw,**GOLD); s.tube(arc+A(0,.0075,0),.0032,g,hw,6,**GOLD); s.tube(arc-A(0,.0075,0),.0032,g,hw,6,**GOLD)
    for i,hh in((11,.052),(8,.036),(14,.036),(5,.024),(17,.024)):
        b=arc[i]; o=unit(A(b[0],0,b[2]+.0)); tx=unit(np.cross(A(0,1,0),o)); u=unit(A(0,1,0)+o*.12)
        for w in(-1,1): s.tube(bez([b+tx*.021*w+u*.006,b+tx*.013*w+u*hh*.45,b+u*hh],5),np.linspace(.0042,.0026,11),g,hw,6,**GOLD)
        c=b+u*(hh+.003); s.clay(lambda p,c=c:sph(p,c,.0066),c-.011,c+.011,.0025,90,g,hw,occ=False,**GOLD)
        c2=b+u*hh*.36+o*.002; s.clay(lambda p,c=c2:sph(p,c,.0058),c2-.011,c2+.011,.0024,80,solid(*((.74,.15,15) if i==11 else (.80,.10,195))),hw,sheen=0,occ=False)
    for x in(-1,1): # こめかみから後ろへ回る編みこみ
        t=np.linspace(1.35,2.95,15); P=on(t*x,1.150+.030*np.sin((t-1.35)/1.6*np.pi)+.02*(t-1.35),.004); Q=bez(P,3); ph=np.arange(len(Q))*.95; r=.0125+.0035*np.abs(np.sin(ph)); s.tube(Q,r,lambda p,n:mixc(np.tile(HD,(len(p),1)),HL,.35+.3*np.sin(p[:,0]*160+p[:,1]*230)),hw,9,ly='hair',us=1.,sheen=.3)
    # 胴着
    pink=oklch(.79,.105,18); pinkL=oklch(.87,.070,30); cream=oklch(.94,.030,85); sandg=oklch(.86,.090,84)
    def torso(p):
        d=ell(p,(0,.80,.0),(.108,.085,.080)); d=smin(d,ell(p,(0,.70,0),(.092,.085,.074)),.05); d=smin(d,cap(p,(0,.60,0),(0,.66,0),.088,.084),.03)
        for x in(-1,1): d=smin(d,sph(p,(.095*x,.845,-.004),.040),.04)
        return d
    def ctor(p,n):
        c=np.tile(pink,(len(p),1)); w=ss(.052,.046,np.abs(p[:,0])-(p[:,1]-.62)*.10)*(p[:,2]>0); c=mixc(c,cream,w); return mixc(c,gold,ss(.0045,.002,np.abs(np.abs(p[:,0])-(p[:,1]-.62)*.10-.050))*(p[:,2]>0))
    s.clay(torso,(-.16,.55,-.11),(.16,.92,.11),.0045,2600,ctor,s.wseg(['hips','chest','armL','armR'],5,{'chest':(0,.86,0),'armL':(.14,.80,0),'armR':(-.14,.80,0)}),ly='cloth',us=2.2)
    for k in range(4): # 胸もとの編みひも
        y=.655+k*.042; z=.079+.006*np.sin(k)
        for w in(-1,1): s.tube([(-.034*w,y,z-.006),(0,y+.017,z+.006),(.034*w,y+.034,z-.004)],.0030,g,s.w1('chest'),6,**GOLD)
    s.lathe([(.062,.880),(.080,.872),(.098,.866),(.112,.856),(.118,.848)],lambda p,n:np.tile(cream,(len(p),1)),s.w1('chest'),48,rf=lambda t,y:1+.07*np.cos(t*14)*ss(.884,.85,y),ly='cloth',us=2,both=True) # えり
    s.lathe([(.050,.872),(.054,.882),(.050,.890)],g,s.w1('chest'),24,**GOLD); s.clay(lambda p:ell(p,(0,.838,.094),(.010,.013,.007)),(-.02,.82,.08),(.02,.86,.11),.0025,160,solid(.80,.13,85),s.w1('chest'),occ=False,**GOLD)
    # 袖と腕
    for sd,x in(('L',1),('R',-1)):
        sh,el,wr=s.pos('arm'+sd),s.pos('fore'+sd),s.pos('hand'+sd); ax=unit(el-sh); W=s.wseg(['chest','arm'+sd,'fore'+sd],6,{'chest':(.05*x,.85,0),'fore'+sd:tuple(wr)})
        def puff(p,sh=sh,ax=ax):
            q=p-sh-ax*.022; h=q@ax; rd=q-h[:,None]*ax; th=np.arctan2(rd[:,2],rd[:,0]*x); return ell(p,sh+ax*.024,(.063,.060,.062))*.9+.0038*np.cos(th*13)*ss(-.05,.02,h)
        s.clay(puff,sh+ax*.024-.075,sh+ax*.024+.075,.0042,1500,lambda p,n:np.tile(pinkL,(len(p),1)),W,ly='cloth',us=2.2)
        cu=sh+ax*.078; s.clay(lambda p,cu=cu,ax=ax:np.maximum(np.abs(nrm((p-cu)-((p-cu)@ax)[:,None]*ax)-.033)-.004,np.abs((p-cu)@ax)-.008),cu-.05,cu+.05,.003,420,g,W,occ=False,**GOLD)
        def arm(p,sh=sh,el=el,wr=wr): return smin(cap(p,sh,el,.030,.0255),cap(p,el,wr,.0255,.0195),.012)
        s.clay(arm,np.minimum(sh,wr)-.05,np.maximum(sh,wr)+.05,.0042,1100,cskin,s.wseg(['arm'+sd,'fore'+sd,'hand'+sd],7,{'hand'+sd:tuple(wr+unit(wr-el)*.06)}),sheen=.35)
        u=unit(wr-el); sd_=unit(np.cross(u,A(0,0,1)))*1.; f_=unit(np.cross(sd_,u)); pc=wr+u*.030
        R=np.stack([sd_,u,f_],-1)
        def hand(p,wr=wr,u=u,sd_=sd_,f_=f_,pc=pc,R=R):
            d=ell(p,pc,(.013,.027,.022),R); d=smin(d,cap(p,wr-u*.008,pc,.0185,.017),.012)
            for i,o in enumerate((-.0155,-.0052,.0052,.0150)): a=pc+u*.020+f_*o; ln=(.024,.029,.028,.021)[i]; m=a+u*ln*.55-sd_*x*.002; d=smin(d,chain(p,[a,m,m+u*ln*.5-sd_*x*.008],(.0074,.0070,.0058)),.0035)
            a=pc-u*.006+f_*.018; return smin(d,chain(p,[a,a+f_*.012+u*.010,a+f_*.016+u*.024],(.0085,.0076,.0060)),.006)
        s.clay(hand,pc-.055,pc+.055,.0026,1100,cskin,s.wseg(['fore'+sd,'hand'+sd],7,{'hand'+sd:tuple(wr+u*.07)}),sheen=.35)
        bw=wr-u*.006; M=np.stack([sd_,u,f_],-1); s.lathe([(.0235,-.005),(.027,0),(.0235,.005)],g,s.w1('fore'+sd),16,bw,M,**GOLD)
    # スカート
    def skR(y): t=np.clip((.60-y)/.40,0,1.2); return .086+.215*t**.80+.02*np.sin(t*3.1)
    s.sdf.append(lambda p:(np.hypot(p[:,0],p[:,2])-skR(p[:,1])+(p[:,1]>.61)*.5+(p[:,1]<.20)*.5)*.75)
    def wsk(p):
        t=np.clip((.575-p[:,1])/.36,0,1); a=np.arctan2(p[:,0],p[:,2]); W=np.zeros((len(p),7)); W[:,6]=(1-ss(0,.55,t))
        for i in range(6): d=np.abs((a-i/6*2*np.pi+np.pi)%(2*np.pi)-np.pi); W[:,i]=ss(1.15,0,d)*ss(0,.55,t)
        return s.top4(W,[s.bi[f'sk{i}'] for i in range(6)]+[s.bi['hips']])
    n=84; th=np.linspace(0,2*np.pi,n,endpoint=False)
    def skirt(ys,f0,amp,off,ph,hem=lambda t:t*0): ys=np.array(ys); t=(.60-ys)/.40; r=(skR(ys)+off)[None]*(1+amp*t[None]**1.3*(np.cos(th*f0+ph)[:,None]+.35*np.cos(th*(f0*2+1)+ph*2)[:,None])); y=ys[None]+hem(th)[:,None]*t[None]**2; return np.stack([np.sin(th)[:,None]*r,np.broadcast_to(y,r.shape),np.cos(th)[:,None]*r],-1)
    def cin(p,nn): t=ss(.262,.250,p[:,1])*ss(.222,.234,p[:,1]); return mixc(np.tile(sandg,(len(p),1))*(1-.10*ss(.35,.6,p[:,1]))[:,None],oklch(.80,.125,82),t)
    s.grid(skirt(np.linspace(.60,.205,11),12,.055,-.010,.4),cin,wsk,close=True,flip=True,both=True,ly='cloth',us=2.2,ao=True)
    s.grid(skirt(np.linspace(.225,.178,3),21,.045,-.020,1.),lambda p,nn:np.tile(cream,(len(p),1)),wsk,close=True,flip=True,both=True,ly='cloth',us=2.2) # すそのひだ
    m=66; k0=.62; tt=np.linspace(k0,2*np.pi-k0,m); vs=np.linspace(0,1,10)
    def over(tt,vs,off=.012): # 前が開いた上着のすそ
        e=ss(0,.9,np.minimum(tt-k0,2*np.pi-k0-tt)); lo=.42-.115*e-.018*np.cos(tt*9)*e; y=.602+(lo[:,None]-.602)*vs[None]; t=(.60-y)/.40; r=(skR(y)+off)*(1+.050*np.clip(t,0,2)**1.2*np.cos(tt*9+.3)[:,None]); tw=tt[:,None]+(np.sign(np.pi-tt)*(1-e))[:,None]*(-.30)*(1-vs[None])*1.0; return np.stack([np.sin(tw)*r,y,np.cos(tw)*r],-1)
    P=over(tt,vs); s.grid(P,lambda p,nn:mixc(np.tile(pink,(len(p),1)),pinkL,ss(.55,.30,p[:,1])*.55),wsk,flip=True,both=True,ly='cloth',us=2.2)
    ed=np.concatenate([P[0,1:],P[1:-1,-1],P[-1,1:][::-1]]); s.tube(ed,.0052,g,wsk,7,**GOLD)
    for i in range(14): # すその砂時計の刺しゅう
        a=(i+.5)/14*2*np.pi; 
        for q in(-1,1):
            r=skR(np.array([.285]))[0]*(1+.055*(.79)**1.3*(np.cos(a*12+.4)+.35*np.cos(a*25+.8)))+.0005; c=A(np.sin(a)*r,.285,np.cos(a)*r); tx=A(np.cos(a),0,-np.sin(a)); o=A(np.sin(a),.35,np.cos(a)); dn=A(np.sin(a)*.38,-1,np.cos(a)*.38)*q
            T=np.array([[c+o*.002,c+o*.002],[c+dn*.018-tx*.011+o*.003,c+dn*.018+tx*.011+o*.003]]); V=T.reshape(-1,3); N=np.tile(unit(o),(4,1)); F=np.array([[0,3,2],[0,2,3]]); s.add(V,F,N,np.tile(gold,(4,1)),wsk,ao=False,UV=V[:,:2],**GOLD)
    s.lathe([(.090,.588),(.096,.600),(.094,.622),(.088,.632)],lambda p,nn:np.tile(oklch(.70,.120,40),(len(p),1)),s.w1('hips'),32,ly='cloth',us=2)
    # 背中の大きなリボン
    rc=oklch(.86,.105,82); rb=lambda p,nn:np.tile(rc,(len(p),1)); hb=s.w1('hips')
    for x in(-1,1):
        Rb=rot(0,-.30*x,.20*x)
        def loop(p,x=x,Rb=Rb):
            q=(p-A(.012*x,.616,-.128))@Rb; t=np.clip(q[:,0]*x/.125,0,1); w=.013+.046*np.sin(np.clip(t,0,1)*np.pi*.62)**1.2; e=np.hypot(q[:,1]/w,q[:,2]/(.010+.020*np.sin(t*np.pi)))-1; d=np.maximum(e*w*.45,np.maximum(-q[:,0]*x,q[:,0]*x-.125)); return smax(d,-ell(q,(.112*x,0,0),(.050,.030,.012)),.006)+.0016*np.sin(q[:,1]*190)*(1-t)
        s.clay(loop,(-.17 if x<0 else -.01,.53,-.21),(.01 if x<0 else .17,.70,-.09),.0036,1300,rb,hb,ly='cloth',us=2.2)
        s.ribbon(bez([(.006*x,.612,-.118),(.035*x,.560,-.165),(.060*x,.490,-.205),(.085*x,.410,-.262),(.105*x,.345,-.292)],6),(1,.15*x,0),np.linspace(.030,.066,25),.005,rb,wsk,ly='cloth',us=2.2)
    s.clay(lambda p:ell(p,(0,.614,-.122),(.024,.026,.018)),(-.04,.58,-.15),(.04,.65,-.09),.004,260,rb,hb,ly='cloth',us=2.2)
    # 足
    stock=oklch(.95,.018,75); shoe=oklch(.62,.135,18)
    for sd,x in(('L',1),('R',-1)):
        h,k,f=s.pos('leg'+sd),s.pos('shin'+sd),s.pos('foot'+sd); W=s.wseg(['leg'+sd,'shin'+sd,'foot'+sd],7,{'foot'+sd:(f[0],.03,.05)})
        s.clay(lambda p,h=h,k=k,f=f:smin(cap(p,h,k,.048,.036),smin(cap(p,k,f,.036,.024),ell(p,(k[0],.225,-.010),(.034,.055,.036)),.02),.01),(f[0]-.06,.05,-.06),(f[0]+.06,.56,.06),.005,900,lambda p,n:np.tile(stock,(len(p),1)),W,ly='cloth',us=2.5)
        fx=f[0]+.004*x
        def sho(p,fx=fx): d=ell(p,(fx,.036,.050),(.034,.030,.050)); d=smin(d,ell(p,(fx,.042,-.012),(.030,.036,.036)),.02); d=smax(d,-ell(p,(fx,.082,.004),(.022,.030,.040)),.008); return smax(d,-(p[:,1]-.008),.004)
        s.clay(sho,(fx-.045,0,-.06),(fx+.045,.09,.11),.0034,1000,lambda p,n:mixc(np.tile(shoe,(len(p),1)),oklch(.50,.08,50),ss(.016,.012,p[:,1])),s.w1('foot'+sd),sheen=.1)
        s.tube(bez([(fx-.029,.052,.010),(fx-.016,.070,.018),(fx+.016,.070,.018),(fx+.029,.052,.010)],5),.0055,lambda p,n,shoe=shoe:np.tile(shoe,(len(p),1)),s.w1('foot'+sd),7,sheen=.1); s.clay(lambda p,fx=fx:ell(p,(fx,.072,.022),(.008,.007,.006)),(fx-.012,.06,.01),(fx+.012,.085,.034),.0024,120,g,s.w1('foot'+sd),occ=False,**GOLD)
    s.write()
# ==================== 動物の住人 ====================
def animal(name,o):
    sc=o['h']; hs=o.get('head',1.); fat=o.get('fat',1.); hy=.905; K=lambda *v:tuple(A(*v)*sc)
    B=[('hips',None,K(0,.40,0)),('chest','hips',K(0,.56,0)),('head','chest',K(0,.74,.0))]; ax=.150*(.55+.45*fat)
    for sd,x in(('L',1),('R',-1)): B+=[('arm'+sd,'chest',K(ax*x,.655,0)),('fore'+sd,'arm'+sd,K((ax+.075)*x,.545,.01)),('hand'+sd,'fore'+sd,K((ax+.115)*x,.435,.045))]
    for sd,x in(('L',1),('R',-1)): B+=[('leg'+sd,'hips',K(.080*x,.30,0)),('shin'+sd,'leg'+sd,K(.085*x,.18,.0)),('foot'+sd,'shin'+sd,K(.088*x,.07,.0))]
    ex,ey,ez=o.get('eye',(.078,.925,.165)); B+=[('eyeL','head',K(ex*hs,hy+(ey-hy)*hs,ez*hs)),('eyeR','head',K(-ex*hs,hy+(ey-hy)*hs,ez*hs)),('tail1','hips',K(0,.36,-.14*fat)),('tail2','tail1',K(0,.42,-.28*fat)),('earL','head',K(.10*hs,hy+.13*hs,0)),('earR','head',K(-.10*hs,hy+.13*hs,0))]
    s=Fig(name,B); U=lambda p:p/sc; fur,lite,dark=[oklch(*c) for c in o['fur']]; H=lambda x,y,z:(x*hs,hy+(y-hy)*hs,z*hs); kind=o['kind']
    def body(p): d=ell(p,(0,.445,0),(.180*fat,.225,.160*fat)); return smin(d,ell(p,(0,.625,.0),(.130*(.6+.4*fat),.120,.108*(.6+.4*fat))),.08)
    def head(p):
        d=ell(p,H(0,.905,0),(.195*hs,.172*hs,.170*hs)); 
        for x in(-1,1): d=smin(d,sph(p,H(.095*x,.860,.075),.085*hs),.06)
        mz=o.get('muz',(.080,.058,.070,.855,.150)); d=smin(d,ell(p,H(0,mz[3],mz[4]),(mz[0]*hs,mz[1]*hs,mz[2]*hs)),.035)
        if kind in('squirrel','fox'): d=smin(d,ell(p,H(0,.868,.185),(.036*hs,.032*hs,.055*hs)),.03)
        return d
    def ears(p):
        d=np.full(len(p),9.)
        for x in(-1,1):
            if kind=='bear': q=smax(sph(p,H(.140*x,1.050,-.01),.062*hs),-sph(p,H(.146*x,1.056,.052),.045*hs),.012)
            elif kind=='rabbit': q=smax(ell(p,H(.085*x,1.185,-.02),(.040*hs,.165*hs,.028*hs),rot(-.10,.35*x,-.18*x)),-ell(p,H(.092*x,1.190,.012),(.024*hs,.130*hs,.018*hs),rot(-.10,.35*x,-.18*x)),.01)
            elif kind=='lamb': q=ell(p,H(.205*x,.940,-.01),(.075*hs,.030*hs,.040*hs),rot(0,0,-.35*x))
            else: q=chain(p,[H(.112*x,1.010,-.005),H(.128*x,1.075,-.008),H(.138*x,1.135,-.012)],(.062*hs,.040*hs,.010*hs)); q=smax(q,-chain(p,[H(.116*x,1.015,.045),H(.132*x,1.100,.030)],(.036*hs,.012*hs)),.012)
            d=np.minimum(d,q)
        return d
    def full(p): return smin(smin(body(p),head(p),.045),ears(p),.02)
    pat=o.get('pat')
    def cf(p,n):
        q=U(p); c=np.tile(fur,(len(q),1)); hh=(q[:,1]-hy)/hs+hy; hx=q[:,0]/hs; hz=q[:,2]/hs; m=np.exp(-((hx/.088)**2+((hh-.850)/.062)**2)**2)*(hz>.06); c=mixc(c,lite,m); be=np.exp(-((q[:,0]/(.115*fat))**2+((q[:,1]-.45)/.17)**2)**2)*(q[:,2]>.0); c=mixc(c,lite,be*.95)
        ea=(hh>1.0); 
        if kind=='bear': inn=np.exp(-(((np.abs(hx)-.144)/.034)**2+((hh-1.054)/.034)**2))*(hz>.0)
        elif kind=='rabbit': inn=np.exp(-(((np.abs(hx)-.090-(hh-1.185)*.18)/.022)**2)**2)*(hz>-.03)*(n[:,2]>.35)*(hh>1.06)
        else: inn=(n[:,2]>.3)*np.exp(-(((np.abs(hx)-.128)/.026)**2))*ss(1.02,1.05,hh)*ss(1.13,1.09,hh)
        if kind!='lamb': c=mixc(c,oklch(.80,.075,28),inn*.85)
        ch=np.exp(-(((np.abs(hx)-.128)/.036)**2+((hh-.862)/.028)**2))*(hz>.06); c=mixc(c,oklch(.74,.125,28),ch*.5)
        if pat=='tabby': st=ss(.35,.75,np.sin(hh*62+np.abs(hx)*18))*(hz<.10)*(hh>.80)+ss(.35,.75,np.sin(q[:,1]*48+np.abs(q[:,0])*10))*(q[:,1]<.74)*(q[:,2]<.06); c=mixc(c,dark,np.clip(st,0,1)*.65)
        if pat=='mask': c=mixc(c,lite,ss(.03,.0,np.abs(np.abs(hx)-.055)-.03)*ss(.90,.87,hh)*(hz>.05)); 
        if kind=='squirrel': st=np.exp(-(((np.abs(hx)-.030)/.010)**2))*(hh>.96)*(hz<.13); c=mixc(c,dark,st*.7)
        return c
    WH=s.wseg(['hips','chest','head','earL','earR'],6,{'hips':K(0,.46,0),'chest':K(0,.66,0),'head':K(0,1.0,0),'earL':K(.13*hs,hy+(.36 if kind=='rabbit' else .22)*hs,0),'earR':K(-.13*hs,hy+(.36 if kind=='rabbit' else .22)*hs,0)})
    if kind=='lamb':
        rr=np.random.default_rng(5); gi=np.arange(150); ph=np.arccos(1-2*(gi+.5)/150); go=np.pi*(1+5**.5)*gi; D=np.stack([np.sin(ph)*np.cos(go),np.cos(ph),np.sin(ph)*np.sin(go)],-1); pts=np.concatenate([D*A(.185*fat,.215,.165*fat)+A(0,.46,0),D*A(.17,.15,.15)*hs+A(0,hy+.035*hs,-.03*hs)]); pts=pts[~((pts[:,2]>.055*hs)&(pts[:,1]>.74)&(pts[:,1]<hy+.095*hs))]
        from scipy.spatial import cKDTree; tr=cKDTree(pts)
        def full2(p): d,_=tr.query(p,k=3); w=np.minimum.reduce([smin(d[:,0],d[:,1],.02),d[:,0]])-.040; return smin(full(p),w,.006)
        base=cf; cw=oklch(.95,.022,82)
        def cf(p,n): d,_=tr.query(U(p),k=1); return mixc(base(p,n),cw,ss(.052,.044,d))
    else: full2=full
    us=1.; S=lambda f:(lambda p:f(U(p))*sc)
    top=1.40 if kind=='rabbit' else 1.20
    s.clay(S(full2),K(-.30*max(1,hs),.18,-.24),K(.30*max(1,hs),.82+(top-.80)*hs,.30*hs),.0085*sc,o.get('tris',7000),cf,WH,ly='fur',us=us,sheen=.6)
    for sd,x in(('L',1),('R',-1)):
        a,e,w=[s.pos(n+sd)/sc for n in('arm','fore','hand')]; u=unit(w-e); t=o.get('limb',1.)
        def arm(p,a=a,e=e,w=w,u=u): d=smin(cap(p,a-A(.02*x,-.005,0),e,.052*t,.043*t),cap(p,e,w,.043*t,.040*t),.02); h=w+u*.028; d=smin(d,ell(p,h,(.046*t,.046*t,.046*t)),.02); 
        def arm(p,a=a,e=e,w=w,u=u):
            d=smin(cap(p,a-A(.02*x,-.005,0),e,.052*t,.043*t),cap(p,e,w,.043*t,.038*t),.02); h=w+u*.030; d=smin(d,sph(p,h,.044*t),.02); d=smin(d,cap(p,h+A(-.02*x,.0,.030),h+A(-.028*x,-.012,.046),.018*t),.008)
            for q in(-1,0,1): d=smin(d,sph(p,h+u*.030+A(0,.006,q*.022),.0185*t),.006)
            return d
        hc=dark if o.get('sock') else fur
        s.clay(S(arm),np.minimum(a,w)*sc-.11*sc,np.maximum(a,w)*sc+.11*sc,.0075*sc,1500,lambda p,n,w=w:mixc(cf(p,n) if pat=='tabby' else np.tile(fur,(len(p),1)),hc,ss(.02,-.02,U(p)[:,1]-w[1]-.02)),s.wseg(['chest','arm'+sd,'fore'+sd,'hand'+sd],6,{'chest':K(.05*x,.65,0),'hand'+sd:tuple((w+u*.08)*sc)}),ly='fur',us=us,sheen=.6)
        lg=.088*x; ft=ell
        def leg(p,lg=lg): d=smin(cap(p,(.080*x,.34,0),(lg,.10,0),.078*t,.056*t),ell(p,(lg,.046,.034),(.060*t,.044,.092*t)),.035); return smax(d,-p[:,1]+.002,.006)
        s.clay(S(leg),K(lg-.1,0,-.1),K(lg+.1,.42,.15),.008*sc,1300,lambda p,n:mixc(np.tile(fur,(len(p),1)),hc if o.get('sock') else lite,ss(.05,.02,U(p)[:,1]-.02)*.8),s.wseg(['hips','leg'+sd,'shin'+sd,'foot'+sd],6,{'hips':K(0,.42,0),'foot'+sd:K(lg,.03,.07)}),ly='fur',us=us,sheen=.6)
        # 目・鼻
        c=A(*H(ex*x,ey,ez)); r=o.get('er',.027)*1.28*hs; c[2]-=.004
        for _ in range(40): c[2]-=head(c[None])[0]*.8
        c-=A(0,0,r*.45); s.b[s.bi['eye'+sd]]=('eye'+sd,'head',tuple(c*sc)); E=s.w1('eye'+sd)
        s.clay(S(lambda p,c=c:ell(p,c,(r*.86,r*1.12,r*.72))),(c-r*1.5)*sc,(c+r*1.5)*sc,r*sc*.16,520,lambda p,n:np.tile(oklch(.26,.045,50),(len(p),1)),E,sheen=0,em=1,occ=False,ao=False)
        h=c+A(r*.26,r*.42,r*.62); s.clay(S(lambda p,h=h:sph(p,h,r*.20)),(h-r*.5)*sc,(h+r*.5)*sc,r*sc*.1,120,solid(.99,.01,90),E,sheen=0,em=6,occ=False,ao=False)
        h=c+A(-r*.28,-r*.38,r*.62); s.clay(S(lambda p,h=h:sph(p,h,r*.13)),(h-r*.3)*sc,(h+r*.3)*sc,r*sc*.06,80,solid(.9,.03,80),E,sheen=0,em=6,occ=False,ao=False)
    mz=o.get('muz',(.080,.058,.070,.855,.150)); nz=A(*H(0,mz[3]+mz[1]*.55,mz[4]+mz[2]*.9)) if kind not in('squirrel','fox') else A(*H(0,.880,.238)); nr=o.get('nose',.020)*hs; hw=s.w1('head')
    s.clay(S(lambda p:ell(p,nz,(nr*1.25,nr*.85,nr*.8))),(nz-nr*2)*sc,(nz+nr*2)*sc,nr*sc*.2,300,solid(*o.get('nc',(.32,.05,30))),hw,sheen=0,occ=False)
    # 口（にっこり）
    for x in(-1,1):
        P=[(0,nz[1]-nr*1.0,0),(.004*x*hs,nz[1]-nr*1.9,0),(.020*x*hs,nz[1]-nr*2.35,0),(.038*x*hs,nz[1]-nr*1.75,0)]; Q=bez(P,5); Q[:,2]=.33*hs
        for _ in range(60): Q[:,2]-=head(Q)*.8
        s.tube(Q*sc,.0036*hs*sc,solid(.36,.06,30),hw,6,sheen=0,ao=False)
    tl=o.get('tail')
    if tl=='curl': # りすの大きなしっぽ
        P=[(0,.34,-.13),(0,.33,-.27),(0,.50,-.36),(0,.72,-.35),(0,.90,-.28),(0,.93,-.38),(0,.84,-.42)]; tf=lambda p:lock(p,P,(.045,.085,.125,.135,.115,.070,.02),6)+.006*np.sin(p[:,0]*70+p[:,1]*20)
        s.clay(S(tf),K(-.18,.2,-.56),K(.18,1.06,-.08),.010*sc,2600,lambda p,n:mixc(np.tile(fur,(len(p),1)),lite,np.exp(-(U(p)[:,0]/.05)**2)*.8),s.wseg(['hips','tail1','tail2'],4,{'hips':K(0,.40,-.05),'tail2':K(0,.95,-.32)}),ly='fur',us=us,sheen=.7)
    elif tl: 
        P,rs=dict(puff=([(0,.36,-.150*fat),(0,.38,-.20*fat)],(.055,.060)),long=([(0,.36,-.14),(0,.34,-.26),(0,.42,-.37),(0,.55,-.40),(0,.64,-.35)],(.030,.030,.029,.028,.024)),fox=([(0,.36,-.13),(0,.33,-.26),(0,.42,-.38),(0,.56,-.43)],(.035,.075,.085,.012)))[tl]; tf=lambda p:lock(p,P,rs,6) if len(P)>2 else chain(p,P,rs)
        s.clay(S(tf),K(-.13,.2,-.54),K(.13,.72,-.08),.009*sc,1100,lambda p,n:mixc(np.tile(fur if tl!='puff' else lite,(len(p),1)),lite if tl=='fox' else dark,(ss(.44,.52,U(p)[:,1]) if tl=='fox' else ss(.3,.7,np.sin(U(p)[:,1]*60))*.6*(tl=='long'))),s.wseg(['hips','tail1','tail2'],5,{'hips':K(0,.40,-.05),'tail2':K(0,.62,-.40)}),ly='fur',us=us,sheen=.6)
    # 服
    WB=s.wseg(['hips','chest'],5,{'hips':K(0,.46,0),'chest':K(0,.68,0)})
    def cloth(rg,c,t0=.004,t1=.016,tris=3600,lo=(-.26,.2,-.24),hi=(.26,.80,.26),w=WB,trim=None,by=None):
        by=by or (lambda p:smin(body(p),np.minimum(cap(p,(.080,.34,0),(.088,.10,0),.080),cap(p,(-.080,.34,0),(-.088,.10,0),.080)),.03)); f=lambda p:smax(smax(by(p)-t1,-(by(p)-t0),.003),rg(p),.006); base=oklch(*c)
        def cc(p,n): r=np.tile(base,(len(p),1)); return mixc(r,oklch(*trim),ss(-.016,-.012,rg(U(p)))) if trim else r
        s.clay(S(f),K(*lo),K(*hi),.0068*sc,tris,cc,w,ly='cloth',us=2/sc)
    th=lambda p:np.arctan2(p[:,0],p[:,2])
    for k,*a in o.get('wear',[]):
        if k=='apron': # 角を丸めた前掛け。胸当てから腰へなめらかに広がる
            def ap(p):
                w=(.098+.070*ss(.545,.455,p[:,1]))*(.6+.4*fat); r=.045; q=np.stack([np.abs(p[:,0])-w+r,np.abs(p[:,1]-.455)-.205+r],1)
                return np.maximum(np.hypot(np.maximum(q[:,0],0),np.maximum(q[:,1],0))+np.minimum(q.max(1),0)-r,-p[:,2])
            cloth(ap,a[0],trim=a[1],tris=6400)
        if k=='overall': cloth(lambda p:np.minimum(p[:,1]-.52,np.maximum(np.minimum(np.abs(p[:,0])-.085,np.abs(np.abs(p[:,0])-.075)-.018+ (p[:,1]<.60)*9),p[:,1]-.70+ (np.abs(np.abs(p[:,0])-.075)>.018)*.09)) ,a[0],tris=5200,lo=(-.27,.12,-.25),trim=a[1])
        if k=='vest': cloth(lambda p:np.maximum(np.abs(p[:,1]-.565)-.115,.045+.12*np.clip(.62-p[:,1],-.1,1)-np.abs(p[:,0])+(p[:,2]<0)*-9),a[0],trim=a[1],tris=4200)
        if k=='dress': cloth(lambda p:np.abs(p[:,1]-.46)-.215,a[0],trim=a[1],tris=4400,t1=.020,by=lambda p:smin(body(p),(np.hypot(p[:,0],p[:,2])-(.13+.42*np.clip(.62-p[:,1],0,1))*(1+.05*np.cos(th(p)*11)*ss(.5,.28,p[:,1])))*.85,.03),lo=(-.34,.18,-.32),hi=(.34,.76,.32))
        if k=='scarf':
            c=oklch(*a[0]); c2=oklch(*a[1]); f=lambda p:smin(torus(p,(0,.735,.005),.105*(.5+.5*fat),.036),lock(p,[(.05,.72,.10),(.075,.64,.165),(.085,.54,.185)],(.030,.034,.030)),.02)+.003*np.sin(th(p)*22)
            s.clay(S(f),K(-.19,.48,-.18),K(.19,.80,.26),.0068*sc,1800,lambda p,n:mixc(np.tile(c,(len(p),1)),c2,ss(.2,.5,np.sin(th(U(p))*7+U(p)[:,1]*50))*(1 if len(a)>2 else 0)),s.wseg(['chest','head'],4,{'chest':K(0,.72,0),'head':K(0,.9,0)}),ly='cloth',us=2/sc)
        if k=='bow':
            for x in(-1,1): s.clay(S(lambda p,x=x:smax(ell(p,(a[1][0]+.036*x,a[1][1],a[1][2]),(.036,.026,.016)),-ell(p,(a[1][0]+.046*x,a[1][1],a[1][2]+.016),(.018,.012,.012)),.005)),A(a[1][0]-.09,a[1][1]-.05,a[1][2]-.04)*sc,A(a[1][0]+.09,a[1][1]+.05,a[1][2]+.05)*sc,.004*sc,300,solid(*a[0]),s.w1(a[2]),ly='cloth',us=2/sc)
            s.clay(S(lambda p:ell(p,a[1],(.012,.014,.016))),(A(*a[1])-.03)*sc,(A(*a[1])+.03)*sc,.004*sc,120,solid(*a[0]),s.w1(a[2]),ly='cloth',us=2/sc)
        if k=='chef':
            y0=hy+.150*hs; f=lambda p:np.minimum(np.maximum(np.hypot(p[:,0],p[:,2]+.01)-.112*hs,np.abs(p[:,1]-y0-.030)-.050),smin(ell(p,(0,y0+.135,-.01),(.152*hs,.082,.150*hs)),ell(p,(0,y0+.09,-.01),(.12*hs,.06,.12*hs)),.03)-.007*np.cos(np.arctan2(p[:,0],p[:,2]+.01)*10)*ss(y0+.06,y0+.12,p[:,1]))
            s.clay(S(f),K(-.19*hs,y0-.04,-.2*hs),K(.19*hs,y0+.25,.18*hs),.0085*sc,1900,solid(.955,.016,85),hw,ly='cloth',us=2/sc)
        if k=='flower': 
            c=A(*a[1]); 
            for i in range(5): t=i/5*2*np.pi; q=c+A(np.cos(t)*.026,np.sin(t)*.026,0); s.clay(S(lambda p,q=q:ell(p,q,(.019,.019,.010))),(q-.03)*sc,(q+.03)*sc,.0045*sc,110,solid(*a[0]),hw,ly='cloth',occ=False)
            s.clay(S(lambda p:sph(p,c+A(0,0,.006),.013)),(c-.03)*sc,(c+.03)*sc,.004*sc,100,solid(.86,.14,88),hw,occ=False)
        if k=='cap':
            y0=hy+.110*hs; f=lambda p:smin(smax(ell(p,(0,y0,-.02),(.182*hs,.120*hs,.170*hs)),-(p[:,1]-y0-.02),.01),ell(p,(0,y0+.026,.150*hs),(.110*hs,.014,.085*hs),rot(-.18)),.012); s.clay(S(f),K(-.22*hs,y0-.02,-.22*hs),K(.22*hs,y0+.15*hs,.27*hs),.0075*sc,1500,solid(*a[0]),hw,ly='cloth',us=2/sc)
    s.write()
# ==================== 金の小鳥トキ ====================
def toki():
    B=[('hips',None,(0,.10,0)),('head','hips',(0,.165,.02)),('wingL','hips',(.062,.13,.0)),('tipL','wingL',(.135,.13,-.01)),('wingR','hips',(-.062,.13,.0)),('tipR','wingR',(-.135,.13,-.01)),('tail1','hips',(0,.10,-.075)),('eyeL','head',(.040,.190,.070)),('eyeR','head',(-.040,.190,.070))]
    s=Fig('toki',B); g=oklch(.83,.135,84); gl=oklch(.93,.075,90); gd=oklch(.68,.13,66)
    bd=lambda p:smin(ell(p,(0,.105,-.005),(.070,.072,.085),rot(.25)),ell(p,(0,.182,.022),(.060,.056,.058)),.035)
    def c(p,n): b=np.exp(-((p[:,0]/.045)**2+((p[:,1]-.10)/.055)**2)**2)*(p[:,2]>.02); r=mixc(np.tile(g,(len(p),1)),gl,b); r=mixc(r,gd,ss(.02,-.06,p[:,2])*.45); return mixc(r,oklch(.78,.13,40),np.exp(-(((np.abs(p[:,0])-.048)/.014)**2+((p[:,1]-.172)/.010)**2))*.7)
    s.clay(bd,(-.09,.01,-.11),(.09,.26,.1),.0035,3000,c,s.wseg(['hips','head'],5,{'hips':(0,.12,0),'head':(0,.21,.03)}),ly='smooth',sheen=.5,metal=.25)
    s.clay(lambda p:chain(p,[(0,.184,.070),(0,.178,.092),(0,.172,.104)],(.014,.009,.003)),(-.02,.15,.05),(.02,.21,.115),.0028,260,solid(.72,.15,50),s.w1('head'),sheen=0)
    for i,(x,y,z) in enumerate(((0,.262,-.008),(.012,.252,-.022),(-.012,.252,-.022))): s.clay(lambda p,x=x,y=y,z=z:chain(p,[(x*.4,.225,.012),(x*.8,(y+.232)/2,z*.3),(x,y,z)],(.012,.009,.003)),(-.03,.2,-.05),(.03,.29,.04),.0032,200,solid(.88,.14,80),s.w1('head'),sheen=.4,metal=.3)
    for sd,x in(('L',1),('R',-1)):
        for i in range(7): # 羽を1枚ずつ重ねる
            t=i/6; a=(.060*x,.132,.022-.060*t*.4); ln=.105+.055*(1-abs(t-.35)); an=.10+t*1.15; e=(a[0]+np.cos(an)*ln*x,.132-.012*t,a[2]-np.sin(an)*ln); m=tuple((A(*a)+A(*e))/2+A(0,.010,0)); 
            f=lambda p,a=a,e=e,m=m:np.maximum(chain(p,[a,m,e],(.018,.024,.010)),np.abs(p[:,1]-(.132+.006*i*.25))-.0035)
            s.clay(f,np.minimum(a,e)-.03,np.maximum(a,e)+.03,.004,260,lambda p,n,t=t,a=a:mixc(np.tile(g,(len(p),1)),gl if i%2 else gd,ss(.05,.15,np.abs(p[:,0])-.06)*.7),s.wseg(['wing'+sd,'tip'+sd],4,{'tip'+sd:(.23*x,.13,-.03)}),sheen=.4,metal=.35,occ=False)
        c=A(.040*x,.192,.066); r=.0125; s.clay(lambda p,c=c:sph(p,c,r),c-.02,c+.02,.0026,300,solid(.24,.04,50),s.w1('eye'+sd),sheen=0,em=1,ao=False,occ=False); h=c+A(.004,.006,.0085); s.clay(lambda p,h=h:sph(p,h,.0038),h-.007,h+.007,.0014,90,solid(.99,.01,90),s.w1('eye'+sd),sheen=0,em=6,ao=False,occ=False)
        s.tube([(.022*x,.045,.0),(.024*x,.020,.004),(.024*x,.006,.006)],.0042,solid(.72,.14,52),s.w1('hips'),6,sheen=0)
        for q in(-.5,0,.5): s.tube([(.024*x,.006,.004),(.024*x+q*.02,.004,.026)],[.0042,.003],solid(.72,.14,52),s.w1('hips'),5,sheen=0)
    for i in range(5): q=(i-2)*.30; e=(np.sin(q)*.085,.118+.010*np.cos(q),-.075-np.cos(q)*.095); s.clay(lambda p,e=e:np.maximum(chain(p,[(0,.105,-.065),tuple((A(0,.105,-.065)+A(*e))/2),e],(.012,.016,.014)),np.abs(p[:,1]-(.105+(-.065-p[:,2])*.14))-.0035),(-.11,.08,-.2),(.11,.15,-.04),.004,240,solid(*((.83,.135,84) if i%2 else (.76,.135,74))),s.w1('tail1'),sheen=.4,metal=.35,occ=False)
    s.write()
# ==================== 隊商のラクダ ====================
def camel():
    B=[('hips',None,(0,1.05,-.30)),('chest','hips',(0,1.10,.25)),('neck','chest',(0,1.05,.55)),('head','neck',(0,1.62,.82)),('tail1','hips',(0,1.10,-.62)),('eyeL','head',(.10,1.72,.92)),('eyeR','head',(-.10,1.72,.92))]
    for n,z in(('F',.38),('B',-.42)):
        for sd,x in(('L',1),('R',-1)): B+=[('leg'+n+sd,'hips',(.15*x,.90,z)),('shin'+n+sd,'leg'+n+sd,(.15*x,.50,z))]
    s=Fig('rakuda',B); fur,lite,dk=oklch(.74,.070,70),oklch(.90,.040,80),oklch(.56,.065,58)
    def f(p):
        d=ell(p,(0,1.05,0),(.30,.29,.60)); d=smin(d,ell(p,(0,1.36,-.05),(.17,.24,.24)),.14); d=smin(d,chain(p,bez([(0,1.02,.48),(0,1.00,.72),(0,1.25,.86),(0,1.58,.84)],6),np.linspace(.20,.115,19)),.09); h=smin(ell(p,(0,1.70,.90),(.135,.125,.165)),ell(p,(0,1.645,1.06),(.095,.082,.115)),.06); d=smin(d,h,.05)
        for x in(-1,1): d=smin(d,ell(p,(.125*x,1.815,.80),(.030,.062,.022),rot(0,0,-.5*x)),.02)
        for z in(.38,-.42):
            for x in(-1,1): d=smin(d,smin(cap(p,(.15*x,.95,z),(.15*x,.50,z),.115,.066),smin(cap(p,(.15*x,.50,z),(.15*x,.10,z),.062,.052),ell(p,(.15*x,.052,z+.025),(.082,.055,.10)),.04),.03),.05)
        return smin(d,lock(p,[(0,1.12,-.56),(0,.95,-.68),(0,.72,-.70)],(.035,.024,.030)),.03)
    def c(p,n):
        r=np.tile(fur,(len(p),1)); r=mixc(r,lite,np.exp(-((p[:,0]/.09)**2+((p[:,1]-1.62)/.07)**2)**2)*(p[:,2]>.98)); r=mixc(r,dk,ss(1.42,1.60,p[:,1])*(p[:,2]<.2)*.7); r=mixc(r,dk,ss(.09,.04,p[:,1])*.7); return mixc(r,oklch(.76,.11,28),np.exp(-(((np.abs(p[:,0])-.10)/.035)**2+((p[:,1]-1.655)/.03)**2))*(p[:,2]>.9)*.5)
    W=lambda p:s.wseg([b[0] for b in B if b[0][:3]!='eye'],6,{'hips':(0,1.05,.0),'chest':(0,1.10,.45),'neck':(0,1.55,.82),'head':(0,1.70,1.05),'tail1':(0,.75,-.70),**{f'shin{a}{b}':(.15*(1 if b=='L' else -1),.05,.38 if a=='F' else -.42) for a in'FB' for b in'LR'}})(p)
    s.clay(f,(-.40,0,-.82),(.40,1.92,1.24),.018,6500,c,W,ly='fur',us=.8,sheen=.5)
    for sd,x in(('L',1),('R',-1)):
        k=A(.105*x,1.725,.985); r=.034; s.clay(lambda p,k=k:ell(p,k,(r*.8,r*1.05,r*.8)),k-.05,k+.05,.006,420,solid(.26,.045,50),s.w1('eye'+sd),sheen=0,em=1,occ=False,ao=False); h=k+A(.012*x+.004,.014,.022); s.clay(lambda p,h=h:sph(p,h,.0085),h-.015,h+.015,.003,90,solid(.99,.01,90),s.w1('eye'+sd),sheen=0,em=6,occ=False,ao=False)
    for x in(-1,1): s.tube(bez([(0,1.600,1.168),(.030*x,1.582,1.160),(.060*x,1.594,1.130)],5),.006,solid(.40,.06,35),s.w1('head'),6,sheen=0)
    for x in(-1,1): s.clay(lambda p,x=x:ell(p,(.028*x,1.672,1.160),(.011,.008,.010)),(.028*x-.02,1.65,1.14),(.028*x+.02,1.69,1.18),.004,80,solid(.42,.06,35),s.w1('head'),sheen=0,occ=False)
    # 荷の布と房
    cl=[oklch(.66,.13,22),oklch(.84,.11,82),oklch(.62,.085,235)]
    def sad(p): return smax(smax(f(p)-.034,-(f(p)-.010),.006),np.maximum(np.abs(p[:,2]+.05)-.34,.86-p[:,1]),.01)
    s.clay(sad,(-.40,.80,-.45),(.40,1.72,.36),.014,3600,lambda p,n:mixc(mixc(np.tile(cl[0],(len(p),1)),cl[1],ss(.2,.4,np.sin((p[:,2]+.05)*2*np.pi/.17))),cl[2],ss(.94,.92,p[:,1])),W,ly='cloth',us=1)
    for x in(-1,1): s.clay(lambda p,x=x:smin(ell(p,(.44*x,1.02,-.05),(.10,.17,.22)),ell(p,(.44*x,1.20,-.05),(.05,.05,.10)),.04)+.004*np.sin(p[:,2]*60),(.44*x-.15,.80,-.32),(.44*x+.15,1.30,.22),.013,900,lambda p,n:mixc(np.tile(cl[2],(len(p),1)),cl[1],ss(.15,.35,np.sin(p[:,1]*42))),s.w1('hips'),ly='cloth',us=1)
    s.lathe([(.150,-.02),(.162,0),(.150,.02)],solid(.66,.13,22),s.w1('neck'),24,(0,1.33,.850),rot(-.12),ly='cloth',us=1); s.clay(lambda p:ell(p,(0,1.255,.995),(.045,.055,.045)),(-.07,1.18,.92),(.07,1.33,1.07),.009,300,lambda p,n:np.broadcast_to(oklch(.80,.125,84),(len(p),3)).copy(),s.w1('neck'),occ=False,**GOLD)
    s.write()
BROWN=((.56,.075,55),(.86,.045,78),(.40,.055,48)); W=dict
ANI=dict(
 kuma=W(kind='bear',h=1.42,fat=1.16,limb=1.12,fur=BROWN,muz=(.088,.062,.070,.852,.145),nose=.026,eye=(.075,.925,.165),er=.022,tail='puff',wear=[('apron',(.95,.018,85),(.72,.11,22)),('chef',)],tris=8000),
 usagi=W(kind='rabbit',h=1.12,fat=.92,fur=((.90,.022,75),(.97,.012,85),(.70,.03,60)),eye=(.082,.930,.158),er=.029,nose=.015,nc=(.70,.11,20),muz=(.066,.046,.050,.850,.142),tail='puff',wear=[('overall',(.62,.075,235),(.84,.11,82)),('scarf',(.80,.11,82),(.9,.06,85))],tris=8000),
 risu=W(kind='squirrel',h=.98,fat=.94,head=1.05,fur=((.62,.115,52),(.92,.040,82),(.42,.07,45)),eye=(.080,.930,.155),er=.029,nose=.013,tail='curl',wear=[('dress',(.66,.105,140),(.92,.05,92)),('flower',(.84,.13,8),(.115,1.035,.085))]),
 neko=W(kind='cat',h=1.06,fat=.88,fur=((.60,.035,262),(.93,.018,80),(.44,.040,265)),eye=(.080,.928,.158),er=.028,nose=.013,nc=(.72,.11,18),muz=(.062,.044,.048,.850,.140),tail='long',pat='tabby',sock=0,wear=[('vest',(.48,.085,300),(.84,.12,82)),('scarf',(.80,.13,72),(.70,.14,50),1)]),
 kokuma=W(kind='bear',h=.80,fat=1.02,head=1.18,fur=((.74,.085,72),(.92,.045,84),(.55,.07,60)),muz=(.076,.054,.058,.852,.140),nose=.020,eye=(.078,.925,.160),er=.026,tail='puff',wear=[('dress',(.80,.10,18),(.95,.03,85)),('bow',(.70,.14,15),(.10,1.10,.03),'head')],tris=5200),
 kousagi=W(kind='rabbit',h=.74,fat=.95,head=1.18,fur=((.80,.050,55),(.95,.020,80),(.6,.05,50)),eye=(.082,.930,.156),er=.031,nose=.015,nc=(.70,.11,20),muz=(.064,.046,.048,.850,.140),tail='puff',wear=[('overall',(.72,.095,150),(.88,.09,88))],tris=5400),
 kitsune=W(kind='fox',h=.82,fat=.90,head=1.12,fur=((.70,.135,55),(.95,.022,84),(.38,.05,45)),eye=(.080,.930,.152),er=.028,nose=.014,tail='fox',sock=1,pat='mask',wear=[('scarf',(.58,.095,225),(.86,.05,225),1)],tris=5400),
 kohituji=W(kind='lamb',h=.76,fat=1.0,head=1.12,fur=((.84,.040,62),(.93,.022,78),(.6,.04,60)),eye=(.076,.915,.158),er=.027,nose=.015,nc=(.62,.08,20),muz=(.066,.052,.056,.846,.138),tail='puff',wear=[('bow',(.76,.12,82),(0,.742,.150),'chest')],tris=8200),
)
if __name__=='__main__':
    w=sys.argv[1:] or ['hime','toki','rakuda']+list(ANI)
    from multiprocessing import Pool
    def one(n):
        (princess if n=='hime' else toki if n=='toki' else camel if n=='rakuda' else lambda:animal(n,ANI[n]))()
    import multiprocessing as mp
    ps=[]; 
    for n in w:
        while sum(p.is_alive() for p in ps)>=4: import time; time.sleep(.1)
        p=mp.Process(target=one,args=(n,)); p.start(); ps.append(p)
    [p.join() for p in ps]; sys.exit(any(p.exitcode for p in ps))
