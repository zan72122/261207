"""プリンセスの顔・体の造形（MakeHuman CC0 ターゲットの配合＋自作の彫刻）。単位は最後に m へ"""
from mh import *
def lr(k,w): return {f'l-{k}':w,f'r-{k}':w}
CFG={'universal-female-young-averagemuscle-averageweight':.55,'universal-female-young-averagemuscle-minweight':.45,'female-young-averagemuscle-averageweight-idealproportions':.55,
 'caucasian-female-young':.62,'asian-female-young':.38,'measure-waist-circ-decr':.35,'measure-shoulder-dist-decr':.25,
 'chin-width-decr':.72,'chin-bones-decr':.85,'chin-height-decr':.48,'chin-triangle':.22,'head-age-decr':.85,'head-oval':.62,'chin-jaw-drop-decr':.20,
 'nose-scale-horiz-decr':.45,'nose-base-down':.34,'nose-nostrils-angle-up':.30,'nose-hump-decr':.60,'nose-width2-decr':.20,'nose-scale-vert-decr':.80,'nose-trans-up':.20,'nose-point-width-decr':.18,'nose-nostrils-width-decr':.10,
 'mouth-angles-up':.25,'mouth-cupidsbow-incr':.30,'mouth-lowerlip-volume-incr':.0,'mouth-upperlip-volume-incr':.05,'mouth-trans-up':.42,'mouth-scale-horiz-decr':.40,'mouth-scale-vert-decr':.34,'mouth-laugh-lines-in':.10,
 'mouthSmileLeft':.30,'mouthSmileRight':.30,'cheekSquintLeft':.20,'cheekSquintRight':.20,
 **lr('eye-scale-incr',.80),**lr('eye-corner2-up',.40),**lr('eye-height1-incr',.56),**lr('eye-height2-incr',.88),**lr('eye-height3-incr',.66),**lr('eye-bag-decr',.55),**lr('eye-trans-down',.18),**lr('eye-eyefold-concave',.05),**lr('eye-trans-out',.0),
 **lr('cheek-volume-incr',.56),**lr('cheek-bones-decr',.25),**lr('cheek-inner-incr',.12),'eyebrows-trans-down':.30,'eyebrows-angle-down':.16,'eyebrows-trans-backward':.22,'forehead-nubian-incr':.08,'forehead-temple-decr':.35,'forehead-scale-vert-decr':.30,'head-scale-horiz-decr':.34,**lr('cheek-trans-up',.20),
 **lr('ear-scale-decr',.62),**lr('ear-wing-decr',.95),**lr('ear-lobe-decr',.80),**lr('ear-rot-backward',.35),**lr('ear-trans-backward',.45),'neck-scale-horiz-decr':.35,'neck-scale-depth-decr':.25,'neck-double-decr':.3}
EYE=1.50; NOSE=[.036,.025,.014]; CHIN=[.030,.040,.022]
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def eye_frame(x,g):
    o={}
    for s in 'lr':
        e=x[np.unique(g[f'helper-{s}-eye'])]; o[s]=((e.max(0)+e.min(0))/2,np.ptp(e,0)[0]/2)
    return o
def sculpt_w(x,c,r):
    d=x-c; dist=np.sqrt((d[:,0]/1.35)**2+d[:,1]**2+(d[:,2]/1.6)**2); w=1-smooth((dist-r*1.15)/(r*2.3)); s=np.sign(c[0]); return w*smooth((x[:,0]*s-.03)/.13)
def sculpt(x,g,E=EYE):
    """眼窩ごと拡大（眼球も同率）。眼球中心を基準に周囲を連続的に伸ばす"""
    y=x.copy(); ef=eye_frame(x,g); eyes={}
    for s in 'lr':
        c,r=ef[s]; w=sculpt_w(x,c,r); b_=np.array([0,0,-.62*r*(E-1)]); y+=((x-c)*(E-1)+b_)*w[:,None]; eyes[s]=(c+b_,r*E) # 前へ膨らまないよう、広げた分だけ眼球ごと奥へ
    return y,eyes
def build():
    v,g=load_base(); x=v.copy()
    for k,w in CFG.items(): x=x+w*target(k)
    y,eyes=sculpt(x,g); y=calm(y,g,eyes); y,eyes=wrap(y,eyes); return x,y,g,eyes
