//! 実行時: 焼き上がったデータを指して光を追い、出すだけ。
const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const sys = @import("base/sys.zig");
const v = @import("rt/v.zig");
const V = v.V;
const blob = @import("rt/blob.zig");
const sc = @import("rt/scene.zig");
const integ = @import("rt/integ.zig");
const mats = @import("rt/mats.zig");
const film = @import("rt/film.zig");
const bs = @import("rt/bsdf.zig");
const den = @import("rt/denoise.zig");
const cams = @import("ct/cameras.zig");
const world = @import("ct/world.zig");
const store = @import("store.zig");
const pi = std.math.pi;

const Job = struct {
    s: *const sc.Scene,
    cam: cams.Cam,
    f: *film.Film,
    fw: u32,
    fh: u32,
    x0: u32,
    y0: u32,
    spp: u32,
    seed: u64,
    opt: integ.Opts,
    next: std.atomic.Value(u32) = .init(0),

    fn worker(j: *Job) void {
        const T = 16;
        const tw = (j.f.w + T - 1) / T;
        const th = (j.f.h + T - 1) / T;
        const eye: V = j.cam.eye;
        const at: V = j.cam.at;
        const fw = v.norm(at - eye);
        const rt = v.norm(v.cross(fw, V{ 0, 1, 0 }));
        const up = v.cross(rt, fw);
        const k = @tan(j.cam.fov * pi / 360.0);
        const foc = v.len(at - eye);
        while (true) {
            const t = j.next.fetchAdd(1, .monotonic);
            if (t >= tw * th) return;
            const tx = (t % tw) * T;
            const ty = (t / tw) * T;
            for (ty..@min(ty + T, j.f.h)) |y| for (tx..@min(tx + T, j.f.w)) |x| {
                const i = y * j.f.w + x;
                var r = bs.Rng.init(j.seed *% 0x5851F42D4C957F2D +% (y + j.y0) * 65536 + x + j.x0, i);
                const off: [2]f32 = .{ r.f(), r.f() };
                var c = v.s(0);
                var c2 = v.s(0);
                var alb = v.s(0);
                var nr = v.s(0);
                var z: f32 = 0;
                for (0..j.spp) |q| {
                    // R2 列で画素内を層化
                    const fq: f32 = @floatFromInt(q);
                    const jx = @mod(off[0] + fq * 0.7548776662, 1);
                    const jy = @mod(off[1] + fq * 0.5698402910, 1);
                    // Blackman–Harris 風の三角フィルタ(半径1)
                    const px = @as(f32, @floatFromInt(x + j.x0)) + 0.5 + tri(jx);
                    const py = @as(f32, @floatFromInt(y + j.y0)) + 0.5 + tri(jy);
                    const sx = (2 * px / @as(f32, @floatFromInt(j.fw)) - 1) * k * j.cam.aspect;
                    const sy = (1 - 2 * py / @as(f32, @floatFromInt(j.fh))) * k;
                    var d = v.norm(fw + rt * v.s(sx) + up * v.s(sy));
                    var o = eye;
                    if (j.cam.aper > 0) {
                        const l = bs.cosHemi(r.f(), r.f());
                        const fp = eye + d * v.s(foc / v.dot(d, fw));
                        o = eye + (rt * v.s(l[0]) + up * v.s(l[1])) * v.s(j.cam.aper);
                        d = v.norm(fp - o);
                    }
                    const p = integ.trace(j.s, o, d, &r, j.opt);
                    c += p.c;
                    c2 += p.c * p.c;
                    alb += p.albedo;
                    nr += p.n;
                    z += p.z;
                }
                const n: f32 = @floatFromInt(j.spp);
                j.f.c[i] = c / v.s(n);
                const m = c / v.s(n);
                j.f.vr[i] = @max(c2 / v.s(n) - m * m, v.s(0)) / v.s(@max(n - 1, 1));
                j.f.alb[i] = alb / v.s(n);
                j.f.nrm[i] = nr / v.s(n);
                j.f.z[i] = z / n;
            };
        }
    }
    fn workerIf(j: *Job) void {
        if (j.spp > 0) j.worker();
    }
    fn tri(u: f32) f32 {
        return if (u < 0.5) @sqrt(2 * u) - 1 else 1 - @sqrt(2 - 2 * u);
    }
};

fn num(comptime T: type, s: []const u8) T {
    return if (T == f32) std.fmt.parseFloat(f32, s) catch 0 else std.fmt.parseInt(T, s, 10) catch 0;
}

