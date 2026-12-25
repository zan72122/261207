// 区画 westvale：窪みの谷。花守の大桜と、花びらを集めて暮らす小屋
import { defineArch } from '../../grammar.js';
import { defineParts } from './parts.js';
import { defineRoofs } from './roof.js';
import { layout } from './plan.js';
import { buildSakura } from './area_sakura.js';
import { buildHut } from './area_hut.js';
import { buildTerrace } from './area_terrace.js';
import { buildVale } from './area_vale.js';
import { defineWestParts } from './parts_west.js';
import { defineFarTrees } from './fartrees.js';
import { layoutWest } from './plan_west.js';
import { buildWestHills } from './area_west.js';
import { flushDecor } from './lib.js';
export const zone = {
  id: 'westvale', layout(c) { layout(c); layoutWest(c); },
  build(c) { defineArch(c.kit); defineFarTrees(c.kit); defineParts(c.kit); defineRoofs(c.kit); defineWestParts(c.kit); c._late = []; c._sits = []; buildSakura(c); buildHut(c); buildTerrace(c); buildVale(c); buildWestHills(c); flushDecor(c); },
};
