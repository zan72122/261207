//! フィルム、トーンマップ(AgX 系)、OKLCH の法律の最終適用、PNG 出力
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const col = @import("../base/color.zig");
const flate = std.compress.flate;
const sys = @import("../base/sys.zig");

pub const Film = struct {
    w: u32,
    h: u32,
    c: []V, // 平均
    vr: []V, // 平均の分散
    alb: []V,
    nrm: []V,
    z: []f32,
    pub fn init(gpa: std.mem.Allocator, w: u32, h: u32) !Film {
        const n = w * h;
        return .{ .w = w, .h = h, .c = try gpa.alloc(V, n), .vr = try gpa.alloc(V, n), .alb = try gpa.alloc(V, n), .nrm = try gpa.alloc(V, n), .z = try gpa.alloc(f32, n) };
    }
    fn parts(f: *const Film) [5][]const u8 {
        return .{ std.mem.sliceAsBytes(f.c), std.mem.sliceAsBytes(f.vr), std.mem.sliceAsBytes(f.alb), std.mem.sliceAsBytes(f.nrm), std.mem.sliceAsBytes(f.z) };
    }
    pub fn save(f: *const Film, path: []const u8, spp: u32) !void {
        const o = try sys.File.create(path);
        defer o.close();
        const hd = [3]u32{ f.w, f.h, spp };
        try o.writeAt(std.mem.asBytes(&hd), 0);
        var at: u64 = 64;
        for (f.parts()) |b| {
            // 1回の write の上限(2GB)に当たらないよう刻む
            var i: usize = 0;
            while (i < b.len) : (i += 1 << 26) try o.writeAt(b[i..@min(b.len, i + (1 << 26))], at + i);
            at += b.len;
        }
    }
    pub fn load(path: []const u8, w: u32, h: u32, spp: *u32) ?Film {
        const b = sys.mapFile(path) catch return null;
        const hd: *const [3]u32 = @ptrCast(b.ptr);
        if (hd[0] != w or hd[1] != h) return null;
        spp.* = hd[2];
        const n: usize = @as(usize, w) * h;
        const p = @constCast(b.ptr);
        const S = @sizeOf(V) * n;
        const q = struct {
            fn f(x: [*]u8, k: usize) []V {
                return @as([*]V, @ptrCast(@alignCast(x)))[0..k];
            }
        }.f;
        return .{ .w = w, .h = h, .c = q(p + 64, n), .vr = q(p + 64 + S, n), .alb = q(p + 64 + 2 * S, n), .nrm = q(p + 64 + 3 * S, n), .z = @as([*]f32, @ptrCast(@alignCast(p + 64 + 4 * S)))[0..n] };
    }
    /// 標本数で重みづけて足し合わせる(o は読むだけ)
    pub fn merge(f: *Film, o: Film, no: u32, ns: u32) void {
        const a = @as(f32, @floatFromInt(no)) / @as(f32, @floatFromInt(no + ns));
        const b = 1 - a;
        for (0..f.c.len) |i| {
            if (ns == 0) {
                f.c[i] = o.c[i];
                f.vr[i] = o.vr[i];
                f.alb[i] = o.alb[i];
                f.nrm[i] = o.nrm[i];
                f.z[i] = o.z[i];
                continue;
            }
            f.c[i] = o.c[i] * v.s(a) + f.c[i] * v.s(b);
            f.vr[i] = o.vr[i] * v.s(a * a) + f.vr[i] * v.s(b * b);
            f.alb[i] = o.alb[i] * v.s(a) + f.alb[i] * v.s(b);
            f.nrm[i] = o.nrm[i] * v.s(a) + f.nrm[i] * v.s(b);
            f.z[i] = o.z[i] * a + f.z[i] * b;
        }
    }
};

pub const Grade = struct { ev: f32 = 0, contrast: f32 = 1.60, sat: f32 = 1.27, bloom: f32 = 0.05 };