pub fn main(init: std.process.Init.Minimal) !void {
    const gpa = std.heap.smp_allocator;
    const args = try init.args.toSlice(gpa);
    var name: []const u8 = "hall";
    var w: u32 = 640;
    var spp: u32 = 16;
    var out: []const u8 = "out.png";
    var crop: [4]f32 = .{ 0, 0, 1, 1 };
    var clay = false;
    var hide: []const u8 = "";
    var raw: []const u8 = ""; // 線形の結果を書き出す
    var keep: []const u8 = ""; // フィルム(平均・分散・特徴量)を保存し、同じ名で呼ぶたびに足し込む
    var dev: []const u8 = ""; // 書き出した線形画像を現像だけする
    var ev: f32 = 0;
    var seed: u64 = 1;
    var dn: f32 = 1;
    var g: film.Grade = .{};
    var opt: integ.Opts = .{};
    var i: usize = 1;
    while (i < args.len) : (i += 1) {
        const a = args[i];
        const nx = struct {
            fn f(as: []const [:0]const u8, k: *usize) []const u8 {
                k.* += 1;
                return as[k.*];
            }
        }.f;
        if (std.mem.eql(u8, a, "-c")) name = nx(args, &i);
        if (std.mem.eql(u8, a, "-w")) w = num(u32, nx(args, &i));
        if (std.mem.eql(u8, a, "-s")) spp = num(u32, nx(args, &i));
        if (std.mem.eql(u8, a, "-o")) out = nx(args, &i);
        if (std.mem.eql(u8, a, "-ev")) ev = num(f32, nx(args, &i));
        if (std.mem.eql(u8, a, "-seed")) seed = num(u64, nx(args, &i));
        if (std.mem.eql(u8, a, "-dn")) dn = num(f32, nx(args, &i));
        if (std.mem.eql(u8, a, "-bloom")) g.bloom = num(f32, nx(args, &i));
        if (std.mem.eql(u8, a, "-contrast")) g.contrast = num(f32, nx(args, &i));
        if (std.mem.eql(u8, a, "-nohaze")) opt.haze = false;
        if (std.mem.eql(u8, a, "-clay")) clay = true;
        if (std.mem.eql(u8, a, "-raw")) raw = nx(args, &i);
        if (std.mem.eql(u8, a, "-film")) keep = nx(args, &i);
        if (std.mem.eql(u8, a, "-dev")) dev = nx(args, &i);
        if (std.mem.eql(u8, a, "-sat")) g.sat = num(f32, nx(args, &i));
        if (std.mem.eql(u8, a, "-hide")) hide = nx(args, &i); // 検査用: 材質名の列を隠す
        if (std.mem.eql(u8, a, "-crop")) for (0..4) |k| {
            crop[k] = num(f32, nx(args, &i));
        };
    }
    if (dev.len > 0) {
        const b = try sys.mapFile(dev);
        const hd: *const [2]u32 = @ptrCast(b.ptr);
        const src: [*]const V = @ptrCast(@alignCast(b.ptr + 64));
        g.ev = ev;
        const px = try film.develop(gpa, src[0 .. @as(usize, hd[0]) * hd[1]], hd[0], hd[1], g);
        return film.writePng(gpa, out, hd[0], hd[1], px);
    }
    var t0 = sys.ms();
    var insts: std.ArrayList(sc.Inst) = .empty;
    try store.load(gpa, &insts);
    if (hide.len > 0) {
        var n: usize = 0;
        for (insts.items) |q| {
            if (std.mem.indexOf(u8, hide, @tagName(q.mat)) != null) continue;
            insts.items[n] = q;
            n += 1;
        }
        insts.shrinkRetainingCapacity(n);
    }
    if (clay) for (insts.items) |*q| {
        if (q.mat == .skin) q.mat = .clay;
    };
    const s = try sc.Scene.init(gpa, insts.items);
    sys.print("load {d} ms, {d} instances\n", .{ sys.ms() - t0, insts.items.len });
    const cam = for (cams.cams) |c| {
        if (std.mem.eql(u8, c.name, name)) break c;
    } else return error.NoSuchCamera;
    const h: u32 = @intFromFloat(@round(@as(f32, @floatFromInt(w)) / cam.aspect));
    const fw: f32 = @floatFromInt(w);
    const fh: f32 = @floatFromInt(h);
    const x0: u32 = @intFromFloat(crop[0] * fw);
    const y0: u32 = @intFromFloat(crop[1] * fh);
    const x1: u32 = @intFromFloat(crop[2] * fw);
    const y1: u32 = @intFromFloat(crop[3] * fh);
    var f = try film.Film.init(gpa, x1 - x0, y1 - y0);
    var have: u32 = 0;
    const old: ?film.Film = if (keep.len > 0) film.Film.load(keep, f.w, f.h, &have) else null;
    seed +%= have; // 続きは別の乱数列で
    var job: Job = .{ .s = &s, .cam = cam, .f = &f, .fw = w, .fh = h, .x0 = x0, .y0 = y0, .spp = spp, .seed = seed, .opt = opt };
    t0 = sys.ms();
    var th: [3]std.Thread = undefined;
    for (&th) |*t| t.* = try std.Thread.spawn(.{ .stack_size = 64 << 20 }, Job.workerIf, .{&job});
    if (spp > 0) job.worker();
    for (th) |t| t.join();
    const ms = sys.ms() - t0;
    sys.print("render {s} {d}x{d} {d}spp: {d}.{d:0>3} s\n", .{ name, f.w, f.h, spp, @divTrunc(ms, 1000), @as(u64, @intCast(@mod(ms, 1000))) });
    if (old) |q| f.merge(q, have, spp);
    if (keep.len > 0 and spp > 0) try f.save(keep, have + spp);
    if (keep.len > 0) sys.print("film {d}spp\n", .{have + spp});
    g.ev = cam.ev + ev;
    var src: []const V = f.c;
    if (dn > 0) {
        t0 = sys.ms();
        src = try den.run(gpa, &f, dn);
        sys.print("denoise {d} ms\n", .{sys.ms() - t0});
    }
    if (raw.len > 0) {
        const fo = try sys.File.create(raw);
        defer fo.close();
        const hd = [2]u32{ f.w, f.h };
        try fo.writeAt(std.mem.asBytes(&hd), 0);
        try fo.writeAt(std.mem.sliceAsBytes(src), 64);
    }
    const px = try film.develop(gpa, src, f.w, f.h, g);
    try film.writePng(gpa, out, f.w, f.h, px);
}
