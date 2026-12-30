// 溜まる物（玉・星・ハート・たまご）の描画（担当3）。約束は CONTRACT.md「溜まる物の描画」。
//
// 使い方： B.begin(); 物ごとに B.push(x,y,angle,r,kind,color,{pattern,lit,eye,ao,squash,seed,scale,look}); B.shadows(); B.flush(env, t)
// - 描画呼び出しは 影1回＋本体1回＋光のにじみ1回（光っている子かたまごが居るときだけ）。画像は使わない
// - 1個あたり float 16個： x y cos sin | r kind color pattern | lit eye ao squash | seed lookx looky face
// - 立体：円ごとの「高さの2乗」r²-|p-c|² を滑らかに足し合わせる（log-sum-exp）。0 が輪郭、√ が高さ、重み付きの p-c がそのまま法線になるので、
//   継ぎ目のない膨らみが分岐なしで求まる。円は SHAPES の輪郭に対し、はみ出し3%以内（ハートだけは形を優先して6%以内、上の谷は内側へ深く彫る）になるよう数値探索で決めた
// - squash：+1 で上下に強くつぶれる、-1 で縦にのびる（足元を固定）。look：見つめる先の世界座標 {x,y}（無ければ正面）
// - env.keyDir は光の来る方向（左上手前）。逆向きに書かれていても上から当たるように直す
import { ITEM_COLORS, oklin } from './color.js';

const CAP = 1100, F = 16, TAU = Math.PI * 2;
const COMMON = `
layout(location=0) in vec2 aQ; layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; layout(location=3) in vec4 a2; layout(location=4) in vec4 a3;
uniform mat3 uP; uniform float uPx, uT; uniform vec3 uBase[6], uShade[6], uLite[6], uDeep[6];
// つぶれ・寝息・鼓動を含めた置き方。q（自分の形の座標、輪郭が約1）→ 世界
vec2 place(vec2 w){
  float sq = clamp(a2.w, -1., 1.), br = 1. + .012 * a2.y * sin(uT * 1.7 + a3.x * 40.);
  vec2 s = vec2(1. + .2 * sq, (1. - .24 * sq) * br);
  return a0.xy + a1.x * (w * s - vec2(0., (1. - s.y) * .8));
}`;

const VS = `#version 300 es
precision highp float;${COMMON}
out vec2 q; flat out vec4 vA; flat out vec4 vB; flat out vec4 vC; flat out vec3 cB, cS, cL, cD;
void main(){
  float m = a1.y < .5 ? 1.16 : 1.18; vec2 w = aQ * m, cs = a0.zw;
  q = vec2(cs.x * w.x + cs.y * w.y, -cs.y * w.x + cs.x * w.y);
  gl_Position = vec4((uP * vec3(place(w), 1.)).xy, 0., 1.);
  // まばたき（3〜6秒に一度、時々2回）
  float per = 3. + 3. * fract(a3.x * 7.7), ph = mod(uT + a3.x * 60., per);
  float bl = max(1. - abs(ph - .1) / .1, step(.6, fract(a3.x * 31.3 + floor((uT + a3.x * 60.) / per) * .37)) * (1. - abs(ph - .38) / .09));
  float eye = max(a2.y, smoothstep(0., .7, bl));
  int c = int(a1.z + .5); cB = uBase[c]; cS = uShade[c]; cL = uLite[c]; cD = uDeep[c];
  vA = vec4(a1.y, a1.w, a2.x, eye); vB = vec4(a2.z, a3.x, a3.yz); vC = vec4(cs, a1.x * uPx, a3.w);
}`;

