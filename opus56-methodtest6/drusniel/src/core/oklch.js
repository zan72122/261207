/** OKLCH ("L C H" or [L, C, H]) to linear Rec. 709, pulled into gamut by lowering chroma. */
export function oklch(value) {
  const [L, C, H] = typeof value === 'string' ? value.trim().split(/\s+/).map(Number) : value;
  let chroma = C, rgb;
  for (let i = 0; i < 24; i++) {
    const a = chroma * Math.cos(H * Math.PI / 180), b = chroma * Math.sin(H * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
    if (rgb.every((v) => v >= 0 && v <= 1)) break;
    chroma *= 0.94;
  }
  return rgb.map((v) => Math.min(1, Math.max(0, v)));
}
