"""材質の棚。部品は名前だけを指定する。色は全て OKLCH。
 頂点の 'tint'（明暗）と、置いた個体ごとの 'itint'（色の倍率）が全材質に効く"""
import bpy
from core.oklch import col
from render.world import N
def _base(s, c, var=.10, scale=.8, dust=0., stain=0., grime=True):
    """色のむら・裾の汚れ・個体差をまとめて掛ける"""
    pos = s.n('NewGeometry').outputs['Position']; oc = s.n('TexCoord').outputs['Object']; n1 = s.noise(pos, scale, 5, .6); n2 = s.noise(pos, scale * 9, 3)
    c = c if not isinstance(c, tuple) else c; k = s.math('ADD', 1 - var, s.math('ADD', s.math('MULTIPLY', n1, var * 1.3), s.math('MULTIPLY', n2, var * .7))); k = s.math('ADD', k, s.math('MULTIPLY', s.attr('tint').outputs['Fac'], .45)); hsv = s.n('HueSaturation'); s.set(hsv, 'Color', c); s.set(hsv, 'Value', k); o = hsv.outputs[0]
    if dust: # 上を向いた面に砂が積もる
        nz = s.n('SeparateXYZ'); s.l(s.n('NewGeometry').outputs['Normal'], nz.inputs[0]); o = s.mix(s.math('MULTIPLY', s.math('MULTIPLY', s.ramp(nz.outputs[2], .55, .95), s.ramp(n2, .25, .60)), dust), o, col(.76, .085, 70))
    if stain: # 雨だれと補修のむら
        mp = s.n('Mapping'); s.l(pos, mp.inputs[0]); mp.inputs['Scale'].default_value = (2.2, 2.2, .22); o = s.mix(s.math('MULTIPLY', s.ramp(s.noise(mp.outputs[0], 1.4, 4, .65), .52, .72), stain), o, col(.52, .060, 52))
    t = s.attr('itint', 'INSTANCER').outputs['Vector']; vm = s.n('Mix', data_type='RGBA', blend_type='MULTIPLY'); vm.inputs[0].default_value = 1; s.l(o, vm.inputs[6]); 
    sw = s.n('VectorMath', operation='ADD'); s.l(t, sw.inputs[0]); ln = s.n('VectorMath', operation='LENGTH'); s.l(t, ln.inputs[0]); z = s.math('LESS_THAN', ln.outputs['Value'], .001); cz = s.n('CombineXYZ'); [s.l(z, cz.inputs[i]) for i in range(3)]; s.l(cz.outputs[0], sw.inputs[1]); s.l(sw.outputs[0], vm.inputs[7]); return vm.outputs[2], pos, n1, n2
def _pbr(name, c, rough=.8, metal=0., bump=.0, bscale=30., var=.10, scale=.8, dust=0., stain=0., spec=.35, coat=0., sheen=0., trans=0., detail=None):
    s = N(name); o, pos, n1, n2 = _base(s, c(s) if callable(c) else c, var, scale, dust, stain); b = s.n('BsdfPrincipled'); s.l(o, b.inputs['Base Color']); s.set(b, 'Roughness', rough); s.set(b, 'Metallic', metal); s.set(b, 'Specular IOR Level', spec); s.set(b, 'Coat Weight', coat); s.set(b, 'Coat Roughness', .12)
    if sheen: s.set(b, 'Sheen Weight', sheen); s.set(b, 'Sheen Roughness', .4); s.l(o, b.inputs['Sheen Tint'])
    if bump: h = s.noise(pos, bscale, 5, .62) if detail is None else detail(s, pos); bp = s.n('Bump'); s.set(bp, 'Height', h); s.set(bp, 'Distance', bump); s.set(bp, 'Strength', .8); s.l(bp.outputs[0], b.inputs['Normal'])
    out = b.outputs[0]
    if trans: t = s.n('BsdfTranslucent'); s.l(o, t.inputs[0]); m = s.n('MixShader'); s.set(m, 0, trans); s.l(b.outputs[0], m.inputs[1]); s.l(t.outputs[0], m.inputs[2]); out = m.outputs[0]
    s.l(out, s.out.inputs[0]); return s.m
def _emit(name, c, power, core=None):
    s = N(name); e = s.n('Emission'); s.set(e, 'Color', c); s.set(e, 'Strength', power); g = s.n('BsdfPrincipled', i_Roughness=.15); s.set(g, 'Base Color', c); a = s.n('AddShader'); s.l(e.outputs[0], a.inputs[0]); s.l(g.outputs[0], a.inputs[1]); s.l(a.outputs[0], s.out.inputs[0]); s.m.cycles.emission_sampling = 'NONE'; return s.m
