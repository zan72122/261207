// Picture-only overlay: no words, no numbers.
import * as THREE from 'three';
const svg = (vb, inner, extra = '') => `<svg viewBox="${vb}" ${extra} fill="none" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const G = {
  1: `<path d="M20 34C19 25 13 24 9 17M20 34c1-10 8-11 11-20M20 27c-1-8-1-12 0-20M14 23c-4 0-6-2-8-5M27 21c4 0 6-1 8-4M20 17c3-2 4-4 4-7" stroke="#f0826c" stroke-width="3.6"/><path d="M8 35h24" stroke="#e9d5a0" stroke-width="3"/>`,
  2: `<path d="M4 14c8 6 24 6 32 0M4 20c8 6 24 6 32 0" stroke="#7fb4d6" stroke-width="3.4"/><path d="M4 17c8 6 24 6 32 0" stroke="#e7edf8" stroke-width="2.4" stroke-dasharray="3 4"/><path d="M18 23l-5 13M22 23l5 13" stroke="#e59aa6" stroke-width="3.6"/>`,
  3: `<path d="M20 35C8 33 4 22 7 14c4-7 22-7 26 0 3 8-1 19-13 21z" fill="#f4d9c4" stroke="#d9a48c" stroke-width="1.6"/><path d="M20 34L11 11M20 34L16 9M20 34V8.600M20 34l4-25M20 34l9-23" stroke="#d9a48c" stroke-width="1.5"/>`,
  4: `<circle cx="20" cy="17" r="12" stroke="#cfd8e8" stroke-width="3"/><path d="M14 27a6 6 0 0112 0v4H14z" fill="#e4eaf4" stroke="#aab6cc" stroke-width="1.4"/><circle cx="20" cy="33.500" r="2.200" fill="#aab6cc"/>`,
  5: `<path d="M5 25c4 8 26 8 30 0" stroke="#7fb07a" stroke-width="4"/>` + [[7, 22, '#f2a7bd'], [14, 27, '#f6e3a0'], [21, 28.5, '#d6a9ea'], [28, 26, '#f6b48f'], [34, 21, '#f2a7bd']].map(([x, y, c]) => [0, 1, 2, 3, 4].map(k => `<circle cx="${x + 3 * Math.cos(k * 1.257)}" cy="${y + 3 * Math.sin(k * 1.257)}" r="2.3" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="1.7" fill="#fff3c4"/>`).join(''),
  6: Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.06 + i * 0.088); return `<circle cx="${20 - 15 * Math.cos(a)}" cy="${11 + 18 * Math.sin(a)}" r="${2.3 + (i === 5 ? 1.6 : 0)}" fill="#f6f1ea" stroke="#cdbfb4" stroke-width=".7"/>`; }).join(''),
  7: `<path d="M20 4l4.700 10.500L35 16l-7.700 7.800L29 35l-9-5.500L11 35l1.700-11.200L5 16l10.300-1.500z" fill="#f8e6bd" stroke="#d6ab62" stroke-width="1.8"/><path d="M20 9v18M20 20l-9-3M20 20l9-3M20 20l-5 9M20 20l5 9" stroke="#d6ab62" stroke-width="1.200"/>`,
};
const BOAT = `<path d="M3 21h26l-4 7H7z" fill="#f3d38c"/><path d="M15 3v17M15 4l10 14H15zM13.500 7L6 18h7.500z" fill="#fbeccb" stroke="#fbeccb"/>`;
const HAND = `<path d="M30 6c5 0 8 3 8 8v24c1-4 13-4 13 3 2-4 12-3 12 4 3-3 10-1 10 5v20c0 16-9 28-25 28-13 0-19-6-25-17L10 60c-3-6 5-12 10-6l3 5V14c0-5 3-8 7-8z" fill="#fff4e2" stroke="#24376b" stroke-width="3.500"/>`;
const MOON = (id) => `<defs><radialGradient id="${id}" cx=".38" cy=".34" r=".8"><stop stop-color="#fffdf2"/><stop offset=".6" stop-color="#f3e7c4"/><stop offset="1" stop-color="#cfc6ae"/></radialGradient></defs>`;
const LOGO = `<defs><radialGradient id="lm" cx=".4" cy=".35" r=".75"><stop stop-color="#fffdf2"/><stop offset="1" stop-color="#e8dab2"/></radialGradient><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff6dc"/><stop offset="1" stop-color="#f0c67c"/></linearGradient></defs>
<g transform="translate(300 92)"><circle r="70" fill="url(#lm)"/><path d="M-26-28a13 13 0 1020 14M14 8a17 17 0 1022 16M-34 22a8 8 0 1012 9" stroke="#d3c59d" stroke-width="3" opacity=".55"/>
<path d="M-7-24l-3-11 6 5 4-9 4 9 6-5-3 11z" fill="#16264f"/><path d="M0-27c9 0 14 6 14 14 0 7-4 12-9 14l1 6c8 2 11 6 12 13l3 16c5 14 12 26 15 38h-72c3-12 10-24 15-38l1-5c-7 6-15 7-20 3 7-1 9-8 9-17 0-7-1-14 1-24 2-11 10-20 30-20z" fill="#16264f"/><path d="M14 12c8 3 14 8 21 9" stroke="#16264f" stroke-width="7"/><path d="M37 21v8" stroke="#16264f" stroke-width="2.500"/><path d="M31 30h12l3 17H28z" stroke="#16264f" stroke-width="3" fill="#ffc268"/></g>
<path d="M30 190c30-14 60-14 90 0s60 14 90 0 60-14 90 0 60 14 90 0 60-14 90 0 60 14 90 0" stroke="url(#lg)" stroke-width="7"/><path d="M120 212c26-11 50-11 76 0s50 11 76 0 50-11 76 0 50 11 76 0" stroke="url(#lg)" stroke-width="5" opacity=".65"/>
<g transform="translate(84 116)">${`<path d="M-44 46h96l-16 24h-66z" fill="#f0c67c"/><path d="M0-30v74M4-26l38 62H4zM-5-14l-28 50h28z" fill="#fff1cf" stroke="#fff1cf" stroke-width="3"/>`}</g>
<g transform="translate(516 112)"><path d="M-46 74v-50L-20 0 6 24v50zM6 74V8L30-14 54 8v66z" fill="#16264f" stroke="#f0c67c" stroke-width="4"/><path d="M-32 34h12v14h-12zM-14 34h12v14h-12zM18 18h10v14H18zM34 18h10v14H34zM18 42h10v14H18zM34 42h10v14H34z" fill="#ffc268"/><path d="M-24 74V58h10v16" fill="#ffc268"/></g>`;
export function createHud(dom, camera) {
  dom.innerHTML = `<div class="row drops">${svg('0 0 60 84', `<path d="M22 8c0-8 16-8 16 0" stroke="#d9e2f4" stroke-width="3"/><path d="M14 18l16-9 16 9z" fill="#33456f" stroke="#d9e2f4" stroke-width="2"/><path d="M13 20h34l4 44H9z" fill="rgba(16,30,70,.55)" stroke="#d9e2f4" stroke-width="2.500"/><path d="M7 66h46v6H7z" fill="#33456f" stroke="#d9e2f4" stroke-width="2"/><g id="dd"></g>`)}</div>
