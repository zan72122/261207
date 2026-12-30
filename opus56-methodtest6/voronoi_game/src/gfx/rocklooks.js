// 岩の外がわの色。kind 0=砂岩 1=ぬれた青灰色の石 2=うす紫の石。a=地の色 b=濃い所 c=明るいしま
import { oklch } from './color.js';
export const LOOKS = {
  valley: { kind: 0, a: oklch(0.8, 0.062, 74), b: oklch(0.72, 0.07, 62), c: oklch(0.88, 0.042, 84) },
  waterside: { kind: 1, a: oklch(0.66, 0.036, 236), b: oklch(0.55, 0.042, 252), c: oklch(0.8, 0.03, 205) },
  cave: { kind: 2, a: oklch(0.78, 0.045, 306), b: oklch(0.67, 0.055, 292), c: oklch(0.88, 0.03, 340) },
};
