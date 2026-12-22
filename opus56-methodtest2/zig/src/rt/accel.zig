//! 8分木 BVH(BVH8)。構築はビルド時、走査は実行時。葉は8個組の三角形/曲線線分ブロック。
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
pub const F8 = @Vector(8, f32);
pub const U8 = @Vector(8, u32);
pub const EMPTY: u32 = 0xffffffff;
pub const LEAF: u32 = 0x80000000;

pub const Node = extern struct {
    lo: [3][8]f32 align(64),
    hi: [3][8]f32,
    child: [8]u32,
    pad: [8]u32 = undefined,
};
pub const TriBlock = extern struct {
    v0: [3][8]f32 align(64),
    e1: [3][8]f32,
    e2: [3][8]f32,
    id: [8]u32,
};
pub const SegBlock = extern struct {
    a: [3][8]f32 align(64),
    b: [3][8]f32,
    ra: [8]f32,
    rb: [8]f32,
    id: [8]u32,
    pad: [24]u32 = undefined,
};
pub const Ref = struct { lo: V, hi: V, id: u32 };
pub const Box = struct {
    lo: V = @splat(1e30),
    hi: V = @splat(-1e30),
    pub inline fn grow(b: *Box, lo: V, hi: V) void {
        b.lo = @min(b.lo, lo);
        b.hi = @max(b.hi, hi);
    }
    pub inline fn area(b: Box) f32 {
        const d = @max(b.hi - b.lo, v.s(0));
        return d[0] * d[1] + d[1] * d[2] + d[2] * d[0];
    }
};

const Range = struct { a: u32, b: u32, box: Box };
const Task = struct { node: u32, a: u32, b: u32 };

