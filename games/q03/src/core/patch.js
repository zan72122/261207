// 標準マテリアルへ小さな差し込みを重ねる道具
export function patch(mat, key, { uniforms = {}, vHead = '', vMain = '', vWorld = '', fHead = '', fColor = '', fRough = '', fNorm = '', fEmis = '', fEnd = '' }) {
  const prev = mat.userData.patches || (mat.userData.patches = []); prev.push({ key, uniforms, vHead, vMain, vWorld, fHead, fColor, fRough, fNorm, fEmis, fEnd });
  if (prev.length > 1) { mat.needsUpdate = true; return mat; }
  mat.onBeforeCompile = sh => {
    const all = k => prev.map(p => p[k]).join('\n'); for (const p of prev) Object.assign(sh.uniforms, p.uniforms);
    const r = (s, a, b) => { if (!s.includes(a)) return s; return s.replace(a, b); };
    sh.vertexShader = r(sh.vertexShader, '#include <common>', '#include <common>\n#ifndef sq2\n#define sq2(x) ((x)*(x))\n#endif\n' + all('vHead'));
    sh.vertexShader = r(sh.vertexShader, '#include <begin_vertex>', '#include <begin_vertex>\n' + all('vMain'));
    sh.vertexShader = r(sh.vertexShader, '#include <project_vertex>', all('vWorld') + '\n#include <project_vertex>');
    sh.fragmentShader = r(sh.fragmentShader, '#include <common>', '#include <common>\n#ifndef sq2\n#define sq2(x) ((x)*(x))\n#endif\n' + all('fHead'));
    sh.fragmentShader = r(sh.fragmentShader, '#include <color_fragment>', '#include <color_fragment>\n' + all('fColor'));
    sh.fragmentShader = r(sh.fragmentShader, '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + all('fRough'));
    sh.fragmentShader = r(sh.fragmentShader, '#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n' + all('fNorm'));
    sh.fragmentShader = r(sh.fragmentShader, '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + all('fEmis'));
    sh.fragmentShader = r(sh.fragmentShader, '#include <opaque_fragment>', all('fEnd') + '\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => prev.map(p => p.key).join('|'); return mat;
}
