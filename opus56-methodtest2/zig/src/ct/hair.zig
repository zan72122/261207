//! 髪の設計図。1024 本のガイド毛を @Vector(1024) の1レーン=1本として同時に積分する。
//! 衝突は軽い代理形状(楕円体と丸錐)なので comptime でも解ける。
const std = @import("std");
const vm = @import("../base/vm.zig");
const sd = @import("sdf.zig");
const pose = @import("pose.zig");
const sp = vm.sp;
const K = []const [2]f32;

pub const G = 1024; // ガイド本数
pub const N = 56; // 1本の点数
pub const step: f32 = 1.25;

/// 生え際: 正面からの角 θ → 高さ(頭局所 y)
pub const line: K = &.{ .{ 0, 6.15 }, .{ 0.30, 6.25 }, .{ 0.62, 5.35 }, .{ 0.88, 3.6 }, .{ 1.08, 1.9 }, .{ 1.25, 0.2 }, .{ 1.38, -0.6 }, .{ 1.52, 0.9 }, .{ 1.85, 0.2 }, .{ 2.10, -2.8 }, .{ 2.6, -5.0 }, .{ 3.1416, -5.6 } };
pub const part_x: f32 = -1.5; // 分け目(本人の右寄り)

pub fn proxy(comptime T: type, p: vm.P3(T)) T {
    const h = p.subc(pose.head_o).toLocal(pose.head);
    var d = sd.ellipsoid(T, h.subc(.{ 0, 2.2, -0.1 }), .{ 7.15, 8.95, 9.35 });
    d = @min(d, sd.ellipsoid(T, h.subc(.{ 0, -3.2, 2.6 }), .{ 5.9, 7.0, 6.2 }));
    d = vm.smin(d, sd.cone(T, p, .{ 0, 138, -3.6 }, .{ 0, 153, -1.0 }, 4.7, 4.3), 1.5);
    const q = vm.P3(T).init(@abs(p.x), p.y, p.z);
    d = vm.smin(d, sd.cone(T, q, .{ 2.0, 141.8, -4.4 }, .{ 14.0, 136.6, -2.8 }, 3.4, 4.2), 2.5);
    d = vm.smin(d, sd.ellipsoid(T, q.subc(.{ 0, 124, 0 }), .{ 14.8, 20, 10.6 }), 2.5);
    return d;
}
fn grad(comptime T: type, p: vm.P3(T)) vm.P3(T) {
    const e = sp(T, 0.05);
    const a = proxy(T, vm.P3(T).init(p.x + e, p.y - e, p.z - e));
    const b = proxy(T, vm.P3(T).init(p.x - e, p.y - e, p.z + e));
    const c = proxy(T, vm.P3(T).init(p.x - e, p.y + e, p.z - e));
    const d = proxy(T, vm.P3(T).init(p.x + e, p.y + e, p.z + e));
    return vm.P3(T).init(a - b - c + d, c + d - a - b, b + d - a - c).norm();
}
pub fn Seed(comptime T: type) type {
    return struct { root: vm.P3(T), layer: T, front: T, ph: T, len: T };
}
/// ガイドの根: フィボナッチ球面から頭皮へ。生え際より下のものは畳み込んで上へ戻す
pub fn seed(comptime T: type, idx: T) Seed(T) {
    const U = vm.Like(T, u32);
    const I = vm.Like(T, i32);
    const ii: I = @intFromFloat(idx);
    const uu: U = @bitCast(ii);
    const r1 = vm.rnd01(T, vm.hash(T, uu));
    const r2 = vm.rnd01(T, vm.hash(T, vm.hash(T, uu)));
    const r3 = vm.rnd01(T, vm.hash(T, vm.hash(T, vm.hash(T, uu))));
    const t = (idx + sp(T, 0.5)) * sp(T, 1.0 / @as(f32, G));
    const az = idx * sp(T, 2.39996323) + r1 * sp(T, 0.3); // 黄金角
    const th = az - @floor(az * sp(T, 1.0 / 6.2831853)) * sp(T, 6.2831853); // 0..2π
    const ath = vm.sel(th > sp(T, std.math.pi), sp(T, 6.2831853) - th, th);
    const sgn = vm.sel(th > sp(T, std.math.pi), sp(T, -1), sp(T, 1));
    const y0 = vm.curve1(line, ath);
    // 面積がほぼ一様になるよう高さを割り当てる
    const ytop: f32 = 11.05;
    const k = vm.pow(t, 0.86);
    const y = y0 + (sp(T, ytop) - y0) * (sp(T, 1) - k);
    // 楕円体上の点
    const cy = (y - sp(T, 2.2)) * sp(T, 1.0 / 8.95);
    const cr = @sqrt(@max(sp(T, 1) - vm.sel(cy > sp(T, 0), cy * cy, cy * cy * sp(T, 0.45)), sp(T, 0.0)));
    const h = vm.P3(T).init(vm.sin(ath) * sgn * cr * sp(T, 7.15), y, vm.cos(ath) * cr * sp(T, 9.35) - sp(T, 0.1));
    const p = h.toWorld(pose.head).addc(pose.head_o);
    // 左(カメラ側)のこめかみ付近は一部を肩の前へ流す
    const fr = vm.smooth(1.6, 0.9, ath) * vm.sel(sgn > sp(T, 0), sp(T, 1), sp(T, 0.75)) * vm.smooth(7.0, 3.0, y);
    return .{ .root = p, .layer = r1, .front = vm.sel(r2 < fr * sp(T, 0.75), sp(T, 1), sp(T, 0)), .ph = r3, .len = sp(T, 0.80) + sp(T, 0.22) * r2 };
}
/// 髪の流れの積分。戻り値は点列(行=点、レーン=毛)
pub fn grow(comptime T: type, s: Seed(T)) [N]vm.P3(T) {
    var out: [N]vm.P3(T) = undefined;
    const P = vm.P3(T);
    var p = s.root;
    const h0 = p.subc(pose.head_o).toLocal(pose.head);
    const side = vm.sel(h0.x > sp(T, part_x), sp(T, 1), sp(T, -1));
    const g0 = grad(T, p);
    var dir = g0;
    out[0] = p;
    for (1..N) |i| {
        const fi: f32 = @floatFromInt(i);
        const h = p.subc(pose.head_o).toLocal(pose.head);
        // 頭の上での櫛目
        const ax = h.x * side;
        const ws = vm.smooth(2.5, 6.4, ax);
        const wb = vm.smooth(-1.5, -7.5, h.z);
        const top = P.init(side * sp(T, 0.72), sp(T, 0.02), sp(T, -0.72));
        const sidev = P.init(sp(T, 0), sp(T, -0.78), sp(T, -0.60) * vm.smooth(-7.0, -2.0, h.y));
        const back = P.init(side * sp(T, 0.10), sp(T, -1), sp(T, 0.0));
        const comb = top.mix3(sidev, ws).mix3(back, wb).toWorld(pose.head).norm();
        // 頭を離れたら重力に従う
        const off = vm.smooth(-1.0, -6.0, h.y);
        const fwd = s.front * vm.smooth(-3.0, -9.0, h.y) * vm.smooth(128, 142, p.y);
        const grav = P.init(side * (sp(T, 0.10) + sp(T, 0.10) * s.layer) * vm.smooth(120, 146, p.y) * (sp(T, 1) - s.front * sp(T, 0.4)), sp(T, -1), sp(T, -0.16) * vm.smooth(125, 148, p.y) * (sp(T, 1) - s.front) + sp(T, 0.62) * fwd).norm();
        const want = comb.mix3(grav, off).norm();
        const inert = @min(0.72, 0.25 + 0.12 * fi);
        dir = want.mix3(dir, sp(T, inert)).norm();
        p = p.add(dir.mul(s.len * sp(T, step)));
        // 皮膚からの距離: 根元で立ち上がり、頭頂はふんわり
        const vol = sp(T, 0.25 + 0.55 * (1 - 1.0 / (1 + 0.35 * fi))) + s.layer * (sp(T, 0.95) + sp(T, 1.5) * off);
        const d = proxy(T, p);
        const g = grad(T, p);
        const push = vol - d;
        // 近ければ押し出し、頭の上では引き寄せもする
        const pull = vm.sel(push > sp(T, 0), push * sp(T, 0.85), push * sp(T, 0.35) * (sp(T, 1) - off));
        p = p.add(g.mul(pull));
        dir = p.sub(out[i - 1]).norm();
        out[i] = p;
    }
    return out;
}
fn iota(comptime L: comptime_int, comptime base: f32) @Vector(L, f32) {
    @setEvalBranchQuota(100000);
    var a: [L]f32 = undefined;
    for (&a, 0..) |*x, i| x.* = @as(f32, @floatFromInt(i)) + base;
    return a;
}
pub const Table = struct { p: [N][3][G]f32, layer: [G]f32, front: [G]f32, ph: [G]f32 };
/// コンパイラが解いたガイド毛
pub const solved: Table = blk: {
    @setEvalBranchQuota(2_000_000_000);
    const T = @Vector(G, f32);
    const s = seed(T, iota(G, 0));
    const q = grow(T, s);
    var t: Table = undefined;
    for (0..N) |i| t.p[i] = .{ q[i].x, q[i].y, q[i].z };
    t.layer = s.layer;
    t.front = s.front;
    t.ph = s.ph;
    break :blk t;
};
pub fn native(t: *Table) void {
    const L = 16;
    const T = @Vector(L, f32);
    inline for (0..G / L) |b| {
        const s = seed(T, comptime iota(L, b * L));
        const q = grow(T, s);
        for (0..N) |i| {
            t.p[i][0][b * L ..][0..L].* = q[i].x;
            t.p[i][1][b * L ..][0..L].* = q[i].y;
            t.p[i][2][b * L ..][0..L].* = q[i].z;
        }
        t.layer[b * L ..][0..L].* = s.layer;
        t.front[b * L ..][0..L].* = s.front;
        t.ph[b * L ..][0..L].* = s.ph;
    }
}
/// 編み込みの道筋(t: 0=こめかみ 1=後頭部)。髪の焼き器と、花を挿す comptime 配置の両方が使う
pub fn braidAt(t: f32, sgn: f32) struct { p: pose.V3, n: pose.V3 } {
    const az = 0.50 + (3.05 - 0.50) * t;
    const y = vm.curve1(&.{ .{ 0, 6.7 }, .{ 0.3, 5.9 }, .{ 0.65, 4.3 }, .{ 1.0, 2.6 } }, t);
    const cy = (y - 2.2) / 8.95;
    const cr = @sqrt(1 - cy * cy);
    const sa = vm.sin(az);
    const ca = vm.cos(az);
    const n = pose.norm(.{ sgn * sa * cr / 7.15, cy / 8.95, ca * cr / 9.35 });
    const h: pose.V3 = .{ sa * cr * 7.15 * sgn, y, ca * cr * 9.35 - 0.1 };
    const hp = pose.add(h, pose.scl(n, 1.35 + 0.25 * vm.sin(t * 3.1416)));
    return .{ .p = pose.add(pose.head_o, pose.toWorld(pose.head, hp)), .n = pose.toWorld(pose.head, n) };
}
