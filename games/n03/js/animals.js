'use strict';
// ───────────────────────── 7. どうぶつたち（23種） ─────────────────────────
const PINK = 0xffa9ba, INK = 0x2a1c22, CREAM = 0xfff3e2, BLUSH = 0xff8fa3;
// 頭は首が原点・中心は y=.42、体は腰が原点。x>0 が向かって右
const headBase = (c, rx = .52, ry = .46, rz = .46) => ({ e: [0, .42, 0, rx, ry, rz], c });
const blush = (x = .33, y = .31, r = .1, c = BLUSH) => both({ e: [x, y, .36, r, r * .72, .2], c, soft: .045, a: .8, front: .1 });
const SPECIES = {
  rabbit: { s: .92, main: 0xfff0ea, belly: 0xffffff, voice: ['kyu', 1.25], eye: [.2, .42, .066],
    head: (c) => [headBase(c, .5, .44, .44), ...both({ s: [.17, .78, -.04, .105, .27, 1.34, -.08, .095], c, k: .1 }), ...both({ e: [.1, .27, .37, .12, .09, .08], c: 0xffffff, k: .06 })],
    hp: [...both({ s: [.19, .92, .06, .055, .272, 1.3, .03, .05], c: PINK, soft: .02, front: -.02 }), ...blush()],
    tail: (c) => [{ e: [0, .14, -.32, .13], c: 0xffffff, k: .04 }], nose: [0, .325, .04, .03, 0xff8aa0], mouth: [.24, .07] },
  bear: { s: 1.06, main: 0xb97a4b, belly: 0xf3d6a8, voice: ['bo', .72], eye: [.19, .44, .06],
    head: (c) => [headBase(c, .54, .47, .46), ...both({ e: [.38, .8, -.02, .17, .17, .1], c, k: .05 }), { e: [0, .29, .36, .21, .16, .16], c: 0xf3d6a8, k: .05 }],
    hp: [...both({ e: [.38, .81, .09, .1, .1, .07], c: 0xf3c79a, soft: .02, front: .02 }), ...blush(.36, .32)], tail: (c) => [{ e: [0, .12, -.29, .1], c, k: .04 }], nose: [0, .36, .062, .045, INK], mouth: [.235, .06] },
  chick: { s: .8, main: 0xffd84f, belly: 0xffec9c, voice: ['piyo', 1.7], eye: [.21, .45, .062], wing: 1, leg: 0xff9d3c,
    head: (c) => [headBase(c, .52, .48, .48), { s: [0, .86, 0, .07, .06, 1.03, -.04, .035], c, k: .06 }, { s: [-.03, .85, 0, .06, -.1, .98, -.02, .03], c, k: .06 }],
    hp: blush(.36, .33, .1, 0xff9f6b), tail: (c) => [{ s: [0, .16, -.24, .12, 0, .28, -.42, .05], c, k: .08 }], beak: [.33, .12, .075, .15, 0xff9430] },
  cat: { s: .94, main: 0xf6a552, belly: 0xfff1dd, voice: ['nya', 1.15], eye: [.21, .42, .066],
    head: (c) => [headBase(c, .53, .44, .44), ...both({ s: [.33, .72, -.02, .16, .42, .98, -.04, .03], c, k: .07 }), ...both({ e: [.09, .27, .36, .12, .09, .09], c: 0xfff1dd, k: .05 })],
    hp: [...both({ s: [.345, .74, .1, .08, .41, .91, .05, .02], c: PINK, soft: .02, front: .0 }), { e: [0, .8, .22, .035, .15, .3], c: 0xd9782a, soft: .02 }, ...both({ e: [.13, .79, .2, .03, .11, .3], rot: [0, 0, -.12], c: 0xd9782a, soft: .02 }), ...both({ e: [.53, .42, .05, .13, .026, .2], c: 0xd9782a, soft: .02 }), ...both({ e: [.52, .32, .05, .12, .024, .2], c: 0xd9782a, soft: .02 }), ...blush(.35, .3)],
    tail: (c) => [{ s: [0, .08, -.26, .07, .12, .1, -.5, .065], c, k: .05 }, { s: [.12, .1, -.5, .065, .24, .38, -.56, .06], c, k: .05 }, { s: [.24, .38, -.56, .06, .18, .56, -.52, .06], c: 0xfff1dd, k: .05 }], nose: [0, .325, .036, .026, 0xff7f8f], mouth: [.25, .075] },
  dog: { s: 1, main: 0xf6e2c4, belly: 0xffffff, voice: ['wan', .95], eye: [.2, .43, .063],
    head: (c) => [headBase(c, .5, .45, .45), ...both({ s: [.43, .7, -.02, .13, .58, .3, .04, .13], c: 0x9a5b34, k: .05 }), { e: [0, .28, .37, .2, .15, .17], c: 0xffffff, k: .06 }],
    hp: [{ e: [.22, .47, .36, .15, .17, .3], c: 0xb9764a, soft: .025, front: 0 }, ...blush(.36, .3)], tail: (c) => [{ s: [0, .12, -.27, .07, .02, .36, -.42, .045], c: 0x9a5b34, k: .05 }], nose: [0, .355, .06, .045, INK], mouth: [.225, .07] },
  pig: { s: .98, main: 0xffb3c2, belly: 0xffd4dc, voice: ['bu', .85], eye: [.22, .46, .058],
    head: (c) => [headBase(c, .54, .45, .45), ...both({ s: [.33, .74, .0, .12, .42, .86, .12, .075], c: 0xff97ad, k: .05 }), { s: [0, .33, .38, .15, 0, .33, .52, .14], c: 0xff8fa8, k: .05 }],
    hp: [...both({ e: [.052, .335, .66, .026, .042, .08], c: 0xc95574, soft: .012, front: .5 }), ...blush(.38, .32, .1, 0xff7f98)], tail: (c) => [{ s: [0, .16, -.28, .045, .07, .22, -.38, .04], c: 0xff97ad, k: .03 }, { s: [.07, .22, -.38, .04, -.02, .28, -.42, .03], c: 0xff97ad, k: .03 }], mouth: [.13, .08] },
  panda: { s: 1.04, main: 0xfff8f0, belly: 0xfff8f0, limb: 0x3b3440, voice: ['bo', .9], eye: [.2, .41, .058],
    head: (c) => [headBase(c, .55, .47, .46), ...both({ e: [.39, .8, -.02, .165, .165, .1], c: 0x3b3440, k: .04 }), { e: [0, .29, .37, .17, .12, .13], c: 0xffffff, k: .05 }],
    hp: [...both({ e: [.215, .405, .36, .118, .145, .3], rot: [0, 0, .5], c: 0x3b3440, soft: .018, front: 0 }), ...blush(.4, .28)], bp: [{ e: [0, .5, 0, .5, .12, .5], c: 0x3b3440, soft: .025 }], tail: () => [{ e: [0, .12, -.29, .1], c: 0xfff8f0, k: .04 }], nose: [0, .345, .05, .035, INK], mouth: [.24, .06] },
  lion: { s: 1.06, main: 0xffc65c, belly: 0xffe9b8, voice: ['gao', .66], eye: [.18, .44, .06],
    head: (c) => { const l = [headBase(c, .46, .42, .43)]; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + .24; l.push({ e: [Math.sin(a) * .47, .44 + Math.cos(a) * .45, -.1, .19, .19, .2], c: i % 2 ? 0xd9722e : 0xc75f27, k: .07 }); } l.push(...both({ e: [.36, .82, .06, .11, .11, .08], c, k: .03 }), ...both({ e: [.085, .28, .37, .12, .09, .09], c: 0xffe9b8, k: .05 })); return l; },
    hp: blush(.32, .32, .085), tail: (c) => [{ s: [0, .1, -.27, .05, .16, .3, -.46, .045], c, k: .04 }, { e: [.19, .4, -.48, .1, .12, .1], c: 0xd9722e, k: .03 }], nose: [0, .34, .052, .036, 0x7a3a24], mouth: [.255, .075] },
  fox: { s: .96, main: 0xf08a45, belly: 0xfff4e6, foot: 0x5a3a34, voice: ['kon', 1.2], eye: [.205, .43, .06],
    head: (c) => [headBase(c, .53, .43, .43), ...both({ s: [.32, .7, -.02, .17, .45, 1.08, -.04, .035], c, k: .07 }), { s: [0, .29, .3, .17, 0, .3, .5, .075], c: 0xfff4e6, k: .08 }],
    hp: [...both({ e: [.36, .22, .3, .25, .17, .4], c: 0xfff4e6, soft: .025, front: 0 }), ...both({ s: [.335, .74, .1, .085, .43, .98, .05, .02], c: 0x5a3a34, soft: .02, front: .0 }), ...blush(.37, .3, .085)], tail: (c) => [{ s: [0, .08, -.26, .08, .16, .24, -.52, .17], c, k: .08 }, { s: [.16, .24, -.52, .16, .24, .56, -.56, .06], c: 0xfff4e6, k: .06 }], nose: [0, .335, .045, .036, INK], mouth: [.235, .06] },
  penguin: { s: .92, main: 0x3f6fb5, belly: 0xffffff, voice: ['piyo', 1.1], eye: [.2, .44, .06], wing: 1, leg: 0xffa63d,
    head: (c) => [headBase(c, .52, .48, .47), { s: [0, .87, -.02, .05, .05, .99, -.08, .025], c, k: .05 }],
    hp: [...both({ e: [.19, .37, .36, .235, .29, .4], c: 0xffffff, soft: .02, front: 0 }), { e: [0, .22, .36, .3, .2, .4], c: 0xffffff, soft: .02, front: 0 }, ...blush(.35, .3)], tail: (c) => [{ s: [0, .06, -.24, .1, 0, .04, -.4, .04], c, k: .06 }], beak: [.34, .1, .055, .12, 0xffa63d] },
  sheep: { s: 1, main: 0xfff4e4, belly: 0xfff4e4, limb: 0xf3cda9, voice: ['mee', 1], eye: [.18, .4, .06], woolly: 1,
    head: () => { const l = [{ e: [0, .39, .05, .43, .4, .42], c: 0xf9d8b8 }]; for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 26 * 1.25, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .5 && y < .5) continue; l.push({ e: [x * .42, .46 + y * .4, z * .38 - .05, .155], c: 0xfff4e4, k: .035 }); } l.push(...both({ s: [.42, .46, .04, .08, .62, .36, .08, .075], c: 0xf9d8b8, k: .03 })); return l; },
    hp: blush(.29, .29, .085), tail: () => [{ e: [0, .16, -.34, .12], c: 0xfff4e4, k: .04 }], nose: [0, .325, .04, .026, 0xe58a86], mouth: [.25, .06] },
  koala: { s: .98, main: 0xaeb3d6, belly: 0xf4f1ff, voice: ['kyu', .85], eye: [.215, .45, .054],
    head: (c) => [headBase(c, .5, .45, .44), ...both({ e: [.5, .68, -.04, .235, .225, .13], c, k: .06 })],
    hp: [...both({ e: [.52, .67, .12, .15, .14, .1], c: 0xffd6e2, soft: .035, front: .02 }), ...blush(.34, .29)], tail: (c) => [{ e: [0, .1, -.28, .08], c, k: .05 }], nose: [0, .37, .075, .115, 0x3a3346], mouth: [.215, .055] },
  mouse: { s: .8, main: 0xcfc4e2, belly: 0xfff2f4, voice: ['chu', 1.6], eye: [.19, .42, .062],
    head: (c) => [headBase(c, .47, .43, .44), ...both({ e: [.43, .8, -.05, .26, .26, .07], c, k: .05 }), { s: [0, .31, .3, .15, 0, .32, .47, .06], c, k: .08 }],
    hp: [...both({ e: [.43, .8, .05, .18, .18, .07], c: 0xffb9c9, soft: .025, front: -.02 }), ...blush(.32, .3)], tail: () => [{ s: [0, .06, -.24, .035, .2, .1, -.5, .03], c: 0xffb9c9, k: .03 }, { s: [.2, .1, -.5, .03, .36, .32, -.56, .022], c: 0xffb9c9, k: .03 }], nose: [0, .34, .042, .04, 0xff8aa0], mouth: [.235, .055] },
  frog: { s: .9, main: 0x86cf5c, belly: 0xf3ffd2, voice: ['kero', .95], eye: [.27, .82, .068],
    head: (c) => [headBase(c, .57, .39, .44), ...both({ e: [.27, .8, .1, .165, .165, .15], c, k: .07 })],
    hp: [...both({ e: [.27, .82, .24, .118, .12, .16], c: 0xffffff, soft: .018, front: .1 }), { e: [0, .16, .3, .42, .17, .4], c: 0xf3ffd2, soft: .04, front: 0 }, ...blush(.41, .38, .1, 0xffa07a)], tail: () => [], mouth: [.34, .19] },
  tanuki: { s: 1, main: 0xb48a68, belly: 0xffeed3, limb: 0x5d4238, voice: ['pon', .9], eye: [.2, .42, .058],
    head: (c) => [headBase(c, .55, .44, .44), ...both({ e: [.38, .77, -.02, .16, .16, .1], c: 0x5d4238, k: .05 }), { e: [0, .28, .37, .17, .125, .14], c: 0xffeed3, k: .06 }],
    hp: [...both({ e: [.24, .385, .36, .19, .125, .3], rot: [0, 0, -.35], c: 0x5d4238, soft: .02, front: 0 }), ...both({ e: [.24, .565, .3, .13, .055, .3], rot: [0, 0, -.2], c: 0xffeed3, soft: .02, front: 0 }), ...both({ e: [.38, .78, .09, .085, .085, .06], c: 0xffd9b0, soft: .02, front: .02 }), ...blush(.42, .27, .085)],
    tail: (c) => [{ s: [0, .08, -.28, .1, .1, .16, -.5, .17], c, k: .06 }, { s: [.12, .19, -.56, .165, .18, .36, -.68, .1], c: 0x5d4238, k: .04 }], nose: [0, .345, .052, .038, INK], mouth: [.235, .06] },
  unicorn: { s: 1.02, main: 0xfffaf6, belly: 0xffffff, foot: 0xd8a8f0, voice: ['kira', 1.35], eye: [.22, .45, .066],
    head: (c) => [headBase(c, .47, .45, .45), { e: [0, .27, .36, .25, .17, .18], c: 0xffe3ea, k: .08 }, ...both({ s: [.31, .74, 0, .12, .4, .98, 0, .03], c, k: .05 }), { s: [0, .84, .2, .085, 0, 1.24, .34, .012], c: 0xffcf4d, k: .02 },
      { e: [.1, .88, .1, .17, .14, .17], c: 0xffa8cf, k: .04 }, { e: [.3, .77, .16, .13, .16, .13], c: 0xb9a4ff, k: .04 }, { e: [-.12, .9, .0, .17, .14, .18], c: 0x8fdcf2, k: .04 }, { e: [.06, .84, -.22, .2, .2, .2], c: 0xb9a4ff, k: .04 }, { e: [.42, .5, -.12, .15, .22, .19], c: 0xffa8cf, k: .04 }, { e: [.38, .2, -.16, .14, .2, .17], c: 0x8fdcf2, k: .04 }, { e: [0, .6, -.36, .22, .24, .18], c: 0xffa8cf, k: .04 }, { e: [.05, .28, -.38, .2, .22, .16], c: 0x8fdcf2, k: .04 }],
    hp: [...both({ e: [.07, .32, .56, .02, .026, .06], c: 0xe58aa6, soft: .01, front: .4 }), ...blush(.35, .33, .09)], tail: () => [{ s: [0, .1, -.27, .08, .1, .2, -.46, .13], c: 0xb9a4ff, k: .04 }, { s: [.12, .18, -.46, .12, .2, -.02, -.6, .08], c: 0xffa8cf, k: .04 }, { s: [.04, .24, -.44, .11, .1, .04, -.62, .06], c: 0x8fdcf2, k: .04 }], mouth: [.215, .07] },
  giraffe: { s: 1.02, main: 0xffd873, belly: 0xfff3d0, foot: 0xb9774a, voice: ['mee', .8], eye: [.2, .46, .06],
    head: (c) => [headBase(c, .47, .45, .43), { e: [0, .27, .36, .24, .165, .18], c: 0xfff0d2, k: .08 }, ...both({ s: [.13, .82, .02, .05, .16, 1.04, .02, .045], c, k: .04 }), ...both({ e: [.165, 1.1, .02, .085], c: 0xb9774a, k: .02 }), ...both({ s: [.38, .68, -.02, .09, .6, .78, -.02, .04], c, k: .05 })],
    hp: [{ e: [.32, .66, .2, .13, .1, .25], c: 0xe09a4e, soft: .02 }, { e: [-.3, .7, .16, .11, .12, .25], c: 0xe09a4e, soft: .02 }, { e: [-.02, .84, .1, .1, .09, .25], c: 0xe09a4e, soft: .02 }, { e: [.45, .38, .02, .12, .1, .2], c: 0xe09a4e, soft: .02 }, { e: [-.46, .4, .0, .12, .12, .2], c: 0xe09a4e, soft: .02 }, ...both({ e: [.08, .32, .55, .022, .028, .08], c: 0xb98a5a, soft: .01, front: .4 }), ...blush(.36, .33, .09)],
    bp: [{ e: [.26, .4, .1, .1, .12, .2], c: 0xe09a4e, soft: .02 }, { e: [-.27, .22, .08, .1, .1, .2], c: 0xe09a4e, soft: .02 }], tail: (c) => [{ s: [0, .14, -.26, .035, .1, .04, -.46, .035], c, k: .03 }, { e: [.11, .0, -.47, .06, .08, .06], c: 0xb9774a, k: .02 }], mouth: [.215, .08] },
  hippo: { s: 1.04, main: 0xc7a6e8, belly: 0xeedcff, voice: ['bu', .7], eye: [.2, .56, .056],
    head: (c) => [headBase(c, .5, .42, .42), { e: [0, .27, .24, .43, .25, .28], c, k: .12 }, ...both({ e: [.29, .84, -.04, .1, .11, .07], c, k: .04 })],
    hp: [...both({ e: [.17, .43, .46, .04, .03, .08], c: 0x9a78c2, soft: .012, front: .3 }), ...both({ e: [.29, .85, .03, .055, .06, .05], c: 0xffb9d2, soft: .015, front: .0 }), ...blush(.4, .36, .09)], tail: (c) => [{ e: [0, .12, -.28, .06], c, k: .04 }], mouth: [.2, .13] },
  polar: { s: 1.08, main: 0xf8fbff, belly: 0xffffff, voice: ['bo', .66], eye: [.19, .44, .058],
    head: (c) => [headBase(c, .53, .46, .45), ...both({ e: [.36, .79, -.02, .14, .14, .09], c, k: .05 }), { e: [0, .29, .37, .2, .15, .17], c: 0xffffff, k: .06 }],
    hp: [...both({ e: [.36, .8, .08, .08, .08, .06], c: 0xbfd6f2, soft: .02, front: .02 }), ...blush(.36, .32)], bp: [{ e: [0, .5, 0, .5, .075, .5], c: 0x7ab8f0, soft: .02 }], tail: (c) => [{ e: [0, .12, -.29, .09], c, k: .04 }], nose: [0, .36, .066, .046, 0x3a3f58], mouth: [.235, .06] },
  elephant: { s: 1.04, main: 0x9db8ee, belly: 0xe0eaff, voice: ['pao', 1.2], eye: [.19, .46, .06],
    head: (c) => [headBase(c, .47, .45, .43), ...both({ e: [.56, .48, -.06, .3, .33, .08], c, k: .06 }), { s: [0, .32, .38, .13, 0, .1, .56, .1], c, k: .08 }, { s: [0, .1, .56, .1, .06, .04, .74, .085], c, k: .05 }],
    hp: [...both({ e: [.57, .47, .04, .21, .24, .08], c: 0xffc3d6, soft: .03, front: .0 }), ...blush(.33, .3, .085)], tail: (c) => [{ s: [0, .14, -.26, .035, .06, .02, -.42, .03], c, k: .03 }], hush: 1 },
  dragon: { s: .98, main: 0x86dcb8, belly: 0xfff3bf, foot: 0x6cc9a4, voice: ['kyu', .8], eye: [.21, .48, .064],
    head: (c) => [headBase(c, .5, .44, .43), { e: [0, .28, .34, .26, .17, .2], c, k: .08 }, ...both({ s: [.2, .82, -.04, .06, .27, 1.06, -.1, .02], c: 0xffd98a, k: .03 }), ...both({ s: [.44, .58, -.06, .09, .68, .7, -.12, .03], c: 0x6cc9a4, k: .04 }), ...[0, 1, 2].map((i) => ({ e: [0, .86 - i * .17, -.14 - i * .14, .05, .12, .11], c: 0xffa8b8, k: .03 }))],
    hp: [...both({ e: [.09, .36, .55, .02, .024, .08], c: 0x4a9a7a, soft: .01, front: .4 }), ...blush(.36, .33, .09)], tail: (c) => [{ s: [0, .08, -.26, .14, .2, .06, -.56, .07], c, k: .06 }, { s: [.2, .06, -.56, .07, .36, .22, -.66, .02], c, k: .04 }, ...both({ s: [.16, .42, -.22, .05, .52, .66, -.3, .025], c: 0xffa8b8, k: .05 }), ...both({ s: [.2, .4, -.23, .05, .56, .44, -.3, .02], c: 0xffa8b8, k: .07 })], mouth: [.215, .1] },
  moonrabbit: { s: .94, main: 0xffeeb0, belly: 0xffffff, voice: ['kira', 1.2], eye: [.2, .42, .066],
    head: (c) => [headBase(c, .5, .44, .44), { s: [.17, .78, -.04, .105, .27, 1.34, -.08, .095], c, k: .1 }, { s: [-.17, .78, -.04, .105, -.3, 1.12, -.02, .095], c, k: .1 }, { s: [-.3, 1.12, -.02, .095, -.52, .98, .06, .08], c, k: .08 }, ...both({ e: [.1, .27, .37, .12, .09, .08], c: 0xffffff, k: .06 })],
    hp: [{ s: [.19, .92, .06, .055, .272, 1.3, .03, .05], c: 0xffc27a, soft: .02, front: -.02 }, { e: [0, .72, .36, .075, .085, .2], c: 0xffb84a, soft: .015, front: .1 }, ...blush()], tail: () => [{ e: [0, .14, -.32, .13], c: 0xffffff, k: .04 }], nose: [0, .325, .04, .03, 0xff8aa0], mouth: [.24, .07] },
  owl: { s: .9, main: 0xb79ce0, belly: 0xf4ebff, voice: ['pon', 1.3], eye: [.2, .44, .078], wing: 1, leg: 0xffb84a,
    head: (c) => [headBase(c, .53, .46, .45), ...both({ s: [.32, .76, .02, .12, .46, .98, .04, .03], c, k: .07 })],
    hp: [...both({ e: [.2, .44, .36, .2, .21, .4], c: 0xffffff, soft: .02, front: 0 }), ...blush(.38, .24, .085)], bp: [0, 1, 2].flatMap((i) => [-1, 0, 1].map((k) => ({ e: [k * .12 + (i % 2) * .06 - .03, .32 - i * .1, .26, .035, .025, .12], c: 0xc9b2ea, soft: .012, front: .1 }))), tail: (c) => [{ s: [0, .1, -.24, .11, 0, -.02, -.38, .05], c, k: .06 }], beak: [.34, .07, .06, .1, 0xffb84a] },
};
const SP_KEYS = Object.keys(SPECIES);

