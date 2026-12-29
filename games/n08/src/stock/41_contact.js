/* ============================================================
   部品 41  Contact  ─ 足もとの接地影（汎用：夜や日かげでも物が浮いて見えないように）
     const c = new PARTS.Contact({ cap:48 }); 毎フレーム c.begin(); c.add(x,y,z,半径x,半径z,濃さ); c.end()
   ============================================================ */
PARTS.Contact = class {
  constructor({ cap = 48, color = [.30, .055, 330] } = {}) { const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), c = PARTS.oklch(...color), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { c: { value: c } }, vertexShader: 'attribute float k; varying vec2 v; varying float a; void main(){ v=position.xz; a=k; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; varying vec2 v; varying float a; void main(){ float r=length(v); float s=smoothstep(1.,.15,r); gl_FragColor=vec4(c,s*s*a); }' }); this.mesh = new THREE.InstancedMesh(g, m, cap); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.k = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1); g.setAttribute('k', this.k); this.cap = cap; this.M = new THREE.Matrix4(); }
  begin() { this.n = 0; } add(x, y, z, rx, rz = rx, k = .4) { if (this.n >= this.cap) return; this.M.makeScale(rx, 1, rz).setPosition(x, y, z); this.mesh.setMatrixAt(this.n, this.M); this.k.setX(this.n++, k); }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = this.k.needsUpdate = true; }
};
