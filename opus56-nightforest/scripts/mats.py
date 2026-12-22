# 本番の材質
from nf import *


def dress_body_for_preview(ob):
    """確認用：肌＋衣装の下地"""
    G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
    m, n = material('SkinPrev')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=n.mix(n.attr('scalpm'), n.mix(n.attr('lipm'), ok(0.82, 0.055, 52), ok(.70, .095, 18)), ok(.40, .07, 55)), Roughness=0.45, Subsurface_Weight=.3, Subsurface_Radius=(1, .35, .2), Subsurface_Scale=.008))
    m2, n = material('SlipPrev')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(0.62, 0.08, 340), Roughness=0.6))
    a = np.zeros(len(ob.data.vertices), np.float32)
    a[G['lips']] = 1
    ob.data.attributes.new('lipm', 'FLOAT', 'POINT').data.foreach_set('value', a)
    a = np.zeros(len(ob.data.vertices), np.float32)
    a[G['scalp']] = 1
    ob.data.attributes.new('scalpm', 'FLOAT', 'POINT').data.foreach_set('value', a)
    ob.data.materials.clear()
    ob.data.materials.append(m)
    ob.data.materials.append(m2)
    P = verts(ob.data)
    c = np.array([P[list(p.vertices)].mean(0) for p in ob.data.polygons])
    ob.data.polygons.foreach_set('material_index', ((c[:, 2] < 1.205) & (np.abs(c[:, 0]) < .19)).astype(np.int32))
    vg = ob.vertex_groups.new(name='keep')
    vg.add(G['body'].tolist(), 1, 'REPLACE')
    mk = ob.modifiers.new('mask', 'MASK')
    mk.vertex_group = 'keep'
    s = ob.modifiers.new('sub', 'SUBSURF')
    s.levels = s.render_levels = 2
