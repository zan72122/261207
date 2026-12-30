// 場面の見どころを部品ごとに足す差し込み口。水と遊びの進行（game.js）はここに依存しない
import * as shore from './shore.js';
import * as under from './under.js';
import * as far from './far.js';
import * as sky from './sky.js';
import * as spout from './spout.js';
import * as gull from './gull.js';
export const X = [shore, under, far, sky, spout, gull];
