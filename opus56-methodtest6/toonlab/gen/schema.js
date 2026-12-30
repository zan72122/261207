// パラメータの唯一の定義元。既定値・範囲・説明・UI・検証がすべてここから出る。
// 単位は実寸（mm）か 0..1。知らないキーは捨て、範囲外は丸めるので、bake は常に完全な設定を受け取る。

const num = (label, min, max, step, value, desc) => ({ type: 'number', label, min, max, step, value, desc });
const color = (label, value, desc) => ({ type: 'color', label, value, desc });
const select = (label, options, value, desc) => ({ type: 'select', label, options, value, desc });

const COMMON = {
  tile: num('タイル実寸 mm', 20, 4000, 1, 500, '1 タイルが現実の何 mm か。法線の傾きもこの寸法から決まる'),
  relief: num('起伏', 0, 3, 0.01, 1, '高さ全体の倍率（1 = 実寸どおり）'),
  ao: num('溝の陰', 0, 2, 0.01, 1, '焼き込み AO の強さ'),
  roughness: num('粗さ', 0.02, 1, 0.01, 0.5, '基準の粗さ'),
  roughVar: num('粗さのむら', 0, 1, 0.01, 0.5, '手脂・磨きむらなど、位置による粗さの差'),
};
const common = (over) => Object.fromEntries(Object.entries(COMMON).map(([k, f]) => [k, k in over ? { ...f, value: over[k] } : f]));

