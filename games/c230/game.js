'use strict';
const canvas = document.querySelector('#view'),
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.autoClear = false;
let density = 1,
  slowFrames = 0;
function resize() {
  eye.aspect = innerWidth / innerHeight;
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.5, density * Math.sqrt(1980000 / (innerWidth * innerHeight)))
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
addEventListener('resize', resize);
resize();
const ui = document.querySelector('main'),
  hint = document.querySelector('#hand');
const again = document.querySelector('#again'),
  medals = document.querySelector('#medals');
let state = firstDay(),
  selected = null,
  drag = null,
  album = null;
let t = 0,
  last,
  idle = 0,
  ready = false,
  muted = false,
  audioCtx;
const outgoing = [],
  kept = [];
const coinMarks = Array.from({ length: 6 }, () => medals.appendChild(document.createElement('i')));
function showProgress() {
  coinMarks.forEach((o, i) => {
    o.className =
      i < state.round
        ? state.history[i]
          ? 'yes'
          : 'no'
        : i === state.round
          ? state.winner
            ? 'yes'
            : 'live'
          : '';
  });
  again.hidden = !state.done;
}
function nextPair() {
  const pair = prayers(state);
  pair.forEach((w, i) => tickets.push(tag(w, i)));
  if (!pair.length) return;
  selected = null;
}
function enableAudio() {
  if (!muted && !audioCtx) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context) audioCtx = new Context();
  }
  if (!muted && audioCtx?.state === 'suspended') audioCtx.resume();
}
// Short contact sounds synthesized from pressure and paper friction.
function sfx(type) {
  if (muted || !audioCtx) return;
  const ctx = audioCtx,
    now = ctx.currentTime;
  const [hz, end, duration] = {
    tap: [640, 385, 0.077],
    grant: [250, 56, 0.208],
    deny: [146, 48, 0.236],
    lock: [128, 83, 0.134],
    paper: [640, 324, 0.085],
  }[type];
  const a = ctx.createOscillator(),
    g = ctx.createGain();
  a.frequency.setValueAtTime(hz, now);
  a.frequency.exponentialRampToValueAtTime(end, now + duration * 0.69);
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(type === 'paper' ? 0.029 : 0.13, now + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  a.connect(g);
  g.connect(ctx.destination);
  a.start();
  a.stop(now + duration);
  if (type === 'deny' || type === 'grant' || type === 'paper') {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate),
      data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() - 0.5) * 0.23 * Math.exp((-10 * i) / data.length);
    const paper = ctx.createBufferSource();
    paper.buffer = b;
    paper.connect(ctx.destination);
    paper.start();
  }
}
function clearTable() {
  for (let a of [...pile, ...tickets, ...outgoing, ...kept]) disposeTag(a);
  tickets.length = pile.length = outgoing.length = kept.length = 0;
  flush(miracles);
  flush(markers);
  flush(bursts);
  for (let r of residents) r.mood = 0;
  album = null;
  selected = null;
  drag = null;
  idle = t;
}
function zoom(active) {
  look.zoom = active ? 1 : 0;
  look.focus = 0;
  look.yaw = 0;
  look.pitch = active ? 0.486 : 0.513;
  ui.classList.toggle('zoom', active);
  drag = null;
  selected = null;
  album = null;
  idle = t;
}
again.onclick = () => {
  clearTable();
  state = firstDay();
  weatherChange(state);
  zoom(false);
  nextPair();
  showProgress();
  sfx('paper');
};
document.querySelector('#audio').onclick = () => {
  muted = !muted;
  ui.classList.toggle('muted', muted);
  enableAudio();
  sfx('tap');
};
document.querySelector('#inspect').onclick = () => {
  enableAudio();
  zoom(!look.zoom);
  sfx('tap');
};
function sealAt(x, y) {
  if (y < 0.63 || y > 1) return -1;
  if (x >= 0.092 && x <= 0.29) return 0;
  if (x >= 0.71 && x <= 0.908) return 1;
  return -1;
}
function cardAt(x, y) {
  if (y < 0.59 || y > 0.999) return null;
  return tickets.find((a) => Math.abs(x - slots[a.i]) < 0.101) ?? null;
}
function deliver(a, seal) {
  const round = state.round;
  stamps[seal].hit = t;
  if (!applySeal(state, a.w, a.i, seal)) {
    selected = a.i;
    sfx('lock');
    return;
  }
  const yes = seal === 0;
  sfx(yes ? 'grant' : 'deny');
  selected = null;
  answer(a.w, a.i, yes, round);
  if (yes || (state.lastResult === 'NO_GIFT' && round !== state.round)) weatherChange(state);
  tickets.splice(tickets.indexOf(a), 1);
  a.sent = t;
  a.round = round;
  if (yes) outgoing.push(a);
  else {
    a.denied = true;
    const m = a.surface.material;
    m.map.dispose();
    m.map = paper(a.w, a.i, true);
    pile.push(a);
  }
  if (state.round !== round) nextPair();
  showProgress();
}
function coords(e) {
  const { left, top, width, height } = canvas.getBoundingClientRect();
  return { x: (e.clientX - left) / width, y: (e.clientY - top) / height };
}
function downEvent(e) {
  if (!ready || drag || !e.isPrimary || e.button !== 0) return;
  enableAudio();
  idle = t;
  hint.hidden = true;
  const { x, y } = coords(e);
  let mode = 'orbit',
    a;
  if (!look.zoom) {
    if (album !== null) mode = 'album';
    else if ((a = cardAt(x, y))) {
      mode = 'tag';
      selected = a.i;
      sfx('paper');
    } else if (y >= 0.614) {
      if (state.done && kept.length && x > 0.295 && x < 0.705) mode = 'gift';
      else if (x > 0.908 && pile.length) mode = 'stack';
      else if (selected !== null && sealAt(x, y) !== -1) mode = 'seal';
      else if (x < 0.1) mode = 'help';
      else mode = 'empty';
    }
  }
  drag = {
    pid: e.pointerId,
    mode,
    a,
    x,
    y,
    startX: x,
    startY: y,
    moved: false,
    on: -1,
    yaw: look.yaw,
    pitch: look.pitch,
  };
  canvas.setPointerCapture(e.pointerId);
}
function moveEvent(e) {
  if (!drag || e.pointerId !== drag.pid) return;
  const { x, y } = coords(e),
    dx = x - drag.startX,
    dy = y - drag.startY;
  drag.moved ||= Math.hypot(dx * innerWidth, dy * innerHeight) > 9;
  drag.x = x;
  drag.y = y;
  if (drag.mode === 'tag' && drag.moved) {
    drag.on = sealAt(x, y);
    look.yaw = clamp(drag.yaw - dx * 0.55, -0.79, 0.79);
    look.tilt = clamp(dy * 0.062, -0.034, 0.034);
  }
  if (drag.mode === 'orbit' && drag.moved) {
    look.yaw = clamp(drag.yaw - dx * 3.68, look.zoom ? -PI : -1.15, look.zoom ? PI : 1.15);
    look.pitch = clamp(drag.pitch + dy * 1.8, 0.25, 1.04);
  }
}
function upEvent(e) {
  if (!drag || drag.pid !== e.pointerId) return;
  moveEvent(e);
  const { mode, x, y, moved, a, startX } = drag;
  drag = null;
  idle = t;
  look.tilt = 0;
  const seal = sealAt(x, y);
  if (mode === 'tag') {
    if (moved && seal !== -1) deliver(a, seal);
    else if (moved) selected = null;
  } else if (mode === 'seal' && seal !== -1) {
    const item = tickets.find((o) => o.i === selected);
    if (item) deliver(item, seal);
  } else if (mode === 'orbit') {
    if (!moved) {
      look.focus = clamp((x - 0.5) * 5.3, -2.6, 2.6);
      look.yaw = (0.5 - x) * 0.76;
      look.pitch = clamp(0.42 + y * 0.24, 0.29, 0.72);
    }
    selected = null;
  } else if (mode === 'gift') {
    let slot = -1,
      nearest = 0.041;
    kept.forEach(({ u }, i) => {
      if (Math.abs(u - x) < nearest) {
        nearest = Math.abs(u - x);
        slot = i;
      }
    });
    if (slot !== -1) {
      album = pile.length + slot;
      sfx('paper');
    }
  } else if (mode === 'stack') {
    album = pile.length - 1;
    selected = null;
    sfx('paper');
  } else if (mode === 'album') {
    const total = pile.length + (state.done ? kept.length : 0);
    if (moved) album = (album + (x < startX ? -1 : 1) + total) % total;
    else {
      album = null;
      again.hidden = !state.done;
    }
    sfx('paper');
  } else if (mode === 'help') {
    idle = t - 4.5;
    selected = null;
  } else {
    selected = null;
    idle = t - 3.9;
  }
}
function cancelEvent(e) {
  if (e.pointerId === drag?.pid) {
    drag = null;
    selected = null;
    idle = t;
    look.tilt = 0;
  }
}
canvas.addEventListener('pointerdown', downEvent);
canvas.addEventListener('pointermove', moveEvent);
canvas.addEventListener('pointerup', upEvent);
canvas.addEventListener('pointercancel', cancelEvent);
canvas.addEventListener('lostpointercapture', cancelEvent);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
function teach() {
  const elapsed = t - idle;
  const silent = elapsed < 4.25 || look.zoom || drag || album !== null || !tickets.length;
  if (silent) {
    hint.hidden = true;
    return;
  }
  const q = (elapsed - 4.25) % 8;
  const a = tickets.find((o) => o.i === selected) || tickets[Math.floor(elapsed / 8) % tickets.length];
  hint.hidden = q > 2.42;
  const k = clamp((q - 0.56) / 1.49, 0, 1),
    u = k * k * (3 - 2 * k);
  hint.style.left = lerp(slots[a.i], targets[state.winner ? 1 : 0], u) * 100 + '%';
  hint.style.top = (0.807 - 0.073 * Math.sin(u * PI)) * 100 + '%';
  hint.style.opacity = clamp(Math.min(q, 2.42 - q) * 5, 0, 1);
}
function papersFrame() {
  for (let i = outgoing.length - 1; i >= 0; i--) {
    const a = outgoing[i],
      q = (t - a.sent) / 0.48;
    if (q >= 1) {
      a.g.visible = false;
      a.shadow.visible = false;
      kept.push(a);
      kept.sort((a, b) => a.round - b.round);
      outgoing.splice(i, 1);
      continue;
    }
    a.g.scale.setScalar(deskScale * (1 - q) * 0.71);
    a.g.rotation.x = -0.91;
    a.shadow.visible = false;
    place(a.g, 0.196 + q * 0.192, 0.779 - q * 0.41, 2.29 + q * 0.88);
  }
  if (state.done)
    kept.forEach((a, i) => {
      a.g.visible = true;
      if (album === pile.length + i) {
        place(a.g, 0.5, 0.487, 3.26);
        a.g.scale.setScalar(1.63 * deskScale);
        a.g.rotation.set(-0.83, 0, -0.061);
      } else {
        const side = i % 2 ? 1 : -1,
          rank = Math.floor(i / 2);
        a.u = 0.5 + side * (0.084 + rank * 0.046);
        a.g.scale.setScalar(0.484 * deskScale);
        a.g.rotation.set(-1.071, 0, -side * (rank - 1) * 0.215);
        place(a.g, a.u, 0.803 + 0.012 * rank, (0.464 + 0.164 * rank) * deskScale);
        place(a.shadow, a.u, 0.84);
        a.shadow.scale.set(1.93, 2.58, 1);
        a.shadow.visible = true;
      }
    });
  again.hidden = !state.done || album !== null;
  for (let i = 0; i < pile.length; i++) {
    const a = pile[i];
    if (album === i) {
      place(a.g, 0.5, 0.487, 3.26);
      a.g.scale.setScalar(1.63 * deskScale);
      a.g.rotation.set(-0.83, 0, 0.061);
    } else if (t - a.sent < 0.52) {
      const q = (t - a.sent) / 0.52,
        final = a.g.position.clone();
      place(a.g, 0.804, 0.769, 2.4);
      a.g.position.lerp(final, q);
      a.g.position.y += 0.614 * Math.sin(q * PI);
      a.g.rotation.x = lerp(-0.795, -1.47, q);
    }
  }
}
function frame(now) {
  const dt = last ? Math.min((now - last) / 1000, 0.12) : 0.016;
  last = now;
  t += dt;
  if (!document.hidden && density > 0.65) {
    slowFrames = clamp(slowFrames + (dt > 0.032 ? 1 : -2), 0, 55);
    if (slowFrames >= 55) {
      density *= 0.8;
      slowFrames = 0;
      resize();
    }
  }
  villageFrame(t, dt);
  animateLife(state, t, dt);
  renderer.clear();
  if (viewState.zoom < 0.001) {
    const covered = Math.floor(innerHeight * 0.31);
    renderer.setScissor(0, covered, innerWidth, innerHeight - covered);
    renderer.setScissorTest(true);
  }
  renderer.render(world, eye);
  renderer.setScissorTest(false);
  if (viewState.zoom < 0.99) {
    tableFrame(t, dt);
    papersFrame();
    renderer.clearDepth();
    renderer.render(desk, counterCam);
  }
  teach();
  requestAnimationFrame(frame);
}
document.fonts
  .load('16px Mochi')
  .catch(() => {})
  .then(() => {
    stamps.push(makeStamp(0), makeStamp(1));
    nextPair();
    showProgress();
    weatherChange(state);
    ready = true;
    requestAnimationFrame(frame);
  });
