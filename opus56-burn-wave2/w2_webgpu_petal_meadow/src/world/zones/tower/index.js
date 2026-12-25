// 区画「花の塔と庭園」：塔（rules/tower/bloom）・庭の部品（garden/props）・小区画4つの配置
import { C } from './util.js';
import { defineArch } from '../../grammar.js';
import { defineTower, buildTower } from './tower.js';
import { defineBloom, placeBloom } from './bloom.js';
import { defineGarden } from './garden.js';
import { layoutRings, buildRings } from './rings.js';
import { defineProps } from './props.js';
import { layoutAreas, buildFoot, buildWest, buildWater, buildNorth } from './areas.js';
export const zone = { id: 'tower',
  layout(c) { layoutRings(c); layoutAreas(c); },
  build(c) {
    defineArch(c.kit); defineTower(c.kit); defineBloom(c.kit); defineGarden(c.kit); defineProps(c.kit);
    const t = buildTower(c, { id: 'tower_main', rule: 'main', pos: [C.x, C.podium, C.z], yaw: C.face }), g = t.g; placeBloom(c, g, t.top, 'tower_main');
    g.struct({ id: 'tower_main', type: 'tower', label: '花の塔', position: [0, 47, 0], bounds: [36, 94, 36], interact: { point: [0, 1.5, 10], name: 'enter' }, collision: { shape: 'cylinder', center: [0, 28, 0], size: [18, 56, 18] } });
    for (let i = 0; i < 8; i++) g.place('tower_buttress', { pos: [0, 0, 0], yaw: ((i + 0.5) / 8) * Math.PI * 2 });
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; g.place('tower_bud', { pos: [Math.sin(a) * 13.3, 12.2, Math.cos(a) * 13.3], scale: [1.25, 1.1, 1.25], yaw: a, tintA: i % 2 ? [0.79, 0.075, 308] : [0.86, 0.075, 0] }); }
    for (const [a, y, r, s, t2] of [[-62, 19.0, 5.1, 1.0, 150], [122, 27.4, 4.2, 0.88, 140]]) { for (const [da, dy, k, l] of [[0, 0, 1, 0.78], [-19, -0.5, 0.62, 0.74], [17, -0.8, 0.48, 0.82]]) { const q = ((a + da) * Math.PI) / 180; g.place('tower_leaf', { pos: [Math.sin(q) * r, y + dy, Math.cos(q) * r], yaw: q + (da * Math.PI) / 360, scale: s * k, tintA: [l, 0.075, t2] }); } } // 大小3枚の束。萼と同じ青緑の釉薬
    buildRings(c); buildFoot(c, g, t.top); buildWest(c); buildWater(c); buildNorth(c);
  } };
