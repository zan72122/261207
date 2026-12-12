// Sky dome drawn by one full-screen quad (2 triangles): gradient sky, sun glow and
// distant mikan-covered hills with the Seto Inland Sea at their feet. Below the horizon
// it returns the same haze colour as the scene fog so the meadow melts into it.
import * as THREE from '../lib/three.module.js';

export const COLORS = {
  zenith: new THREE.Color('#3d8fe6'),
  horizon: new THREE.Color('#b8dcf6'),
  haze: new THREE.Color('#cfe4f2'),
  farHill: new THREE.Color('#7fa3b8'),
  nearHill: new THREE.Color('#4f8a4a'),
  sea: new THREE.Color('#7fb6d4'),
};

export function createSky(sunDir) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uInvVP: { value: new THREE.Matrix4() },
      uSun: { value: sunDir.clone().normalize() },
      uZenith: { value: COLORS.zenith },
      uHorizon: { value: COLORS.horizon },
      uHaze: { value: COLORS.haze },
      uFar: { value: COLORS.farHill },
      uNear: { value: COLORS.nearHill },
      uSea: { value: COLORS.sea },
    },
    vertexShader: /* glsl */`
      uniform mat4 uInvVP;
      varying vec3 vDir;
      void main() {
        vec4 p = uInvVP * vec4(position.xy, 1.0, 1.0);
        vDir = p.xyz / p.w - cameraPosition;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSun, uZenith, uHorizon, uHaze, uFar, uNear, uSea;
      varying vec3 vDir;
      float ridge(float a, float s) {
        return sin(a * 3.0 + s) * 0.5 + sin(a * 7.0 + s * 2.3) * 0.25
             + sin(a * 13.0 + s * 1.7) * 0.12 + sin(a * 29.0 + s * 0.6) * 0.05;
      }
      void main() {
        vec3 d = normalize(vDir);
        float el = d.y;
        float az = atan(d.x, -d.z);
        // sky
        float t = clamp(el * 2.6, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(t, 0.7));
        float sd = max(dot(d, uSun), 0.0);
        col += vec3(1.0, 0.93, 0.78) * (pow(sd, 8.0) * 0.25 + pow(sd, 400.0) * 2.5);
        // far mountains across the water (higher toward the sides), hazy blue
        float side = smoothstep(0.15, 1.3, abs(az));
        float hM = 0.01 + (0.045 + 0.035 * ridge(az, 1.3)) * side + 0.006 * ridge(az * 2.0, 0.4);
        if (el < hM) {
          float k = clamp(el / max(hM, 0.001), 0.0, 1.0);
          col = mix(mix(uFar, uHorizon, 0.25), mix(uFar, uHorizon, 0.55), k);
        }
        // small islands sitting on the sea, a little greener and closer
        float hI = 0.007 * ridge(az * 1.7, 4.1) + 0.002 * ridge(az * 5.0, 2.0) - 0.002;
        if (el < hI) col = mix(uNear, uFar, 0.55);
        // just above the waterline the air is brightest
        col = mix(col, uHorizon, smoothstep(0.004, 0.0, abs(el)) * 0.6);
        if (el < 0.0) col = uHorizon;   // matches the fog colour where the sea ends
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  mesh.name = 'SkyQuad';
  mesh.onBeforeRender = (renderer, scene, camera) => {
    mat.uniforms.uInvVP.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
  };
  return mesh;
}

// Outdoor light probe for reflections (gold, gems, glossy mikan): a gradient ball
// rendered once through PMREM.
export function createEnvironment(renderer, sunDir) {
  const scene = new THREE.Scene();
  const geo = new THREE.SphereGeometry(10, 32, 16);
  const cols = [];
  const pos = geo.attributes.position;
  const top = new THREE.Color('#7fb8ee'), hor = new THREE.Color('#e9f3fb'), gnd = new THREE.Color('#5d7f3e');
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 10;
    if (y >= 0) c.copy(hor).lerp(top, Math.pow(y, 0.6));
    else c.copy(hor).lerp(gnd, Math.min(1, -y * 3));
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.6, 4.8) }));
  sun.position.copy(sunDir).normalize().multiplyScalar(9);
  scene.add(sun);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(scene, 0.02);
  pm.dispose();
  geo.dispose();
  return rt.texture;
}
