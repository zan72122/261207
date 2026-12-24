"""プリンセスの肌メッシュ: 頭部2段/体1段の Catmull-Clark、表情モーフ、化粧マスク、まつげ・眉（1本ずつ立体）、眼球"""
import sys,os; sys.path.insert(0,'tools')
from face_design import *; import pickle
from scipy.spatial import cKDTree
rng=np.random.default_rng(3); SC=.1
x0,x,g,eyes=build(); q=g['body']; ymin=x[np.unique(q)][:,1].min(); OFF=np.array([0,-ymin,0]); cy=eyes['l'][0][1]
W,rig=weights(); bones=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[f'{b}_{s}' for s in 'lr' for b in ['clavicle','upperarm','lowerarm','hand']+[f'{f}_0{i}' for f in ['thumb','index','middle','ring','pinky'] for i in (1,2,3)]]
Wm=np.zeros((len(x),len(bones)))
for b,l in W.items():
    b2={'thigh_l':'pelvis','thigh_r':'pelvis','calf_l':'pelvis','calf_r':'pelvis','foot_l':'pelvis','foot_r':'pelvis','ball_l':'pelvis','ball_r':'pelvis','Root':'pelvis'}.get(b,b)
    if b2 in bones:
        a=np.array(l) if len(l) else np.zeros((0,2)); Wm[a[:,0].astype(int),bones.index(b2)]+=a[:,1]
Wm/=np.maximum(Wm.sum(1,keepdims=True),1e-9)
import scipy.sparse as sp_
e_=np.vstack([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]],q[:,[3,0]]]); A_=sp_.coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),shape=(len(x),len(x))).tocsr(); A_.data[:]=1; dg_=np.maximum(np.asarray(A_.sum(1)).ravel(),1)
wa_=Wm[:,[bones.index(b) for b in bones if b.split('_')[0] in('upperarm','lowerarm','hand','thumb','index','middle','ring','pinky')]].sum(1)
for _ in range(6): Wm=Wm+(A_@Wm/dg_[:,None]-Wm)*(.60*np.clip(wa_*2,0,1))[:,None] # 腕と指の曲がり目をならす（段や折れ目を防ぐ）
Wm/=np.maximum(Wm.sum(1,keepdims=True),1e-9)
FL=[] # 指を1割ほど長く（素体は子どもの手のように短い）
for s_ in 'lr':
    for f_ in ('index','middle','ring','pinky','thumb'):
        n1=f'{f_}_01_{s_}'; n3=f'{f_}_03_{s_}'; p1=x[np.unique(g[rig[n1]['head']['cube_name']])].mean(0); p4=x[np.unique(g[rig[n3]['tail']['cube_name']])].mean(0); d_=(p4-p1)/np.linalg.norm(p4-p1); FL.append((f_,s_,p1,d_,.06 if f_=='thumb' else .13))
def flen(P,f_,s_):
    for a_,b_,p1,d_,k_ in FL:
        if a_==f_ and b_==s_: return P+d_*max(0,(P-p1)@d_)*k_
    return P
for f_,s_,p1,d_,k_ in FL:
    w_=Wm[:,[bones.index(f'{f_}_0{i}_{s_}') for i in (1,2,3)]].sum(1); x+=d_*(np.maximum(0,(x-p1)@d_)*k_*w_)[:,None]
joint0=lambda name:x[np.unique(g[name])].mean(0)
jx=lambda b,P:flen(P,b.split('_')[0],b.split('_')[-1])
J={b:jx(b,joint0(rig[b]['head']['cube_name'])) if rig[b]['head'].get('cube_name') else None for b in bones}
Jt={b:jx(b,joint0(rig[b]['tail']['cube_name'])) if rig[b]['tail'].get('cube_name') else None for b in bones}
# 指の骨の位置を大人の手の比へ直す: 素体は第2関節が水かきの所にあって指が短く、そこで段になる。水かきの先だけを伸ばし、関節と重みを新しい位置で決め直す
FT={'index':(.10,-.04,.40,.655),'middle':(.04,-.10,.43,.72),'ring':(.06,-.07,.405,.67),'pinky':(.10,-.04,.33,.52)}; FC={} # 伸び, 始まり(第2関節から), 新しい第2・第3関節（付け根から, dm）
for s_ in 'lr':
    for f_,(E_,a_,T2,T3) in FT.items():
        n1,n2,n3=[f'{f_}_0{i}_{s_}' for i in (1,2,3)]; p1,p2,p3,p4=J[n1],J[n2],J[n3],Jt[n3]; d_=(p4-p1)/np.linalg.norm(p4-p1); tp=np.array([(p-p1)@d_ for p in (p1,p2,p3,p4)]); off=np.array([p-p1-d_*((p-p1)@d_) for p in (p1,p2,p3,p4)]); D_=lambda t:E_*smooth((t-(tp[1]+a_))/.14); iF=[bones.index(n) for n in (n1,n2,n3)]
        F_=Wm[:,iF].sum(1); t_=(x-p1)@d_; x+=d_*(D_(t_)*F_)[:,None]; td=np.linspace(0,tp[3],400); tn_=td+D_(td); at=lambda T:p1+d_*T+np.array([np.interp(np.interp(T,tn_,td),tp,off[:,k]) for k in range(3)])
        J[n2],J[n3]=at(T2),at(T3); J[n1]=p1; Jt[n3]=at(tn_[-1]); Jt[n1]=J[n2]; Jt[n2]=J[n3]; t_=(x-p1)@d_; w2_=smooth((t_-T2+.055)/.11); w3_=smooth((t_-T3+.045)/.09); Wm[:,iF]=np.stack([F_*(1-w2_),F_*w2_*(1-w3_),F_*w3_],1); FC[f_,s_]=(np.array([at(T) for T in np.linspace(0,tn_[-1],160)]),tp[1]+a_,T2,T3,tn_[-1],d_)
# --- モーフ（眼窩拡大に合わせて増幅）
def morph(d):
    m=sum(w*target(k) for k,w in d.items()); f=np.ones(len(x))
    for s in 'lr': f+= (EYE-1)*sculpt_w(x0,*eye_frame(x0,g)[s])
    return turned(m*f[:,None])
MO={'blink':morph({'eyeBlinkLeft':1.0,'eyeBlinkRight':1.0}),'smile':morph({'mouthSmileLeft':.52,'mouthSmileRight':.52,'cheekSquintLeft':1.0,'cheekSquintRight':1.0,'eyeSquintLeft':1.48,'eyeSquintRight':1.48}),
    'brow':morph({'browInnerUp':.10,'browOuterUpLeft':.42,'browOuterUpRight':.42,'eyeWideLeft':.06,'eyeWideRight':.06}),'open':morph({'jawOpen':.16,'mouthFunnel':.10})}
# --- 唇の領域: 輪郭のエッジループを辿る
adj={}
for f in q:
    for k in range(4): a,b=f[k],f[(k+1)%4]; adj.setdefault(a,set()).add(b); adj.setdefault(b,set()).add(a)
ef={}
for fi,f in enumerate(q):
    for k in range(4): ef.setdefault(tuple(sorted((f[k],f[(k+1)%4]))),[]).append(fi)
def loop(a,b,n=14):
    out=[a,b]
    for _ in range(n):
        p,c=out[-2],out[-1]
        if len(adj[c])!=4: break
        fs=set(ef[tuple(sorted((p,c)))]); nx=[w for w in adj[c] if w!=p and not (set(ef[tuple(sorted((c,w)))])&fs)]
        if len(nx)!=1: break
        out.append(nx[0])
    return out
def start(c,s): return max((w for w in adj[c] if abs(x[w,0])>1e-3 and np.sign(x[w,0])==s),key=lambda w:abs(x[w,0]))
up=[loop(455,start(455,s)) for s in (1,-1)]; lo=[loop(492,start(492,s)) for s in (1,-1)]
def join(a,b):
    A={v:i for i,v in enumerate(a)}
    for j,w in enumerate(b):
        if w in A: return a[:A[w]+1],b[:j+1]
    return None
bd=set(); info=[]
for a,b in zip(up,lo):
    r=join(a,b); info.append((r is not None,len(a),len(b)))
    if r is None: # 口角で最も近い所まで
        D=np.linalg.norm(x[a][:,None]-x[b][None],axis=2); i,j=np.unravel_index(D[4:,4:].argmin(),D[4:,4:].shape); r=(a[:i+5],b[:j+5])
    for L in r: bd|={tuple(sorted(e)) for e in zip(L[:-1],L[1:])}
print('lip loops',info)
seen=set(); st=[f for c in (467,468,495,513,474,494) for f in range(len(q)) if c in q[f]]
fc=x[q].mean(1)
while st:
    f=st.pop()
    if f in seen or fc[f,2]<x[455,2]-.17 or abs(fc[f,0])>.32 or not(x[492,1]-.05<fc[f,1]<x[455,1]+.05): continue
    seen.add(f)
    for k in range(4):
        e=tuple(sorted((q[f][k],q[f][(k+1)%4])))
        if e in bd: continue
        st+=[h for h in ef[e] if h!=f]
