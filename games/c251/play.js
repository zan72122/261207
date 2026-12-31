// play.js — (build stage) place the child, the six hoodies and the camera
(function () {
  'use strict';
  const V3 = THREE.Vector3;
  const SPECS = [
    { size: 'S', body: 0xff7b6e, lining: 0xffdcd2, str: 0xfdfcf6, L: 0.2, R: 0.6, gL: 0, gR: 0 },
    { size: 'S', body: 0xf2bf3a, lining: 0xfff0c2, str: 0x3d6fd6, L: 0.62, R: 0.22, gL: 0, gR: 0 },
    { size: 'B', body: 0x3f5c9e, lining: 0xc9d6f2, str: 0xffd24a, L: 0.3, R: 0.92, gL: 0, gR: 0 },
    { size: 'B', body: 0x46a777, lining: 0xc9f0d8, str: 0xff7096, L: 0.95, R: 0.33, gL: 0, gR: 0 },
    { size: 'S', body: 0xef93bb, lining: 0xffe1ee, str: 0x6c4bd1, L: 0.53, R: 0.5, gL: 0.34, gR: 0.04 },
    { size: 'B', body: 0x8b9099, lining: 0xe3e6ea, str: 0xff9636, L: 0.7, R: 0.72, gL: 0.08, gR: 0.42 },
  ];
  const kid = W.makeKid();
  W.scene.add(kid.root);
  const hoodies = SPECS.map((s, i) => new H.Hoodie(s, i));
  hoodies[0].wear(kid);
  SPECS.forEach((s, i) => { if (i === 0) return; const h = H.makeHanging(s); h.position.copy(W.rackSlot(i)); W.rack.add(h); });
  const cam = W.camera;
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot') || 'wide';
  let t = 0;
  function frame() {
    t += 1 / 60;
    hoodies[0].render(1 / 60, { L: 0.2, R: 0.6, gL: 0, gR: 0, grab: {}, lost: {}, t });
    kid.animate(t, 1 / 60, { walk: 0, walkPhase: 0, lean: 0, pitch: 0, jump: 0, lookX: 0, armUp: 0, tilt: 0 });
    if (shot === 'wide') { cam.position.set(0.2, 1.75, 5.6); cam.lookAt(0, 1.05, -0.6); }
    else { cam.position.set(0.25, 1.05, 1.95); cam.lookAt(0, 0.9, 0); }
    W.renderer.render(W.scene, cam);
  }
  window.__frame = frame;
  frame();
  (function loop() { frame(); requestAnimationFrame(loop); })();
})();
