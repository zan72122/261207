"""MakeHuman（CC0）の素体を読む。使うのは頭・首・手と、骨の位置・重みだけ。体は服の寸法を取るためにだけ使い、形としては書き出さない。"""
import json, os
import numpy as np

ROOT = os.environ.get('MH', '/tmp/claude-0/s/713951994570/scratchpad/mh/makehuman/data')


def load():
    V, VT, F, FT, G = [], [], [], [], []; g = ''
    for l in open(f'{ROOT}/3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g = l.split()[1]
        elif l.startswith('f '):
            p = [q.split('/') for q in l.split()[1:]]; F.append([int(q[0]) - 1 for q in p]); FT.append([int(q[1]) - 1 for q in p]); G.append(g)
    return np.array(V), np.array(VT), np.array(F), np.array(FT), np.array(G)


def target(n, name):
    d = np.zeros((n, 3))
    for l in open(f'{ROOT}/targets/{name}.target'):
        if l[0] in '#\n': continue
        a = l.split(); d[int(a[0])] = [float(x) for x in a[1:4]]
    return d


SHAPE = [('macrodetails/caucasian-female-child', .50), ('macrodetails/asian-female-child', .50), ('macrodetails/universal-female-child-averagemuscle-averageweight', 1.0)]
BABY = [('macrodetails/caucasian-female-baby', .50), ('macrodetails/asian-female-baby', .50)]
FACE = [('eyes/l-eye-scale-incr', 1.25), ('eyes/r-eye-scale-incr', 1.25), ('eyes/l-eye-height2-incr', .34), ('eyes/r-eye-height2-incr', .34), ('eyes/l-eye-corner2-up', .25), ('eyes/r-eye-corner2-up', .25), ('nose/nose-scale-horiz-decr', .45), ('nose/nose-scale-vert-decr', .45), ('nose/nose-point-up', .35), ('nose/nose-width3-decr', .4), ('nose/nose-volume-decr', .3), ('mouth/mouth-scale-horiz-decr', .18), ('mouth/mouth-angles-up', .30), ('mouth/mouth-lowerlip-height-decr', .35), ('mouth/mouth-upperlip-height-decr', .25), ('chin/chin-width-decr', .30), ('chin/chin-triangle', .30), ('cheek/l-cheek-volume-incr', .30), ('cheek/r-cheek-volume-incr', .30), ('head/head-round', .35)]
UNIT = 'expression/units/caucasian/'
MORPHS = dict(blink=[('eye-left-closure', 1), ('eye-right-closure', 1)], smile=[('mouth-corner-puller', .9), ('mouth-elevation', .12), ('eye-left-slit', .22), ('eye-right-slit', .22)], open=[('mouth-open', .55), ('eyebrows-left-up', .5), ('eyebrows-right-up', .5)])

BONES = ['root', 'spine', 'chest', 'neck', 'head', 'clavL', 'armL', 'foreL', 'handL', 'fingL', 'fingL2', 'thumbL', 'clavR', 'armR', 'foreR', 'handR', 'fingR', 'fingR2', 'thumbR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR']
PARENT = dict(root=None, spine='root', chest='spine', neck='chest', head='neck')
for s in 'LR':
    PARENT.update({f'clav{s}': 'chest', f'arm{s}': f'clav{s}', f'fore{s}': f'arm{s}', f'hand{s}': f'fore{s}', f'fing{s}': f'hand{s}', f'fing{s}2': f'fing{s}', f'thumb{s}': f'hand{s}', f'thigh{s}': 'root', f'shin{s}': f'thigh{s}', f'foot{s}': f'shin{s}'})
HEADJ = dict(root='root', spine='spine04', chest='spine02', neck='neck01', head='head')
for s in 'LR':
    HEADJ.update({f'clav{s}': f'clavicle.{s}', f'arm{s}': f'upperarm01.{s}', f'fore{s}': f'lowerarm01.{s}', f'hand{s}': f'wrist.{s}', f'fing{s}': f'finger3-1.{s}', f'fing{s}2': f'finger3-2.{s}', f'thumb{s}': f'finger1-2.{s}', f'thigh{s}': f'upperleg01.{s}', f'shin{s}': f'lowerleg01.{s}', f'foot{s}': f'foot.{s}'})


def remap(b):
    s = b[-1] if b[-2:] in ('.L', '.R') else ''
    if b in ('root', 'spine05') or b.startswith('pelvis'): return 'root'
    if b in ('spine04', 'spine03'): return 'spine'
    if b in ('spine02', 'spine01') or b.startswith('breast'): return 'chest'
    if b.startswith('neck'): return 'neck'
    if b.startswith(('clavicle', 'shoulder')): return 'clav' + s
    if b.startswith('upperarm'): return 'arm' + s
    if b.startswith('lowerarm'): return 'fore' + s
    if b.startswith(('wrist', 'metacarpal')): return 'hand' + s
    if b.startswith('finger1'): return 'thumb' + s
    if b.startswith('finger'): return ('fing' + s) if '-1.' in b else ('fing' + s + '2')
    if b.startswith('upperleg'): return 'thigh' + s
    if b.startswith('lowerleg'): return 'shin' + s
    if b.startswith(('foot', 'toe')): return 'foot' + s
    return 'head'


def skeleton(V):
    sk = json.load(open(f'{ROOT}/rigs/default.mhskel')); J = {k: V[v].mean(0) for k, v in sk['joints'].items()}
    return {b: J[sk['bones'][HEADJ[b]]['head']] for b in BONES}, J, sk


def weights(n):
    W = np.zeros((n, len(BONES))); ww = json.load(open(f'{ROOT}/rigs/default_weights.mhw'))['weights']
    for b, l in ww.items():
        k = BONES.index(remap(b)); a = np.array(l); np.add.at(W[:, k], a[:, 0].astype(int), a[:, 1])
    s = W.sum(1, keepdims=True); W = np.where(s > 0, W / np.maximum(s, 1e-9), 0); return W
