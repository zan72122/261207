# 地面・水・石の材質と、水面のさざ波
from nf import *
import layout as L


def waves(X, Y, t):
    """ほぼ静かな水面。mm 級。rms 勾配はおよそ 0.015。鏡の区画と揺れる区画がある"""
    r = np.random.default_rng(12)
    Z = np.zeros_like(X)
    for i in range(70):
        lam = np.exp(r.uniform(math.log(.09), math.log(1.1)))
        k = 2 * np.pi / lam
        th = r.normal(1.2, 1.1)
        w = math.sqrt(9.81 * k + 7.3e-5 * k ** 3)
        Z += .0013 / k * np.sin(k * (X * math.cos(th) + Y * math.sin(th)) - w * t * .8 + r.uniform(0, 6.28))
    P = np.stack([X * .42 + 3, Y * .42, np.full_like(X, t * .03)], -1)
    Z *= .35 + 1.15 * smooth(-.35, .5, fbm(P, 2, 41))
    # 石のまわりと、しずくの同心円
    for cx, cy, r0, A, lam, dec, ph in ((0, 0, 1.0, .00075, .085, 1.0, 0), (.35, -1.5, .1, .0006, .060, .5, 1.3), (-2.1, -2.7, .1, .0007, .055, .55, .4), (1.9, -3.1, .1, .0006, .065, .6, 2.2)):
        R = np.hypot(X - cx, (Y - cy) * (1.18 if r0 > .5 else 1))
        k = 2 * np.pi / lam
        env = np.sqrt(r0 / np.maximum(R, r0)) * np.exp(-np.maximum(R - r0, 0) / dec) * smooth(r0 * .5, r0, R)
        Z += A * env * np.sin(k * R - 6.0 * t + ph)
    return Z


def water():
    m, n = material('NF_Water')
    lp = n.new('ShaderNodeLightPath')
    tm = n.new('ShaderNodeValue')
    tm.name = tm.label = 'TIME'
    p = n.pos()
    h = n.noise(p, 17.0, 2, .5, dim='4D', w=n.m('MULTIPLY', tm.outputs[0], .9))
    patch = n.rng(n.noise(p, .55, 2), .42, .68, .15, 1.0, True)
    nr = n.bump(n.m('MULTIPLY', h, patch), 1.0, .00007)
    gl = n('ShaderNodeBsdfPrincipled', Base_Color=ok(.985, .006, 190, 'water_surface'), Roughness=.012, IOR=1.333, Transmission_Weight=1.0, Normal=nr)
    tr = n('ShaderNodeBsdfTransparent', Color=ok(.90, .020, 200, 'water_shadow'))
    n.out(n.mixsh(lp.outputs['Is Shadow Ray'], gl, tr), n('ShaderNodeVolumeAbsorption', Color=ok(.80, .070, 185, 'water_absorption'), Density=.62))
    return m


def ground():
    """岸は落ち葉まじりの土と苔、水の中は砂利と沈んだ葉"""
    m, n = material('NF_Ground', 'BOTH')
    p = n.pos()
    s = n.attr('shore')
    z = n.xyz(p)[2]
    n1, n2, n3 = n.noise(p, 1.7, 6), n.noise(p, 9.0, 6, .62), n.noise(p, 46.0, 5, .6)
    soil = n.ramp(n2, [(.28, ok(.24, .030, 55, 'soil_dark')), (.52, ok(.34, .042, 62, 'soil_mid')), (.75, ok(.43, .050, 70, 'soil_light'))])
    leaf = n.voro(n.vm('ADD', p, n.vm('SCALE', n.noise(p, 6, 2, col=True), s=.12)), 21.0, out='Color')
    lc = n.ramp(n.xyz(leaf)[0], [(0, ok(.30, .045, 50, 'litter_a')), (.5, ok(.42, .070, 65, 'litter_b')), (1, ok(.36, .060, 95, 'litter_c'))])
    soil = n.mix(n.rng(n1, .42, .62, 0, .75, True), soil, lc)
    moss = n.ramp(n3, [(.25, ok(.32, .070, 135, 'moss_dark')), (.7, ok(.50, .110, 128, 'moss_light'))])
    mk = n.m('MULTIPLY', n.rng(n.m('ADD', n1, n.m('MULTIPLY', n2, .35)), .60, .78, 0, 1, True), n.rng(s, .0, .5, 0, 1, True))
    land = n.mix(mk, soil, moss)
    peb = n.voro(p, 30.0, out='Color')
    pd = n.voro(p, 30.0)
    bed = n.mix(n.rng(pd, .2, .6, 0, .8), n.ramp(n.xyz(peb)[1], [(0, ok(.38, .022, 75, 'bed_a')), (.5, ok(.50, .030, 85, 'bed_b')), (1, ok(.44, .024, 220, 'bed_c'))]), ok(.24, .030, 80, 'bed_gap'))
    under = n.rng(z, .015, -.04, 0, 1, True)
    col = n.mix(under, land, bed)
    wet = n.rng(n.m('ADD', z, n.m('MULTIPLY', n2, .05)), .035, .13, 1, 0, True)
    col = n.mix(n.m('MULTIPLY', wet, .55), col, ok(.17, .025, 60, 'soil_wet'))
    ro = n.mixf(wet, .92, .28)
    dsp = n.m('ADD', n.m('MULTIPLY', n2, .030), n.m('MULTIPLY', n3, .008))
    dsp = n.mixf(under, dsp, n.m('MULTIPLY', n.m('SUBTRACT', 1.0, pd), .018))
    dn = n.new('ShaderNodeDisplacement')
    n.put(dn.inputs['Height'], dsp)
    dn.inputs['Midlevel'].default_value, dn.inputs['Scale'].default_value = .02, 1.0
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=col, Roughness=ro, Specular_IOR_Level=.4), None, dn)
    m.displacement_method = 'BUMP'
    return m


def rock():
    m, n = material('NF_RockTmp')
    p = n.pos()
    up = n.xyz(n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]
    mo = n.m('MULTIPLY', n.rng(n.m('ADD', up, n.m('MULTIPLY', n.noise(p, 7, 5), .9)), 1.32, 1.5, 0, 1, True), .8)
    b = n.mix(n.noise(p, 11, 6), ok(.34, .018, 255, 'rock_a'), ok(.52, .024, 80, 'rock_b'))
    wet = n.rng(n.m('ADD', n.xyz(p)[2], n.m('MULTIPLY', n.noise(p, 8, 3), .06)), .05, .10, 1, 0, True)
    c = n.mix(mo, b, ok(.44, .105, 130, 'moss_light'))
    c = n.mix(n.m('MULTIPLY', wet, .5), c, ok(.18, .025, 260, 'rock_wet'))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=n.mixf(wet, .78, .2), Normal=n.bump(n.noise(p, 26, 8, .65), .5, .02)))
    return m
