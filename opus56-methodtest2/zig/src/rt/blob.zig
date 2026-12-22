//! 焼き上がり形状の入れ物。BVH・法線・属性まで完成した状態で保存し、実行時は @embedFile/mmap をそのまま指す(解析ゼロ)。
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const ac = @import("accel.zig");
const sys = @import("../base/sys.zig");

pub const Header = extern struct {
    magic: u32 = 0x5a494345, // "ZICE"
    kind: ac.Kind = .tri,
    nprim: u32 = 0,
    nvert: u32 = 0,
    nnode: u32 = 0,
    nblock: u32 = 0,
    lo: [3]f32 = @splat(0),
    hi: [3]f32 = @splat(0),
    o_node: u64 = 0,
    o_block: u64 = 0,
    o_nrm: u64 = 0,
    o_attr: u64 = 0,
    o_idx: u64 = 0,
    size: u64 = 0,
    pad: [40]u8 = @splat(0),
};
pub const Blas = struct {
    h: *const Header,
    nodes: [*]const ac.Node,
    tris: [*]const ac.TriBlock,
    segs: [*]const ac.SegBlock,
    nrm: [*]const u32,
    attr: ?[*]const [2]f32,
    idx: [*]const [3]u32,

    pub fn from(bytes: []align(64) const u8) Blas {
        const h: *const Header = @ptrCast(bytes.ptr);
        std.debug.assert(h.magic == 0x5a494345);
        const p = bytes.ptr;
        return .{
            .h = h,
            .nodes = @ptrCast(@alignCast(p + h.o_node)),
            .tris = @ptrCast(@alignCast(p + h.o_block)),
            .segs = @ptrCast(@alignCast(p + h.o_block)),
            .nrm = @ptrCast(@alignCast(p + h.o_nrm)),
            .attr = if (h.o_attr != 0) @ptrCast(@alignCast(p + h.o_attr)) else null,
            .idx = @ptrCast(@alignCast(p + h.o_idx)),
        };
    }
    const TriCtx = struct {
        b: *const Blas,
        o: V,
        d: V,
        h: *ac.RawHit,
        pub inline fn leaf(c: @This(), i: u32, tmax: *f32) bool {
            return ac.triBlock(&c.b.tris[i], i, c.o, c.d, tmax, c.h);
        }
    };
    const SegCtx = struct {
        b: *const Blas,
        o: V,
        d: V,
        h: *ac.RawHit,
        skip: u32,
        pub inline fn leaf(c: @This(), i: u32, tmax: *f32) bool {
            return ac.segBlock(&c.b.segs[i], i, c.o, c.d, tmax, c.h, c.skip);
        }
    };
    pub fn hit(b: *const Blas, o: V, d: V, tmax: *f32, h: *ac.RawHit, skip: u32) void {
        switch (b.h.kind) {
            .tri => _ = ac.traverse(b.nodes, o, d, tmax, TriCtx{ .b = b, .o = o, .d = d, .h = h }, false),
            .seg => _ = ac.traverse(b.nodes, o, d, tmax, SegCtx{ .b = b, .o = o, .d = d, .h = h, .skip = skip }, false),
        }
    }
    pub fn any(b: *const Blas, o: V, d: V, tmax0: f32, skip: u32) bool {
        var h: ac.RawHit = .{};
        var tmax = tmax0;
        return switch (b.h.kind) {
            .tri => ac.traverse(b.nodes, o, d, &tmax, TriCtx{ .b = b, .o = o, .d = d, .h = &h }, true),
            .seg => ac.traverse(b.nodes, o, d, &tmax, SegCtx{ .b = b, .o = o, .d = d, .h = &h, .skip = skip }, true),
        };
    }
};

const TriEmit = struct {
    pos: []const [3]f32,
    idx: []const [3]u32,
    blocks: []ac.TriBlock,
    n: std.atomic.Value(u32) = .init(0),
    pub fn leaf(s: *TriEmit, refs: []const ac.Ref) u32 {
        const k = s.n.fetchAdd(1, .monotonic);
        const b = &s.blocks[k];
        for (0..8) |i| {
            const r = refs[@min(i, refs.len - 1)];
            const t = s.idx[r.id];
            const p0 = s.pos[t[0]];
            const p1 = s.pos[t[1]];
            const p2 = s.pos[t[2]];
            for (0..3) |a| {
                b.v0[a][i] = p0[a];
                // 端数の枠は退化三角形(絶対に当たらない)
                b.e1[a][i] = if (i < refs.len) p1[a] - p0[a] else 0;
                b.e2[a][i] = if (i < refs.len) p2[a] - p0[a] else 0;
            }
            b.id[i] = r.id;
        }
        return k;
    }
};
const SegEmit = struct {
    pts: []const [4]f32,
    segs: []const [2]u32,
    blocks: []ac.SegBlock,
    n: std.atomic.Value(u32) = .init(0),
    pub fn leaf(s: *SegEmit, refs: []const ac.Ref) u32 {
        const k = s.n.fetchAdd(1, .monotonic);
        const b = &s.blocks[k];
        for (0..8) |i| {
            const r = refs[@min(i, refs.len - 1)];
            const t = s.segs[r.id];
            const p0 = s.pts[t[0]];
            const p1 = s.pts[t[1]];
            for (0..3) |a| {
                b.a[a][i] = p0[a];
                b.b[a][i] = p1[a];
            }
            b.ra[i] = if (i < refs.len) p0[3] else 0;
            b.rb[i] = if (i < refs.len) p1[3] else 0;
            b.id[i] = r.id;
        }
        return k;
    }
};