WRAP=.50; TURN={}
def wrap(y,eyes):
    """顔の前面を丸く巻く: 素体の目は正面を向きすぎ、目尻が目頭より前に出ていた（実際の人の顔では目尻は目頭より1cmほど奥）。まぶたは眼球の中心で外へ回し、密着をたもつ"""
    cy=eyes['l'][0][1]; X=np.abs(y[:,0]); w=smooth((y[:,2]-.10)/.80)*smooth((y[:,1]-cy+1.35)/.35); z=y.copy(); z[:,2]-=WRAP*X*X*w; ne={}
    for s in 'lr':
        c,r=eyes[s]; sg=np.sign(c[0]); th=np.arctan(2*WRAP*abs(c[0]))*sg; C=c-np.array([0,0,WRAP*c[0]**2]); v=y-c; e=1-smooth((np.linalg.norm(v,axis=1)/r-1.22)/.50); a,b=np.cos(th),np.sin(th)
        rg=C+np.column_stack([a*v[:,0]+b*v[:,2],v[:,1],-b*v[:,0]+a*v[:,2]]); z+=(rg-z)*e[:,None]; ne[s]=(C,r); TURN[s]=(e,a,b)
    return z,ne
def turned(m):
    """表情の差分も、まぶたと同じ角度だけ回す"""
    o=m.copy()
    for e,a,b in TURN.values(): t=np.column_stack([a*m[:,0]+b*m[:,2],m[:,1],-b*m[:,0]+a*m[:,2]]); o+=(t-m)*e[:,None]
    return o
