// scene.glb を glTF Validator で検査し、三角形数(配置込み)を数える。
import fs from 'fs';
import v from 'gltf-validator';
const r = await v.validateBytes(new Uint8Array(fs.readFileSync(new URL('../scene.glb', import.meta.url))), { maxIssues: 1000 });
console.log('errors', r.issues.numErrors, 'warnings', r.issues.numWarnings, 'infos', r.issues.numInfos);
console.log([...new Set(r.issues.messages.map((m) => m.severity + ' ' + m.code))]);
console.log('bytes', fs.statSync(new URL('../scene.glb', import.meta.url)).size, 'uploadedTriangles', r.info.totalTriangleCount, 'extensions', r.info.extensionsUsed);
