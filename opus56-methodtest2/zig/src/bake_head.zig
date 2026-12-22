const std = @import("std");
pub const panic = std.debug.no_panic;
pub const std_options: std.Options = .{ .enable_segfault_handler = false };
const body = @import("ct/body.zig");
const blob = @import("rt/blob.zig");
const poly = @import("bake/poly.zig");
const com = @import("bake/common.zig");
const opt = @import("opt");
const vm = @import("base/vm.zig");
const S = struct {
    pub fn f(comptime T: type, p: vm.P3(T)) T {
        return body.skinHead(T, p);
    }
};
pub fn main(init: std.process.Init.Minimal) !void {
    var m: blob.Mesh = .{};
    const gpa = std.heap.smp_allocator;
    try poly.build(gpa, S, .{ .lo = .{ -11, 141.6, -11.5 }, .hi = .{ 11, 172, 14.5 }, .h = opt.h_face, .lip = 1.8, .open = "y-" }, &m);
    try m.save(gpa, com.outPath(init));
}
