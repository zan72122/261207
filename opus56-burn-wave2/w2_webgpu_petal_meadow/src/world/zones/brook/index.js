// 区画 brook：小川と石橋の道（Ring 1 中央〜東）。丘裾の本道・くぼみの東屋と東の花畑・石橋と両岸・水車小屋
import { definePlants } from './plants.js';
import { defineProps } from './props.js';
import { defineStructures } from './structures.js';
import { defineBridge, layoutBridge, buildBridge } from './bridge.js';
import { layoutMill, buildMill } from './mill.js';
import { resetLamps } from './util.js';
import * as P from './plan.js';
import { layoutA, buildA } from './a_hillroad.js';
import { layoutB, buildB } from './b_eastfields.js';
import { layoutC, buildC, buildRiverside } from './c_banks.js';
import { layoutD, buildD } from './d_mill.js';
import { defineArch } from '../../grammar.js';
import { defineDetails, resetWet, buildRipples } from './details.js';
export const zone = { id: 'brook',
  layout(c) {
    c.road(P.MAIN, 3.4); c.road(P.NORTH, 3.4); c.road(P.LANE, 2.5); c.road(P.RIM, 1.8); c.road(P.ARBOR, 1.9); c.road(P.CROSS, 2.0); c.road(P.SOUTHE, 2.0); c.road(P.SOUTHW, 2.0); c.road(P.NORTHE, 2.3); c.road(P.NORTHW, 1.9); c.road(P.LOOP, 1.5); c.road(P.EASTS, 2.0); c.road(P.EASTN, 2.0); c.road([[13, -140], [4, -141], [-5.5, -140]], 2.4);
    for (const f of P.fields(c.rng.fork('fields'))) c.parcel(f.poly, f.o);
    layoutBridge(c); layoutMill(c); layoutA(c); layoutB(c); layoutC(c); layoutD(c);
  },
  build(c) { resetLamps(); resetWet(); defineDetails(c.kit); defineArch(c.kit); definePlants(c.kit); defineProps(c.kit); defineStructures(c.kit); defineBridge(c.kit); buildBridge(c); buildA(c); buildB(c); buildC(c); buildMill(c); buildD(c); buildRiverside(c); buildRipples(c); } };
