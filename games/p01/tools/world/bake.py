"""Blender(Cycles) で神殿の光を焼き込み、ゲーム用のバイナリに書き出す。
使い方: python bake.py <作業フォルダ> preview|bake <区画> |export
焼き込みは区画（0..3 と外海4）ごとに 4 種類：
  full : 海の光＋太陽の直接光と回り込み   sun : 太陽の直接光だけ
  la/lb: 真珠の灯り 第1群/第2群（水が来てからともる）
ゲームでは  LA(rgb)=full-sun  /  LB = (灯り1, 灯り2, 太陽)  の2枚に詰める。"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from grid import pack_charts
import temple
from layout import L
W = temple.W; OUT = sys.argv[1]; MODE = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
SIZE = {0: 1536, 1: 1536, 2: 1536, 3: 1024, 4: 512}
ALB = dict(pave=(.49, .42, .32), ashlar=(.49, .44, .34), limestone=(.59, .53, .42), rock=(.28, .24, .18), sand=(.60, .52, .40), mosaic=(.26, .33, .30), medallion=(.39, .35, .28), bronze=(.24, .24, .15), trim=(.52, .47, .37), panel=(.54, .48, .38))
MATS = list(ALB)
SUN = 3.1
PB = (-14, 14, -98, 18); PN = (56, 232)   # 光の地図の範囲と升目
def probe_h(x, z):
    """歩く床のおおよその高さ"""
    return np.interp(-np.asarray(z), [14, 14.2, 17.4, 42.1, 45, 69, 76.2], [0, 0, 1.8, 1.8, 3.4, 3.4, 6.6])
def build_arrays(area):
    ps = [p for p in W.patches if p['area'] == area]; dens = pack_charts(ps, SIZE[area]); V = []; F = []; U1 = []; U0 = []; N = []; M = []; o = 0
    for p in ps:
        a, b = p['P'].shape[:2]; V.append(p['P'].reshape(-1, 3)); N.append(p['N'].reshape(-1, 3)); U0.append(p['uv'].reshape(-1, 2)); U1.append(p['uv1'].reshape(-1, 2)); i = np.arange(a*b).reshape(a, b)+o
        F.append(np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)); M.append(np.full(len(F[-1]), MATS.index(p['mat']))); o += a*b
    return dict(V=np.concatenate(V), N=np.concatenate(N), U0=np.concatenate(U0), U1=np.concatenate(U1), F=np.concatenate(F), M=np.concatenate(M), dens=dens)

if MODE in ('bake', 'preview'):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'AUTO'
    G = lambda v: np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1)
    mats = {}
    for m in MATS:
        k = bpy.data.materials.new(m); k.use_nodes = True; nt = k.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (*ALB[m], 1); nt.links.new(d.outputs[0], o.inputs[0]); t = nt.nodes.new('ShaderNodeTexImage'); t.name = 'BAKE'; nt.nodes.active = t; mats[m] = k
    objs = {}
    for a in range(5):
        d = build_arrays(a); me = bpy.data.meshes.new(f'a{a}'); nv = len(d['V']); nf = len(d['F']); me.vertices.add(nv); me.vertices.foreach_set('co', G(d['V']).ravel()); me.loops.add(nf*4); me.loops.foreach_set('vertex_index', d['F'].ravel()); me.polygons.add(nf); me.polygons.foreach_set('loop_start', np.arange(nf)*4); me.polygons.foreach_set('material_index', d['M'])
        uv = me.uv_layers.new(name='lm'); uv.data.foreach_set('uv', d['U1'][d['F'].ravel()].ravel()); 
        for m in MATS: me.materials.append(mats[m])
        me.update(calc_edges=True); me.validate(); me.normals_split_custom_set_from_vertices(G(d['N'])); o = bpy.data.objects.new(f'a{a}', me); sc.collection.objects.link(o); objs[a] = o
    # 部品：影と照り返しのためだけに置く
    import props, decor
    PR = props.all_props(); PM = {}
    def pmesh(k, open_=1.):
        if k in PM: return PM[k]
        d = PR[k]; V = d['V'].copy(); X = d['X']; m = X[:, 3] > .5
        if m.any(): th = .30+.45*X[m, 2]; p = V[m]; q = th*(.6+.4*X[m, 1]); y2 = p[:, 1]*np.cos(q)+p[:, 2]*np.sin(q); z2 = p[:, 2]*np.cos(q)-p[:, 1]*np.sin(q)+.1; an = X[m, 0]; V[m] = np.stack([p[:, 0]*np.cos(an)+z2*np.sin(an), y2+.24, z2*np.cos(an)-p[:, 0]*np.sin(an)], -1)
        me = bpy.data.meshes.new(k); me.from_pydata(G(V).tolist(), [], d['F'].tolist()); mt = bpy.data.materials.new(k); mt.use_nodes = True; c = d['C'][:, :3].mean(0); nt = mt.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); f = nt.nodes.new('ShaderNodeBsdfDiffuse'); f.inputs[0].default_value = (*c, 1); nt.links.new(f.outputs[0], o.inputs[0]); me.materials.append(mt); PM[k] = me; return me
    def place(k, x, y, z, yaw=0, s=1):
        o = bpy.data.objects.new(k, pmesh(k)); o.location = (x, -z, y); o.rotation_euler = (0, 0, yaw); o.scale = (s, s, s); sc.collection.objects.link(o)
    for d in decor.D: place(*d[:6])
    for v in L['valves'].values():
        if not v.get('wall'): place('post', *v['p'], v['yaw'])
    # 光の地図：歩ける高さに浮かべた見えない布で、動く物が受ける光を測る
    pm = bpy.data.meshes.new('probe'); nx, nz = PN; xs = np.linspace(PB[0], PB[1], nx+1); zs = np.linspace(PB[2], PB[3], nz+1); XX, ZZ = np.meshgrid(xs, zs, indexing='ij'); YY = probe_h(XX, ZZ)+.75; v = np.stack([XX, -ZZ, YY], -1).reshape(-1, 3); i = np.arange((nx+1)*(nz+1)).reshape(nx+1, nz+1); f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4); pm.from_pydata(v.tolist(), [], f.tolist()); uv = pm.uv_layers.new(name='lm'); UVV = np.stack([(XX-PB[0])/(PB[1]-PB[0]), (ZZ-PB[2])/(PB[3]-PB[2])], -1).reshape(-1, 2); uv.data.foreach_set('uv', UVV[f.ravel()].ravel()); pm.materials.append(mats['limestone']); pm.update()
    po = bpy.data.objects.new('probe', pm); sc.collection.objects.link(po); objs[5] = po
    if pm.polygons[0].normal.z < 0: pm.flip_normals()
    for at in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_shadow', 'visible_transmission'): setattr(po, at, False)
    w = bpy.data.worlds.new('sea'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sx.inputs[0]); mp = nt.nodes.new('ShaderNodeMath'); mp.operation = 'MULTIPLY_ADD'; mp.inputs[1].default_value = .5; mp.inputs[2].default_value = .5; nt.links.new(sx.outputs[2], mp.inputs[0]); nt.links.new(mp.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
    e = cr.color_ramp.elements; e[0].position = .44; e[0].color = (.02, .075, .105, 1); e[1].position = 1; e[1].color = (.80, 1.0, .96, 1)
    for ps, c in ((.52, (.055, .20, .27, 1)), (.66, (.13, .40, .48, 1)), (.84, (.36, .74, .78, 1))): q = e.new(ps); q.color = c
    su = bpy.data.lights.new('sun', 'SUN'); su.energy = SUN; su.angle = .035; su.color = (1.0, .93, .78); so = bpy.data.objects.new('sun', su); from mathutils import Vector
    s = L['sun']; so.rotation_euler = Vector((s[0], -s[2], s[1])).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(so)
    lob = {0: [], 1: []}
    for l in L['lamps']:
        q = bpy.data.lights.new('l', 'POINT'); q.energy = 62; q.color = (1, 1, 1); q.shadow_soft_size = .2; o = bpy.data.objects.new('l', q); o.location = (l['p'][0], -l['p'][2], l['p'][1]+.05); sc.collection.objects.link(o); lob[l['g']].append(o)
    def light(world, sun, g):
        bg.inputs[1].default_value = 1.15 if world else 0; so.hide_render = not sun
        for k in (0, 1):
            for o in lob[k]: o.hide_render = k != g
    if MODE == 'preview':
        light(True, True, int(sys.argv[3]) if len(sys.argv) > 3 else None)
        sc.render.resolution_x = 960; sc.render.resolution_y = 620; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'; sc.cycles.max_bounces = 4
        cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.lens = 24
        VV = [((0, 4.2, 15.5), (0, 1.2, -4)), ((5, 5.5, -1), (-5.5, .3, -10)), ((0, 5.8, -16.5), (0, 3, -36)), ((-7, 5.5, -46), (2, 2.5, -62)), ((0, 9.8, -72), (0, 7.6, -88)), ((30, 26, 16), (0, 0, -36))]
        sel = [int(q) for q in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(len(VV))
        for i in sel:
            p, t = VV[i]; g = lambda v: Vector((v[0], -v[2], v[1])); co.location = g(p); co.rotation_euler = (g(t)-g(p)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{OUT}/pv{i}.png'; bpy.ops.render.render(write_still=True)
    else:
        a = int(sys.argv[3]); n = SIZE.get(a, 0); nw, nh = (n, n) if a < 5 else (PN[0]*4, PN[1]*4); o = objs[a]; bpy.context.view_layer.objects.active = o; o.select_set(True); sc.render.bake.margin = 4; sc.render.bake.use_clear = True; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = False; sc.cycles.use_denoising = True
        spp = float(os.environ.get('SPP', 1))
        for nm, cfg, sp, flt in (('full', (True, True, None), 160, {'DIRECT', 'INDIRECT'}), ('sun', (False, True, None), 24, {'DIRECT'}), ('la', (False, False, 0), 72, {'DIRECT', 'INDIRECT'}), ('lb', (False, False, 1), 72, {'DIRECT', 'INDIRECT'})):
            if len(sys.argv) > 4 and nm not in sys.argv[4]: continue
            t = time.time(); im = bpy.data.images.new(nm, nw, nh, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
            for m in mats.values(): m.node_tree.nodes['BAKE'].image = im
            light(*cfg); sc.cycles.samples = max(4, int(sp*spp)); bpy.ops.object.bake(type='DIFFUSE', pass_filter=flt, use_clear=True, margin=4)
            px = np.empty(nw*nh*4, np.float32); im.pixels.foreach_get(px); np.save(f'{OUT}/lm{a}_{nm}.npy', px.reshape(nh, nw, 4)[..., :3].astype(np.float16)); print('BAKED', a, nm, round(time.time()-t, 1), 's', flush=True)