cnt=np.zeros(len(x)); tot=np.zeros(len(x)); np.add.at(tot,q.ravel(),1)
for f in seen: np.add.at(cnt,q[f],1)
lip=np.where(cnt>0,cnt/np.maximum(tot,1),0); bl=np.array(sorted({a for e in bd for a in e})); lip[bl]=.5; print('lip faces',len(seen))
# --- 残す面: 頭・首・肩・腕（胴はドレスの下なので胸元の少し下まで）
fy=x[q].mean(1); neck=J['neck_01']; armw=Wm[:,[bones.index(b) for b in bones if b.split('_')[0] in('upperarm','lowerarm','hand','thumb','index','middle','ring','pinky')]].sum(1)
bust=J['spine_03'][1]; keep=(fy[:,1]>neck[1]-2.35)|(armw[q].mean(1)>.5); Q0=q[keep]
isneck=lambda P:P[:,1]>neck[1]+.15
S1,Q1=cc_operator(Q0,len(x)); y1=S1@x; n1=len(y1); S2,Q2=cc_operator(Q1,n1); S=(S2@S1).tocsr()
headF=isneck(y1[Q1].mean(1)); h2=np.repeat(headF,4); assert (Q2[0::4,0]==Q1[:,0]).all()
Y=S@x
# 段差境界: 細かい側の辺中点を粗い側の線分上へ
own={}
for fi,f in enumerate(Q1):
    for k in range(4): own.setdefault(tuple(sorted((f[k],f[(k+1)%4]))),[]).append(fi)
S=S.tolil(); eid={}
for fi in np.where(headF)[0]:
    for k in range(4):
        e=tuple(sorted((Q1[fi][k],Q1[fi][(k+1)%4]))); o=own[e]
        if len(o)==2 and headF[o[0]]!=headF[o[1]]: mid=Q2[fi*4+k][1]; eid[mid]=e
for m,(a,b) in eid.items(): S[m]=(S[a]+S[b])*.5
S=S.tocsr(); Y=S@x
quads=np.vstack([Q2[h2],Q1[~headF]]); u,quads=compact(quads,len(Y)); S=S[u]; Y=S@x; N=normals(Y,quads);
def seg(P,a,b): ab=b-a; t=np.clip(((P-a)@ab)/(ab@ab),0,1); return np.linalg.norm(P-a-t[:,None]*ab,axis=1),t
for sd_ in 'lr': # 単位 dm
    a_,b_=J['clavicle_'+sd_].copy(),J['upperarm_'+sd_].copy(); sg_=np.sign(b_[0]); a_=np.array([sg_*.16,a_[1]+.02,0]); b_=np.array([b_[0]*.86,b_[1]+.12,0]); P_=Y*np.array([1,1,0]); d_,t_=seg(P_,a_,b_); fr_=smooth((N[:,2]-.05)/.4)*(Y[:,1]<J['neck_01'][1]+.5); bow=.0
    up_d=(P_-a_-t_[:,None]*(b_-a_))[:,1]; Y+=N*((.055*np.exp(-(d_/.085)**2)-.050*np.exp(-((up_d-.17)/.11)**2)*np.exp(-((d_-.17)/.12)**2)*np.sin(np.pi*np.clip(t_*.9+.08,0,1)))*np.sin(np.pi*np.clip(t_*.85+.12,0,1))*fr_)[:,None]
for sd_ in 'lr':
    U_,E_,H_=J['upperarm_'+sd_],J['lowerarm_'+sd_],J['hand_'+sd_]; K_=J['middle_01_'+sd_]; av=E_-U_; fv=H_-E_; la=np.linalg.norm(av); lf=np.linalg.norm(fv); da,df=av/la,fv/lf
    side_=np.sign(U_[0]); inarm=(Y[:,0]*side_>abs(U_[0])*.95)
    tf=((Y-E_)@df)/lf; r_=Y-E_-df*(tf*lf)[:,None]; w_=inarm*(tf>-.25)*(tf<1.45)*(np.linalg.norm(r_,axis=1)<.9)
    f_=1+.045*np.exp(-((tf-.24)/.17)**2)-.085*np.exp(-((tf-.0)/.13)**2)-.150*smooth((tf-.42)/.50)*(1-.62*smooth((tf-1.02)/.30)); Y+=r_*((f_-1)*w_)[:,None]
    back=np.array([0,0,-1.]); back-=df*(back@df); back/=np.linalg.norm(back); lat=np.cross(df,back)
    for c_,s_,h_ in ((E_+back*.33-df*.10,(.17,.15),.040),(E_+lat*.32-df*.02,(.16,.15),.012),(E_-lat*.34-df*.02,(.16,.15),.018),(H_+(back*.55-lat*.75*side_)*.20-df*.16,(.12,.11),.050)):
        q_=Y-c_; along=q_@df; per=np.linalg.norm(q_-along[:,None]*df,axis=1); Y+=N*(h_*np.exp(-(along/s_[0])**2-(per/(s_[1]*1.6))**2)*inarm)[:,None]
# 指の太さ: 軸から測った太さを、長さ方向4mm・まわり30度でならして段を消し、関節をわずかに太く、節の間をわずかに細くする
WF_=S@Wm; eF_=np.vstack([quads[:,[0,1]],quads[:,[1,2]],quads[:,[2,3]],quads[:,[3,0]]]); AF_=sp_.coo_matrix((np.ones(len(eF_)*2),(np.r_[eF_[:,0],eF_[:,1]],np.r_[eF_[:,1],eF_[:,0]])),shape=(len(Y),)*2).tocsr(); AF_.data[:]=1; dF_=np.maximum(np.asarray(AF_.sum(1)).ravel(),1)[:,None]
wF_=np.zeros(len(Y)) # 水かきのきわの段: 太さを保ったまま（Taubin）ならす
for (f_,s_),(cv,web,T2,T3,LT,d_) in FC.items():
    t_=(Y-cv[0])@d_; wF_=np.maximum(wF_,smooth((t_-web+.16)/.08)*smooth((web+.20-t_)/.08)*smooth((WF_[:,[bones.index(f'{f_}_0{i}_{s_}') for i in (1,2,3)]].sum(1)-.12)/.3))
for _ in range(45):
    for l_ in (.60,-.625): Y=Y+(AF_@Y/dF_-Y)*(l_*wF_)[:,None]
for (f_,s_),(cv,web,T2,T3,LT,d_) in FC.items():
    F_=WF_[:,[bones.index(f'{f_}_0{i}_{s_}') for i in (1,2,3)]].sum(1); id_=np.where(F_>.45)[0]; P_=Y[id_]; k_=cKDTree(cv).query(P_)[1]; tg=np.gradient(cv,axis=0); tg/=np.linalg.norm(tg,axis=1,keepdims=True); tg=tg[k_]; r_=P_-cv[k_]; al=(r_*tg).sum(1); s1_=k_/159*LT+al; r_=r_-tg*al[:,None]; R_=np.linalg.norm(r_,axis=1); b1=np.cross(tg,[.13,.9,.2]); b1/=np.linalg.norm(b1,axis=1,keepdims=True); b2=np.cross(tg,b1); th_=np.arctan2((r_*b2).sum(1),(r_*b1).sum(1))
    K_=np.exp(-((s1_[:,None]-s1_[None])/.080)**2)*np.exp((np.cos(th_[:,None]-th_[None])-1)/.16)*(F_[id_][None]>.7); Rn=(K_@R_)/np.maximum(K_.sum(1),1e-9); Rn*=1+.026*np.exp(-((s1_-T2)/.060)**2)+.016*np.exp(-((s1_-T3)/.050)**2)-.008*np.exp(-((s1_-(T2+T3)/2)/.06)**2) # 若い手: 節のふくらみは、なでて分かるくらい（強いと、指が波打つ管に見える）
    mk_=smooth((s1_-web+.05)/.08)*smooth((LT-.10-s1_)/.05)*smooth((F_[id_]-.45)/.30); print(f_,s_,'段の直し最大 %.2fmm'%(np.abs((Rn-R_)*mk_).max()*100)); Y[id_]=P_+r_*(((Rn/np.maximum(R_,1e-6)-1)*mk_+1)*(1-.26*np.clip((s1_-LT+.085)/.085,0,1)**2)-1)[:,None]