const FS = `#version 300 es
precision highp float; precision highp int;
in vec2 q; flat in vec4 vA; flat in vec4 vB; flat in vec4 vC; flat in vec3 cB, cS, cL, cD; out vec4 o;
uniform vec3 uKey, uL, uSky, uGr, uSh, uRim, uW, uWr, uWu; uniform float uGlow, uT;
#define sat(x) clamp(x, 0., 1.)
float h1(vec2 p){ vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float seg(vec2 p, vec2 b){ return length(p - b * sat(dot(p, b) / dot(b, b))); }
const vec4 SX = vec4(0.0000, -0.7894, -0.4879, 0.4879), SY = vec4(0.8300, 0.2565, -0.6715, -0.6715);   // 星の先 4つ（5つめは別）
void main(){
  int kind = int(vA.x + .5), pat = int(vA.y + .5); float lit = vA.z, ao = vB.x, seed = vB.y, px = vC.z, rr = dot(q, q);
  // ---- 高さの2乗 H と、法線の横成分 g
  float H, hd = 9.; vec2 g;
  if (kind == 0) { H = 1. - rr; g = q; }
  else if (kind == 1) {
    const float K = 0.180; vec4 e = exp((-0.6646 + 2. * (SX * q.x + SY * q.y)) / K); float e5 = exp((-0.6646 + 2. * (0.7894 * q.x + 0.2565 * q.y)) / K), e0 = exp(0.2116 / K), S = e0 + e5 + dot(e, vec4(1.));
    H = K * log(S) - rr; g = q - vec2(dot(e, SX) + e5 * 0.7894, dot(e, SY) + e5 * 0.2565) / S;
  } else if (kind == 2) {
    // ふくらむ円4つから、上の谷を1つ彫る
    const float K = 0.153; float b = -0.2182 + 0.700 * q.y, dy = q.y - 0.479; vec4 e = exp(vec4(b - 1.030 * q.x, b + 1.030 * q.x, 0.3279 - 0.080 * q.y, -0.6621 - 1.628 * q.y) / K);
    float ea = dot(e, vec4(1.)), c = exp(0.794 - 118.312 * q.x * q.x - 37.43 * dy * dy + rr / K), s0 = ea - c, S = max(s0, 1e-3);
    H = K * log(S) - rr; g = q * ea - vec2(0.515 * (e.y - e.x), 0.35 * (e.x + e.y) - 0.040 * e.z - 0.814 * e.w) - c * K * vec2(118.312 * q.x, 37.43 * dy);
    hd = .5 * K * (s0 - exp(rr / K)) / (length(g) + 1e-4); g /= S;
  } else {
    const float K = 0.217; vec2 e = exp(vec2(0.6548 - 0.3780 * q.y, 0.0817 + 0.9280 * q.y) / K); float S = e.x + e.y;
    H = K * log(S) - rr; g = q - vec2(0., -0.1890 * e.x + 0.4640 * e.y) / S;
  }
  float gl = length(g) + 1e-4, dist = kind == 2 ? hd : H / (2. * gl), cov = sat(dist * px + .5);   // dist: 縁までのおよその距離（内側が正）
  mat2 R = mat2(vC.x, vC.y, -vC.y, vC.x);                                          // 自分の座標 → 世界の向き
  // 先に置かれた隣へ落ちる接触影（右下ほど濃い）
  float sh = 0.; { float d = sat(1. + dist / .17); sh = d * d * (.40 + .22 * ao) * (.62 - .38 * dot(R * g, uL.xy) / gl); }
  if (cov <= 0.) { o = vec4(uSh, 1.) * sh; o.rgb = sqrt(uSh) * sh; return; }

  float h = sqrt(max(H, 0.)); vec3 nl = normalize(vec3(g, h + .02)), n = vec3(R * nl.xy, nl.z);
  float aa = 1.4 / px;
  // ---- 地の色と模様（形と一緒に回る）
  vec3 base = cB, shade = cS, lite = cL, P = kind == 0 ? vec3(q, h) : normalize(vec3(q, .72)), emis = vec3(0.); float gloss = 1., sheen = 0.;
  float faceArea = vC.w * (1. - smoothstep(.34, .56, length((q - vec2(0., kind == 2 ? .1 : 0.)) * vec2(.85, 1.15))));
  float pm = 0.; vec3 pc = lite;                                                    // 模様の濃さと色
  if (kind == 3) {
    // たまご：真珠の殻に、波と水玉、または結んだリボン
    vec3 cream = vec3(.86, .70, .58);
    base = mix(cream, cL, .36); lite = vec3(1., .95, .88); shade = mix(cS, vec3(.62, .40, .52), .55); pc = mix(cB, cD, .45); sheen = .8;
    float a5 = aa * 1.2;
    if ((pat & 1) == 0) {
      float y = q.y + .47 + .10 * q.x * q.x, z = abs(fract(q.x * 2.3 + .5) - .5) * .30 - .075;
      pm = smoothstep(a5, -a5, abs(y - z) - .055);                                  // ぎざぎざ＝ここが割れそう
      vec2 u = vec2(fract(q.x * 2.3) - .5, 0.); float dd = min(length(vec2(u.x / 2.3, y + .19)), length(vec2(u.x / 2.3, y - .245)));
      vec2 k = vec2(abs(q.x) - .27, q.y - .66); dd = min(dd, min(length(k) , length(q - vec2(0., .80))) );
      pm = max(pm, smoothstep(a5, -a5, dd - .062));
    } else {
      float y = q.y + .46 + .10 * q.x * q.x, b = abs(y) - .115;
      pm = smoothstep(a5, -a5, b); pc = mix(mix(cB, cD, .45), cL, .75 * smoothstep(.030, .018, abs(abs(y) - .078)));
      vec2 k = vec2(abs(q.x), q.y + .46); vec2 l = mat2(.92, -.38, .38, .92) * (k - vec2(.200, .040)); float loop = length(l / vec2(.195, .135)) - 1.;
      vec2 tl = mat2(.80, .60, -.60, .80) * (k - vec2(.13, -.15)); float tail = max(abs(tl.x) - .055, abs(tl.y) - .15);
      float edge = min(loop * .135, tail); pm = max(pm, smoothstep(a5, -a5, edge));
      pc = mix(pc, mix(mix(cB, cD, .25), cD, .10 + .75 * smoothstep(-.35, -.85, loop) + .75 * smoothstep(-.03, .0, edge)), smoothstep(a5, -a5, edge));
      pc = mix(pc, cL, smoothstep(a5, -a5, length(k) - .075));
    }
  } else if (pat == 1) {
    vec3 ax = vec3(.26, .88, .40); float s = dot(P, ax), w = aa * 1.3;
    pm = max(smoothstep(w, -w, abs(s - .16) - .15), smoothstep(w, -w, abs(abs(s - .16) - .40) - .055));
  } else if (pat == 2) {
    vec3 p = abs(mat3(.86, .30, -.41, -.17, .93, .32, .48, -.21, .85) * P); vec3 d3 = vec3(.5257 * p.y + .8507 * p.z, .5257 * p.z + .8507 * p.x, .5257 * p.x + .8507 * p.y);
    float d = max(d3.x, max(d3.y, d3.z)), w = aa * .5; pm = smoothstep(.945 - w, .945 + w, d) * (kind == 0 ? 1. : .9);
  } else if (pat == 3) {
    float rad = sqrt(rr), an = atan(q.y, q.x + 1e-5), s = sin(an * 3. + 6.2 * asin(min(rad, .999))), w = 4.2 * aa / max(rad, .12);
    pm = smoothstep(-w, w, s) * smoothstep(.02, .16, rad);
  } else if (pat == 4) {
    // きらきら入り：透けた樹脂の中に、奥行きの違う2層のかけら
    base = mix(cB, cS, .16); float k = 0.; vec2 view = R * g;
    for (int i = 0; i < 2; i++) {
      float fi = float(i); vec2 u = (q * (1. - .22 * h * (1. + fi)) ) * (3.6 + 1.7 * fi) + seed * 37. + fi * 9.; vec2 id = floor(u), f = fract(u) - .5; float a = h1(id), b = h1(id + 17.3); f -= (vec2(a, b) - .5) * .55;
      float c = cos(a * 6.3), s = sin(a * 6.3); f = abs(mat2(c, s, -s, c) * f); float r = .13 + .16 * b;
      float st = smoothstep(r, r * .35, f.x + f.y + 2.2 * sqrt(f.x * f.y)); float tw = .35 + .65 * pow(.5 + .5 * sin(uT * (1.2 + a) + b * 40. + dot(vC.xy, vec2(9., 7.))), 3.);
      k += st * tw * step(.30, h1(id + 5.1)) * (1. - .35 * fi);
    }
    k *= smoothstep(.02, .3, h); emis += mix(cL, vec3(1., .93, .74), .6) * k * .85 * (1. - faceArea);
  } else if (pat == 5) sheen = 1.;
  if (kind != 3) pm *= 1. - .92 * faceArea * (pat == 3 ? 1. : .9);
  vec3 iri = .5 + .5 * cos(6.283 * (vec3(0., .36, .70) + n.z * 1.15 + n.x * .28 - n.y * .22));
  if (sheen > 0.) { base = mix(base, vec3(.98, .88, .84), .30 * sheen * step(float(kind), 2.5)); base = mix(base, base * (.62 + .76 * iri), .55 * sheen); }
  base = mix(base, pc, pm * (kind == 3 ? .92 : .74)); shade = mix(shade, kind == 3 ? cS : mix(cS, cB, .55), pm * .8); lite = mix(lite, vec3(1., .97, .90), pm * .35);

  // ---- 光：左上からの暖かい主光、空と地面の回り込み
  float d = dot(n, uL), w = sat(d * .60 + .40), soft = kind == 1 ? 1. : kind == 2 ? .22 : 0.;
  vec3 alb = mix(shade, base, smoothstep(.04, .62, w)); alb = mix(alb, lite, .42 * smoothstep(.62, 1., w));
  vec3 amb = mix(uGr, uSky, smoothstep(-1., 1., n.y + .35 * n.z));
  vec3 c = alb * (uKey * (.20 + 1.0 * w * w) + amb * (.62 + .2 * n.z));
  // 薄い所を通って反対側へ抜ける光（樹脂の透け）
  float th = smoothstep(.15, 1., dot(n, normalize(vec3(-uL.xy * 1.05, .42)))); c += mix(cB, cL, .45) * uKey * th * th * (.50 - .2 * soft) * (1. - .5 * ao);
  // 縁：下は少し沈め、上は空色に光らせる
  float fr = 1. - nl.z, f3 = fr * fr * fr; c *= 1. - .34 * smoothstep(.45, 1., fr) * (.55 - .45 * n.y);
  c += uRim * f3 * (.20 + .55 * sat(n.y * .8 + .35)) * (.8 + .9 * uGlow); c += cL * uKey * .28 * smoothstep(.5, .95, fr) * sat(d + .25);
  // 山の奥ほど、色相をずらした宝石のような濃い色へ沈む（場面の光の色は掛けない）
  vec3 dc = kind == 3 ? mix(mix(cD, vec3(.80, .52, .50), .62), cD, pm * .8) : mix(cD, mix(cD, cL, .30), pm); float dl = max(uKey.r, max(uKey.g, uKey.b)) * .5 + .5;
  c = mix(c, dc * (.52 + .78 * w) * dl + uRim * f3 * .22 + dc * th * .22, ao * (.72 + .14 * sat(-n.y)));

  // ---- 内側の光（触った子・たまごの鼓動）
  float bt = fract(uT * .62 + seed * 3.), beat = exp(-9. * bt) + .7 * exp(-9. * fract(bt - .22)) * step(.22, bt);
  float em = lit + (kind == 3 ? .10 + .22 * beat : 0.), core = .35 + .65 * nl.z * nl.z;
  vec3 gc = kind == 3 ? mix(cB, vec3(1., .66, .30), .60) : cB;
  gc = mix(gc, base, kind == 3 ? .30 + .5 * pm : .25 + .35 * pm); c = mix(c, gc * (.66 + .40 * core) + lite * (kind == 3 ? .05 : .17) * core * core, sat(em * .84));
  c += gc * em * (.05 + .07 * uGlow) + mix(cB, lite, .35) * fr * fr * em * .30;

  // ---- 窓形の映り込みと、つや
  vec3 rf = vec3(2. * n.z * n.xy, 2. * n.z * n.z - 1.); float rw = dot(rf, uW), ew = 3.4 / px; vec2 uv = vec2(dot(rf, uWr), dot(rf, uWu)) / max(rw, .12);
  vec2 wv = abs(uv) - vec2(.30, .36); float box = length(max(wv, 0.)) + min(max(wv.x, wv.y), 0.) - .10, k1 = ew + .30 * soft;
  float win = smoothstep(k1, -k1 * .6, box) * step(.12, rw); float bar = smoothstep(.030 - ew * .5, .030 + ew, min(abs(uv.x), abs(uv.y)) );
  win *= mix(1., .35 + .65 * bar, step(float(kind), .5)) * (.78 + .22 * sat(uv.y + .5));
  float broad = pow(sat(dot(n, normalize(uL + vec3(0., 0., 1.)))), 14.);
  vec3 hi = mix(uKey, vec3(1., .96, .90), .6);
  c += hi * broad * (.13 + .12 * soft + .10 * sheen); c = mix(c, hi * 1.02, win * mix(.86, .46, soft) * (1. - .45 * ao));
  float low = smoothstep(.86, 1., dot(n, normalize(vec3(-uL.x * .95, -uL.y * .95, .52)))); c += (cL * .5 + uSky * .3) * low * low * .42 * (1. - ao * .6);
  c += emis * (.5 + .5 * uGlow + .4 * lit);

  // ---- 顔
  if (vC.w > .5) {
    float fs = kind == 0 ? 1.32 : kind == 3 ? .88 : kind == 1 ? 1.10 : 1.18; vec2 f0 = q - vec2(0., kind == 2 ? .10 : kind == 3 ? .16 : .02) - vB.zw * .07, f = f0 / fs;
    float fp = px * fs, a = 1.1 / fp, cl = vA.w, slp = cl; vec3 ink = mix(vec3(.055, .022, .065), cS * .16, .35);
    float light = mix(.62 + .38 * sat(dot(amb + uKey, vec3(.33))), 1., sat(lit)); light *= 1. - .35 * ao;
    float ax = abs(f.x), sx = f.x < 0. ? -1. : 1.;
    vec2 ck = vec2(ax - .47, f.y + .165) / vec2(.150, .110); c = mix(c, mix(vec3(1., .26, .30), vec3(.80, .035, .13), sat((cB.r - cB.g) * 1.5 - .45) * step(float(kind), 2.5)) * light, .68 * smoothstep(1.15, .35, length(ck)));
    // 目：まぶたが上から下りて、閉じると下向きの弧になる
    vec2 e = vec2(f.x - sx * .275, f.y - .035) - vB.zw * .02; const float rx = .118, ry = .158;
    float el = (length(e / vec2(rx, ry)) - 1.) * rx, xc = clamp(e.x, -rx * 1.12, rx * 1.12), u = xc / rx;
    float cv = mix(-.055, .078, smoothstep(.50, .92, cl)), yl = mix(ry * 1.12, -ry * .52, cl) + cv * u * u, sl = 2. * cv * u / rx;
    float open = smoothstep(a, -a, max(el, e.y - yl)) * (1. - smoothstep(.72, .95, cl));
    vec3 ec = mix(ink, mix(ink, cB, .42) , smoothstep(.02, -ry * 1.05, e.y) * .85); c = mix(c, ec * light, open * .97);
    vec2 lh = vec2(uL.x * vC.x + uL.y * vC.y, -uL.x * vC.y + uL.y * vC.x); lh = normalize(lh);
    float g1 = smoothstep(a, -a, length(e - lh * .062) - .048), g2 = smoothstep(a, -a, length(e + lh * .075) - .022);
    c = mix(c, vec3(.98, .94, .90) * mix(light, 1., .6), max(g1, g2 * .75) * open);
    float t = max(.030, .95 / fp), ln = length(vec2(e.x - xc, (e.y - yl) / sqrt(1. + sl * sl))) - t; c = mix(c, ink * light, smoothstep(a, -a, ln) * smoothstep(.25, .7, cl));
    // 口：にっこり。光ると嬉しくて開く
    vec2 m = vec2(f.x, f.y + .135); float mw = .115 - .03 * slp, mx = clamp(m.x, -mw, mw), my = 4.6 * mx * mx * (1. + slp * .3) - .045, op = smoothstep(.35, .9, lit) * (1. - slp) * .13;
    float ml = length(vec2(m.x - mx, (m.y - my) / sqrt(1. + 84. * mx * mx))) - max(.026, .85 / fp);
    if (op > .001) { float v = m.x / (mw * 1.12), bot = my - op * (1. - v * v), top = .012 + .2 * mx * mx, sd = max(max(m.y - top, bot - m.y), abs(m.x) - mw); ml = min(ml, sd);
      vec3 mc = mix(vec3(.42, .035, .07), vec3(1., .32, .32), smoothstep(-.02, -.07, m.y + op * .25)); c = mix(c, mc * light, smoothstep(a, -a, ml)); }
    else c = mix(c, ink * light, smoothstep(a, -a, ml) * .95);
  }
  // ---- 明るすぎる所は色味を残して丸め、sRGB へ
  float mx = max(c.r, max(c.g, c.b)), k = max(mx, 1.); c = mix(c / k, vec3(1., .965, .90), min(.5, (k - 1.) * .30)) * .985;
  c = max(1.055 * pow(max(c, 1e-5), vec3(.41666)) - .055, 0.);
  o = vec4(c * cov, cov); vec3 us = sqrt(uSh); o += vec4(us, 1.) * sh * (1. - cov);
}`;

