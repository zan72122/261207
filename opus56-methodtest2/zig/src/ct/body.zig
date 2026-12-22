//! 首・肩・腕・手。プリンセス局所座標(cm)
const vm = @import("../base/vm.zig");
const sd = @import("sdf.zig");
const pose = @import("pose.zig");
const face = @import("face.zig");
const sp = vm.sp;
const V3 = pose.V3;

pub const cut_y: f32 = 143.8; // 頭メッシュと胴メッシュの担当境界(両方 1.5cm 余分に作る)

pub fn toHead(comptime T: type, p: vm.P3(T)) vm.P3(T) {
    return face.warp(T, p.subc(pose.head_o).toLocal(pose.head));
}
fn hw(comptime h: V3) V3 {
    return comptime blk: {
        @setEvalBranchQuota(10000);
        break :blk pose.add(pose.head_o, pose.toWorld(pose.head, h));
    };
}
fn mirror(comptime a: V3) V3 {
    return .{ -a[0], a[1], a[2] };
}

fn neck(comptime T: type, p: vm.P3(T)) T {
    const top = comptime hw(.{ 0, -3.5, -2.2 });
    var d = sd.cone(T, p, .{ 0, 138, -3.6 }, top, 4.65, 4.15);
    // 胸鎖乳突筋(耳の後ろ→胸骨)
    const l = sd.cone(T, p, comptime hw(.{ 5.4, -4.6, -2.6 }), .{ 1.5, 140.6, 1.6 }, 1.25, 0.75);
    const r = sd.cone(T, p, comptime hw(.{ -5.4, -4.6, -2.6 }), .{ -1.5, 140.6, 1.6 }, 1.25, 0.75);
    d = vm.smin(d, @min(l, r), 1.5);
    return d;
}
/// 胴の断面(ドレスの身頃もこの関数から作る)。y→半幅・前・後
pub const tw: []const [2]f32 = &.{ .{ 86, 17.2 }, .{ 97, 16.9 }, .{ 104, 13.2 }, .{ 109, 11.7 }, .{ 114, 12.2 }, .{ 122, 13.9 }, .{ 129, 14.6 }, .{ 134, 14.2 }, .{ 138, 12.5 } };
pub const tf: []const [2]f32 = &.{ .{ 86, 10.5 }, .{ 97, 10.4 }, .{ 104, 9.6 }, .{ 109, 9.0 }, .{ 114, 9.6 }, .{ 119, 11.4 }, .{ 124, 12.6 }, .{ 129, 10.8 }, .{ 134, 7.6 }, .{ 138, 4.8 } };
pub const tb: []const [2]f32 = &.{ .{ 86, 12.4 }, .{ 97, 11.6 }, .{ 104, 8.2 }, .{ 109, 7.6 }, .{ 118, 8.8 }, .{ 128, 9.6 }, .{ 134, 9.2 }, .{ 138, 8.0 } };
fn torso(comptime T: type, p: vm.P3(T)) T {
    const y = vm.clamp(p.y, 86, 138);
    const w = vm.curve1(tw, y);
    const f = vm.curve1(tf, y);
    const b = vm.curve1(tb, y);
    const rz = vm.sel(p.z > sp(T, 0), f, b);
    const a = p.x / w;
    const c = p.z / rz;
    const r = @sqrt(a * a + c * c);
    const l = @sqrt(p.x * p.x + p.z * p.z);
    const rad = l / @max(r, sp(T, 1e-3));
    const over = @abs(p.y - y);
    const d = (l - rad) * sp(T, 0.92);
    return vm.sel(over > sp(T, 0), @sqrt(@max(d, sp(T, 0)) * @max(d, sp(T, 0)) + over * over) + @min(d, sp(T, 0)) * sp(T, 0), d);
}
fn shoulders(comptime T: type, p: vm.P3(T)) T {
    const q = vm.P3(T).init(@abs(p.x), p.y, p.z);
    // 僧帽筋〜三角筋
    var d = sd.cone(T, q, .{ 2.5, 142.2, -4.4 }, .{ 11.5, 137.8, -3.4 }, 3.3, 2.7);
    d = vm.smin(d, sd.ellipsoid(T, q.subc(.{ 14.6, 135.6, -2.2 }), .{ 4.2, 4.6, 4.4 }), 3.0);
    // 鎖骨
    d = vm.smin(d, sd.cone(T, q, .{ 1.6, 139.6, 3.0 }, .{ 12.6, 139.4, 0.2 }, 0.62, 0.55), 1.7);
    // 胸の上部をなだらかに
    d = vm.smin(d, sd.ellipsoid(T, q.subc(.{ 5.5, 131.0, 1.0 }), .{ 7.6, 7.0, 7.2 }), 3.0);
    return d;
}
fn Tube(comptime n: usize) type {
    return struct { p: [n]V3, r: [n]f32 };
}
fn chaikin(comptime t: anytype) Tube(2 * t.p.len - 2) {
    @setEvalBranchQuota(100000);
    const n = t.p.len;
    var o: Tube(2 * n - 2) = undefined;
    o.p[0] = t.p[0];
    o.r[0] = t.r[0];
    o.p[2 * n - 3] = t.p[n - 1];
    o.r[2 * n - 3] = t.r[n - 1];
    var k: usize = 1;
    for (0..n - 1) |i| {
        if (i > 0) {
            o.p[k] = pose.mixp(t.p[i], t.p[i + 1], 0.25);
            o.r[k] = t.r[i] * 0.75 + t.r[i + 1] * 0.25;
            k += 1;
        }
        if (i < n - 2) {
            o.p[k] = pose.mixp(t.p[i], t.p[i + 1], 0.75);
            o.r[k] = t.r[i] * 0.25 + t.r[i + 1] * 0.75;
            k += 1;
        }
    }
    return o;
}
/// 腕: 肩→肘→手首を1本の管として通す。角は折れ点を3つに割って丸め、太さは滑らかな1本の曲線で決める
/// (円柱どうしを大きな半径で継ぐと、継ぎ目が太って肘がこぶになる)
fn arm(comptime T: type, p: vm.P3(T), comptime a: pose.Arm) T {
    const pts = comptime blk: {
        @setEvalBranchQuota(100000);
        const dir1 = pose.norm(pose.sub(a.el, a.sh));
        const dir2 = pose.norm(pose.sub(a.wr, a.el));
        const in = pose.norm(pose.sub(dir2, dir1)); // 曲がりの内側
        const ax = dir2;
        const out = pose.norm(pose.sub(a.hand[1], pose.scl(ax, pose.dot(a.hand[1], ax))));
        break :blk [_]V3{
            a.sh,
            pose.mixp(a.sh, a.el, 0.30),
            pose.mixp(a.sh, a.el, 0.62),
            pose.sub(a.el, pose.scl(dir1, 3.4)),
            pose.add(a.el, pose.scl(in, 0.75)),
            pose.add(a.el, pose.scl(dir2, 3.4)),
            pose.add(pose.mixp(a.el, a.wr, 0.32), pose.scl(out, 0.20)),
            pose.mixp(a.el, a.wr, 0.58),
            pose.mixp(a.el, a.wr, 0.80),
            a.wr,
        };
    };
    const rad = [_]f32{ 3.70, 3.50, 3.02, 2.56, 2.40, 2.46, 2.50, 2.22, 1.92, 1.74 };
    // 角切りを2回かけて折れ線を B スプラインに近づけ、細かい管を単純な最小値で継ぐ。
    // (滑らか結合で継ぐと折れ点ごとに少しずつ太り、輪郭が波打つ)
    const c = comptime chaikin(chaikin(Tube(pts.len){ .p = pts, .r = rad }));
    var d = sd.cone(T, p, c.p[0], c.p[1], c.r[0], c.r[1]);
    inline for (1..c.p.len - 1) |i| d = @min(d, sd.cone(T, p, c.p[i], c.p[i + 1], c.r[i], c.r[i + 1]));
    // 肘頭: 皮膚の下にわずかに触れる骨の角
    const back = comptime pose.norm(pose.sub(a.el, pose.scl(pose.add(a.sh, a.wr), 0.5)));
    return vm.smin(d, sd.ellipsoid(T, p.subc(comptime pose.add(a.el, pose.scl(back, 0.40))), .{ 1.1, 1.1, 1.1 }), 1.6);
}

