// Moonlit sky: dome, full moon, corona and halo, two drifting cloud layers, a cumulus bank over the sea, stars, a faint milky way.
// Linear HDR. At and below the horizon the colour equals applyFog() at infinity, so far sea and far hills dissolve into it.
import * as THREE from 'three';
import { U, material } from './shared.js';

/** vec3 skyHaze(rd): what applyFog() tends to. vec3 skyClear(rd): cloudless, starless sky (cheap; usable for water and glass reflections). */
export const SKY_GLSL = /* glsl */`
vec3 skyHaze(vec3 rd){ return uFogCol+uFogMoonCol*pow(sat(dot(rd,uMoonDir)),6.); }
vec3 skyClear(vec3 rd){
  float e=max(rd.y,0.), mu=dot(rd,uMoonDir);
  vec3 c=mix(vec3(.0150,.0265,.0680),vec3(.0058,.0098,.0320),1.-exp(-e*2.6));                 // indigo, deeper overhead
  c+=vec3(.015,.025,.054)*pow(sat(mu*.5+.5),6.);                                              // moonlight scattered by the air
  return mix(c,skyHaze(rd),exp(-e*10.5));
}`;

const FRAG = /* glsl */`
in vec3 vDir; uniform sampler2D tMoon,tCloud,tBank; uniform vec3 uMoonR,uMoonU; uniform vec4 uMoonP; uniform vec4 uSkyP; uniform vec3 uGalN;
// uMoonP: 1/tan(radius), cos(radius*1.1), radiance, halo ; uSkyP: cloud amount, bank amount, milky way, cloud time
void main(){
  vec3 rd=normalize(vDir); float mu=dot(rd,uMoonDir), e=rd.y; vec3 haze=skyHaze(rd);
  vec2 mq=vec2(dot(rd,uMoonR),dot(rd,uMoonU))*uMoonP.x/max(mu,.01); float mpx=length(fwidth(mq))*.7071;
  if(e<=0.){ outColor=vec4(haze,1.); return; }
  vec3 c=skyClear(rd);
  float th=acos(clamp(mu,-1.,1.))*57.2958;                                                       // degrees from the moon
  // --- clouds: opacity a, and light passing through thin parts
  float hz=1.-exp(-e*9.), T=1.;                                                                  // distance haze on everything in the sky
  vec2 q=rd.xz/(e+.14); float ct=uSkyP.w;
  vec4 k1=texture(tCloud,q*.21+vec2(ct,ct*.35)), k2=texture(tCloud,mat2(.80,.60,-.60,.80)*q*.27+vec2(-ct*.7+.29,ct*.9+.13));
  float tau=(k1.r*k1.r*1.10+k2.r*.34*k1.r+k2.g*.62*smoothstep(.05,.55,k2.r+.25))*uSkyP.x*smoothstep(.02,.20,e);
  float k3=texture(tCloud,q*.21+vec2(ct,ct*.35)+uMoonDir.xz*.012).r, rel=clamp(1.+(k1.r-k3)*2.6+(k2.r-.35)*.45,.45,1.7);   // relief: the side towards the moon is lighter
  float fwd=.40*exp(-th*.36)+.085*exp(-th*.075)+.052;                                            // forward scattering lobe
  vec3 warm=mix(vec3(.66,.83,1.16),vec3(1.05,.98,.90),exp(-th*.17));
  float aC=1.-exp(-tau*1.5); vec3 cC=warm*fwd*(.50+1.30*exp(-tau*1.7))*rel+uSkyCol*.09;               // thin rims are brighter than thick cores
  // --- bank of cumulus low over the horizon, back-lit under the moon, front-lit opposite
  float az=atan(rd.x,rd.z); vec2 bq=vec2(az*.31830989+ct*.22,(asin(e)*57.2958-.35)/14.);
  vec3 b=vec3(0); if(bq.y<1.) b=textureGrad(tBank,bq,vec2(fwidth(rd.x)+fwidth(rd.z),0.)*.3183,vec2(0.,fwidth(e)*4.1)).rgb;
  float aB=sat(b.r*1.06-.03)*uSkyP.y, back=smoothstep(-.35,.85,mu);
  vec3 cB=mix(vec3(.070,.098,.165)*(.25+1.15*b.g),vec3(.030,.045,.088)*(.5+.8*b.g)+warm*(.20*exp(-th*.050)+.55*exp(-th*.20))*b.b*b.b,back);
  // --- moon, corona, 22 degree halo
  float glow=.34*exp(-th*1.05)+.085*exp(-th*.26);
  c+=vec3(.86,.95,1.10)*glow*uMoonP.w;
  float ring=exp(-sq((th-3.1)/.55))*.030+exp(-sq((th-2.25)/.5))*.016; c+=mix(vec3(.75,.95,1.25),vec3(1.30,.80,.52),smoothstep(2.3,3.5,th))*ring*uMoonP.w*(.35+tau*2.);
  float h22=(th>21.2?exp(-(th-21.2)*.42):exp(-sq((th-21.2)/.40)))*smoothstep(19.5,21.4,th); c+=mix(vec3(1.05,.88,.76),vec3(.80,.94,1.12),smoothstep(20.6,22.6,th))*h22*.0085*uMoonP.w*(.45+1.4*k1.r);
  // --- milky way
  float g=dot(rd,uGalN); if(abs(g)<.42){ float w=exp(-sq(g/.155)); vec2 gp=vec2(atan(dot(rd,vec3(uGalN.z,0.,-uGalN.x)),e)*.62,g*1.15); float du=texture(tCloud,gp).b, d2=texture(tCloud,gp*2.7+.4).b; float lane=1.-.65*exp(-sq((g-.02+(d2-.5)*.07)/.036))*smoothstep(.2,.7,du); c+=vec3(.0122,.0136,.0200)*w*(.30+1.15*du*d2*1.5)*lane*uSkyP.z*sat(1.-mu*1.2); }
  // moon disc with analytic coverage; thin cloud veils it without hiding it
  float r=length(mq);
  if(mu>uMoonP.y){ float al=textureLod(tMoon,mq*.4902+.5,max(log2(mpx*251.),0.)).r; float cov=sat((1.-r)/max(mpx,1e-4)+.5); al=pow(al,1.95); c=mix(c,mix(vec3(.94,.92,.95),vec3(1.05,.97,.84),smoothstep(.13,.5,al))*al*uMoonP.z,cov); aC*=1.-.62*cov; aB*=1.-.25*cov; }
  c=mix(c,cC,aC*hz); c=mix(c,cB,aB*(1.-exp(-e*17.)));
  c=mix(c,haze,exp(-e*26.));                                                                     // the last degree melts into the sea haze
  outColor=vec4(c,1.);
}`;

