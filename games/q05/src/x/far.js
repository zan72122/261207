// 遠景（灯台・島・船）
/** 起動時に一度だけ。G.W.A＝不透明の場面、G.W.B＝水・ガラス等の場面 */
export function build(G) { }
/** 毎歩（1/60秒）。ここで new しない */
export function tick(dt, G) { }
/** 指を置いた瞬間。d＝視線の単位ベクトル。自分の物に当たったら反応して true */
export function touch(d, G) { return false; }