/// Emit は葉の書き出し先: fn leaf(self, refs: []const Ref) u32(子参照の下位31bit)
pub fn Builder(comptime Emit: type, comptime leaf_max: u32) type {
    return struct {
        refs: []Ref,
        nodes: []Node,
        n_nodes: std.atomic.Value(u32) = .init(1),
        emit: *Emit,
        // 作業待ち行列
        lock: std.atomic.Value(u32) = .init(0),
        stack: [4096]Task = undefined,
        sp: u32 = 0,
        active: std.atomic.Value(u32) = .init(0),
        const Self = @This();

        fn acquire(s: *Self) void {
            while (s.lock.cmpxchgWeak(0, 1, .acquire, .monotonic) != null) std.atomic.spinLoopHint();
        }
        fn release(s: *Self) void {
            s.lock.store(0, .release);
        }
        fn push(s: *Self, t: Task) bool {
            s.acquire();
            defer s.release();
            if (s.sp >= s.stack.len) return false;
            s.stack[s.sp] = t;
            s.sp += 1;
            return true;
        }
        fn worker(s: *Self) void {
            while (true) {
                s.acquire();
                if (s.sp > 0) {
                    s.sp -= 1;
                    const t = s.stack[s.sp];
                    _ = s.active.fetchAdd(1, .acq_rel);
                    s.release();
                    s.build(t);
                    _ = s.active.fetchSub(1, .acq_rel);
                } else {
                    const a = s.active.load(.acquire);
                    s.release();
                    if (a == 0) return;
                    std.atomic.spinLoopHint();
                }
            }
        }
        pub fn run(s: *Self, nthreads: u32) !void {
            if (s.refs.len == 0) return;
            _ = s.push(.{ .node = 0, .a = 0, .b = @intCast(s.refs.len) });
            var th: [64]std.Thread = undefined;
            for (0..nthreads - 1) |i| th[i] = try std.Thread.spawn(.{}, worker, .{s});
            s.worker();
            for (0..nthreads - 1) |i| th[i].join();
        }
        fn boxOf(s: *Self, a: u32, b: u32) Box {
            var bx: Box = .{};
            for (s.refs[a..b]) |r| bx.grow(r.lo, r.hi);
            return bx;
        }
        /// 範囲を SAH で2分。分割位置を返す
        fn split(s: *Self, r: Range) u32 {
            const NB = 16;
            var cb: Box = .{};
            for (s.refs[r.a..r.b]) |q| {
                const c = (q.lo + q.hi) * v.s(0.5);
                cb.grow(c, c);
            }
            const ext = cb.hi - cb.lo;
            var best: f32 = 1e38;
            var bax: usize = 0;
            var bpos: u32 = 0;
            const scale = v.s(NB * 0.9999) / @max(ext, v.s(1e-12));
            var bins: [3][NB]Box = @splat(@splat(.{}));
            var cnt: [3][NB]u32 = @splat(@splat(0));
            for (s.refs[r.a..r.b]) |q| {
                const c = (q.lo + q.hi) * v.s(0.5);
                const k: @Vector(3, u32) = @intFromFloat(@min(@max((c - cb.lo) * scale, v.s(0)), v.s(NB - 1)));
                inline for (0..3) |ax| {
                    bins[ax][k[ax]].grow(q.lo, q.hi);
                    cnt[ax][k[ax]] += 1;
                }
            }
            const exta: [3]f32 = ext;
            for (0..3) |ax| {
                if (exta[ax] < 1e-9) continue;
                var ra: [NB]f32 = undefined;
                var bx: Box = .{};
                var n: u32 = 0;
                var i: usize = NB - 1;
                while (i > 0) : (i -= 1) {
                    bx.grow(bins[ax][i].lo, bins[ax][i].hi);
                    n += cnt[ax][i];
                    ra[i] = if (n > 0) bx.area() * @as(f32, @floatFromInt((n + 7) / 8 * 8)) else 0;
                }
                bx = .{};
                n = 0;
                for (0..NB - 1) |j| {
                    bx.grow(bins[ax][j].lo, bins[ax][j].hi);
                    n += cnt[ax][j];
                    if (n == 0 or n == r.b - r.a) continue;
                    const cost = bx.area() * @as(f32, @floatFromInt((n + 7) / 8 * 8)) + ra[j + 1];
                    if (cost < best) {
                        best = cost;
                        bax = ax;
                        bpos = @intCast(j);
                    }
                }
            }
            if (best > 1e37) return (r.a + r.b) / 2;
            var i = r.a;
            var j = r.b;
            const cl: [3]f32 = cb.lo;
            const sc: [3]f32 = scale;
            while (i < j) {
                const q = s.refs[i];
                const cc: [3]f32 = (q.lo + q.hi) * v.s(0.5);
                const k: u32 = @intFromFloat(@min(@max((cc[bax] - cl[bax]) * sc[bax], 0), NB - 1));
                if (k <= bpos) {
                    i += 1;
                } else {
                    j -= 1;
                    s.refs[i] = s.refs[j];
                    s.refs[j] = q;
                }
            }
            if (i == r.a or i == r.b) return (r.a + r.b) / 2;
            return i;
        }
        fn build(s: *Self, t: Task) void {
            var rs: [8]Range = undefined;
            var n: usize = 1;
            rs[0] = .{ .a = t.a, .b = t.b, .box = s.boxOf(t.a, t.b) };
            while (n < 8) {
                var bi: usize = 99;
                var ba: f32 = -1;
                for (rs[0..n], 0..) |r, i| if (r.b - r.a > leaf_max and r.box.area() > ba) {
                    ba = r.box.area();
                    bi = i;
                };
                if (bi == 99) break;
                const r = rs[bi];
                const m = s.split(r);
                rs[bi] = .{ .a = r.a, .b = m, .box = s.boxOf(r.a, m) };
                rs[n] = .{ .a = m, .b = r.b, .box = s.boxOf(m, r.b) };
                n += 1;
            }
            const nd = &s.nodes[t.node];
            for (0..8) |i| {
                if (i >= n) {
                    for (0..3) |a| {
                        nd.lo[a][i] = 1e30;
                        nd.hi[a][i] = -1e30;
                    }
                    nd.child[i] = EMPTY;
                    continue;
                }
                const blo: [3]f32 = rs[i].box.lo;
                const bhi: [3]f32 = rs[i].box.hi;
                for (0..3) |a| {
                    nd.lo[a][i] = blo[a];
                    nd.hi[a][i] = bhi[a];
                }
                const cnt = rs[i].b - rs[i].a;
                if (cnt <= leaf_max) {
                    nd.child[i] = LEAF | s.emit.leaf(s.refs[rs[i].a..rs[i].b]);
                } else {
                    const c = s.n_nodes.fetchAdd(1, .monotonic);
                    nd.child[i] = c;
                    const ct: Task = .{ .node = c, .a = rs[i].a, .b = rs[i].b };
                    if (cnt < 8192 or !s.push(ct)) s.build(ct);
                }
            }
        }
    };
}