FW={s:np.array([2*WRAP*eyes[s][0][0],0,1.])/np.hypot(1,2*WRAP*eyes[s][0][0]) for s in 'lr'} # 目の開きの正面（顔を丸く巻いたぶん外を向く）
# まぶた: 縁を眼球へ密着させる（すき間から奥が見えないように）
for s in 'lr':
    c,r=eyes[s]; v_=Y-c; d_=np.linalg.norm(v_,axis=1)/r; ax_=np.arctan2(v_@np.array([FW[s][2],0,-FW[s][0]]),v_@FW[s])*np.sign(c[0]); wc_=smooth((np.abs(ax_)-.40)/.45)*smooth((1.05-np.abs(v_[:,1]/r))/.75)*(ax_>0); f_=smooth((v_@FW[s]/r+.25)/.35)*(d_>.97)*(d_<1.32+.60*wc_); g_=.30+.70*smooth((d_-1.02)/.28); g_=g_*(1-wc_)+(.10+.90*smooth((d_-1.12)/.74))*wc_; # 目尻と目頭は縁が離れやすいので、いっそう寄せる
    nd=np.maximum(1.014,1.014+(d_-1.014)*g_); Y+=v_*((nd/np.maximum(d_,1e-6)-1)*f_)[:,None]
    e2_=np.vstack([quads[:,[0,1]],quads[:,[1,2]],quads[:,[2,3]],quads[:,[3,0]]]); A2_=sp_.coo_matrix((np.ones(len(e2_)*2),(np.r_[e2_[:,0],e2_[:,1]],np.r_[e2_[:,1],e2_[:,0]])),shape=(len(Y),)*2).tocsr(); A2_.data[:]=1; dg2_=np.maximum(np.asarray(A2_.sum(1)).ravel(),1); sw_=smooth((ax_-.45)/.4)*smooth((d_-1.20)/.16)*smooth((2.5-d_)/.5)*(v_@FW[s]>-r)*(np.abs(v_[:,1])<r*1.5)*smooth((1.5-np.abs(v_[:,1]/r))/.4)
    for _ in range(40): Y=Y+(A2_@Y/dg2_[:,None]-Y)*(.6*sw_)[:,None] # 寄せたぶんの段をならす
# 耳: 正面から見て薄いひれのように張り出さないよう、頬の面より外へ出た分を寝かせる（下半分は髪の内側に収まる）
ym_,zm_=(Y+OFF)[:,1]*SC,Y[:,2]*SC; lim_=np.interp(ym_,[1.395,1.405,1.415,1.425,1.435,1.445,1.455,1.485,1.495,1.52],[.050,.0545,.0570,.0624,.0660,.0682,.0693,.0680,.0662,.063])/SC; X_=np.abs(Y[:,0]); we_=smooth((.0535-zm_)/.010)*smooth((zm_+.030)/.012)*smooth((ym_-1.398)/.010)*smooth((1.525-ym_)/.020)
Y[:,0]=np.sign(Y[:,0])*(X_-np.maximum(X_-lim_,0)*.80*we_)
# 耳は髪の内側に隠れる。寝かせた耳のひだが髪のすき間から薄い切れ端に見えるので、頬から耳の後ろまでを一枚のなめらかな面に均す
we3_=smooth((.0525-zm_)/.007)*smooth((zm_+.038)/.012)*smooth((ym_-1.392)/.012)*smooth((1.530-ym_)/.014)*(np.abs(Y[:,0])*SC>.030)
for _ in range(700): Y=Y+(A2_@Y/dg2_[:,None]-Y)*(.9*we3_)[:,None]
we4_=smooth((.080-Y[:,2]*SC)/.018)*smooth((Y[:,2]*SC-.012)/.016)*smooth((ym_-1.392)/.014)*smooth((1.530-ym_)/.016)*(np.abs(Y[:,0])*SC>.045) # 均した面と頬の境目に残る縦の段を、広い幅でなだらかにつなぐ
for _ in range(120): Y=Y+(A2_@Y/dg2_[:,None]-Y)*(.85*we4_)[:,None]
ym_,zm_=(Y+OFF)[:,1]*SC,Y[:,2]*SC; yb_=np.linspace(1.385,1.535,51); xb_=np.array([np.percentile(np.abs(Y[(np.abs(ym_-y)<.004)&(zm_>.070)&(zm_<.080),0]),88) for y in yb_]); print('頬の横幅',np.round(xb_[::5]*SC,4)) # 頬の面をそのまま耳の後ろまで延ばす（耳のふくらみが頬の横に縦の帯を作らないように）
for _ in range(8): xb_[1:-1]=(xb_[:-2]+2*xb_[1:-1]+xb_[2:])/4
t5_=np.clip(.075-zm_,0,.08); w5_=smooth(t5_/.020)*smooth((zm_-.006)/.016)*smooth((ym_-1.392)/.014)*smooth((1.530-ym_)/.016)*(np.abs(Y[:,0])*SC>.040); X_=np.abs(Y[:,0]); Y[:,0]=np.sign(Y[:,0])*(X_+(np.interp(ym_,yb_,xb_)+(t5_*.045-t5_**2*1.6)/SC-X_)*w5_)
for _ in range(60): Y=Y+(A2_@Y/dg2_[:,None]-Y)*(.85*we4_)[:,None]
for s in 'lr': # 上まぶたの二重の線: 縁から一定の高さに浅く柔らかい溝
    c,r=eyes[s]; dn_=np.linalg.norm(Y-c,axis=1)/r; N=normals(Y,quads); near=np.where((dn_<1.42)&(Y[:,2]>c[2]+r*.25)&(N[:,2]>.24)&(Y[:,1]>c[1]-.012))[0]; an_=np.arctan2((Y[:,0]-c[0])*np.sign(c[0]),Y[:,2]-c[2]); bi=np.linspace(an_[near].min()+.03,an_[near].max()-.02,22); ry=np.array([Y[near[np.abs(an_[near]-a)<.06]][:,1].min() if (np.abs(an_[near]-a)<.06).any() else c[1] for a in bi])
    for _ in range(3): ry[1:-1]=(ry[:-2]+2*ry[1:-1]+ry[2:])/4
    dy_=(Y[:,1]-np.interp(an_,bi,ry))/r; t_=np.clip((an_-bi[0])/(bi[-1]-bi[0]),0,1); h_=.115+.135*np.sin(np.pi*np.clip(t_*.86+.10,0,1)); sel=(Y[:,2]>c[2]-r*.1)*(dn_<1.9); g_=np.exp(-((dy_-h_)/.060)**2)-.55*np.exp(-((dy_-h_-.15)/.10)**2); Y-=N*(r*.045*g_*sel*smooth(t_/.12)*smooth((1.02-t_)/.10))[:,None]
# 顔の大きな面: 頬骨の高みと、その下のくぼみ・ほうれい線の浅い谷と頬の丸み・あごの絞り・こめかみ（お面のような一枚の面にしない）
def face_forms(P,k=1.):
    ex_=eyes['l'][0]; X=np.abs(P[:,0]); sg=np.sign(P[:,0]); fr=smooth((P[:,2]-ex_[2]+.75)/.45); D_=np.zeros_like(P); N_=normals(P,quads); M_=x[455]; dy=P[:,1]-M_[1]
    G=lambda cx,cy_,sx,sy:np.exp(-((X-cx)/sx)**2-((P[:,1]-cy_)/sy)**2)
    apple=G(.335,cy-.335,.125,.095); bone=G(.520,cy-.205,.115,.070); hollow=G(.500,cy-.560,.120,.130); temple=G(.60,cy+.20,.09,.16)
    D_+=N_*((.022*apple+.012*bone-.012*hollow+.006*temple)*fr*k)[:,None]
    A_=np.array([.150,cy-.400]); B_=np.array([.285,M_[1]+.020]); C_=np.array([.262,cy-.500]); d_=np.full(len(P),9.); tt=np.zeros(len(P)); si=np.zeros(len(P))
    for t in np.linspace(0,1,41):
        c_=A_*(1-t)**2+2*C_*t*(1-t)+B_*t*t; e=np.hypot(X-c_[0],P[:,1]-c_[1]); w=e<d_; g=2*(C_-A_)*(1-t)+2*(B_-C_)*t; g/=np.linalg.norm(g); d_[w]=e[w]; tt[w]=t; si[w]=(X[w]-c_[0])*-g[1]+(P[w,1]-c_[1])*g[0]
    fade=smooth(tt/.18)*smooth((1.-tt)/.22); D_+=N_*((-.0034*np.exp(-(d_/.034)**2)+.0060*np.exp(-((d_-.060)/.045)**2)*(si>0))*fade*fr*k)[:,None]
    jaw=smooth((-dy+.10)/.40)*smooth((X-.12)/.25)*smooth((P[:,1]-J['neck_01'][1]-.20)/.65); D_[:,0]-=sg*X*.050*jaw*smooth((P[:,2]-ex_[2]+1.05)/.5)*k
    return P+D_
