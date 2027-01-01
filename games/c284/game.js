let day = startDay(),
  actors = [],
  waiting,
  elapsed = 0,
  alt = 0,
  ride = null,
  lastLand = -9,
  showStormUntil = 0;
let angle = 0,
  turn = 0,
  mouse = 0,
  gesture = null,
  flurry = -9,
  returnTrip = null,
  endingActors = [];
let sound = true,
  audioContext,
  photos = [],
  page = 0,
  zoom = -1,
  storm = false;
const storageKey = 'c284.wall.1',
  game = $('game'),
  panel = $('panel'),
  next = $('next'),
  gallery = $('gallery');
try {
  photos = JSON.parse(localStorage.getItem(storageKey) || '[]')
    .filter((item) => item.src.startsWith('data:image/jpeg;base64,') && signs[item.n])
    .slice(-32);
} catch {}
function showPrint(tex) {
  tex.colorSpace = T.SRGBColorSpace;
  printMaterial.map?.dispose();
  printMaterial.map = tex;
  printMaterial.needsUpdate = true;
  pin.visible = true;
}
function loadPhoto() {
  const latest = photos.at(-1);
  if (!latest) return;
  new T.TextureLoader().load(latest.src, (tex) => {
    if (photos.at(-1) === latest) showPrint(tex);
    else tex.dispose();
  });
}
function remember(a, floor) {
  const shot = photograph(a, floor);
  // Use the rendered canvas for the wall immediately. Only stored copies need JPEG decoding.
  showPrint(new T.CanvasTexture(shot));
  photos.push({ n: floor, src: shot.toDataURL('image/jpeg', 0.87) });
  photos = photos.slice(-32);
  try {
    localStorage.setItem(storageKey, JSON.stringify(photos));
  } catch {}
  $('album').classList.add('new');
}
loadPhoto();
// Short synthesized mechanical clicks, lift motor, water and thunder effects.
function wake() {
  if (!sound) return;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
  } catch {}
}
function fx(type) {
  let ctx = audioContext;
  if (!ctx || !sound) return;
  const [from, to, len, volume, noise] = {
    tap: [660, 170, 0.068, 0.086],
    ride: [85, 155, 0.66, 0.047],
    bell: [1121, 1110, 0.519, 0.064],
    splash: [178, 824, 0.356, 0.103],
    pop: [252, 816, 0.186, 0.082],
    thunder: [612, 91, 1.04, 0.23, true],
    wind: [706, 322, 0.38, 0.092, true],
  }[type];
  let t = ctx.currentTime,
    g = ctx.createGain(),
    src,
    osc;
  if (noise) {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate),
      samples = buf.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    src = ctx.createBufferSource();
    src.buffer = buf;
    osc = ctx.createBiquadFilter();
    osc.type = 'lowpass';
    src.connect(osc);
  } else {
    src = osc = ctx.createOscillator();
    osc.type = type === 'ride' ? 'triangle' : 'sine';
  }
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(volume, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(g);
  g.connect(ctx.destination);
  src.start(t);
  src.stop(t + len + 0.01);
}
function thumb() {
  $('photos').replaceChildren();
  $('photos').classList.toggle('zoom', zoom >= 0);
  let count = Math.ceil(photos.length / 8);
  $('prev').hidden = zoom < 0 ? page === 0 : zoom === 0;
  $('more').hidden = zoom < 0 ? page >= count - 1 : zoom === photos.length - 1;
  $('pages').innerHTML =
    zoom < 0 && count > 1
      ? Array.from({ length: count }, (_, i) => '<i class="' + (i === page ? 'active' : '') + '"></i>').join('')
      : '';
  let start = zoom < 0 ? page * 8 : zoom;
  for (let i = start; i < Math.min(photos.length, start + (zoom < 0 ? 8 : 1)); i++) {
    let b = document.createElement('button');
    b.className = 'frame';
    b.setAttribute('aria-label', signs[photos[i].n]);
    let img = new Image();
    img.src = photos[i].src;
    img.draggable = false;
    b.innerHTML = icon(photos[i].n);
    b.prepend(img);
    b.onclick = () => {
      zoom = zoom === i ? -1 : i;
      page = Math.floor(i / 8);
      fx('tap');
      thumb();
    };
    $('photos').append(b);
  }
  if (!photos.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.innerHTML = icon(1) + icon('album') + icon(3);
    $('photos').append(empty);
  }
}
function openBook() {
  gallery.hidden = false;
  page = Math.max(0, Math.ceil(photos.length / 8) - 1);
  zoom = -1;
  $('album').classList.remove('new');
  fx('tap');
  thumb();
}
function closeBook() {
  fx('tap');
  gallery.hidden = true;
}
$('album').innerHTML = icon('album');
$('album').onclick = openBook;
$('sound').innerHTML = icon('sound');
$('sound').onclick = () => {
  sound = !sound;
  $('sound').innerHTML = icon(sound ? 'sound' : 'mute');
  wake();
  fx('tap');
};
gallery.querySelector('.close').innerHTML = icon('close');
gallery.querySelector('.close').onclick = closeBook;
gallery.onclick = (e) => {
  if (e.target === gallery) closeBook();
};
for (let [id, d] of [
  ['prev', -1],
  ['more', 1],
]) {
  $(id).innerHTML = icon('go');
  $(id).onclick = () => {
    if (zoom < 0) page += d;
    else zoom += d;
    fx('tap');
    thumb();
  };
}
function setupPanel() {
  let n = limits[day.stage];
  buildLandings(n);
  game.classList.toggle('grown', n > 3);
  let order = n === 3 ? [3, 2, 1] : Array.from({ length: n }, (_, i) => n - 1 - i + 2 * (i % 2));
  panel.className = n === 3 ? '' : 'pair';
  $('floors').innerHTML = order
    .map(
      (f) =>
        `<button class="floor" aria-label="${f}階 ${signs[f]}" data-n="${f}" style="--color:${hues[f]}"><span><strong class="${f === 10 ? 'two' : ''}">${f}</strong></span>${icon(f)}</button>`,
    )
    .join('');
  panel.hidden = false;
  next.hidden = true;
  $('wishes').hidden = false;
  $('wishes').innerHTML = day.guests
    .map((g, i) =>
      g.done
        ? ''
        : `<button class="bubble" data-i="${i}" aria-label="${signs[g.want]}">${icon(g.want)}</button>`,
    )
    .join('');
  focusGuest(day.active);
}
function focusGuest(index) {
  if (!day.guests[index] || day.guests[index].done) return;
  day.active = index;
  let list = $('wishes').children;
  for (let b of list)
    b.className = 'bubble' + (list.length > 1 ? ' small' + (+b.dataset.i === index ? ' selected' : '') : '');
  landingLight.visible = list.length > 1;
}
function addGuest(p, id, x, y, z, s) {
  const a = animal(p, id);
  a.root.position.set(x, y, z);
  a.root.scale.setScalar(s);
  a.home = x;
  a.size = s;
  a.spin = 0;
  a.jump = -10;
  a.shadow = shade(p, x, y + 0.01, z, 2.79 * s, 1.643 * s, 0.661);
  return a;
}
function removeGuest(a) {
  if (a) {
    discard(a.root);
    discard(a.shadow);
  }
}
function lobby() {
  for (let a of actors) removeGuest(a);
  removeGuest(waiting);
  waiting = null;
  actors = day.guests.map((g, i) =>
    day.guests.length === 2
      ? addGuest(lift, g.id, i ? 1.149 : -1.149, 0.682, 0.27, 0.819)
      : addGuest(lift, g.id, -0.224, 0.682, 0.185, 1.035),
  );
  let id = day.guests.at(-1).id + 1;
  if (id < cast.length) {
    waiting = addGuest(town, id, -4.583, 0, 0.719, 0.617);
  }
  if (day.reaction !== 'CURIOUS') reaction(actors[0], day.reaction);
  setupPanel();
}
function dispatch(n, seat = day.active) {
  if (!selectFloor(day, n, seat)) return;
  focusGuest(seat);
  fx('tap');
  fx('ride');
  for (let b of $('floors').children) b.classList.toggle('on', +b.dataset.n === n);
  for (let a of actors)
    if (a?.reaction) {
      discard(a.reaction);
      a.reaction = null;
      a.react = null;
    }
  const dst = floorY(n);
  ride = { start: alt, finish: dst, progress: 0, duration: 0.709 + Math.sqrt(Math.abs(alt - dst)) * 0.102 };
  returnTrip = null;
}
function updateWeather() {
  let newStorm = day.stage === 3 && day.clouds.length > 0;
  if (newStorm !== storm) {
    storm = newStorm;
    for (let q of [...roof.children]) discard(q);
  }
  for (let i = roof.children.length; i < day.clouds.length; i++) grump(i, storm);
}
function land() {
  const r = arrive(day);
  if (!r) return;
  lastLand = flurry = elapsed;
  ride = null;
  const actor = actors[day.active];
  actor.eyes.scale.y = 1;
  if (r.state === 'BLOOM') {
    sprout(day.flowers.length - 1);
    reaction(actor, 'FLOWER');
    fx('bell');
  } else {
    outfit(actor, r.floor);
    fx(r.state === 'FISH' ? 'splash' : 'pop');
    remember(actor, r.floor);
  }
  updateWeather();
  let other = actors.find((a, i) => !day.guests[i].done);
  if (other) {
    reaction(other, day.reaction);
    other.jump = elapsed;
    if (day.active === 0 && other.react === 'THUNDER') other.reaction.scale.x = -1;
  }
  panel.hidden = true;
  $('wishes').hidden = true;
  landingLight.visible = false;
  next.innerHTML = icon('go');
  next.hidden = false;
  turn = 0;
}
function finale() {
  next.innerHTML = icon('replay');
  next.setAttribute('aria-label', 'もう一度');
  removeGuest(waiting);
  waiting = null;
  for (let a of actors) removeGuest(a);
  actors = [];
  for (let [i, id] of [1, 0, 2].entries()) {
    let a = addGuest(lift, id, (i - 1) * 1.649, 0.68, i === 1 ? 0.718 : -0.421, i === 1 ? 0.941 : 0.701);
    if (day.log[id].state === 'BLOOM') reaction(a, 'FLOWER');
    else outfit(a, day.log[id].floor);
    endingActors.push(a);
  }
  flurry = elapsed;
  fx('bell');
}
function goNext() {
  fx('tap');
  angle = turn = 0;
  if (day.phase === 'FINALE') {
    day = startDay();
    for (let a of endingActors) removeGuest(a);
    endingActors = [];
    for (let q of [...garden.children, ...roof.children]) discard(q);
    updateWeather();
    lobby();
    showStormUntil = 0;
    lastLand = flurry = -9;
    next.setAttribute('aria-label', '次の客へ');
    alt = 0;
    returnTrip = null;
    return;
  }
  const stage = day.stage;
  let result = advance(day);
  if (result === 'OTHER') {
    let a = actors[day.active],
      gone = actors[1 - day.active];
    removeGuest(gone);
    actors[1 - day.active] = null;
    a.home = -0.224;
    a.size = 1.035;
    a.jump = elapsed;
    if (!a.reaction) reaction(a, day.reaction);
    a.reaction.scale.x = 1;
    setupPanel();
    return;
  }
  if (result === 'LOBBY' || result === 'FINALE') {
    returnTrip = { start: alt, progress: 0 };
    fx('wind');
    if (result === 'FINALE') {
      finale();
      return;
    }
    if (day.stage !== stage) {
      flurry = elapsed;
      fx('bell');
    }
    if (day.stage !== stage && day.stage === 3) {
      showStormUntil = elapsed + 4.6;
      fx('thunder');
    }
    updateWeather();
    lobby();
  }
}
// The arrow accepts a release within its bounds. Keyboard activation also works.
next.addEventListener('pointerup', (e) => {
  if (
    e.isPrimary &&
    !gesture &&
    !next.hidden &&
    document.elementFromPoint(e.clientX, e.clientY)?.closest('#next')
  )
    goNext();
});
next.onclick = (e) => {
  if (e.detail === 0) goNext();
};
function project(p, x = 0, y = 0, z = 0) {
  let v = p.localToWorld(new V(x, y, z)).project(cam);
  return { x: (1 + v.x) * 0.5 * innerWidth, y: (1 - v.y) * 0.5 * innerHeight };
}
function hit(p, x, y, r, sy = 1) {
  const v = project(p);
  return Math.hypot(v.x - x, (v.y - y) / sy) < r * innerHeight;
}
function atFloor(x, y) {
  return document.elementFromPoint(x, y)?.closest('.floor');
}
function hover(button) {
  const old = panel.querySelector('.hover');
  if (button !== old) {
    old?.classList.remove('hover');
    button?.classList.add('hover');
  }
}
function endGesture() {
  gesture = null;
  $('token').style.display = 'none';
  hover(null);
}
game.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) return;
  wake();
  if (!gallery.hidden || e.target.closest('nav,#next')) return;
  const x = e.clientX,
    y = e.clientY,
    b = e.target.closest('.bubble'),
    f = e.target.closest('.floor');
  let i = b ? +b.dataset.i : actors.findIndex((a) => a && hit(a.head, x, y, 0.131 * a.root.scale.x, 1.53));
  if (!f && !b && pin.visible && hit(pin, x, y, 0.066) && i < 0) {
    openBook();
    return;
  }
  if (day.phase === 'LANDED' || day.phase === 'FINALE') {
    gesture = { kind: 'orbit', x, y, angle: turn };
    game.setPointerCapture(e.pointerId);
    return;
  }
  if (i < 0 && !f && waiting && hit(waiting.head, x, y, 0.096, 1.63)) {
    waiting.jump = elapsed;
    fx('pop');
    return;
  }
  if (!f && i < 0) return;
  if (i >= 0) {
    if (day.phase === 'RIDING' && i !== day.active) return;
    focusGuest(i);
    actors[i].jump = elapsed;
    fx('tap');
  }
  gesture = { kind: f ? 'button' : 'animal', i: day.active, x, y, button: f };
  game.setPointerCapture(e.pointerId);
  hover(f);
});
game.addEventListener('pointermove', (e) => {
  if (!e.isPrimary) return;
  let x = e.clientX,
    y = e.clientY;
  mouse = clamp(x / innerWidth - 0.5, -0.5, 0.5);
  if (!gesture) return;
  let dx = x - gesture.x,
    dy = y - gesture.y;
  if (gesture.kind === 'orbit') {
    turn = gesture.angle + (dx * TAU) / innerWidth;
    return;
  }
  if (gesture.kind === 'animal' && dx * dx + dy * dy > 80) {
    let token = $('token');
    if (!token.style.display || token.style.display === 'none')
      token.innerHTML = icon(day.guests[gesture.i].want);
    Object.assign(token.style, { display: 'block', left: x + 'px', top: y + 'px' });
  }
  hover(atFloor(x, y));
});
game.addEventListener('pointerup', (e) => {
  if (!gesture || !e.isPrimary) return;
  let f = atFloor(e.clientX, e.clientY);
  if (gesture.kind === 'orbit') {
    if (Math.abs(e.clientX - gesture.x) < 12 && actors[day.active]) {
      actors[day.active].spin += TAU;
      actors[day.active].jump = elapsed;
      fx('pop');
    }
  } else if (f && !panel.hidden) dispatch(+f.dataset.n, gesture.i);
  endGesture();
});
game.addEventListener('pointercancel', endGesture);
game.addEventListener('lostpointercapture', (e) => {
  if (e.isPrimary) endGesture();
});
game.addEventListener('click', (e) => {
  if (e.detail !== 0) return;
  let b = e.target.closest('.floor'),
    u = e.target.closest('.bubble');
  if (b) dispatch(+b.dataset.n);
  if (u) focusGuest(+u.dataset.i);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeBook();
});
function pose(a, i, t, dt, isWaiting = false) {
  const clock = t * 2.74 + a.id,
    active = actors[day.active] === a;
  const landed = day.phase === 'LANDED' && active,
    final = day.phase === 'FINALE',
    reveal = landed ? t - lastLand : 5;
  const jump = Math.max(0, sin(clamp((t - a.jump) / 0.524) * PI)) * 0.273;
  const dance = final ? Math.abs(sin(4 * t + i * 1.027)) * 0.294 : 0;
  let liftOff = landed ? sin(PI * clamp(reveal / 0.523)) * 0.44 : 0;
  const delta = clamp(dt * 10.8);
  a.root.position.x = mix(a.root.position.x, a.home, delta);
  a.root.scale.setScalar(mix(a.root.scale.x, a.size, delta));
  a.shadow.position.x = a.root.position.x;
  a.root.rotation.y = isWaiting
    ? 0.47 + 0.157 * sin(clock * 0.664)
    : 0.067 * sin(clock * 0.541) + 0.069 * mouse;
  a.body.position.y = jump + liftOff + dance + 0.016 * (1 + sin(clock));
  a.body.scale.y = 1 + 0.012 * sin(clock) - 0.046 * jump;
  a.spin = Math.max(0, a.spin - dt * 8.47);
  a.body.rotation.y = a.spin + (landed ? angle : 0) + (final ? 0.217 * sin(clock) : 0);
  a.head.rotation.x = -0.066 + 0.033 * sin(clock * 0.71);
  a.head.rotation.z =
    (a.react === 'SPLASH' || a.react === 'THUNDER' ? -0.224 : a.react === 'SWEET' ? 0.196 : 0.063) *
    sin(clock * 0.529 + 0.65);
  a.eyes.scale.y = 1 - 0.937 * Math.pow(Math.max(0, cos(t * 1.851 + a.id + 2.572)), 138);
  for (let [j, arm] of a.arms.entries()) {
    const k = j ? 1 : -1;
    let wave = landed || final || a.react === 'WOW' || a.react === 'SWEET' || jump > 0.002;
    arm.rotation.z = k * (wave ? 1.426 + 0.413 * sin(clock * 3) : 0.326 + 0.089 * sin(clock));
    if (a.ears[j])
      a.ears[j].rotation.z = a.ears[j].userData.tilt + k * (0.048 * sin(clock * 1.011) + 0.254 * jump);
  }
  if (a.hat) a.hat.scale.setScalar(1 + 0.197 * sin(11 * reveal) * Math.max(0, 1 - reveal));
}
let quality = 1,
  framesCount = 0,
  framesStart = 0;
