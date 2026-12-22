//! カメラ(comptime 定義)
pub const Cam = struct { name: []const u8, eye: [3]f32, at: [3]f32, fov: f32, aspect: f32, aper: f32 = 0, ev: f32 = 0 };
const pose = @import("pose.zig");
fn hp(comptime d: [3]f32) [3]f32 {
    @setEvalBranchQuota(100000);
    return pose.worldOf(pose.add(pose.head_o, pose.toWorld(pose.head, d)));
}
pub const cams = [_]Cam{
    .{ .name = "hall", .eye = .{ 58, 168, 760 }, .at = .{ -24, 176, -60 }, .fov = 38, .aspect = 1.6, .ev = 0 },
    .{ .name = "portrait", .eye = hp(.{ 38, 1.5, 78 }), .at = hp(.{ -1.5, -7.0, 3 }), .fov = 28, .aspect = 0.8, .aper = 0.28, .ev = 0 },
    .{ .name = "meet", .eye = .{ -12, 138, 420 }, .at = .{ -4, 141, 12 }, .fov = 19.5, .aspect = 1.5, .aper = 0.35, .ev = 0 },
    // 検査用
    .{ .name = "front", .eye = hp(.{ 0, -1, 90 }), .at = hp(.{ 0, -1, 0 }), .fov = 17, .aspect = 0.8 },
    .{ .name = "side", .eye = hp(.{ 90, -1, 2 }), .at = hp(.{ 0, -1, 2 }), .fov = 17, .aspect = 0.8 },
    .{ .name = "tq", .eye = hp(.{ 55, 0, 72 }), .at = hp(.{ 0, -1, 2 }), .fov = 17, .aspect = 0.8 },
    .{ .name = "tqr", .eye = hp(.{ -55, 0, 72 }), .at = hp(.{ 0, -1, 2 }), .fov = 17, .aspect = 0.8 },
    .{ .name = "hside", .eye = hp(.{ 170, 0, 40 }), .at = hp(.{ 0, -18, -3 }), .fov = 26, .aspect = 0.7 },
    .{ .name = "hback", .eye = hp(.{ 60, 10, -170 }), .at = hp(.{ 0, -18, -3 }), .fov = 26, .aspect = 0.7 },
    .{ .name = "hfront", .eye = hp(.{ 30, 0, 170 }), .at = hp(.{ 0, -14, -3 }), .fov = 26, .aspect = 0.7 },
    .{ .name = "eye", .eye = hp(.{ 12, 1, 60 }), .at = hp(.{ 3.1, 0.2, 7 }), .fov = 7, .aspect = 1.5 },
    .{ .name = "cap", .eye = .{ 58, 168, 760 }, .at = .{ -372, 470, -150 }, .fov = 12, .aspect = 1.0 },
    .{ .name = "unihead", .eye = .{ -10, 165, 190 }, .at = .{ -62, 147, 30 }, .fov = 24, .aspect = 1.4 },
    .{ .name = "face", .eye = hp(.{ 38, 1.5, 78 }), .at = hp(.{ 1.0, -2.2, 6 }), .fov = 12.5, .aspect = 0.9 },
    .{ .name = "chin", .eye = hp(.{ 30, -14, 60 }), .at = hp(.{ 0, -9, 6 }), .fov = 10, .aspect = 1.4 },
    .{ .name = "mouth", .eye = hp(.{ 12, -4, 60 }), .at = hp(.{ 0, -5, 8 }), .fov = 9, .aspect = 1.2 },
    .{ .name = "body", .eye = .{ 0, 140, 330 }, .at = .{ 10, 92, 0 }, .fov = 34, .aspect = 0.8 },
    .{ .name = "dress", .eye = .{ -10, 130, 420 }, .at = .{ 22, 88, 0 }, .fov = 29, .aspect = 0.85 },
    .{ .name = "flowers", .eye = .{ 20, 60, 330 }, .at = .{ -40, 12, 120 }, .fov = 34, .aspect = 1.5 },
    .{ .name = "lamp", .eye = .{ 60, 330, 160 }, .at = .{ 0, 452, -300 }, .fov = 30, .aspect = 1.3 },
    .{ .name = "swan", .eye = .{ 150, 150, 250 }, .at = .{ 232, 118, -66 }, .fov = 26, .aspect = 1.0 },
    .{ .name = "uni", .eye = .{ -60, 175, 330 }, .at = .{ -150, 125, 10 }, .fov = 34, .aspect = 1.4 },
    .{ .name = "touch", .eye = .{ 26, 152, 210 }, .at = .{ -28, 138, 24 }, .fov = 20, .aspect = 1.4 },
    .{ .name = "hand", .eye = .{ -70, 175, 110 }, .at = .{ -28, 138, 24 }, .fov = 20, .aspect = 1.3 },
};
