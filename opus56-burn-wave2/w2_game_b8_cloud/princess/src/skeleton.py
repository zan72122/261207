"""骨格と重みの式。座標は「素体の m」（あとで SCALE 倍して身長 1.45 m にする）。+Y 上、+Z 正面、+X 本人の左。
基本姿勢は腕を水平から ARM 度だけ下ろした A ポーズ。全部の骨は回転ゼロ＝世界の軸と同じ向き。"""
import numpy as np
from common import *
import body as B_
SCALE=1.168; ARM=48.
a_=np.radians(ARM); RZ=np.array([[np.cos(a_),np.sin(a_),0],[-np.sin(a_),np.cos(a_),0],[0,0,1.]])      # 左腕：T → A
U=np.array([.110,.9190,.0143]); EL_T=np.array([.2745,.9215,.0149]); WR_T=np.array([.4310,.9245,.0137])
def arm_A(p): return (np.asarray(p,float)-U)@RZ.T+U
AX=RZ@np.array([1.,0,0]); AU=RZ@np.array([0,1.,0])                       # 腕の向き、腕の外側
# 目（顔の変形後の位置と半径。head.py と共有）
EYE_K=.30; EYE_DX=.0030
ck=lambda c: c
# ---- スカートの形（骨の節と布の面で共有）
WAIST=.708; HEM=.137; SKC=.024; NSK=8; NSEG=4
def skirt_r(v):
    k=np.power(np.clip(v,0,1.2),.74); return .0655+.150*k+.012*np.sin(np.pi*np.clip(v,0,1)), .0500+.158*k+.014*np.sin(np.pi*np.clip(v,0,1))
def skirt_axis(a,v,off=0.):
    """a: 方位（rad、正面 0、左 +）、v: 0 腰 … 1 すそ"""
    rx,rz=skirt_r(v); return np.stack([(rx+off)*np.sin(a),WAIST+(HEM-WAIST)*v+0*a,SKC+(rz+off)*np.cos(a)],-1)
SKV=np.array([.035,.27,.51,.755,1.0])                                   # 節の高さ
def cape_pt(q,v):
    """q: -1..1（左が +）、v: 0 肩 … 1 すそ。背中とスカートの後ろに沿って落ちる面（ひだ抜き）"""
    y=mix(.922-.012*np.abs(q)**2*0,.085,v); w=np.clip((WAIST-y)/(WAIST-HEM),0,1.06); rx,rz=skirt_r(w); up=smooth(.80,.66,y)
    bx=mix(.088,.080,smooth(0,.2,v)); rx=mix(bx,rx+.020,up); rz=mix(mix(.058,.074,smooth(0,.16,v)),rz+.020,smooth(.86,.56,y)); an=q*np.radians(mix(80,60,smooth(0,.55,v)))
    return np.stack([rx*np.sin(an)*mix(1.0,1.02,v),y+.030*np.abs(q)**2.0*(1-smooth(0,.10,v))*0-.0*v,SKC-rz*np.cos(an)*(1-.0*np.abs(q))],-1)