def _flame(name):
    """炎: 芯は明るい黄、ふちへ行くほど濃い橙で透ける"""
    s = N(name); lw = s.n('LayerWeight', i_Blend=.45); f = lw.outputs['Facing']; c = s.mix(s.ramp(f, .15, .75), col(.90, .135, 84), col(.66, .190, 46)); e = s.n('Emission'); s.l(c, e.inputs[0]); s.set(e, 1, s.math('ADD', 1.4, s.math('MULTIPLY', s.ramp(f, .8, .1), 2.6))); t = s.n('BsdfTransparent'); m = s.n('MixShader'); s.l(s.math('MULTIPLY', s.ramp(f, .55, 1.), .75), m.inputs[0]); s.l(e.outputs[0], m.inputs[1]); s.l(t.outputs[0], m.inputs[2]); s.l(m.outputs[0], s.out.inputs[0]); s.m.cycles.emission_sampling = 'NONE'; return s.m
def _glasswin(name, a, b, power):
    """灯のともった窓: 奥の明るさにむらがあり、縁ほど暗い"""
    s = N(name); pos = s.n('NewGeometry').outputs['Position']; n = s.noise(pos, 1.3, 2); c = s.mix(s.ramp(n, .35, .65), a, b); e = s.n('Emission'); s.l(c, e.inputs[0]); s.set(e, 1, s.math('MULTIPLY', s.math('ADD', .45, n), power)); g = s.n('BsdfPrincipled', i_Roughness=.2); s.l(c, g.inputs[0]); ad = s.n('AddShader'); s.l(e.outputs[0], ad.inputs[0]); s.l(g.outputs[0], ad.inputs[1]); s.l(ad.outputs[0], s.out.inputs[0]); s.m.cycles.emission_sampling = 'NONE'; return s.m
def _tile(a, b, scale=5.):
    def f(s):
        pos = s.n('TexCoord').outputs['Object']; v = s.n('TexVoronoi', feature='F1', distance='CHEBYCHEV'); s.l(pos, v.inputs[0]); s.set(v, 'Scale', scale); s.set(v, 'Randomness', .15); return s.mix(s.ramp(v.outputs['Distance'], .30, .44), s.mix(s.math('MULTIPLY', v.outputs['Color'], .9), a, b), col(.86, .035, 80))
    return f
def _stripe(a, b, k=3., axis=0):
    def f(s):
        sp = s.n('SeparateXYZ'); s.l(s.n('TexCoord').outputs['Object'], sp.inputs[0]); w = s.math('SINE', s.math('MULTIPLY', sp.outputs[axis], k * 6.283)); return s.mix(s.ramp(w, -.12, .12), a, b)
    return f
def _worn(a, b, under, chip=.55, k=9., low=None):
    """古い釉薬・古い金: 2色のむら＋下地が出たはがれ。low=(z0, z1): 物の座標でその高さより下に砂がこびりつく"""
    def f(s):
        pos = s.n('TexCoord').outputs['Object']; o = s.mix(s.ramp(s.noise(pos, 3.2, 4, .6), .36, .64), a, b); o = s.mix(s.ramp(s.noise(pos, k, 6, .72), chip, chip + .03), o, under)
        if low: sp = s.n('SeparateXYZ'); s.l(pos, sp.inputs[0]); z = s.math('ADD', sp.outputs[2], s.math('MULTIPLY', s.noise(pos, 5., 5, .7), .5)); o = s.mix(s.math('MULTIPLY', s.ramp(z, low[1] + .25, low[0] + .25), .92), o, col(.74, .085, 66))
        return o
    return f
def _wood(a, b):
    def f(s): mp = s.n('Mapping'); s.l(s.n('TexCoord').outputs['Object'], mp.inputs[0]); mp.inputs['Scale'].default_value = (9, 9, .9); return s.mix(s.noise(mp.outputs[0], 2.5, 5, .7), a, b)
    return f