// 影：物より先に、少し大きく下へずらした柔らかい暗がり。隙間が深い色で埋まる。光っている子の周りは影の代わりに光がもれる
const VS_S = `#version 300 es
precision highp float;${COMMON}
out vec2 q; flat out vec4 v; flat out vec3 cB;
void main(){ q = aQ; vec2 w = aQ * (1.40 + .22 * a2.z) + vec2(.06, -.13); gl_Position = vec4((uP * vec3(place(w), 1.)).xy, 0., 1.); int c = int(a1.z + .5); cB = uBase[c]; v = vec4(a2.x, a2.z, a1.y, 0.); }`;
const FS_S = `#version 300 es
precision highp float; in vec2 q; flat in vec4 v; flat in vec3 cB; out vec4 o; uniform vec3 uSh; uniform float uGlow;
void main(){ float d = 1. - min(dot(q, q), 1.), a = d * d * (3. - 2. * d) * (.62 + .42 * v.y); a = min(a * 1.15, .97);
  float l = v.x * (.55 + .35 * uGlow); vec3 c = sqrt(uSh) * (1. - .35 * v.y); o = vec4(c * a * (1. - l * .6) + sqrt(cB) * d * d * l, a * (1. - l * .35)); }`;

// 光のにじみ（加算）。隣の子の上にも色がこぼれる
const VS_G = `#version 300 es
precision highp float;${COMMON}
uniform float uGlow; out vec2 q; flat out vec3 c;
void main(){ q = aQ; float bt = fract(uT * .62 + a3.x * 3.), beat = exp(-9. * bt) + .7 * exp(-9. * fract(bt - .22)) * step(.22, bt), egg = step(2.5, a1.y);
  float k = a2.x * (.20 + .34 * uGlow) + egg * (.05 + .10 * beat) * (.6 + .8 * uGlow); int i = int(a1.z + .5);
  c = sqrt(mix(uBase[i], vec3(1., .70, .36), egg * .55)) * k * (1. - .5 * a2.z);
  gl_Position = k < .012 ? vec4(2., 2., 0., 1.) : vec4((uP * vec3(a0.xy + aQ * a1.x * (1.55 + .95 * max(a2.x, .35 * egg)), 1.)).xy, 0., 1.); }`;
