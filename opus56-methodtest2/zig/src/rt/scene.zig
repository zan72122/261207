//! 場面の実行時表現: インスタンス、2段 BVH、光源、遮蔽と透過。
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const ac = @import("accel.zig");
const blob = @import("blob.zig");
const mats = @import("mats.zig");
const body = @import("../ct/body.zig");

pub const Inst = struct {
    blas: *const blob.Blas,
    fwd: v.M34,
    inv: v.M34,
    mat: mats.Mat,
    ident: bool,
    transp: bool, // 影光線が(減衰しながら)通り抜ける
    seed: f32,
    tint: V,
};
pub const Hit = struct {
    t: f32,
    inst: u32,
    prim: u32,
    slot: u32,
    u: f32,
    w: f32,
};
pub const Mask = enum { all, solid, transp };

pub const Scene = struct {
    insts: []Inst,
    nodes: []ac.Node,
    nodes_t: []ac.Node, // 透明体だけの TLAS
    nodes_s: []ac.Node, // 不透明体だけの TLAS
    has_t: bool,
    skin: [2]u32 = .{ 0, 0 }, // 頭・胴

    /// 首の重なり部分では、担当側のメッシュの中を歩かせる(継ぎ目を消す)
    pub inline fn skinInst(s: *const Scene, i: u32, y: f32) u32 {
        if (s.skin[1] == 0) return i;
        return if (y > body.cut_y) s.skin[0] else s.skin[1];
    }

    const Emit = struct {
        pub fn leaf(_: *Emit, r: []const ac.Ref) u32 {
            return r[0].id;
        }
    };
    fn instBox(in: *const Inst) ac.Box {
        const h = in.blas.h;
        var b: ac.Box = .{};
        for (0..8) |i| {
            const p: V = .{ if (i & 1 != 0) h.hi[0] else h.lo[0], if (i & 2 != 0) h.hi[1] else h.lo[1], if (i & 4 != 0) h.hi[2] else h.lo[2] };
            const q = in.fwd.point(p);
            b.grow(q - v.s(1e-3), q + v.s(1e-3));
        }
        return b;
    }
    fn tlas(gpa: std.mem.Allocator, insts: []Inst, m: Mask) ![]ac.Node {
        const refs = try gpa.alloc(ac.Ref, insts.len);
        defer gpa.free(refs);
        var n: usize = 0;
        for (insts, 0..) |*in, i| {
            if (m == .solid and in.transp) continue;
            if (m == .transp and !in.transp) continue;
            const b = instBox(in);
            refs[n] = .{ .lo = b.lo, .hi = b.hi, .id = @intCast(i) };
            n += 1;
        }
        const nodes = try gpa.alloc(ac.Node, n + 8);
        for (0..8) |i| {
            nodes[0].child[i] = ac.EMPTY;
            for (0..3) |a| {
                nodes[0].lo[a][i] = 1e30;
                nodes[0].hi[a][i] = -1e30;
            }
        }
        var em: Emit = .{};
        const B = ac.Builder(Emit, 1);
        const bd = try gpa.create(B);
        defer gpa.destroy(bd);
        bd.* = .{ .refs = refs[0..n], .nodes = nodes, .emit = &em };
        try bd.run(1);
        return nodes;
    }
    pub fn init(gpa: std.mem.Allocator, insts: []Inst) !Scene {
        const nt = try tlas(gpa, insts, .transp);
        var has = false;
        for (insts) |i| has = has or i.transp;
        var sk: [2]u32 = .{ 0, 0 };
        var k: usize = 0;
        for (insts, 0..) |q, i| if (q.mat == .skin and k < 2) {
            sk[k] = @intCast(i);
            k += 1;
        };
        return .{ .skin = sk, .insts = insts, .nodes = try tlas(gpa, insts, .all), .nodes_t = nt, .nodes_s = try tlas(gpa, insts, .solid), .has_t = has };
    }

    const Ctx = struct {
        s: *const Scene,
        o: V,
        d: V,
        h: *Hit,
        skip_i: u32,
        skip_p: u32,
        any: bool,
        pub inline fn leaf(c: @This(), i: u32, tmax: *f32) bool {
            const in = &c.s.insts[i];
            const sk = if (i == c.skip_i) c.skip_p else ac.EMPTY;
            var o = c.o;
            var d = c.d;
            var k: f32 = 1;
            if (!in.ident) {
                o = in.inv.point(o);
                d = in.inv.dir(d);
                k = v.len(d);
                d = d * v.s(1 / k);
            }
            if (c.any) return in.blas.any(o, d, tmax.* * k, sk);
            var rh: ac.RawHit = .{};
            var tm = tmax.* * k;
            in.blas.hit(o, d, &tm, &rh, sk);
            if (rh.prim != ac.EMPTY) {
                tmax.* = tm / k;
                c.h.* = .{ .t = tm / k, .inst = i, .prim = rh.prim, .slot = rh.slot, .u = rh.u, .w = rh.w };
                return true;
            }
            return false;
        }
    };
    pub fn hit(s: *const Scene, o: V, d: V, tmax0: f32, skip_i: u32, skip_p: u32, m: Mask) ?Hit {
        var h: Hit = .{ .t = 1e30, .inst = ac.EMPTY, .prim = 0, .slot = 0, .u = 0, .w = 0 };
        var tmax = tmax0;
        const nodes = switch (m) {
            .all => s.nodes,
            .solid => s.nodes_s,
            .transp => s.nodes_t,
        };
        _ = ac.traverse(nodes.ptr, o, d, &tmax, Ctx{ .s = s, .o = o, .d = d, .h = &h, .skip_i = skip_i, .skip_p = skip_p, .any = false }, false);
        return if (h.inst == ac.EMPTY) null else h;
    }
    pub fn blocked(s: *const Scene, o: V, d: V, tmax0: f32, skip_i: u32, skip_p: u32) bool {
        var h: Hit = undefined;
        var tmax = tmax0;
        return ac.traverse(s.nodes_s.ptr, o, d, &tmax, Ctx{ .s = s, .o = o, .d = d, .h = &h, .skip_i = skip_i, .skip_p = skip_p, .any = true }, true);
    }
};
pub inline fn eps(p: V) f32 {
    return 2e-4 + 4e-6 * @reduce(.Max, @abs(p));
}