const STAR_VERT = /* glsl */`
in vec3 aCol; in vec4 aS; uniform sampler2D tCloud; uniform vec4 uSkyP; uniform float uPx; out vec3 vC;
void main(){
  vec3 rd=position; float e=rd.y, ct=uSkyP.w; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*rd*10.,1.); gl_Position.z=gl_Position.w*.9999995;
  vec2 q=rd.xz/(e+.14); float k1=textureLod(tCloud,q*.21+vec2(ct,ct*.35),1.).r; vec4 k2=textureLod(tCloud,mat2(.80,.60,-.60,.80)*q*.27+vec2(-ct*.7+.29,ct*.9+.13),1.);
  float tau=(k1*k1*1.10+k2.r*.34*k1+k2.g*.62)*uSkyP.x;
  float low=1.-smoothstep(.10,.60,e); float tw=1.-(.16+.42*low)*(.5+.5*sin(uTime*aS.y+aS.z)*sin(uTime*aS.y*.63+aS.z*2.7))*aS.w;
  float ext=exp(-.16/max(e,.03)); float near=1.-.93*smoothstep(.62,.985,dot(rd,uMoonDir));
  float s=aS.x*uPx, v=ext*near*tw*exp(-tau*4.5)*smoothstep(.05,.16,e);
  float sz=max(s,2.); v*=sq(s/sz); vC=aCol*v; gl_PointSize=v<.004?0.:sz; if(v<.004) gl_Position=vec4(2.,2.,2.,1.);
}`;
const STAR_FRAG = /* glsl */`in vec3 vC; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.) discard; outColor=vec4(vC*sq(1.-r)*1.9,1.); }`;

const rand = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296);
const dirAE = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); // az 0 = +z (sea), pi = over the town
function stars(n) {
  const R = rand(20261230), p = [], c = [], s = []; const col = new THREE.Color(); const G = Math.PI / 180;
  const put = (d, mag, bv) => {                      // mag 0 = bright ... 5.5 = faint ; bv 0 blue-white ... 1.5 orange
    const L = Math.pow(10, -.4 * mag * .74); const w = Math.min(Math.max(bv, 0), 1.5) / 1.5;
    col.setRGB(.74 + .52 * Math.min(w * 1.7, 1), .88 + .08 * w - .22 * w * w, 1.22 - .72 * w);
    const size = 1.35 + 2.3 * Math.pow(L, .42), k = 1.55 * Math.pow(L, .62); p.push(d.x, d.y, d.z); c.push(col.r * k, col.g * k, col.b * k); s.push(size, 2.2 + R() * 5.5, R() * 6.283, .35 + .65 * R()); };
  for (let i = 0; i < n; i++) { const y = .045 + .955 * R(), a = R() * Math.PI * 2, q = Math.sqrt(1 - y * y); const m = 5.6 + Math.log10(Math.max(R(), 1e-5)) / .46; const u = R(); put(new THREE.Vector3(Math.sin(a) * q, y, Math.cos(a) * q), Math.max(m, .2), u < .62 ? R() * .35 : u < .87 ? .4 + R() * .5 : .9 + R() * .6); }
  // familiar shapes over the town: the Plough, Cassiopeia and the pole star (degrees around a centre: x right, y up)
  const shape = (az, el, rot, list) => { const f = dirAE(az * G, el * G), r = new THREE.Vector3(0, 1, 0).cross(f).multiplyScalar(-1).normalize(), u = r.clone().cross(f), cr = Math.cos(rot * G), sr = Math.sin(rot * G); for (const [x, y, m, b] of list) { const X = (x * cr - y * sr) * G, Y = (x * sr + y * cr) * G; put(f.clone().addScaledVector(r, X).addScaledVector(u, Y).normalize(), m, b); } };
  shape(160, 38, 62, [[-12.5, 1.5, 1.8, .1], [-6.6, 3.6, 2.2, .1], [-2.4, 2.4, 1.7, .1], [2, 1, 3.1, .1], [3, -3.6, 2.4, .1], [10.6, -3.4, 2.3, .1], [11, 2, 1.7, 1.1]]);
  shape(214, 42, -28, [[-6.4, 2.2, 3.3, .1], [-2.9, -1.2, 2.6, .2], [0, .8, 2.3, .1], [2.8, -3, 2.2, 1.2], [6.6, -.6, 2.2, .4]]);
  shape(184, 43, 0, [[0, 0, 1.9, .6]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 4)); return g;
}

