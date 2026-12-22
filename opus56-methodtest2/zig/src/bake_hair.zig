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
const SUB = 10;
const N = hair.N;
fn rnd(k: u32, s: u32) f32 {
    return vm.rnd01(f32, vm.hash(f32, k *% 2654435761 +% s *% 104729 +% 31));
}
fn gd(t: *const hair.Table, g: usize, i: usize) V {
    return .{ t.p[i][0][g], t.p[i][1][g], t.p[i][2][g] };
}
/// 毛流れの座標: 櫛目に沿って流れる毛は、耳の高さの輪を通る方位が同じになる。
/// その輪の上の位置で束の明暗・高さ・うねりの位相を決めると、根が違う毛どうしも同じ房として揃う
fn strandField(az: f32, fq: f32, seed: u32) f32 {
    const x = 8.3 * fq;
    return vm.vnoise(f32, .{ .x = x * @sin(az), .y = x * @cos(az), .z = 0.37 }, seed);
}
const Ctx = struct { t: *const hair.Table, out: [][N][4]f32, tone: []f32, az: []f32, s0: []f32, lock: []u16, cen: [][BINS][4]f32, stage: u32 = 0, next: std.atomic.Value(u32) = .init(0) };
/// 房: 耳の高さの輪を不揃いな幅に区切り、前へ流す毛/後ろの毛、内側/外側で分ける
const CELLS = 40;
const LOCKS = CELLS * 4;
const BINS = 84; // 房の中心線の点数(1.25cm 刻み。耳の高さが BIN0 番)
const BIN0 = 20;
fn lockOf(az: f32, front: bool, outer: bool) u16 {
    const w = az * 8.3 + 1.5 * strandField(az, 0.45, 196);
    const cw: f32 = if (front) 1.45 else 1.75;
    const k: i32 = @intFromFloat(@floor(w / cw + CELLS / 2.0));
    return @intCast(std.math.clamp(k, 0, CELLS - 1) * 4 + @as(i32, @intFromBool(front)) * 2 + @intFromBool(outer));
}