Y=face_forms(Y); N=normals(Y,quads)
# 首: 一本の筒に見えないよう、細くくびれさせ、耳の後ろから鎖骨のあいだへ下りる筋と、のどもとのくぼみを付ける（実寸 m で考える）
ym_,zm_,xm_=(Y+OFF)[:,1]*SC,Y[:,2]*SC,Y[:,0]*SC; wn_=smooth((ym_-1.300)/.036)*smooth((1.408-ym_)/.030)*smooth((.092-zm_)/.022)*(np.abs(xm_)<.075); Y[:,0]*=1-.125*wn_
P_=np.column_stack([np.abs(Y[:,0])*SC,ym_,zm_]); a_=np.array([.0085,1.293,.060]); b_=np.array([.0385,1.398,.010]); d_,t_=seg(P_,a_,b_); lm_=np.where(P_[:,0]<a_[0]+(b_[0]-a_[0])*t_,1.,0.); fd_=smooth(t_/.05)*smooth((1.-t_)/.30)*(zm_>-.01)
h_=.0021*np.exp(-(d_/.0080)**2)-.0011*np.exp(-((d_-.0165)/.0075)**2)*lm_*smooth((.45-t_)/.35); pit_=-.0034*np.exp(-(((P_[:,0])/.0085)**2+((ym_-1.2905)/.0085)**2))*(zm_>.03); Y+=N*((h_*fd_+pit_)/SC)[:,None]; N=normals(Y,quads)
# 唇: ほほえみの形で上下の唇のすき間を正面から測り（奥行き図）、寄せて閉じる（口角に暗いすき間を残さない）
from scipy.ndimage import maximum_filter1d,gaussian_filter1d,label
ML=x[lips].mean(0) if 'lips' in dir() else np.array([0,cy-.48,0])
def mouth_gap(Yt,e=.002):
    qs=quads[(np.abs(Yt[quads].mean(1)[:,0])<.36)&(np.abs(Yt[quads].mean(1)[:,1]-ML[1])<.18)&(Yt[quads].mean(1)[:,2]>eyes['l'][0][2]-.2)]; nx,ny=360,170; x0_,y0_=-.36,ML[1]-.17; Z=np.full((nx,ny),-9.)
    for t in np.vstack([qs[:,[0,1,2]],qs[:,[0,2,3]]]):
        A,B,C=Yt[t]; ar=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])
        if abs(ar)<1e-9: continue
        lo=np.minimum(np.minimum(A,B),C); hi=np.maximum(np.maximum(A,B),C); i0,i1=int(np.ceil((lo[0]-x0_)/e)),int((hi[0]-x0_)/e); j0,j1=int(np.ceil((lo[1]-y0_)/e)),int((hi[1]-y0_)/e)
        if i1<i0 or j1<j0 or i0<0 or j0<0 or i1>=nx or j1>=ny: continue
        gx,gy=np.meshgrid(x0_+np.arange(i0,i1+1)*e,y0_+np.arange(j0,j1+1)*e,indexing='ij'); u=((gx-A[0])*(C[1]-A[1])-(gy-A[1])*(C[0]-A[0]))/ar; v=((B[0]-A[0])*(gy-A[1])-(B[1]-A[1])*(gx-A[0]))/ar; ok=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6); z_=A[2]+u*(B[2]-A[2])+v*(C[2]-A[2]); W=Z[i0:i1+1,j0:j1+1]; W[ok]=np.maximum(W[ok],z_[ok])
    lb,n_=label(Z<maximum_filter1d(Z,25,axis=1)-.15); ed=set(np.r_[lb[:3].ravel(),lb[-3:].ravel(),lb[:,:6].ravel(),lb[:,-6:].ravel()]); return Z,np.isin(lb,[k for k in range(1,n_+1) if k not in ed]),x0_,y0_,e
for it_ in range(6):
    Z,h_,x0_,y0_,e=mouth_gap(Y+(S@MO['smile'])*.58); cnt=h_.sum(1)*e; xs=x0_+np.arange(len(cnt))*e; has=np.where(cnt>0)[0]
    if len(has)<3: break
    yc=(h_*(y0_+np.arange(h_.shape[1])*e)[None]).sum(1)/np.maximum(h_.sum(1),1); line=np.interp(xs,xs[has],yc[has]); line=gaussian_filter1d(line,2,mode='nearest'); gp=gaussian_filter1d(maximum_filter1d(cnt,5),2.5); print('lip gap mm',it_,'max %.2f'%(cnt.max()*100),'x %.2f..%.2f'%(xs[has[0]],xs[has[-1]]))
    Yt=Y+(S@MO['smile'])*.58; dl=Yt[:,1]-np.interp(Yt[:,0],xs,line); gap=np.interp(Yt[:,0],xs,gp,left=0,right=0); w_=np.exp(-(dl/.050)**2)*smooth((Yt[:,2]-eyes['l'][0][2]+.10)/.1)*(np.abs(Yt[:,0])<.35); Y[:,1]-=np.sign(dl)*gap*.56*w_
N=normals(Y,quads)
print('skin verts',len(Y),'quads',len(quads))
Ws=S@Wm
for s_ in 'lr': # ひじ: 上腕と前腕の受け渡しを広くなだらかに（狭いと曲げたとき人形の関節のような輪の折れ目が出る）。内側（曲がる側）ほど広く、ひじ頭は形を保つ
    iu,il=bones.index('upperarm_'+s_),bones.index('lowerarm_'+s_); E_=J['lowerarm_'+s_]; d1=E_-J['upperarm_'+s_]; d2=J['hand_'+s_]-E_; d1=d1/np.linalg.norm(d1); d2=d2/np.linalg.norm(d2); d_=d1+d2; d_/=np.linalg.norm(d_); t_=(Y-E_)@d_; r_=(Y-E_)-d_*t_[:,None]; fw_=smooth((r_[:,2]/np.maximum(np.linalg.norm(r_,axis=1),1e-6)+.9)/1.8); tot=Ws[:,iu]+Ws[:,il]; ok=(np.abs(t_)<1.2)*(tot>.02)
    h_=.34+.26*fw_; r0=Ws[:,il]/np.maximum(tot,1e-9); r1=smooth((t_+h_*(.92-.10*fw_))/(2*h_)); print('ひじの受け渡し 元', [round(float(r0[(np.abs(t_-q)<.06)&(tot>.9)].mean()),2) for q in (-.6,-.4,-.2,0,.2,.4,.6)],'新',[round(float(r1[(np.abs(t_-q)<.06)&(tot>.9)].mean()),2) for q in (-.6,-.4,-.2,0,.2,.4,.6)])
    Ws[:,il]=np.where(ok,tot*r1,Ws[:,il]); Ws[:,iu]=np.where(ok,tot*(1-r1),Ws[:,iu])
