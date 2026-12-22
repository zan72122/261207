//! プリンセスの頭部。頭局所座標(cm): 原点=両耳の中点の高さを目の高さに合わせた点、+z 正面、y 上。
//! 左右対称部は |x| で一度だけ評価。形の数値は全て comptime 表で、関数は段階多相。
const vm = @import("../base/vm.zig");
const sd = @import("sdf.zig");
const pose = @import("pose.zig");
const sp = vm.sp;
const K = []const [2]f32;

// ---- 頭と顔のロフト(y → 半幅・前面・背面・断面中心) ----
const w_y: K = &.{ .{ -11.6, 1.60 }, .{ -10.2, 2.02 }, .{ -9.0, 2.66 }, .{ -7.6, 3.62 }, .{ -6.0, 4.58 }, .{ -4.0, 5.52 }, .{ -1.8, 6.26 }, .{ 0.8, 6.66 }, .{ 3.2, 6.88 }, .{ 5.6, 6.80 }, .{ 7.8, 6.50 }, .{ 11.6, 6.10 } };
const f_y: K = &.{ .{ -11.6, 8.05 }, .{ -10.2, 8.60 }, .{ -9.1, 8.80 }, .{ -8.2, 8.74 }, .{ -7.2, 8.82 }, .{ -5.8, 8.98 }, .{ -4.4, 8.96 }, .{ -2.4, 8.74 }, .{ -0.4, 8.60 }, .{ 1.2, 8.78 }, .{ 2.6, 8.98 }, .{ 4.4, 9.02 }, .{ 6.2, 8.80 }, .{ 8.0, 8.40 }, .{ 11.6, 7.9 } };
const b_y: K = &.{ .{ -11.6, -1.0 }, .{ -7.6, -1.0 }, .{ -6.0, -2.0 }, .{ -4.0, -5.0 }, .{ -1.8, -7.3 }, .{ 0.8, -8.7 }, .{ 3.2, -9.2 }, .{ 5.6, -9.1 }, .{ 7.8, -8.8 }, .{ 11.6, -8.4 } };
const c_y: K = &.{ .{ -11.6, 5.6 }, .{ -9.9, 5.3 }, .{ -9.0, 4.6 }, .{ -7.6, 3.2 }, .{ -6.0, 2.2 }, .{ -4.0, 1.5 }, .{ -1.8, 1.0 }, .{ 0.8, 0.5 }, .{ 5.6, 0.0 }, .{ 11.6, 0.0 } };

fn loftR(comptime T: type, x: T, y: T, z: T) struct { r: T, rad: T } {
    const w = vm.curve1(w_y, y);
    const c = vm.curve1(c_y, y);
    const front = z > c;
    const rz = vm.sel(front, vm.curve1(f_y, y) - c, c - vm.curve1(b_y, y));
    const a = x / w;
    const b = (z - c) / rz;
    // 前面はやや平たい(指数 2.25)、側頭も同じ式でつなぐ
    const e = 2.22;
    const s = vm.pow(@abs(a) + sp(T, 1e-5), e) + vm.pow(@abs(b) + sp(T, 1e-5), e);
    const r = vm.pow(s, 1.0 / e);
    const l = @sqrt(x * x + (z - c) * (z - c));
    return .{ .r = r, .rad = l / @max(r, sp(T, 1e-4)) };
}
fn loft(comptime T: type, p: vm.P3(T)) T {
    const yc = vm.clamp(p.y, -11.59, 11.59);
    const e = 0.06;
    const a = loftR(T, p.x, yc, p.z);
    const b = loftR(T, p.x, vm.clamp(yc + sp(T, e), -11.59, 11.59), p.z);
    const dy = (b.r - a.r) * sp(T, 1.0 / e) * a.rad;
    const d = (a.r - sp(T, 1)) * a.rad / @sqrt(sp(T, 1) + vm.clamp(dy, -6, 6) * vm.clamp(dy, -6, 6));
    const over = @abs(p.y - yc);
    // 顎の下面: おとがいから下顎角へ上がっていく別の曲面で切る
    const jaw = vm.curve1(jaw_z, p.z) + sp(T, 0.085) * p.x * p.x;
    const k = vm.smax(d + over, (jaw - p.y) * sp(T, 0.88), 1.5);
    // 頭蓋は楕円体で丸く閉じる
    return vm.smax(k, sd.ellipsoid(T, vm.P3(T).init(p.x, @max(p.y - sp(T, 2.2), sp(T, 0)), p.z + sp(T, 0.1)), .{ 7.55, 9.2, 9.95 }), 1.6);
}
/// z → 顎下線の高さ(側面から見た下顎縁)
const jaw_z: K = &.{ .{ -3.0, -4.6 }, .{ 0.5, -6.2 }, .{ 2.5, -7.5 }, .{ 5.0, -9.0 }, .{ 7.0, -9.9 }, .{ 9.0, -10.22 } };

