// m09 の、振ってよい数値と、判定の線。
export default {
  goal: 'climaxes', busy: 'inClimax', progress: ['born', 'merges'],
  // find … 原本の中でその数値が書かれている場所（{v} が数値）。ちょうど1か所に当たらなければ止まる
  params: [
    { id: 'birdIdle', label: '小鳥が手伝いを始めるまでの、触っていない秒数', base: 4, find: 'S.birdT -= dt * (S.idle > {v} || !S.touched ? 1 : 0)', values: [0, 1, 2, 6] },
    { id: 'birdEvery', label: '小鳥が玉を吹く間隔（秒）', base: 6.5, find: 'S.birdT = S.touched ? {v} + S.rnd() * 3 : 4.6', values: [3, 4.6, 9, 13] },
    { id: 'handBlow', label: 'ストロー1回で出る玉の数', base: 9, find: "blow({v}, 'hand')", values: [3, 6, 13, 18] },
    { id: 'autoCap', label: 'ひとりでに吹くのを止める、漂う玉の数', base: 46, find: 'if (nb < {v}) { S.strawKickV', values: [30, 38, 54, 62] },
    { id: 'lv4', label: '4段階目に育つのに要る玉の量', base: 22, find: 'const LV_M = [0, 1, 2, 7, {v},', values: [12, 16, 30, 40] },
    { id: 'lv5', label: '山場になる玉の量', base: 56, find: ' {v}];                // その段階になる', values: [28, 40, 80, 112] },
    { id: 'rest', label: '山場のあと、次の山場まで最低あける秒数', base: 10, find: 'S.rest = {v}; for', values: [0, 5, 20, 30] },
    { id: 'jarCap', label: 'ビン1本に入る粒の数', base: 300, find: 'pr: .0405, cap: {v} }', values: [100, 200] },
  ],
  lines: [],
};
