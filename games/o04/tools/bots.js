/* 遊び方の違うボットに同じ時間だけ遊ばせ、結果が操作で変わるかを数える。 node tools/bots.js [秒]  （3並列。80秒ぶんで1分弱） */
const T = require('./shot.js'), SEC = +process.argv[2] || 80;
(async () => {
  const only = (process.argv[3] || '').split(',').filter(Boolean).map(Number), jobs = Object.entries({ 'なにもしない':0, 'ひとつだけ連打':1, 'でたらめに連打':2, 'でたらめにドラッグ':3, '全部そだててから割る':4, 'おしつづける':5, 'おして重くして、もちあげて落とす':6, 'ひっぱって軽くして、もちあげて落とす':7, '画面のどこでも触る':8 }).filter(j => !only.length || only.includes(j[1]));
  await Promise.all([0,1,2].map(async w => { for (let j = w; j < jobs.length; j += 3) { const [name, kind] = jobs[j], { p, log, close } = await T.open({ w: 400, h: 300 });
    const r = await p.evaluate(([kind, SEC]) => {
      const S = O04.S, F = O04.fruits, chains = [], colors = new Set(), first = {}; let last = null, held = false, tgt = 0, n = 0, fest = 0, pf = 0; const W = innerWidth, H = innerHeight;
      const alive = f => f.on && !S.chain, note = (k) => { if (first[k] === undefined) first[k] = +S.real.toFixed(1); }; S.real = 0;
      const rnd = () => [Math.random()*W, H*(.30 + Math.random()*.55)];
      for (let t = 0; t < SEC; t += 1/60) { n++; S.real = t;
        if (S.chain && S.chain !== last) { last = S.chain; chains.push(last.n); note('割れた'); for (const f of last.list) { const T = O04.tint(f.mix); colors.add(T.r > .5 ? 'にじ' : T.c.map(x => Math.round(x*3)).join('')); } }
        if (S.fest && !pf) { fest++; note('おまつり'); } pf = S.fest; if (F.some(f => f.seen)) note('透けた'); if (F.some(f => f.ripe)) note('育ちきった');
        const every = (s) => n % Math.round(s*60) === 0, up = () => { if (held) { ptr('up', 1, 0, 0); held = false; } }, dn = (x, y) => { up(); ptr('down', 1, x, y); held = true; };
        if (kind === 1) { const f = F.find(alive); if (every(.32) && f) dn(...at(f.i)); else if (n % 19 === 6) up(); }
        if (kind === 2) { if (every(.32)) dn(...rnd()); else if (n % 19 === 6) up(); }
        if (kind === 3) { const u = n % 60; if (u === 0) { const l = F.filter(alive); if (l.length) { const f = l[Math.random()*l.length|0]; const a = at(f.i); dn(...a); S.a = [a, Math.random()*6.28]; } } else if (held && u < 45) { const k = Math.min(1, u/20)*50; ptr('move', 1, S.a[0][0] + Math.cos(S.a[1])*k, S.a[0][1] + Math.sin(S.a[1])*k); } else up(); }
        if (kind === 4) { if (every(.32)) { const l = F.filter(alive), y = l.filter(f => !f.ripe); const f = y.length ? y.sort((a, b) => b.G - a.G)[0] : l.length >= 7 || (S.fest && l.length) ? l[0] : null; if (f) dn(...at(f.i)); } else if (n % 19 === 6) up(); }
        if (kind === 5) { if (!held || !O04.ptrs.get(1) || !O04.ptrs.get(1).c || n % 200 === 0) { const l = F.filter(alive); if (l.length && n % 10 === 0) { const f = l[Math.random()*l.length|0]; dn(...at(f.i)); } } }
        if (kind === 6 || kind === 7) { const l = F.filter(alive), f = l.find(f => f.i === S.bt) || (l.length ? l[Math.random()*l.length|0] : null); if (f) { S.bt = f.i; const u = S.bu = (S.bu||0) + 1, up1 = () => { up(); S.bu = 0; };
          if (!f.ripe) { if (kind === 6) { if (u === 1) dn(...at(f.i)); if (u > 100) up1(); } else { if (u === 1) { S.a = at(f.i); dn(...S.a); } if (u < 24) ptr('move', 1, S.a[0] + u*1.0, S.a[1]); if (u > 90) up1(); } }
          else { if (u === 1) { S.a = at(f.i); dn(...S.a); } if (u < 40) ptr('move', 1, S.a[0], S.a[1] - u*3); if (u === 50) up(); if (u > 130) { S.drops = (S.drops||0) + 1; S.bu = 0; } } } else S.bu = 0; }
        if (kind === 8) { if (every(.4)) dn(Math.random()*W, Math.random()*H); else if (n % 24 === 7) up(); }
        O04.update(1/60); }
      return { chains, colors: colors.size, first, fest, split: S.split, grown: S.grown, drops: S.drops, flora: O04.B.flora.length, parts: O04.parts.length };
    }, [kind, SEC]);
    console.log(`${name.padEnd(11, '　')} 連鎖 [${r.chains.join(',')}]  割れた ${r.split}  育った ${r.grown}  色 ${r.colors}  おまつり ${r.fest}  花 ${r.flora}${r.drops ? '  落とした ' + r.drops : ''}  はじめて: ${JSON.stringify(r.first)}` + log.filter(l => /ERR|error/.test(l)).join('\n')); await close(); } }));
})();
