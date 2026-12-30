import { build } from 'esbuild'; import fs from 'node:fs';
const dev = process.argv.find(a => a.startsWith('dev'));
const r = await build({ entryPoints: [dev ? 'src/' + dev + '.js' : 'src/main.js'], bundle: true, minify: !dev, format: 'iife', target: 'safari15', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
const tpl = dev ? '<!doctype html><meta charset=utf-8><body><script>/*JS*/</script>' : fs.readFileSync('src/template.html', 'utf8');
fs.writeFileSync(dev ? dev + '.html' : 'index.html', tpl.replace('/*JS*/', () => js)); console.log(dev ? dev + '.html' : 'index.html', (js.length / 1024 | 0) + 'KB');
