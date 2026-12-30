/* 意味マップの正本。触れるものの「種類」ごとに、この世界での意味と返事を書く。遊ぶ時には読み込まない。
   tools/semantic-map.js がこの表から SEMANTIC_MAP.md を作り、実装（O04.reg）と件数・中身を突き合わせる。
   gen=加わった弾  real=現実の理屈  mean=この世界での意味  reply=返事（二つ以上）  next=つながる先 */
exports.THINGS = {
  fruit: { gen: 1, name: '実', kind: '主役', real: 'やわらかい物は、押せばへこみ、離せば戻る', mean: '触り方が中身になる、この世界でただ一つのふしぎ', reply: 'へこむ・のびる・ゆれる／「ぷ」「に」の音／育って色が満ちる', next: 'ひび → 連鎖 → グミ・断面' },
  giant: { gen: 1, name: '大すいか', kind: '主役', real: '集めたものは、まとめると大きい', mean: '集めた12個が一つになったもの。割ると年輪が出る', reply: 'ふつうの実より深くゆっくりゆれる／低い音／集めた色が順に光る', next: '花火 → 朝' },
  gum: { gen: 1, name: 'グミ', kind: '実から出るもの', real: '指ではらえば、ころがる', mean: '割れた実の中身。次の実のえさ', reply: 'はねる・ころがる／五音音階の音', next: '次の実が育つ' },
  half: { gen: 1, name: '砂に落ちた断面', kind: '実から出るもの', real: '半分に切った実は、置くとゆれる', mean: '割れた実の、あの子が作った形', reply: 'ぽよんとゆれる／「ぷ」の音', next: '―' },
  orn: { gen: 1, name: 'ロープの断面', kind: '溜まるもの', real: 'つるした物は、つつくとゆれる', mean: '割った実の記録。12個で夜になる', reply: 'ゆれる／1個に1音／きらっと光る', next: '夜のおまつり' },
  sand: { gen: 1, name: '砂', kind: '浜', real: 'つつくと砂がはねる', mean: '畑の地面', reply: '砂がはねる／輪が広がる', next: '―' },
  night: { gen: 1, name: '夜空', kind: 'おまつり', real: '夏の夜は花火', mean: '大すいかのごほうび', reply: '触った所に花火が上がる／どんと鳴る', next: '―' },
};
exports.GESTURES = {
  tap: { gen: 1, name: 'つつく', out: 'あか・まる', does: 'まるく育つ' },
  pull: { gen: 1, name: 'ひっぱる', out: 'きいろ・ほし', does: 'のびた形のまま育つ' },
  press: { gen: 1, name: 'おしつづける', out: 'あお・ハート', does: 'へこんだ形のまま育つ' },
};
exports.STORES = {
  ripe: { gen: 1, name: '育った実', shown: 'ひまわりの花の数' },
  split: { gen: 1, name: '割れた実', shown: 'ロープの断面の数' },
};
