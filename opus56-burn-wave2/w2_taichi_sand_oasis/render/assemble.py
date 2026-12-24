"""区画の出力（原型＋配置）を Blender のインスタンスに組み立てる"""
import bpy, os, json, math, numpy as np
from core.paths import ROOT
from render import world as W, matlib
def proto_mesh(name, P, F, M, T, names):
    me = W.raw_mesh(name, P, F, {'tint': T.astype('f4')}, mats=[matlib.get(n) for n in names], mi=M); me.set_sharp_from_angle(angle=math.radians(38)); return me
def instancer(name, me, X):
    o = bpy.data.objects.new('P_' + name, me); col = bpy.data.collections.get('protos')
    if col is None: col = bpy.data.collections.new('protos'); 
    col.objects.link(o); pm = bpy.data.meshes.new('I_' + name); pm.vertices.add(len(X)); pm.vertices.foreach_set('co', X[:, :3].astype('f4').ravel())
    for a, v in (('irot', X[:, 3:6]), ('iscale', X[:, 6:9]), ('itint', X[:, 9:12])): pm.attributes.new(a, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', v.astype('f4').ravel())
    io = W.link('I_' + name, pm); g = bpy.data.node_groups.new('G_' + name, 'GeometryNodeTree'); g.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry'); n = lambda t: g.nodes.new(t); i, u = n('NodeGroupInput'), n('NodeGroupOutput'); m = n('GeometryNodeMeshToPoints'); ip = n('GeometryNodeInstanceOnPoints'); oi = n('GeometryNodeObjectInfo'); oi.inputs['Object'].default_value = o; oi.inputs['As Instance'].default_value = True
    def at(a): q = n('GeometryNodeInputNamedAttribute'); q.data_type = 'FLOAT_VECTOR'; q.inputs['Name'].default_value = a; return q.outputs[0]
    e = n('FunctionNodeEulerToRotation'); L = g.links.new; L(at('irot'), e.inputs[0]); L(i.outputs[0], m.inputs[0]); L(m.outputs[0], ip.inputs['Points']); L(oi.outputs['Geometry'], ip.inputs['Instance']); L(e.outputs[0], ip.inputs['Rotation']); L(at('iscale'), ip.inputs['Scale']); L(ip.outputs[0], u.inputs[0]); md = io.modifiers.new('g', 'NODES'); md.node_group = g; return io
def zones(): d = os.path.join(ROOT, 'zones'); return sorted(z for z in os.listdir(d) if not z.startswith('_') and os.path.exists(os.path.join(d, z, 'out', 'geo.npz')))
def load_zone(z, cam=None, only=None):
    d = os.path.join(ROOT, 'zones', z, 'out'); A = np.load(os.path.join(d, 'geo.npz')); info = json.load(open(os.path.join(d, 'mats.json'))); nt = 0; ni = 0
    for n, names in info.items():
        if only and n not in only: continue
        X = A[n + '|X'].copy(); r2 = X[:, 0] ** 2 + X[:, 1] ** 2; X[:, 2] -= r2 / (2 * 6.371e6); me = proto_mesh(f'{z}.{n}', A[n + '|P'], A[n + '|F'], A[n + '|M'], A[n + '|T'], names); instancer(f'{z}.{n}', me, X); nt += len(A[n + '|F']); ni += len(X)
    print(f'{z}: 原型 {len(info)} 個体 {ni} 固有三角形 {nt/1e6:.2f}M'); return ni
def build(T, cam, at, s, name): 
    matlib.clear()
    for z in zones(): load_zone(z, cam)