CPV=np.array([.03,.27,.51,.755,1.0]); CPQ=[.72,0,-.72]
HB=dict(L=[(.086,1.030,-.008),(.093,.940,-.050),(.087,.850,-.071),(.084,.755,-.080),(.074,.655,-.082)],C=[(0,1.030,-.083),(0,.940,-.098),(0,.850,-.106),(0,.755,-.107),(0,.645,-.103)])
HF=[(.0830,1.046,.0510),(.0830,.955,.0650),(.0660,.860,.0850),(.0600,.765,.0880)]
def skeleton():
    B=[('hips',None,(0,.5958,.0173)),('spine','hips',(0,.6985,.0202)),('chest','spine',(0,.8116,.0182)),('neck','chest',(0,.961,.0120)),('head','neck',(0,1.021,.0270))]
    import head as H
    eye=H.EC
    for s,g in(('L',1),('R',-1)):
        m=np.array([g,1,1.]); B+=[(n+s,'head',eye*m) for n in('eye','lid','lidh','lolid')]; B+=[('brow'+s,'head',H.REFB*m),('mouth'+s,'head',B_.big([.0215,1.0245,.110])*m)]
    hj=lambda p:arm_A(p)
    for s,g in(('L',1),('R',-1)):
        m=np.array([g,1,1.]); q=lambda p:np.asarray(p,float)*m
        B+=[('shoulder'+s,'chest',q((.022,.9226,.0143))),('upperarm'+s,'shoulder'+s,q(U)),('upperarmh'+s,'shoulder'+s,q(U)),('forearm'+s,'upperarm'+s,q(hj(EL_T))),('forearmh'+s,'upperarm'+s,q(hj(EL_T))),('twist'+s,'forearm'+s,q(hj(EL_T*.5+WR_T*.5))),('hand'+s,'forearm'+s,q(hj(WR_T))),
            ('index1'+s,'hand'+s,q(hj(B_.finger_joint(2,1)))),('index2'+s,'index1'+s,q(hj(B_.finger_joint(2,2)))),('fing1'+s,'hand'+s,q(hj(np.mean([B_.finger_joint(k,1) for k in(3,4,5)],0)))),('fing2'+s,'fing1'+s,q(hj(np.mean([B_.finger_joint(k,2) for k in(3,4,5)],0)))),('thumb'+s,'hand'+s,q(hj(B_.finger_joint(1,1)*.4+B_.finger_joint(1,2)*.6))),
            ('thigh'+s,'hips',q((.0610,.5838,.0152))),('shin'+s,'thigh'+s,q((.0730,.3269,.0245))),('shinh'+s,'thigh'+s,q((.0730,.3269,.0245))),('foot'+s,'shin'+s,q((.0780,.0640,.0110))),('toe'+s,'foot'+s,q((.0785,.0170,.0760)))]
    for c in range(NSK):
        a=2*np.pi*c/NSK
        for j in range(NSEG): B.append((f'sk{c}_{j}','hips' if j==0 else f'sk{c}_{j-1}',skirt_axis(np.array(a),SKV[j])))
    for c,qv in zip('LCR',CPQ):
        for j in range(4): B.append((f'cp{c}_{j}','chest' if j==0 else f'cp{c}_{j-1}',cape_pt(np.array(qv),CPV[j])))
    for c in 'LCR':
        for j in range(4): B.append((f'hb{c}_{j}','head' if j==0 else f'hb{c}_{j-1}',np.array(HB['C' if c=='C' else 'L'][j])*[-1 if c=='R' else 1,1,1]))
    for c in 'LR':
        for j in range(3): B.append((f'hf{c}_{j}','head' if j==0 else f'hf{c}_{j-1}',np.array(HF[j])*[-1 if c=='R' else 1,1,1]))
    return [(n,p,np.asarray(x,float)) for n,p,x in B]
BONES=skeleton(); NAMES=[b[0] for b in BONES]; IX={n:i for i,n in enumerate(NAMES)}; REST=np.array([b[2] for b in BONES]); NB=len(NAMES)
def chains():
    """布と髪の鎖：節の位置（最後の節は骨の無い先端）"""
    o={}
    for c in range(NSK): o[f'sk{c}']=[skirt_axis(np.array(2*np.pi*c/NSK),v).tolist() for v in SKV]
    for c,qv in zip('LCR',CPQ): o['cp'+c]=[cape_pt(np.array(qv),v).tolist() for v in CPV]
    for c in 'LCR': o['hb'+c]=(np.array(HB['C' if c=='C' else 'L'])*[-1 if c=='R' else 1,1,1]).tolist()
    for c in 'LR': o['hf'+c]=(np.array(HF)*[-1 if c=='R' else 1,1,1]).tolist()
    return o
# ================= 重み：いずれも (N,3) → (N,NB)
class W_:
    def __init__(s,n): s.W=np.zeros((n,NB))
    def add(s,name,w,m=None):
        if m is None: s.W[:,IX[name]]+=w
        else: s.W[m,IX[name]]+=np.broadcast_to(w,m.shape)[m]
def chain3(u): a=1-smooth(0,.5,u); c=smooth(.5,1,u); return a,1-a-c,c
def rigid(name): 
    def f(p): w=np.zeros((len(p),NB)); w[:,IX[name]]=1; return w
    return f