const FS_G = `#version 300 es
precision highp float; in vec2 q; flat in vec3 c; out vec4 o;
void main(){ float d = 1. - min(length(q), 1.); o = vec4(c * (d * d * (.55 + .75 * d)), 0.); }`;

const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const DEFAULT_ENV = { key: [1, 0.94, 0.84], keyDir: [-0.5, 0.65, 0.6], sky: [0.42, 0.55, 0.72], ground: [0.30, 0.26, 0.30], shadow: [0.03, 0.02, 0.09], glow: 0 };

// 6色それぞれの 地・影・光（影は黒くせず、少し青紫寄りの濃い色へ。光は黄み寄りの淡い色へ）
// 山の奥での色：暗くして濁らせず、黄→山吹、橙→珊瑚、桃→赤紫、緑→青緑、水色→瑠璃、紫→菫 へ。明るさも色相も互いに離す
const DEEP = [[0.55, 0.215, 356], [0.655, 0.20, 40], [0.775, 0.168, 74], [0.63, 0.125, 172], [0.56, 0.155, 248], [0.50, 0.195, 298]];
function palettes(dark = 0) {
  const B = [], S = [], L = [];
  for (const [l, c, h] of ITEM_COLORS) {
    const cool = ((285 - h + 540) % 360) - 180, warm = ((85 - h + 540) % 360) - 180;
    const y = Math.max(0, 1 - Math.abs(h - 75) / 60), w = dark * y, hh = h - 10 * w, gain = 1 + 0.45 * w + 0.10 * dark; // 黄と橙は暗くすると茶色に見えるので、影も夜も 明るめ・赤み寄りに保つ
    const up = v => v.map(x => x * gain);
    B.push(...up(oklin(l, c * (1.06 + 0.12 * w), hh)));
    S.push(...up(oklin(l * (0.68 + 0.20 * y), Math.min(0.21, c * (1.10 + 0.22 * y)), h + clamp(cool, -22 - 20 * y, 22))));
    L.push(...oklin(Math.min(0.955, l + 0.15), c * 0.62, h + clamp(warm, -12, 12)));
  }
  return [B, S, L, DEEP.flatMap(v => oklin(...v))].map(v => new Float32Array(v));
}

