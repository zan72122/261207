//! 焼き上がりデータの在りか。最終版は @embedFile で実行ファイルに同梱、開発中はファイルを mmap。
const std = @import("std");
const opt = @import("opt");
const world = @import("ct/world.zig");
const blob = @import("rt/blob.zig");
const sc = @import("rt/scene.zig");
const mats = @import("rt/mats.zig");
const v = @import("rt/v.zig");
const sys = @import("base/sys.zig");

const names = blk: {
    @setEvalBranchQuota(100_000_000);
    var n: usize = 0;
    var list: [128][]const u8 = undefined;
    for (world.items) |it| {
        for (list[0..n]) |q| {
            if (std.mem.eql(u8, q, it.file)) break;
        } else {
            list[n] = it.file;
            n += 1;
        }
    }
    const r = list[0..n].*;
    break :blk r;
};
fn Aligned(comptime name: []const u8) type {
    return struct {
        const data align(64) = @embedFile(name).*;
    };
}
pub fn load(gpa: std.mem.Allocator, out: *std.ArrayList(sc.Inst)) !void {
    const bl = try gpa.alloc(blob.Blas, names.len);
    var ok: [names.len]bool = @splat(false);
    if (comptime opt.embed) {
        inline for (names, 0..) |n, i| {
            bl[i] = .from(&Aligned(n).data);
            ok[i] = true;
        }
    } else {
        for (names, 0..) |n, i| {
            var pb: [256]u8 = undefined;
            const path = try std.fmt.bufPrint(&pb, "zig-out/bake/{s}.bin", .{n});
            const mm = sys.mapFile(path) catch {
                sys.print("  (未焼成: {s})\n", .{n});
                continue;
            };
            bl[i] = .from(mm);
            ok[i] = true;
        }
    }
    for (world.items) |it| {
        const k = for (names, 0..) |n, i| {
            if (std.mem.eql(u8, n, it.file)) break i;
        } else unreachable;
        if (!ok[k]) continue;
        const m: v.M34 = .{ .m = it.m };
        try out.append(gpa, .{
            .blas = &bl[k],
            .fwd = m,
            .inv = m.inverse(),
            .mat = it.mat,
            .ident = std.meta.eql(it.m, world.id),
            .transp = mats.transparent(it.mat),
            .seed = it.seed,
            .tint = it.tint,
        });
    }
}
