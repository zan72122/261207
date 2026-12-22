//! 氷の彫刻: 伏せたユニコーン(原画 benchmark_unicorn の姿勢)、台座、白鳥。世界座標 cm
const std = @import("std");
const vm = @import("../base/vm.zig");
const sd = @import("sdf.zig");
const pose = @import("pose.zig");
const lay = @import("layout.zig");
const sp = vm.sp;
const V3 = pose.V3;

/// 折れ線を太さつきカプセルでつなぐ(点: x,y,z,r)
fn chain(comptime T: type, p: vm.P3(T), comptime q: []const [4]f32, comptime k: f32) T {
    var d = sp(T, 1e4);
    inline for (0..q.len - 1) |i| {
        const e = sd.cone(T, p, .{ q[i][0], q[i][1], q[i][2] }, .{ q[i + 1][0], q[i + 1][1], q[i + 1][2] }, q[i][3], q[i + 1][3]);
        d = if (i == 0) e else vm.smin(d, e, k);
    }
    return d;
}
/// comptime で Catmull–Rom を細分した鎖を作る
fn spline(comptime q: []const [4]f32, comptime sub: usize) [(q.len - 1) * sub + 1][4]f32 {
    @setEvalBranchQuota(100000);
    var r: [(q.len - 1) * sub + 1][4]f32 = undefined;
    for (0..q.len - 1) |i| {
        const p1 = q[i];
        const p2 = q[i + 1];
        const p0 = if (i > 0) q[i - 1] else p1;
        const p3 = if (i + 2 < q.len) q[i + 2] else p2;
        for (0..sub) |j| {
            const t = @as(f32, @floatFromInt(j)) / @as(f32, @floatFromInt(sub));
            for (0..4) |a| {
                r[i * sub + j][a] = 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t);
            }
        }
    }
    r[r.len - 1] = q[q.len - 1];
    return r;
}

// ---------------- ユニコーン ----------------
// 頭の局所軸: z=鼻先方向, y=額側, x=横
pub const poll = V3{ -60.9, 161.0, 32 };
pub const muzzle = V3{ -26.4, 133.6, 27.5 };
const hm: pose.M3 = blk: {
    @setEvalBranchQuota(100000);
    break :blk pose.look(pose.sub(muzzle, poll), .{ 0.55, 0.8, 0.05 });
};
const crest = [_][4]f32{ .{ -65, 160, 32, 6.3 }, .{ -80.5, 164, 30, 7.2 }, .{ -99, 159, 24, 8.4 }, .{ -115, 148, 17, 9.5 }, .{ -130, 134, 10, 10 } };
const throat = [_][4]f32{ .{ -68, 150.5, 32, 6.6 }, .{ -83, 144, 29, 8.3 }, .{ -98, 134, 25, 11 }, .{ -112, 122, 19, 14 }, .{ -120, 112, 12, 17 } };
const back_l = [_][4]f32{ .{ -124, 113, 10, 19 }, .{ -150, 112, 0, 20.5 }, .{ -178, 111, -12, 20 }, .{ -204, 111, -23, 20.5 } };
const fore_n = [_][4]f32{ .{ -122, 107, 27, 9 }, .{ -110, 101, 36, 7.2 }, .{ -98, 103, 43, 5.4 }, .{ -87, 105, 49, 4.0 }, .{ -82, 104.0, 50.5, 3.6 }, .{ -76, 100.8, 52, 2.75 }, .{ -67.5, 96.8, 54.2, 2.55 }, .{ -64.5, 95.6, 55, 3.3 }, .{ -60, 94.4, 56.2, 2.6 } };
const knee_n = V3{ -85.0, 105.6, 50.2 };
const hoof0 = V3{ -59.6, 94.3, 56.3 };
const hoof1 = V3{ -53.2, 92.6, 58.0 };
const fore_f = [_][4]f32{ .{ -116, 104, -4, 9 }, .{ -104, 97, -8, 6.5 }, .{ -80, 97, -12, 4.8 }, .{ -78, 95, -13, 4.7 }, .{ -92, 91, -17, 3.4 }, .{ -99, 90, -19, 3.8 } };
const hind_n = [_][4]f32{ .{ -200, 107, 0, 16 }, .{ -178, 103, 16, 10 }, .{ -173, 99, 21, 8 }, .{ -196, 95, 24, 5.4 }, .{ -208, 94, 21, 5.2 }, .{ -188, 90, 33, 3.4 }, .{ -181, 89.5, 37, 3.9 } };
const tail = [_][4]f32{ .{ -222, 122, -30, 5.0 }, .{ -234, 118, -26, 6.5 }, .{ -241, 106, -14, 7.2 }, .{ -238, 95, 4, 7.0 }, .{ -226, 91, 22, 5.6 }, .{ -212, 90, 36, 3.2 }, .{ -204, 90, 46, 1.2 } };