top=np.argsort(-Ws,1)[:,:4]; tw=np.take_along_axis(Ws,top,1); tw/=tw.sum(1,keepdims=True)
# --- まばたき: 眼球へめり込まないよう押し出す
morphs={k:S@m for k,m in MO.items()}
if 1: # 笑うと口の脇に出る深い折れ目を、動きの差分のほうをならして消す（唇と目のまわりは動かさない）
    import scipy.sparse as sp
    e_=np.vstack([quads[:,[0,1]],quads[:,[1,2]],quads[:,[2,3]],quads[:,[3,0]]]); Aq=sp.coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),shape=(len(Y),)*2).tocsr(); Aq.data[:]=1; dq=np.maximum(np.asarray(Aq.sum(1)).ravel(),1)
    M_=x[455]; X_=np.abs(Y[:,0]); wl=S@lip; ws=smooth((X_-.13)/.09)*smooth((.62-X_)/.16)*smooth((Y[:,1]-M_[1]+.36)/.12)*smooth((M_[1]+.30-Y[:,1])/.12)*(Y[:,2]>M_[2]-.95)*(1-smooth(wl/.35))
    wu=smooth((.17-X_)/.05)*smooth((Y[:,1]-M_[1]-.02)/.03)*smooth((M_[1]+.175-Y[:,1])/.05)*(Y[:,2]>M_[2]-.3)*(1-smooth(wl/.10)) # 上唇のすぐ上の細い段をならす
    for _ in range(14): Y=Y+(Aq@Y/dq[:,None]-Y)*(.55*wu)[:,None]
    for s in 'lr': # 目尻の皮膚の厚み: 斜めから見たとき、遠い側の白目が背景に直接触れず、目尻の皮膚が外側に細く回り込んで見えるようにする
        c,r=eyes[s]; D=Y-c; R_=np.linalg.norm(D,axis=1); a_=np.arctan2(D[:,0]*np.sign(c[0]),D[:,2]); w_=smooth((a_-.62)/.45)*smooth((2.3-a_)/.7)*smooth((R_/r-.99)/.03)*smooth((2.5-R_/r)/1.25)*np.exp(-(D[:,1]/(r*1.05))**2); Y=Y+D/R_[:,None]*(r*.115*w_)[:,None]
    for s in 'lr': # 下まぶたの縁の厚み: 縁の面を前へ少し倒し、正面からも濡れた細い棚が見えるようにする（虹彩がまぶたの線でいきなり切れて見えない）
        c,r=eyes[s]; Q=(Y-c)/r; X2=Q[:,0]*np.sign(c[0]); d_=np.linalg.norm(Q,axis=1); e0=-.505+.36*(X2-.3)**2; w_=smooth((d_-1.015)/.075)*(1-smooth((d_-1.17)/.55))*np.exp(-((Q[:,1]-e0)/.24)**2)*(Q[:,1]<-.02)*smooth((X2+.72)/.30)*smooth((.98-X2)/.30)*(Q[:,2]>0); Y[:,1]-=r*.062*w_
    def low_t(x): d=(x-.3)*np.where(x>.3,1.15,1.); return -.52+.30*d**2+.34*d**4 # 下まぶたの縁の理想の線: いちばん低い所は中央より目尻寄り。両端へ向けて眼球の丸みに沿って上がる（水平な直線に見えない）
    def low_arc(P,tgt,N_,rep=4): # 下まぶたの縁を測り、理想の線まで眼球の上をすべらせる。下へいくほど動きを弱めて頬へなじませる
        P=P.copy()
        for s in 'lr':
            c,r=eyes[s]; sg=np.sign(c[0]); xs_=np.linspace(-.50,1.04,60)
            for it in range(rep):
                Q=(P-c)/r; X2=Q[:,0]*sg; R_=np.linalg.norm(Q,axis=1); q0=(Y0_-c)/r; r0=np.linalg.norm(q0,axis=1); rim_=np.where((r0<1.17)&(r0>.985)&(q0[:,2]>.25)&(q0[:,1]<-.02)&(q0[:,1]>-.75)&(N_[:,2]>.24))[0]; yr=np.full(len(xs_),np.nan)
                for k,a in enumerate(xs_):
                    w_=rim_[np.abs(X2[rim_]-a)<.045]
                    if len(w_): yr[k]=Q[w_,1].max()
                ok=~np.isnan(yr); yr=np.interp(xs_,xs_[ok],yr[ok])
                for _ in range(4): yr[1:-1]=(yr[:-2]+yr[1:-1]*2+yr[2:])/4
                dl=(tgt(xs_)-yr)*smooth((xs_+.60)/.42)*smooth((1.06-xs_)/.10)
                for _ in range(3): dl[1:-1]=(dl[:-2]+dl[1:-1]*2+dl[2:])/4
                if s=='l' and it in(0,rep-1): print('下縁',it,' '.join('%.2f:%.2f>%.2f'%(a,b,d_) for a,b,d_ in zip(xs_[::6],yr[::6],tgt(xs_)[::6])))
                q_=np.clip(X2,xs_[0],xs_[-1]); y_=np.interp(q_,xs_,yr); W_=smooth(1-np.maximum(y_-Q[:,1],0)/.50)*(Q[:,1]<=y_+.05)*(R_<1.9)*(Q[:,2]>0)*np.exp(-((X2-q_)/.12)**2); el=np.arctan2(Q[:,1],np.hypot(Q[:,0],Q[:,2]))+np.interp(q_,xs_,dl)*W_/np.sqrt(np.maximum(1.10-y_**2,.2)); hp=np.hypot(Q[:,0],Q[:,2]); k_=np.where(hp>1e-6,R_*np.cos(el)/np.maximum(hp,1e-6),1.); on=W_>.004; P[on]=(np.column_stack([Q[:,0]*k_,R_*np.sin(el),Q[:,2]*k_])*r+c)[on]
        return P
    def ends(Dv,k=.65,n=30): # 目頭と目尻: 動かした量だけを、まわりの皮膚となじませる（縁の端に折れ目を作らない）
        w=np.zeros(len(Y0_))
        for s in 'lr': c,r=eyes[s]; Q=(Y0_-c)/r; X2=Q[:,0]*np.sign(c[0]); w=np.maximum(w,smooth((2.2-np.linalg.norm(Q,axis=1))/.6)*smooth((Q[:,2]+.1)/.3)*smooth((.30-Q[:,1])/.25)*smooth((Q[:,1]+1.5)/.5)*np.maximum(smooth((-.20-X2)/.22),smooth((X2-.66)/.20)))
        for _ in range(n): Dv=Dv+(Aq@Dv/dq[:,None]-Dv)*(k*w)[:,None]
        return Dv
    Y0_=Y; Y=Y0_+ends(low_arc(Y,low_t,normals(Y,quads))-Y0_)
    for s in 'lr': # 目尻は眼球の丸みに沿って奥へ入りすぎていた: 前へだけ出す（正面の形は変えず、斜め顔で遠い側の目尻が眼球の陰に隠れて、白目の横に髪が直接見えるのを防ぐ）
        c,r=eyes[s]; Q=(Y-c)/r; X2=Q[:,0]*np.sign(c[0]); Y[:,2]+=r*.20*np.exp(-((X2-1.12)/np.where(X2<1.12,.20,.34))**2)*np.exp(-((Q[:,1]+.06)/.42)**2)*(np.linalg.norm(Q,axis=1)<1.9)*smooth((Q[:,2]+.45)/.5)
    wc_=np.zeros(len(Y))
    for s in 'lr': c,r=eyes[s]; Q=(Y-c)/r; X2=Q[:,0]*np.sign(c[0]); wc_=np.maximum(wc_,np.exp(-((X2-1.02)/.13)**4)*np.exp(-((Q[:,1]+.16)/.15)**4)*(Q[:,2]>-.1)) # 目尻の下まぶた側の小さな段をならす
    for _ in range(14): Y=Y+(Aq@Y/dq[:,None]-Y)*(.55*wc_)[:,None]
    Y0_=Y
    def under(y0,wd): # 下まぶたの外寄りのすぐ下（斜め顔で、遠い側の輪郭になる所）
        w=np.zeros(len(Y))
        for s in 'lr': c,r=eyes[s]; Q=(Y-c)/r; X2=Q[:,0]*np.sign(c[0]); w=np.maximum(w,np.exp(-((Q[:,1]-y0)/wd)**2)*smooth((X2-.10)/.75)*smooth((2.3-X2)/.9)*smooth((np.linalg.norm(Q,axis=1)-1.10)/.26)*(Q[:,2]>-.5)*r)
        return w
    Y+=np.column_stack([np.sign(Y[:,0])*.70,np.zeros(len(Y)),np.full(len(Y),.71)])*sum(under(y_,.17)*k_ for y_,k_ in zip((-0.7,-0.9,-1.1,-1.3,-1.5,-1.75),(0.0182,0.0179,0.0543,0.0394,-0.0147,-0.0256)))[:,None] # 盛る量は、斜め36〜50度・笑顔0〜1の輪郭がいちばんなめらかになるよう数値で求めた。 斜め顔の輪郭: 目の下のくぼみを、斜め前へだけ浅く埋める（まぶたの表と裏の間隔は変えない）
    N=normals(Y,quads)
    wn=np.zeros(len(Y)) # 目の下から頬: 面の向きだけを、まわりから張った膜のように広くならす（目頭から斜めに落ちる溝と、その下のふくらみの照りを消し、頬まで一つの丸い面に見せる）
    for s in 'lr': c,r=eyes[s]; X2=(Y[:,0]-c[0])*np.sign(c[0])/r; Y2=(Y[:,1]-c[1])/r; wn=np.maximum(wn,smooth((X2+1.35)/.45)*smooth((1.75-X2)/.5)*smooth((-.72-Y2)/.22)*smooth((Y2+2.6)/.6)*smooth((np.abs(Y[:,0])/r-.88-.35*smooth((-1.1-Y2)/.4))/.30)*(Y[:,2]>c[2]-.6*r))
    for _ in range(260): N=N+(Aq@N/dq[:,None]-N)*(.80*wn)[:,None]
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
    we=np.zeros(len(Y)) # 目尻の外の小じわも同じ方法でならす
    for s in 'lr': c,r=eyes[s]; X2=(Y[:,0]-c[0])*np.sign(c[0]); we=np.maximum(we,smooth((X2/r-.78)/.18)*smooth((2.3-X2/r)/.5)*smooth((1.1-np.abs(Y[:,1]-c[1])/r)/.4)*smooth((np.linalg.norm(Y-c,axis=1)/r-1.04)/.14))
    for s in 'lr': c,r=eyes[s]; X2=(Y[:,0]-c[0])*np.sign(c[0])/r; Y2=(Y[:,1]-c[1])/r; we=np.maximum(we,.9*smooth((X2+1.6)/.4)*smooth((1.7-X2)/.4)*smooth((-.62-Y2)/.22)*smooth((Y2+2.3)/.5)*(Y[:,2]>c[2]-.6*r)) # 笑ったときの下まぶたの下: 袋のような段にせず、頬へなだらかにつなぐ
    for _ in range(90): morphs['smile']+=(Aq@morphs['smile']/dq[:,None]-morphs['smile'])*(.7*np.maximum(ws,we))[:,None]
# 笑うと頬の肉が持ち上がって丸くなる（目が笑って見える決め手）: 頬骨の下の前面を、外と上へふくらませる
for s in 'lr':
    c,r=eyes[s]; my=x[455][1]; P0=np.array([c[0]*1.22,my+.56*(c[1]-my),0.]); q_=np.exp(-(((Y[:,0]-P0[0])/.20)**2+((Y[:,1]-P0[1])/.145)**2))*(Y[:,2]>x[455][2]-.75)*(1-smooth(S@lip/.2)); near=smooth((np.linalg.norm(Y-c,axis=1)/r-1.10)/1.1); morphs['smile']+=(N*.060+np.array([0,.036,0]))*(q_*near)[:,None]
for s in 'lr': # 笑っても下まぶたは一直線にならず、眼球の丸みに沿った浅い弧を保つ
    c,r=eyes[s]; Q=(Y-c)/r; X2=Q[:,0]*np.sign(c[0]); w_=np.exp(-((X2-.20)/.66)**4)*smooth((1.75-np.linalg.norm(Q,axis=1))/.6)*(Q[:,2]>0)*smooth((.05-Q[:,1])/.25); morphs['smile'][:,1]*=1-.42*w_; Y2=Q[:,1]; morphs['smile']+=N*((.015*np.exp(-((Y2+.70)/np.where(Y2>-.70,.15,.40))**2))*np.exp(-((X2+.02)/.62)**4)*(Q[:,2]>0))[:,None] # 目が笑うときの、下まぶたのすぐ下のふっくらした丸み