/// 並列構築は木の形こそ同じだが、番号がスレッドの到着順になる。
/// 根から辿って番号を振り直し、焼くたびに同じバイト列にする(兄弟が隣り合うので走査にも良い)。
pub fn canon(comptime Blk: type, gpa: std.mem.Allocator, nodes: []Node, blocks: []Blk) !void {
    const on = try gpa.dupe(Node, nodes);
    defer gpa.free(on);
    const ob = try gpa.dupe(Blk, blocks);
    defer gpa.free(ob);
    const st = try gpa.alloc([2]u32, nodes.len);
    defer gpa.free(st);
    var sp: usize = 1;
    st[0] = .{ 0, 0 };
    var nn: u32 = 1;
    var nb: u32 = 0;
    while (sp > 0) {
        sp -= 1;
        const q = st[sp];
        var nd = on[q[0]];
        nd.pad = @splat(0);
        for (&nd.child) |*c| {
            if (c.* == EMPTY) continue;
            if (c.* & LEAF != 0) {
                blocks[nb] = ob[c.* & ~LEAF];
                if (@hasField(Blk, "pad")) blocks[nb].pad = @splat(0);
                c.* = LEAF | nb;
                nb += 1;
            } else {
                st[sp] = .{ c.*, nn };
                sp += 1;
                c.* = nn;
                nn += 1;
            }
        }
        nodes[q[1]] = nd;
    }
    std.debug.assert(nn == nodes.len and nb == blocks.len);
}

pub const Ray = struct {
    o: V,
    d: V,
    tmax: f32 = 1e30,
};
pub const RawHit = struct { t: f32 = 1e30, prim: u32 = EMPTY, slot: u32 = 0, u: f32 = 0, w: f32 = 0 };
pub const Kind = enum(u32) { tri = 0, seg = 1 };

inline fn s8(x: f32) F8 {
    return @splat(x);
}
const Slab = struct {
    o: [3]F8,
    inv: [3]F8,
    neg: [3]bool,
    pub inline fn init(o: V, d: V) Slab {
        var r: Slab = undefined;
        inline for (0..3) |a| {
            const da = if (@abs(d[a]) < 1e-18) (if (d[a] < 0) @as(f32, -1e-18) else 1e-18) else d[a];
            r.inv[a] = s8(1.0 / da);
            r.o[a] = s8(o[a]);
            r.neg[a] = da < 0;
        }
        return r;
    }
    pub inline fn hit(r: *const Slab, n: *const Node, tmax: f32, tn: *F8) u8 {
        var t0 = s8(0);
        var t1 = s8(tmax);
        inline for (0..3) |a| {
            // 符号で近面・遠面を選ぶ(空の枠は lo>hi なので必ず外れる)
            const pn = if (r.neg[a]) &n.hi[a] else &n.lo[a];
            const pf = if (r.neg[a]) &n.lo[a] else &n.hi[a];
            t0 = @max(t0, (@as(F8, pn.*) - r.o[a]) * r.inv[a]);
            t1 = @min(t1, (@as(F8, pf.*) - r.o[a]) * r.inv[a] * s8(1.0000004));
        }
        tn.* = t0;
        return @bitCast(t0 <= t1);
    }
};
const Ent = struct { t: f32, c: u32 };

/// 共通走査。Leaf.f(ctx, childbits, *tmax) bool が true を返したら打ち切り
pub inline fn traverse(nodes: [*]const Node, o: V, d: V, tmax: *f32, ctx: anytype, comptime any: bool) bool {
    const sl = Slab.init(o, d);
    var st: [96]Ent = undefined;
    var sp: usize = 0;
    var cur: u32 = 0;
    while (true) {
        if (cur & LEAF != 0) {
            if (ctx.leaf(cur & ~LEAF, tmax) and any) return true;
        } else {
            var tnv: F8 = undefined;
            const n = &nodes[cur];
            var m = sl.hit(n, tmax.*, &tnv);
            const tn: [8]f32 = tnv;
            if (m != 0) {
                const f: u3 = @intCast(@ctz(m));
                m &= m - 1;
                if (m == 0) {
                    cur = n.child[f];
                    continue;
                }
                const base = sp;
                st[sp] = .{ .t = tn[f], .c = n.child[f] };
                sp += 1;
                while (m != 0) {
                    const i: u3 = @intCast(@ctz(m));
                    m &= m - 1;
                    const e: Ent = .{ .t = tn[i], .c = n.child[i] };
                    var j = sp;
                    sp += 1;
                    while (j > base and st[j - 1].t < e.t) : (j -= 1) st[j] = st[j - 1];
                    st[j] = e;
                }
            }
        }
        while (true) {
            if (sp == 0) return false;
            sp -= 1;
            if (st[sp].t <= tmax.*) break;
        }
        cur = st[sp].c;
    }
}

