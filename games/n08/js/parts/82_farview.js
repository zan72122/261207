/* ============================================================
   部品 82  FarView  ─ 焼いた遠景の板（汎用。tools/gen_farview.py の絵。朝・夕・夜を時刻でまぜる。空は透明なので後ろに Outdoor を置く）
     const f = new PARTS.FarView({ day, eve, night, w:21.5, h:4.8, pos:[x,y,z], mill:{ p:[x,y,z], r } })   f.time = Outdoor と同じ 0…2   毎フレーム f.update(dt)
     f.gust(v) … 風車がいきおいよく回る
   ============================================================ */
PARTS.FarView = class {
  constructor({ day, eve, night, w, h, pos = [0, 0, 0], mill }) {
    for (const t of [day, eve, night]) { t.flipY = false; t.generateMipmaps = true; } const U = this.u = { uT: { value: 0 }, tA: { value: day }, tB: { value: eve }, tC: { value: night } }, G = this.group = new THREE.Group(), K = 'float e=smoothstep(.55,1.,uT), n=smoothstep(1.1,1.5,uT)*(1.-smoothstep(1.75,2.,uT)); e*=1.-smoothstep(1.75,2.,uT);';
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v; void main(){ v=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float uT; uniform sampler2D tA,tB,tC; void main(){ ${K} vec4 c=mix(mix(texture2D(tA,v),texture2D(tB,v),e),texture2D(tC,v),n); if(c.a<.01) discard; vec3 hz=mix(mix(vec3(.80,.90,.93),vec3(.86,.60,.52),e),vec3(.13,.10,.26),n); c.rgb=mix(c.rgb,hz,.16*(1.-.35*v.y)); gl_FragColor=c;\n#include <colorspace_fragment>\n}` })); o.position.set(...pos); o.renderOrder = -2; G.add(o);
    this.a = .4; this.v = .5; if (mill) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.fillStyle = '#a07a5c'; x.fillRect(-3, 0, 6, 120); x.fillStyle = '#fffaf0'; x.fillRect(4, 26, 25, 92); x.strokeStyle = '#d8b48c'; x.lineWidth = 3; x.strokeRect(4, 26, 25, 92); x.beginPath(); for (let k = 1; k < 5; k++) { x.moveTo(4, 26 + k * 18.4); x.lineTo(29, 26 + k * 18.4); } x.stroke(); } x.fillStyle = '#b9805f'; x.beginPath(); x.arc(0, 0, 10, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      const m = this.mill = new THREE.Mesh(new THREE.PlaneGeometry(mill.r * 2, mill.r * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(...mill.p); m.renderOrder = -1; G.add(m); } this.tints = [[1, .985, .96], [.96, .70, .62], [.36, .33, .52]].map(q => new THREE.Color(...q));
  }
  gust(v = 5) { this.v = Math.min(9, this.v + v); }
  set time(t) { this.u.uT.value = t; const S = PARTS.smooth, d = 1 - S(1.75, 2, t), e = S(.55, 1, t) * d, n = S(1.1, 1.5, t) * d; if (this.mill) this.mill.material.color.copy(this.tints[0]).lerp(this.tints[1], e).lerp(this.tints[2], n); }
  update(dt) { this.v += (.5 - this.v) * (1 - Math.exp(-.5 * dt)); this.a -= this.v * dt; if (this.mill) this.mill.rotation.z = this.a; }
};
