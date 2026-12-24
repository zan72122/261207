// glTF Validator と three の GLTFLoader 相当の読み込み確認(件数)。使い方: NODE_MODULES=… node validate.mjs
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(process.env.NODE_MODULES || path.join(here, 'node_modules'), 'x.js'));
const v = require('gltf-validator');
const r = await v.validateBytes(new Uint8Array(fs.readFileSync(path.join(here, '../scene.glb'))), { maxIssues: 1000 });
console.log(JSON.stringify({ errors: r.issues.numErrors, warnings: r.issues.numWarnings, infos: r.issues.numInfos, ext: r.info.extensionsUsed }));
for (const m of r.issues.messages.filter(m => m.severity < 2).slice(0, 8)) console.log(m.code, m.message, m.pointer);
