# ドレスの材質。月の青の中でも淡いばら色に読め、ホタルの光で金糸が光る配色
from nf import *


def weave(n, scale):
    """織り目：da/dt に沿う細い格子の凹凸"""
    a, t = n.attr('da'), n.attr('dt')
    return n.m('MULTIPLY', n.m('SINE', n.m('MULTIPLY', a, scale)), n.m('SINE', n.m('MULTIPLY', t, scale)))


def sheer(name, col, edge, opacity, rough=.45, sheen=.5, spark=None):
    """透ける布：斜めから見るほど糸が重なって濃く見える"""
    m, n = material(name)
    lw = n.new('ShaderNodeLayerWeight')
    n.put(lw.inputs['Blend'], .30)
    f = n.m('ADD', opacity[0], n.m('MULTIPLY', n.m('POWER', lw.outputs['Facing'], 1.6), opacity[1] - opacity[0]), clamp=True)
    c = n.mix(n.m('POWER', lw.outputs['Facing'], 2.0), col, edge)
    fib = n.noise(n.vm('MULTIPLY', n.obj(), (900, 900, 900)), 1.0, 2)
    b = n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=rough, Sheen_Weight=sheen, Sheen_Roughness=.35, Sheen_Tint=edge, Normal=n.bump(fib, .25, .0004))
    tr = n('ShaderNodeBsdfTranslucent', Color=c)
    cloth = n.mixsh(.45, b, tr)
    n.out(n.mixsh(f, n('ShaderNodeBsdfTransparent', Color=ok(.985, .006, 330)), cloth))
    return m


def make():
    M = {}
    m, n = material('NF_DR_Satin')
    wr = n.bump(n.noise(n.vm('MULTIPLY', n.obj(), (1100, 1100, 160)), 1.0, 2), .10, .0004)
    col = n.mix(n.rng(n.attr('dt'), .0, 1.0, 0, 1, True), ok(.84, .062, 350, 'dress_satin_top'), ok(.76, .078, 325, 'dress_satin_hem'))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=col, Roughness=.34, Anisotropic=.45, Sheen_Weight=.35, Sheen_Roughness=.4, Sheen_Tint=ok(.92, .04, 340), Specular_IOR_Level=.5, Normal=wr))
    M['satin'] = m
    m, n = material('NF_DR_Bodice')
    wr = n.bump(n.noise(n.vm('MULTIPLY', n.obj(), (1300, 1300, 1300)), 1.0, 2), .14, .0004)
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.79, .080, 345, 'dress_bodice'), Roughness=.38, Anisotropic=.3, Sheen_Weight=.35, Sheen_Tint=ok(.93, .04, 340), Normal=wr))
    M['satin2'] = m
    M['tulle'] = sheer('NF_DR_Tulle', ok(.88, .050, 335, 'dress_tulle'), ok(.93, .035, 325), (.16, .62))
    M['organza'] = sheer('NF_DR_Organza', ok(.90, .042, 325, 'dress_organza'), ok(.94, .035, 310), (.12, .66), rough=.30, sheen=.7)
    M['petal'] = sheer('NF_DR_Petal', ok(.86, .062, 345, 'dress_petal'), ok(.94, .035, 330), (.42, .85), rough=.32, sheen=.6)
    M['cape'] = sheer('NF_DR_Cape', ok(.92, .038, 300, 'dress_cape'), ok(.95, .030, 285), (.13, .62), rough=.28, sheen=.8)
    m, n = material('NF_DR_Gold')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.82, .115, 85, 'gold'), Metallic=1.0, Roughness=.26))
    M['gold'] = m
    m, n = material('NF_DR_GoldThread')
    st = n.bump(n.noise(n.vm('MULTIPLY', n.obj(), (2200, 2200, 2200)), 1.0, 2), .35, .0003)
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.80, .115, 88, 'gold_thread'), Metallic=.85, Roughness=.36, Normal=st))
    M['gold2'] = m
    m, n = material('NF_DR_Thread')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.90, .045, 335), Roughness=.4, Sheen_Weight=.4))
    M['thread'] = m
    m, n = material('NF_DR_Bead')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=n.mix(n.attr('rnd'), ok(.95, .030, 95, 'bead_a'), ok(.90, .06, 320, 'bead_b')), Roughness=.05, IOR=1.7, Metallic=.35, Specular_IOR_Level=.9))
    M['bead'] = m
    m, n = material('NF_DR_Pearl')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.93, .022, 75, 'pearl'), Roughness=.16, Coat_Weight=.8, Coat_Roughness=.08, Subsurface_Weight=.3, Subsurface_Scale=.002, Sheen_Weight=.2))
    M['pearl'] = m
    m, n = material('NF_DR_Gem')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.86, .16, 118, 'gem'), Roughness=.06, IOR=1.7, Transmission_Weight=.4, Emission_Color=ok(.88, .17, 112), Emission_Strength=1.2))
    M['gem'] = m
    return M
