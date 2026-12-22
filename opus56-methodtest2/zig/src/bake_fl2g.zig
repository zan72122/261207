const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const obj = @import("bake/obj.zig");
const a = @import("ct/flora.zig");
pub fn main(init: std.process.Init.Minimal) !void {
    try obj.grids(init, .{ a.Stem(a.specs[2]), a.Leaves(a.specs[2]) });
}
