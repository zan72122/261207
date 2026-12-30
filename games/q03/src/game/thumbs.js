// 着がえボタンの絵：実際のドレス姿をその場で撮る
import * as THREE from 'three';
import { Motion } from '../motion/motion.js'; import { Wearer } from '../look/wearer.js';
export function thumbs(r, env, size = 300) {
  const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = .8; const k = new THREE.DirectionalLight('#fff1dc', 2.4); k.position.set(-2, 4, 5); s.add(k, new THREE.HemisphereLight('#fff', '#e8d0dc', .7)); const c = new THREE.PerspectiveCamera(20, 1, .1, 20), w = new Wearer(s), out = []; c.position.set(.5, .98, 5.3); c.lookAt(0, .72, 0); const old = new THREE.Vector2(); r.getSize(old); const pr = r.getPixelRatio(); r.setPixelRatio(1); r.setSize(size, size, false); const a = r.getClearAlpha(); r.setClearColor(0, 0);
  for (let i = 0; i < 3; i++) { const M = new Motion(5); w.wear(i); for (let f = 0; f < 50; f++) w.update(1 / 60, M.update(1 / 60, { p: [0, 0, 0], yaw: .12, look: [0, 0] })); r.render(s, c); const v = document.createElement('canvas'); v.width = v.height = size; v.getContext('2d').drawImage(r.domElement, 0, 0); out.push(v); }
  r.setClearColor(0, a); r.setPixelRatio(pr); r.setSize(old.x, old.y, false); for (const m of Object.values(w.cache)) { m.skirt.dispose(); m.locks.dispose(); } return out;
}
