"""プリンセスの顔・体の造形（MakeHuman CC0 ターゲットの配合＋自作の彫刻）。単位は最後に m へ"""
from mh import *
def lr(k,w): return {f'l-{k}':w,f'r-{k}':w}
CFG={'universal-female-young-averagemuscle-averageweight':.55,'universal-female-young-averagemuscle-minweight':.45,'female-young-averagemuscle-averageweight-idealproportions':.55,
 'caucasian-female-young':.62,'asian-female-young':.38,'measure-waist-circ-decr':.35,'measure-shoulder-dist-decr':.25,
 'chin-width-decr':.42,'chin-bones-decr':.45,'chin-height-decr':.26,'chin-triangle':.10,'head-age-decr':.50,'head-oval':.30,'head-fat-incr':.06,
 'nose-scale-horiz-decr':.40,'nose-volume-decr':.32,'nose-point-up':.30,'nose-hump-decr':.35,'nose-width2-decr':.20,'nose-scale-vert-decr':.34,'nose-trans-up':.12,'nose-point-width-decr':.20,'nose-nostrils-width-decr':.2,
 'mouth-angles-up':.25,'mouth-cupidsbow-incr':.30,'mouth-scale-horiz-decr':.22,'mouth-lowerlip-volume-incr':.30,'mouth-upperlip-volume-incr':.22,'mouth-upperlip-height-incr':.12,'mouth-trans-up':.18,
 'mouthSmileLeft':.34,'mouthSmileRight':.34,'cheekSquintLeft':.03,'cheekSquintRight':.03,'eyeSquintLeft':.06,'eyeSquintRight':.06,
 **lr('eye-scale-incr',.80),**lr('eye-corner2-up',.40),**lr('eye-height1-incr',.15),**lr('eye-height2-incr',.42),**lr('eye-height3-incr',.25),**lr('eye-bag-decr',.80),**lr('eye-eyefold-concave',.40),**lr('eye-trans-in',.12),
 **lr('cheek-volume-incr',.30),**lr('cheek-bones-decr',.25),**lr('cheek-inner-incr',.12),'eyebrows-trans-up':.06,'forehead-nubian-incr':.08,'forehead-temple-decr':.35,'forehead-scale-vert-decr':.30,'head-scale-horiz-decr':.10,**lr('cheek-trans-up',.20),
 **lr('ear-scale-decr',.45),**lr('ear-wing-decr',.45),'neck-scale-horiz-decr':.35,'neck-scale-depth-decr':.25,'neck-double-decr':.3}
EYE=1.30
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def eye_frame(x,g):
    o={}
    for s in 'lr':
        e=x[np.unique(g[f'helper-{s}-eye'])]; o[s]=((e.max(0)+e.min(0))/2,np.ptp(e,0)[0]/2)
    return o
def sculpt_w(x,c,r):
    d=x-c; dist=np.sqrt((d[:,0]/1.35)**2+d[:,1]**2+(d[:,2]/1.6)**2); w=1-smooth((dist-r*1.25)/(r*1.6)); s=np.sign(c[0]); return w*smooth((x[:,0]*s-.03)/.13)
def sculpt(x,g,E=EYE):
    """眼窩ごと拡大（眼球も同率）。眼球中心を基準に周囲を連続的に伸ばす"""
    y=x.copy(); ef=eye_frame(x,g); eyes={}
    for s in 'lr':
        c,r=ef[s]; w=sculpt_w(x,c,r); y+=(x-c)*(E-1)*w[:,None]; eyes[s]=(c,r*E)
    return y,eyes
def build():
    v,g=load_base(); x=v.copy()
    for k,w in CFG.items(): x=x+w*target(k)
    y,eyes=sculpt(x,g); y=calm(y,g,eyes); return x,y,g,eyes
def calm(y,g,eyes):
    """眉間・鼻根・上まぶたの上: 眼窩の拡大で寄った段や縦じわを、網目のならしで消す（鼻筋の高さは残す）"""
    q=g['body']; cy=eyes['l'][0][1]; n=len(y); import scipy.sparse as sp
    e=np.vstack([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]],q[:,[3,0]]]); A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; dg=np.maximum(np.asarray(A.sum(1)).ravel(),1)
    ax=np.abs(y[:,0]); w=smooth((.30-ax)/.12)*smooth((y[:,1]-cy-.02)/.12)*smooth((cy+.78-y[:,1])/.25)*(y[:,2]>eyes['l'][0][2]-.1)
    for s in 'lr': # 眼球に触れる縁は動かさない
        c,r=eyes[s]; w*=smooth((np.linalg.norm(y-c,axis=1)/r-1.12)/.45)
    z=y.copy()
    for _ in range(9): z=z+(A@z/dg[:,None]-z)*(.62*w)[:,None]
    return z
