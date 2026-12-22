//! 最小の OS 層(Linux システムコール直呼び)。
//! std.process.Init / std.Io を通すと ReleaseFast のリンク対象が膨らみ、空の main でも約 22 秒かかる(実測)。
//! これに替えると約 1 秒台になり、反復速度が変わる。
const std = @import("std");
const linux = std.os.linux;

pub fn print(comptime fmt: []const u8, args: anytype) void {
    var b: [1024]u8 = undefined;
    const s = std.fmt.bufPrint(&b, fmt, args) catch return;
    _ = linux.write(2, s.ptr, s.len);
}
pub fn ms() i64 {
    var t: linux.timespec = undefined;
    _ = linux.clock_gettime(.MONOTONIC, &t);
    return @as(i64, @intCast(t.sec)) * 1000 + @divTrunc(@as(i64, @intCast(t.nsec)), 1_000_000);
}
fn chk(r: usize) !usize {
    return if (linux.errno(r) == .SUCCESS) r else error.Sys;
}
pub const File = struct {
    fd: i32,
    pub fn create(path: []const u8) !File {
        var b: [1024]u8 = undefined;
        if (path.len >= b.len) return error.NameTooLong;
        @memcpy(b[0..path.len], path);
        b[path.len] = 0;
        const z: [*:0]const u8 = @ptrCast(&b);
        return .{ .fd = @intCast(try chk(linux.open(z, .{ .ACCMODE = .WRONLY, .CREAT = true, .TRUNC = true }, 0o644))) };
    }
    pub fn writeAt(f: File, data: []const u8, off: u64) !void {
        var i: usize = 0;
        while (i < data.len) i += try chk(linux.pwrite(f.fd, data.ptr + i, @min(data.len - i, 1 << 30), @intCast(off + i)));
    }
    pub fn setLen(f: File, n: u64) !void {
        _ = try chk(linux.ftruncate(f.fd, @intCast(n)));
    }
    pub fn close(f: File) void {
        _ = linux.close(f.fd);
    }
};
pub fn mapFile(path: []const u8) ![]align(4096) const u8 {
    var b: [1024]u8 = undefined;
    if (path.len >= b.len) return error.NameTooLong;
        @memcpy(b[0..path.len], path);
        b[path.len] = 0;
        const z: [*:0]const u8 = @ptrCast(&b);
    const fd: i32 = @intCast(try chk(linux.open(z, .{ .ACCMODE = .RDONLY }, 0)));
    defer _ = linux.close(fd);
    const n = try chk(linux.lseek(fd, 0, linux.SEEK.END));
    const p = try chk(linux.mmap(null, n, .{ .READ = true }, .{ .TYPE = .PRIVATE, .POPULATE = true }, fd, 0));
    return @as([*]align(4096) const u8, @ptrFromInt(p))[0..n];
}