fn sdf16(x: *[16]f32, y: *[16]f32, z: *[16]f32, lim: *const [16]f32, lift: *const [16]f32) void {
    // 本物の皮膚の外へ押し出す
    var p = vm.P3(F16).init(x.*, y.*, z.*);
    for (0..2) |it| {
        const e: f32 = 0.04;
        const k = vm.sp(F16, e);
        const d = body.trunk(F16, p);
        const a = body.trunk(F16, vm.P3(F16).init(p.x + k, p.y, p.z)) - d;
        const b = body.trunk(F16, vm.P3(F16).init(p.x, p.y + k, p.z)) - d;
        const c = body.trunk(F16, vm.P3(F16).init(p.x, p.y, p.z + k)) - d;
        const g = vm.P3(F16).init(a, b, c).norm();
        var push = @max(@as(F16, lim.*) - d, vm.sp(F16, 0));
        if (it == 0) push += @as(F16, lift.*);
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
            const ri = f0.t * v.s(R * rr * @cos(a)) + f0.b * v.s(R * rr * @sin(a));
            // 6本ほどずつの細い束。根元は頭皮を覆うよう散り、下るほど束へ寄る(束ごとの明暗が髪の筋になる)
            const sb: u32 = @intCast(7_000_000 + g * SUB + ki % SUB);
            const sa = 6.2831853 * rnd(sb, 1);
            const sr = R * 1.02 * @sqrt(rnd(sb, 2));
            const jr = 0.042 * @sqrt(rnd(id, 12));
            const rs = f0.t * v.s(sr * @cos(sa) + jr * @cos(a)) + f0.b * v.s(sr * @sin(sa) + jr * @sin(a));
            const fly = rnd(id, 3) < 0.05;
            const endk = 1.0 - 0.20 * rnd(id, 4) - (if (fly) 0.25 * rnd(id, 5) else 0);
            var base: [N]V = undefined;
            var sl: [N]f32 = undefined;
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
                const gather: f32 = if (fly) 0.25 else 0.92;
                const ro = v.lerp(ri, rs, gather * vm.smooth(1.5, 11, s));
                const o1 = v.dot(ro, side);
                const o2 = v.dot(ro, outw) + 0.0;
                const o3 = v.dot(ro, tg);
                const keep = 1 - vm.smooth(0, 5, s);
                p += side * v.s((o1 + o3 * (1 - keep) * 0.6) * cl) + outw * v.s(o2 * cl * 0.8) + tg * v.s(o3 * keep);
                base[i] = p;
                sl[i] = if (i == 0) 0 else sl[i - 1] + v.len(p - base[i - 1]);
            }
            // 耳の高さの輪を横切る所を探す
            var az: f32 = 0;
            var s0: f32 = 0;
            for (0..N) |i| {
                const h = vm.P3(f32).init(base[i][0], base[i][1], base[i][2]).subc(pose.head_o).toLocal(pose.head);
                az = std.math.atan2(h.x, h.z);
                s0 = sl[i];
                if (h.y < 1.5) break;
            }
            c.az[id] = az;
            c.s0[id] = s0;
            c.lock[id] = lockOf(az, t.front[g] > 0.5, layer > 0.45);
            for (0..N) |i| c.out[id][i] = .{ base[i][0], base[i][1], base[i][2], sl[i] };
        }
    }
}
/// 房の中心線: 耳の高さからの弧長で揃えて平均する
fn centers(c: *Ctx) void {
    for (c.cen) |*q| q.* = @splat(@splat(0));
    for (c.out, 0..) |*o, id| for (o) |q| {
        const b = (q[3] - c.s0[id]) / 1.25 + BIN0;
        if (b < 0 or b >= BINS - 1) continue;
        const k: usize = @intFromFloat(b);
        const w = b - @floor(b);
        for ([_]usize{ k, k + 1 }, [_]f32{ 1 - w, w }) |j, u| {
            for (0..3) |a| c.cen[c.lock[id]][j][a] += q[a] * u;
            c.cen[c.lock[id]][j][3] += u;
        }
    };
    for (c.cen) |*q| for (q) |*e| if (e[3] > 0.5) {
        for (0..3) |a| e[a] /= e[3];
    };
}
fn finish(c: *Ctx) void {
    while (true) {
        const g = c.next.fetchAdd(1, .monotonic);
        if (g >= hair.G) return;
        const t = c.t;
        const layer = t.layer[g];
        for (0..KIDS) |ki| {
            const id = g * KIDS + @as(u32, @intCast(ki));
            const sb: u32 = @intCast(7_000_000 + g * SUB + ki % SUB);
            const fly = rnd(id, 3) < 0.05;
            const fz: f32 = if (fly) 0.9 else 0.07;
            const az = c.az[id];
            const s0 = c.s0[id];
            const lk = c.lock[id];
            const lr = rnd(lk, 21);
            const fine = strandField(az, 1.9, 192); // 幅 0.5cm ほどの筋
            const thin = strandField(az, 4.6, 195);
            const ph = 6.2831853 * (1.5 * strandField(az, 0.20, 193) + 0.22 * lr);
            const wl = 9.5 + 2.6 * rnd(lk, 22);
            c.tone[id] = std.math.clamp(0.16 + 0.62 * rnd(lk, 23) + 1.5 * fine + 1.1 * thin, 0, 1);
            const pull = (0.60 + 0.24 * rnd(lk, 24)) * (if (fly) @as(f32, 0.35) else 1);
            const spin = (if (rnd(lk, 25) < 0.5) @as(f32, -1) else 1) * (0.07 + 0.07 * lr);
            const src = c.out[id];
            var px: [N]f32 = undefined;
            var py: [N]f32 = undefined;
            var pz: [N]f32 = undefined;
            var lim: [N]f32 = undefined;
            var lift: [N]f32 = undefined;
            for (0..N) |i| {
                const s = src[i][3];
                const sr = s - s0;
                var p = V{ src[i][0], src[i][1], src[i][2] };
                const e0 = src[if (i > 0) i - 1 else 0];
                const e1 = src[@min(i + 1, N - 1)];
                const tg = v.norm(V{ e1[0] - e0[0], e1[1] - e0[1], e1[2] - e0[2] });
                var side = v.cross(tg, V{ 0, 0, 1 });
                if (v.len(side) < 0.1) side = V{ 1, 0, 0 };
                side = v.norm(side);
                const outw = v.cross(side, tg);
                // 房の中心線へ寄せ、撚る
                const fb = std.math.clamp(sr / 1.25 + BIN0, 0, BINS - 2);
                const k: usize = @intFromFloat(fb);
                const w = fb - @floor(fb);
                const q0 = c.cen[lk][k];
                const q1 = c.cen[lk][k + 1];
                if (q0[3] > 60 and q1[3] > 60) {
                    const m = v.lerp(V{ q0[0], q0[1], q0[2] }, V{ q1[0], q1[1], q1[2] }, w);
                    const off = p - m;
                    const gk = pull * vm.smooth(1, 22, sr) * (1 - 0.35 * vm.smooth(34, 56, sr));
                    const an = spin * @max(sr - 3, 0);
                    const oa = v.dot(off, side);
                    const ob = v.dot(off, outw);
                    const oc = v.dot(off, tg);
                    const ca = @cos(an);
                    const sa = @sin(an);
                    p = m + (side * v.s(oa * ca - ob * sa) + outw * v.s(oa * sa + ob * ca)) * v.s(1 - gk) + tg * v.s(oc);
                }
                // うねり
                const am = (1.45 + 1.05 * rnd(lk, 26)) * vm.smooth(9, 34, s);
                const q = 6.2831853 * sr / wl + ph + 0.40 * (rnd(sb, 6) - 0.5) + 0.05 * (rnd(id, 6) - 0.5);
                p += side * v.s(am * @cos(q)) + outw * v.s(0.75 * am * @sin(q));
                // 細かな乱れ
                const nf = vm.P3(f32).init(s * 0.16 + rnd(id, 7) * 90, rnd(id, 8) * 90, 0.5);
                const nz = fz * vm.smooth(0.5, 14, s);
                p += side * v.s(nz * vm.vnoise(f32, nf, 81)) + outw * v.s(nz * (vm.vnoise(f32, nf, 82) + (if (fly) @as(f32, 0.8) else 0)));
                px[i] = p[0];
                py[i] = p[1];
                pz[i] = p[2];
                lim[i] = if (i == 0) -0.12 else 0.05 + 0.10 * layer;
                lift[i] = vm.smooth(0.8, 5, s) * (0.45 * (rnd(lk, 27) - 0.3) + 0.60 * fine + 0.10);
            }
            var j: usize = 1;
            while (j + 16 <= N + 15) : (j += 16) {
                const b = @min(j, N - 16);
                sdf16(px[b..][0..16], py[b..][0..16], pz[b..][0..16], lim[b..][0..16], lift[b..][0..16]);
                @memset(lift[b..][0..16], 0); // 端の重なりで二度持ち上げない
                if (b != j) break;
            }
            const r0: f32 = 0.0088 * (0.85 + 0.3 * rnd(id, 9));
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
        const q = hair.braidAt(t, sgn);
        ctr[i] = q.p;
        nrm[i] = q.n;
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
                try c.pts.append(gpa, .{ p[0], p[1], p[2], 0.0076 });
            }
        }
    }
}
/// 顔まわりの後れ毛: 制御点(頭局所)に沿って落ち、先へ行くほど大きく巻く
fn tendril(gpa: std.mem.Allocator, c: *blob.Curves, sgn: f32, key: u32, n: usize, pts: []const [3]f32, rad: f32, curl: f32, wl: f32) !void {
    const M = 110;
    var ctr: [M]V = undefined;
    for (0..M) |i| {
        const t = @as(f32, @floatFromInt(i)) / (M - 1) * @as(f32, @floatFromInt(pts.len - 1));
        const j: usize = @min(pts.len - 2, @as(usize, @intFromFloat(t)));
        const w = t - @as(f32, @floatFromInt(j));
        const g = struct {
            fn f(q: []const [3]f32, k: i64) V {
                return q[@intCast(std.math.clamp(k, 0, @as(i64, @intCast(q.len - 1))))];
            }
        }.f;
        const jj: i64 = @intCast(j);
        const p0 = g(pts, jj - 1);
        const p1 = g(pts, jj);
        const p2 = g(pts, jj + 1);
        const p3 = g(pts, jj + 2);
        const p = (p1 * v.s(2) + (p2 - p0) * v.s(w) + (p0 * v.s(2) - p1 * v.s(5) + p2 * v.s(4) - p3) * v.s(w * w) + (p1 * v.s(3) - p0 - p2 * v.s(3) + p3) * v.s(w * w * w)) * v.s(0.5);
        const q = vm.P3(f32).init(p[0] * sgn, p[1], p[2]).toWorld(pose.head).addc(pose.head_o);
        ctr[i] = .{ q.x, q.y, q.z };
    }
    for (0..n) |fi| {
        const id: u32 = @intCast(2000000 + @as(usize, key) * 5000 + fi);
        // 12本ずつの細い束
        const sb: u32 = @intCast(6_000_000 + @as(usize, key) * 1000 + fi / 12);
        const ac = 6.2831853 * rnd(sb, 1);
        const rc = rad * @sqrt(rnd(sb, 2));
        const ai = 6.2831853 * rnd(id, 1);
        const jr = 0.05 * @sqrt(rnd(id, 2));
        const ox = rc * @cos(ac) + jr * @cos(ai);
        const oy = rc * @sin(ac) + jr * @sin(ai);
        const a = std.math.atan2(oy, ox);
        const r = @sqrt(ox * ox + oy * oy);
        const stop: usize = @intFromFloat(@as(f32, M) * (0.72 + 0.28 * rnd(id, 4)));
        const loose = 1 + 1.3 * rnd(id, 5) * rnd(id, 5);
        try c.begin(gpa, 0.10 + 0.70 * rnd(sb, 3) + 0.20 * rnd(id, 3));
        var s: f32 = 0;
        for (0..stop) |i| {
            if (i > 0) s += v.len(ctr[i] - ctr[i - 1]);
            const k1 = @min(i + 1, M - 1);
            const tg = v.norm(ctr[k1] - ctr[if (i > 0) i - 1 else 0]);
            const f = v.Frame.of(tg);
            const t = @as(f32, @floatFromInt(i)) / (M - 1);
            const cr = curl * vm.smooth(0.12, 0.75, t);
            const ph = 6.2831853 * s / wl * sgn + @as(f32, @floatFromInt(key)) * 1.3 + (0.35 + 1.5 * vm.smooth(0.3, 1.0, t)) * (@floor(rnd(id, 9) * 4) / 3.0 - 0.5) + 0.3 * (rnd(id, 6) - 0.5) + 0.9 * vm.vnoise(f32, .{ .x = s * 0.09, .y = @floatFromInt(key), .z = 0.3 }, 87);
            const spread = 1 + 0.8 * vm.smooth(0.7, 1.0, t);
            const nz = 0.10 * loose * vm.smooth(0.05, 0.5, t);
            const o1 = cr * @cos(ph) + r * spread * loose * @cos(a) + nz * vm.vnoise(f32, .{ .x = s * 0.35 + rnd(id, 7) * 50, .y = 0.5, .z = 1.5 }, 85);
            const o2 = cr * @sin(ph) + r * spread * loose * @sin(a) + nz * vm.vnoise(f32, .{ .x = s * 0.35 + rnd(id, 8) * 50, .y = 0.5, .z = 1.5 }, 86);
            const p = ctr[i] + f.t * v.s(o1) + f.b * v.s(o2);
            try c.pts.append(gpa, .{ p[0], p[1], p[2], 0.0078 * (1 - 0.7 * t * t) });
        }
    }
}
fn par(comptime f: fn (*Ctx) void, c: *Ctx) !void {
    c.next = .init(0);
    var th: [3]std.Thread = undefined;
    for (&th) |*q| q.* = try std.Thread.spawn(.{ .stack_size = 16 << 20 }, f, .{c});
    f(c);
    for (th) |q| q.join();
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
    var cx: Ctx = .{ .t = t, .out = out, .tone = try gpa.alloc(f32, out.len), .az = try gpa.alloc(f32, out.len), .s0 = try gpa.alloc(f32, out.len), .lock = try gpa.alloc(u16, out.len), .cen = try gpa.alloc([BINS][4]f32, LOCKS) };
    try par(worker, &cx);
    centers(&cx);
    try par(finish, &cx);
    const tn = cx.tone;
    for (out, 0..) |*o, i| {
        const sb: u32 = @intCast(7_000_000 + (i / KIDS) * SUB + (i % KIDS) % SUB);
        try c.begin(gpa, 0.08 * rnd(@intCast(i), 11) + 0.42 * rnd(sb, 13) + 0.50 * tn[i]);
        try c.pts.appendSlice(gpa, o);
    }
    try braid(gpa, &c, 1);
    try braid(gpa, &c, -1);
    // 左右で長さと巻きを変える
    try tendril(gpa, &c, 1, 1, 420, &.{ .{ 5.6, 6.0, 5.2 }, .{ 7.3, 3.6, 5.6 }, .{ 7.6, -1.0, 6.0 }, .{ 6.9, -6.0, 6.4 }, .{ 7.4, -11.0, 6.6 }, .{ 7.0, -16.0, 7.4 }, .{ 7.6, -21.0, 8.2 } }, 0.34, 0.85, 7.4);
    try tendril(gpa, &c, 1, 2, 150, &.{ .{ 5.0, 6.3, 6.0 }, .{ 6.7, 4.0, 6.9 }, .{ 7.0, -0.5, 7.4 }, .{ 6.2, -4.5, 7.6 }, .{ 6.4, -8.5, 7.4 }, .{ 5.6, -12.0, 7.2 } }, 0.22, 0.55, 5.0);
    try tendril(gpa, &c, -1, 3, 380, &.{ .{ 5.6, 6.0, 5.2 }, .{ 7.3, 3.6, 5.6 }, .{ 7.6, -1.0, 6.1 }, .{ 7.0, -6.5, 6.6 }, .{ 7.6, -11.5, 6.9 }, .{ 7.2, -17.0, 7.6 } }, 0.32, 0.80, 6.8);
    try tendril(gpa, &c, -1, 4, 130, &.{ .{ 5.0, 6.3, 6.0 }, .{ 6.7, 4.2, 6.9 }, .{ 7.0, 0.0, 7.3 }, .{ 6.3, -4.0, 7.5 }, .{ 6.6, -7.5, 7.2 } }, 0.20, 0.45, 4.6);
    try c.save(gpa, com.outPath(init));
}