morphs['smile']+=np.column_stack([np.sign(Y[:,0])*.70,np.zeros(len(Y)),np.full(len(Y),.71)])*sum(under(y_,.17)*k_ for y_,k_ in zip((-0.7,-0.9,-1.1,-1.3,-1.5,-1.75),(0.0013,0.025,0.0078,0.0041,-0.0201,-0.0154)))[:,None] # 笑ったときも、まぶたの下に段を作らない
for s in 'lr': # 笑っても、下まぶたの目尻側はあまり上がらない（いっしょに持ち上げると、虹彩の下から目尻まで一直線に切れた形になる）。頬の持ち上がりとのつなぎは、広くなだらかに
    c,r=eyes[s]; Q=(Y-c)/r; d_=np.linalg.norm(Q,axis=1); az_=np.arctan2(Q[:,0]*np.sign(c[0]),Q[:,2]); morphs['smile']*=(1-.62*smooth((az_-.66)/.54)*smooth((2.35-az_)/.8)*smooth((Q[:,1]+2.6)/2.2)*smooth((.75-Q[:,1])/.5)*smooth((3.6-d_)/1.2))[:,None]
    ws_=smooth((az_-.45)/.4)*smooth((2.4-az_)/.6)*smooth((d_-1.30)/.35)*smooth((3.6-d_)/1.)*smooth((-.35-Q[:,1])/.4)
    for _ in range(60): morphs['smile']+=(Aq@morphs['smile']/dq[:,None]-morphs['smile'])*(.7*ws_)[:,None]
# 笑ったときの下まぶた: 弧の形のまま少し持ち上げる（平らに切れて瞳にかからない）
for s in 'lr': c,r=eyes[s]; Q=(Y-c)/r; morphs['smile']*=(1-.52*smooth((2.3-np.linalg.norm(Q,axis=1))/1.0)*smooth((.35-Q[:,1])/.45)*smooth((Q[:,2]+.2)/.4))[:,None]
Y0_=Y; morphs['smile']=ends(low_arc(Y+ends(morphs['smile']),lambda x:low_t(x)+.085*np.exp(-((x-.10)/1.25)**2),N)-Y,n=24)
# 閉じた目: 上まぶたの縁を下まぶたの縁へぴったり合わせる（元の変形のままだと鼻側にすき間が残り、目尻では縁を通り越して段になる）
for s in 'lr':
    c,r=eyes[s]; sg=np.sign(c[0]); D=Y-c; R_=np.linalg.norm(D,axis=1); az_=np.arctan2(D[:,0]*sg,D[:,2]); hz=np.hypot(D[:,0],D[:,2]); el_=np.arctan2(D[:,1],hz)
    fr=(D[:,2]>r*.30)&(N[:,2]>.24); up1=np.where(fr&(R_<r*1.30)&(D[:,1]>-.012))[0]; lo1=np.where(fr&(R_<r*1.16)&(D[:,1]<-.012))[0]; as_=np.linspace(-1.0,1.35,100); eu=[];el1=[];elb=[];eub=[];ak=[]
    def el_of(i,k): P=Y[i]+morphs[k][i]-c; return np.arctan2(P[1],np.hypot(P[0],P[2]))
    for a in as_:
        u_=up1[np.abs(az_[up1]-a)<.05]; l_=lo1[np.abs(az_[lo1]-a)<.05]
        if len(u_)==0 or len(l_)==0: continue
        i=u_[np.argmin(D[u_,1])]; j=l_[np.argmax(D[l_,1])]
        if D[i,1]-D[j,1]<.012: continue
        ak.append(a); eu.append(el_[i]); el1.append(el_[j]); eub.append(el_of(i,'blink')); elb.append(el_of(j,'blink'))
    ak,eu,el1=map(np.array,(ak,eu,el1)); Pb=Y+morphs['blink']-c; eb_=np.arctan2(Pb[:,1],np.hypot(Pb[:,0],Pb[:,2])); em0=np.interp(az_,ak,(eu+el1)/2); ring=(R_>r*.985)&(R_<r*1.22)&(D[:,2]>r*.25)&(np.linalg.norm(Pb,axis=1)>r*.985); eub=[];elb=[] # 縁の厚みまで含めて、閉じたときに実際に見える上の端と下の端を測る
    for a in ak:
        w_=ring&(np.abs(az_-a)<.055); u_=w_&(el_>em0); l_=w_&(el_<em0); eub.append(eb_[u_].min()); elb.append(eb_[l_].max())
    eub,elb=map(np.array,(eub,elb)); print('まぶた',s,'幅 %.2f..%.2f'%(ak[0],ak[-1]),'閉じ残り',np.round((eub-elb)[::8],3))
    tq=2*(ak-ak[0])/(ak[-1]-ak[0])-1; bs_=elb[0]+(elb[-1]-elb[0])*(tq+1)/2; dp_=(bs_-elb)[np.abs(tq)<.35].mean(); tg=np.maximum(bs_-dp_*1.06*(1-np.abs(tq)**2.1),elb-.02) # 閉じた線は、下まぶたの縁の折れた形ではなく、眼球に沿って下へふくらむ一つの弧にする
    print('  弧',np.round(elb[::8],2),np.round(tg[::8],2))
    dl=tg-elb
    for _ in range(6): dl[1:-1]=(dl[:-2]+dl[1:-1]*2+dl[2:])/4
    de=tg-.022-eub
    for _ in range(6): de[1:-1]=(de[:-2]+de[1:-1]*2+de[2:])/4
    q_=np.clip(az_,ak[0],ak[-1]); dv=np.interp(q_,ak,de); eu_=np.interp(q_,ak,eu); em_=np.interp(q_,ak,(eu+el1)/2); h_=el_-eu_
    W_l=smooth(1-np.maximum(h_,0)/.36)*(el_>em_)*(R_<r*1.9)*(D[:,2]>0)*np.exp(-((az_-q_)/.16)**2); P=Y+morphs['blink']-c; ep=np.arctan2(P[:,1],np.hypot(P[:,0],P[:,2])); dd=dv*W_l; hp=np.hypot(P[:,0],P[:,2]); rp=np.linalg.norm(P,axis=1); e2=ep+dd; k_=np.where(hp>1e-6,rp*np.cos(e2)/np.maximum(hp,1e-6),1.); P2=np.column_stack([P[:,0]*k_,rp*np.sin(e2),P[:,2]*k_]); on=W_l>.004; morphs['blink'][on]=(P2+c-Y)[on]
    hl_=np.interp(q_,ak,el1)-el_; W_2=smooth(1-np.maximum(hl_,0)/.42)*(el_<=em_)*(R_<r*1.9)*(D[:,2]>0)*np.exp(-((az_-q_)/.16)**2); P=Y+morphs['blink']-c; ep=np.arctan2(P[:,1],np.hypot(P[:,0],P[:,2])); hp=np.hypot(P[:,0],P[:,2]); rp=np.linalg.norm(P,axis=1); e2=ep+np.interp(q_,ak,dl)*W_2; k_=np.where(hp>1e-6,rp*np.cos(e2)/np.maximum(hp,1e-6),1.); P2=np.column_stack([P[:,0]*k_,rp*np.sin(e2),P[:,2]*k_]); on=W_2>.004; morphs['blink'][on]=(P2+c-Y)[on] # 下まぶたの縁も同じ弧まで寄せる
lidw=np.zeros(len(Y))
for s in 'lr':
    c,r=eyes[s]; near=np.linalg.norm(Y-c,axis=1)<r*2.2
    for k in ('blink','smile','brow'):
        P=Y[near]+morphs[k][near]; d=P-c; L=np.linalg.norm(d,axis=1); rr=r*1.045; bad=(L<rr)&(np.linalg.norm(Y[near]-c,axis=1)>r*.98); P[bad]=c+d[bad]/L[bad,None]*rr; idx=np.where(near)[0]; morphs[k][idx]=P-Y[idx]
    d=np.linalg.norm(Y-c,axis=1); lidw=np.maximum(lidw,(1-smooth((d/r-1.15)/.35))*(Y[:,2]>c[2]-r*.2))
# --- 化粧マスク
E=x[455]; m=np.zeros((len(Y),4)); m[:,0]=S@lip
def ga(p,s): d=(Y-np.asarray(p))/np.asarray(s); return np.exp(-(d*d).sum(1))
ex=eyes['l'][0]; r=eyes['l'][1]; tip=max((i for i in np.unique(q) if abs(x[i,0])<1e-3 and cy-.7<x[i,1]<cy),key=lambda i:x[i,2]); NT=x[tip]
for s in (1,-1): m[:,1]+=ga([s*(ex[0]+.12),cy-.40,ex[2]+.10],[.24,.17,.34])
m[:,1]+=.55*ga(NT,[.10,.09,.12])+.25*ga([0,x[492,1]-.17,1.25],[.12,.08,.2])
up_=smooth((Y[:,1]-cy)/.05)
for s in 'lr':
    c,r=eyes[s]; d=np.linalg.norm((Y-c)/[1.15,.95,1],axis=1)/r; m[:,2]+=np.exp(-((d-1.10)/.16)**2)*(.35+.65*smooth((Y[:,1]-c[1])/r/.60+.5))*smooth(((Y-c)@FW[s]/r-.05)/.55)