fn agxCurve(x: f32) f32 {
    const x2 = x * x;
    const x4 = x2 * x2;
    return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
/// 線形 sRGB → 表示用線形 sRGB
pub fn tone(c0: V, g: Grade) V {
    const c = @max(c0 * v.s(std.math.exp2(g.ev)), v.s(1e-10));
    var a: V = .{
        0.842479062253094 * c[0] + 0.0784335999999992 * c[1] + 0.0792237451477643 * c[2],
        0.0423282422610123 * c[0] + 0.878468636469772 * c[1] + 0.0791661274605434 * c[2],
        0.0423756549057051 * c[0] + 0.0784336 * c[1] + 0.879142973793104 * c[2],
    };
    inline for (0..3) |i| {
        const e = std.math.clamp((std.math.log2(@max(a[i], 1e-10)) + 12.47393) / (4.026069 + 12.47393), 0, 1);
        a[i] = agxCurve(e);
    }
    // 見た目の調整(傾き・彩度)
    // 傾きを成分ごとに掛けると、暗部ほど彩度が跳ね上がり、肌の陰が茶色く濁る。
    // 半分は明るさだけに掛け(色の比を保つ)、平均する
    const l0 = @max(v.lum(a), 1e-6);
    const keep = a * v.s(std.math.pow(f32, l0, g.contrast - 1));
    inline for (0..3) |i| a[i] = 0.40 * std.math.pow(f32, @max(a[i], 0), g.contrast) + 0.60 * keep[i];
    const l = v.lum(a);
    a = v.s(l) + (a - v.s(l)) * v.s(g.sat);
    const o: V = .{
        1.19687900512017 * a[0] - 0.0980208811401368 * a[1] - 0.0990297440797205 * a[2],
        -0.0528968517574562 * a[0] + 1.15190312990417 * a[1] - 0.0989611768448433 * a[2],
        -0.0529716355144438 * a[0] - 0.0980434501171241 * a[1] + 1.15107367264116 * a[2],
    };
    var r: V = undefined;
    inline for (0..3) |i| r[i] = std.math.pow(f32, std.math.clamp(o[i], 0, 1), 2.2);
    return r;
}
/// 出力画素にも色の法律を適用: L∈[0.05,0.985]、彩度は必ず正(中立に近い所は冷色へ寄せる)、色域内へ C を縮める
pub fn law(c: V) V {
    const lab = col.linearToOklab(c);
    const Lx = std.math.clamp(lab[0], 0.055, 0.984);
    var a = lab[1];
    var b = lab[2];
    var C = @sqrt(a * a + b * b);
    const cmin: f32 = 0.0055;
    if (C < cmin) {
        // 明部は暖かい白、暗部は青紫
        const hx: V = if (Lx > 0.9) .{ 0.45, 0.89, 0 } else .{ -0.18, -0.98, 0 };
        const k = cmin - C;
        a += hx[0] * k;
        b += hx[1] * k;
        C = @sqrt(a * a + b * b);
        if (C < cmin * 0.7) {
            a = hx[0] * cmin;
            b = hx[1] * cmin;
        }
    }
    var k: f32 = 1;
    for (0..24) |_| {
        const r = col.oklabToLinear(Lx, a * k, b * k);
        if (@max(r[0], @max(r[1], r[2])) <= 1.0 and @min(r[0], @min(r[1], r[2])) >= 0) return r;
        k *= 0.93;
    }
    const r = col.oklabToLinear(Lx, a * k, b * k);
    return @min(@max(@as(V, r), v.s(0)), v.s(1));
}
fn enc(x: f32) u8 {
    const y = if (x <= 0.0031308) 12.92 * x else 1.055 * std.math.pow(f32, x, 1.0 / 2.4) - 0.055;
    return @intFromFloat(std.math.clamp(y * 255 + 0.5, 0, 255));
}

fn blur(gpa: std.mem.Allocator, src: []const V, w: usize, h: usize, sigma: f32) ![]V {
    const r: usize = @intFromFloat(@ceil(sigma * 2.6));
    const k = try gpa.alloc(f32, 2 * r + 1);
    defer gpa.free(k);
    var sum: f32 = 0;
    for (k, 0..) |*x, i| {
        const d = @as(f32, @floatFromInt(i)) - @as(f32, @floatFromInt(r));
        x.* = @exp(-d * d / (2 * sigma * sigma));
        sum += x.*;
    }
    for (k) |*x| x.* /= sum;
    const t = try gpa.alloc(V, w * h);
    defer gpa.free(t);
    const o = try gpa.alloc(V, w * h);
    for (0..h) |y| for (0..w) |x| {
        var a = v.s(0);
        for (k, 0..) |q, i| {
            const xx: i64 = @as(i64, @intCast(x + i)) - @as(i64, @intCast(r));
            const xc: usize = @intCast(std.math.clamp(xx, 0, @as(i64, @intCast(w - 1))));
            a += src[y * w + xc] * v.s(q);
        }
        t[y * w + x] = a;
    };
    for (0..h) |y| for (0..w) |x| {
        var a = v.s(0);
        for (k, 0..) |q, i| {
            const yy: i64 = @as(i64, @intCast(y + i)) - @as(i64, @intCast(r));
            const yc: usize = @intCast(std.math.clamp(yy, 0, @as(i64, @intCast(h - 1))));
            a += t[yc * w + x] * v.s(q);
        }
        o[y * w + x] = a;
    };
    return o;
}

pub fn develop(gpa: std.mem.Allocator, src: []const V, w: u32, h: u32, g: Grade) ![]u8 {
    const px = try gpa.alloc(u8, @as(usize, w) * h * 3);
    var bl: [3]?[]V = .{ null, null, null };
    if (g.bloom > 0) {
        const lim = try gpa.alloc(V, src.len);
        defer gpa.free(lim);
        for (lim, src) |*o, s| o.* = @min(s, v.s(60));
        const base = @as(f32, @floatFromInt(w)) / 1920.0;
        bl[0] = try blur(gpa, lim, w, h, @max(0.8, 3 * base));
        bl[1] = try blur(gpa, lim, w, h, @max(1.5, 14 * base));
        bl[2] = try blur(gpa, lim, w, h, @max(3, 55 * base));
    }
    for (src, 0..) |s, i| {
        var c = s;
        if (g.bloom > 0) {
            const b = bl[0].?[i] * v.s(0.4) + bl[1].?[i] * v.s(0.35) + bl[2].?[i] * v.s(0.25);
            c = v.lerp(c, b, g.bloom);
        }
        const r: [3]f32 = law(tone(c, g));
        for (0..3) |k| px[i * 3 + k] = enc(r[k]);
        // 8bit に丸めた結果 R=G=B になった画素は、青へ 1 段だけ寄せる(灰を残さない)
        const q = px[i * 3 ..][0..3];
        if (q[0] == q[1] and q[1] == q[2]) {
            if (q[2] < 250) q[2] += 1 else q[2] -= 1;
        }
    }
    return px;
}

pub fn writePng(gpa: std.mem.Allocator, path: []const u8, w: u32, h: u32, px: []const u8) !void {
    var out: std.Io.Writer.Allocating = try .initCapacity(gpa, 1 << 20);
    defer out.deinit();
    // 行ごとに Sub フィルタ
    const row = w * 3 + 1;
    const raw = try gpa.alloc(u8, @as(usize, row) * h);
    defer gpa.free(raw);
    for (0..h) |y| {
        raw[y * row] = 1;
        for (0..w * 3) |x| {
            const a: u8 = if (x >= 3) px[y * w * 3 + x - 3] else 0;
            raw[y * row + 1 + x] = px[y * w * 3 + x] -% a;
        }
    }
    const buf = try gpa.alloc(u8, flate.max_window_len);
    defer gpa.free(buf);
    var comp = try flate.Compress.init(&out.writer, buf, .zlib, .default);
    try comp.writer.writeAll(raw);
    try comp.finish();
    const z = out.written();
    var fo: std.Io.Writer.Allocating = try .initCapacity(gpa, z.len + 4096);
    defer fo.deinit();
    const o = &fo.writer;
    try o.writeAll("\x89PNG\r\n\x1a\n");
    var ihdr: [13]u8 = undefined;
    std.mem.writeInt(u32, ihdr[0..4], w, .big);
    std.mem.writeInt(u32, ihdr[4..8], h, .big);
    ihdr[8..13].* = .{ 8, 2, 0, 0, 0 };
    try chunk(o, "IHDR", &ihdr);
    try chunk(o, "sRGB", &.{0});
    try chunk(o, "IDAT", z);
    try chunk(o, "IEND", "");
    const f = try sys.File.create(path);
    defer f.close();
    try f.writeAt(fo.written(), 0);
}
fn chunk(o: *std.Io.Writer, tag: *const [4]u8, data: []const u8) !void {
    var b: [4]u8 = undefined;
    std.mem.writeInt(u32, &b, @intCast(data.len), .big);
    try o.writeAll(&b);
    try o.writeAll(tag);
    try o.writeAll(data);
    var c = std.hash.Crc32.init();
    c.update(tag);
    c.update(data);
    std.mem.writeInt(u32, &b, c.final(), .big);
    try o.writeAll(&b);
}
