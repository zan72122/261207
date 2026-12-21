"""プリンセスの顔・体の造形（MakeHuman CC0 ターゲットの配合＋自作の彫刻）。単位は最後に m へ"""
from mh import *
def lr(k,w): return {f'l-{k}':w,f'r-{k}':w}
CFG={'universal-female-young-averagemuscle-averageweight':.55,'universal-female-young-averagemuscle-minweight':.45,'female-young-averagemuscle-averageweight-idealproportions':.55,
 'caucasian-female-young':.62,'asian-female-young':.38,'measure-waist-circ-decr':.35,'measure-shoulder-dist-decr':.25,
 'chin-width-decr':.42,'chin-bones-decr':.45,'chin-height-decr':.22,'chin-triangle':.10,'head-age-decr':.50,'head-oval':.30,'head-fat-incr':.06,
 'nose-scale-horiz-decr':.40,'nose-volume-decr':.32,'nose-point-up':.30,'nose-hump-decr':.35,'nose-width2-decr':.20,'nose-scale-vert-decr':.22,'nose-point-width-decr':.20,'nose-nostrils-width-decr':.2,
 'mouth-angles-up':.25,'mouth-cupidsbow-incr':.30,'mouth-scale-horiz-decr':.22,'mouth-lowerlip-volume-incr':.30,'mouth-upperlip-volume-incr':.22,'mouth-upperlip-height-incr':.12,
 'mouthSmileLeft':.34,'mouthSmileRight':.34,'cheekSquintLeft':.06,'cheekSquintRight':.06,
 **lr('eye-scale-incr',.80),**lr('eye-corner2-up',.40),**lr('eye-height2-incr',.12),**lr('eye-height3-incr',.18),**lr('eye-bag-decr',.55),**lr('eye-eyefold-up',.15),
 **lr('cheek-volume-incr',.30),**lr('cheek-bones-decr',.25),**lr('cheek-inner-incr',.12),'eyebrows-trans-up':.25,'forehead-nubian-incr':.08,
 **lr('ear-scale-decr',.45),**lr('ear-wing-decr',.45),'neck-scale-horiz-decr':.35,'neck-scale-depth-decr':.25,'neck-double-decr':.3}
EYE=1.215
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
    y,eyes=sculpt(x,g); return x,y,g,eyes
