# 顔立ちの探索：face_spec の DETAIL/関数に差分を当てた案を、1回の起動で並べて描く（Workbench）
# --var=tmp/vars.json  [{"name":"a","detail":{...},"macro":{...},"set":{"EYE_SCALE":1.3}}, ...]
from mhlib import *
import importlib, bmesh
import face_spec as FS
reset()
VAR = json.load(open(opt('var', os.path.join(TMP, 'vars.json'))))
views = opt('views', 'front,q').split(',')
w = opt('w', 330, int)
s = bpy.context.scene
s.render.engine = 'BLENDER_WORKBENCH'
sh = s.display.shading
sh.light, sh.studio_light, sh.color_type = 'STUDIO', 'Default', 'MATERIAL'
sh.show_cavity = False
sh.studio_light = opt('sl', 'Default')
sh.use_world_space_lighting = False
s.display.render_aa = '8'
s.world = bpy.data.worlds.new('W')
s.render.image_settings.file_format = 'PNG'


def mt(n, c, sp=.2):
    m = bpy.data.materials.new(n); m.diffuse_color = ok(*c); m.roughness = 1 - sp; return m


mk, ml, me_, mi, mp, mh, mb = mt('sk', (.80, .055, 52)), mt('lip', (.68, .11, 18), .4), mt('scl', (.93, .01, 90)), mt('iris', (.50, .09, 180)), mt('pup', (.12, .02, 270)), mt('hair', (.50, .085, 60)), mt('brow', (.45, .06, 60))
out = []
for q in VAR:
    importlib.reload(FS)
    for k, v in q.get('set', {}).items():
        setattr(FS, k, v)
    D = {**FS.DETAIL, **q.get('detail', {})}
    V, F, G = shape({**FS.MACRO, **q.get('macro', {})}, D)
    isb = np.zeros(len(V), bool); isb[G['body']] = True
    ob = mesh_ob('B', V, F, mats=[mk, ml])
    ED = np.array([tuple(e.vertices) for e in ob.data.edges])
    G['_faces'] = [f for f in F if isb[f].all()]
    V = FS.sculpt(V, G, ED)
    ob.data.vertices.foreach_set('co', V.astype(np.float32).ravel())
    c, R = FS.eye(V, G)
    lipv = np.zeros(len(V), bool); lipv[G['lips']] = True
    P = [p for p in ob.data.polygons]
    ob.data.polygons.foreach_set('material_index', np.array([int(lipv[list(p.vertices)].all()) for p in P], np.int32))
    vg = ob.vertex_groups.new(name='keep')
    vg.add(np.nonzero(isb & (V[:, 2] > c[2] - .30))[0].tolist(), 1, 'REPLACE')
    m = ob.modifiers.new('m', 'MASK'); m.vertex_group = 'keep'
    m = ob.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 2
    objs = [ob]
    for sg in (1, -1):
        gz = np.radians(FS.GAZE if not q.get('straight') else (0, 0))
        d = np.array([math.sin(gz[0]) * math.cos(gz[1]), -math.cos(gz[0]) * math.cos(gz[1]), math.sin(gz[1])])
        u = np.cross(d, [0, 0, 1.0]); u /= np.linalg.norm(u); B = np.stack([u, np.cross(u, d), d])
        tl = math.asin(FS.IRIS_R)
        th = np.concatenate([np.linspace(0, tl, 30), np.linspace(tl, math.pi, 40)[1:]])
        a = np.linspace(0, 2 * np.pi, 64, endpoint=False)
        T, A = np.meshgrid(th, a, indexing='ij')
        X = np.stack([np.sin(T) * np.cos(A), np.sin(T) * np.sin(A), np.cos(T)], -1).reshape(-1, 3) * R * .995
        f = grid_faces(len(th), 64, close_v=True)
        tm = T.ravel()[f].mean(1) / tl
        e = mesh_ob('E', X @ B + c * [sg, 1, 1], f, mats=[me_, mi, mp], mat_idx=np.where(tm < FS.PUPIL_R, 2, np.where(tm < 1, 1, 0)))
        objs.append(e)
    # 髪の仮の形：頭より一回り大きい殻から、生え際より前を抜く
    HC = FS.head_center(V, G)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=64, radius=1)
    vs = np.array([v.co for v in bm.verts]); fs = [[v.index for v in f_.verts] for f_ in bm.faces]; bm.free()
    hd = V[isb & (V[:, 2] > c[2])]
    f_, e_ = FS.polar(vs)
    rad = np.array([hd[:, 0].max() + .008, (hd[:, 1].max() - hd[:, 1].min()) / 2 + .010, hd[:, 2].max() - HC[2] + .012])
    cy = (hd[:, 1].max() + hd[:, 1].min()) / 2
    keep = (e_ > FS.hairline(f_)) & (np.abs(f_) < 95) | (np.abs(f_) >= 95)
    vv = vs * rad + [0, cy, HC[2]]
    low = (np.abs(f_) >= 95) & (e_ < 0)
    vv[low, 2] -= .10 * smooth(0, -60, e_[low])
    o2 = mesh_ob('H', vv, [x for x in fs if keep[x].all()], mats=[mh])
    objs.append(o2)
    # 眉の仮線
    for sg in (1, -1):
        t = np.linspace(0, 1, 16)
        W = 1.75 * R
        P_ = np.stack([sg * (c[0] - .85 * R + t * W * 1.05), np.zeros(16), c[2] + .98 * R + .26 * R * np.sin(np.pi * .5 * np.minimum(t / .68, 1)) - .30 * R * np.maximum(t - .68, 0) / .32], 1)
        dg = bpy.context.evaluated_depsgraph_get()
        from mathutils.bvhtree import BVHTree
        bv = BVHTree.FromObject(ob, dg)
        for r_ in P_:
            h = bv.ray_cast(Vector((r_[0], c[1] - .1, r_[2])), Vector((0, 1, 0)))
            r_[1] = h[0].y if h[0] else c[1] - R
        Vt, Ft = tube(P_, .0022 * (1 - .7 * t ** 1.5) * (.6 + .4 * smooth(0, .2, t)), 8)
        objs.append(mesh_ob('Br', Vt, Ft, mats=[mb]))
    tt = np.array([0, c[1] + .06, c[2] - .024])
    s.render.resolution_x, s.render.resolution_y = w, round(w * 1.22)
    for nm in views:
        a = math.radians({'front': 0, 'q': 32, 'ql': -32, 'q2': 52, 'side': 88}[nm])
        camera('C', tt + np.array((math.sin(a) * 1.5, -math.cos(a) * 1.5, 0.02)), tt, lens=165)
        p = os.path.join(TMP, f'fx_{q["name"]}_{nm}.png'); out.append(p)
        render(p, 'C')
    fz = lambda A_: (A_.max(0) - A_.min(0))
    L_ = V[G['lips']]
    face = V[isb & (V[:, 1] < c[1] + .02)]
    chin = V[isb & (np.abs(V[:, 0]) < .01) & (V[:, 1] < c[1] + .01) & (V[:, 2] < L_[:, 2].min())]
    print('NOTE', q['name'], 'R', round(R * 1000, 1), 'eye sep', round(2 * c[0] * 1000, 1), 'lip w', round(fz(L_)[0] * 1000, 1), 'lipz-eye', round((L_[:, 2].mean() - c[2]) * 1000, 1), flush=True)
    for o in objs:
        bpy.data.objects.remove(o)
json.dump(out, open(os.path.join(TMP, 'fx_list.json'), 'w'))