const n_lock = 23;
fn lockPts(comptime i: usize) [5][4]f32 {
    @setEvalBranchQuota(1000000);
    const a: f32 = @floatFromInt(i);
    const r1 = vm.rnd01(f32, vm.hash(f32, @intCast(i * 7 + 3)));
    const r2 = vm.rnd01(f32, vm.hash(f32, @intCast(i * 13 + 5)));
    const r3 = vm.rnd01(f32, vm.hash(f32, @intCast(i * 29 + 11)));
    const t = std.math.clamp((a + 0.7 * (r1 - 0.5)) / (n_lock - 1), 0, 1);
    const cs = spline(&crest, 8);
    const c = cs[@intFromFloat(t * (cs.len - 1))];
    // 長さと太さを不揃いに。奇数番は下の層
    const under: f32 = @floatFromInt(i % 2);
    const L = (13.0 + 11.0 * vm.sin(3.1416 * (0.18 + 0.70 * t))) * (0.72 + 0.62 * r2);
    const w = 0.72 + 0.55 * r3;
    const up = c[3] * 0.80;
    const lay_ = 1.0 - 0.09 * under;
    const sw = (r1 - 0.5) * 7.0; // 毛先の流れの向き
    return .{
        .{ c[0] + 1.5, c[1] + up, c[2] + 0.5, 1.7 * w },
        .{ c[0] - 2.5, c[1] + up * 0.80, c[2] + c[3] * 0.78 * lay_, 2.5 * w },
        .{ c[0] - 7.5 + 0.3 * sw, c[1] - L * 0.34, c[2] + c[3] * 1.16 * lay_ + 0.8, 2.3 * w },
        .{ c[0] - 6.0 + 0.9 * sw, c[1] - L * 0.76, c[2] + c[3] * 1.18 * lay_ + 1.8, 1.55 * w },
        .{ c[0] - 12.5 + 1.7 * sw, c[1] - L * 1.16, c[2] + c[3] * 1.06 * lay_ + 2.4, 0.35 },
    };
}
/// 毛筋: 流れに直交する座標で細い溝を刻む
fn strands(comptime T: type, p: vm.P3(T)) T {
    const n = vm.vnoise(T, vm.P3(T).init(p.x * sp(T, 0.10), p.y * sp(T, 0.07), p.z * sp(T, 0.10)), 421);
    const c = p.x * sp(T, 0.92) - p.y * sp(T, 0.36) + p.z * sp(T, 0.25) + vm.sin(p.y * sp(T, 0.23)) * sp(T, 1.6) + n * sp(T, 3.0);
    const a = @abs(vm.sin(c * sp(T, 2.55)));
    const b = @abs(vm.sin(c * sp(T, 1.17) + n * sp(T, 4)));
    return (sp(T, 0.62) - a) * sp(T, 0.27) + (sp(T, 0.62) - b) * sp(T, 0.36);
}
fn mane(comptime T: type, p: vm.P3(T)) T {
    var d = sp(T, 1e4);
    inline for (0..n_lock) |i| {
        const q = comptime spline(&lockPts(i), 2);
        d = vm.smin(d, chain(T, p, &q, 1.0), 0.45);
    }
    // 前髪: 額から頬の後ろへ、目を避けて流す
    inline for (forelock) |k| {
        const q = comptime spline(&k, 4);
        d = vm.smin(d, chain(T, p, &q, 0.7), 0.55);
    }
    return d + strands(T, p);
}
fn skull(comptime T: type, h: vm.P3(T)) T {
    // 頭蓋〜鼻梁〜鼻先
    var d = sd.ellipsoid(T, h.subc(.{ 0, -2.0, 7.5 }), .{ 7.0, 7.6, 10.5 });
    d = vm.smin(d, sd.cone(T, h, .{ 0, -0.8, 12 }, .{ 0, -1.6, 33 }, 5.3, 3.9), 4);
    d = vm.smin(d, sd.ellipsoid(T, h.subc(.{ 0, -3.2, 38.5 }), .{ 4.7, 4.6, 6.0 }), 3.5); // 鼻面
    d = vm.smin(d, sd.ellipsoid(T, h.subc(.{ 2.9, -8.2, 10.5 }), .{ 3.7, 7.4, 8.4 }), 1.6); // 頬(下顎)
    d = vm.smin(d, sd.cone(T, h, .{ 1.2, -9.2, 18 }, .{ 0.8, -7.0, 36 }, 3.0, 2.3), 3.0); // 下顎骨
    d = vm.smin(d, sd.ellipsoid(T, h.subc(.{ 0, -8.0, 40.0 }), .{ 2.7, 2.1, 3.2 }), 1.4); // 下唇
    return d;
}
/// 前髪の束。頭局所の粗い道筋を、comptime に頭骨の陰関数の表面へ吸着させる(浮いた紐にしない)
const forelock: [6][5][4]f32 = blk: {
    @setEvalBranchQuota(50_000_000);
    const raw = [6][5][3]f32{
        .{ .{ -1.5, 7, -1 }, .{ -2.5, 7, 4 }, .{ -4.2, 5, 7.5 }, .{ -5.6, 2.5, 8.0 }, .{ -6.6, -1.0, 7.0 } },
        .{ .{ -0.6, 7, -1 }, .{ -1.4, 7, 5 }, .{ -2.8, 6, 9.5 }, .{ -4.4, 4, 11.4 }, .{ -5.6, 2.2, 12.2 } },
        .{ .{ 0.2, 7, -1 }, .{ -0.6, 7, 5 }, .{ -1.6, 6, 11 }, .{ -2.6, 5, 15.0 }, .{ -3.6, 3.6, 18.0 } },
        .{ .{ 1.5, 7, -1 }, .{ 2.5, 7, 4 }, .{ 4.2, 5, 7.5 }, .{ 5.6, 2.5, 8.0 }, .{ 6.6, -1.0, 7.0 } },
        .{ .{ 0.6, 7, -1 }, .{ 1.4, 7, 5 }, .{ 2.8, 6, 9.5 }, .{ 4.4, 4, 11.4 }, .{ 5.6, 2.2, 12.2 } },
        .{ .{ -0.2, 7, -1 }, .{ 0.6, 7, 5 }, .{ 1.6, 6, 11 }, .{ 2.6, 5, 15.0 }, .{ 3.6, 3.6, 18.0 } },
    };
    const rad = [5]f32{ 1.5, 1.45, 1.25, 0.95, 0.35 };
    var r: [6][5][4]f32 = undefined;
    for (&r, raw) |*o, q| for (o, q, rad) |*u, c, w| {
        var x = c;
        for (0..6) |_| {
            const P = vm.P3(f32);
            const d0 = skull(f32, P.init(@abs(x[0]), x[1], x[2]));
            const e = 0.05;
            const g = pose.norm(.{
                (skull(f32, P.init(@abs(x[0] + e), x[1], x[2])) - d0),
                (skull(f32, P.init(@abs(x[0]), x[1] + e, x[2])) - d0),
                (skull(f32, P.init(@abs(x[0]), x[1], x[2] + e)) - d0),
            });
            x = pose.add(x, pose.scl(g, 0.40 * w - d0));
        }
        const wd = pose.add(poll, pose.toWorld(hm, x));
        u.* = .{ wd[0], wd[1], wd[2], w };
    };
    break :blk r;
};
pub fn uhead(comptime T: type, p: vm.P3(T)) T {
    const h0 = p.subc(poll).toLocal(hm); // z: 0(項) → 44(鼻先)
    const h = vm.P3(T).init(@abs(h0.x), h0.y, h0.z);
    var d = skull(T, h);
    // 顔の稜(頬骨の線)
    d = vm.smin(d, sd.cone(T, h, .{ 5.0, -3.4, 14 }, .{ 3.3, -3.9, 27 }, 1.15, 0.6), 1.0);
    // 眼: くぼみ・まぶた・眼球
    d = vm.smax(d, -sd.ellipsoid(T, h.subc(.{ 7.0, -0.8, 12.0 }), .{ 1.35, 1.7, 2.9 }), 1.2);
    d = vm.smin(d, sd.ellipsoid(T, h.subc(.{ 5.0, -1.0, 12.0 }), .{ 1.45, 1.50, 2.25 }), 0.3);
    // 眉の稜
    d = vm.smin(d, sd.cone(T, h, .{ 5.1, 1.2, 8.8 }, .{ 5.95, 1.55, 12.2 }, 0.75, 0.72), 0.6);
    d = vm.smin(d, sd.cone(T, h, .{ 5.95, 1.55, 12.2 }, .{ 4.9, 0.6, 15.6 }, 0.72, 0.45), 0.6);
    // 鼻孔と口
    d = vm.smax(d, -sd.ellipsoid(T, h.subc(.{ 3.7, -2.5, 41.8 }), .{ 1.2, 1.9, 1.6 }), 0.4);
    d = vm.smin(d, sd.ellipsoid(T, h.subc(.{ 3.3, -1.0, 40.9 }), .{ 1.0, 0.9, 2.4 }), 0.5);
    d = vm.smax(d, -sd.cone(T, h, .{ 0, -6.35, 47 }, .{ 4.9, -5.9, 33 }, 0.55, 0.36), 0.25);
    // 耳
    const em = comptime pose.euler(18, -8, 0);
    const ep = h.subc(.{ 4.2, 6.6, 0.6 }).toLocal(em);
    var ear = sd.ellipsoid(T, ep.subc(.{ 0, 3.6, 0 }), .{ 2.0, 5.6, 1.5 });
    ear = vm.smax(ear, -sd.ellipsoid(T, ep.subc(.{ 0.2, 4.2, 1.5 }), .{ 1.15, 4.3, 1.4 }), 0.3);
    d = vm.smin(d, ear, 0.8);
    // 角: ねじれた溝
    const cm = comptime blk: {
        @setEvalBranchQuota(100000);
        break :blk pose.look(.{ 0, 0.86, 0.42 }, .{ 0, 0, 1 });
    };
    const c = h0.subc(.{ 0, 4.0, 8.5 }).toLocal(cm);
    const t = vm.sat(c.z * sp(T, 1.0 / 42.0));
    const rr = sp(T, 2.35) * (sp(T, 1) - t) + sp(T, 0.32);
    const an = vm.atan2(c.y, c.x);
    const gr = (@abs(vm.sin((an + c.z * sp(T, 0.88)) * sp(T, 0.5))) - sp(T, 0.62)) * sp(T, 0.42) * rr;
    var horn = (@sqrt(c.x * c.x + c.y * c.y) - rr - gr) * sp(T, 0.9);
    horn = @max(horn, @max(-c.z - sp(T, 1.0), c.z - sp(T, 42)));
    return vm.smin(d, horn, 0.5);
}
/// 眼だけを細かい格子で焼く別部品(本体 0.42cm、眼 0.11cm)。本体に半ば埋まる
pub fn unieye(comptime T: type, p: vm.P3(T)) T {
    const h0 = p.subc(poll).toLocal(hm);
    const h = vm.P3(T).init(@abs(h0.x), h0.y, h0.z);
    const eb = h.subc(.{ 5.35, -1.0, 12.0 });
    var d = sd.ellipsoid(T, eb, .{ 1.62, 1.62, 2.40 });
    // 瞳の彫り込みと、星を宿す小さな彫り残し
    d = vm.smax(d, -sd.ellipsoid(T, h.subc(.{ 7.05, -1.25, 12.6 }), .{ 0.50, 0.72, 0.95 }), 0.05);
    d = vm.smin(d, sd.ellipsoid(T, h.subc(.{ 6.72, -0.92, 12.95 }), .{ 0.28, 0.20, 0.24 }), 0.04);
    // 伏し目: 一回り大きな殻を、弓なりの面で切って上下のまぶたにする
    const bow = eb.z * eb.z * sp(T, 0.085);
    const cutu = eb.y + bow - eb.z * sp(T, 0.12) - sp(T, 0.22);
    const cutl = -eb.y + bow + eb.z * sp(T, 0.05) - sp(T, 0.90);
    d = vm.smin(d, vm.smax(sd.ellipsoid(T, eb, .{ 1.92, 2.00, 2.95 }), -cutu, 0.10), 0.05);
    d = vm.smin(d, vm.smax(sd.ellipsoid(T, eb, .{ 1.76, 1.80, 2.70 }), -cutl, 0.10), 0.05);
    // 二重の溝
    const cr = @abs(cutu - sp(T, 0.62));
    d += vm.exp(-cr * cr * sp(T, 90)) * sp(T, 0.10);
    return d;
}
/// 手前の眼の世界座標(焼く箱を comptime に決める)
pub const unieye_c: V3 = blk: {
    @setEvalBranchQuota(100000);
    const a = pose.add(poll, pose.toWorld(hm, .{ 5.35, -1.0, 12.0 }));
    const b = pose.add(poll, pose.toWorld(hm, .{ -5.35, -1.0, 12.0 }));
    break :blk if (a[2] > b[2]) a else b;
};
fn rock(comptime T: type, p: vm.P3(T)) T {
    // 彫り残した岩座: のみ跡の面
    const q = p.subc(.{ -163, 82, 2 });
    const n = vm.vnoise(T, vm.P3(T).init(p.x * sp(T, 0.07), p.y * sp(T, 0.05), p.z * sp(T, 0.07)), 401);
    const m = @abs(vm.vnoise(T, vm.P3(T).init(p.x * sp(T, 0.16), p.y * sp(T, 0.045), p.z * sp(T, 0.16)), 402));
    const d = sd.box(T, q, .{ 112, 8.0, 50 }, 6);
    return (d - n * sp(T, 3.2) + m * sp(T, 2.6)) * sp(T, 0.8);
}
/// 溶けの度合い 0..1: 触れた点と、滴の通り道
pub fn melt(comptime T: type, p: vm.P3(T)) T {
    const a = p.subc(pose.touch_w).len();
    const near = vm.exp(-a * a * sp(T, 1.0 / (10.0 * 10.0)));
    const e = sd.cone(T, p, .{ -36, 127, 29 }, .{ -62, 88, 46 }, 3.5, 13);
    const path = vm.smooth(9, -3, e);
    const f = sd.cone(T, p, .{ -58, 82, 50 }, .{ -62, 0, 62 }, 17, 24);
    return vm.sat(near * sp(T, 1.5) + path + vm.smooth(9, -4, f));
}
/// 溶けていない彫刻(濡れ 0)
pub fn dry(comptime T: type, p: vm.P3(T)) T {
    return p.x * sp(T, 0);
}
pub fn unicorn(comptime T: type, p: vm.P3(T)) T {
    var d = chain(T, p, comptime &spline(&crest, 2), 5);
    d = vm.smin(d, chain(T, p, comptime &spline(&throat, 2), 5), 7);
    d = vm.smin(d, chain(T, p, &back_l, 8), 8);
    d = vm.smin(d, sd.ellipsoid(T, p.subc(.{ -118, 116, 11 }), .{ 14.5, 18.5, 18 }), 3.5); // 肩
    d = vm.smin(d, sd.ellipsoid(T, p.subc(.{ -206, 114, -22 }), .{ 21, 19.5, 21 }), 3.5); // 尻
    d = vm.smin(d, chain(T, p, &hind_n, 2.5), 5);
    // 手前の前脚: 膝の四角い骨、細い管骨、球節、つなぎ、蹄
    var leg = chain(T, p, &fore_n, 1.0);
    leg = vm.smin(leg, sd.ellipsoid(T, p.subc(knee_n), .{ 5.0, 4.4, 4.7 }), 1.2);
    leg = vm.smin(leg, sd.cone(T, p, .{ -78, 98.6, 51.4 }, .{ -67, 94.4, 54.0 }, 1.15, 1.05), 0.7); // 屈腱
    const hz = comptime pose.norm(pose.sub(hoof1, hoof0));
    const hp = p.subc(hoof0);
    const hl = hp.x * sp(T, hz[0]) + hp.y * sp(T, hz[1]) + hp.z * sp(T, hz[2]);
    const hc = comptime pose.sub(hoof1, pose.scl(hz, -4));
    var hoof = sd.cone(T, p, hoof0, hc, 2.9, 5.0);
    hoof = vm.smax(hoof, hl - sp(T, 6.6), 0.25);
    hoof = vm.smax(hoof, sp(T, 0.0) - hl, 0.25);
    leg = vm.smin(leg, hoof, 0.22);
    d = vm.smin(d, leg, 2.4);
    // 筋の境: 肩の後ろ、後躯の前、頸溝
    d = vm.smax(d, -sd.cone(T, p, .{ -133, 128, 31 }, .{ -128, 100, 36 }, 2.0, 2.6), 5.0);
    d = vm.smax(d, -sd.cone(T, p, .{ -186, 126, 12 }, .{ -180, 104, 26 }, 1.6, 2.4), 5.0);
    d = vm.smax(d, -sd.cone(T, p, .{ -76, 150, 41 }, .{ -106, 122, 41 }, 1.6, 2.6), 4.5);
    d = vm.smin(d, chain(T, p, &fore_f, 2.0), 4);
    d = vm.smin(d, uhead(T, p), 3.0);
    // 尾: 束の筋
    const tq = comptime spline(&tail, 4);
    const st = vm.sin(p.x * sp(T, 0.9) + p.z * sp(T, 1.3) + p.y * sp(T, 0.8)) * sp(T, 0.35);
    d = vm.smin(d, chain(T, p, &tq, 2) + st, 1.6);
    d = vm.smin(d, mane(T, p) + st * sp(T, 0.35), 0.35);
    d = vm.smin(d, rock(T, p), 2.6);
    // 溶けた所: 表面が痩せて丸まり、顎から滴が下がる
    const a = p.subc(pose.touch_w).len();
    d += vm.exp(-a * a * sp(T, 1.0 / 60.0)) * sp(T, 0.5);
    inline for (drops) |q| {
        d = vm.smin(d, sd.cone(T, p, .{ q[0], q[1] + 0.6, q[2] }, .{ q[0], q[1] - q[3], q[2] }, q[4] * 1.15, q[4] * 0.42), 1.5);
        // 先端に膨らむ水の玉
        d = vm.smin(d, sd.ellipsoid(T, p.subc(.{ q[0], q[1] - q[3] - 0.25, q[2] }), .{ q[4] * 0.66, q[4] * 0.82, q[4] * 0.66 }), 0.35);
    }
    // 岩座の角が溶け落ちた窪み
    d = vm.smax(d, -sd.ellipsoid(T, p.subc(.{ -50, 92, 48 }), .{ 24, 13, 20 }), 5);
    return @max(d, sp(T, 76.15) - p.y);
}
/// 顎の下に下がる滴。(x, 長さ, 太さ) だけを決め、付け根の高さは comptime に陰関数を二分法で解いて求める
const drop_seed = [_][3]f32{ .{ -28.2, 1.3, 0.50 }, .{ -31.0, 2.6, 0.62 }, .{ -33.4, 1.0, 0.45 }, .{ -36.4, 3.9, 0.70 }, .{ -39.6, 1.7, 0.52 }, .{ -43.0, 2.7, 0.60 }, .{ -46.4, 1.1, 0.46 }, .{ -50.2, 1.8, 0.50 } };
pub const drops: [drop_seed.len][5]f32 = blk: {
    @setEvalBranchQuota(10_000_000);
    var r: [drop_seed.len][5]f32 = undefined;
    for (&r, drop_seed) |*o, q| {
        // 頭の中心面の z は、項→鼻先の線上で x から決まる
        const ax = hm[2];
        const t = (q[0] - poll[0]) / ax[0];
        const z = poll[2] + ax[2] * t;
        var hi = poll[1] + ax[1] * t; // 内側
        var lo = hi - 22; // 外側
        for (0..18) |_| {
            const m = 0.5 * (hi + lo);
            if (uhead(f32, .{ .x = q[0], .y = m, .z = z }) < 0) hi = m else lo = m;
        }
        o.* = .{ q[0], hi, z, q[1], q[2] };
    }
    break :blk r;
};