// ---- 盛り削り(ガウス筆)。amp>0 で盛る ----
const Dab = struct { c: [3]f32, r: [3]f32, a: f32 };
const dabs = [_]Dab{
    .{ .c = .{ 1.9, 2.3, 8.6 }, .r = .{ 1.7, 0.75, 2.0 }, .a = 0.10 }, // 眉弓(控えめ)
    .{ .c = .{ 1.75, 0.75, 8.2 }, .r = .{ 0.75, 0.95, 1.3 }, .a = -0.30 }, // 目頭上のくぼみ
    .{ .c = .{ 3.6, 1.25, 7.6 }, .r = .{ 1.5, 0.55, 1.5 }, .a = -0.10 }, // 上まぶた溝
    .{ .c = .{ 3.2, -1.35, 7.9 }, .r = .{ 1.5, 0.55, 1.4 }, .a = -0.10 }, // 下眼窩
    .{ .c = .{ 3.95, -2.75, 7.3 }, .r = .{ 1.65, 1.6, 2.2 }, .a = 0.50 }, // 頬(笑みで少し上がる)
    .{ .c = .{ 5.6, -1.6, 4.6 }, .r = .{ 1.5, 1.2, 2.4 }, .a = 0.12 }, // 頬骨
    .{ .c = .{ 4.5, -5.6, 5.9 }, .r = .{ 1.5, 1.6, 2.0 }, .a = 0.06 }, // 頬の下のこけ
    .{ .c = .{ 2.15, -4.35, 8.8 }, .r = .{ 0.45, 0.8, 1.2 }, .a = -0.06 }, // 法令線(ごく薄く)
    .{ .c = .{ 0.0, -9.15, 8.9 }, .r = .{ 1.25, 0.85, 1.4 }, .a = 0.16 }, // おとがい
    .{ .c = .{ 0.0, -7.75, 9.0 }, .r = .{ 1.35, 0.42, 1.2 }, .a = -0.16 }, // 唇の下
    .{ .c = .{ 2.62, -6.02, 8.5 }, .r = .{ 0.28, 0.30, 0.9 }, .a = -0.10 }, // 口角
    .{ .c = .{ 2.95, -6.25, 8.2 }, .r = .{ 0.55, 0.8, 1.0 }, .a = 0.06 }, // 口角の外の盛り
    .{ .c = .{ 0.0, -4.95, 9.3 }, .r = .{ 0.17, 0.50, 0.9 }, .a = -0.07 }, // 人中
    .{ .c = .{ 0.36, -4.95, 9.3 }, .r = .{ 0.16, 0.50, 0.9 }, .a = 0.045 }, // 人中稜
    .{ .c = .{ 0.0, 4.6, 9.0 }, .r = .{ 3.2, 2.0, 2.5 }, .a = 0.10 }, // 額の丸み
    .{ .c = .{ 5.9, 2.2, 5.6 }, .r = .{ 1.3, 1.9, 2.0 }, .a = -0.18 }, // こめかみ
};
inline fn dab(comptime T: type, q: vm.P3(T), comptime b: Dab) T {
    const x = (q.x - sp(T, b.c[0])) * sp(T, 1.0 / b.r[0]);
    const y = (q.y - sp(T, b.c[1])) * sp(T, 1.0 / b.r[1]);
    const z = (q.z - sp(T, b.c[2])) * sp(T, 1.0 / b.r[2]);
    return sp(T, b.a) * vm.exp(-(x * x + y * y + z * z));
}

