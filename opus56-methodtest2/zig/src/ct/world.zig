//! 場面の一覧(どの焼き上がり形状を、どの材質・どの姿勢で置くか)
const std = @import("std");
const pose = @import("pose.zig");
const lay = @import("layout.zig");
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
pub const items = [_]Item{
    .{ .file = "head", .mat = .skin, .m = pm },
    .{ .file = "body", .mat = .skin, .m = pm },
    .{ .file = "eyes", .mat = .eye, .m = pm },
    .{ .file = "cornea", .mat = .cornea, .m = pm },
    .{ .file = "lash", .mat = .lash, .m = pm },
    .{ .file = "brow", .mat = .brow, .m = pm },
    .{ .file = "hair", .mat = .hair, .m = pm },
};
