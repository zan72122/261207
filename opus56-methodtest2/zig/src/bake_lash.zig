//! まつ毛と眉。根元の配置は comptime 表、皮膚への着地だけ陰関数に射影する
const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const blob = @import("rt/blob.zig");
const com = @import("bake/common.zig");
const vm = @import("base/vm.zig");
const lash = @import("ct/lash.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    const gpa = std.heap.smp_allocator;
    var c: blob.Curves = .{};
    try lash.lashes(gpa, &c);
    try c.save(gpa, com.outPath(init));
}
