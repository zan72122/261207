//! 陰関数の部品(段階多相)。P3(T) の SoA で書く
const vm = @import("../base/vm.zig");
const sp = vm.sp;
pub const V3 = [3]f32;

pub inline fn sphere(comptime T: type, p: vm.P3(T), c: V3, r: f32) T {
    return p.subc(c).len() - sp(T, r);
}
/// 楕円体(1次近似の距離)
pub inline fn ellipsoid(comptime T: type, q: vm.P3(T), r: V3) T {
    const a = vm.P3(T).init(q.x * sp(T, 1.0 / r[0]), q.y * sp(T, 1.0 / r[1]), q.z * sp(T, 1.0 / r[2]));
    const b = vm.P3(T).init(a.x * sp(T, 1.0 / r[0]), a.y * sp(T, 1.0 / r[1]), a.z * sp(T, 1.0 / r[2]));
    const k0 = a.len();
    const k1 = @max(b.len(), sp(T, 1e-6));
    return k0 * (k0 - sp(T, 1)) / k1;
}
pub inline fn ellipsoidAt(comptime T: type, p: vm.P3(T), c: V3, m: [3][3]f32, r: V3) T {
    return ellipsoid(T, p.subc(c).toLocal(m), r);
}
/// 太さが変わるカプセル(丸い円錐の簡易版)
pub inline fn cone(comptime T: type, p: vm.P3(T), a: V3, b: V3, ra: f32, rb: f32) T {
    const ba = V3{ b[0] - a[0], b[1] - a[1], b[2] - a[2] };
    const l2 = ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2];
    const pa = p.subc(a);
    const h = vm.sat(pa.dotc(ba) * sp(T, 1.0 / l2));
    const q = vm.P3(T).init(pa.x - h * sp(T, ba[0]), pa.y - h * sp(T, ba[1]), pa.z - h * sp(T, ba[2]));
    return q.len() - (sp(T, ra) + h * sp(T, rb - ra));
}
/// 断面が楕円のカプセル: 局所軸 m(行)で x,y 方向の半径比を変える
pub inline fn box(comptime T: type, q: vm.P3(T), b: V3, r: f32) T {
    const x = @abs(q.x) - sp(T, b[0] - r);
    const y = @abs(q.y) - sp(T, b[1] - r);
    const z = @abs(q.z) - sp(T, b[2] - r);
    const o = sp(T, 0);
    const mx = @max(x, o);
    const my = @max(y, o);
    const mz = @max(z, o);
    return @sqrt(mx * mx + my * my + mz * mz) + @min(@max(x, @max(y, z)), o) - sp(T, r);
}
