# 光と霧と仕上げ。月（逆光）＋空の青＋ホタル役の暖色。照度の比は RESEARCH.md 5 章
from nf import *
import layout as L, fireflies as FFM


def build(FACE, opt):
    S = bpy.context.scene
    k = lambda n, d: opt(n, d, float)
    world(ok(.42, .085, 262, 'sky_ambient'), k('sky', 1.0))
    # 月
    l = bpy.data.lights.new('Moon', 'SUN')
    l.energy, l.color, l.angle = k('moon', 4.5), ok3(.86, .070, 252, 'moon'), math.radians(1.1)
    mo = link(bpy.data.objects.new('Moon', l), 'LIGHT')
    mo.rotation_euler = Vector(L.MOON_DIR).to_track_quat('Z', 'Y').to_euler()
    hide = []
    PC = bpy.data.collections.get('PRINCESS')
    fc = Vector(FACE)
    # 顔のキー：渦の手前側にいるホタルの集まり役。カメラと反対側の斜め上から当て、遠い側の半分を明るくする
    key = area_light('KeyFirefly', (FACE[0] + .62, FACE[1] - 1.42, FACE[2] + .40), fc - Vector((0, 0, .12)), .75, k('key', 30.0), ok(.88, .095, 84, 'warm_key'), 'LIGHT')
    key.data.shape = 'DISK'
    fil = area_light('FillSky', (FACE[0] - 2.5, FACE[1] - 1.5, FACE[2] + .7), fc - Vector((0, 0, .4)), 2.6, k('fill', 12.0), ok(.62, .090, 262, 'cool_fill'), 'LIGHT')
    for o in (key, fil):
        if PC:
            rc = bpy.data.collections.new('LL_' + o.name)
            rc.children.link(PC)
            o.light_linking.receiver_collection = rc
        hide.append(o)
    # 渦の帯に沿う補助光：石・水・草・服に落ちるホタルの光
    for i, u in enumerate((.06, .24, .43, .66, .88)):
        p = FFM.helix(np.array([u]), .30 * 6)[0]
        lp = bpy.data.lights.new(f'Swarm{i}', 'POINT')
        lp.energy, lp.color, lp.shadow_soft_size = k('swarm', 3.0) * (1.25 - .5 * u), ok3(.88, .15, 106, 'swarm_light'), .28
        o = link(bpy.data.objects.new(f'Swarm{i}', lp), 'LIGHT')
        o.location = p
        hide.append(o)
    # 森の中の暖かい溜まり（怖くしないため、奥にも必ず暖色を置く）
    r = np.random.default_rng(8)
    for i, (x, y, z, e) in enumerate(((-4.6, 6.0, .7, 5), (4.9, 7.4, .8, 6), (-1.0, 10.5, .8, 7), (-7.5, 11, .9, 9), (8.2, 12, .9, 9), (2.6, 15, 1.0, 12), (-4.2, 17, 1.0, 14), (-5.8, .4, .5, 2.2), (6.0, -.4, .5, 2.2))):
        lp = bpy.data.lights.new(f'Pool{i}', 'POINT')
        lp.energy, lp.color, lp.shadow_soft_size = e * k('pool', 1.0), ok3(.86, .17, 112, 'forest_pool'), .5
        o = link(bpy.data.objects.new(f'Pool{i}', lp), 'LIGHT')
        o.location = (x, y, float(L.ground(x, y)) + z)
        hide.append(o)
    # 奥の霧を月側から照らす
    b = area_light('HazeBack', (-7, 33, 11), (0, 12, 1.5), 14, k('haze', 2600.0), ok(.72, .095, 246, 'haze_back'), 'LIGHT', size_y=9)
    hide.append(b)
    for o in hide:
        o.visible_camera = o.visible_glossy = o.visible_transmission = False
    key.visible_volume_scatter = fil.visible_volume_scatter = False
    # 瞳の光：角膜だけに映る
    ey = [o for o in bpy.data.objects if o.name.startswith('EyeCornea')]
    if ey:
        e = area_light('EyeLight', (FACE[0] - .75, FACE[1] - 1.0, FACE[2] + .42), fc, .20, k('eye', 1.6), ok(.95, .06, 95, 'eye_light'), 'LIGHT')
        e.data.shape = 'DISK'
        rc = bpy.data.collections.new('LL_Eye')
        for o in ey:
            rc.objects.link(o)
        e.light_linking.receiver_collection = rc
        e.visible_camera = e.visible_volume_scatter = False
    if opt('nomist'):
        return
    # 霧：全体の薄い層＋光筋の通る領域＋水面を這う層
    x0, x1, y0, y1, z0, z1 = -24, 24, -5.6, 36, -.02, 10.5
    V = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    m, n = material('NF_Mist')
    p = n.pos()
    x, y, z = n.xyz(p)
    tm = n.new('ShaderNodeValue')
    tm.name = tm.label = 'TIME'
    drift = n.comb(n.m('MULTIPLY', tm.outputs[0], .10), n.m('MULTIPLY', tm.outputs[0], .03), n.m('MULTIPLY', tm.outputs[0], .012))
    q = n.vm('SUBTRACT', p, drift)
    wis = n.rng(n.noise(n.vm('MULTIPLY', q, (.55, .75, 2.2)), 1.0, 4, .58, .6), .44, .70, 0, 1, True)
    low = n.m('EXPONENT', n.m('DIVIDE', n.m('MULTIPLY', z, -1.0), .24))
    big = n.rng(n.noise(n.vm('MULTIPLY', q, (.12, .12, .25)), 1.0, 2), .35, .65, .45, 1.25)
    d = n.m('ADD', n.m('MULTIPLY', big, k('mist', .010)), n.m('MULTIPLY', n.m('MULTIPLY', low, wis), k('fog', .060)))
    d = n.m('MULTIPLY', d, n.rng(y, -5.4, -1.5, .12, 1, True))
    d = n.m('ADD', d, n.m('MULTIPLY', n.rng(y, 9, 24, 0, .012, True), n.rng(z, 7, 1, 0, 1, True)))
    n.out(volume=n('ShaderNodeVolumeScatter', Color=ok(.90, .022, 250, 'mist'), Density=d, Anisotropy=.62))
    m.cycles.volume_sampling = 'MULTIPLE_IMPORTANCE'
    me = mesh_ob('Mist', np.array(V, float), [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], 'MIST', mats=[m], smooth=False)
    me.visible_shadow = False
    S.cycles.volume_biased = True
    S.cycles.volume_step_rate = k('step', 1.0)
    S.cycles.volume_max_steps = 192


def compositor(strength=.55):
    S = bpy.context.scene
    nt = bpy.data.node_groups.new('Finish', 'CompositorNodeTree')
    nt.interface.new_socket(name='Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    rl, g1, g2, out = [nt.nodes.new(t) for t in ('CompositorNodeRLayers', 'CompositorNodeGlare', 'CompositorNodeGlare', 'NodeGroupOutput')]
    for g, thr, st, sz in ((g1, 1.4, strength, .28), (g2, 3.0, strength * .45, .62)):
        for a, v in {'Type': 'Bloom', 'Quality': 'High', 'Threshold': thr, 'Smoothness': .3, 'Clamp': True, 'Maximum': 30.0, 'Strength': st, 'Saturation': 1.0, 'Size': sz}.items():
            g.inputs[a].default_value = v
    nt.links.new(rl.outputs['Image'], g1.inputs['Image'])
    nt.links.new(g1.outputs['Image'], g2.inputs['Image'])
    nt.links.new(g2.outputs['Image'], out.inputs['Image'])
    S.compositing_node_group = nt
    S.render.use_compositing = True