export const SCHEMA = {
  wood: {
    ...common({ tile: 1000, roughness: 0.42, roughVar: 0.5 }),
    rows: num('板の列数', 1, 60, 1, 8, 'タイルを横切る板の枚数。板幅 = タイル実寸 / 列数'),
    boards: num('1 列の板数', 1, 12, 1, 1, '1 列を何枚の板でつなぐか'),
    lengthJitter: num('長さのばらつき', 0, 0.8, 0.01, 0.3, '継ぎ目位置のずれ'),
    gap: num('目地 mm', 0, 6, 0.05, 0.6, '板と板のすき間'),
    bevel: num('面取り mm', 0, 8, 0.05, 1.2, '板の角の丸み'),
    ringWidth: num('年輪幅 mm', 0.6, 14, 0.1, 3, '年輪 1 本の幅'),
    ringContrast: num('年輪の濃さ', 0, 1, 0.01, 0.6, '早材と晩材の色差'),
    cut: num('木取り', 0, 1, 0.01, 0.3, '0 = 板目（山形の杢）、1 = 柾目（平行な筋）'),
    figure: num('ゆらぎ', 0, 2, 0.01, 0.8, '年輪の曲がりくねり'),
    pores: num('導管', 0, 1, 0.01, 0.6, '濃い短い筋（ナラ・クルミなど）の量'),
    fiber: num('繊維', 0, 1, 0.01, 0.5, '繊維方向の細かい筋'),
    knots: num('節', 0, 1, 0.01, 0.12, '板 1 枚に節が出る確率'),
    variation: num('板ごとの色差', 0, 1, 0.01, 0.5, '板どうしの色のばらつき'),
    wear: num('使い込み', 0, 1, 0.01, 0.15, '擦り傷と角のすれ'),
    early: color('早材', '#c99f68', '年輪の明るい側'),
    late: color('晩材', '#8f6032', '年輪の濃い側'),
    pore: color('導管の色', '#4a2f1a', '導管・目地に沈む色'),
  },
  fabric: {
    ...common({ tile: 100, roughness: 0.92, roughVar: 0.3 }),
    weave: select('織り', ['plain', 'twill31', 'twill22', 'satin5', 'basket', 'knit'], 'twill31', '平織・3/1 綾・2/2 綾・5 枚朱子・斜子・天竺編み'),
    warpCount: num('たて糸本数', 8, 400, 1, 200, 'タイル内の本数（組織の繰り返しに自動で揃える）。編みでは目の列数'),
    weftCount: num('よこ糸本数', 8, 400, 1, 160, 'タイル内の本数（同上）'),
    warpFill: num('たて糸の太さ', 0.4, 1.3, 0.01, 1.02, '1 = すき間なし'),
    weftFill: num('よこ糸の太さ', 0.4, 1.3, 0.01, 0.92, '1 = すき間なし'),
    crimp: num('糸の波うち', 0, 1, 0.01, 0.5, '交差で上下する量'),
    twist: num('撚り', 0, 4, 0.05, 1.2, '糸の撚りの細かさ（交差 1 つあたり）'),
    fiber: num('繊維の筋', 0, 1, 0.01, 0.5, '糸表面の繊維の見え方'),
    slub: num('太さむら', 0, 1, 0.01, 0.35, '糸の太い所・細い所'),
    fuzz: num('毛羽', 0, 1, 0.01, 0.3, '表面から出た短い繊維'),
    fade: num('色落ち', 0, 1, 0.01, 0.4, '糸の頂点から白く抜ける量（インディゴなど）'),
    warpColor: color('たて糸', '#27406b', ''),
    weftColor: color('よこ糸', '#cfcab8', ''),
    coreColor: color('芯の色', '#aebccb', '色落ちした所に出る色'),
    variation: num('糸ごとの色差', 0, 1, 0.01, 0.4, '糸 1 本ごとの濃淡'),
  },
  metal: {
    ...common({ tile: 250, roughness: 0.3, roughVar: 0.5, ao: 0.3 }),
    color: color('金属色', '#c8c9cb', '垂直反射の色'),
    brush: num('研磨目', 0, 1, 0.01, 0.7, '一方向の研磨筋の深さ'),
    brushLength: num('研磨目の長さ mm', 1, 200, 1, 45, '筋 1 本の長さ'),
    brushAngle: num('研磨目の乱れ °', 0, 90, 0.5, 1.2, '90 で完全に無方向（ランダム仕上げ）'),
    density: num('研磨目の密度', 0, 1, 0.01, 0.6, '筋の本数'),
    scratches: num('傷', 0, 1, 0.01, 0.2, '向きの違う単発の傷'),
    wave: num('板のうねり', 0, 1, 0.01, 0.3, '反射像がゆがむ、ごくゆるい凹凸'),
    smudge: num('くもり', 0, 1, 0.01, 0.35, '拭き跡・手脂で粗さが変わる所'),
    wipe: num('拭き傷', 0, 1, 0.01, 0.0, '布や手で磨いた跡。場所ごとに向きの揃った、ごく浅い弧'),
    spots: num('水滴跡', 0, 1, 0.01, 0.0, '乾いた水滴のように、丸く曇った点の集まり'),
    pits: num('小穴', 0, 1, 0.01, 0.0, '鋳肌・腐食の小さな穴'),
    tarnish: num('変色', 0, 1, 0.01, 0.0, '酸化で色が沈む所'),
    tarnishColor: color('変色の色', '#5b4630', ''),
  },
};

export const MATERIALS = Object.keys(SCHEMA);
export const RECIPE_KIND = 'matgen.recipe';

function clampField(f, v) {
  if (f.type === 'number') {
    const n = Number(v);
    if (v === null || v === '' || !Number.isFinite(n)) return f.value;
    const c = Math.min(f.max, Math.max(f.min, n));
    return f.step >= 1 ? Math.round(c) : c;
  }
  if (f.type === 'color') return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : f.value;
  return f.options.includes(v) ? v : f.value;
}

/** どんな入力からでも、完全で範囲内のレシピを作る。 */
export function createRecipe({ material = 'wood', seed = 1, params = {}, name = '' } = {}) {
  const m = SCHEMA[material] ? material : 'wood';
  const out = {};
  for (const [k, f] of Object.entries(SCHEMA[m])) out[k] = Object.hasOwn(params ?? {}, k) ? clampField(f, params[k]) : f.value;
  const s = Number(seed);
  return { kind: RECIPE_KIND, version: 1, name: String(name), material: m, seed: Number.isFinite(s) ? s >>> 0 : 1, params: out };
}
