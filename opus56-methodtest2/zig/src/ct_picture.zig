//! 限界実験: 絵を丸ごとコンパイラに描かせる。
//! 光線の行進・法線・陰影・OKLCH・ガンマ・PNG の CRC まで全部 Sema が計算し、
//! 実行ファイルには完成した PNG のバイト列だけが残る。実行時の仕事は write(2) が1回だけ。
const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const vm = @import("base/vm.zig");
const col = @import("base/color.zig");
const pose = @import("ct/pose.zig");
const sculpt = @import("ct/sculpt.zig");
const sys = @import("base/sys.zig");
const W = 128;
const H = 96;
const L = 1024;
const T = @Vector(L, f32);
const P = vm.P3(T);
const sp = vm.sp;
const eye = pose.V3{ -6, 168, 170 };
const at = pose.V3{ -47, 152.5, 32 };
const steps = 17;

fn dist(p: P) T {
    return sculpt.uhead(T, p);
}
fn row3(a: pose.V3, b: [3]f32, t: T) [3]T {
    var r: [3]T = undefined;
    for (&r, a, b) |*o, x, y| o.* = sp(T, x) + (sp(T, y - x)) * t;
    return r;
}
fn batch(comptime k: usize) [3][L]f32 {
    const f = pose.norm(pose.sub(at, eye));
    const rt = pose.norm(pose.cross(f, .{ 0, 1, 0 }));
    const up = pose.cross(rt, f);
    var fx: [L]f32 = undefined;
    var fy: [L]f32 = undefined;
    for (0..L) |i| {
        const j = k * L + i;
        fx[i] = (@as(f32, @floatFromInt(j % W)) + 0.5) / H * 2 - @as(f32, W) / H;
        fy[i] = 1 - (@as(f32, @floatFromInt(j / W)) + 0.5) / H * 2;
    }
    const tn = 0.150;
    const x: T = @as(T, fx) * sp(T, tn);
    const y: T = @as(T, fy) * sp(T, tn);
    const d = P.init(x * sp(T, rt[0]) + y * sp(T, up[0]) + sp(T, f[0]), x * sp(T, rt[1]) + y * sp(T, up[1]) + sp(T, f[1]), x * sp(T, rt[2]) + y * sp(T, up[2]) + sp(T, f[2])).norm();
    const o = P.c(eye);
    var t: T = sp(T, 95);
    var dd: T = undefined;
    for (0..steps) |_| {
        dd = dist(o.add(d.mul(t)));
        t += dd * sp(T, 1.0);
    }
    const p = o.add(d.mul(t));
    const e = 0.12;
    const d0 = dist(p);
    const n = P.init(dist(p.subc(.{ -e, 0, 0 })) - d0, dist(p.subc(.{ 0, -e, 0 })) - d0, dist(p.subc(.{ 0, 0, -e })) - d0).norm();
    const hit = vm.smooth(0.55, 0.10, d0);
    // 光: 左奥の窓。厚みの近似 = 光の側へ 3.5cm 進んだ所の深さ
    const ld = comptime pose.norm(.{ -0.62, 0.55, 0.56 });
    const lp = P.c(ld);
    const dif = vm.sat(n.dot(lp) * sp(T, 0.75) + sp(T, 0.25));
    const thick = vm.sat(-dist(p.add(d.mul(sp(T, 3.0)))) * sp(T, 1.0 / 3.0));
    const occ = vm.sat(dist(p.add(n.mul(sp(T, 2.2)))) * sp(T, 1.0 / 2.2));
    const fr = vm.sat(sp(T, 1) + n.dot(d));
    const rim = fr * fr * fr;
    const hv = lp.sub(d).norm();
    const sh = vm.sat(n.dot(hv));
    const spec = vm.pow(sh + sp(T, 1e-4), 46);
    const lit = comptime col.lch(0.965, 0.018, 85);
    const deep = comptime col.lch(0.560, 0.085, 236);
    const rimc = comptime col.lch(0.900, 0.045, 215);
    const bg0 = comptime col.lch(0.800, 0.060, 40);
    const bg1 = comptime col.lch(0.620, 0.075, 240);
    var r: [3][L]f32 = undefined;
    const g = vm.sat(@as(T, fy) * sp(T, 0.45) + sp(T, 0.5));
    for (0..3) |q| {
        const b = sp(T, bg0[q]) + sp(T, bg1[q] - bg0[q]) * g;
        const w = dif * (sp(T, 0.35) + sp(T, 0.65) * occ);
        var c = sp(T, deep[q]) * (sp(T, 0.55) + sp(T, 0.65) * (sp(T, 1) - thick)) + sp(T, lit[q] * 0.80) * w;
        c += sp(T, rimc[q] * 0.40) * rim + sp(T, lit[q] * 0.45) * spec;
        c = b + (c - b) * hit;
        // sRGB(純白・純黒に触れない範囲へ収める)
        const s = vm.pow(vm.clamp(c, 0.0008, 0.97), 1.0 / 2.4) * sp(T, 1.055) - sp(T, 0.055);
        r[q] = vm.clamp(s * sp(T, 255) + sp(T, 0.5), 6, 251);
    }
    return r;
}
fn be32(x: u32) [4]u8 {
    return .{ @truncate(x >> 24), @truncate(x >> 16), @truncate(x >> 8), @truncate(x) };
}
const crc_tab: [256]u32 = blk: {
    @setEvalBranchQuota(100000);
    var t: [256]u32 = undefined;
    for (&t, 0..) |*e, i| {
        var c: u32 = i;
        for (0..8) |_| c = if (c & 1 != 0) 0xEDB88320 ^ (c >> 1) else c >> 1;
        e.* = c;
    }
    break :blk t;
};
fn chunk(comptime tag: *const [4]u8, comptime data: []const u8) [data.len + 12]u8 {
    @setEvalBranchQuota(1_000_000_000);
    const body = tag.* ++ data[0..data.len].*;
    var c: u32 = 0xFFFFFFFF;
    for (body) |b| c = crc_tab[(c ^ b) & 255] ^ (c >> 8);
    return be32(data.len) ++ body ++ be32(~c);
}
const raw: [H * (1 + W * 3)]u8 = blk: {
    @setEvalBranchQuota(4_000_000_000);
    var o: [H * (1 + W * 3)]u8 = undefined;
    for (0..W * H / L) |k| {
        const b = batch(k);
        for (0..L) |i| {
            const j = k * L + i;
            const a = (j / W) * (1 + W * 3) + 1 + (j % W) * 3;
            for (0..3) |q| o[a + q] = @intFromFloat(b[q][i]);
        }
    }
    for (0..H) |y| o[y * (1 + W * 3)] = 0;
    break :blk o;
};
pub const png = blk: {
    @setEvalBranchQuota(1_000_000_000);
    // 無圧縮 deflate(1 塊 65535 バイトまで)
    var z: []const u8 = &.{ 0x78, 0x01 };
    var i: usize = 0;
    while (i < raw.len) {
        const m = @min(65535, raw.len - i);
        const last: u8 = if (i + m == raw.len) 1 else 0;
        z = z ++ [_]u8{ last, @truncate(m), @truncate(m >> 8), @truncate(~@as(u16, m)), @truncate(~@as(u16, m) >> 8) } ++ raw[i..][0..m];
        i += m;
    }
    var a: u32 = 1;
    var b: u32 = 0;
    for (raw) |x| {
        a = (a + x) % 65521;
        b = (b + a) % 65521;
    }
    z = z ++ be32(b << 16 | a);
    const ihdr = be32(W) ++ be32(H) ++ [_]u8{ 8, 2, 0, 0, 0 };
    const all = "\x89PNG\r\n\x1a\n".* ++ chunk("IHDR", &ihdr) ++ chunk("IDAT", z) ++ chunk("IEND", "");
    break :blk all;
};
pub fn main() void {
    const f = sys.File.create("comptime_picture.png") catch return;
    f.writeAt(&png, 0) catch {};
    f.close();
}
