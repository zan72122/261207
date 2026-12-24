import fs from 'node:fs'; import v from 'gltf-validator';
const r = await v.validateBytes(new Uint8Array(fs.readFileSync(new URL('../scene.glb', import.meta.url))), { maxIssues: 20 });
console.log('errors', r.issues.numErrors, 'warnings', r.issues.numWarnings, 'triangles', r.info.totalTriangleCount, 'vertices', r.info.totalVertexCount);
for (const m of r.issues.messages.filter(m => m.severity < 2)) console.log(m.code, m.pointer);
