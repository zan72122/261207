// Gestures. A pose is a flat array: torso values are ADDED to the walk/idle pose, arm and foot blocks REPLACE it by weight.
// Arm block: hand (3, arm lengths from the shoulder, chest frame, x = outwards), elbow pole (3), palm normal (3), wrist flex, deviation, shoulder lift.
export const HP = 0, HR = 3, SP = 6, CH = 9, NK = 12, HD = 15, AL = 18, AR = 30, FL = 42, FR = 46, NP = 50;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const ss = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
const pulse = (t, a, b, c, d) => ss(t, a, b) - ss(t, c, d);
/** write one arm. s: AL | AR */
export function arm(P, s, hx, hy, hz, px, py, pz, nx, ny, nz, flex = 0, dev = 0, lift = 0) { P[s] = hx; P[s + 1] = hy; P[s + 2] = hz; P[s + 3] = px; P[s + 4] = py; P[s + 5] = pz; P[s + 6] = nx; P[s + 7] = ny; P[s + 8] = nz; P[s + 9] = flex; P[s + 10] = dev; P[s + 11] = lift; }
const lerpArm = (P, s, A, B, k) => { for (let i = 0; i < 12; i++) P[s + i] = A[i] + (B[i] - A[i]) * k; };
const T1 = new Float32Array(12), T2 = new Float32Array(12);
/** where both hands go to carry something half as wide as `hw` (arm lengths), z = distance in front, y = height */
export function carry(P, c, y, z, up = .75) { const x = -c.sh + c.heldHW + .035; for (const s of [AL, AR]) arm(P, s, x, y, z, .75, -.65, -.45, -1, up, .05, .10); }
/** one arm cradles the thing against the chest while the other hand has the lantern */
export function cradle(P, s, c) { arm(P, s, -c.sh * .80, -.60, .52 + c.heldD * .25, .85, -.55, -.35, -.25, 1, .15, .12); }
function feetNeutral(o, c, pitch = 0, dy = 0) { const P = o.P; for (const s of [FL, FR]) { P[s] = 0; P[s + 1] = dy; P[s + 2] = 0; P[s + 3] = pitch; } o.wF = 1; }

