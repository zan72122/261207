//! 陰関数 → 三角形(surface nets + ニュートン射影)。分岐が多く comptime には不向きなのでビルド時ネイティブで走る。
//! 陰関数そのものは comptime で特殊化された関数として渡される。
const std = @import("std");
const vm = @import("../base/vm.zig");
const blob = @import("../rt/blob.zig");
const Gpa = std.mem.Allocator;
const L = 16;
const F = @Vector(L, f32);
const P = vm.P3(F);
const B = 8;
const NONE: u32 = 0xffffffff;

pub const Region = struct { lo: [3]f32, hi: [3]f32, h: f32, lip: f32 = 1.35, newton: u32 = 3, ncurv: f32 = 0.5, open: []const u8 = "" };

fn parFor(n: usize, ctx: anytype, comptime f: fn (@TypeOf(ctx), usize) void) void {
    const W = struct {
        fn run(c: @TypeOf(ctx), next: *std.atomic.Value(usize), nn: usize) void {
            while (true) {
                const i = next.fetchAdd(1, .monotonic);
                if (i >= nn) return;
                f(c, i);
            }
        }
    };
    var next: std.atomic.Value(usize) = .init(0);
    var th: [3]std.Thread = undefined;
    for (&th) |*t| t.* = std.Thread.spawn(.{}, W.run, .{ ctx, &next, n }) catch @panic("thread");
    W.run(ctx, &next, n);
    for (th) |t| t.join();
}