def w_torso(p,arm=1.):
    """胴と肩。腕の付け根は幅を持って受け渡す"""
    A=W_(len(p)); x,y=np.abs(p[:,0]),p[:,1]; sp_=smooth(.655,.755,y); ch=smooth(.750,.860,y); core=dict(hips=1-sp_,spine=sp_*(1-ch),chest=sp_*ch); nk=smooth(.940,.968,y)*smooth(.072,.050,x)
    cl=smooth(.022,.095,x)*smooth(.850,.925,y)*.85*(1-nk); d=(p*np.where(p[:,:1]<0,[[-1,1,1]],[[1,1,1]])-U)@AX; ua=arm*smooth(-.030,.020,d)*smooth(.070,.100,x); 
    for n,w in core.items(): A.add(n,w*(1-cl)*(1-ua)*(1-nk))
    A.add('neck',nk)
    for s,m in(('L',p[:,0]>=0),('R',p[:,0]<0)): A.add('shoulder'+s,cl*(1-ua),m); A.add('upperarmh'+s,ua*(1-nk),m)
    return A.W
def armspace(p):
    """左右とも左腕の T ポーズの座標へ戻す"""
    g=np.where(p[:,:1]<0,-1.,1.); return (p*np.concatenate([g,g*0+1,g*0+1],1)-U)@RZ+U
def w_sleeve(p):
    A=W_(len(p)); q=armspace(p); t=q[:,0]-U[0]; c=smooth(.020,.085,t); a=smooth(.012,-.022,t+.25*(U[1]-q[:,1])*0)
    for s,m in(('L',p[:,0]>=0),('R',p[:,0]<0)): A.add('shoulder'+s,a,m); A.add('upperarmh'+s,(1-a)*(1-c),m); A.add('upperarm'+s,(1-a)*c,m)
    return A.W
def w_arm(p,fw=None):
    A=W_(len(p)); q=armspace(p); x=q[:,0]; b=smooth(U[0]-.01,U[0]+.045,x); e0=EL_T[0]; inn=smooth(-.004,.016,q[:,2]-EL_T[2]); h=.021+inn*(.030-.021); e,f,g=chain3((x-e0+h)/(2*h)); tw=smooth(e0+.045,WR_T[0]-.035,x); hd=smooth(WR_T[0]-.012,WR_T[0]+.016,x)
    # 指：素体の重みをそのまま使う（fw: 指ごと・節ごと）
    fw=np.zeros((len(p),5,3)) if fw is None else fw; th=np.clip(fw[:,0,0]*.35+fw[:,0,1]+fw[:,0,2],0,1); i1,i2=fw[:,1,0],fw[:,1,1]+fw[:,1,2]; o1,o2=fw[:,2:,0].sum(1),fw[:,2:,1:].sum((1,2)); rs=np.clip(1-th-i1-i2-o1-o2,0,1)
    for s,m in(('L',p[:,0]>=0),('R',p[:,0]<0)):
        A.add('upperarmh'+s,1-b,m); A.add('upperarm'+s,b*e,m); A.add('forearmh'+s,b*f,m); A.add('forearm'+s,b*g*(1-tw)*(1-hd),m); A.add('twist'+s,b*g*tw*(1-hd),m); A.add('hand'+s,hd*rs,m); A.add('thumb'+s,hd*th,m)
        A.add('index1'+s,hd*i1,m); A.add('index2'+s,hd*i2,m); A.add('fing1'+s,hd*o1,m); A.add('fing2'+s,hd*o2,m)
    return A.W
def w_leg(p):
    A=W_(len(p)); x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]; top=smooth(.600,.500,y); K=.3269; a,b,c=chain3((K-y+.036)/.072); F=REST[IX['footL']]; ft=smooth(F[1]+.020,F[1]-.016,y-.30*(z-F[2])); T=REST[IX['toeL']]; to=smooth(T[2]-.014,T[2]+.014,z)*(y<.085)
    A.add('hips',1-top)
    for s,m in(('L',p[:,0]>=0),('R',p[:,0]<0)): A.add('thigh'+s,top*a,m); A.add('shinh'+s,top*b,m); A.add('shin'+s,top*c*(1-ft),m); A.add('foot'+s,top*c*ft*(1-to),m); A.add('toe'+s,top*c*ft*to,m)
    return A.W
