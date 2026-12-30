// Stills of the real page. Run through a Playwright page that has index.html?dev open:
//   export default (page,{out}) ; V=comma list of view names (default all) ; files: <out without .png>_<name>.png
const VIEWS = {
  // name: { stage, step (seconds to run first), pos (princess), yaw, cam: [eye, look, fov] | null = game camera, lit: extra groups }
  title:   { title: true, step: 2 },
  pier:    { stage: 1, step: 2 },
  quay:    { stage: 2, step: 3, pos: [-19.5, 1.2, 2.6], cam: [[-20.6, 2.7, 8.6], [-20.9, 3.3, -4], 50] },
  plaza:   { stage: 3, step: 3, pos: [13.6, 1.2, -1.0], cam: [[19.5, 3.0, 2.6], [10.0, 3.1, -11.0], 48] },
  terrace: { stage: 3, step: 3, pos: [15.6, 4.4, -16.4], cam: [[12.4, 6.3, -19.4], [21.5, 3.4, 4], 46] },
  moonroad:{ stage: 4, step: 3, pos: [-19.6, 1.02, 25.8], cam: [[-23.6, 2.5, 19.6], [-9.0, 3.1, 46], 46] },
  island:  { stage: 4, step: 3, pos: [51.5, 2.0, 31.2], cam: [[44.2, 2.6, 36.8], [57.5, 6.4, 31.4], 50] },
  harbor:  { stage: 4, step: 4, pos: [28.2, 1.02, 14.0], cam: [[30.5, 6.5, 34], [4, 5.2, -10], 42] },
  face:    { stage: 2, step: 2, pos: [-20.5, 1.2, 2.0], yaw: 0.5, cam: [[-19.75, 2.42, 3.75], [-20.42, 2.26, 2.0], 30] },
};
export default async (page, { out }) => {
  const names = (process.env.V || Object.keys(VIEWS).join(',')).split(',');
  for (const n of names) {
    const v = VIEWS[n]; const t0 = Date.now();
    const st = await page.evaluate(v => {
      const p = window.__p08, g = window.__game;
      if (!v.title) { g.goStage(v.stage); const pr = p.parts.princess; if (v.pos) { pr.setPos(...v.pos); if (v.yaw !== undefined) pr.face(v.yaw, true); } }
      p.step(Math.round(v.step * 30), 1 / 30);
      if (v.cam) { const [e, l, f] = v.cam, c = p.camera; c.fov = f; c.updateProjectionMatrix(); c.position.set(...e); c.lookAt(...l); c.updateMatrixWorld(true); c.matrixWorldInverse.copy(c.matrixWorld).invert(); }
      p.renderFrame(); p.renderer.getContext().finish(); return { state: g.state(), stats: p.stats.total };
    }, v);
    await page.waitForTimeout(2200);
    await page.screenshot({ path: out.replace(/\.png$/, '_' + n + '.png'), timeout: 90000 });
    console.log(n, Date.now() - t0 + 'ms', JSON.stringify(st.stats));
  }
};
