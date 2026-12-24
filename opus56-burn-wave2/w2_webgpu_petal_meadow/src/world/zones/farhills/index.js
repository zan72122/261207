// Ring 2 奥「丘陵の連続」：稜線の礼拝堂、古城の跡、水道橋、南の果樹園の里。全方位の地平線に物語を置く
import { defineArch } from '../../grammar.js';
import { defineParts } from './parts.js';
import { defineLandmarks } from './landmarks.js';
import { defineCottages } from './cottages.js';
import { plan, CH, CA, WT } from './plan.js';
import { wallReset, flushWalls } from './settle.js';
import { sight, flushFields, tidy } from './util.js';
import { buildNorth } from './north.js';
import { buildWest } from './west.js';
import { buildEast } from './east.js';
import { buildSouth } from './south.js';
import { planSlope, buildSlope } from './slope.js';
export const zone = {
  id: 'farhills', layout(c) { plan(c); planSlope(c); },
  build(c) { defineArch(c.kit); defineParts(c.kit); defineLandmarks(c.kit); defineCottages(c.kit); wallReset(); c._h = []; c._t = []; c._sight = []; c._w = []; c._extra = []; buildNorth(c); buildWest(c); buildEast(c); buildSouth(c); buildSlope(c); flushFields(c); flushWalls(c); tidy(c);
    c.world.farhillsSight = [['chapel', sight(c, CH.x, CH.z, c.h(CH.x, CH.z) + 37)], ['chapel_nave', sight(c, CH.x, CH.z, c.h(CH.x, CH.z) + 4)], ['ruin_keep', sight(c, CA.x - 11, CA.z, c.h(CA.x, CA.z) + 29)], ['ruin_belvedere', sight(c, CA.x + 12, CA.z - 14, c.h(CA.x, CA.z) + 31)], ['watchtower', sight(c, WT.x, WT.z, c.h(WT.x, WT.z) + 35)], ...(c._sight || [])]; },
};
