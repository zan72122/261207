/* 遊びの決まり。絵も音も知らない、計算だけの部品。同じ種と同じ触り方なら、必ず同じ結果になる。 */
var Rules = (() => {
  'use strict';
  const IDS = ['wood', 'metal', 'water', 'paper', 'glass', 'drum', 'rubber', 'beans'];
  const GROUPS = [['wood', 'metal', 'water'], ['paper', 'glass'], ['drum', 'rubber'], ['beans']];
  // 朝の置き場所。出てくる順に、まん中から外へ埋める。どの周も、最初の3つは画面のまん中に来る
  const SPOTS = [[-1.2, 2.3], [1.2, 2.3], [0, .15], [-3.4, 2.25], [3.4, 2.25], [-2.5, .15], [2.5, .15], [-4.1, -1.7]];
  const CFG = {
    WAKE: 3,                       // 何回触ると起きるか
    LINES: [12, 30, 50, 70],       // びんの線。ここで箱が開く（最後は夕方へ）
    JAR: 90, LAMPS: 16, STARS: 24, JOIN: 6,
    WAVE: 6,                       // 起きている仲間の全員にはねる「大きな連鎖」の間隔。連打でも、ゆっくりでも、進み方がそろう
    CALM: .6,                      // 前の一触りからこれだけ間があれば、大きな連鎖でない時も、いちばん近い1人にははねる
    CAP: { jar: 3, lamp: 3, sky: 4 },          // 同時に飛べる「触ったビーズ」
    LIFE: { jar: .9, lamp: .9, sky: 1.6 },     // 早く着いても、この秒数は次の枠を空けない
    FILL: 20,                      // 電球1つぶんのビーズ（舞台に初めて乗った時は、それだけで1つ灯る）
    STROKE: 1.5,                   // 空をなぞって星が1つ増えるまでの秒数
    HOP: .17, GRACE: 4,            // 着いた知らせが来ない時、この秒数で着いたことにする（絵の都合で遊びを止めない）
    LID: .9, SHOW: 2.8, CHEER: 3.5,            // 線→箱が開く、箱が開く→次の線を数え始める、全員起きた→夕方
    CONCERT: 37,                   // 電球が全部灯ってから夜まで。Band の1曲（約18.5秒）を2回聞ける長さ
    OPEN: 3, LINK: 2, FINALE: 15, HOME: 7,     // 壁が下りる、最後の星→大団円、大団円、帰宅
    HINT: 4, HINT_ON: 4.5, HINT_GAP: 1.5,      // 合図を出すまで・出している・次まで
    TEACH: 8, AUTO: 13, IDLE: 25,  // 引っぱらない子へ合図／1つが自分で乗る／触らない時の小さな出来事
  };
  const stream = (seed, salt) => { let a = (Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(salt + 1, 0xc2b2ae35)) | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  function create({ seed = 1, round = 0, cfg } = {}) {
    const C = cfg ? { ...CFG, ...cfg } : CFG, R = { round: Math.max(0, Math.floor(+round) || 0) };
    let n = 0, now = 0, carry = 0, box = [];
    let rng, rngBead, rngHint, waveAt, prevTap, plan, fly, slots, groups, goals, scene, locked, fill, nextStar, stroke, lastSky, held;
    let POS, touched, lastIdle, lastJoin, lastDrag, fullAt, concertAt, hintOn, hintRest, turn;
    const emit = e => box.push(e), later = (s, f) => plan.push({ t: now + s, f });
    const known = id => typeof id === 'string' && IDS.includes(id), T = id => R.toys[id];
    const pick = (a, r) => a[Math.floor(r() * a.length)], mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const onStage = () => IDS.filter(id => T(id).pad != null), waiting = () => IDS.filter(id => T(id).pad == null && !(held[id] > now));
    const flying = to => fly.filter(b => b.to === to).length;

    function begin() {
      rng = stream(seed + R.round * 7919, 0); rngBead = stream(seed + R.round * 7919, 1); rngHint = stream(seed + R.round * 7919, 2);
      plan = []; fly = []; slots = []; goals = 0; scene = locked = false; fill = nextStar = stroke = turn = 0; held = {}; fullAt = hintOn = null; waveAt = lastSky = prevTap = -9;
      touched = lastIdle = lastJoin = lastDrag = hintRest = now;
      // 初めての周は決まった順。2周目からは、だれが先に出るかも変わる
      const all = R.round ? mix(IDS) : null; groups = GROUPS.map(g => all ? all.splice(0, g.length) : mix(g));
      R.stage = 0; R.jar = R.lamps = R.stars = 0; R.concert = 0; R.goalRatio = C.LINES[0] / C.JAR; R.toys = {}; POS = R.spot = Object.fromEntries(groups.flat().map((id, i) => [id, SPOTS[i]]));
      groups.forEach((g, k) => g.forEach(id => { R.toys[id] = { out: false, taps: 0, awake: false, pad: null, group: k, last: -9, lit: false }; }));
      emit({ type: 'stage', n: 0 }); scene = true; later(.8, () => open(0));
    }

    /* ---- 朝 ---- */
    function open(k) { for (const id of groups[k]) T(id).out = true; emit({ type: 'out', ids: groups[k].slice() }); later(C.SHOW, () => { scene = false; line(); }); }
    function wake(id) { const t = T(id); if (t.awake) return; t.awake = true; t.taps = Math.max(t.taps, C.WAKE); emit({ type: 'wake', id }); }
    function line() {
      if (R.stage || scene || goals >= C.LINES.length || R.jar < C.LINES[goals]) return;
      goals++; scene = true; hideHint(); emit({ type: 'goal', n: goals });
      if (goals < C.LINES.length) {
        R.goalRatio = C.LINES[goals] / C.JAR; later(C.LID, () => open(goals));
        // 前の回から眠ったままの子は、びんの音で目をさます（1つだけ触る子でも仲間が増える）
        IDS.filter(id => T(id).out && !T(id).awake && T(id).group < goals - 1).forEach((id, i) => later(.4 + i * .5, () => wake(id)));
      } else later(1, rouse);
    }
    function rouse() { const s = IDS.find(id => !T(id).awake); if (s) { wake(s); later(.7, rouse); } else { locked = true; later(C.CHEER, evening); } }

    /* ---- 夕方 ---- */
    function evening() { R.stage = 1; R.goalRatio = 0; scene = locked = false; lastJoin = lastDrag = lastIdle = now; hideHint(); emit({ type: 'stage', n: 1 }); }
    function lamp() { if (R.stage !== 1 || R.lamps >= C.LAMPS) return; emit({ type: 'lamp', i: R.lamps }); R.lamps++; if (R.lamps === C.LAMPS) fullAt = now; }
    function free(want) { const used = new Set(onStage().map(id => T(id).pad)); for (let d = 0; d < 8; d++) for (const s of [1, -1]) { const p = (want + d * s + 8) % 8; if (!used.has(p)) return p; } return null; }
    function place(id, want) { const t = T(id), p = free(want); if (p == null) return; t.pad = p; delete held[id]; lastJoin = now; emit({ type: 'join', id, pad: p }); if (!t.lit) { t.lit = true; later(.35, lamp); } }
    function hopOn() { const w = waiting(); if (w.length) { place(pick(w, rng), Math.floor(rng() * 8)); return true; } }
    function concert() { concertAt = now; R.concert = 1e-3; hideHint(); waiting().forEach((_, i) => later(1 + i * 1.6, hopOn)); later(C.CONCERT, () => { held = {}; while (hopOn()); locked = true; later(1, night); }); }
    /* ---- 夜 ---- */
    function night() { R.stage = 2; R.concert = 0; touched = lastIdle = now; emit({ type: 'stage', n: 2 }); later(C.OPEN, () => { locked = false; }); }
    function star(i) {
      R.stars++; emit({ type: 'star', i }); if (R.stars < C.STARS) return;
      locked = true; hideHint();
      later(C.LINK, () => { R.jar = 0; emit({ type: 'finale' }); later(C.FINALE, () => { emit({ type: 'home' }); later(C.HOME, () => { R.round++; emit({ type: 'next', round: R.round }); later(0, begin); }); }); });
    }

    /* ---- ビーズ ---- */
    function chain(id) {
      const ok = IDS.filter(o => o !== id && (R.stage ? T(o).pad != null : T(o).awake)), path = [];
      if (R.stage) { const s = T(id).pad; if (s == null) return []; return ok.sort((a, b) => (T(a).pad - s + 8) % 8 - (T(b).pad - s + 8) % 8); }
      for (let at = POS[id]; ok.length;) { let b = 0, bd = 1e9; ok.forEach((o, i) => { const d = Math.hypot(POS[o][0] - at[0], POS[o][1] - at[1]); if (d < bd) { bd = d; b = i; } }); const o = ok.splice(b, 1)[0]; path.push(o); at = POS[o]; }
      return path;
    }
    /** だれにはねるか。夕方は、舞台に乗った子どうしだけがつながる（乗せるほど早く灯る）。力がたまっていれば全員、ふだんは近い1人、連打の最中は無し */
    function reach(id, gap) { const all = chain(id); if (!all.length || scene) return []; if (now >= waveAt) { waveAt = now + C.WAVE; return all; } return gap >= C.CALM ? all.slice(0, 1) : []; }
    function launch(id, to, gap) {
      const room = to === 'jar' ? C.JAR - R.jar - flying('jar') : to === 'sky' ? C.STARS - nextStar : 99; if (room < 1) return false;
      slots = slots.filter(s => now < s.until || fly.includes(s.b)); if (slots.length >= C.CAP[to]) return false;
      const path = (gap == null || to === 'sky' ? [] : reach(id, gap)).slice(0, room - 1);
      const i = to === 'sky' ? nextStar++ : to === 'jar' ? R.jar + flying('jar') : R.lamps < C.LAMPS ? R.lamps : Math.floor(rngBead() * C.LAMPS);
      [id, ...path].forEach((m, k) => fly.push({ m, to, i, due: now + k * C.HOP + C.GRACE })); slots.push({ until: now + C.LIFE[to], b: fly[fly.length - 1 - path.length] });
      emit({ type: 'bead', from: id, path, to, i }); return true;
    }
    function land(b) {
      fly.splice(fly.indexOf(b), 1);
      if (b.to === 'jar') { if (R.jar < C.JAR && R.stage < 2) R.jar++; line(); }
      else if (b.to === 'lamp') { if (R.stage === 1 && R.lamps < C.LAMPS && ++fill >= C.FILL) { fill = 0; lamp(); } }
      else star(b.i);
    }

    /* ---- 手の合図 ---- */
    function hideHint() { if (!hintOn) return; hintOn = null; hintRest = now + C.HINT_GAP; emit({ type: 'hintOff' }); }
    function showHint(teach) {
      let kind = 'tap', id = null; turn++;
      if (R.stage === 0) { const s = IDS.filter(o => T(o).out && !T(o).awake), m = Math.max(...s.map(o => T(o).taps)); id = pick(s.length ? s.filter(o => T(o).taps === m) : IDS.filter(o => T(o).out), rngHint); }
      else if (R.stage === 1) { const w = waiting(), s = onStage(); if (w.length && (teach || s.length < C.JOIN || turn % 2)) { kind = 'drag'; id = pick(w, rngHint); } else id = pick(s.length ? s : IDS, rngHint); }
      else if (turn % 2) id = pick(IDS, rngHint); else kind = 'sky';
      if (kind !== 'sky' && !id) return; hintOn = { at: now, teach }; emit(id ? { type: 'hint', kind, id } : { type: 'hint', kind });
    }
    function touch(tap) {
      touched = lastIdle = now;
      // 触ってばかりでドラッグを知らない子にも見えるよう、「引っぱる」の合図は少しのあいだ残す
      if (hintOn && !(tap && hintOn.teach && now - hintOn.at < 2.5)) hideHint();
    }

    /* ---- 触らない時に、自分で少しだけ進む。ただし次の場面へは、触らないと進まない ---- */
    function idle() {
      lastIdle = now;
      if (R.stage === 0) { if (R.jar + flying('jar') < C.LINES[goals] - 1) launch(pick(IDS.filter(id => T(id).out), rng), 'jar'); }
      else if (R.stage === 1) { if (onStage().length < C.JOIN - 1) hopOn(); else if (R.lamps < C.LAMPS - 1) launch(pick(onStage(), rng), 'lamp'); }
      else if (nextStar < C.STARS - 1) star(nextStar++);
    }

    function step() {
      now = ++n / 60; R.age = now;
      for (let k = 0; k < plan.length;) if (plan[k].t <= now + 1e-9) plan.splice(k, 1)[0].f(); else k++;
      for (const b of fly.slice()) if (b.due <= now) land(b);
      if (R.stage === 1 && !R.concert && !locked) {
        const active = now - touched < 6, full = fullAt != null;
        if (full && (onStage().length >= C.JOIN || now - fullAt > 40)) concert();
        else if (active && now - lastJoin >= (full ? 4 : C.AUTO)) { lastJoin = now; hopOn(); }
        else if (active && !hintOn && onStage().length < C.JOIN && now - lastDrag >= C.TEACH) { lastDrag = now; showHint(true); }
      }
      if (R.concert) R.concert = Math.min(1, Math.max(1e-3, (now - concertAt) / C.CONCERT));
      const calm = !scene && !locked && !R.concert;
      if (calm && now - lastIdle >= C.IDLE) idle();
      if (hintOn) { if (!calm || now - hintOn.at >= C.HINT_ON) hideHint(); } else if (calm && now - touched >= C.HINT && now >= hintRest) showHint(false);
    }

    Object.assign(R, {
      /** 触った。返り値は、ビーズが飛んだか（飛ばなくても音は鳴らしてよい） */
      tap(id) {
        touch(true); if (!known(id)) return false; const gap = now - prevTap; prevTap = now;
        const t = T(id); if (!t.out || now - t.last < .07) return false; t.last = now; if (locked) return false;
        const ok = launch(id, ['jar', 'lamp', 'sky'][R.stage], gap); if (R.stage === 0 && !t.awake && ++t.taps >= C.WAKE) wake(id); return ok;
      },
      /** つかんだ（呼ばなくても動く）。つかんでいる子は、自分で舞台へ跳ばない */
      grab(id) { touch(); lastDrag = now; if (known(id)) held[id] = now + 20; },
      drop(id, pad) {
        touch(); lastDrag = now; if (!known(id)) return false; const t = T(id); delete held[id]; if (!t.out || R.stage === 0) return false;
        const off = pad == null, good = Number.isInteger(pad) && pad >= 0 && pad < 8;
        if (R.stage === 2 || locked) { if (t.pad == null) place(id, good ? pad : 0); else emit({ type: 'join', id, pad: t.pad }); return true; }   // つかんだまま夜になった子は、舞台へ戻す
        if (!off && !good || off && t.pad == null || t.pad === pad) return false;
        if (t.pad != null) { t.pad = null; emit({ type: 'leave', id }); } if (good) place(id, pad); return true;
      },
      landed(m) { const b = fly.find(b => b.m === m) || fly[0]; if (b) land(b); },
      sky() { touch(); if (R.stage !== 2 || locked) return; const g = now - lastSky; lastSky = now; stroke += g < .2 ? g : .25; if (stroke >= C.STROKE) { stroke = 0; if (nextStar < C.STARS) star(nextStar++); } },
      tick(dt) { if (!(dt > 0)) return; carry += Math.min(dt, 1); while (carry >= 1 / 60 - 1e-6) { carry -= 1 / 60; step(); } },
      take() { const b = box; box = []; return b; },
    });
    // charge：0〜1。1なら、次の一触りが全員にはねる。lampFill：いま灯りかけの電球の明るさ
    Object.defineProperties(R, { charge: { get: () => R.stage > 1 ? 0 : Math.max(0, Math.min(1, 1 - (waveAt - now) / C.WAVE)) }, lampFill: { get: () => R.lamps < C.LAMPS ? fill / C.FILL : 0 }, busy: { get: () => scene || locked } });
    begin(); R.age = 0; return R;
  }
  return { create, CFG, IDS };
})();
if (typeof module !== 'undefined') module.exports = Rules;
