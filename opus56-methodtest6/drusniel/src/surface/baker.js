// Bakes a surface recipe through small passes on WebGL 2 (three.js r160).
// Shaders depend on the family only; everything in a recipe is a uniform.
import * as THREE from 'three';
import { COMMON, FAMILY_SHADERS, BLUR, RELIEF, STREAK, FINISH } from './glsl.js';
import { FAMILIES, WEATHER, resolveSurface } from './recipes.js';

const VERTEX = 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }';
const declare = (values) => Object.entries(values).map(([k, v]) => `uniform ${typeof v === 'number' ? 'float' : 'vec3'} ${k};`).join('\n');

export class SurfaceBaker {
  constructor(renderer) {
    this.renderer = renderer;
    this.kernels = new Map();
    this.camera = new THREE.Camera();
    this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
    this.quad.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.quad);
    if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) throw new Error('この端末は半精度の描き込みに対応していない');
  }

  kernel(key, body, outs, header = '') {
    let k = this.kernels.get(key);
    if (!k) {
      const more = body.includes('out vec4 oB') ? '' : ['oB', 'oC'].slice(0, outs - 1).map((n, i) => `layout(location = ${i + 1}) out vec4 ${n};`).join('\n');
      k = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: {},
        vertexShader: `precision highp float; in vec3 position; ${VERTEX}`,
        fragmentShader: `precision highp float; precision highp int; precision highp sampler2D;\nlayout(location = 0) out vec4 oA;\n${more}\n${COMMON}\n${header}\n${body}` });
      this.kernels.set(key, k);
    }
    return k;
  }

  run(k, target, uniforms) {
    for (const [name, value] of Object.entries(uniforms)) (k.uniforms[name] ??= { value: null }).value = value;
    k.uniformsNeedUpdate = true; this.quad.material = k;
    this.renderer.setRenderTarget(target); this.renderer.render(this.scene, this.camera);
  }

  field(size, outs = 1) {
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false };
    const t = outs > 1 ? new THREE.WebGLMultipleRenderTargets(size, size, outs, o) : new THREE.WebGLRenderTarget(size, size, o);
    this.live.push(t); return t;
  }

  /** Returns { color, normal, arm, masks, tileMetres, recipe, dispose() }: 8-bit, mipmapped, repeating. */
  bake(recipe, { size = 1024, anisotropy = 8, origin = [0, 0] } = {}) {
    const r = resolveSurface(recipe), fam = FAMILY_SHADERS[r.family], gl = this.renderer;
    const before = { target: gl.getRenderTarget(), auto: gl.autoClear, tone: gl.toneMapping };
    gl.autoClear = false; gl.toneMapping = THREE.NoToneMapping; this.live = [];
    const base = { seed: r.seed, tileMetres: r.tileMetres, size, origin: new THREE.Vector2(...origin) };
    const shapeHead = declare(FAMILIES[r.family]), weatherHead = declare(WEATHER);
    try {
      const shape = this.field(size, fam.shapeOuts);
      this.run(this.kernel(`${r.family}:shape`, fam.shape, fam.shapeOuts, shapeHead), shape, { ...base, ...r.shape });
      const [A, B, C] = shape.texture;
      const blur = (metres) => { const rad = metres / r.tileMetres * size, x = this.field(size), y = this.field(size), k = this.kernel('blur', BLUR, 1);
        this.run(k, x, { ...base, tA: A, axis: new THREE.Vector2(1, 0), radius: rad }); this.run(k, y, { ...base, tA: x.texture, axis: new THREE.Vector2(0, 1), radius: rad }); return y.texture; };
      const w = r.weather, tFine = blur(w.fineMetres), tBroad = blur(w.broadMetres), relief = this.field(size), rm = r.shape.reliefMetres;
      this.run(this.kernel('relief', RELIEF, 1), relief, { ...base, tA: A, tB: B, tFine, tBroad, reliefMetres: rm, occlusionMetres: w.occlusionMetres, occlusionStrength: w.occlusionStrength, fineMetres: w.fineMetres, broadMetres: w.broadMetres });
      const albedo = this.field(size), streaks = this.field(size);
      this.run(this.kernel(`${r.family}:albedo`, fam.albedo, 1, shapeHead), albedo, { ...base, ...r.shape, tA: A, tB: B, tC: C ?? null });
      this.run(this.kernel(`${r.family}:streak`, STREAK(fam.drip), 1), streaks, { ...base, tA: A, tB: B, tR: relief.texture, streakMetres: w.streakMetres });
      const out = new THREE.WebGLMultipleRenderTargets(size, size, 4, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy });
      out.texture[0].colorSpace = THREE.SRGBColorSpace;
      this.run(this.kernel('finish', FINISH, 4, weatherHead), out, { ...base, ...w, tA: A, tB: B, tR: relief.texture, tC: albedo.texture, tS: streaks.texture, reliefMetres: rm });
      const [color, normal, arm, masks] = out.texture;
      return { color, normal, arm, masks, target: out, size, tileMetres: r.tileMetres, recipe: r, dispose: () => out.dispose() };
    } finally {
      for (const t of this.live) t.dispose(); this.live = null;
      gl.setRenderTarget(before.target); gl.autoClear = before.auto; gl.toneMapping = before.tone;
    }
  }

  dispose() { for (const k of this.kernels.values()) k.dispose(); this.quad.geometry.dispose(); }
}
