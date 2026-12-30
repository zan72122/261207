import * as THREE from 'three';
import { U } from './look.js';
export function buildSky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vD; uniform vec3 uSkyTop, uSkyMid, uSkyLow, uSunDir, uSunCol; uniform sampler2D uNoise; uniform float uStars, uAurora, uTime;
    void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = mix(uSkyLow, uSkyMid, smoothstep(-0.05, 0.13, h)); c = mix(c, uSkyTop, smoothstep(0.08, 0.55, h));
      float sd = max(0., dot(d, uSunDir)); c += uSunCol * (pow(sd, 6.) * 0.05 + pow(sd, 90.) * 0.10) * (1. - uStars * .6);
      vec2 p = vec2(atan(d.x, -d.z), h);
      // 雲（薄い層を重ねる）
      vec2 q = vec2(p.x * 0.55 + uTime * 0.0012, h * 2.4); float n = texture2D(uNoise, q).r * .6 + texture2D(uNoise, q * 2.3 + .3).r * .28 + texture2D(uNoise, q * 5.1).g * .12; float cl = smoothstep(.50, .74, n) * smoothstep(-.02, .10, h) * smoothstep(.62, .20, h);
      float lit = texture2D(uNoise, q + vec2(-.02, .035)).r; vec3 cc = mix(uSkyLow * 1.08 + uSunCol * .05, mix(uSkyMid, uSkyLow, .45), smoothstep(.40, .75, lit)); c = mix(c, cc, cl * (.70 - .45 * uStars));
      if (uStars > .01) { for (int k = 0; k < 2; k++) { vec2 g = p * (k == 0 ? 38. : 74.); vec2 id = floor(g); vec4 r = texture2D(uNoise, (id + .5) / 256.); vec2 o = fract(g) - .5 - (r.bg - .5) * .6; float s = step(k == 0 ? .30 : .42, r.a) * smoothstep(k == 0 ? .11 : .10, .0, length(o)); c += s * uStars * vec3(.95, .93, 1.) * (.55 + .45 * sin(uTime * (1. + r.b * 2.) + r.g * 30.)) * smoothstep(.02, .2, h) * (1. - cl); }
        vec3 md = normalize(vec3(.42, .36, -.83)); float a = dot(d, md); vec3 mc = vec3(1., .95, .80); float disc = smoothstep(.99885, .99900, a); float sh = smoothstep(.99860, .99905, dot(d, normalize(md + vec3(-.022, .014, 0.)))); c = mix(c, mc * 1.25, disc * (1. - sh * .93) * uStars); c += mc * (pow(max(a, 0.), 260.) * .28 + pow(max(a, 0.), 26.) * .07) * uStars; }
      if (uAurora > .01) { vec3 au = vec3(0.); for (int i = 0; i < 3; i++) { float f = float(i); float w = texture2D(uNoise, vec2(p.x * .10 + uTime * .0045 + f * .31, uTime * .003 + f * .2)).r; float base = .13 + f * .075 + (w - .5) * .30; float y = h - base; float ray = .62 + .52 * texture2D(uNoise, vec2(p.x * .42 + w * .8, uTime * .01 + f * .37)).r + .14 * texture2D(uNoise, vec2(p.x * 2.1 + w * 2., uTime * .006 + f * .3)).r; float v = smoothstep(-.045, .040, y) * exp(-max(y, 0.) * (9.0 - f)); vec3 col = mix(vec3(.10, .95, .55), vec3(.55, .30, .95), smoothstep(.0, .26, y + f * .05)); col = mix(col, vec3(.95, .35, .65), smoothstep(.16, .36, y) * .5); au += col * v * ray * ray * (.44 - f * .08); } au *= smoothstep(.02, .16, h); c += au * uAurora * .85; }
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}