def _straw(s, pos): v = s.noise(pos, 26, 5, .7); w = s.n('TexNoise', i_Scale=140.); s.l(pos, w.inputs[0]); return s.math('ADD', v, s.math('MULTIPLY', w.outputs[0], .25))
LIB = {
    'adobe': lambda n: _pbr(n, col(.735, .072, 66), .92, bump=.030, var=.15, scale=.5, dust=.35, stain=.28, detail=_straw),
    'adobe_dark': lambda n: _pbr(n, col(.62, .074, 56), .93, bump=.030, var=.17, scale=.5, dust=.40, stain=.30, detail=_straw),
    'adobe_pale': lambda n: _pbr(n, col(.82, .052, 76), .90, bump=.022, var=.13, scale=.5, dust=.25, stain=.25, detail=_straw),
    'plaster': lambda n: _pbr(n, col(.885, .034, 78), .82, bump=.010, var=.10, scale=.5, dust=.22, stain=.22),
    'plaster_rose': lambda n: _pbr(n, col(.80, .070, 28), .82, bump=.010, var=.12, scale=.5, dust=.22, stain=.22),
    'plaster_sky': lambda n: _pbr(n, col(.80, .050, 225), .82, bump=.010, var=.12, scale=.5, dust=.22, stain=.20),
    'plaster_lilac': lambda n: _pbr(n, col(.79, .055, 310), .82, bump=.010, var=.12, scale=.5, dust=.22, stain=.20),
    'plaster_saffron': lambda n: _pbr(n, col(.82, .095, 78), .82, bump=.010, var=.12, scale=.5, dust=.2, stain=.22),
    'tile_turq': lambda n: _pbr(n, _tile(col(.70, .105, 195), col(.60, .110, 215)), .22, bump=.004, coat=.6, var=.10, dust=.12),
    'tile_blue': lambda n: _pbr(n, _tile(col(.52, .125, 262), col(.62, .110, 240)), .22, bump=.004, coat=.6, var=.10, dust=.12),
    'tile_rose': lambda n: _pbr(n, _tile(col(.74, .100, 12), col(.82, .070, 45)), .25, bump=.004, coat=.5, var=.10, dust=.12),
    'gold': lambda n: _pbr(n, col(.80, .115, 82), .27, metal=1., bump=.002, var=.08),
    'copper': lambda n: _pbr(n, col(.68, .065, 175), .55, metal=.3, bump=.006, var=.18),
    'iron': lambda n: _pbr(n, col(.36, .018, 50), .55, metal=.7, bump=.003, var=.15),
    'wood': lambda n: _pbr(n, _wood(col(.50, .065, 55), col(.62, .070, 62)), .72, bump=.006, var=.14, dust=.15),
    'wood_dark': lambda n: _pbr(n, _wood(col(.36, .050, 48), col(.46, .060, 52)), .66, bump=.006, var=.14, dust=.12),
    'wood_pale': lambda n: _pbr(n, _wood(col(.70, .060, 72), col(.78, .050, 78)), .76, bump=.006, var=.12, dust=.15),
    'palm_trunk': lambda n: _pbr(n, col(.50, .050, 58), .90, bump=.05, bscale=9, var=.28, scale=4),
    'palm_leaf': lambda n: _pbr(n, col(.56, .098, 128), .50, var=.22, scale=1.6, spec=.4, trans=.38),
    'palm_dry': lambda n: _pbr(n, col(.66, .072, 72), .75, var=.22, scale=1.6, trans=.28),
    'leaf_green': lambda n: _pbr(n, col(.54, .105, 135), .50, var=.25, scale=3, trans=.35),
    'leaf_silver': lambda n: _pbr(n, col(.68, .045, 140), .60, var=.2, scale=3, trans=.30),
    'reed': lambda n: _pbr(n, col(.62, .085, 112), .60, var=.25, scale=2.5, trans=.35),
    'grass_dry': lambda n: _pbr(n, col(.72, .075, 82), .75, var=.22, scale=2.5, trans=.30),
    'dates': lambda n: _pbr(n, col(.52, .110, 48), .35, var=.2, coat=.3),
    'flower_pink': lambda n: _pbr(n, col(.74, .140, 0), .55, var=.12, trans=.35),
    'flower_white': lambda n: _pbr(n, col(.93, .022, 85), .55, var=.08, trans=.35),
    'flower_violet': lambda n: _pbr(n, col(.64, .140, 305), .55, var=.12, trans=.35),
    'cloth_red': lambda n: _pbr(n, col(.56, .165, 24), .80, var=.10, sheen=.3, trans=.30),
    'cloth_saffron': lambda n: _pbr(n, col(.78, .140, 72), .80, var=.10, sheen=.3, trans=.34),
    'cloth_teal': lambda n: _pbr(n, col(.60, .095, 200), .80, var=.10, sheen=.3, trans=.30),
    'cloth_violet': lambda n: _pbr(n, col(.55, .120, 308), .80, var=.10, sheen=.3, trans=.30),
    'cloth_cream': lambda n: _pbr(n, col(.89, .020, 115), .82, var=.08, sheen=.2, trans=.34),  # 肌と紛れない、少し冷たい象牙色
    'silk_gold': lambda n: _pbr(n, col(.79, .135, 78), .42, var=.06, sheen=.5, trans=.38),
    'cloth_rose': lambda n: _pbr(n, col(.76, .105, 5), .80, var=.10, sheen=.3, trans=.34),
    'cloth_stripe': lambda n: _pbr(n, _stripe(col(.90, .032, 82), col(.60, .140, 30), 1.6), .82, var=.08, sheen=.2, trans=.32),
    'cloth_stripe_teal': lambda n: _pbr(n, _stripe(col(.90, .032, 82), col(.60, .095, 205), 1.6), .82, var=.08, sheen=.2, trans=.32),
    'cloth_black': lambda n: _pbr(n, _stripe(col(.33, .030, 40), col(.42, .040, 45), .8, 1), .9, var=.12, sheen=.2),
    'carpet': lambda n: _pbr(n, _tile(col(.50, .150, 22), col(.42, .110, 285), 3.2), .92, bump=.004, var=.12, sheen=.3),
    'rope': lambda n: _pbr(n, col(.70, .060, 76), .9, bump=.004, bscale=80, var=.15),
    'terracotta': lambda n: _pbr(n, col(.60, .100, 42), .80, bump=.004, var=.15, scale=3, dust=.15),
    'glaze_blue': lambda n: _pbr(n, col(.47, .135, 258), .20, coat=.7, var=.10, dust=.25),
    'glaze_old': lambda n: _pbr(n, _worn(col(.47, .090, 256), col(.56, .070, 236), col(.76, .045, 74), .56, 7., (-.22, .16)), .38, coat=.25, var=.16, bump=.004, bscale=22, dust=.35),
    'gold_old': lambda n: _pbr(n, _worn(col(.74, .115, 82), col(.64, .100, 70), col(.72, .050, 74), .58, 8., (-.30, .06)), .42, .55, var=.14, bump=.003, bscale=18, dust=.3),
    'ceramic_blue': lambda n: _pbr(n, _tile(col(.55, .115, 250), col(.88, .025, 95), 9), .20, coat=.7, var=.08),
    'ceramic_cream': lambda n: _pbr(n, col(.88, .040, 85), .35, coat=.4, var=.10, scale=3),
    'rock': lambda n: _pbr(n, col(.63, .055, 58), .90, bump=.05, bscale=5, var=.24, scale=.9, dust=.55),
    'rock_red': lambda n: _pbr(n, _stripe(col(.60, .095, 42), col(.70, .080, 56), .055, 2), .90, bump=.35, bscale=.55, var=.22, scale=.06, dust=.65),
    'rock_pale': lambda n: _pbr(n, col(.80, .035, 75), .88, bump=.04, bscale=5, var=.18, scale=.8, dust=.45),
    'salt': lambda n: _pbr(n, col(.93, .014, 80), .55, bump=.006, bscale=20, var=.07),
    'skin_a': lambda n: _pbr(n, col(.74, .065, 55), .55, var=.06), 'skin_b': lambda n: _pbr(n, col(.58, .070, 50), .55, var=.06), 'skin_c': lambda n: _pbr(n, col(.46, .055, 48), .55, var=.06),
    'camel': lambda n: _pbr(n, col(.68, .078, 66), .92, bump=.012, bscale=22, var=.16, scale=2, sheen=.4), 'fur_dark': lambda n: _pbr(n, col(.42, .050, 52), .92, bump=.012, bscale=22, var=.16, scale=2, sheen=.3), 'fur_white': lambda n: _pbr(n, col(.90, .025, 80), .92, bump=.012, bscale=22, var=.10, scale=2, sheen=.3),
    'hair_dark': lambda n: _pbr(n, col(.26, .025, 40), .5, var=.15),
    'sand_pile': lambda n: _pbr(n, col(.765, .085, 70), .92, bump=.006, bscale=60, var=.10),
    'pool': lambda n: _pbr(n, col(.55, .080, 200), .04, bump=.004, bscale=4, var=.05, spec=.6),
    'shade': lambda n: _pbr(n, col(.20, .030, 290), .9, var=.05),
    'glass_warm': lambda n: _glasswin(n, col(.86, .125, 72), col(.78, .135, 58), 1.35),
    'glass_rose': lambda n: _glasswin(n, col(.80, .120, 20), col(.84, .110, 60), 1.2),
    'glass_teal': lambda n: _glasswin(n, col(.80, .090, 190), col(.86, .070, 150), 1.1),
    'lamp_glow': lambda n: _emit(n, col(.90, .120, 74), 7.0),
    'flame': lambda n: _flame(n),
    'star_glow': lambda n: _emit(n, col(.92, .080, 95), 9.0),
}
_c = {}
def get(name):
    if not isinstance(name, str) or name not in LIB: print('材質なし', name); name = 'adobe'
    if name not in _c:
        _c[name] = LIB[name](name)
    return _c[name]
def clear(): _c.clear()
