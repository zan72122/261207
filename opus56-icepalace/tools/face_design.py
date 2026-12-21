"""プリンセスの顔・体の造形パラメータ（MakeHuman CC0 ターゲットの配合＋自作の彫刻関数）"""
from mh import *
def lr(k,w): return {f'l-{k}':w,f'r-{k}':w}
CFG={'universal-female-young-averagemuscle-averageweight':.55,'universal-female-young-averagemuscle-minweight':.45,
 'caucasian-female-young':.62,'asian-female-young':.38,
 **lr('eye-scale-incr',1.0),**lr('eye-height2-incr',.55),**lr('eye-height1-incr',.25),**lr('eye-height3-incr',.35),**lr('eye-corner2-up',.35),
 **lr('eye-bag-decr',.6),**lr('eye-eyefold-up',.15),**lr('eye-push2-out',.2),
 'nose-scale-horiz-decr':.55,'nose-volume-decr':.55,'nose-point-width-decr':.35,'nose-point-up':.35,'nose-scale-vert-decr':.35,'nose-width2-decr':.3,'nose-hump-decr':.35,'nose-nostrils-width-decr':.35,'nose-flaring-decr':.4,'nose-scale-depth-decr':.25,'nose-curve-concave':.25,
 'mouth-upperlip-volume-incr':.35,'mouth-lowerlip-volume-incr':.4,'mouth-lowerlip-height-incr':.25,'mouth-upperlip-height-incr':.25,'mouth-cupidsbow-incr':.35,'mouth-scale-horiz-decr':.18,'mouth-angles-up':.45,'mouth-trans-up':.25,'mouth-laugh-lines-out':.4,
 'chin-width-decr':.55,'chin-height-decr':.4,'chin-bones-decr':.45,'chin-triangle':.15,'chin-prominent-decr':.1,
 'head-age-decr':.55,'head-oval':.4,'head-fat-incr':.12,'forehead-nubian-incr':.12,'forehead-temple-incr':.15,
 **lr('cheek-volume-incr',.35),**lr('cheek-bones-decr',.35),**lr('cheek-inner-incr',.2),
 'eyebrows-angle-up':.1,'eyebrows-trans-up':.25,
 **lr('ear-scale-decr',.45),**lr('ear-wing-decr',.5),
 'neck-scale-horiz-decr':.35,'neck-scale-depth-decr':.3,'neck-double-decr':.4,'measure-neck-height-incr':.25}
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def eye_frame(x,g):
    o={}
    for s in 'lr':
        e=x[np.unique(g[f'helper-{s}-eye'])]; o[s]=((e.max(0)+e.min(0))/2,np.ptp(e,0)[0]/2)
    return o
def sculpt(x,g,EYE=1.13,verbose=False):
    """自作の追い込み：眼窩ごと拡大（眼球も同率）。眼球中心を基準に周囲を連続的に伸ばす"""
    y=x.copy(); ef=eye_frame(x,g); eyes={}
    for s in 'lr':
        c,r=ef[s]; d=x-c; dist=np.sqrt((d[:,0]/1.35)**2+(d[:,1]/1.0)**2+(d[:,2]/1.6)**2)
        w=1-smooth((dist-r*1.25)/(r*1.5)); 
        side=np.sign(c[0]); w=w*smooth((x[:,0]*side+.02)/.10)
        y+=(d*(EYE-1))*w[:,None]; eyes[s]=(c,r*EYE)
    return y,eyes
def build():
    v,g=load_base(); x=v.copy()
    for k,w in CFG.items(): x=x+w*target(k)
    y,eyes=sculpt(x,g)
    return y,g,eyes
