const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const blob = @import("rt/blob.zig");
const com = @import("bake/common.zig");
const e = @import("ct/eyes.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    var m: blob.Mesh = .{};
    const gpa = std.heap.smp_allocator;
    try com.addGrid(gpa, &m, e.Cornea(1), false);
    try com.addGrid(gpa, &m, e.Cornea(-1), true);
    try m.save(gpa, com.outPath(init));
}
