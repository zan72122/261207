import fs from 'node:fs'; import validator from 'gltf-validator';
const r = await validator.validateBytes(new Uint8Array(fs.readFileSync(new URL('../scene.glb', import.meta.url))), { maxIssues: 2000 });
const i = r.issues; console.log('errors', i.numErrors, 'warnings', i.numWarnings, 'infos', i.numInfos);
console.log([...new Set(i.messages.filter(m => m.severity < 2).map(m => m.code + ': ' + m.message))].slice(0, 10).join('\n'));
