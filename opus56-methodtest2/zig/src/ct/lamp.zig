//! 氷のシャンデリア。原点 = chandelier_pos
const std = @import("std");
const vm = @import("../base/vm.zig");
const lay = @import("layout.zig");
const arch = @import("arch.zig");
const dress = @import("dress.zig");
const sp = vm.sp;
const pi = std.math.pi;
const Out = arch.Out;
fn P(comptime T: type) type {
    return vm.P3(T);
}
/// 氷の輪(断面は繰形、上面に雫の彫り)
fn RingG(comptime rad: f32, comptime y0: f32, comptime w: f32, comptime h: f32, comptime lobes: f32) type {
    return struct {
        pub const nu = 28;
        pub const nv = 400;
        pub const wrap_u = true;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const a = u * sp(T, 2 * pi);
            const b = v * sp(T, 2 * pi);
            const c = vm.cos(a);
            const s = vm.sin(a);
            const m = sp(T, 1) + sp(T, 0.12) * vm.cos(a * sp(T, 5));
            const sc = vm.cos(b * sp(T, lobes));
            const r = sp(T, rad) + c * sp(T, w) * m;
            const y = sp(T, y0) + s * sp(T, h) * m - sc * sp(T, h * 0.35);
            return .{ .p = P(T).init(r * vm.cos(b), y, r * vm.sin(b)), .a = .{ sp(T, 0), v } };
        }
    };
}
pub const RingA = RingG(96, -2, 3.4, 5.2, 12);
pub const RingB = RingG(54, 40, 2.8, 4.4, 6);
pub const RingC = RingG(20, 74, 2.4, 3.4, 6);
pub const RingD = RingG(24, -34, 2.6, 3.6, 6);
/// S 字の腕: 中心柱 → 灯の下
fn Arms(comptime n: usize, comptime r0: f32, comptime y0: f32, comptime r1: f32, comptime y1: f32, comptime sag: f32, comptime off: f32) type {
    return struct {
        const NV = 40;
        pub const nu = 12;
        pub const nv = n * NV;
        pub const block = NV;
        pub const wrap_u = true;
        pub fn f(comptime T: type, u: T, v: T) Out(T) {
            const row = @floor(v * sp(T, @as(f32, nv - 1)) + sp(T, 0.5));
            const k = @floor((row + sp(T, 0.01)) * sp(T, 1.0 / @as(f32, NV)));
            const t = (row - k * sp(T, NV)) * sp(T, 1.0 / @as(f32, NV - 1));
            const az = (k + sp(T, off)) * sp(T, 2 * pi / @as(f32, n));
            const c = curve(T, t);
            const e = sp(T, 0.01);
            const c2 = curve(T, t + e);
            const dx = c2[0] - c[0];
            const dy = c2[1] - c[1];
            const l = sp(T, 1) / @sqrt(dx * dx + dy * dy);
            const a = u * sp(T, 2 * pi);
            const end = vm.sqrt0(T, vm.sat(t * sp(T, 60))) * vm.sqrt0(T, vm.sat((sp(T, 1) - t) * sp(T, 60)));
            const r = (sp(T, 1.75) - t * sp(T, 0.55)) * end;
            const rr = c[0] - dy * l * vm.cos(a) * r;
            const y = c[1] + dx * l * vm.cos(a) * r;
            const z = vm.sin(a) * r;
            return .{ .p = P(T).init(rr * vm.cos(az) - z * vm.sin(az), y, rr * vm.sin(az) + z * vm.cos(az)), .a = .{ sp(T, 0), t } };
        }
        fn curve(comptime T: type, t: T) [2]T {
            const r = sp(T, r0) + sp(T, r1 - r0) * t;
            const y = sp(T, y0) + sp(T, y1 - y0) * t - vm.sin(t * sp(T, pi)) * sp(T, sag) + vm.sin(t * sp(T, 2 * pi)) * sp(T, sag * 0.45);
            return .{ r, y };
        }
    };
}
pub const ArmsA = Arms(12, 4, -14, 96, 7, 24, 0);
pub const ArmsB = Arms(6, 3, 34, 54, 49, 13, 0.5);
/// 中心の柱(ろくろ形)
pub const Shaft = struct {
    pub const nu = 36;
    pub const nv = 200;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const y = sp(T, -46) + v * sp(T, 160);
        const r = vm.curve1(&.{ .{ -46, 0.2 }, .{ -42, 4.5 }, .{ -34, 9 }, .{ -24, 6 }, .{ -14, 10.5 }, .{ -4, 4.5 }, .{ 14, 4.0 }, .{ 24, 8.0 }, .{ 34, 9.0 }, .{ 44, 4.0 }, .{ 62, 3.4 }, .{ 74, 7.5 }, .{ 84, 3.0 }, .{ 100, 2.4 }, .{ 114, 0.2 } }, y);
        const a = u * sp(T, 2 * pi);
        const g = sp(T, 1) + sp(T, 0.06) * vm.cos(a * sp(T, 12));
        return .{ .p = P(T).init(r * g * vm.cos(a), y, r * g * vm.sin(a)), .a = .{ sp(T, 0), v } };
    }
};
/// 灯の受け皿(銀)。原点=灯の中心
pub const Cup = struct {
    pub const nu = 28;
    pub const nv = 40;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const y = vm.curve1(&.{ .{ 0, -8.5 }, .{ 0.2, -7.6 }, .{ 0.5, -5.6 }, .{ 0.62, -5.2 }, .{ 0.7, -4.8 }, .{ 0.85, -2.4 }, .{ 1.0, -1.9 } }, v);
        const r = vm.curve1(&.{ .{ 0, 0.05 }, .{ 0.2, 1.4 }, .{ 0.5, 4.8 }, .{ 0.62, 5.4 }, .{ 0.7, 1.5 }, .{ 0.85, 1.35 }, .{ 1.0, 0.05 } }, v);
        const a = u * sp(T, 2 * pi);
        const g = sp(T, 1) + sp(T, 0.07) * vm.cos(a * sp(T, 7)) * vm.smooth(0.3, 0.6, v) * vm.smooth(0.72, 0.6, v);
        return .{ .p = P(T).init(r * g * vm.cos(a), y, r * g * vm.sin(a)), .a = .{ sp(T, 0), v } };
    }
};
/// 灯の球(発光)。炎の形にわずかに伸ばす
pub const Flame = struct {
    pub const nu = 20;
    pub const nv = 16;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const th = v * sp(T, pi);
        const a = u * sp(T, 2 * pi);
        const r = vm.sin(th) * sp(T, lay.lamp_r);
        return .{ .p = P(T).init(r * vm.cos(a), -vm.cos(th) * sp(T, lay.lamp_r), r * vm.sin(a)), .a = .{ sp(T, 0), sp(T, 0) } };
    }
};
pub const Crystal = dress.Drop(6, 7.5, 1.55);
pub const CrystalBig = dress.Drop(8, 15, 3.6);
/// 吊り鎖
pub const Chain = struct {
    pub const nu = 8;
    pub const nv = 200;
    pub const wrap_u = true;
    pub fn f(comptime T: type, u: T, v: T) Out(T) {
        const a = u * sp(T, 2 * pi);
        const y = sp(T, 112) + v * sp(T, 700);
        const r = sp(T, 0.7) + sp(T, 0.45) * vm.sin(y * sp(T, 0.9));
        return .{ .p = P(T).init(r * vm.cos(a), y, r * vm.sin(a)), .a = .{ sp(T, 0), v } };
    }
};
/// 結晶の吊り位置: 輪の下と、輪と輪をつなぐ懸垂線
pub const Hang = struct { p: [3]f32, s: f32, big: bool, seed: f32 };
pub const hangs: []const Hang = blk: {
    @setEvalBranchQuota(1000000);
    var r: []const Hang = &.{};
    const rings = [_][4]f32{ .{ 96, -8, 48, 1 }, .{ 54, 35, 24, 1 }, .{ 24, -38, 12, 1.0 }, .{ 20, 70, 12, 0.8 } };
    for (rings) |q| {
        const n: usize = @intFromFloat(q[2]);
        for (0..n) |i| {
            const a = (@as(f32, @floatFromInt(i)) + 0.5) * 2 * pi / q[2];
            const big = i % 4 == 1 and q[0] > 50;
            const dy: f32 = if (i % 2 == 0) 0 else -1.5;
            r = r ++ .{Hang{ .p = .{ q[0] * vm.cos(a), q[1] + dy, q[0] * vm.sin(a) }, .s = q[3], .big = big, .seed = vm.rnd01(f32, vm.hash(f32, @intCast(i * 31 + n))) }};
        }
    }
    // 懸垂線
    const fest = [_][5]f32{ .{ 96, 4, 54, 38, 12 }, .{ 54, 44, 20, 74, 6 } };
    for (fest) |q| {
        const n: usize = @intFromFloat(q[4]);
        for (0..n) |i| {
            const a = (@as(f32, @floatFromInt(i)) + 0.5) * 2 * pi / q[4];
            for (1..9) |j| {
                const t = @as(f32, @floatFromInt(j)) / 9.0;
                const rr = q[0] + (q[2] - q[0]) * t;
                const y = q[1] + (q[3] - q[1]) * t - vm.sin(pi * t) * 13;
                r = r ++ .{Hang{ .p = .{ rr * vm.cos(a), y, rr * vm.sin(a) }, .s = 0.62, .big = false, .seed = t }};
            }
        }
    }
    r = r ++ .{Hang{ .p = .{ 0, -44, 0 }, .s = 1.5, .big = true, .seed = 0.5 }};
    break :blk r;
};
