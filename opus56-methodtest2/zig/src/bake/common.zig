//! 焼き器の共通部: 格子表 → メッシュ
const std = @import("std");
const blob = @import("../rt/blob.zig");
const grid = @import("../ct/grid.zig");
const opt = @import("opt");

pub fn addGrid(gpa: std.mem.Allocator, m: *blob.Mesh, comptime S: type, flip: bool) !void {
    const G = grid.Grid(S);
    const base: u32 = @intCast(m.pos.items.len);
    const t = if (comptime opt.comptime_bake) &G.table else try G.native(gpa);
    for (0..G.n) |i| {
        const x = G.get(t, i);
        try m.pos.append(gpa, x.p);
        try m.attr.append(gpa, x.a);
    }
    const nu: u32 = G.nu;
    const cols: u32 = if (G.wrap_u) nu else nu - 1;
    for (0..G.nv - 1) |j| {
        for (0..cols) |ii| {
            const i: u32 = @intCast(ii);
            const jj: u32 = @intCast(j);
            const a = base + jj * nu + i;
            const b = base + jj * nu + (i + 1) % nu;
            const c = a + nu;
            const d = b + nu;
            if (flip) {
                try m.idx.append(gpa, .{ a, c, b });
                try m.idx.append(gpa, .{ b, c, d });
            } else {
                try m.idx.append(gpa, .{ a, b, c });
                try m.idx.append(gpa, .{ b, d, c });
            }
        }
    }
}
pub fn outPath(init: std.process.Init.Minimal) []const u8 {
    var it = init.args.iterate();
    _ = it.next();
    return it.next() orelse "out.bin";
}