<div class="row fleet">${Array.from({ length: 8 }, () => svg('0 0 32 32', BOAT)).join('')}</div>
<div class="row gifts">${[1, 2, 3, 4, 5, 6, 7].map(i => `<div class="gift">${svg('0 0 40 40', G[i])}</div>`).join('')}</div>
<button class="btn mute" aria-label="sound">${svg('0 0 32 32', `<path d="M5 12h5l8-7v22l-8-7H5z" fill="#e8eefc"/><path class="w" d="M22 11c3 3 3 7 0 10M25.500 7.500c5 5 5 12 0 17" stroke="#e8eefc" stroke-width="2.400"/>`)}</button>
<div class="hand">${svg('0 0 80 104', HAND)}</div>
<div class="title"><div class="logo">${svg('0 0 600 226', LOGO)}</div>
<button class="btn go">${svg('0 0 132 132', MOON('mg') + `<circle cx="66" cy="66" r="60" fill="url(#mg)"/><path d="M54 40l40 26-40 26z" fill="#24376b" stroke="#24376b" stroke-width="9"/>`)}</button>
<button class="btn again">${svg('0 0 96 96', `<circle cx="48" cy="48" r="44" fill="rgba(20,36,80,.72)" stroke="#d9e2f4" stroke-width="2.500"/><path d="M68 40a22 22 0 10 1 16" stroke="#f3e7c4" stroke-width="7"/><path d="M71 24v18H53" stroke="#f3e7c4" stroke-width="7"/>`)}</button></div>
<div class="veil">${svg('0 0 200 200', MOON('mv') + `<circle cx="100" cy="100" r="78" stroke="#3a5290" stroke-width="2"/><clipPath id="cp"><rect id="cr" x="0" y="200" width="200" height="200"/></clipPath><circle cx="100" cy="100" r="76" fill="url(#mv)" clip-path="url(#cp)"/>`)}</div>
<div class="turn">${svg('0 0 120 120', `<rect x="14" y="38" width="92" height="60" rx="8" stroke="#f3e7c4" stroke-width="5"/><path d="M40 26c12-12 30-12 42 0M82 12v15H67" stroke="#f3e7c4" stroke-width="5"/>`)}</div>`;
  const $ = s => dom.querySelector(s), gifts = [...dom.querySelectorAll('.gift')], fleet = [...dom.querySelectorAll('.fleet svg')], hand = $('.hand'), title = $('.title');
  const dots = $('#dd'); let shown = -1; const P = [];
  for (let r = 0, i = 0; i < 30; r++) for (let c = 0; c < 6 && i < 30; c++, i++) P.push([15.5 + c * 5.8 + (r % 2 ? 0 : 0) - r * -.0, 60 - r * 7.4]);
  dots.innerHTML = P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.1" fill="#dff0ff" opacity="0" style="transition:opacity .3s;filter:drop-shadow(0 0 2px #9fd0ff)"/>`).join('');
  const dc = [...dots.children]; const v = new THREE.Vector3(); let handAt = null, handKind = 'tap';
  const api = {
    dom, onMute: null,
    progress(p) { $('#cr').setAttribute('y', 200 - 176 * p - 12 * (p > 0)); },
    ready() { $('.veil').classList.add('off'); setTimeout(() => $('.veil').remove(), 1400); },
    title(on, { saved = false, onGo, onAgain } = {}) {
      title.classList.toggle('show', on); if (!on) return; const go = $('.go'), ag = $('.again'); go.classList.toggle('pair', saved); ag.classList.toggle('pair', saved);
      const once = f => () => { if (!title.classList.contains('show')) return; title.classList.remove('show'); f?.(); }; go.onclick = once(onGo); ag.onclick = once(onAgain);
    },
    show(on) { dom.classList.toggle('on', on); },
    setDrops(n) { if (n === shown) return; shown = n; dc.forEach((e, i) => e.setAttribute('opacity', i < n ? 1 : 0)); },
    setGifts(mask, fresh) { gifts.forEach((e, i) => { const g = !!(mask & (1 << (i + 1))) || !!(mask & 0); e.classList.toggle('got', g); }); if (fresh) { const e = gifts[fresh - 1]; e.classList.add('new'); setTimeout(() => e.classList.remove('new'), 1500); } },
    setBoats(n) { fleet.forEach((e, i) => e.classList.toggle('home', i < n)); },
    hand(p, kind = 'tap') { handAt = p; handKind = kind; hand.className = 'hand ' + (p ? 'show ' : '') + kind; },
    update() { if (!handAt) return; if (handKind === 'drag') { hand.style.transform = `translate(${innerWidth / 2}px,${innerHeight * .46}px)`; return; } v.copy(handAt).project(camera); hand.style.transform = `translate(${(v.x * .5 + .5) * innerWidth}px,${(-v.y * .5 + .5) * innerHeight}px)`; hand.style.visibility = v.z < 1 ? '' : 'hidden'; },
    fade: null,
  };
  let muted = false; $('.mute').onclick = () => { muted = !muted; $('.mute .w').style.opacity = muted ? 0 : 1; api.onMute?.(muted); };
  return api;
}