def seg_w(t,n,k=.42):
    """節の番号で測った位置 t（0..n）→ 区間の骨 n 本への重み。節の近くだけ隣と混ぜる"""
    t=np.clip(t,0,n-1e-6); w=np.zeros((len(t),n)); j=np.floor(t).astype(int); f=t-j; i=np.arange(len(t)); lo=np.where((j>0)&(f<k),.5*(1-smooth(0,k,f)),0); hi=np.where((j<n-1)&(f>1-k),.5*smooth(1-k,1,f),0); w[i,j]=1-lo-hi; w[i,np.maximum(j-1,0)]+=lo; w[i,np.minimum(j+1,n-1)]+=hi; return w
def w_skirt_av(a,v):
    """方位と高さから。a: rad、v: 0..1"""
    w=np.zeros((len(a),NB)); t=np.interp(v,SKV,np.arange(5.)); sg=seg_w(t,NSEG); c=(a/(2*np.pi)*NSK)%NSK; c0=np.floor(c).astype(int); f=c-c0; f=mix(f,smooth(0,1,f),.5)
    for j in range(NSEG):
        for q in range(NSK): w[:,IX[f'sk{q}_{j}']]+=sg[:,j]*(np.where(c0==q,1-f,0)+np.where((c0+1)%NSK==q,f,0))
    h=smooth(.05,.0,v); w*=(1-h)[:,None]; w[:,IX['hips']]+=h; return w
def w_cape_qv(q,v):
    w=np.zeros((len(q),NB)); t=np.interp(v,CPV,np.arange(5.)); sg=seg_w(t,4); l=np.clip(q/.72,0,1); r=np.clip(-q/.72,0,1); l=mix(l,smooth(0,1,l),.5); r=mix(r,smooth(0,1,r),.5)
    for j in range(4): w[:,IX[f'cpL_{j}']]+=sg[:,j]*l; w[:,IX[f'cpR_{j}']]+=sg[:,j]*r; w[:,IX[f'cpC_{j}']]+=sg[:,j]*(1-l-r)
    h=smooth(.07,0,v); w*=(1-h)[:,None]
    sh=smooth(.35,.9,np.abs(q))*.8
    w[:,IX['chest']]+=h*(1-sh); w[:,IX['shoulderL']]+=np.where(q>0,h*sh,0); w[:,IX['shoulderR']]+=np.where(q<=0,h*sh,0); return w
def w_hair_back(p):
    w=np.zeros((len(p),NB)); y=p[:,1]; ys=np.array(HB['C'])[:,1]; t=np.interp(-y,-ys,np.arange(5.)); sg=seg_w(t,4); l=np.clip(p[:,0]/.078,0,1); r=np.clip(-p[:,0]/.078,0,1); l=smooth(0,1,l);r=smooth(0,1,r); h=smooth(.985,1.050,y)
    for j in range(4): w[:,IX[f'hbL_{j}']]+=sg[:,j]*l; w[:,IX[f'hbR_{j}']]+=sg[:,j]*r; w[:,IX[f'hbC_{j}']]+=sg[:,j]*(1-l-r)
    w*=(1-h)[:,None]; w[:,IX['head']]+=h; return w
def w_hair_front(p):
    w=np.zeros((len(p),NB)); y=p[:,1]; ys=np.array(HF)[:,1]; t=np.interp(-y,-ys,np.arange(4.)); sg=seg_w(t,3); h=smooth(1.000,1.055,y)
    for s,m in(('L',p[:,0]>=0),('R',p[:,0]<0)):
        for j in range(3): w[:,IX[f'hf{s}_{j}']]+=np.where(m,sg[:,j]*(1-h),0)
    w[:,IX['head']]+=h; return w
def limit(W,k=4):
    """4 本まで、合計ちょうど 255"""
    o=np.argsort(-W,1,kind='stable')[:,:k]; w=np.take_along_axis(W,o,1); w=w/np.maximum(w.sum(1,keepdims=True),1e-9); w[w<.012]=0; w/=w.sum(1,keepdims=True); f=w*255; q=np.floor(f).astype(int); 
    for _ in range(4): r=255-q.sum(1); i=np.argmax(f-q,1); q[np.arange(len(q)),i]+=(r>0)
    o=np.where(q>0,o,o[:,:1]); assert (q.sum(1)==255).all(); return o.astype(np.uint8),q.astype(np.uint8)
