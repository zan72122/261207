// glTF Validator で scene.glb を検査する。node validate.cjs
const fs = require('fs'), path = require('path');
const v = require(process.env.NODE_MODULES ? path.join(process.env.NODE_MODULES, 'gltf-validator') : 'gltf-validator');
v.validateBytes(new Uint8Array(fs.readFileSync(path.join(__dirname, '../scene.glb'))), { maxIssues: 0 }).then(r => {
  console.log('errors', r.issues.numErrors, 'warnings', r.issues.numWarnings, 'infos', r.issues.numInfos);
  const c = {}; for (const m of r.issues.messages) c[m.severity + ' ' + m.code] = (c[m.severity + ' ' + m.code] || 0) + 1; console.log(c);
  process.exit(r.issues.numErrors ? 1 : 0); });
