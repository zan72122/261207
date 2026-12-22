//! 汎用: 陰関数1つを焼く
const std = @import("std");
const blob = @import("../rt/blob.zig");
const poly = @import("poly.zig");
const com = @import("common.zig");
const vm = @import("../base/vm.zig");
pub fn sdf(init: std.process.Init.Minimal, comptime f0: anytype, reg: poly.Region, comptime attr: anytype) !void {
    const S = struct {
        pub fn f(comptime T: type, p: vm.P3(T)) T {
            return f0(T, p);
        }
    };
    var m: blob.Mesh = .{};
    const gpa = std.heap.smp_allocator;
    try poly.build(gpa, S, reg, &m);
    if (@TypeOf(attr) != void) {
        try m.attr.resize(gpa, m.pos.items.len);
        for (m.attr.items, m.pos.items) |*a, p| a.* = .{ attr(f32, .{ .x = p[0], .y = p[1], .z = p[2] }), 0 };
    }
    try m.save(gpa, com.outPath(init));
}
pub fn grids(init: std.process.Init.Minimal, comptime list: anytype) !void {
    var m: blob.Mesh = .{};
    const gpa = std.heap.smp_allocator;
    inline for (list) |S| try com.addGrid(gpa, &m, S, if (@hasDecl(S, "flip")) S.flip else false);
    try m.save(gpa, com.outPath(init));
}