pub fn build(gpa: Gpa, comptime Sdf: type, reg: Region, out: *blob.Mesh) !void {
    const h = reg.h;
    const bs = h * B;
    var nb: [3]usize = undefined;
    for (0..3) |a| nb[a] = @intFromFloat(@ceil((reg.hi[a] - reg.lo[a]) / bs));
    const total = nb[0] * nb[1] * nb[2];
    const table = try gpa.alloc(u32, total);
    defer gpa.free(table);
    @memset(table, NONE);
    const Cull = struct {
        reg: Region,
        nb: [3]usize,
        table: []u32,
        fn f(c: *const @This(), row: usize) void {
            const iy = row % c.nb[1];
            const iz = row / c.nb[1];
            const bsz = c.reg.h * B;
            var ix: usize = 0;
            while (ix < c.nb[0]) : (ix += L) {
                var x: [L]f32 = undefined;
                for (0..L) |k| x[k] = c.reg.lo[0] + (@as(f32, @floatFromInt(ix + k)) + 0.5) * bsz;
                const p = P.init(x, vm.sp(F, c.reg.lo[1] + (@as(f32, @floatFromInt(iy)) + 0.5) * bsz), vm.sp(F, c.reg.lo[2] + (@as(f32, @floatFromInt(iz)) + 0.5) * bsz));
                const d: [L]f32 = Sdf.f(F, p);
                for (0..L) |k| if (ix + k < c.nb[0] and @abs(d[k]) < bsz * 0.8661 * c.reg.lip + c.reg.h) {
                    c.table[(iz * c.nb[1] + iy) * c.nb[0] + ix + k] = 1;
                };
            }
        }
    };
    var cull: Cull = .{ .reg = reg, .nb = nb, .table = table };
    parFor(nb[1] * nb[2], @as(*const Cull, &cull), Cull.f);
    var list: std.ArrayList(u32) = .empty;
    defer list.deinit(gpa);
    for (table, 0..) |*t, i| if (t.* == 1) {
        t.* = @intCast(list.items.len);
        try list.append(gpa, @intCast(i));
    };
    const Blk = struct { cell: [B * B * B]u32, base: u32, nv: u32, v: ?[*][3]f32, q: ?[*][3]u32, nq: u32 };
    const blks = try gpa.alloc(Blk, list.items.len);
    defer gpa.free(blks);
    // 頂点と符号を作る
    const signs = try gpa.alloc([(B + 1) * (B + 1) * (B + 1)]bool, list.items.len);
    defer gpa.free(signs);
    const Ev = struct {
        gpa: Gpa,
        reg: Region,
        nb: [3]usize,
        list: []const u32,
        blks: []Blk,
        signs: [][(B + 1) * (B + 1) * (B + 1)]bool,
        fn coord(c: *const @This(), b: u32) [3]f32 {
            const ix = b % c.nb[0];
            const iy = (b / c.nb[0]) % c.nb[1];
            const iz = b / (c.nb[0] * c.nb[1]);
            // 同じ角は同じ浮動小数になるよう整数から計算
            return .{ @floatFromInt(ix * B), @floatFromInt(iy * B), @floatFromInt(iz * B) };
        }
        fn f(c: *const @This(), i: usize) void {
            const N = B + 1;
            var d: [N * N * N + L]f32 = undefined;
            const o = c.coord(c.list[i]);
            const hh = c.reg.h;
            var k: usize = 0;
            while (k < N * N * N) : (k += L) {
                var x: [L]f32 = undefined;
                var y: [L]f32 = undefined;
                var z: [L]f32 = undefined;
                for (0..L) |j| {
                    const q = @min(k + j, N * N * N - 1);
                    x[j] = c.reg.lo[0] + (o[0] + @as(f32, @floatFromInt(q % N))) * hh;
                    y[j] = c.reg.lo[1] + (o[1] + @as(f32, @floatFromInt((q / N) % N))) * hh;
                    z[j] = c.reg.lo[2] + (o[2] + @as(f32, @floatFromInt(q / (N * N)))) * hh;
                }
                const r: [L]f32 = Sdf.f(F, P.init(x, y, z));
                @memcpy(d[k..][0..L], &r);
            }
            for (0..N * N * N) |j| c.signs[i][j] = d[j] < 0;
            const bk = &c.blks[i];
            bk.nv = 0;
            var tmp: [B * B * B][3]f32 = undefined;
            for (0..B * B * B) |ci| {
                const cx = ci % B;
                const cy = (ci / B) % B;
                const cz = ci / (B * B);
                bk.cell[ci] = NONE;
                var m: u32 = 0;
                var dv: [8]f32 = undefined;
                for (0..8) |e| {
                    dv[e] = d[(cx + (e & 1)) + N * ((cy + ((e >> 1) & 1)) + N * (cz + (e >> 2)))];
                    if (dv[e] < 0) m |= @as(u32, 1) << @intCast(e);
                }
                if (m == 0 or m == 255) continue;
                var s: [3]f32 = .{ 0, 0, 0 };
                var n: f32 = 0;
                const edges = [12][2]u8{ .{ 0, 1 }, .{ 2, 3 }, .{ 4, 5 }, .{ 6, 7 }, .{ 0, 2 }, .{ 1, 3 }, .{ 4, 6 }, .{ 5, 7 }, .{ 0, 4 }, .{ 1, 5 }, .{ 2, 6 }, .{ 3, 7 } };
                for (edges) |e| {
                    const a = dv[e[0]];
                    const b = dv[e[1]];
                    if ((a < 0) == (b < 0)) continue;
                    const t = a / (a - b);
                    for (0..3) |ax| {
                        const p0: f32 = @floatFromInt((e[0] >> @intCast(ax)) & 1);
                        const p1: f32 = @floatFromInt((e[1] >> @intCast(ax)) & 1);
                        s[ax] += p0 + (p1 - p0) * t;
                    }
                    n += 1;
                }
                tmp[bk.nv] = .{
                    c.reg.lo[0] + (o[0] + @as(f32, @floatFromInt(cx)) + s[0] / n) * hh,
                    c.reg.lo[1] + (o[1] + @as(f32, @floatFromInt(cy)) + s[1] / n) * hh,
                    c.reg.lo[2] + (o[2] + @as(f32, @floatFromInt(cz)) + s[2] / n) * hh,
                };
                bk.cell[ci] = bk.nv;
                bk.nv += 1;
            }
            // 位置を射影し、法線を勾配から
            const v = c.gpa.alloc([3]f32, bk.nv * 2) catch @panic("oom");
            bk.v = v.ptr;
            var j: usize = 0;
            while (j < bk.nv) : (j += L) {
                var x: [L]f32 = undefined;
                var y: [L]f32 = undefined;
                var z: [L]f32 = undefined;
                for (0..L) |q| {
                    const t = tmp[@min(j + q, bk.nv - 1)];
                    x[q] = t[0];
                    y[q] = t[1];
                    z[q] = t[2];
                }
                var p = P.init(x, y, z);
                const p0 = p;
                for (0..c.reg.newton) |_| {
                    const g = grad(p, hh * 0.25);
                    const dd = Sdf.f(F, p);
                    const g2 = @max(g.dot(g), vm.sp(F, 0.05));
                    p = p.sub(g.mul(dd / g2));
                    // セルから飛び出さないように
                    const lim = vm.sp(F, hh * 0.9);
                    p.x = @min(@max(p.x, p0.x - lim), p0.x + lim);
                    p.y = @min(@max(p.y, p0.y - lim), p0.y + lim);
                    p.z = @min(@max(p.z, p0.z - lim), p0.z + lim);
                }
                const g = grad(p, hh * c.reg.ncurv).norm();
                const px: [L]f32 = p.x;
                const py: [L]f32 = p.y;
                const pz: [L]f32 = p.z;
                const gx: [L]f32 = g.x;
                const gy: [L]f32 = g.y;
                const gz: [L]f32 = g.z;
                for (0..L) |q| {
                    if (j + q >= bk.nv) break;
                    v[(j + q) * 2] = .{ px[q], py[q], pz[q] };
                    v[(j + q) * 2 + 1] = .{ gx[q], gy[q], gz[q] };
                }
            }
        }
        fn grad(p: P, e: f32) P {
            const k = vm.sp(F, e);
            const d1 = Sdf.f(F, P.init(p.x + k, p.y - k, p.z - k));
            const d2 = Sdf.f(F, P.init(p.x - k, p.y - k, p.z + k));
            const d3 = Sdf.f(F, P.init(p.x - k, p.y + k, p.z - k));
            const d4 = Sdf.f(F, P.init(p.x + k, p.y + k, p.z + k));
            const s = vm.sp(F, 0.25 / e);
            return P.init((d1 - d2 - d3 + d4) * s, (d3 + d4 - d1 - d2) * s, (d2 + d4 - d1 - d3) * s);
        }
    };
    var ev: Ev = .{ .gpa = gpa, .reg = reg, .nb = nb, .list = list.items, .blks = blks, .signs = signs };
    parFor(list.items.len, @as(*const Ev, &ev), Ev.f);
    const base0: u32 = @intCast(out.pos.items.len);
    var nv: u32 = base0;
    for (blks) |*b| {
        b.base = nv;
        nv += b.nv;
    }
    try out.pos.resize(gpa, nv);
    try out.nrm.resize(gpa, nv);
    for (blks) |*b| {
        const v = b.v.?;
        for (0..b.nv) |i| {
            out.pos.items[b.base + i] = v[i * 2];
            out.nrm.items[b.base + i] = v[i * 2 + 1];
        }
        gpa.free(v[0 .. b.nv * 2]);
    }
    // 面: 各格子辺の符号変化ごとに四辺形
    for (list.items, 0..) |bi, i| {
        const N = B + 1;
        const bx = bi % nb[0];
        const by = (bi / nb[0]) % nb[1];
        const bz = bi / (nb[0] * nb[1]);
        for (0..B * B * B) |ci| {
            const c = [3]usize{ ci % B, (ci / B) % B, ci / (B * B) };
            const s0 = signs[i][c[0] + N * (c[1] + N * c[2])];
            for (0..3) |ax| {
                var e = c;
                e[ax] += 1;
                const s1 = signs[i][e[0] + N * (e[1] + N * e[2])];
                if (s0 == s1) continue;
                const u = (ax + 1) % 3;
                const w = (ax + 2) % 3;
                var ids: [4]u32 = undefined;
                var ok = true;
                for (0..4) |k| {
                    // 辺を囲む4セル: (u-1,w-1),(u,w-1),(u,w),(u-1,w)
                    const du: i64 = if (k == 0 or k == 3) -1 else 0;
                    const dw: i64 = if (k < 2) -1 else 0;
                    var gc = [3]i64{ @intCast(bx * B + c[0]), @intCast(by * B + c[1]), @intCast(bz * B + c[2]) };
                    gc[u] += du;
                    gc[w] += dw;
                    if (gc[u] < 0 or gc[w] < 0) {
                        ok = false;
                        break;
                    }
                    const g = [3]usize{ @intCast(gc[0]), @intCast(gc[1]), @intCast(gc[2]) };
                    const tb = table[(g[2] / B * nb[1] + g[1] / B) * nb[0] + g[0] / B];
                    if (tb == NONE) {
                        ok = false;
                        break;
                    }
                    const vi = blks[tb].cell[g[0] % B + B * (g[1] % B + B * (g[2] % B))];
                    if (vi == NONE) {
                        ok = false;
                        break;
                    }
                    ids[k] = blks[tb].base + vi;
                }
                if (!ok) continue;
                if (!s0) std.mem.swap(u32, &ids[1], &ids[3]);
                const dist = struct {
                    fn f(m: *blob.Mesh, a: u32, b: u32) f32 {
                        const d = @as(@Vector(3, f32), m.pos.items[a]) - @as(@Vector(3, f32), m.pos.items[b]);
                        return @reduce(.Add, d * d);
                    }
                }.f;
                if (dist(out, ids[0], ids[2]) < dist(out, ids[1], ids[3])) {
                    try out.idx.append(gpa, .{ ids[0], ids[1], ids[2] });
                    try out.idx.append(gpa, .{ ids[0], ids[2], ids[3] });
                } else {
                    try out.idx.append(gpa, .{ ids[0], ids[1], ids[3] });
                    try out.idx.append(gpa, .{ ids[1], ids[2], ids[3] });
                }
            }
        }
    }
    try clipped(reg, nb, out.pos.items[base0..]);
}
/// 検査: 形が格子の端で切られていないか。わざと開けた面は open に "x-" "y+" などと書いて除く
fn clipped(reg: Region, nb: [3]usize, pos: []const [3]f32) !void {
    for (0..3) |a| for ([_]bool{ false, true }) |up| {
        const name = [2]u8{ "xyz"[a], if (up) '+' else '-' };
        if (std.mem.indexOf(u8, reg.open, &name) != null) continue;
        const edge = if (up) reg.lo[a] + @as(f32, @floatFromInt(nb[a] * B)) * reg.h else reg.lo[a];
        for (pos) |p| if (@abs(p[a] - edge) < 1.6 * reg.h) {
            std.debug.print("形が格子の端 {s} (= {d}) で切れている: ({d}, {d}, {d})\n", .{ name, edge, p[0], p[1], p[2] });
            return error.Clipped;
        };
    };
}