ear=S@np.isin(np.arange(len(x)),np.unique(q[(abs(fc[:,0])>.62)&(abs(fc[:,1]-(cy-.12))<.45)&(fc[:,2]<.75)&(fc[:,2]>.0)])).astype(float); m[:,3]=np.clip(ear+ga(NT-[0,.05,.05],[.16,.10,.12])*.6,0,1)
NLc=np.full((len(Y),3),-3.); NLc[:,2]=-1 # 爪の座標（縦・横・甲の側を向く度合い）。形と色は実行時に描く
# 手: 指先と関節の血色、爪（うすい桃色のつや）
for sd_ in 'lr':
    h_=J['hand_'+sd_]; dn=np.cross(J['index_01_'+sd_]-h_,J['pinky_01_'+sd_]-h_); dn/=np.linalg.norm(dn); near_=np.where(np.linalg.norm(Y-J['middle_01_'+sd_],axis=1)<1.7)[0]
    if (N[near_]@dn*((Y[near_]-J['middle_01_'+sd_])@dn)).mean()<0: dn=-dn
    kn=J['middle_01_'+sd_]; side_=1 if J['middle_03_'+sd_]@dn<J['middle_01_'+sd_]@dn else -1; dn=dn*side_ # 甲の側 = 指が曲がる反対
    for f_ in ('thumb','index','middle','ring','pinky'):
        T_=Jt[f'{f_}_03_{sd_}']; B_=J[f'{f_}_03_{sd_}']; d_=(T_-B_)/np.linalg.norm(T_-B_); nl_=dn-d_*(dn@d_); nl_/=np.linalg.norm(nl_)
        if f_=='thumb': s2_=np.cross(d_,nl_); nl_=nl_*.55+s2_*.84*(1 if s2_@(J['index_01_'+sd_]-T_)<0 else -1); nl_/=np.linalg.norm(nl_)
        m[:,3]+=.75*ga(T_,[.09]*3)+.35*ga(J[f'{f_}_02_{sd_}']+nl_*.06,[.07]*3)+.30*ga(J[f'{f_}_01_{sd_}']+nl_*.09,[.10]*3)
        bx_=np.cross(d_,nl_); fi_=np.where((WF_[:,bones.index(f'{f_}_03_{sd_}')]>.4)&(np.linalg.norm(Y-T_,axis=1)<.32))[0]; q_=Y[fi_]-T_; tip_=(q_@d_).max(); hl_=.062 if f_!='pinky' else .052; hl_=.070 if f_=='thumb' else hl_; ce_=tip_-hl_*1.02; q_=q_-d_*ce_; hw_=np.abs(q_@bx_)[np.abs(q_@d_)<.03].max()*.80; NLc[fi_]=np.stack([np.clip(q_@d_/hl_,-3,3),np.clip(q_@bx_/hw_,-3,3),N[fi_]@nl_],1); print(f_,sd_,'爪の幅 %.1fmm 長さ %.1fmm'%(hw_*200,hl_*200))
