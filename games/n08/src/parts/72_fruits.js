/* ============================================================
   部品 72  FruitSet  ─ 果物 12 種（食べ物・半汎用）。m08 の BreadSet を継承し、質感だけ差しかえる
     const set = new PARTS.FruitSet({ pack, color, normal, rough, cap:40 }); scene.add(set.group); 毎フレーム set.update()
     const f = set.spawn('apple', { size:.15, ripe:1 });  f.position / quaternion / scale / size / ripe(0 青い…1 熟れた) / glow   f.free()
     PARTS.FRUITS … 名前ごとの 大きさ s・当たりの半径 r・汁の色 j・熟れる前の色 u
   ============================================================ */
PARTS.FRUITS = {
  apple: { s: .150, r: .84, j: [.70, .170, 32], v: 0 }, orange: { s: .145, r: .84, j: [.78, .170, 60], v: 2 }, peach: { s: .155, r: .84, j: [.82, .100, 25], v: 4 }, pear: { s: .160, r: .74, j: [.87, .130, 108], v: 5 },
  cherry: { s: .150, r: .66, j: [.58, .195, 22], v: 9 }, lemon: { s: .150, r: .70, j: [.91, .155, 101], v: 7 }, grape: { s: .165, r: .74, j: [.50, .160, 318], v: 1 }, banana: { s: .185, r: .56, j: [.91, .105, 92], v: 3 },
  strawberry: { s: .150, r: .72, j: [.65, .195, 18], v: 8 }, pineapple: { s: .190, r: .66, j: [.88, .155, 88], v: -1 }, watermelon: { s: .185, r: .86, j: [.66, .180, 20], v: -5 }, melon: { s: .175, r: .84, j: [.84, .130, 128], v: -3 }
};
PARTS.fruitMaterial = ({ color, normal, rough }) => {
  const m = new THREE.MeshStandardMaterial({ roughness: .4 }), un = PARTS.oklch(.72, .13, 128); m.onBeforeCompile = sh => {
    PARTS.shaderPatch.common(sh, { wrap: true }); Object.assign(sh.uniforms, { tC: { value: color }, tN: { value: normal }, tR: { value: rough }, uUn: { value: un } }); const A = PARTS.shaderPatch.add; let v = sh.vertexShader, f = sh.fragmentShader;
    v = v.replace('#include <common>', '#include <common>\nattribute float ao; attribute vec4 aInst; attribute vec3 aAcc; varying vec2 vBuv; varying float vAo; varying vec4 vInst; varying vec3 vN0,vN1,vN2;'); v = A(v, 'begin_vertex', 'vBuv=uv; vAo=ao; vInst=aInst; { mat3 im=mat3(instanceMatrix); im[0]/=length(im[0]); im[1]/=length(im[1]); im[2]/=length(im[2]); mat3 nm=normalMatrix*im; vN0=nm[0]; vN1=nm[1]; vN2=nm[2]; }');
    f = f.replace('#include <common>', '#include <common>\nvarying vec2 vBuv; varying float vAo; varying vec4 vInst; varying vec3 vN0,vN1,vN2; uniform sampler2D tC,tN,tR; uniform vec3 uUn; float gR;');
    f = A(f, 'map_fragment', '{ vec3 c=texture2D(tC,vBuv).rgb; gR=texture2D(tR,vBuv).r; float l=dot(c,vec3(.3,.6,.1)); c=mix(uUn*(.45+1.1*sqrt(l)),c,smoothstep(.15,.95,vInst.x)); c*=.96+.08*vInst.y; diffuseColor.rgb=c; }'); f = A(f, 'roughnessmap_fragment', 'roughnessFactor=gR;');
    f = A(f, 'normal_fragment_maps', '{ vec3 t=texture2D(tN,vBuv).xyz*2.-1.; normal=normalize(vN0*t.x+vN1*t.y+vN2*t.z); gWrap=.42; gSSS=(diffuseColor.rgb*.8+.12)*.62; }');
    f = A(f, 'aomap_fragment', '{ float a=vAo; vec3 aoc=pow(vec3(a),vec3(.8,1.05,1.15)); reflectedLight.indirectDiffuse*=aoc; reflectedLight.directDiffuse*=mix(vec3(1.),aoc,.4); reflectedLight.indirectSpecular*=a*a; float fr=pow(1.-saturate(dot(normal,geometryViewDir)),2.4); reflectedLight.indirectDiffuse+=fr*smoothstep(.55,.8,gR)*.5*reflectedLight.indirectDiffuse+vInst.w*diffuseColor.rgb*vec3(1.,.86,.6)*(.4+.6*fr); }'); sh.vertexShader = v; sh.fragmentShader = f;
  }; m.customProgramCacheKey = () => 'fruit'; return m;
};
PARTS.FruitSet = class extends PARTS.BreadSet {
  constructor({ pack, color, normal, rough, cap = 40, kinds = Object.keys(PARTS.FRUITS) }) { super({ pack, cap, kinds, prefix: 'fruit_' }); this.mat = PARTS.fruitMaterial({ color, normal, rough }); for (const k in this.sets) this.sets[k].m.material = this.mat; }
  spawn(kind, { size = PARTS.FRUITS[kind].s, ripe = 1 } = {}) { const b = super.spawn(kind, { size, bake: ripe, flour: 0, accent: [.9, .03, 85] }); Object.defineProperty(b, 'ripe', { get() { return b.bake; }, set(v) { b.bake = v; }, configurable: true }); return b; }
};