export const MOVES = {
  give: { dur: 2.7, hand: 1.25, f(t, c, o) {
    const P = o.P, k = ss(t, .05, .95) - .55 * ss(t, 1.75, 2.6); o.wL = o.wR = ss(t, 0, .35);
    carry(P, c, -.50, .62); T1.set(P.subarray(AL, AL + 12)); carry(P, c, -.34, 1.02, 1.3); T2.set(P.subarray(AL, AL + 12)); T2[0] += .06 * ss(t, 1.35, 1.8);
    lerpArm(P, AL, T1, T2, k); lerpArm(P, AR, T1, T2, k); const b = pulse(t, .5, 1.15, 1.6, 2.5); P[HP + 2] = -.035 * b; P[HP + 1] = -.012 * b; P[HR] = .10 * b; P[SP] = .13 * b; P[CH] = .07 * b; P[NK] = .04 * b; P[HD] = .13 * b; } },
  receive: { dur: 2.7, hand: 1.25, f(t, c, o) {
    const P = o.P, k = ss(t, .2, .95), k2 = ss(t, 1.4, 2.3); o.wL = o.wR = ss(t, .1, .5); carry(P, c, -.40, .98, 1.5); T1.set(P.subarray(AL, AL + 12)); T1[0] += .05; carry(P, c, -.50, .62); T2.set(P.subarray(AL, AL + 12));
    lerpArm(P, AL, T1, T2, k2); lerpArm(P, AR, T1, T2, k2); const b = pulse(t, 1.35, 1.8, 1.95, 2.5); P[SP] = .04 * k * (1 - k2) + .05 * b; P[HD] = .16 * b + .06 * k * (1 - k2); P[NK] = .05 * b; P[HP + 2] = .02 * k * (1 - k2); } },
  wave: { dur: 2.9, f(t, c, o) {
    const P = o.P, s = c.busyR ? AL : AR, m = s === AL ? 1 : -1, k = pulse(t, 0, .55, 2.35, 2.9), w = pulse(t, .35, .7, 2.0, 2.5); o[s === AL ? 'wL' : 'wR'] = k; const a = Math.sin(t * 9.6 - .6) * w, a2 = Math.sin(t * 9.6 - 1.5) * w;
    arm(P, s, .62 + .19 * a * c.st.amp, .50 + .08 * c.st.amp - .04 * a * a, .30, .7, -.75, -.25, 0, .05, 1, .05, -.18 * a2, .10); P[CH + 2] = -.05 * m * k; P[SP + 2] = -.03 * m * k; P[HP] = -.03 * m * k; P[HD + 2] = .09 * m * k + .02 * a; } },
  joy: { dur: 2.5, f(t, c, o) {
    const P = o.P, k = pulse(t, 0, .5, 1.95, 2.5), hop = c.st.hop, w = pulse(t, .35, .6, 1.6, 2.0), u = Math.max(0, Math.sin((t - .45) * 7.2)), up = u * w; o.wL = k; o.wR = c.busyR ? 0 : k; if (c.holding) o.wL = o.wR = 0;
    for (const s of [AL, AR]) arm(P, s, -c.sh + (s === AL ? -.05 : .02), -.34 + (s === AL ? .05 : 0) + .03 * up, .36 - (s === AL ? 0 : .02), .85, -.8, -.1, -.45, .15, -1, .22, .2, .14 * k);
    feetNeutral(o, c, .55 * up * hop, .05 * up * Math.max(0, hop - 1)); o.wF = w > .01 ? 1 : 0; P[HP + 1] = (.055 * up * hop - .045 * Math.max(0, -Math.sin((t - .45) * 7.2)) * w * hop); P[HD] = -.10 * k; P[HD + 2] = .08 * k; P[CH] = -.05 * k; } },
  pour: { dur: 3.4, hand: 1.5, f(t, c, o) {
    const P = o.P, k = pulse(t, 0, 1.05, 2.6, 3.4); o.wR = k; o.wL = c.holding ? 0 : k; const e = ss(t, 1.0, 1.6) - ss(t, 2.3, 2.8);
    arm(P, AR, .02 - c.sh * .35, .30 + .06 * e, .88, .8, -.7, -.1, -.6, -.3, .6, .1, 0, .12); arm(P, AL, -c.sh * .75, -.08 + .05 * e, .74, .8, -.75, -.1, -.35, 1, .3, .25, 0, .05); c.tilt = .5 * e; P[HD] = -.16 * k; P[NK] = -.07 * k; P[CH] = -.06 * k; P[HP + 2] = .02 * k; feetNeutral(o, c, .28 * e, 0); o.wF = e > .01 ? 1 : 0; P[HP + 1] = .028 * e; } },
  wonder: { dur: 2.6, f(t, c, o) {
    const P = o.P, k = pulse(t, 0, .6, 2.0, 2.6), s = c.busyR ? AL : AR, m = s === AL ? 1 : -1; if (!c.holding) o[s === AL ? 'wL' : 'wR'] = k; arm(P, s, -c.sh * .80, .03, .42, .75, -.8, .15, -.15, .1, -1, .35, 0, .03);
    P[HD + 2] = .20 * m * k; P[NK + 2] = .06 * m * k; P[HD] = -.03 * k; P[CH + 2] = -.03 * m * k; P[HP] = .03 * m * k; P[HD + 1] = .10 * m * k; } },
  sit: { loop: true, f(t, c, o) {
    const P = o.P, b = Math.sin(t * 1.05), b2 = Math.sin(t * .7 + 1); P[HP + 1] = (c.seat + c.seatPad - c.hipsY) / c.LL; P[HP + 2] = 0; P[HR] = -.04; P[SP] = .05 + .012 * b; P[CH] = .02; P[HR + 2] = .012 * b2; P[CH + 2] = -.012 * b2;
    const z = .56, x = .02; P[FL] = x; P[FR] = x; P[FL + 1] = P[FR + 1] = 0; P[FL + 2] = z; P[FR + 2] = z * .88; P[FL + 3] = P[FR + 3] = 0; o.wF = 1; if (!c.holding) o.wL = 1; o.wR = c.holding && !c.lanternObj ? 0 : 1;
    arm(P, AL, -c.sh * .55, -.78, .60, .8, -.3, -.6, .05, -1, .2, .18); if (c.lanternObj) arm(P, AR, .06, -.62, .82, .85, -.4, -.5, -.6, -.8, .1, .1); else arm(P, AR, -c.sh * .62, -.76, .58, .8, -.3, -.6, .05, -1, .2, .18); } },
};