/// 透明氷の台座。右手前の角が溶け、筋を引いて水が落ちる
pub fn pedestal(comptime T: type, p: vm.P3(T)) T {
    const q = p.subc(.{ -165, 40, 2 });
    var d = sd.box(T, q, .{ 116, 36, 54 }, 2.2);
    // 上下の繰形
    d = vm.smin(d, sd.box(T, p.subc(.{ -165, 7, 2 }), .{ 124, 7.0, 62 }, 1.5), 1.0);
    d = vm.smin(d, sd.box(T, p.subc(.{ -165, 71.5, 2 }), .{ 120, 4.4, 58 }, 1.6), 1.2);
    // 側面の縦の筋彫り
    const fl = @abs(vm.sin(p.x * sp(T, 0.2618))) + @abs(vm.sin(p.z * sp(T, 0.2618))) * sp(T, 0.0);
    const zone = vm.smooth(17, 20, p.y) * vm.smooth(65, 62, p.y) * vm.smooth(52, 53.5, @abs(q.z));
    d += (sp(T, 1) - vm.sat(fl * sp(T, 2.2))) * sp(T, 0.9) * zone;
    // 溶け
    const m = melt(T, p);
    d = vm.smax(d, -sd.ellipsoid(T, p.subc(.{ -47, 80, 58 }), .{ 30, 26, 26 }), 9);
    d = vm.smax(d, -sd.cone(T, p, .{ -46, 60, 62 }, .{ -44, 0, 70 }, 13, 11), 8);
    // 流下する水の筋(縦の畝)
    const rv = vm.vnoise(T, vm.P3(T).init(p.x * sp(T, 0.22), p.y * sp(T, 0.018), p.z * sp(T, 0.22)), 411);
    d -= m * vm.sat(rv * sp(T, 1.8)) * sp(T, 1.0);
    return @max(d, p.y - sp(T, 76.0));
}

