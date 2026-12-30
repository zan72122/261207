// Light, sky and environment. setMood() blends the whole look between times of day.
import { Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide, PMREMGenerator, DirectionalLight, HemisphereLight, Color, Fog, NeutralToneMapping, PCFShadowMap, SRGBColorSpace } from 'three';
import { LAND, U, lerp, ss } from './kit.js';

export const MOODS = {
  day:  { land: '#ffffff', landK: 0, top: '#2f9df0', mid: '#8fd6ff', low: '#ffeef6', sun: '#fff0d2', sunI: 2.7, sky: '#bfe2ff', gnd: '#ffb9d0', hemiI: .62, env: .42, fog: '#cfeaff', lamp: .5, star: 0, exp: .96 },
  noon: { land: '#ffe0f0', landK: 0.06, top: '#4a9bff', mid: '#b6c8ff', low: '#ffdcee', sun: '#ffecc8', sunI: 2.65, sky: '#cdd8ff', gnd: '#ffbcb6', hemiI: .64, env: .42, fog: '#dcdcff', lamp: .55, star: 0, exp: .96 },
  eve:  { land: '#d596e6', landK: 0.86, top: '#5140bc', mid: '#c06ad4', low: '#ffb997', sun: '#ffcb94', sunI: 2.3, sky: '#c39cff', gnd: '#ff8bb4', hemiI: .7, env: .38, fog: '#cf8bd4', lamp: .95, star: .55, exp: .98 },
  night:{ land: '#8464e0', landK: 0.92, top: '#1f1670', mid: '#6236ba', low: '#ff80b8', sun: '#ffd2b4', sunI: 2.0, sky: '#a48cff', gnd: '#ff7fc0', hemiI: .75, env: .36, fog: '#9058c8', lamp: 1.3, star: 1, exp: 1.0 },
  dawn: { land: '#ffd9c0', landK: 0.14, top: '#6c97ff', mid: '#ffb6d2', low: '#ffeeb8', sun: '#ffdca0', sunI: 2.6, sky: '#ffd3e4', gnd: '#ffb39c', hemiI: .64, env: .42, fog: '#ffcdd8', lamp: .7, star: 0, exp: .97 },
};
export function setupEnv(r, scene) {
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.outputColorSpace = SRGBColorSpace;
  const u = { t: { value: new Color() }, m: { value: new Color() }, l: { value: new Color() }, s: { value: 0 }, time: { value: 0 }, sd: { value: [-.45, .32] } };
  const sky = new Mesh(new SphereGeometry(180, 32, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader: `varying vec3 d;uniform vec3 t,m,l;uniform float s,time;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(l,m,smoothstep(-.02,.2,y));c=mix(c,t,smoothstep(.16,.62,y));
        c+=vec3(1.,.93,.75)*pow(max(0.,dot(n,normalize(vec3(-.5,.34,-.8)))),26.)*.35;
        if(s>.01){vec2 g=vec2(atan(n.x,-n.z)*26.,y*34.),i=floor(g);float k=h(i);vec2 o=fract(g)-.5-(vec2(h(i+7.),h(i+3.))-.5)*.6;float a=step(.72,k)*smoothstep(.13,.0,length(o))*(.6+.4*sin(time*2.+k*40.));c+=a*s*smoothstep(.12,.4,y)*vec3(1.,.95,.8);}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  // environment for soft candy highlights: pale dome, two window-like softboxes, pink floor bounce
  const es = new Scene(), em = new Mesh(new SphereGeometry(10, 32, 16), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;float b(vec3 n,vec3 c,float a,float e){return smoothstep(a,e,dot(n,normalize(c)));}
      void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.95,.62,.68),vec3(.72,.86,1.),smoothstep(-.25,.35,n.y));c+=vec3(1.,.96,.88)*b(n,vec3(-.6,.9,.7),.9,.95)*7.;c+=vec3(1.,.9,.95)*b(n,vec3(.9,.5,.5),.94,.97)*3.;c+=vec3(.8,.9,1.)*b(n,vec3(0.,.3,-1.),.8,.95)*1.2;gl_FragColor=vec4(c,1.);}` }));
  es.add(em); const pm = new PMREMGenerator(r); scene.environment = pm.fromScene(es, .03).texture; pm.dispose();
  const sun = new DirectionalLight('#fff', 2.5); sun.position.set(-9, 17, 13); sun.castShadow = true; const sh = sun.shadow; sh.mapSize.set(2048, 2048); sh.camera.left = -17; sh.camera.right = 13; sh.camera.top = 15; sh.camera.bottom = -11; sh.camera.near = 1; sh.camera.far = 60; sh.bias = -.0004; sh.normalBias = .035; sh.radius = 3.2;
  const hemi = new HemisphereLight('#fff', '#fff', 1); scene.add(sun, sun.target, hemi); scene.fog = new Fog('#fff', 34, 230);
  const A = {}, C = k => new Color(k), cur = {}; for (const k in MOODS) { A[k] = {}; for (const q in MOODS[k]) A[k][q] = typeof MOODS[k][q] === 'string' ? C(MOODS[k][q]) : MOODS[k][q]; }
  const BUTTER = C('#ffe07a'), ROSE = C('#ff8fb0'), HOP = new Color(), st = { BUTTER, ROSE, sun, hemi, sky, u, from: 'day', to: 'day', k: 1,
    apply(a, b, k) { a = A[a]; b = A[b]; for (const q in a) cur[q] = typeof a[q] === 'number' ? lerp(a[q], b[q], k) : (cur[q] || new Color()).copy(a[q]).lerp(b[q], k);
      u.t.value.copy(cur.top); u.m.value.copy(cur.mid); u.l.value.copy(cur.low); u.s.value = cur.star; sun.color.copy(cur.sun); sun.intensity = cur.sunI; hemi.color.copy(cur.sky); hemi.groundColor.copy(cur.gnd); hemi.intensity = cur.hemiI; scene.environmentIntensity = cur.env; scene.fog.color.copy(cur.fog); U.uLamp.value = cur.lamp; LAND.c.value.copy(cur.land); LAND.k.value = cur.landK; if (Math.abs(a.landK - b.landK) > .4) { const q = a.landK < b.landK ? k : 1 - k; HOP.copy(BUTTER).lerp(ROSE, ss(.3, .72, q)); LAND.c.value.copy(a.landK < b.landK ? b.land : a.land).lerp(HOP, 1 - ss(.6, 1, q)); LAND.k.value = lerp(Math.min(a.landK, b.landK), Math.max(a.landK, b.landK), ss(0, .8, q)); } // green turns violet by way of butter and rose, never through grey
      r.toneMappingExposure = cur.exp; },
    go(m, sec = 4) { if (st.to === m) return; st.from = st.k >= 1 ? st.to : st.to; st.to = m; st.k = 0; st.sp = 1 / sec; },
    update(dt) { u.time.value += dt; if (st.k < 1) { st.k = Math.min(1, st.k + dt * st.sp); st.apply(st.from, st.to, st.k * st.k * (3 - 2 * st.k)); } } };
  st.apply('day', 'day', 1); return st;
}