function resize() {
  const w = innerWidth,
    h = innerHeight;
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  render.setPixelRatio(Math.min(devicePixelRatio, 1.55, Math.sqrt(1620000 / w / h)) * quality);
  render.setSize(w, h, false);
}
window.addEventListener('resize', resize);
resize();
const passing = grump(0, true);
rig.attach(passing);
const gloom = new T.Color(0x7599c4);
let zoomIn = 0,
  cameraSwing = 0,
  before = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (!gallery.hidden || document.hidden) {
    before = now;
    framesCount = framesStart = 0;
    return;
  }
  let dt = clamp((now - before) / 1000, 0, 0.125);
  before = now;
  elapsed += dt;
  if (returnTrip) {
    returnTrip.progress += dt / 0.711;
    alt = mix(returnTrip.start, 0, smooth(returnTrip.progress));
    if (returnTrip.progress >= 1) returnTrip = null;
  }
  if (ride) {
    ride.progress += dt / ride.duration;
    alt = mix(ride.start, ride.finish, smooth(ride.progress));
    if (ride.progress >= 1) land();
  }
  const t = elapsed,
    atEnd = day.phase === 'FINALE',
    landed = day.phase === 'LANDED',
    travel = ride ? sin(PI * ride.progress) : 0,
    ending = day.ending;
  rig.position.y = alt;
  town.visible = alt < 5;
  back.visible = alt < 11;
  high.visible = alt > 1.91;
  for (let q of high.children) q.visible = q.position.x > 0 || Math.abs(q.position.y - alt - 3.42) > 2.26;
  angle = mix(angle, turn, clamp(dt * 12));
  let actor = actors[day.active],
    multi = day.guests.length === 2 && !day.guests.some((g) => g.done);
  zoomIn = mix(zoomIn, landed ? 1 : 0, clamp(dt * 4.9));
  const fly = travel * (day.target % 2 ? 1 : -1);
  cameraSwing = mix(cameraSwing, fly * 2.454 + 0.776 * sin(t * 0.412) * zoomIn + mouse * 0.48, clamp(dt * 4));
  for (let [idx, { p, prop }] of platforms.entries()) {
    p.visible = idx < limits[day.stage] && Math.abs(floorY(idx + 1) - alt) < 5.936;
    if (p.visible) {
      p.position.x = day.stage > 1 ? -4.941 : -5.345;
      p.scale.setScalar(day.stage > 1 ? 0.738 : 0.848);
      p.position.z = cam.aspect < 1.4 ? -0.655 : -0.287;
      p.position.y = floorY(idx + 1) + (day.stage > 1 ? 0.63 : 0.317);
      prop.rotation.y = 0.24 * sin(1.597 * t);
      prop.position.y = 1.062 + 0.129 * sin(2.379 * t);
    }
  }
  const dist = 17.69 + Math.max(0, 1.36 - cam.aspect) * 10.5 + travel * 1.773 - zoomIn * 0.864;
  const lookX = 0.741 + (day.stage !== 1 ? 0.433 : 0) + 0.044 * sin(t * 0.23);
  cam.position.set(
    lookX + 0.45 + cameraSwing + 0.275 * sin(t * 0.332),
    alt + 5.847 + travel * 1.081 + 0.123 * sin(0.591 * t),
    dist,
  );
  cam.lookAt(lookX - 0.294 * zoomIn, alt + 3.49 + 0.047 * sin(0.693 * t), 0);
  cam.updateMatrixWorld();
  rig.updateMatrixWorld();
  needle.rotation.z = mix(
    needle.rotation.z,
    day.target ? 1.214 - (2.428 * (day.target - 1)) / (limits[day.stage] - 1) : 1.32,
    clamp(dt * 7),
  );
  balloon.visible = alt < 3;
  balloon.position.y = 5.574 + 0.21 * sin(0.751 * t);
  balloon.rotation.z = 0.066 * sin(t * 0.689);
  sky.position.x = 1.612 * sin(0.06 * t);
  for (let m of stars.children)
    m.scale.setScalar(m.userData.size * (0.71 + 0.55 * sin(t * 2.467 + m.position.x * 5)));
  for (let [i, a] of actors.entries()) if (a) pose(a, i, t, dt);
  for (let [i, a] of endingActors.entries()) pose(a, i, t, dt);
  if (waiting) pose(waiting, -1, t, dt, true);
  if (landingLight.visible) landingLight.position.set(actor.home, 0.702, 0.212);
  if (!$('wishes').hidden)
    for (let b of $('wishes').children) {
      let index = +b.dataset.i,
        a = actors[index];
      const xy = project(lift, multi ? a.home : 1.659, multi ? 4.609 : 5.091, 0.609);
      b.style.left = xy.x + 'px';
      b.style.top = xy.y + sin(t * 2.254 + index) * 4 + 'px';
    }
  const shower = (storm && ending !== 'RAINBOW') || t < showStormUntil;
  passing.visible = t < showStormUntil;
  passing.position.x = -8 + (showStormUntil - t) * 3.54;
  passing.position.y = 7.226 + 0.266 * sin(3 * t);
  rain.visible = shower;
  bolts.visible = shower && ((t + 0.5) % 3.344 < 0.242 || (t < showStormUntil && sin(t * 7) > 0.06));
  scene.background = shower ? gloom : skyTex;
  rainbow.visible = ending === 'RAINBOW';
  garland.visible = ending === 'GARDEN';
  daylight.intensity = bolts.visible ? 1.975 : 1.51;
  if (shower)
    for (let [j, m] of drops.entries()) {
      m.position.y -= dt * 5.19;
      if (m.position.y < -0.67) m.position.y += 10.378;
      m.updateMatrix();
      rain.setMatrixAt(j, m.matrix);
    }
  if (shower) rain.instanceMatrix.needsUpdate = true;
  for (let [i, q] of roof.children.entries()) {
    q.rotation.z = 0.082 * sin(2.849 * t + i * 5) + 0.048;
    q.scale.setScalar(q.userData.size * (1 + 0.05 * sin(t * 2.132 + i)));
  }
  for (let [i, q] of garden.children.entries()) q.rotation.z = 0.119 * sin(t * 1.782 + i * 1.867);
  const confetti = t - flurry;
  celebration.visible = atEnd || confetti < 1.543;
  if (celebration.visible)
    for (let [i, { m, pool, slot }] of pieces.entries()) {
      const s = m.userData.speed,
        u = m.userData.dir;
      if (atEnd) {
        m.position.set(6.751 * sin(u), 8.661 - ((t * 2.46 * s + i * 3.561) % 10), 1.682 * cos(u) + 1);
      } else {
        m.position.set(
          (actor?.home || 0) + 4.698 * s * sin(u) * confetti,
          2.243 + confetti * (4.947 + 4.73 * s) - 7.81 * confetti ** 2,
          1.26 + 2.07 * cos(u) * confetti,
        );
      }
      m.rotation.set(5.212 * t + s, u, 6.716 * t + i);
      m.updateMatrix();
      pool.setMatrixAt(slot, m.matrix);
    }
  if (celebration.visible) paper.instanceMatrix.needsUpdate = sparks.instanceMatrix.needsUpdate = true;
  // Reduce fill rate on sustained slow frames. Layout remains in CSS pixels.
  if (!framesStart) framesStart = now;
  if (++framesCount >= 50) {
    let avg = (now - framesStart) / framesCount;
    const prior = quality;
    if (avg > 31 && quality > 0.71) quality = Math.max(0.7, quality - 0.15);
    if (avg < 18 && quality < 1) quality = Math.min(1, quality + 0.05);
    framesCount = 0;
    framesStart = now;
    if (quality !== prior) resize();
  }
  render.render(scene, cam);
}
lobby();
requestAnimationFrame(frame);