// ---- 手 ----
pub const Finger = struct { base: V3, spread: f32, flex: [3]f32, len: [3]f32, r: [4]f32 };
const FK = struct { p: [4]V3, dir: [3]V3, up: [3]V3 };
fn fk(comptime f: Finger) FK {
    return comptime blk: {
        @setEvalBranchQuota(100000);
        var r: FK = undefined;
        r.p[0] = f.base;
        var ang: f32 = 0;
        const k = 3.14159265 / 180.0;
        for (0..3) |i| {
            ang += f.flex[i] * k;
            const cs = vm.cos(f.spread * k);
            const sn = vm.sin(f.spread * k);
            const dir: V3 = .{ sn * vm.cos(ang), -vm.sin(ang), cs * vm.cos(ang) };
            r.dir[i] = dir;
            r.up[i] = .{ sn * vm.sin(ang), vm.cos(ang), cs * vm.sin(ang) };
            r.p[i + 1] = pose.add(r.p[i], pose.scl(dir, f.len[i]));
        }
        break :blk r;
    };
}
/// 指先の中心(検査用)
pub fn fkPub(comptime f: Finger) V3 {
    const k = fk(f);
    return pose.sub(k.p[3], pose.scl(k.dir[2], f.r[3]));
}
fn finger(b: V3, s: f32, fl: [3]f32, l: f32, r: f32) Finger {
    return .{ .base = b, .spread = s, .flex = fl, .len = .{ l * 0.50, l * 0.29, l * 0.21 }, .r = .{ r, r * 0.90, r * 0.82, r * 0.70 } };
}
/// 触れる右手: 指先をそっと伸ばす
pub const hand_r = [4]Finger{
    finger(.{ 2.45, 0.05, 8.3 }, 5, .{ 20, 18, 9 }, 8.0, 0.74),
    finger(.{ 0.78, 0.20, 8.7 }, 1, .{ 13, 16, 8 }, 8.8, 0.76),
    finger(.{ -0.92, 0.10, 8.3 }, -4, .{ 9, 11, 6 }, 8.2, 0.72),
    finger(.{ -2.38, -0.15, 7.5 }, -10, .{ 12, 18, 9 }, 6.6, 0.62),
};
pub const thumb_r = [4]V3{ .{ 2.0, -0.9, 1.8 }, .{ 4.1, -2.0, 4.7 }, .{ 4.9, -2.9, 7.6 }, .{ 5.0, -3.5, 9.9 } };
/// 左手: 力を抜いてゆるく曲げる
pub const hand_l = [4]Finger{
    finger(.{ 2.45, 0.05, 8.3 }, 6, .{ 10, 20, 12 }, 8.0, 0.74),
    finger(.{ 0.78, 0.20, 8.7 }, 1, .{ 20, 26, 14 }, 8.8, 0.76),
    finger(.{ -0.92, 0.10, 8.3 }, -4, .{ 28, 30, 16 }, 8.2, 0.72),
    finger(.{ -2.38, -0.15, 7.5 }, -9, .{ 32, 30, 18 }, 6.6, 0.62),
};
pub const thumb_l = [4]V3{ .{ 2.0, -0.9, 1.8 }, .{ 4.2, -1.9, 4.5 }, .{ 5.0, -2.9, 7.3 }, .{ 5.0, -3.8, 9.5 } };

