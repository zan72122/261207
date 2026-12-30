// c229 1ミリだけの いじわる — pure rules (no Three.js). Shared by the game and by tools/verify.cjs.
(function (root) {
  'use strict';

  const PICK_R = 0.13; // pick radius, fraction of screen height
  const FAR_R = 0.28; // "1 mm" ring radius, fraction of screen height
  const TILT_PER_BUBBLE = (14 * Math.PI) / 180;
  const FAMILY = ['papa', 'mama', 'nee'];

  // 3 stages x 2 targets = 6 mischiefs. victim / default suspect per target.
  const STAGES = [
    { id: 'kitchen', targets: ['salt', 'mug'] },
    { id: 'genkan', targets: ['shoes', 'key'] },
    { id: 'living', targets: ['remote', 'cushion'] },
  ];
  const TARGETS = {
    salt: { stage: 0, victim: 'mama', suspect: 'papa' },
    mug: { stage: 0, victim: 'papa', suspect: 'nee' },
    shoes: { stage: 1, victim: 'nee', suspect: 'papa' },
    key: { stage: 1, victim: 'papa', suspect: 'mama' },
    remote: { stage: 2, victim: 'nee', suspect: 'papa' },
    cushion: { stage: 2, victim: 'mama', suspect: 'nee' },
  };

  // nearest candidate whose projected centre is within PICK_R*H of the press point
  function pickTarget(x, y, candidates, H) {
    let best = null,
      bestD = PICK_R * H;
    for (const c of candidates) {
      const d = Math.hypot(c.sx - x, c.sy - y);
      if (d <= bestD) {
        bestD = d;
        best = c.id;
      }
    }
    return best;
  }

  // The single branch that turns one drag into a reached state.
  //   hit = target id under the press point (or null), d = |release - press| in CSS px, H = screen height
  function classifyDrag(hit, d, H) {
    if (!hit) return 'SORA';
    if (d < FAR_R * H) return 'ICHIMIRI';
    return 'BARE';
  }

  function newMinds() {
    const m = {};
    for (const f of FAMILY) m[f] = { suspect: null, since: -1, bubbles: 0 };
    return { members: m, clock: 0, laughs: [], log: [] };
  }

  // Second stage of the chain: victim V has just said あれ？ about target t.
  // Reads every member's suspicion and decides MUTUAL or PUZZLED.
  function resolveAre(minds, targetId) {
    const t = TARGETS[targetId];
    const V = t.victim;
    const mv = minds.members[V];
    mv.bubbles += 1;
    minds.clock += 1;
    let S = null,
      since = -1;
    for (const f of FAMILY) {
      if (f === V) continue;
      const m = minds.members[f];
      if (m.suspect === V && m.since > since) {
        S = f;
        since = m.since;
      }
    }
    let out;
    if (S) {
      minds.members[S].suspect = null;
      minds.members[S].since = -1;
      mv.suspect = null;
      mv.since = -1;
      minds.laughs.push([V, S]);
      out = { kind: 'MUTUAL', victim: V, other: S };
    } else {
      S = t.suspect;
      mv.suspect = S;
      mv.since = minds.clock;
      out = { kind: 'PUZZLED', victim: V, other: S };
    }
    minds.log.push(targetId + ':' + out.kind + ':' + V + '>' + S);
    return out;
  }

  function finaleOf(bubbles) {
    if (bubbles >= 6) return 'FIN_OOWARAI';
    if (bubbles >= 1) return 'FIN_KUSUKUSU';
    return 'FIN_SHIIN';
  }

  // Assertion used by TRACE.md: three concrete inputs at kitchen start, measured in Chromium at 1194 x 834
  // (H = 834; salt jar projected at (453,325), sugar jar at (496,325)). Throws if a case maps to the wrong state.
  function verifyThreeCases(H) {
    H = H || 834;
    const jars = [
      { id: 'salt', sx: 453, sy: 325 },
      { id: 'salt', sx: 496, sy: 325 },
    ];
    const cases = [
      { press: [300, 700], release: [420, 640], expect: 'SORA', change: 'nothing shifts; camera yaw 0 -> -0.54 rad; salt stays draggable' },
      { press: [455, 327], release: [515, 327], expect: 'ICHIMIRI', change: 'jars swap; salt locked; mama walks over, あれ？ bubble +1, head tilt 14 deg, suspects papa' },
      { press: [455, 327], release: [855, 327], expect: 'BARE', change: 'salt jar left at the counter end (-10.0, 0.965, -3.0); mama "!"; no bubble, no chain; not put back' },
    ];
    return cases.map((c) => {
      const hit = pickTarget(c.press[0], c.press[1], jars, H);
      const d = Math.hypot(c.release[0] - c.press[0], c.release[1] - c.press[1]);
      const got = classifyDrag(hit, d, H);
      if (got !== c.expect) throw new Error('case ' + JSON.stringify(c) + ' -> ' + got);
      return { ...c, hit, d, got };
    });
  }

  const RULES = {
    PICK_R,
    FAR_R,
    TILT_PER_BUBBLE,
    FAMILY,
    STAGES,
    TARGETS,
    pickTarget,
    classifyDrag,
    newMinds,
    resolveAre,
    finaleOf,
    verifyThreeCases,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = RULES;
  root.RULES = RULES;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/*
 3-case contrast (H = 834 CSS px, PICK = 0.13H = 108.4 px, FAR = 0.28H = 233.5 px; salt jar at (453,325), sugar jar at (496,325))
 press (300,700) → (420,640): nearest jar 405 px away > 108.4 → hit = null           → SORA     : nothing shifts, camera yaws -0.54 rad, salt stays draggable
 press (455,327) → (515,327): hit = salt, d = 60  < 233.5                            → ICHIMIRI : jars swap, salt locked, mama walks over → あれ？ bubble, tilt 14°, suspects papa
 press (455,327) → (855,327): hit = salt, d = 400 ≥ 233.5                            → BARE     : salt jar left at the counter end, mama "!", no bubble, no chain, never put back
*/
