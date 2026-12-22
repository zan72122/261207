//! まつ毛・眉毛の生え方
const std = @import("std");
const vm = @import("../base/vm.zig");
const pose = @import("pose.zig");
const face = @import("face.zig");
const body = @import("body.zig");
const blob = @import("../rt/blob.zig");
const eyes = @import("eyes.zig");
const P = vm.P3(f32);
const V3 = pose.V3;
const F = f32;

fn rnd(k: u32, s: u32) f32 {
    return vm.rnd01(f32, vm.hash(f32, k *% 7919 +% s *% 104729 +% 17));
}
fn put(gpa: std.mem.Allocator, c: *blob.Curves, h: P, r: f32) !void {
    const p = h.toWorld(pose.head).addc(pose.head_o);
    try c.pts.append(gpa, .{ p.x, p.y, p.z, r });
}
fn skinD(h: P) f32 {
    return face.skin(f32, h);
}
fn grad(h: P) P {
    const e: f32 = 0.01;
    return P.init(
        skinD(P.init(h.x + e, h.y, h.z)) - skinD(P.init(h.x - e, h.y, h.z)),
        skinD(P.init(h.x, h.y + e, h.z)) - skinD(P.init(h.x, h.y - e, h.z)),
        skinD(P.init(h.x, h.y, h.z + e)) - skinD(P.init(h.x, h.y, h.z - e)),
    ).norm();
}
fn drop(h0: P) P {
    // 前方から皮膚へ降ろす
    var h = h0;
    for (0..60) |_| h.z -= skinD(h) * 0.7;
    return h;
}
pub fn lashes(gpa: std.mem.Allocator, c: *blob.Curves) !void {
    for ([_]f32{ 1, -1 }) |sgn| {
        const sd: u32 = if (sgn > 0) 0 else 50000;
        for ([_]bool{ true, false }) |upper| {
            const n: u32 = if (upper) 230 else 90;
            for (0..n) |ii| {
                const i: u32 = @intCast(ii);
                const k = i + sd + @as(u32, if (upper) 0 else 9000);
                const t = (@as(f32, @floatFromInt(i)) + 0.7 * rnd(k, 1)) / @as(f32, @floatFromInt(n));
                const u = if (upper) -0.90 + 1.90 * t else -0.72 + 1.62 * t;
                const uc = std.math.clamp(u, -1, 1);
                const m = if (upper) face.lidUp(uc) else face.lidLo(uc);
                const x = uc * face.eye_half;
                // まぶた縁の厚みの前寄りに根を置く
                const a = x / (face.eye_r[0] + 0.09);
                const y0 = m + (if (upper) @as(f32, 0.015) else -0.015);
                const b = y0 / (face.eye_r[1] + 0.09);
                const z = (face.eye_r[2] + 0.095) * @sqrt(@max(0.02, 1 - a * a - b * b));
                // 長さ: 上は目尻寄りで最長。束感のため隣同士の先を寄せる
                const cl = @floor(t * 26.0);
                const cc = (cl + 0.5) / 26.0;
                const lat = u * 0.75 + (cc - t) * 5.0 + 0.16 * (rnd(k, 2) - 0.5);
                const env = if (upper) vm.curve1(&.{ .{ -1, 0.45 }, .{ -0.5, 0.72 }, .{ 0.2, 0.95 }, .{ 0.75, 1.05 }, .{ 1.0, 0.85 } }, uc) else vm.curve1(&.{ .{ -0.75, 0.3 }, .{ 0.3, 0.42 }, .{ 0.75, 0.50 }, .{ 1.0, 0.42 } }, uc);
                const L = env * (0.78 + 0.32 * rnd(k, 3)) * (if (upper) @as(f32, 1.12) else 0.84);
                try c.begin(gpa, rnd(k, 4));
                const N = 10;
                var p = P.init(x, y0, z);
                var ang: f32 = if (upper) 0.02 else -0.35; // 仰角
                for (0..N) |j| {
                    const s: f32 = @as(f32, @floatFromInt(j)) / (N - 1);
                    var h = p.toWorld(face.eye_m).addc(face.eye_c);
                    h.x *= sgn;
                    const r0: f32 = if (upper) 0.0132 else 0.0066;
                    try put(gpa, c, h, r0 * (1 - 0.86 * s * s) + 0.0004);
                    const st = L / (N - 1);
                    const d = P.init(@sin(lat) * @cos(ang), @sin(ang), @cos(lat) * @cos(ang) + 0.05).norm();
                    p = p.add(d.mul(st));
                    ang += (if (upper) 1.62 * (0.35 + 1.3 * s) else -0.35 * (0.4 + s)) / @as(f32, N - 1);
                }
            }
        }
    }
}
pub fn brows(gpa: std.mem.Allocator, c: *blob.Curves) !void {
    // 眉の中心線(頭局所、|x| 空間): 眉頭→眉山→眉尻
    const cy: []const [2]f32 = &.{ .{ 0, 1.86 }, .{ 0.35, 2.12 }, .{ 0.66, 2.34 }, .{ 1.0, 1.90 } };
    const wd: []const [2]f32 = &.{ .{ 0, 0.27 }, .{ 0.12, 0.38 }, .{ 0.5, 0.36 }, .{ 0.8, 0.22 }, .{ 1.0, 0.06 } };
    const an: []const [2]f32 = &.{ .{ 0, 1.15 }, .{ 0.12, 0.72 }, .{ 0.4, 0.33 }, .{ 0.66, 0.02 }, .{ 1.0, -0.42 } };
    for ([_]f32{ 1, -1 }) |sgn| {
        const sd: u32 = if (sgn > 0) 0 else 70000;
        const n = 1050;
        for (0..n) |ii| {
            const k: u32 = @as(u32, @intCast(ii)) + sd;
            const t = std.math.pow(f32, (@as(f32, @floatFromInt(ii)) + rnd(k, 1)) / n, 0.93);
            const v = (rnd(k, 2) + rnd(k, 3)) - 1; // 中央が濃い
            const x = 1.28 + 3.55 * t;
            const y = vm.curve1(cy, t) + v * vm.curve1(wd, t);
            var a = vm.curve1(an, t) - 0.42 * v + 0.28 * (rnd(k, 4) - 0.5);
            const L = 0.62 * (0.7 + 0.5 * rnd(k, 5)) * (1 - 0.25 * t);
            var p = drop(P.init(x, y, 11.5));
            try c.begin(gpa, rnd(k, 6));
            const N = 7;
            for (0..N) |j| {
                const s: f32 = @as(f32, @floatFromInt(j)) / (N - 1);
                const g = grad(p);
                // 皮膚からの浮き
                const q = p.add(g.mul(-0.01 + 0.075 * s * (1 - 0.4 * s)));
                try put(gpa, c, P.init(q.x * sgn, q.y, q.z), 0.0068 * (1 - 0.8 * s * s) + 0.0004);
                // 接平面に沿って進む
                var d = P.init(@cos(a), @sin(a), 0);
                d = d.sub(g.mul(d.dot(g))).norm();
                p = p.add(d.mul(L / (N - 1)));
                p = p.sub(g.mul(skinD(p)));
                a -= 0.06;
            }
        }
    }
}
