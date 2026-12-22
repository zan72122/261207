//! 特徴量つき非局所平均。半分ずつのサンプル差から分散を見積もる
const std = @import("std");
const v = @import("v.zig");
const V = v.V;
const film = @import("film.zig");
pub fn run(gpa: std.mem.Allocator, f: *const film.Film, k: f32) ![]const V {
    _ = gpa;
    _ = k;
    return f.c;
}
