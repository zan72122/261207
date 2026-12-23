"""プリンセスの体。証人の寸法から出発し、自分の顔立ちへ彫り直す。"""
from witness import *
FACE = {  # 顔立ちの台本：どの寸法をどれだけ動かすか（左右は L/R 同時）
 'eyes/@-eye-scale-incr': .74, 'eyes/@-eye-height2-incr': .74, 'eyes/@-eye-height1-incr': .18, 'eyes/@-eye-height3-incr': .30, 'eyes/@-eye-corner1-up': .22, 'eyes/@-eye-eyefold-down': .25, 'eyes/@-eye-eyefold-concave': .45, 'eyes/@-eye-bag-decr': .5,
 'nose/nose-scale-horiz-decr': .42, 'nose/nose-width3-decr': .30, 'nose/nose-width2-decr': .25, 'nose/nose-point-up': .30, 'nose/nose-point-width-decr': .35, 'nose/nose-volume-decr': .30, 'nose/nose-scale-vert-decr': .22, 'nose/nose-base-up': .15, 'nose/nose-curve-concave': .18, 'nose/nose-flaring-decr': .25,
 'mouth/mouth-upperlip-volume-incr': .44, 'mouth/mouth-lowerlip-volume-incr': .34, 'mouth/mouth-cupidsbow-incr': .35, 'mouth/mouth-scale-horiz-decr': .27, 'mouth/mouth-angles-up': .14, 'mouth/mouth-trans-up': .10, 'mouth/mouth-philtrum-volume-incr': .15,
 'chin/chin-width-decr': .55, 'chin/chin-triangle': .25, 'chin/chin-jaw-drop-decr': .20, 'chin/chin-prominent-incr': .12, 'chin/chin-height-decr': .12, 'chin/chin-bones-decr': .25,
 'head/head-oval': .35, 'head/head-scale-horiz-decr': .15, 'head/head-fat-incr': .10, 'head/head-age-decr': .12,
 'cheek/@-cheek-bones-incr': .30, 'cheek/@-cheek-volume-incr': .22, 'cheek/@-cheek-trans-up': .15,
 'eyebrows/eyebrows-trans-up': .30, 'eyebrows/eyebrows-angle-up': .10, 'forehead/forehead-trans-backward': .10,
 'neck/neck-scale-horiz-decr': .35, 'neck/neck-scale-depth-decr': .20, 'neck/neck-scale-vert-incr': .30,
 'ears/@-ear-scale-decr': .35, 'ears/@-ear-wing-decr': .4,
 'hands/@-hand-fingers-diameter-decr': .30, 'hands/@-hand-fingers-length-incr': .22, 'hands/@-hand-scale-decr': .10,
}
SMILE = dict(mouthSmileLeft=.31, mouthSmileRight=.27, cheekSquintLeft=.18, cheekSquintRight=.16, eyeSquintLeft=.05, eyeSquintRight=.05, mouthDimpleLeft=.10, mouthDimpleRight=.08, browInnerUp=.12, eyeLookDownLeft=.20, eyeLookDownRight=.20)
def shape(face=FACE, expr=SMILE, base_only=False):
    V, F, G = base()
    for r, w in (('caucasian', .55), ('asian', .45)): add(V, f'macrodetails/{r}-female-young', w)
    add(V, 'macrodetails/universal-female-young-averagemuscle-averageweight', .45); add(V, 'macrodetails/universal-female-young-averagemuscle-minweight', .55)
    add(V, 'macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions', .45); add(V, 'macrodetails/proportions/female-young-averagemuscle-minweight-idealproportions', .55)
    if base_only: return V
    for k, w in face.items():
        for s in ('lr' if '@' in k else 'x'): add(V, k.replace('@', s), w)
    for k in ('nipple-point-decr', 'nipple-size-decr'): add(V, 'breast/' + k, 1.0)
    for k, w in expr.items(): unit(V, k, w)
    return V