def calm(y,g,eyes):
    """眉間・鼻根・上まぶたの上: 眼窩の拡大で寄った段や縦じわを、網目のならしで消す（鼻筋の高さは残す）"""
    q=g['body']; cy=eyes['l'][0][1]; n=len(y); import scipy.sparse as sp
    e=np.vstack([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]],q[:,[3,0]]]); A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; dg=np.maximum(np.asarray(A.sum(1)).ravel(),1)
    ax=np.abs(y[:,0]); w=smooth((.30-ax)/.12)*smooth((y[:,1]-cy-.02)/.12)*smooth((cy+.78-y[:,1])/.25)*(y[:,2]>eyes['l'][0][2]-.1)
    for s in 'lr': # 眼球に触れる縁は動かさない
        c,r=eyes[s]; w*=smooth((np.linalg.norm(y-c,axis=1)/r-1.12)/.45)
    z=y.copy()
    for _ in range(9): z=z+(A@z/dg[:,None]-z)*(.62*w)[:,None]
    # 鼻孔: 奥のくぼみを浅くならす（正面から黒い縦線に見えないように）
    tp=y[max((i for i in np.unique(q) if abs(y[i,0])<1e-3 and cy-.7<y[i,1]<cy),key=lambda i:y[i,2])]
    d=np.sqrt(((np.abs(y[:,0])-.068)/.045)**2+((y[:,1]-tp[1]+.075)/.060)**2+((y[:,2]-tp[2]+.135)/.085)**2); w=1-smooth((d-.55)/.5)
    for _ in range(14): z=z+(A@z/dg[:,None]-z)*(.55*w)[:,None]
    # 目の下〜頬・口の脇: 涙袋の溝とほうれい線を、体積を保つならし（Taubin 1995）で消す
    M_=y[455]; w=np.zeros(n)
    for s in 'lr':
        c,r=eyes[s]; sg=np.sign(c[0]); X=y[:,0]*sg; d=np.sqrt(((X-abs(c[0])+.02)/.34)**2+((y[:,1]-(cy-.36))/.31)**2); w=np.maximum(w,(1-smooth((d-.74)/.42))*smooth((X-.085)/.09)*(y[:,2]>c[2]-.55)*smooth((np.linalg.norm(y-c,axis=1)/r-1.08)/.24))
    lipd=np.sqrt((y[:,0]/.29)**2+((y[:,1]-M_[1]+.02)/.125)**2); w*=smooth((lipd-1.)/.35)
    al=np.sqrt((y[:,0]/.215)**2+((y[:,1]-tp[1]+.005)/.17)**2+((y[:,2]-tp[2]+.10)/.40)**2); w*=smooth((al-1.)/.40) # 小鼻のふくらみは残す
    for _ in range(44):
        z=z+(A@z/dg[:,None]-z)*(.60*w)[:,None]; z=z-(A@z/dg[:,None]-z)*(.56*w)[:,None]
    # 小鼻: 丸いふくらみ・後ろ上の溝・縁を下げて鼻の穴を下へ向ける（素体の網目だけでは出ない形を彫り足す）
    ox=np.abs(z[:,0]); sg=np.sign(z[:,0]); dy=z[:,1]-tp[1]; dz=z[:,2]-tp[2]
    a=NOSE[0]*np.exp(-((ox-.084)/.032)**2-((dy+.052)/.036)**2-((dz+.098)/.052)**2); z[:,1]-=a
    b=NOSE[1]*np.exp(-((dy+.040)/.036)**2-((dz+.135)/.046)**2)*smooth((ox-.060)/.030)*smooth((.19-ox)/.06)
    e=np.hypot(dy+.040,dz+.135); th=np.arctan2(-(dz+.135),dy+.040); c_=NOSE[2]*np.exp(-((e-.062)/.017)**2)*smooth((th+.6)/.5)*smooth((2.0-th)/.5)*smooth((ox-.070)/.025)*smooth((.19-ox)/.05)
    z[:,0]+=sg*(b-c_)*.88; z[:,2]+=(b-c_)*.40
    # 鼻筋の稜線と鼻先: 角ばった一本線の折れを、丸い背と小さな玉のような鼻先にする
    X=np.abs(z[:,0]); wr=smooth((.105-X)/.055)*smooth((z[:,1]-tp[1]+.10)/.06)*smooth((cy+.10-z[:,1])/.20)*(z[:,2]>tp[2]-.42)
    for _ in range(12): z=z+(A@z/dg[:,None]-z)*(.55*wr)[:,None]
    bl=np.exp(-(z[:,0]/.062)**2-((z[:,1]-tp[1]-.004)/.062)**2)*(z[:,2]>tp[2]-.20); z[:,2]+=.030*bl; z[:,1]+=.012*bl; br=np.exp(-(z[:,0]/.045)**2)*smooth((z[:,1]-tp[1]-.05)/.10)*smooth((cy+.06-z[:,1])/.22)*(z[:,2]>tp[2]-.42); z[:,2]+=.012*br
    # 唇の下のくぼみ・丸いあご先・頬の高み: 口からあごまでが一枚の面に見えないように
    f=smooth((z[:,2]-M_[2]+.75)/.35); dy=z[:,1]-M_[1]; X=np.abs(z[:,0])
    h=CHIN[0]*np.exp(-(z[:,0]/.125)**2-((dy+.205)/.040)**2); k=CHIN[1]*np.exp(-(z[:,0]/.125)**2-((dy+.355)/.080)**2); p=CHIN[2]*np.exp(-((X-.315)/.115)**2-((dy-.135)/.105)**2)
    z[:,2]+=(k-h+p*.8)*f; z[:,1]-=k*.25*f; z[:,0]+=sg*p*.5*f
    # 頬から耳の手前へ回り込む所: 素体の角が、仮面の縁のような細い照りの線になるので丸める
    X=np.abs(z[:,0]); w=smooth((X-.44)/.08)*smooth((z[:,2]-.46)/.16)*smooth((1.16-z[:,2])/.14)*smooth((z[:,1]-cy+.72)/.20)*smooth((cy+.92-z[:,1])/.25)
    for s in 'lr': c,r=eyes[s]; w*=smooth((np.linalg.norm(z-c,axis=1)/r-1.55)/.6)
    for _ in range(60): z=z+(A@z/dg[:,None]-z)*(.60*w)[:,None]; z=z-(A@z/dg[:,None]-z)*(.50*w)[:,None]
    # 唇の輪郭のすぐ外: 型抜きしたような白い縁の段をならす
    mc=(y[455]+y[492])/2; ld_=np.sqrt((z[:,0]/.255)**2+((z[:,1]-mc[1]-.005)/.125)**2); w=smooth((ld_-.86)/.12)*smooth((1.42-ld_)/.22)*(z[:,2]>mc[2]-.5)*smooth((z[:,1]-mc[1]-.02)/.03)
    for _ in range(7): z=z+(A@z/dg[:,None]-z)*(.50*w)[:,None]
    return z
