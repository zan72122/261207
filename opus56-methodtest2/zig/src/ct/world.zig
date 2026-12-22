//! 場面の一覧(どの焼き上がり形状を、どの材質・どの姿勢で置くか)
const std = @import("std");
const pose = @import("pose.zig");
const lay = @import("layout.zig");
const vm = @import("../base/vm.zig");
const dress = @import("dress.zig");
const flora = @import("flora.zig");
const lamp = @import("lamp.zig");
const hair = @import("hair.zig");
const sculpt = @import("sculpt.zig");
const pal = @import("palette.zig");
const Mat = @import("../rt/mats.zig").Mat;
pub const Item = struct { file: []const u8, mat: Mat, m: [3][4]f32 = id, seed: f32 = 0, tint: [3]f32 = .{ 1, 1, 1 } };
pub const id: [3][4]f32 = .{ .{ 1, 0, 0, 0 }, .{ 0, 1, 0, 0 }, .{ 0, 0, 1, 0 } };
pub const pm: [3][4]f32 = blk: {
    var r: [3][4]f32 = undefined;
    for (0..3) |i| {
        for (0..3) |j| r[i][j] = pose.body[j][i];
        r[i][3] = pose.root[i];
    }
    break :blk r;
};
fn at(x: f32, y: f32, z: f32) [3][4]f32 {
    return .{ .{ 1, 0, 0, x }, .{ 0, 1, 0, y }, .{ 0, 0, 1, z } };
}
fn atY(x: f32, y: f32, z: f32, deg: f32, s: f32) [3][4]f32 {
    @setEvalBranchQuota(100000);
    const m = pose.euler(deg, 0, 0);
    var r: [3][4]f32 = undefined;
    for (0..3) |i| for (0..3) |j| {
        r[i][j] = m[j][i] * s;
    };
    r[0][3] = x;
    r[1][3] = y;
    r[2][3] = z;
    return r;
}
const person = [_]Item{
    .{ .file = "head", .mat = .skin, .m = pm },
    .{ .file = "body", .mat = .skin, .m = pm },
    .{ .file = "eyes", .mat = .eye, .m = pm },
    .{ .file = "cornea", .mat = .cornea, .m = pm },
    .{ .file = "lash", .mat = .lash, .m = pm },
    .{ .file = "brow", .mat = .brow, .m = pm },
    .{ .file = "hair", .mat = .hair, .m = pm },
};
const costume = [_]Item{
    .{ .file = "bodice", .mat = .satin, .m = pm },
    .{ .file = "sash", .mat = .satin, .m = pm, .seed = 1 },
    .{ .file = "skirt", .mat = .satin, .m = pm },
    .{ .file = "tulle1", .mat = .tulle, .m = pm },
    .{ .file = "tulle2", .mat = .tulle, .m = pm },
    .{ .file = "pearls", .mat = .pearl, .m = pm },
    .{ .file = "crown", .mat = .silver, .m = pm },
    .{ .file = "pendant", .mat = .gem, .m = atP(dress.pendant_at, 1), .tint = pal.win_mid_tint },
};
/// プリンセス局所の点に置く
fn atP(p: [3]f32, s: f32) [3][4]f32 {
    var r = pm;
    for (0..3) |i| {
        r[i][3] = pm[i][0] * p[0] + pm[i][1] * p[1] + pm[i][2] * p[2] + pm[i][3];
        for (0..3) |j| r[i][j] *= s;
    }
    return r;
}
/// 髪に挿す花: 花の頭が編み込みの上に来て、外を向くように行列を逆算する
const hair_flowers = blk: {
    @setEvalBranchQuota(100_000_000);
    const F = struct { t: f32, s: f32, k: u8, sc: f32, c: [3]f32, up: f32, side: f32 };
    const list = [_]F{
        .{ .t = 0.10, .s = 1, .k = 1, .sc = 0.80, .c = pal.petal_white, .up = 0.0, .side = 0 },
        .{ .t = 0.155, .s = 1, .k = 5, .sc = 0.85, .c = pal.petal_blue, .up = 0.9, .side = 0 },
        .{ .t = 0.17, .s = 1, .k = 1, .sc = 0.62, .c = pal.petal_pink, .up = -0.9, .side = 0 },
        .{ .t = 0.235, .s = 1, .k = 0, .sc = 0.55, .c = pal.petal_pink, .up = 0.1, .side = 0 },
        .{ .t = 0.30, .s = 1, .k = 5, .sc = 0.90, .c = pal.petal_blue, .up = 1.0, .side = 0 },
        .{ .t = 0.31, .s = 1, .k = 1, .sc = 0.70, .c = pal.petal_white, .up = -0.8, .side = 0 },
        .{ .t = 0.385, .s = 1, .k = 1, .sc = 0.80, .c = pal.petal_pink, .up = 0.4, .side = 0 },
        .{ .t = 0.45, .s = 1, .k = 5, .sc = 0.80, .c = pal.petal_blue, .up = -0.6, .side = 0 },
        .{ .t = 0.52, .s = 1, .k = 0, .sc = 0.48, .c = pal.petal_white, .up = 0.2, .side = 0 },
        .{ .t = 0.62, .s = 1, .k = 1, .sc = 0.70, .c = pal.petal_pink, .up = 0.0, .side = 0 },
        .{ .t = 0.75, .s = 1, .k = 1, .sc = 0.80, .c = pal.petal_white, .up = 0.0, .side = 0 },
        .{ .t = 0.11, .s = -1, .k = 1, .sc = 0.78, .c = pal.petal_pink, .up = 0.1, .side = 0 },
        .{ .t = 0.17, .s = -1, .k = 5, .sc = 0.85, .c = pal.petal_blue, .up = 0.8, .side = 0 },
        .{ .t = 0.235, .s = -1, .k = 0, .sc = 0.52, .c = pal.petal_white, .up = 0.0, .side = 0 },
        .{ .t = 0.31, .s = -1, .k = 1, .sc = 0.75, .c = pal.petal_pink, .up = -0.4, .side = 0 },
        .{ .t = 0.42, .s = -1, .k = 5, .sc = 0.85, .c = pal.petal_blue, .up = 0.4, .side = 0 },
        .{ .t = 0.55, .s = -1, .k = 1, .sc = 0.80, .c = pal.petal_white, .up = 0.0, .side = 0 },
    };
    var r: [list.len * 2]Item = undefined;
    for (list, 0..) |q, i| {
        const b = hair.braidAt(q.t, q.s);
        const sp = flora.specs[q.k];
        const hm = flora.headM(sp); // 行 = 花の局所軸
        const c0 = flora.stemAt(f32, sp, 1);
        // 目標の向き: y=外向き
        const y = pose.toWorld(pose.body, pose.norm(pose.add(b.n, .{ 0, 0.10 * q.up, 0 })));
        const z0 = pose.norm(pose.cross(.{ vm.sin(@as(f32, i) * 2.1), 0.3, vm.cos(@as(f32, i) * 2.1) }, y));
        const tgt: pose.M3 = .{ pose.cross(y, z0), y, z0 };
        // R = Σ tgt[k] ⊗ hm[k]
        var m: [3][4]f32 = undefined;
        for (0..3) |a| for (0..3) |d| {
            m[a][d] = (tgt[0][a] * hm[0][d] + tgt[1][a] * hm[1][d] + tgt[2][a] * hm[2][d]) * q.sc;
        };
        const pw = pose.add(pose.worldOf(pose.add(b.p, pose.add(pose.scl(b.n, 0.55), .{ 0, q.up, 0 }))), .{ 0, 0, 0 });
        const cc = [3]f32{ c0.x, c0.y, c0.z };
        for (0..3) |a| m[a][3] = pw[a] - (m[a][0] * cc[0] + m[a][1] * cc[1] + m[a][2] * cc[2]);
        r[i * 2] = .{ .file = names[q.k][0], .mat = .petal, .m = m, .seed = 0.5, .tint = q.c };
        r[i * 2 + 1] = .{ .file = names[q.k][1], .mat = .pollen, .m = m };
    }
    break :blk r;
};
const plants = blk: {
    @setEvalBranchQuota(100_000_000);
    var r: [flora.plants.len * 3]Item = undefined;
    for (flora.plants, 0..) |q, i| {
        const m = pose.euler(q.yaw, q.lean, 0);
        var t: [3][4]f32 = undefined;
        for (0..3) |a| for (0..3) |b| {
            t[a][b] = m[b][a] * q.s;
        };
        t[0][3] = q.x;
        t[1][3] = q.y;
        t[2][3] = q.z;
        const nm = names[q.sp];
        r[i * 3] = .{ .file = nm[0], .mat = .petal, .m = t, .seed = q.seed, .tint = q.tint };
        r[i * 3 + 1] = .{ .file = nm[1], .mat = .pollen, .m = t, .seed = q.seed };
        r[i * 3 + 2] = .{ .file = nm[2], .mat = .leaf, .m = t, .seed = q.seed };
    }
    break :blk r;
};
const names = [_][3][]const u8{ .{ "fl0p", "fl0c", "fl0g" }, .{ "fl1p", "fl1c", "fl1g" }, .{ "fl2p", "fl2c", "fl2g" }, .{ "fl3p", "fl3c", "fl3g" }, .{ "fl4p", "fl4c", "fl4g" }, .{ "fl5p", "fl5c", "fl5g" } };
const chandelier = blk: {
    @setEvalBranchQuota(100_000_000);
    const c = lay.chandelier_pos;
    const base = at(c[0], c[1], c[2]);
    var r: []const Item = &.{
        .{ .file = "chandelier", .mat = .ice_clear, .m = base },
        .{ .file = "chain", .mat = .silver, .m = base },
        .{ .file = "grass0", .mat = .leaf, .seed = 0.6 },
        .{ .file = "grass1", .mat = .leaf, .seed = 0.6 },
        .{ .file = "grass2", .mat = .leaf, .seed = 0.6 },
    };
    for (lay.lamps) |l| r = r ++ .{
        Item{ .file = "flame", .mat = .candle, .m = at(l[0], l[1], l[2]) },
        Item{ .file = "cup", .mat = .silver, .m = at(l[0], l[1], l[2]) },
    };
    for (lamp.hangs) |h| r = r ++ .{Item{ .file = if (h.big) "crystalbig" else "crystal", .mat = .gem, .m = atY(c[0] + h.p[0], c[1] + h.p[1], c[2] + h.p[2], h.seed * 360, h.s), .tint = pal.crystal }};
    break :blk r;
};
/// 顎から水たまりへ落ちる滴。落下の間隔は速さに比例して開く(y = ½gt²)
const falling = blk: {
    @setEvalBranchQuota(10_000_000);
    const src = sculpt.drops;
    var r: []const Item = &.{};
    for ([_]usize{ 5, 7 }, [_]f32{ 0.10, 0.55 }, [_]f32{ 0.62, 0.48 }) |k, ph, rad| {
        const o = src[k];
        var i: f32 = 0;
        while (i < 6) : (i += 1) {
            const t = (i + ph) * 0.105;
            const y = o[1] - o[3] - 1.2 - 0.5 * 981 * t * t;
            if (y < 1) break;
            const w = rad * (1.0 - 0.22 * @mod(i * 0.61, 1.0));
            r = r ++ .{Item{ .file = "bead", .mat = .water, .m = atY(o[0], y, o[2] + 0.4, i * 77, w) }};
        }
    }
    break :blk r;
};
const sculptures = [_]Item{
    .{ .file = "unicorn", .mat = .ice_frost },
    .{ .file = "unieye", .mat = .ice_frost },
    .{ .file = "pedestal", .mat = .ice_clear },
    .{ .file = "swan", .mat = .ice_frost, .m = atY(lay.swan_pos[0], 89, lay.swan_pos[2], -162, 1.0) },
    .{ .file = "swanbase", .mat = .ice_clear, .m = at(lay.swan_pos[0], 0, lay.swan_pos[2]) },
};
const shell = blk: {
    @setEvalBranchQuota(1000000);
    var r: []const Item = &.{
        .{ .file = "floor", .mat = .floor },
        .{ .file = "water", .mat = .water },
        .{ .file = "vault", .mat = .snow },
        .{ .file = "backwall", .mat = .snow },
        .{ .file = "mullion", .mat = .ice_col, .m = at(-96, 0, -1000) },
        .{ .file = "mullion", .mat = .ice_col, .m = at(96, 0, -1000) },
        .{ .file = "tracery", .mat = .ice_col, .m = at(-192, 0, -1000) },
        .{ .file = "tracery", .mat = .ice_col, .m = at(0, 0, -1000) },
        .{ .file = "tracery", .mat = .ice_col, .m = at(192, 0, -1000) },
        .{ .file = "ring", .mat = .ice_col, .m = at(0, 0, -1000) },
    };
    for (lay.bay_z) |z| r = r ++ .{
        Item{ .file = "leftbay", .mat = .snow, .m = at(0, 0, z) },
        Item{ .file = "rightbay", .mat = .snow, .m = at(0, 0, z) },
        Item{ .file = "knot", .mat = .snow, .m = at(0, 0, z) },
    };
    for (lay.col_z) |z| r = r ++ .{
        Item{ .file = "column", .mat = .ice_col, .m = at(-lay.col_x, 0, z) },
        Item{ .file = "column", .mat = .ice_col, .m = at(lay.col_x, 0, z) },
        Item{ .file = "rib", .mat = .ice_col, .m = at(0, 0, z) },
    };
    // 側壁の付け柱: ベイの継ぎ目を隠し、壁に縦のリズムを作る(柱を細く縮めて半ば埋める)
    for (lay.col_z) |z| for ([_]f32{ -1, 1 }) |sx| {
        r = r ++ .{Item{ .file = "column", .mat = .ice_col, .m = .{ .{ 0.46, 0, 0, sx * (lay.hall_x - 1) }, .{ 0, 1, 0, 0 }, .{ 0, 0, 0.46, z } } }};
    };
    // 奥の壁までの最後の1間は 250cm。アーチを縮めて、壁に半ば埋まった付け柱で受ける
    for (lay.col_z, 0..) |z, i| for ([_]f32{ -1, 1 }) |sx| {
        const w: f32 = if (i + 1 == lay.col_z.len) 222 else lay.bay;
        r = r ++ .{Item{ .file = "arcade", .mat = .ice_col, .m = .{ .{ 1, 0, 0, sx * lay.col_x }, .{ 0, 1, 0, 0 }, .{ 0, 0, w / lay.bay, z - w / 2 } } }};
    };
    r = r ++ .{
        Item{ .file = "column", .mat = .ice_col, .m = at(-lay.col_x, 0, lay.col_z[lay.col_z.len - 1] - 222) },
        Item{ .file = "column", .mat = .ice_col, .m = at(lay.col_x, 0, lay.col_z[lay.col_z.len - 1] - 222) },
        Item{ .file = "rib", .mat = .ice_col, .m = at(0, 0, lay.col_z[lay.col_z.len - 1] - 222) },
    };
    break :blk r;
};
/// 奥窓の氷煉瓦。アーチに掛かる分だけをコンパイラが数えて並べる
const bricks = blk: {
    @setEvalBranchQuota(10_000_000);
    var r: []const Item = &.{};
    var j: usize = 0;
    while (j < 32) : (j += 1) {
        const y = lay.apse.sill + (@as(f32, @floatFromInt(j)) + 0.5) * 23.6;
        const odd: f32 = if (j % 2 == 0) 0 else 0.5;
        var i: i32 = -7;
        while (i <= 7) : (i += 1) {
            const x = (@as(f32, @floatFromInt(i)) + odd) * 51.6;
            const xi = @max(@abs(x) - 26, 0);
            const cc = xi + lay.apse.r - lay.apse.half;
            const dy = @max(y - 12 - lay.apse.spring, 0);
            if (xi > lay.apse.half + 6 or (dy > 0 and cc * cc + dy * dy > (lay.apse.r + 8) * (lay.apse.r + 8))) continue;
            const h = vm.rnd01(f32, vm.hash(f32, @bitCast(i * 71 + @as(i32, @intCast(j)) * 1931)));
            r = r ++ .{Item{ .file = "brick", .mat = .brick, .m = at(x, y, lay.window_z - 3 + 2.5 * (h - 0.5)), .seed = h }};
        }
    }
    break :blk r;
};
pub const items: []const Item = &(person ++ costume ++ hair_flowers ++ plants ++ chandelier[0..chandelier.len].* ++ falling[0..falling.len].* ++ sculptures ++ shell[0..shell.len].* ++ bricks[0..bricks.len].*);