fn al(x: u64) u64 {
    return (x + 63) & ~@as(u64, 63);
}
const Section = struct { off: u64, bytes: []const u8 };

pub fn writeAll(path: []const u8, h: *Header, secs: []const Section) !void {
    const f = try sys.File.create(path);
    defer f.close();
    try f.writeAt(std.mem.asBytes(h), 0);
    for (secs) |s| try f.writeAt(s.bytes, s.off);
    try f.setLen(h.size);
}

pub const Mesh = struct {
    pos: std.ArrayList([3]f32) = .empty,
    nrm: std.ArrayList([3]f32) = .empty,
    attr: std.ArrayList([2]f32) = .empty,
    idx: std.ArrayList([3]u32) = .empty,

    /// 面積重み平均で法線を作る(nrm が空のとき)
    pub fn autoNormals(m: *Mesh, gpa: std.mem.Allocator) !void {
        try m.nrm.resize(gpa, m.pos.items.len);
        @memset(m.nrm.items, .{ 0, 0, 0 });
        for (m.idx.items) |t| {
            const a: V = m.pos.items[t[0]];
            const b: V = m.pos.items[t[1]];
            const c: V = m.pos.items[t[2]];
            const n = v.cross(b - a, c - a);
            for (t) |i| m.nrm.items[i] = @as(V, m.nrm.items[i]) + n;
        }
        for (m.nrm.items) |*n| n.* = v.norm(n.*);
    }
    pub fn save(m: *Mesh, gpa: std.mem.Allocator, path: []const u8) !void {
        if (m.nrm.items.len != m.pos.items.len) try m.autoNormals(gpa);
        const nt = m.idx.items.len;
        const refs = try gpa.alloc(ac.Ref, nt);
        defer gpa.free(refs);
        var all: ac.Box = .{};
        var n: usize = 0;
        for (m.idx.items, 0..) |t, i| {
            const a: V = m.pos.items[t[0]];
            const b: V = m.pos.items[t[1]];
            const c: V = m.pos.items[t[2]];
            if (v.len(v.cross(b - a, c - a)) < 1e-14) continue;
            const lo = @min(a, @min(b, c));
            const hi = @max(a, @max(b, c));
            refs[n] = .{ .lo = lo, .hi = hi, .id = @intCast(i) };
            all.grow(lo, hi);
            n += 1;
        }
        const blocks = try gpa.alloc(ac.TriBlock, n / 2 + 8);
        defer gpa.free(blocks);
        const nodes = try gpa.alloc(ac.Node, n / 4 + 8);
        defer gpa.free(nodes);
        var em: TriEmit = .{ .pos = m.pos.items, .idx = m.idx.items, .blocks = blocks };
        const B = ac.Builder(TriEmit, 8);
        const bd = try gpa.create(B);
        defer gpa.destroy(bd);
        bd.* = .{ .refs = refs[0..n], .nodes = nodes, .emit = &em };
        try bd.run(4);
        const oct = try gpa.alloc(u32, m.nrm.items.len);
        defer gpa.free(oct);
        for (oct, m.nrm.items) |*o, q| o.* = v.octEnc(v.norm(q));
        const nn = bd.n_nodes.load(.monotonic);
        const nb = em.n.load(.monotonic);
        try ac.canon(ac.TriBlock, gpa, nodes[0..nn], blocks[0..nb]);
        var h: Header = .{ .kind = .tri, .nprim = @intCast(nt), .nvert = @intCast(m.pos.items.len), .nnode = nn, .nblock = nb, .lo = all.lo, .hi = all.hi };
        h.o_node = al(@sizeOf(Header));
        h.o_block = al(h.o_node + nn * @sizeOf(ac.Node));
        h.o_nrm = al(h.o_block + nb * @sizeOf(ac.TriBlock));
        h.o_idx = al(h.o_nrm + oct.len * 4);
        h.size = al(h.o_idx + nt * 12);
        if (m.attr.items.len == m.pos.items.len) {
            h.o_attr = h.size;
            h.size = al(h.o_attr + m.attr.items.len * 8);
        }
        try writeAll(path, &h, &.{
            .{ .off = h.o_node, .bytes = std.mem.sliceAsBytes(nodes[0..nn]) },
            .{ .off = h.o_block, .bytes = std.mem.sliceAsBytes(blocks[0..nb]) },
            .{ .off = h.o_nrm, .bytes = std.mem.sliceAsBytes(oct) },
            .{ .off = h.o_idx, .bytes = std.mem.sliceAsBytes(m.idx.items) },
            .{ .off = h.o_attr, .bytes = if (h.o_attr != 0) std.mem.sliceAsBytes(m.attr.items) else "" },
        });
        sys.print("  {s}: {d} tris {d} verts {d} nodes  {d:.1} MB\n", .{ path, nt, m.pos.items.len, nn, @as(f64, @floatFromInt(h.size)) / 1e6 });
    }
};