const _eyeG = new THREE.SphereGeometry(1, 18, 14), _lowG = new THREE.SphereGeometry(1, 12, 9), _smileG = new THREE.SphereGeometry(1, 22, 8, 0, TAU, Math.PI / 2, Math.PI / 2); // 上が平らな「笑った口」
const facing = (p, n, s, roll = 0) => { _q.setFromUnitVectors(_z, n); if (roll) _q.multiply(new THREE.Quaternion().setFromAxisAngle(_z, roll)); return new THREE.Matrix4().compose(p, _q.clone(), V3(...s)); };
function arcOnSurf(F, pts, r, c, push = .004) { const P = pts.map(([x, y]) => { const s = onSurf(F, x, y); return s.p.addScaledVector(s.n, push); }); return tinted(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 14, r, 6), c); }

const spCache = {};
function buildSpecies(key) {
  if (spCache[key]) return spCache[key];
  const d = SPECIES[key], c = d.main, limb = d.limb ?? c, foot = d.foot ?? d.leg ?? limb, o = { key, d };
  const headG = bakeSDF(d.head(c), d.hp || [], .034), F = headG.userData.F, extra = [];
  const [ex, ey, er] = d.eye, eyes = [], happy = [], smile = [], open = [];
  for (const sx of [-1, 1]) {
    const s = onSurf(F, ex * sx, ey), n = s.n.clone().lerp(_z, .45).normalize(), p = s.p.clone().addScaledVector(n, -er * .05);
    eyes.push(tinted(_eyeG, INK, facing(p, n, [er, er * 1.2, er * .5]))); // つややかな黒い目と光
    const up = V3(0, 1, 0), rt = V3().crossVectors(up, n).normalize(), u2 = V3().crossVectors(n, rt);
    eyes.push(tinted(_lowG, 0xffffff, facing(p.clone().addScaledVector(n, er * .44).addScaledVector(rt, -er * .3).addScaledVector(u2, er * .42), n, [er * .34, er * .36, er * .14])));
    eyes.push(tinted(_lowG, 0xffffff, facing(p.clone().addScaledVector(n, er * .44).addScaledVector(rt, er * .34).addScaledVector(u2, -er * .5), n, [er * .16, er * .17, er * .1])));
    const w = er * 1.25; happy.push(arcOnSurf(F, [[ex * sx - w, ey - er * .35], [ex * sx - w * .55, ey + er * .35], [ex * sx, ey + er * .62], [ex * sx + w * .55, ey + er * .35], [ex * sx + w, ey - er * .35]], er * .25, INK, .006));
  }
  if (d.nose) { const [x, y, rx, ry, col] = d.nose, s = onSurf(F, x, y); extra.push(tinted(_eyeG, col, facing(s.p, s.n.clone().lerp(_z, .4).normalize(), [rx, ry, .035]))); extra.push(tinted(_lowG, 0xffffff, facing(s.p.clone().add(V3(-rx * .3, ry * .35, .03)), s.n, [rx * .26, ry * .24, .01]))); }
  if (d.beak) { const [y, w, h, l, col] = d.beak, s = onSurf(F, 0, y); extra.push(tinted(_eyeG, col, TRS([0, y + h * .25, s.p.z], [.12, 0, 0], [w, h * .8, l]))); o.beakLow = tinted(_eyeG, 0xf07f2a, TRS([0, y - h * .45, s.p.z - .01], [-.2, 0, 0], [w * .8, h * .6, l * .8])); }
  if (d.mouth) {
    const [y, w] = d.mouth;
    if (key === 'frog') smile.push(arcOnSurf(F, [[-w, y + .02], [-w * .5, y - .055], [0, y - .075], [w * .5, y - .055], [w, y + .02]], .012, 0x3f6b2b));
    else for (const sx of [-1, 1]) smile.push(arcOnSurf(F, [[0, y], [sx * w * .14, y - w * .26], [sx * w * .42, y - w * .44], [sx * w * .72, y - w * .34], [sx * w * .92, y - w * .02]], .0092, INK));
    const ow = key === 'frog' ? .17 : w * 1.12, oy = y + (key === 'frog' ? .0 : -w * .06), s = onSurf(F, 0, oy - ow * .4), n = s.n.clone().lerp(_z, .35).normalize();
    const mp = s.p.clone().add(V3(0, ow * .4, .004)); open.push(tinted(_smileG, 0x8c2f3f, facing(mp, n, [ow * 1.12, ow * 1.02, .026]))); open.push(tinted(_lowG, 0xff8d99, facing(mp.clone().add(V3(0, -ow * .62, .012)), n, [ow * .56, ow * .27, .022])));
  } else if (d.hush) { const q = tinted(_lowG, INK, TRS([0, .4, 0], [0, 0, 0], .01)); smile.push(q); open.push(q); } else open.push(o.beakLow);
  o.head = headG; o.eyes = merge(eyes); o.happy = merge(happy); o.eyeY = ey; o.extra = extra.length ? merge(extra) : null; o.smile = smile.length ? merge(smile) : o.beakLow; o.open = merge(open);
  const bodyP = [{ e: [0, .25, 0, .32, .37, .28], c }, ...(d.tail(c) || [])];
  if (d.woolly) for (let i = 0; i < 30; i++) { const y = 1 - (i + .5) / 30 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; bodyP.push({ e: [Math.cos(a) * r * .28, .25 + y * .3, Math.sin(a) * r * .25, .13], c, k: .03 }); }
  o.body = bakeSDF(bodyP, [...(d.woolly ? [] : [{ e: [0, .2, .24, .22, .27, .2], c: d.belly, soft: .03, front: 0 }]), ...(d.bp || [])], .036);
  if (d.wing) o.arm = bakeSDF([{ e: [0, -.2, 0, .085, .27, .15], c: limb }], [], .032);
  else o.arm = bakeSDF([{ s: [0, 0, 0, .095, 0, -.3, .02, .11], c: limb }, ...(key === 'panda' ? [] : [])], [{ e: [0, -.36, .06, .075, .06, .1], c: key === 'panda' || key === 'tanuki' ? limb : (d.belly || c), soft: .03, a: .5 }], .03);
  o.leg = d.leg ? bakeSDF([{ s: [0, .02, 0, .05, 0, -.2, 0, .05], c: foot }, { e: [0, -.245, .08, .13, .05, .17], c: foot, k: .05 }], [], .026)
    : bakeSDF([{ s: [0, 0, 0, .135, 0, -.15, 0, .125], c: limb }, { e: [0, -.2, .07, .135, .095, .18], c: foot, k: .07 }], [], .03);
  return (spCache[key] = o);
}

