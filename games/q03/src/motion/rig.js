// 骨格の取り決め。動作側と外見側が両方とも「読むだけ」の唯一の共有データ。
// 骨の名前・親・長さだけを持ち、髪・服・靴のことは何も知らない。
export const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
export const J = Object.fromEntries(JOINTS.map((n, i) => [n, i]));
export const PARENT = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15];
// 親の座標系での付け根。安静時は全関節が無回転で、腕と脚は真下（-y）を向く。前は +z、本人の左は +x。
export const OFFSET = [
  [0, 0, 0], [0, .075, 0], [0, .125, 0], [0, .155, -.004], [0, .06, .008],
  [.118, .098, -.004], [0, -.165, 0], [0, -.155, 0],
  [-.118, .098, -.004], [0, -.165, 0], [0, -.155, 0],
  [.07, -.02, 0], [0, -.235, 0], [0, -.225, 0],
  [-.07, -.02, 0], [0, -.235, 0], [0, -.225, 0],
];
export const DIM = {
  thigh: .235, shin: .225, ankle: .065,   // 足首の関節から素足の裏まで
  ball: .075,                              // 足首から足指の付け根まで（前方向）
  seat: .105,                              // 腰の関節から座面まで
  stand: .235 + .225 + .065 + .02,         // まっすぐ立ったときの腰の高さ
};
// 動作側が外見側へ渡す、体の角度以外の信号
export const SIGNALS = ['contactL', 'contactR', 'stand', 'blink', 'joy', 'mouth', 'speed', 'wind'];
export const S = Object.fromEntries(SIGNALS.map((n, i) => [n, i]));