/// 毛・茎など。pts = xyz+半径、strands = 点列の区切り
pub const Curves = struct {
    pts: std.ArrayList([4]f32) = .empty,
    starts: std.ArrayList(u32) = .empty,
    seeds: std.ArrayList(f32) = .empty,

    pub fn begin(c: *Curves, gpa: std.mem.Allocator, seed: f32) !void {
        try c.starts.append(gpa, @intCast(c.pts.items.len));
        try c.seeds.append(gpa, seed);
    }
    pub fn save(c: *Curves, gpa: std.mem.Allocator, path: []const u8) !void {
        const ns = c.starts.items.len;
        var segs: std.ArrayList([2]u32) = .empty;
        defer segs.deinit(gpa);
        var idx: std.ArrayList([3]u32) = .empty;
        defer idx.deinit(gpa);
        var tan: std.ArrayList(u32) = .empty;
        defer tan.deinit(gpa);
        for (0..ns) |s| {
            const a = c.starts.items[s];
            const b: u32 = if (s + 1 < ns) c.starts.items[s + 1] else @intCast(c.pts.items.len);
            if (b - a < 2) continue;
            const inv = 1.0 / @as(f32, @floatFromInt(b - a - 1));
            const P = c.pts.items;
            for (a..b - 1) |i| {
                const tg = struct {
                    fn f(q: []const [4]f32, lo: usize, hi: usize, k: usize) u32 {
                        const k0 = if (k > lo) k - 1 else k;
                        const k1 = if (k + 1 < hi) k + 1 else k;
                        const e: V = .{ q[k1][0] - q[k0][0], q[k1][1] - q[k0][1], q[k1][2] - q[k0][2] };
                        return v.octEnc(v.norm(e));
                    }
                }.f;
                try segs.append(gpa, .{ @intCast(i), @intCast(i + 1) });
                try idx.append(gpa, .{
                    @bitCast(c.seeds.items[s]),
                    @bitCast(@as(f32, @floatFromInt(i - a)) * inv),
                    @bitCast(@as(f32, @floatFromInt(i + 1 - a)) * inv),
                });
                try tan.append(gpa, tg(P, a, b, i));
                try tan.append(gpa, tg(P, a, b, i + 1));
            }
        }
        const nt = segs.items.len;
        const refs = try gpa.alloc(ac.Ref, nt);
        defer gpa.free(refs);
        var all: ac.Box = .{};
        for (segs.items, refs, 0..) |sg, *r, i| {
            const p0 = c.pts.items[sg[0]];
            const p1 = c.pts.items[sg[1]];
            const a: V = .{ p0[0], p0[1], p0[2] };
            const b: V = .{ p1[0], p1[1], p1[2] };
            const w = v.s(@max(p0[3], p1[3]));
            r.* = .{ .lo = @min(a, b) - w, .hi = @max(a, b) + w, .id = @intCast(i) };
            all.grow(r.lo, r.hi);
        }
        const blocks = try gpa.alloc(ac.SegBlock, nt / 2 + 8);
        defer gpa.free(blocks);
        const nodes = try gpa.alloc(ac.Node, nt / 4 + 8);
        defer gpa.free(nodes);
        var em: SegEmit = .{ .pts = c.pts.items, .segs = segs.items, .blocks = blocks };
        const B = ac.Builder(SegEmit, 8);
        const bd = try gpa.create(B);
        defer gpa.destroy(bd);
        bd.* = .{ .refs = refs, .nodes = nodes, .emit = &em };
        try bd.run(4);
        const nn = bd.n_nodes.load(.monotonic);
        const nb = em.n.load(.monotonic);
        try ac.canon(ac.SegBlock, gpa, nodes[0..nn], blocks[0..nb]);
        var h: Header = .{ .kind = .seg, .nprim = @intCast(nt), .nvert = @intCast(c.pts.items.len), .nnode = nn, .nblock = nb, .lo = all.lo, .hi = all.hi };
        h.o_node = al(@sizeOf(Header));
        h.o_block = al(h.o_node + nn * @sizeOf(ac.Node));
        h.o_nrm = al(h.o_block + nb * @sizeOf(ac.SegBlock));
        h.o_idx = al(h.o_nrm + tan.items.len * 4);
        h.size = al(h.o_idx + nt * 12);
        try writeAll(path, &h, &.{
            .{ .off = h.o_node, .bytes = std.mem.sliceAsBytes(nodes[0..nn]) },
            .{ .off = h.o_block, .bytes = std.mem.sliceAsBytes(blocks[0..nb]) },
            .{ .off = h.o_nrm, .bytes = std.mem.sliceAsBytes(tan.items) },
            .{ .off = h.o_idx, .bytes = std.mem.sliceAsBytes(idx.items) },
        });
        sys.print("  {s}: {d} strands {d} segs  {d:.1} MB\n", .{ path, ns, nt, @as(f64, @floatFromInt(h.size)) / 1e6 });
    }
};