const ARM_L = .4, SHO = [.27, .74], HIP = .29;
class Animal {
  constructor(key, parent) {
    const o = buildSpecies(key), d = o.d; this.key = key; this.o = o; this.s = d.s; this.voice = d.voice;
    const root = this.root = new THREE.Group(); root.rotation.order = 'ZYX';
    const bod = this.bod = new THREE.Group(); bod.position.y = HIP; root.add(bod);
    this.body = mesh(o.body, matPlush); bod.add(this.body);
    const head = this.head = new THREE.Group(); head.position.y = .52; bod.add(head); head.rotation.order = 'YXZ';
    head.add(mesh(o.head, matPlush)); if (o.extra) head.add(mesh(o.extra, matGloss, false));
    const eye = this.eye = new THREE.Group(); eye.position.y = o.eyeY; const em = mesh(o.eyes, matGloss, false); em.position.y = -o.eyeY; eye.add(em); head.add(eye);
    this.happyM = mesh(o.happy, matGloss, false); this.smileM = mesh(o.smile, matGloss, false); this.openM = mesh(o.open, matGloss, false); head.add(this.happyM, this.smileM, this.openM);
    this.arms = [-1, 1].map((sx) => { const a = mesh(o.arm, matPlush); a.position.set(sx * SHO[0], SHO[1] - HIP, .02); a.rotation.order = 'ZXY'; bod.add(a); return a; });
    this.legs = [-1, 1].map((sx) => { const a = mesh(o.leg, matPlush); a.position.set(sx * .155, .02, .02); bod.add(a); return a; });
    root.scale.setScalar(this.s);
    this.pos = root.position; this.yaw = 0; this.yawT = 0; this.tilt = 0; this.tiltV = 0; this.x = 0; this.gy = 0;
    this.p = { al: .25, ar: .25, alx: 0, arx: 0, ll: 0, lr: 0, hy: 0, hp: 0, hr: 0, sq: 0, st: 1 }; this.t = { ...this.p };
    this.sq = new Spring(0, 190, 13); this.hop = 0; this.hopV = 0; this.walk = rr(0, 6); this.ph = rr(0, 20);
    this.blinkT = rr(1, 4); this.blink = 0; this.mood = 'smile'; this.moodT = 0; this.state = 'wait'; this.st = 0; this.balloons = []; this.spin = 0; this.spinV = 0; this.look = null; this.vis = 1; this.grow = new Spring(1, 120, 11); this.growT = 1;
    this.hold = V3(); this.holdV = V3(); this.side = 1; this.slot = null; parent.add(root); this.setMood('smile');
  }
  setMood(m, t = 0) { if (t) { this.moodT = t; this.back = this.baseMood || 'smile'; } else this.baseMood = m; this.mood = m; const h = m === 'happy' || m === 'joy', op = m === 'joy' || m === 'wow'; this.eye.visible = !h; this.happyM.visible = h; this.openM.visible = op; this.smileM.visible = !op || !!this.o.d.beak; }
  jump(v = 3.2) { if (this.gy <= .001 && this.hopV <= 0) { this.hopV = v; this.sq.v -= 2.2; } }
  // 手の先（root から見た位置・縮尺こみ）
  pawLocal(i, out) { const sx = i ? 1 : -1, a = i ? this.p.ar : this.p.al, ax = i ? this.p.arx : this.p.alx, L = ARM_L * this.p.st; return out.set(sx * (SHO[0] + Math.sin(a) * L * Math.cos(ax)), SHO[1] - Math.cos(a) * L * Math.cos(ax), .04 + Math.sin(-ax) * -L).multiplyScalar(this.s); }
  pawWorld(i, out) { return this.pawLocal(i, out).applyEuler(this.root.rotation).add(this.pos); }
  update(dt, time) {
    const p = this.p, t = this.t; this.st += dt;
    for (const k in p) p[k] = damp(p[k], t[k], k[0] === 'a' ? 11 : 8, dt);
    if (this.moodT > 0 && (this.moodT -= dt) <= 0) this.setMood(this.back);
    // まばたき
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = rr(1.6, 5); this.blink = 1; } this.blink = Math.max(0, this.blink - dt * 6.5); const b = Math.sin(this.blink * Math.PI); this.eye.scale.y = 1 - b * .92;
    // とびはね・つぶれ
    if (this.hopV || this.gy > 0) { this.gy += this.hopV * dt; this.hopV -= 13 * dt; if (this.gy <= 0) { this.gy = 0; if (this.hopV < -1) this.sq.v += 3.2; this.hopV = 0; } }
    const sq = clamp(this.sq.step(t.sq, dt), -.4, .4), br = Math.sin(time * 2.1 + this.ph) * .012, g = this.grow.step(this.growT, dt);
    this.bod.scale.set(1 + sq * .55 - br * .5, 1 - sq + br, 1 + sq * .55 - br * .5); this.bod.position.y = HIP * (1 - sq * .5);
    this.head.rotation.set(p.hp, p.hy, p.hr + Math.sin(time * 1.3 + this.ph) * .025);
    this.arms[0].rotation.set(p.alx, 0, -p.al); this.arms[1].rotation.set(p.arx, 0, p.ar); this.arms[0].scale.y = this.arms[1].scale.y = p.st;
    this.legs[0].rotation.x = p.ll; this.legs[1].rotation.x = p.lr;
    this.spinV = damp(this.spinV, 0, 1.6, dt); this.spin += this.spinV * dt; if (Math.abs(this.spinV) < .6) { const n = Math.round(this.spin / TAU) * TAU; this.spin = damp(this.spin, n, 3, dt); }
    this.yaw = damp(this.yaw, this.yawT, 7, dt); this.root.rotation.set(0, this.yaw + this.spin, this.tilt); this.root.scale.setScalar(this.s * Math.max(.001, g));
  }
  lookAt(pt, amt = 1) { if (!pt) { this.t.hy = 0; this.t.hp = 0; return; } const dx = pt.x - this.pos.x, dy = pt.y - (this.pos.y + 1.2 * this.s), dz = pt.z - this.pos.z + 2.4; this.t.hy = clamp(Math.atan2(dx, dz) - this.yaw, -.8, .8) * amt; this.t.hp = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -.62, .3) * amt; }
  dispose() { this.root.parent && this.root.parent.remove(this.root); }
}