// ---------------- 白鳥(局所座標: +x 正面、台上 y=0) ----------------
const sneck = [_][4]f32{ .{ 17, 20, 0, 11 }, .{ 27, 29, 0, 8.0 }, .{ 33, 42, 0, 5.6 }, .{ 30, 56, 0, 4.4 }, .{ 23, 68, 0, 3.8 }, .{ 21, 79, 0, 3.4 }, .{ 26, 88, 0, 3.4 }, .{ 33, 89.5, 0, 3.6 } };
pub fn swan(comptime T: type, p0: vm.P3(T)) T {
    const p = vm.P3(T).init(p0.x, p0.y, @abs(p0.z));
    var d = sd.ellipsoid(T, p.subc(.{ -3, 15, 0 }), .{ 33, 14.5, 17.5 });
    d = vm.smin(d, sd.ellipsoid(T, p.subc(.{ 15, 18, 0 }), .{ 17, 15, 14.5 }), 6);
    // 尾
    d = vm.smin(d, sd.ellipsoidAt(T, p, .{ -36, 25, 0 }, comptime pose.look(.{ 0, 0, 1 }, .{ 0.34, 1, 0 }), .{ 17, 4.0, 8.5 }), 6);
    d = vm.smin(d, chain(T, p, comptime &spline(&sneck, 4), 2.0), 5);
    // 頭とくちばし
    d = vm.smin(d, sd.ellipsoid(T, p.subc(.{ 34.5, 89.0, 0 }), .{ 6.0, 4.1, 3.6 }), 1.4);
    d = vm.smin(d, sd.cone(T, p, .{ 39.0, 87.6, 0 }, .{ 49.0, 82.6, 0 }, 2.1, 1.0), 1.3);
    d = vm.smin(d, sd.sphere(T, p, .{ 38.8, 90.0, 0 }, 1.5), 0.8);
    d = vm.smax(d, -sd.ellipsoid(T, p.subc(.{ 36.2, 89.8, 3.5 }), .{ 1.0, 0.8, 0.7 }), 0.4);
    // 翼: 3段の羽根を扇に重ねる
    d = vm.smin(d, sd.ellipsoidAt(T, p, .{ 0, 26, 15.5 }, comptime pose.look(.{ 0.10, 0.25, 1 }, .{ 0.18, 1, 0 }), .{ 22, 13.5, 4.8 }), 3.0);
    var w = sp(T, 1e4);
    inline for (0..3) |row| {
        const nf = 9;
        inline for (0..nf) |i| {
            const f = comptime blk: {
                @setEvalBranchQuota(1000000);
                const t = @as(f32, @floatFromInt(i)) / (nf - 1);
                const rr: f32 = @floatFromInt(row);
                const L = (46.0 - 13.0 * rr) * (0.72 + 0.34 * vm.sin(3.1416 * (0.25 + 0.55 * t)));
                const a = 0.10 + 0.86 * t + 0.05 * rr; // 羽の向き(後ろ上がり)
                const s = V3{ 13 - 6 * t - 2.0 * rr, 19 + 17 * t + 1.5 * rr, 17.5 + 1.9 * rr - 2.0 * t };
                const dir = pose.norm(.{ -vm.cos(a), vm.sin(a) * 0.95, 0.20 - 0.22 * t });
                const m = pose.look(dir, .{ 0.2, 0.3, 1 });
                break :blk .{ pose.add(s, pose.scl(dir, L * 0.5)), m, V3{ 3.9 - 0.5 * rr, 0.95, L * 0.56 } };
            };
            w = @min(w, sd.ellipsoidAt(T, p, f[0], f[1], f[2]));
        }
    }
    d = vm.smin(d, w, 0.8);
    // 羽軸の細かな筋
    const zone = vm.smooth(12, 18, p.z) * vm.smooth(8, 20, p.y);
    d -= vm.sin((p.x + p.y * sp(T, 1.6)) * sp(T, 2.1)) * sp(T, 0.10) * zone;
    return @max(d, -p.y);
}
/// 白鳥の台: 八角の氷柱
pub fn swanBase(comptime T: type, p: vm.P3(T)) T {
    const ax = @abs(p.x);
    const az = @abs(p.z);
    const oct = @max(@max(ax, az), (ax + az) * sp(T, 0.70710678));
    var d = @max(oct - sp(T, 26), @abs(p.y - sp(T, 42)) - sp(T, 42));
    d = vm.smin(d, @max(oct - sp(T, 35), @abs(p.y - sp(T, 5)) - sp(T, 5)), 1.5);
    d = vm.smin(d, @max(oct - sp(T, 40), @abs(p.y - sp(T, 82)) - sp(T, 5)), 4);
    return d - sp(T, 1.2);
}
pub fn brick(comptime T: type, p: vm.P3(T)) T {
    return sd.box(T, p, .{ 25.4, 11.5, 11 }, 1.6);
}