// ---- 目 ----
/// 顔の比率の調整: 目から下を短く、顎をやや細く(実測平均より若い比率へ寄せる一様でない縮尺)
pub fn warp(comptime T: type, h: vm.P3(T)) vm.P3(T) {
    const d = @max(sp(T, -0.7) - h.y, sp(T, 0));
    const w = d * d / (d + sp(T, 1.4)); // 境目を滑らかに
    // 鼻のある中段だけをさらに詰める(眉〜鼻下が下顔面より長いと大人びて見える)
    const mid = vm.smooth(-0.7, -3.7, h.y) * sp(T, 0.46);
    return vm.P3(T).init(h.x * (sp(T, 1) - w * sp(T, 0.003)), h.y - w * sp(T, 0.118) - mid, h.z);
}
pub const eye_c = [3]f32{ 3.08, 0.0, 6.62 };
pub const eye_r = [3]f32{ 1.82, 1.40, 1.32 }; // 眼球(横にやや長い楕円体で目頭・目尻まで覆う)
pub const eye_half: f32 = 1.69; // 目の開き半幅 → 開き 3.24cm(実測平均 3.0–3.1 より 5% だけ大きく)
pub const eye_m: pose.M3 = blk: {
    @setEvalBranchQuota(100000);
    // 外向き 11°、目尻上がり 5°
    break :blk pose.euler(11, 0, -5);
};
const lid_up: K = &.{ .{ -1.0, -0.0856 }, .{ -0.88, 0.1391 }, .{ -0.6, 0.398 }, .{ -0.2, 0.5523 }, .{ 0.15, 0.5721 }, .{ 0.5, 0.4976 }, .{ 0.8, 0.2985 }, .{ 0.95, 0.1284 }, .{ 1.0, 0.0214 } };
const lid_lo: K = &.{ .{ -1.0, -0.063 }, .{ -0.88, -0.1995 }, .{ -0.55, -0.3832 }, .{ -0.1, -0.5145 }, .{ 0.35, -0.525 }, .{ 0.7, -0.378 }, .{ 0.92, -0.105 }, .{ 1.0, 0.0315 } };
const crease: K = &.{ .{ -1.0, 0.12 }, .{ -0.7, 0.21 }, .{ -0.2, 0.305 }, .{ 0.3, 0.335 }, .{ 0.8, 0.33 }, .{ 1.1, 0.29 }, .{ 1.35, 0.22 } };
pub fn lidUp(u: f32) f32 {
    return vm.curve1(lid_up, u);
}
pub fn lidLo(u: f32) f32 {
    return vm.curve1(lid_lo, u);
}
pub fn EyeC(comptime T: type) type {
    return struct { q: vm.P3(T), u: T, up: T, lo: T, open: T, cr: T };
}
/// 目の局所座標と、上縁・下縁からの距離(open>0 が開いている側)
pub fn eyeCoord(comptime T: type, h: vm.P3(T)) EyeC(T) {
    const ax = vm.P3(T).init(@abs(h.x), h.y, h.z);
    const q = ax.subc(eye_c).toLocal(eye_m);
    const u = q.x * sp(T, 1.0 / eye_half);
    const uc = vm.clamp(u, -1, 1);
    const yu = vm.curve1(lid_up, uc);
    const yl = vm.curve1(lid_lo, uc);
    const over = @max(@abs(u) - sp(T, 1), sp(T, 0)) * sp(T, eye_half);
    const up = q.y - yu; // 上縁より上が正
    const lo = yl - q.y; // 下縁より下が正
    return .{ .q = q, .u = u, .up = up, .lo = lo, .open = -@max(up, lo) * sp(T, 0.86) - over, .cr = up - vm.curve1(crease, vm.clamp(u, -1, 1.35)) };
}
// ---- 口 ----
pub const mouth_w: f32 = 2.32;
const m_y: K = &.{ .{ 0, -6.10 }, .{ 0.32, -6.07 }, .{ 0.85, -6.045 }, .{ 1.5, -6.03 }, .{ 2.0, -5.85 }, .{ 2.25, -5.67 }, .{ 2.8, -5.38 } };
const u_y: K = &.{ .{ 0, -5.47 }, .{ 0.18, -5.42 }, .{ 0.44, -5.33 }, .{ 0.72, -5.38 }, .{ 1.25, -5.53 }, .{ 1.85, -5.62 }, .{ 2.25, -5.64 }, .{ 2.8, -5.33 } };
const l_y: K = &.{ .{ 0, -6.98 }, .{ 0.45, -6.97 }, .{ 0.95, -6.85 }, .{ 1.5, -6.52 }, .{ 2.0, -6.01 }, .{ 2.25, -5.70 }, .{ 2.8, -5.43 } };
const lip_u_h: K = &.{ .{ 0, -0.16 }, .{ 0.05, 0.05 }, .{ 0.16, 0.27 }, .{ 0.38, 0.42 }, .{ 0.62, 0.39 }, .{ 0.88, 0.255 }, .{ 1.0, 0.195 }, .{ 1.15, 0.12 }, .{ 1.7, 0.03 }, .{ 2.4, 0 } };
const lip_l_h: K = &.{ .{ 0, -0.16 }, .{ 0.05, 0.05 }, .{ 0.18, 0.27 }, .{ 0.42, 0.43 }, .{ 0.66, 0.37 }, .{ 0.9, 0.165 }, .{ 1.05, 0.06 }, .{ 1.35, 0.0 }, .{ 2.0, 0 } };
pub fn MouthC(comptime T: type) type {
    return struct { tu: T, tl: T, ax: T, h: T };
}
pub fn mouthCoord(comptime T: type, h: vm.P3(T)) MouthC(T) {
    const ax = @abs(h.x);
    const xc = @min(ax, sp(T, 2.8));
    const m = vm.curve1(m_y, xc);
    const u = vm.curve1(u_y, xc);
    const l = vm.curve1(l_y, xc);
    const eps = sp(T, 0.05);
    const tu = (h.y - m) / @max(u - m, eps);
    const tl = (m - h.y) / @max(m - l, eps);
    const k = vm.sat(sp(T, 1) - ax * ax * sp(T, 1.0 / (2.36 * 2.36)));
    const cf = vm.pow(k + sp(T, 1e-6), 0.55);
    const hh = vm.sel(tu > sp(T, 0), vm.curve1(lip_u_h, vm.clamp(tu, 0, 2.4)), vm.curve1(lip_l_h, vm.clamp(tl, 0, 2.0)));
    return .{ .tu = tu, .tl = tl, .ax = ax, .h = hh * cf };
}

