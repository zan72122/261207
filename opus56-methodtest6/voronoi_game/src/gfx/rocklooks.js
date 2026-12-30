// 岩の外がわの色。kind 0=砂岩 1=ぬれた青灰色の石 2=うす紫の石。a=地の色 b=濃い所 c=明るいしま
import { oklch } from './color.js';
export const LOOKS = {
  valley: { kind: 0, a: oklch(0.82, 0.072, 74), b: oklch(0.75, 0.085, 62), c: oklch(0.91, 0.048, 86) },
  waterside: { kind: 1, a: oklch(0.75, 0.014, 210), b: oklch(0.67, 0.02, 230), c: oklch(0.88, 0.016, 180) },
  cave: { kind: 2, a: oklch(0.8, 0.058, 312), b: oklch(0.72, 0.066, 302), c: oklch(0.88, 0.042, 345) },
};
