// The B series keeps no maps: colour lives in the vertices. This turns a house's maps into that form,
// to see what is lost.
import * as THREE from 'three';

/** Averages of a colour map over small squares, linear. */
export function average(renderer, texture, n = 128) {
  const target = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false }), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: texture }, n: { value: n } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform float n; void main(){ vec3 c = vec3(0.); for(int i = 0; i < 16; i++) c += texture2D(t, u + (vec2(float(i & 3), float(i >> 2)) - 1.5)/4./n).rgb; gl_FragColor = vec4(sqrt(c/16.), 1.); }' })), scene = new THREE.Scene(), px = new Uint8Array(n * n * 4); quad.frustumCulled = false; scene.add(quad); const tone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(target); renderer.render(scene, new THREE.Camera()); renderer.readRenderTargetPixels(target, 0, 0, n, n, px); renderer.setRenderTarget(null); renderer.toneMapping = tone; target.dispose(); quad.material.dispose();
  return (u, v) => { const x = Math.floor((((u % 1) + 1) % 1) * n), y = Math.floor((((v % 1) + 1) % 1) * n), i = (y * n + x) * 4; return [(px[i] / 255) ** 2, (px[i + 1] / 255) ** 2, (px[i + 2] / 255) ** 2]; };
}

/** Moves every map's colour into the vertices of the slot that wears it. */
export function paintVertices(renderer, geometries, surfaces) { for (const [slot, g] of Object.entries(geometries)) { const s = surfaces[slot]; if (!s) continue; const at = average(renderer, s.color, slot === 'tile' ? 24 : 128), uv = g.attributes.uv, c = g.attributes.color; for (let i = 0; i < c.count; i++) { const m = at(uv.getX(i), uv.getY(i)); c.setXYZ(i, c.getX(i) * m[0], c.getY(i) * m[1], c.getZ(i) * m[2]); } c.needsUpdate = true; } }