fn nose(comptime T: type, q: vm.P3(T)) T {
    // q.x は |x|
    var d = sd.cone(T, q, .{ 0, 1.3, 8.05 }, .{ 0, -2.42, 9.52 }, 0.50, 0.52);
    d = vm.smin(d, sd.ellipsoid(T, q.subc(.{ 0, -2.80, 9.82 }), .{ 0.67, 0.60, 0.72 }), 0.50); // 鼻先
    d = vm.smin(d, sd.ellipsoidAt(T, q, .{ 0.87, -3.25, 9.05 }, ala_m, .{ 0.41, 0.48, 0.74 }), 0.30); // 小鼻
    d = vm.smin(d, sd.cone(T, q, .{ 0, -3.42, 9.92 }, .{ 0, -3.93, 9.10 }, 0.30, 0.36), 0.30); // 鼻柱
    return d;
}
const ala_m: pose.M3 = blk: {
    @setEvalBranchQuota(100000);
    break :blk pose.euler(-20, 0, 0);
};
const nos_m: pose.M3 = blk: {
    @setEvalBranchQuota(100000);
    break :blk pose.euler(-22, -12, 0);
};

/// 頭部の皮膚(首は body.zig で継ぐ)。h は頭局所
pub fn skin(comptime T: type, h: vm.P3(T)) T {
    const q = vm.P3(T).init(@abs(h.x), h.y, h.z);
    var d = loft(T, q);
    inline for (dabs) |b| d -= dab(T, q, b);
    // 鼻
    d = vm.smin(d, nose(T, q), 0.85);
    // 唇(前を向いた面だけに効かせる)
    const front = vm.smooth(6.6, 7.6, h.z);
    const m = mouthCoord(T, h);
    d -= m.h * front;
    // 鼻孔
    const nh = sd.ellipsoidAt(T, q, .{ 0.42, -3.86, 9.36 }, nos_m, .{ 0.20, 0.27, 0.40 });
    d = vm.smax(d, -nh, 0.14);
    // まぶた: 眼球を覆う殻
    const e = eyeCoord(T, h);
    const ef = vm.smooth(-0.3, 0.5, e.q.z);
    const eye = sd.ellipsoid(T, e.q, eye_r);
    // 殻の厚みに、二重の溝・上の被さり・下まぶたのふくらみを載せる
    const gk = vm.smooth(-1.25, -0.75, e.u) * (sp(T, 1) - vm.smooth(1.15, 1.45, e.u));
    const g1 = e.cr * sp(T, 1.0 / 0.050);
    const fold = vm.smooth(0.0, 0.10, e.cr) * vm.exp(-e.cr * e.cr * sp(T, 1.0 / (0.42 * 0.42)));
    const plate = (e.cr + sp(T, 0.13)) * sp(T, 1.0 / 0.10);
    const pouch = (e.lo - sp(T, 0.20)) * sp(T, 1.0 / 0.13);
    const under = (e.lo - sp(T, 0.47)) * sp(T, 1.0 / 0.11);
    const pk = vm.sat(sp(T, 1) - e.u * e.u);
    const th = sp(T, 0.095) + gk * (sp(T, -0.135) * vm.exp(-g1 * g1) + sp(T, 0.130) * fold + sp(T, 0.018) * vm.exp(-plate * plate)) +
        pk * (sp(T, 0.055) * vm.exp(-pouch * pouch) - sp(T, 0.030) * vm.exp(-under * under));
    d = vm.smin(d, eye - th, 0.42);
    // 開口と眼窩
    // 眼球面のすぐ下で底を張り、眼窩を空洞にしない(SSS の光が裏へ抜けて青ざめるのを防ぐ)
    const cut = @min(e.open * ef - (sp(T, 1) - ef), eye + sp(T, 0.30));
    d = vm.smax(d, cut, 0.045);
    // 涙丘
    d = vm.smin(d, sd.ellipsoid(T, e.q.subc(.{ -1.40, -0.055, 0.86 }), .{ 0.13, 0.09, 0.12 }), 0.05);
    // 耳
    d = vm.smin(d, ear(T, q), 0.30);
    return d;
}
const ear_m: pose.M3 = blk: {
    @setEvalBranchQuota(100000);
    break :blk pose.euler(80, 0, 0);
};
fn ear(comptime T: type, q: vm.P3(T)) T {
    // 局所: z が外向き、x が後ろ、y 上
    const p = q.subc(.{ 6.55, -1.2, -0.9 }).toLocal(ear_m).mul(sp(T, 1.1));
    const o = sd.ellipsoid(T, p.subc(.{ 0, 0.2, 0.15 }), .{ 1.55, 2.85, 0.42 });
    // 縁(楕円の輪)
    const lx = p.x * sp(T, 1.0 / 1.45);
    const ly = (p.y - sp(T, 0.35)) * sp(T, 1.0 / 2.65);
    const lr = @sqrt(lx * lx + ly * ly);
    const rr = (lr - sp(T, 1)) * sp(T, 1.75);
    const rz = p.z - sp(T, 0.45);
    const rim = @sqrt(rr * rr + rz * rz) - sp(T, 0.24);
    const concha = sd.ellipsoid(T, p.subc(.{ -0.25, -0.35, 0.75 }), .{ 0.75, 1.15, 0.62 });
    var d = vm.smin(o, rim, 0.25);
    d = vm.smax(d, -concha, 0.25);
    return vm.smin(d, sd.ellipsoid(T, p.subc(.{ -0.45, -2.35, 0.35 }), .{ 0.62, 0.72, 0.34 }), 0.35) * sp(T, 0.9);
}