m[:,3]=np.clip(m[:,3],0,1)
# --- まつげ（helperの根元列に沿って1本ずつ、反りのあるテーパー管）
def tube(path,rad,sides=4,phase=0):
    n=len(path); t=np.gradient(path,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-12; ref=np.array([.13,.21,.97]); a=np.cross(t,ref); a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9; b=np.cross(t,a)
    an=np.arange(sides)*2*np.pi/sides+phase; P=path[:,None]+(np.cos(an)[None,:,None]*a[:,None]+np.sin(an)[None,:,None]*b[:,None])*np.asarray(rad)[:,None,None]; Nn=(np.cos(an)[None,:,None]*a[:,None]+np.sin(an)[None,:,None]*b[:,None])
    i=np.arange((n-1)*sides).reshape(n-1,sides); j=np.roll(i,-1,1); f=np.stack([i,j,j+sides,i+sides],-1).reshape(-1,4); T=np.repeat(t[:,None],sides,1); return P.reshape(-1,3),Nn.reshape(-1,3),T.reshape(-1,3),f
tree=cKDTree(Y[Y[:,1]>cy-1]); hid=np.where(Y[:,1]>cy-1)[0]
HP=[];HN=[];HO=[];HR=[];HF=[];HM={k:[] for k in morphs};HK=[];nv=0
def add(path,rad,root_m,kind,sides=4,bl=None):
    global nv
    P,Nn,T,f=tube(path,rad,sides); HP.append(P);HN.append(T);HO.append(Nn);HR.append(np.repeat(np.broadcast_to(rad,len(path)),sides));HF.append(f+nv); n=len(path)
    for k in morphs:
        d=np.repeat(root_m[k][None],n,0)
        if k=='blink' and bl is not None: d=d+bl
        HM[k].append(np.repeat(d,sides,0))
    HK.append(np.column_stack([np.full(len(P),kind),np.repeat(np.linspace(0,1,n),sides)])); nv+=len(P)
def addv(path,rad,ii,kind,sides=5): # 縁に沿う線（根元ごとに別々の変形量を持つ）
    global nv
    P,Nn,T,f=tube(path,rad,sides); HP.append(P);HN.append(T);HO.append(Nn*0);HR.append(np.repeat(np.broadcast_to(rad,len(path)),sides));HF.append(f+nv)
    for k in morphs: HM[k].append(np.repeat(morphs[k][ii],sides,0))
    HK.append(np.column_stack([np.full(len(P),kind),np.zeros(len(P))])); nv+=len(P)
def lashes(s,upper):
    c,r=eyes[s]; k=f'helper-{s}-eyelashes-{2 if upper else 1}'; idx=np.unique(g[k]); L=x[idx]; d=np.linalg.norm(L-c,axis=1); X=L[:,0]*np.sign(c[0])
    # まぶた縁: 細分メッシュ上で眼球に最も近い縁の頂点を x ごとに拾う
    def edge(up_,dm):
        ne=np.where((np.linalg.norm(Y-c,axis=1)<r*dm)&(Y[:,2]>c[2]+r*.30)&(N[:,2]>.24)&((Y[:,1]>c[1]-.012) if up_ else (Y[:,1]<c[1]-.012)))[0]; return ne,np.arctan2((Y[ne,0]-c[0])*np.sign(c[0]),Y[ne,2]-c[2])
    G_=[]; e1_,e0_=edge(True,1.30),edge(False,1.16) # 目の開き（上の縁と下の縁の高さの差）が無くなる所が目頭と目尻。まつ毛はその内側だけに生える
    for a in np.linspace(-1.1,1.25,95):
        u_=np.abs(e1_[1]-a)<.05; l_=np.abs(e0_[1]-a)<.05
        if u_.any() and l_.any(): G_.append((a,Y[e1_[0][u_],1].min()-Y[e0_[0][l_],1].max()))
    G_=np.array(G_); op=G_[G_[:,1]>.032,0]; a0_,a1_=op.min(),op.max(); print('lid',s,upper,'canthus %.2f..%.2f'%(a0_,a1_))
    near,ang=edge(upper,1.30 if upper else 1.16); bins=np.linspace(a0_+.05,a1_+.035,26) if upper else np.linspace(a0_+.10,a1_,26); rim=[]
    for a in bins:
        sel=near[np.abs(ang-a)<.05]
        if len(sel)==0: continue
        i=sel[np.argmin(np.abs(Y[sel,1]-c[1]))] ; rim.append((a,i))
    A=np.array([a for a,_ in rim]); R=np.array([Y[i] for _,i in rim]); 
    if s=='l': SM_=np.array([morphs['smile'][i] for _,i in rim]); print('縁',upper,' '.join('%.2f:%.2f/%.2f/%.2f'%(abs(q[0]-c[0])/r*np.sign((q[0]-c[0])*np.sign(c[0])),(q[1]-c[1])/r,(q[1]+.6*m[1]-c[1])/r,(q[1]+m[1]-c[1])/r) for q,m in zip(R,SM_)))
    from numpy import interp
    for _ in range(2): R[1:-1]=(R[:-2]+R[1:-1]*2+R[2:])/4
    # 縁のきわの細い影の線（アイライン）
    rI=np.array([i for _,i in rim]); m_=44; tt=np.linspace(0,1,m_); src=np.linspace(0,1,len(R)); C_=np.column_stack([np.interp(tt,src,R[:,k]) for k in range(3)])
    for _ in range(2): C_[1:-1]=(C_[:-2]+C_[1:-1]*2+C_[2:])/4
    o_=(C_-c)/np.linalg.norm(C_-c,axis=1,keepdims=True); addv(C_+o_*.0015*r,r*np.interp(tt,[0,.12,.5,.88,1],[.003,.018,.034,.044,.010] if upper else [.0005,.001,.0016,.0003,.0002]),rI[np.round(tt*(len(rI)-1)).astype(int)],0 if upper else .3)
    # まばたき: まつげは根元をまぶたの縁につけたまま、眼球の中心のまわりに縁と一緒に回す（高さだけ縮めると目尻で団子になる）
    MB=np.array([morphs['blink'][i] for i in rI])
    for _ in range(6): MB[1:-1]=(MB[:-2]+MB[1:-1]*2+MB[2:])/4
    def spin(V,p,a):
        mb=np.array([interp(a,A,MB[:,k]) for k in range(3)]); e0=np.arctan2(p[1]-c[1],p[2]-c[2]); e1=np.arctan2(p[1]+mb[1]-c[1],p[2]+mb[2]-c[2]); th=e0-e1; rl=V-p; cs,sn=np.cos(th*.92),np.sin(th*.92)
        return np.column_stack([rl[:,0],rl[:,1]*cs-rl[:,2]*sn,rl[:,1]*sn+rl[:,2]*cs])-rl
    n=104 if upper else 34; cl=[] # 3〜5本ずつ毛先が寄った小さな束に分ける（等間隔に真上へ並ぶと、くしの歯に見える）
    while len(cl)<n+6: m=int(rng.integers(6,9) if upper else rng.integers(3,6)); g_=rng.normal(0,.07); w_=rng.uniform(.86,1.14); cl+=[(q-(m-1)/2,m,g_,w_) for q in range(m)]
    for j in range(n):
        q_,m__,g_,w_=cl[j]; t=(j+.5)/n; a=A[0]+(A[-1]-A[0])*t+rng.normal(0,.014 if upper else .02); p=np.array([interp(a,A,R[:,k]) for k in range(3)]); i=rim[int(np.argmin(np.abs(A-a)))][1]
        out=(p-c)/np.linalg.norm(p-c); side=np.array([np.sign(c[0]),0,0]); fan=(t-.27)*1.75+g_+rng.normal(0,.05)
        ln=r*((.225+.235*np.sin(np.pi*min(1,t*.62+.22))*(.52+.46*t)) if upper else .070+.045*t)*w_*(1-.40*abs(q_)/(m__/2)*rng.uniform(.6,1.))*rng.uniform(.88,1.06)*(smooth(t/.22)*.62+.38)*(1-.45*smooth((t-.90)/.10))*(1 if upper else smooth((t-.18)/.25)*(1-.55*smooth((t-.74)/.2))); uy=1 if upper else -1
        if ln<r*.02 or (not upper and t>.70): continue # 目尻側の下まつ毛は、正面から白目に重なって落書きに見えるので生やさない
        dt_=q_*(A[-1]-A[0])/n*r*(1.05 if upper else .7)/ln; clump=-dt_*1.0; s_=np.linspace(0,1,7)[:,None]; up2=np.array([0,uy,0]); fwd=np.array([0,0,1.])
        tk_=0 if upper else smooth((t-.5)/.4); d0=fwd*(.98 if upper else .62-.44*tk_)+out*.55+side*fan*.50+up2*(-.10 if upper else .18+.62*tk_); d0/=np.linalg.norm(d0)
        path=p+out*.0010+d0*ln*s_*(1-.36*s_**2)+up2*ln*((.54+rng.normal(0,.04)) if upper else .42)*s_**2.3+side*(fan*.52+clump)*ln*s_**1.8
        path+=rng.normal(0,.0014,3)*s_**2; rad=(.0027 if upper else .0011)*rng.uniform(.75,1.1)*(1-np.linspace(0,1,7)**1.05*.94)
        rel=path-path[0]; bl=np.zeros((7,3))
        if upper: bl=spin(path,p,a)
        add(path,rad,{k:morphs[k][i] for k in morphs},(0 if upper else .3)+.08*((j*.6180339)%1),4,bl)
for s in 'lr': lashes(s,True); lashes(s,False)
nl=nv
# --- 眉（毛流れのある1本ずつの立体毛。遠い側の眉が回り込んで見えるよう面に沿わせる）
from scipy.interpolate import interp1d
BY=np.array([.226,.244,.258,.260,.234,.180])
def brow(s):
    c,r=eyes[s]; sg=np.sign(c[0]); bx=np.array([.115,.20,.30,.39,.47,.540]); by=BY; wd=np.array([.017,.025,.025,.021,.014,.005])
    kx=np.linspace(0,1,6); fx=interp1d(kx,bx,'cubic'); fy=interp1d(kx,by,'cubic'); fw=interp1d(kx,wd,'linear'); T2=cKDTree(Y[hid][:,:2]); front=Y[hid][:,2]>c[2]-.55; H=hid[front]; T2=cKDTree(Y[H][:,:2])
    def surf(px,py):
        d,i=T2.query(np.column_stack([px,py]),k=6); w=1/(d+1e-3); w/=w.sum(1,keepdims=True); ii=H[i]; return (Y[ii]*w[...,None]).sum(1),(N[ii]*w[...,None]).sum(1),ii[:,0]
    n=430
    for j in range(n):
        t=rng.beta(1.25,1.10)*.985
        if rng.random()>.22+.78*min(1,t/.24): continue
        hd_=min(1,.55+t/.30); v=rng.uniform(-1,1); w=float(fw(t)); X=float(fx(t)); Yy=float(fy(t))+v*w; tx=float(fx(min(1,t+.02))-fx(max(0,t-.02))); ty=float(fy(min(1,t+.02))-fy(max(0,t-.02))); al=np.arctan2(ty,tx)
        lift=(.95*(1-t)**2.2+.08)-v*.32*(1-t*.5); a=al+lift*(.9 if v<.4 else .55); ln=rng.uniform(.058,.092)*(1-.40*t); m_=5
        S_=np.linspace(0,1,m_); aa=a-(a-al)*S_*.65; px=X+np.concatenate([[0],np.cumsum(np.cos(aa[:-1]))])*ln/(m_-1); py=Yy+np.concatenate([[0],np.cumsum(np.sin(aa[:-1]))])*ln/(m_-1)
        P,Nn,ii=surf(c[0]*0+sg*px*1.0+0,cy+py); lift_=(.004+.012*np.sin(np.pi*S_*.6)*rng.uniform(.6,1.2))*(1-.72*t); path=P+Nn*lift_[:,None]; rad=.00125*hd_*rng.uniform(.65,1.15)*(1-S_**2*.88)
        add(path,rad,{k:morphs[k][ii[0]] for k in morphs},1,3)
for s in 'lr': brow(s)
bm=np.zeros(len(Y)) # 眉の下のやわらかな影
for s in 'lr':
    c,r=eyes[s]; sg=np.sign(c[0]); bx=np.array([.115,.20,.30,.40,.49,.575]); by=BY; X_=np.linspace(.135,.535,60); Y_=interp1d(bx,by,'cubic',fill_value='extrapolate')(X_)+cy; dd=np.sqrt(((Y[:,0]*sg)[:,None]-X_[None])**2+(Y[:,1][:,None]-Y_[None])**2); tb_=np.linspace(0,1,60); wd_=np.interp(tb_,[0,.22,.45,.72,1],[.0165,.0235,.0220,.0150,.0075]); am_=np.interp(tb_,[0,.12,.32,.62,.86,1],[.18,.50,.86,.80,.56,.16]); bm=np.maximum(bm,(am_[None]*np.exp(-(dd/wd_[None])**2)).max(1)*(Y[:,2]>c[2]-.5)) # 眉頭は淡く広く、眉山で濃く、眉尻へ細く消える
print('lash verts',nl,'brow verts',nv-nl)
hair=dict(p=np.vstack(HP),t=np.vstack(HN),o=np.column_stack([np.vstack(HO),np.concatenate(HR)/.0030]),f=np.vstack(HF),k=np.vstack(HK),m={k:np.vstack(v) for k,v in HM.items()})
def M(a): return (a+OFF)*SC
out=dict(Y=M(Y),N=N,quads=quads,ji=top,jw=tw,mask=np.clip(m,0,1),nail=NLc,browm=bm,lid=lidw,morph={k:v*SC for k,v in morphs.items()},fine=dict(p=M(hair['p']),t=hair['t'],o=hair['o'],f=hair['f'],k=hair['k'],m={k:v*SC for k,v in hair['m'].items()}),
 eyes={s:(M(c),r*SC) for s,(c,r) in eyes.items()},bones=bones,J={k:M(v) for k,v in J.items() if v is not None},Jt={k:M(v) for k,v in Jt.items() if v is not None},parent={b:rig[b]['parent'] for b in bones},
 base=M(x),baseN=normals(x,q),baseQ=q,baseW=Wm,tip=M(NT),helpers={k:np.unique(v) for k,v in g.items() if k.startswith('helper')},Hq={k:v for k,v in g.items() if k in('helper-hair','helper-skirt','helper-tights')})
pickle.dump(out,open('build/skin.pkl','wb')); print('eye',out['eyes'],'neck',out['J']['neck_01'],'head',out['J']['head'],'waist',out['J']['spine_01'],'H',out['Y'][:,1].max())
