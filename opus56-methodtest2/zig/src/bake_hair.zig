//! ガイド毛 → 子毛への展開(束・うねり・後れ毛)と編み込み
const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const blob = @import("rt/blob.zig");
const com = @import("bake/common.zig");
const vm = @import("base/vm.zig");
const v = @import("rt/v.zig");
const V = v.V;
const hair = @import("ct/hair.zig");
const body = @import("ct/body.zig");
const pose = @import("ct/pose.zig");
const opt = @import("opt");
const F16 = @Vector(16, f32);

const KIDS = 62;
const N = hair.N;
fn rnd(k: u32, s: u32) f32 {
    return vm.rnd01(f32, vm.hash(f32, k *% 2654435761 +% s *% 104729 +% 31));
}
fn gd(t: *const hair.Table, g: usize, i: usize) V {
    return .{ t.p[i][0][g], t.p[i][1][g], t.p[i][2][g] };
}
const Ctx = struct { t: *const hair.Table, out: [][N][4]f32, next: std.atomic.Value(u32) = .init(0) };

fn sdf16(x: *[16]f32, y: *[16]f32, z: *[16]f32, lim: *const [16]f32) void {
    // 本物の皮膚の外へ押し出す
    var p = vm.P3(F16).init(x.*, y.*, z.*);
    for (0..2) |_| {
        const e: f32 = 0.04;
        const k = vm.sp(F16, e);
        const d = body.trunk(F16, p);
        const a = body.trunk(F16, vm.P3(F16).init(p.x + k, p.y, p.z)) - d;
        const b = body.trunk(F16, vm.P3(F16).init(p.x, p.y + k, p.z)) - d;
        const c = body.trunk(F16, vm.P3(F16).init(p.x, p.y, p.z + k)) - d;
        const g = vm.P3(F16).init(a, b, c).norm();
        const push = @max(@as(F16, lim.*) - d, vm.sp(F16, 0));
        p = p.add(g.mul(push));
    }
    x.* = p.x;
    y.* = p.y;
    z.* = p.z;
}
fn worker(c: *Ctx) void {
    while (true) {
        const g = c.next.fetchAdd(1, .monotonic);
        if (g >= hair.G) return;
        const t = c.t;
        const layer = t.layer[g];
        for (0..KIDS) |ki| {
            const k: u32 = @intCast(ki);
            const id = g * KIDS + k;
            // 根のずれ: 頭皮に沿った円板
            const a = 6.2831853 * rnd(id, 1);
            const rr = @sqrt(rnd(id, 2));
            const n0 = v.norm(gd(t, g, 1) - gd(t, g, 0));
            const f0 = v.Frame.of(n0);
            const R: f32 = 0.80;
            const ro = f0.t * v.s(R * rr * @cos(a)) + f0.b * v.s(R * rr * @sin(a));
            const fly = rnd(id, 3) < 0.05;
            const fz: f32 = if (fly) 1.0 else 0.22;
            const endk = 1.0 - 0.20 * rnd(id, 4) - (if (fly) 0.25 * rnd(id, 5) else 0);
            const ph = 6.2831853 * t.ph[g];
            var px: [N]f32 = undefined;
            var py: [N]f32 = undefined;
            var pz: [N]f32 = undefined;
            var lim: [N]f32 = undefined;
            for (0..N) |i| {
                const u = @as(f32, @floatFromInt(i)) / (N - 1) * endk;
                const fi = u * (N - 1);
                const j: usize = @min(N - 2, @as(usize, @intFromFloat(fi)));
                const w = fi - @as(f32, @floatFromInt(j));
                const p1 = gd(t, g, j);
                const p2 = gd(t, g, j + 1);
                const p0 = if (j > 0) gd(t, g, j - 1) else p1 * v.s(2) - p2;
                const p3 = if (j + 2 < N) gd(t, g, j + 2) else p2 * v.s(2) - p1;
                // Catmull–Rom
                const w2 = w * w;
                const w3 = w2 * w;
                var p = (p1 * v.s(2) + (p2 - p0) * v.s(w) + (p0 * v.s(2) - p1 * v.s(5) + p2 * v.s(4) - p3) * v.s(w2) + (p1 * v.s(3) - p0 - p2 * v.s(3) + p3) * v.s(w3)) * v.s(0.5);
                const tg = v.norm(p2 - p1);
                const s = fi * hair.step;
                // 横方向と外方向
                var side = v.cross(tg, V{ 0, 0, 1 });
                if (v.len(side) < 0.1) side = V{ 1, 0, 0 };
                side = v.norm(side);
                const outw = v.cross(side, tg);
                // 束: 根元は広がり、中ほどで寄り、毛先で少しほどける
                const cl = 1 - 0.45 * vm.smooth(4, 26, s) + 0.75 * vm.smooth(38, 68, s);
                // 根元のずれを毛の向きに合わせて運ぶ
                const o1 = v.dot(ro, side);
                const o2 = v.dot(ro, outw) + 0.0;
                const o3 = v.dot(ro, tg);
                const keep = 1 - vm.smooth(0, 5, s);
                p += side * v.s((o1 + o3 * (1 - keep) * 0.6) * cl) + outw * v.s(o2 * cl * 0.8) + tg * v.s(o3 * keep);
                // うねり
                const am = 1.55 * vm.smooth(9, 34, s) * (0.75 + 0.5 * t.ph[g]);
                const wl = 10.5 + 3.0 * layer;
                const q = 6.2831853 * s / wl + ph + 0.35 * (rnd(id, 6) - 0.5);
                p += side * v.s(am * @cos(q)) + outw * v.s(0.75 * am * @sin(q));
                // 細かな乱れ
                const nf = vm.P3(f32).init(s * 0.16 + rnd(id, 7) * 90, rnd(id, 8) * 90, 0.5);
                const nz = fz * vm.smooth(0.5, 14, s);
                p += side * v.s(nz * vm.vnoise(f32, nf, 81)) + outw * v.s(nz * (vm.vnoise(f32, nf, 82) + (if (fly) @as(f32, 0.8) else 0)));
                px[i] = p[0];
                py[i] = p[1];
                pz[i] = p[2];
                lim[i] = if (i == 0) -0.12 else 0.05 + 0.10 * layer;
            }
            var j: usize = 1;
            while (j + 16 <= N + 15) : (j += 16) {
                const b = @min(j, N - 16);
                sdf16(px[b..][0..16], py[b..][0..16], pz[b..][0..16], lim[b..][0..16]);
            }
            const r0: f32 = 0.0056 * (0.85 + 0.3 * rnd(id, 9));
            for (0..N) |i| {
                const s = @as(f32, @floatFromInt(i)) / (N - 1);
                c.out[id][i] = .{ px[i], py[i], pz[i], r0 * (1 - 0.75 * s * s * s) };
            }
        }
    }
}
/// 編み込み: 三つ編みの各束を多数の毛で満たす。道筋は頭局所の楕円体上
fn braid(gpa: std.mem.Allocator, c: *blob.Curves, sgn: f32) !void {
    const M = 190;
    const FIB = 330;
    var ctr: [M]V = undefined;
    var nrm: [M]V = undefined;
    for (0..M) |i| {
        const t = @as(f32, @floatFromInt(i)) / (M - 1);
        // こめかみの上 → 耳の上 → 後頭部
        const az = std.math.lerp(0.50, 3.05, t);
        const y = vm.curve1(&.{ .{ 0, 6.7 }, .{ 0.3, 5.9 }, .{ 0.65, 4.3 }, .{ 1.0, 2.6 } }, t);
        const cy = (y - 2.2) / 8.95;
        const cr = @sqrt(1 - cy * cy);
        const n = v.norm(V{ @sin(az) * cr / 7.15, cy / 8.95, @cos(az) * cr / 9.35 });
        const h: V = .{ @sin(az) * cr * 7.15 * sgn, y, @cos(az) * cr * 9.35 - 0.1 };
        const nn: V = .{ n[0] * sgn, n[1], n[2] };
        const hp = h + nn * v.s(1.35 + 0.25 * @sin(t * 3.1416));
        const w = vm.P3(f32).init(hp[0], hp[1], hp[2]).toWorld(pose.head).addc(pose.head_o);
        const nw = vm.P3(f32).init(nn[0], nn[1], nn[2]).toWorld(pose.head);
        ctr[i] = .{ w.x, w.y, w.z };
        nrm[i] = .{ nw.x, nw.y, nw.z };
    }
    for (0..3) |st| {
        for (0..FIB) |fi| {
            const id: u32 = @intCast(900000 + st * FIB + fi + @as(usize, if (sgn > 0) 0 else 50000));
            const a = 6.2831853 * rnd(id, 1);
            const r = 0.40 * @sqrt(rnd(id, 2));
            try c.begin(gpa, 0.25 + 0.6 * rnd(id, 3));
            var s: f32 = 0;
            const fz = if (rnd(id, 5) < 0.05) @as(f32, 0.16) else 0.03;
            for (0..M) |i| {
                const im0 = if (i > 0) i - 1 else 0;
                const k1 = if (i + 1 < M) i + 1 else i;
                const tg = v.norm(ctr[k1] - ctr[im0]);
                const n = v.norm(nrm[i] - tg * v.s(v.dot(nrm[i], tg)));
                const b = v.cross(tg, n);
                if (i > 0) s += v.len(ctr[i] - ctr[i - 1]);
                const ph = s * 6.2831853 / 4.3 + @as(f32, @floatFromInt(st)) * 2.0943951;
                const taper = 0.62 + 0.38 * vm.smooth(0, 5, s);
                // 三つ編みの8の字
                const bx = 0.78 * @sin(ph) * taper;
                const by = 0.36 * @sin(2 * ph) * taper;
                // 束の中の毛は束の向きに対して扁平
                const rot = a + 0.25 * s;
                const q: f32 = 1.15 * taper;
                const p = ctr[i] + b * v.s(bx + q * r * @cos(rot) + fz * vm.vnoise(f32, .{ .x = s * 0.7 + rnd(id, 6) * 50, .y = 0.5, .z = 1.5 }, 83)) + n * v.s(by + q * r * 0.85 * @sin(rot) + fz * vm.vnoise(f32, .{ .x = s * 0.7 + rnd(id, 7) * 50, .y = 0.5, .z = 1.5 }, 84));
                try c.pts.append(gpa, .{ p[0], p[1], p[2], 0.0056 });
            }
        }
    }
}
pub fn main(init: std.process.Init.Minimal) !void {
    const gpa = std.heap.smp_allocator;
    var c: blob.Curves = .{};
    const t: *const hair.Table = if (comptime opt.comptime_bake) &hair.solved else blk: {
        const q = try gpa.create(hair.Table);
        hair.native(q);
        break :blk q;
    };
    const out = try gpa.alloc([N][4]f32, hair.G * KIDS);
    var cx: Ctx = .{ .t = t, .out = out };
    var th: [3]std.Thread = undefined;
    for (&th) |*q| q.* = try std.Thread.spawn(.{ .stack_size = 16 << 20 }, worker, .{&cx});
    worker(&cx);
    for (th) |q| q.join();
    for (out, 0..) |*o, i| {
        try c.begin(gpa, rnd(@intCast(i), 11) * 0.45 + 0.55 * t.ph[i / KIDS]);
        try c.pts.appendSlice(gpa, o);
    }
    try braid(gpa, &c, 1);
    try braid(gpa, &c, -1);
    try c.save(gpa, com.outPath(init));
}
