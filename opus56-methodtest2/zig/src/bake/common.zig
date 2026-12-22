//! 焼き器の共通部: 格子表 → メッシュ
const std = @import("std");
const blob = @import("../rt/blob.zig");
const grid = @import("../ct/grid.zig");
const opt = @import("opt");

/// 筒状(wrap_u)の格子は符号つき体積を測り、法線が外を向くよう巻き方をそろえる
fn inward(m: *const blob.Mesh, base: usize, nu: usize, nv: usize) bool {
    var vol: f64 = 0;
    const p = m.pos.items[base..];
    for (0..nv - 1) |j| {
        // 行ごとの重心を基準にすると、曲がった管でも向きを誤らない
        var c: [3]f64 = .{ 0, 0, 0 };
        for (0..nu) |i| for (0..3) |k| {
            c[k] += p[j * nu + i][k] / @as(f64, @floatFromInt(nu));
        };
        for (0..nu) |i| {
            const a = p[j * nu + i];
            const b = p[j * nu + (i + 1) % nu];
            const d = p[(j + 1) * nu + i];
            var e: [3][3]f64 = undefined;
            for (0..3) |k| e[0][k] = a[k] - c[k];
            for (0..3) |k| e[1][k] = @as(f64, b[k]) - a[k];
            for (0..3) |k| e[2][k] = @as(f64, d[k]) - a[k];
            vol += e[0][0] * (e[1][1] * e[2][2] - e[1][2] * e[2][1]) + e[0][1] * (e[1][2] * e[2][0] - e[1][0] * e[2][2]) + e[0][2] * (e[1][0] * e[2][1] - e[1][1] * e[2][0]);
        }
    }
    return vol < 0;
}
pub fn addGrid(gpa: std.mem.Allocator, m: *blob.Mesh, comptime S: type, flip0: bool) !void {
    const G = grid.Grid(S);
    const base: u32 = @intCast(m.pos.items.len);
    const t = if (comptime opt.comptime_bake) &G.table else try G.native(gpa);
    for (0..G.n) |i| {
        const x = G.get(t, i);
        try m.pos.append(gpa, x.p);
        try m.attr.append(gpa, x.a);
    }
    const nu: u32 = G.nu;
    const flip = if (G.wrap_u) inward(m, base, G.nu, G.nv) else flip0;
    const cols: u32 = if (G.wrap_u) nu else nu - 1;
    for (0..G.nv - 1) |j| {
        // block 行ごとに別の部品(花弁・草の葉・珠)。部品の境はつながない
        if (@hasDecl(S, "block") and (j + 1) % S.block == 0) continue;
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
