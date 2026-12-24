// node validate.mjs — scene.glb を Khronos glTF Validator に掛ける(.cache/npm の gltf-validator を使う)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const HERE = path.dirname(new URL(import.meta.url).pathname); const require = createRequire(path.join(HERE, '../.cache/npm/package.json'));
const v = require('gltf-validator');
const r = await v.validateBytes(new Uint8Array(fs.readFileSync(path.join(HERE, '../scene.glb'))), { maxIssues: 50 });
console.log('errors', r.issues.numErrors, 'warnings', r.issues.numWarnings, 'infos', r.issues.numInfos, 'triangles(unique)', r.info.totalTriangleCount);
for (const m of r.issues.messages.filter(m => m.severity < 2).slice(0, 10)) console.log(m.code, m.pointer, m.message);