/**
 * createSky(ctx) -> { mesh, stars, params, uniforms, ready, update(dt), haze(dir,out), dispose() }
 * params: { moonDeg (apparent diameter), moon (radiance), halo, clouds, bank, milky, wind }
 */
export function createSky(ctx = {}) {
  const base = ctx.assetBase || 'assets/', L = new THREE.TextureLoader(); const jobs = [];
  const px = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return { value: t }; };
  const load = (name, slot, wrapT, aniso) => jobs.push(new Promise(ok => L.load(base + name, t => { t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = wrapT; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; slot.value.dispose(); slot.value = t; ok(true); }, undefined, () => { console.warn('sky texture missing: ' + name); ok(false); })));
  const params = { moonDeg: 1.62, moon: 4.3, halo: 1, clouds: 1, bank: 1, milky: 1, wind: 1 };
  const M = U.uMoonDir.value, R = new THREE.Vector3(), Up = new THREE.Vector3();
  const uniforms = { tMoon: px(150, 150, 150), tCloud: px(0, 0, 0), tBank: px(0, 0, 0), uMoonR: { value: R }, uMoonU: { value: Up }, uMoonP: { value: new THREE.Vector4() }, uSkyP: { value: new THREE.Vector4() }, uGalN: { value: new THREE.Vector3(.62, .30, .72).normalize() } };
  load('sky_moon.jpg', uniforms.tMoon, THREE.ClampToEdgeWrapping, 1); load('sky_cloud.jpg', uniforms.tCloud, THREE.RepeatWrapping, 2); load('sky_bank.jpg', uniforms.tBank, THREE.ClampToEdgeWrapping, 1);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), material({ uniforms, chunks: SKY_GLSL, side: THREE.DoubleSide, depthWrite: false,
    vert: 'out vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position.z=gl_Position.w*.9999999; }', frag: FRAG }));
  mesh.name = 'sky'; mesh.frustumCulled = false; mesh.renderOrder = 100;      // after the opaque scene: only visible sky pixels are shaded
  const uPx = { value: 1 }, vp = new THREE.Vector4();
  const pts = new THREE.Points(stars(ctx.quality === 'low' || ctx.quality === 0 ? 900 : 2100), material({ uniforms: { ...uniforms, uPx }, vert: STAR_VERT, frag: STAR_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.name = 'stars'; pts.frustumCulled = false; pts.renderOrder = -100; pts.userData.noReflect = true;
  pts.onBeforeRender = r => { r.getCurrentViewport(vp); uPx.value = Math.max(vp.w / 834, .8); };
  mesh.add(pts); mesh.matrixAutoUpdate = pts.matrixAutoUpdate = false;
  let t = 0; const sync = () => {
    // lunar north leans to the left, as it does for a moon climbing the south-eastern sky
    const y = new THREE.Vector3(0, 1, 0), r0 = M.clone().cross(y).normalize(), u0 = r0.clone().cross(M), a = 34 * Math.PI / 180; R.copy(r0).multiplyScalar(Math.cos(a)).addScaledVector(u0, Math.sin(a)); Up.copy(u0).multiplyScalar(Math.cos(a)).addScaledVector(r0, -Math.sin(a));
    const rad = params.moonDeg * Math.PI / 360; uniforms.uMoonP.value.set(1 / Math.tan(rad), Math.cos(rad * 1.12), params.moon, params.halo); uniforms.uSkyP.value.set(params.clouds, params.bank, params.milky, t);
  };
  sync();
  return { mesh, stars: pts, params, uniforms, ready: Promise.all(jobs),
    update(dt) { t += dt * .00042 * params.wind; sync(); },
    haze(d, out = new THREE.Vector3()) { const m = Math.pow(Math.max(d.dot(M) / (d.length() || 1), 0), 6); return out.copy(U.uFogCol.value).addScaledVector(U.uFogMoonCol.value, m); },
    dispose() { mesh.geometry.dispose(); mesh.material.dispose(); pts.geometry.dispose(); pts.material.dispose(); for (const k of ['tMoon', 'tCloud', 'tBank']) uniforms[k].value.dispose(); } };
}
