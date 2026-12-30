import { bakeRows } from './bake.js';

self.onmessage = ({ data: { recipe, size, y0, y1 } }) => {
  const r = bakeRows(recipe, size, y0, y1);
  self.postMessage(r, [r.height.buffer, r.surface.buffer]);
};