export class BodyPass {
  constructor(draw) {
    this.draw = draw; this.d = new Float32Array(CAP * F); this.n = 0; this.env = DEFAULT_ENV; this.t = 0;
    this.pal = palettes(); this._dark = 0; this.gen = -1; this._dirty = true; this._lit = false; this._e = {};
  }
  _init(gl) {
    const D = this.draw; this.gen = D.gen;
    this.body = D.program(VS, FS); this.shade = D.program(VS_S, FS_S); this.halo = D.program(VS_G, FS_G);
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.set = []; this.k = 0;                          // 3フレーム分の入れ物を順に使う
    for (let i = 0; i < 3; i++) {
      const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, this.d.byteLength, gl.DYNAMIC_DRAW);
      for (let a = 0; a < 4; a++) { gl.enableVertexAttribArray(a + 1); gl.vertexAttribPointer(a + 1, 4, gl.FLOAT, false, F * 4, a * 16); gl.vertexAttribDivisor(a + 1, 1); }
      this.set.push({ vao, buf });
    }
    gl.bindVertexArray(null);
  }

  begin() { this.n = 0; this._dirty = true; this._lit = false; }

  push(x, y, angle, r, kind, color, o) {
    if (this.n >= CAP || kind > 3 || !(r > 0)) return;
    const d = this.d; let i = this.n++ * F; o = o || DEFAULT_ENV;
    const seed = o.seed || 0, pat = o.pattern || 0, lit = clamp(o.lit || 0, 0, 1), c = Math.cos(angle), s = Math.sin(angle), look = o.look;
    let lx = 0, ly = 0;
    if (look) { const dx = look.x - x, dy = look.y - y, l = Math.hypot(dx, dy) + r * 2; lx = (dx * c + dy * s) / l; ly = (dy * c - dx * s) / l; }
    // 顔：星・ハート・たまごは全員。玉は模様が顔の邪魔をしない つや・きらきら・真珠 のうち6割（全体の約3割）
    const face = kind !== 0 || ((pat === 0 || pat >= 4) && (seed * 7.13) % 1 < 0.6) ? 1 : 0;
    d[i++] = x; d[i++] = y; d[i++] = c; d[i++] = s;
    d[i++] = r * (o.scale === undefined ? 1 : o.scale); d[i++] = kind; d[i++] = color; d[i++] = pat;
    d[i++] = lit; d[i++] = clamp(o.eye || 0, 0, 1); d[i++] = clamp(o.ao || 0, 0, 1); d[i++] = o.squash || 0;
    d[i++] = seed; d[i++] = lx; d[i++] = ly; d[i] = face;
    if (lit > 0.03 || kind === 3) this._lit = true;
  }

  // 場面の光を、どんな場面でも物の色が読める範囲へ整える
  _light(env) {
    const e = env || DEFAULT_ENV, o = this._e, mx = v => Math.max(v[0], v[1], v[2], 1e-3), fit = (v, a, b) => { const m = mx(v), k = clamp(m, a, b) / m; return [v[0] * k, v[1] * k, v[2] * k]; },
      pale = (v, k) => { const g = Math.max(v[0], v[1], v[2]) * 0.92; return v.map(x => x + (g - x) * k); }; // 色付きの光で黄や橙が茶色く濁らないよう、少し白へ寄せる
    o.key = pale(fit(e.key, 0.72, 1.14), 0.72); o.sky = pale(fit(e.sky, 0.42, 0.66), 0.66); o.ground = pale(fit(e.ground, 0.26, 0.42), 0.60); o.rim = fit(e.sky, 0.30, 0.70); o.shadow = fit(e.shadow, 0.03, 0.12); o.glow = clamp(e.glow || 0, 0, 1);
    let L = norm(e.keyDir); if (L[1] < 0) L = [-L[0], -L[1], -L[2]]; L[2] = clamp(Math.abs(L[2]), 0.35, 0.8); L = o.L = norm(L);
    o.W = norm([L[0] * 1.02, L[1] * 1.1, L[2] * 0.95]); o.Wr = norm(cross([0, 1, 0], o.W)); o.Wu = cross(o.W, o.Wr);
    const dark = clamp((1.02 - mx(o.key)) / 0.36, 0, 1); if (Math.abs(dark - this._dark) > 0.01) { this._dark = dark; this.pal = palettes(dark); }
    return o;
  }

  _run(gl, u, P) {
    if (this.gen !== this.draw.gen) { this._init(gl); this._dirty = true; }
    if (this._dirty) { this.k = (this.k + 1) % 3; gl.bindBuffer(gl.ARRAY_BUFFER, this.set[this.k].buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, this.n * F); this._dirty = false; }
    const Q = this[P], U = Q.u, e = this._e; gl.useProgram(Q.p); gl.bindVertexArray(this.set[this.k].vao);
    const v3 = (n, v) => { if (U[n]) gl.uniform3f(U[n], v[0], v[1], v[2]); }, f1 = (n, v) => { if (U[n]) gl.uniform1f(U[n], v); };
    gl.uniformMatrix3fv(U.uP, false, u.proj); f1('uT', this.t % 3600); f1('uPx', u.proj[0] * u.vw * u.dpr / 2); f1('uGlow', e.glow);
    v3('uKey', e.key); v3('uL', e.L); v3('uSky', e.sky); v3('uGr', e.ground); v3('uSh', e.shadow); v3('uRim', e.rim); v3('uW', e.W); v3('uWr', e.Wr); v3('uWu', e.Wu);
    if (U.uBase) gl.uniform3fv(U.uBase, this.pal[0]); if (U.uShade) gl.uniform3fv(U.uShade, this.pal[1]); if (U.uLite) gl.uniform3fv(U.uLite, this.pal[2]); if (U.uDeep) gl.uniform3fv(U.uDeep, this.pal[3]);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); gl.bindVertexArray(null);
  }

  shadows(env) { if (env) this.env = env; if (!this.n) return; this._light(this.env); this.draw.custom((gl, u) => this._run(gl, u, 'shade')); }
  flush(env, t = 0) {
    if (env) this.env = env; this.t = t; if (!this.n) return;
    this._light(this.env); this.draw.custom((gl, u) => { this._run(gl, u, 'body'); if (this._lit) this._run(gl, u, 'halo'); });
  }
}
