// fov は垂直画角(度)。ap = レンズ半径(m)。anchor: プリンセスの関節基準(local なら体の向き基準)
export const PRESETS = {
  uni: { pos: [-.3, 1.2, 5.6], at: [1.05, .95, 0], fov: 24, exp: .55, hr: 1.7, hc: [1, 1, -.1] },
  uhead: { pos: [.1, 1.45, 2.6], at: [.42, 1.38, .15], fov: 19, exp: .55, hr: 1.2, hc: [.6, 1.2, 0] },
  full: { pos: [0.1, 1.45, 6.2], at: [.35, 1.35, 0], fov: 34 },
  fF: { anchor: 'eye', local: true, pos: [0, .0, 1.0], at: [0, -.03, 0], fov: 17, hr: .8, exp: .85 },
  f3: { anchor: 'eye', local: true, pos: [-.62, .02, .8], at: [0, -.03, -.04], fov: 17, hr: .8, exp: .85 },
  fP: { anchor: 'eye', local: true, pos: [-1.0, .02, 0], at: [0, -.03, -.06], fov: 17, hr: .8, exp: .85 },
  hb: { anchor: 'eye', local: true, pos: [-.9, .05, -1.1], at: [0, -.12, -.06], fov: 26, hr: .9, exp: .85 },
  face: { pos: [.42, 1.56, 1.05], at: [-.31, 1.515, .075], fov: 11.5, exp: .85, hr: .42, hc: [-.33, 1.5, .02] },
  gM: { anchor: 'eye', local: true, pos: [0, -.053, 1.0], at: [0, -.053, 0], fov: 4.2, hr: .8, exp: .85 },
  gE: { anchor: 'eye', local: true, pos: [0.03, 0, 1.0], at: [0.03, 0, 0], fov: 4.2, hr: .8, exp: .85 },
  skirt: { pos: [-.2, .9, 4.2], at: [-.35, .55, 0], fov: 21, exp: .55, hr: 1.3, hc: [-.4, .6, 0] },
  body: { pos: [-.2, 1.05, 4.2], at: [-.3, .95, 0], fov: 26, exp: .55, hr: 1.4, hc: [-.4, .9, 0] },
  hand: { pos: [.05, 1.35, 1.4], at: [.05, 1.2, .2], fov: 18, exp: .55, hr: 1, hc: [0, 1.2, 0] },
  port: { pos: [.52, 1.56, 1.35], at: [-.33, 1.45, .02], fov: 21, exp: .85, hr: .9, hc: [-.4, 1.3, 0] },
};
