# 工程2：ポーズ付け。両腕を広げ、手のひらを上へ。結果 → assets/body_posed.blend と pose.json
from mhlib import *
bpy.ops.wm.open_mainfile(filepath=os.path.join(ASSETS, 'body_rest.blend'))
from pose_spec import POSE, ROOT_ROT

ob = bpy.data.objects['Body']
rig = add_rig(ob, verts(ob.data).astype(float), np.load(os.path.join(ASSETS, 'body_groups.npz')))
bpy.context.view_layer.update()
pb = rig.pose.bones
rest = {b.name: rig.matrix_world @ b.matrix.copy() for b in pb}


def rot(name, axis, deg):
    """ボーンをワールド軸まわりに、根元を中心に回す"""
    b = pb[name]
    M = rig.matrix_world @ b.matrix
    h = M.to_translation()
    R = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, Vector(axis)) @ Matrix.Translation(-h)
    b.matrix = rig.matrix_world.inverted() @ (R @ M)
    bpy.context.view_layer.update()


def twist(name, deg):
    """ボーン自身の長手方向の軸で回す"""
    M = rig.matrix_world @ pb[name].matrix
    rot(name, M.to_3x3().col[1].normalized(), deg)


def head_of(n):
    return (rig.matrix_world @ pb[n].matrix).to_translation()


def aim(name, d):
    """ボーンの長手方向を、最短の回転でワールド方向 d へ向ける"""
    M = rig.matrix_world @ pb[name].matrix
    q = M.to_3x3().col[1].normalized().rotation_difference(Vector(d).normalized())
    ax, an = q.to_axis_angle()
    rot(name, ax, math.degrees(an))


def palm_normal(S):
    """手のひら側の法線。L と R で外積の向きが逆になる"""
    w, i, p = head_of(f'wrist.{S}'), head_of(f'finger2-1.{S}'), head_of(f'finger5-1.{S}')
    n = (i - w).cross(p - w).normalized()
    return -n if S == 'L' else n


def palm(S, want, parts):
    M = rig.matrix_world @ pb[parts[-1][0]].matrix
    ax = M.to_3x3().col[1].normalized()
    a, b = palm_normal(S), Vector(want).normalized()
    a, b = (a - ax * a.dot(ax)).normalized(), (b - ax * b.dot(ax)).normalized()
    ang = math.degrees(math.atan2(ax.dot(a.cross(b)), a.dot(b)))
    print('palm twist', S, round(ang, 1))
    for n, w in parts:
        twist(n, ang * w)


def fingers(S, curl, spread):
    """指を手のひら側へ曲げる。curl={指:(付け根,中,先)} 度"""
    for f, cs in curl.items():
        for k, c in enumerate(cs, 1):
            n = f'finger{f}-{k}.{S}'
            across = (head_of(f'finger5-1.{S}') - head_of(f'finger2-1.{S}')).normalized()
            d = (rig.matrix_world @ pb[n].matrix).to_3x3().col[1].normalized()
            pn = palm_normal(S)
            if f == 1:
                across = d.cross(pn).normalized()
            t = Matrix.Rotation(math.radians(5), 3, across) @ d
            sg = 1 if t.dot(pn) > d.dot(pn) else -1
            rot(n, across, sg * c)
        if f in spread:
            rot(f'finger{f}-1.{S}', palm_normal(S), spread[f] * (1 if S == 'L' else -1))


for kind, name, *a in POSE:
    if kind == 'rot':
        rot(name, *a)
    elif kind == 'twist':
        twist(name, *a)
    elif kind == 'aim':
        aim(name, *a)
    elif kind == 'palm':
        palm(name, a[0], [(f'upperarm02.{name}', .15), (f'lowerarm01.{name}', .35), (f'lowerarm02.{name}', .5)])
    elif kind == 'palm2':
        palm(name, a[0], [(f'wrist.{name}', 1.0)])
    elif kind == 'fingers':
        fingers(name, *a)

for m in ob.modifiers:
    if m.type == 'ARMATURE':
        m.use_deform_preserve_volume = True
dg = bpy.context.evaluated_depsgraph_get()
ev = ob.evaluated_get(dg)
P = verts(ev.data).astype(float)
Mw = np.array(ob.matrix_world)
P = P @ Mw[:3, :3].T + Mw[:3, 3]
a = math.radians(ROOT_ROT)
R = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
P = P @ R.T
G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
zmin = P[G['body'], 2].min()
P[:, 2] -= zmin
R4 = Matrix.Translation((0, 0, -zmin)) @ Matrix(R.tolist()).to_4x4()
J = {}
for b in pb:
    M = R4 @ rig.matrix_world @ b.matrix
    J[b.name] = {'M': [list(r) for r in M], 'rest': [list(r) for r in rest[b.name]], 'len': b.length}
json.dump(J, open(os.path.join(ASSETS, 'pose.json'), 'w'))
ob.modifiers.clear()
ob.parent = None
ob.matrix_world = Matrix()
ob.data.vertices.foreach_set('co', P.astype(np.float32).ravel())
ob.data.update()
bpy.data.objects.remove(rig)
save(os.path.join(ASSETS, 'body_posed.blend'))
for k in ('head', 'wrist.L', 'wrist.R', 'upperarm01.L', 'spine01', 'foot.L', 'foot.R'):
    print(k, [round(J[k]['M'][i][3], 3) for i in range(3)])