/// q は手局所(親指側が +x になるよう左手は鏡映して渡す)。y=手の甲、z=指先
fn hand(comptime T: type, q: vm.P3(T), comptime fs: [4]Finger, comptime th: [4]V3) T {
    // 中手骨の束
    var d = sd.cone(T, q, .{ 0.5, 0, -1.0 }, .{ 0.4, 0, 1.0 }, 1.88, 1.85);
    // 手首は横長: 厚みを削る
    inline for (fs) |f| {
        const root = V3{ f.base[0] * 0.55, f.base[1] - 0.15, 1.2 };
        d = vm.smin(d, sd.cone(T, q, root, .{ f.base[0], f.base[1] - 0.25, f.base[2] - 0.2 }, 1.15, 0.98), 0.9);
    }
    // 母指球・小指球
    d = vm.smin(d, sd.ellipsoid(T, q.subc(.{ 1.9, -1.0, 3.6 }), .{ 1.35, 1.0, 2.5 }), 0.9);
    d = vm.smin(d, sd.ellipsoid(T, q.subc(.{ -1.7, -0.9, 3.8 }), .{ 1.0, 0.9, 2.7 }), 0.8);
    var fd = sp(T, 1e3);
    inline for (fs) |f| {
        const k = comptime fk(f);
        var e = sd.cone(T, q, k.p[0], k.p[1], f.r[0], f.r[1]);
        e = vm.smin(e, sd.cone(T, q, k.p[1], k.p[2], f.r[1], f.r[2]), 0.15);
        e = vm.smin(e, sd.cone(T, q, k.p[2], comptime pose.sub(k.p[3], pose.scl(k.dir[2], f.r[3])), f.r[2], f.r[3]), 0.12);
        // 関節のふくらみ
        e = vm.smin(e, sd.sphere(T, q, comptime pose.add(k.p[1], pose.scl(k.up[0], 0.10)), f.r[1] * 1.03), 0.25);
        e = vm.smin(e, sd.sphere(T, q, comptime pose.add(k.p[2], pose.scl(k.up[1], 0.06)), f.r[2] * 1.02), 0.2);
        fd = @min(fd, e);
    }
    d = vm.smin(d, fd, 0.75);
    var t = sd.cone(T, q, th[0], th[1], 1.25, 0.98);
    t = vm.smin(t, sd.cone(T, q, th[1], th[2], 0.92, 0.82), 0.35);
    t = vm.smin(t, sd.cone(T, q, th[2], th[3], 0.80, 0.62), 0.2);
    d = vm.smin(d, t, 0.85);
    // 爪
    d = @min(d, nails(T, q, fs, th));
    return d;
}
fn nailFrame(comptime tip: V3, comptime dir: V3, comptime up: V3, comptime r: f32) struct { c: V3, m: pose.M3 } {
    return comptime blk: {
        const z = pose.norm(dir);
        const x = pose.norm(pose.cross(up, z));
        const y = pose.cross(z, x);
        break :blk .{ .c = pose.add(pose.sub(tip, pose.scl(z, r * 0.62)), pose.scl(y, r * 0.60)), .m = .{ x, y, z } };
    };
}
pub fn nails(comptime T: type, q: vm.P3(T), comptime fs: [4]Finger, comptime th: [4]V3) T {
    @setEvalBranchQuota(100000);
    var d = sp(T, 1e3);
    inline for (fs) |f| {
        const k = comptime fk(f);
        const n = comptime nailFrame(k.p[3], k.dir[2], k.up[2], f.r[3]);
        d = @min(d, sd.ellipsoidAt(T, q, n.c, n.m, .{ f.r[3] * 0.72, f.r[3] * 0.44, f.r[3] * 1.12 }));
    }
    const n = comptime nailFrame(pose.add(th[3], pose.scl(pose.norm(pose.sub(th[3], th[2])), 0.62)), pose.sub(th[3], th[2]), .{ 0.75, 0.65, 0.1 }, 0.62);
    d = @min(d, sd.ellipsoidAt(T, q, n.c, n.m, .{ 0.50, 0.30, 0.78 }));
    return d;
}
pub fn handLocalR(comptime T: type, p: vm.P3(T)) vm.P3(T) {
    return p.subc(pose.arm_r.wr).toLocal(pose.arm_r.hand);
}
pub fn handLocalL(comptime T: type, p: vm.P3(T)) vm.P3(T) {
    const q = p.subc(pose.arm_l.wr).toLocal(pose.arm_l.hand);
    return vm.P3(T).init(-q.x, q.y, q.z);
}
pub fn trunk(comptime T: type, p: vm.P3(T)) T {
    const d = vm.smin(face.skin(T, toHead(T, p)), neck(T, p), 1.7);
    const b = vm.smin(torso(T, p), shoulders(T, p), 2.6);
    return vm.smin(d, b, 2.8);
}
/// 衣装を沿わせるための腕なしの胴
pub fn bust(comptime T: type, p: vm.P3(T)) T {
    return vm.smin(torso(T, p), shoulders(T, p), 2.6);
}
pub fn bustNeck(comptime T: type, p: vm.P3(T)) T {
    return vm.smin(neck(T, p), bust(T, p), 2.8);
}
pub fn skinHead(comptime T: type, p: vm.P3(T)) T {
    return @max(trunk(T, p), sp(T, cut_y - 1.5) - p.y);
}
pub fn skinBody(comptime T: type, p: vm.P3(T)) T {
    var d = trunk(T, p); // 境界で頭側と同じ関数 = 継ぎ目の形が一致
    var b = vm.smin(arm(T, p, pose.arm_r), hand(T, handLocalR(T, p), hand_r, thumb_r), 2.0);
    d = vm.smin(d, b, 2.2);
    b = vm.smin(arm(T, p, pose.arm_l), hand(T, handLocalL(T, p), hand_l, thumb_l), 2.0);
    d = vm.smin(d, b, 2.2);
    return @max(d, p.y - sp(T, cut_y + 1.5));
}
