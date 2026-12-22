// 舞台の共有定数(世界座標 m)
export const PRINCESS = { pos: [-.42, 0, -.02], yaw: 28 * Math.PI / 180 };
export const TOUCH = [.185, 1.235, .285];           // 指先とユニコーンの鼻面が触れる点
export const GAZE = [.33, 1.40, .27];
export const toModel = (p, dir = false) => { const c = Math.cos(-PRINCESS.yaw), s = Math.sin(-PRINCESS.yaw); const x = p[0] - (dir ? 0 : PRINCESS.pos[0]), y = p[1] - (dir ? 0 : PRINCESS.pos[1]), z = p[2] - (dir ? 0 : PRINCESS.pos[2]); return [c * x + s * z, y, -s * x + c * z]; };