pub inline fn triBlock(b: *const TriBlock, bi: u32, o: V, d: V, tmax: *f32, h: *RawHit) bool {
    const dx = s8(d[0]);
    const dy = s8(d[1]);
    const dz = s8(d[2]);
    const e1x: F8 = b.e1[0];
    const e1y: F8 = b.e1[1];
    const e1z: F8 = b.e1[2];
    const e2x: F8 = b.e2[0];
    const e2y: F8 = b.e2[1];
    const e2z: F8 = b.e2[2];
    const px = dy * e2z - dz * e2y;
    const py = dz * e2x - dx * e2z;
    const pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    const inv = s8(1) / det;
    const tx = s8(o[0]) - @as(F8, b.v0[0]);
    const ty = s8(o[1]) - @as(F8, b.v0[1]);
    const tz = s8(o[2]) - @as(F8, b.v0[2]);
    const u = (tx * px + ty * py + tz * pz) * inv;
    const qx = ty * e1z - tz * e1y;
    const qy = tz * e1x - tx * e1z;
    const qz = tx * e1y - ty * e1x;
    const w = (dx * qx + dy * qy + dz * qz) * inv;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
    const e = s8(-1e-6);
    const m0: u8 = @bitCast(u >= e);
    const m1: u8 = @bitCast(w >= e);
    const m2: u8 = @bitCast(u + w <= s8(1.000001));
    const m3: u8 = @bitCast(t > s8(0));
    const m4: u8 = @bitCast(t < s8(tmax.*));
    var m = m0 & m1 & m2 & m3 & m4;
    if (m == 0) return false;
    const ta: [8]f32 = t;
    const ua: [8]f32 = u;
    const wa: [8]f32 = w;
    while (m != 0) {
        const i: u3 = @intCast(@ctz(m));
        m &= m - 1;
        if (ta[i] < tmax.*) {
            tmax.* = ta[i];
            h.* = .{ .t = ta[i], .prim = b.id[i], .slot = bi * 8 + i, .u = ua[i], .w = wa[i] };
        }
    }
    return true;
}
/// 曲線線分: 光線に正対する帯として最近接距離で判定。u=線分内パラメータ、w=符号つきオフセット h
pub inline fn segBlock(b: *const SegBlock, bi: u32, o: V, d: V, tmax: *f32, h: *RawHit, skip: u32) bool {
    const dx = s8(d[0]);
    const dy = s8(d[1]);
    const dz = s8(d[2]);
    const ax = @as(F8, b.a[0]) - s8(o[0]);
    const ay = @as(F8, b.a[1]) - s8(o[1]);
    const az = @as(F8, b.a[2]) - s8(o[2]);
    const bx = @as(F8, b.b[0]) - @as(F8, b.a[0]);
    const by = @as(F8, b.b[1]) - @as(F8, b.a[1]);
    const bz = @as(F8, b.b[2]) - @as(F8, b.a[2]);
    const ta = ax * dx + ay * dy + az * dz;
    const tb = bx * dx + by * dy + bz * dz;
    const px = ax - dx * ta;
    const py = ay - dy * ta;
    const pz = az - dz * ta;
    const qx = bx - dx * tb;
    const qy = by - dy * tb;
    const qz = bz - dz * tb;
    const qq = @max(qx * qx + qy * qy + qz * qz, s8(1e-20));
    const u = @min(@max(-(px * qx + py * qy + pz * qz) / qq, s8(0)), s8(1));
    const cx = px + qx * u;
    const cy = py + qy * u;
    const cz = pz + qz * u;
    const dd = cx * cx + cy * cy + cz * cz;
    const ra: F8 = b.ra;
    const r = ra + (@as(F8, b.rb) - ra) * u;
    const t = ta + tb * u;
    const m0: u8 = @bitCast(dd < r * r);
    const m1: u8 = @bitCast(t > r); // 自己交差よけ: 半径より近い当たりは無視
    const m2: u8 = @bitCast(t < s8(tmax.*));
    const m3: u8 = @bitCast(@as(U8, b.id) != @as(U8, @splat(skip)));
    var m = m0 & m1 & m2 & m3;
    if (m == 0) return false;
    const tt: [8]f32 = t;
    // 符号: d × 接線 と オフセットの内積
    const sga: [8]f32 = (dy * bz - dz * by) * cx + (dz * bx - dx * bz) * cy + (dx * by - dy * bx) * cz;
    const hha: [8]f32 = @sqrt(dd) / r;
    const ua: [8]f32 = u;
    while (m != 0) {
        const i: u3 = @intCast(@ctz(m));
        m &= m - 1;
        if (tt[i] < tmax.*) {
            tmax.* = tt[i];
            h.* = .{ .t = tt[i], .prim = b.id[i], .slot = bi * 8 + i, .u = ua[i], .w = if (sga[i] < 0) -hha[i] else hha[i] };
        }
    }
    return true;
}
