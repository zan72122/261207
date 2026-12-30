// 文書の数字が results/*.json と合っているか、測った時の音楽が今のものと同じか、1枚版が古くないかを確かめる
//   node measure/check.mjs [文書.md …] [-v]      … 文書を書かなければ TRIAL.md・README.md・DESIGN.md。-v で、合った印と、印のない表の数字も出す
//   node measure/check.mjs --find play 3.1       … 印に書くパスを探す（数字なら丸めて同じになる値、言葉ならパスに含むもの）。そのまま貼れる印で出す
//   node measure/check.mjs --root 別のフォルダ    … そのフォルダの TRIAL.md・results/・game/js/ を見る（試し用）
// 全部合えば 0、1つでもずれたら 1 で終わる。
//
// 【印の書き方】数字のすぐ後ろに置く。ふつうの表示では見えない。コードの中の印は読まない。
//   | 強さ2 | 98.2%<!--@variation:levels[2].to10.ab .1--> | 1.8秒<!--@size:tookSeconds--> |
//   <!--@ファイル:パス 倍率 桁-->   ファイルは results/ の中の名前（.json は省ける）
//   パス  a.b[2].c ／ 点や空白の入る名前は a."b.js" ／ 並びから選ぶ pace[every=5] ／ 末尾から [-1] ／ 個数 list.length ／ 全部 kids.*.touches（下の「まとめ方」と使う）
//   倍率  ×100 や ÷1024（なくてもよい）
//   桁    .1 ＝小数1桁に丸めて同じか（書いた数字の桁数も見る）。省くと、書いた数字の桁に合わせる。.-2 は百の位まで。±5 は差が5以内ならよい
//   まとめ方  最大 最小 合計 平均 中央 個数（個数は、0・false・null でないものを数える）
//   次    数字の前に置いた時に付ける：<!--@size:line.gzipKB 次-->30KB。印の前に数字がなければ、付けなくても次を見る
//   JSON の値が文字なら（"16/16" など）同じ文字が前にあるか、true / false なら 合格・○・はい ／ 不合格・×・いいえ と合うかを見る
//   数字を探す範囲は、表の1マス、または1文（「。」か前の印まで）。1つの数字に印を2つ続けて置いてもよい
import { readFileSync, readdirSync, existsSync } from 'fs'; import { createHash } from 'crypto'; import { join, basename, isAbsolute } from 'path'; import { ROOT } from './lib.mjs';

const args = process.argv.slice(2), take = (k, n) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, n + 1).slice(1); };
const [root] = take('--root', 1) || [ROOT], find = take('--find', 2), verbose = !!take('-v', 0), RES = join(root, 'results'), cut = (s, n) => s.length > n ? s.slice(0, n) + '…' : s;
const cache = {}; function json(name) { const f = name.endsWith('.json') ? name : name + '.json'; if (!(f in cache)) try { cache[f] = { v: JSON.parse(readFileSync(join(RES, f), 'utf8')) }; } catch (e) { cache[f] = { err: e.code === 'ENOENT' ? `results/${f} が無い` : `results/${f} が読めない（書きかけ？）` }; } return cache[f]; }

// ---- パスをたどる ----
const KEY = /\.?(?:"([^"]*)"|\[(-?\d+)\]|\["([^"]*)"\]|\[([^\]=]+)=([^\]]*)\]|([^.[\]"\s]+))/y;
function walk(v, path) {
  let at = [v], many = false, i = 0; while (i < path.length) {
    KEY.lastIndex = i; const m = KEY.exec(path); if (!m) throw new Error(`パスの書き方がちがう：${path.slice(i)}`); i = KEY.lastIndex; const [, q1, n, q2, fk, fv, name] = m, key = q1 ?? q2 ?? n ?? name;
    if (name === '*') { many = true; at = at.flatMap(x => x && typeof x === 'object' ? Object.values(x) : []); continue; }
    at = at.map(x => { const o = x ?? {}, y = fk ? Object.values(o).find(e => e && String(e[fk]) === fv) : n && Array.isArray(o) ? o.at(+n) : o[key]; if (y === undefined && !many) throw new Error(`「${m[0]}」が無い。あるのは ${cut(typeof o === 'object' ? Object.keys(o).join('、') : String(o), 120)}`); return y; });
  }
  return many ? at.filter(x => x !== undefined) : at[0];
}
const GROUP = { 最大: a => Math.max(...a), 最小: a => Math.min(...a), 合計: a => a.reduce((x, y) => x + y, 0), 平均: a => a.reduce((x, y) => x + y, 0) / a.length, 中央: a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2; }, 個数: a => a.filter(Boolean).length };

// ---- 印を読む ----
function parse(body) {
  const m = /^([^:\s]+?)\s*:\s*((?:"[^"]*"|\[[^\]]*\]|[^\s"[])+)\s*(.*)$/s.exec(body.trim()); if (!m) throw new Error('印の書き方がちがう（ファイル:パス）'); const o = { file: m[1], path: m[2], k: 1 };
  for (const t of m[3].split(/\s+/).filter(Boolean)) { let x; if ((x = /^[×x*](-?[\d.]+)$/.exec(t))) o.k *= +x[1]; else if ((x = /^[÷/]([\d.]+)$/.exec(t))) o.k /= +x[1]; else if ((x = /^\.(-?\d+)$/.exec(t))) o.d = +x[1]; else if ((x = /^±([\d.]+)$/.exec(t))) o.tol = +x[1]; else if (GROUP[t]) o.group = t; else if (t === '次') o.next = true; else throw new Error(`わからない指定「${t}」`); }
  return o;
}
const NUM = /(?<![\w.])\d[\d,]*(?:\.\d+)?/g, half = s => s.replace(/[０-９．，－＋％]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
function numbers(s) { return [...half(s).matchAll(NUM)].map(m => { const t = m[0].replace(/,+$/, ''), sign = /(?:^|[^\w)）\]])[-−]$/.test(half(s).slice(0, m.index)) ? -1 : 1; return { text: (sign < 0 ? '−' : '') + t, v: sign * +t.replace(/,/g, ''), d: (t.split('.')[1] || '').length }; }); }
const plain = s => s.replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*(?:>\s*)*(?:[-*+]|\d+[.)])\s+/, '').replace(/^\s*#+\s*/, '');
const blank = s => s.replace(/[^\n]/g, ' '), hide = s => s.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, blank).replace(/(`+)(?!`)[^\n]*?[^`]\1(?!`)/g, blank);

function judge(m, before, after) {
  const o = parse(m), j = json(o.file); if (j.err) throw new Error(j.err); let v = walk(j.v, o.path); if (o.group) v = GROUP[o.group](Array.isArray(v) ? v : Object.values(v)); const src = `${o.file.replace(/\.json$/, '')}.json:${o.path}`;
  if (v === null || typeof v === 'object') throw new Error(v ? '値が1つに決まらない（続きのパスか、最大・個数などを付ける）' : 'JSON の値が空（null）');
  if (typeof v === 'string') { const near = o.next ? after : before, i = near.lastIndexOf(v); return { ok: i >= 0 && !(/^\d/.test(v) && /\d$/.test(near.slice(0, i))), wrote: cut(near.trim() || '（なし）', 24), want: v, src }; }
  if (typeof v === 'boolean') { const near = o.next || !before.trim() ? after : before, no = /不合格|いいえ|満たさない|できない|[×✕✗]/.test(near), yes = /合格|はい|満たす|できる|できた|[○◯✓]/.test(near); if (!no && !yes) throw new Error('そばに合否の言葉（合格・○ ／ 不合格・×）がない'); return { ok: v === !no, wrote: no ? '不合格' : '合格', want: v ? '合格（true）' : '不合格（false）', src }; }
  const n = o.next ? numbers(after)[0] : numbers(before).at(-1) || numbers(after)[0]; if (!n) throw new Error('そばに数字がない'); const x = v * o.k, d = o.d ?? n.d, same = Math.abs(n.v - x) <= (o.tol ?? .5 * 10 ** -d) + Math.abs(x) * 1e-9 + 1e-12, digits = o.d === undefined || o.d < 0 || o.d === n.d;
  return { ok: same && digits, wrote: n.text, want: (d < 0 ? Math.round(x / 10 ** -d) * 10 ** -d : x.toFixed(Math.min(20, d))) + (o.tol !== undefined ? ` ±${o.tol}` : ''), raw: +x.toPrecision(8), note: same && !digits ? '桁の数がちがう' : '', src };
}
function readDoc(file) {
  const text = hide(readFileSync(file, 'utf8')), marks = [...text.matchAll(/<!--\s*@([\s\S]*?)-->/g)], out = []; let last = '';
  marks.forEach((m, i) => {
    const prev = marks[i - 1], from = prev ? prev.index + prev[0].length : 0, line = text.slice(0, m.index).split('\n').length, raw = text.slice(from, m.index), chained = prev && !raw.trim() && !raw.includes('\n'), before = chained ? last : plain(raw.split(/[\n|。]/).at(-1)), rest = text.slice(m.index + m[0].length, marks[i + 1]?.index), after = plain(rest.split(/[\n|。]/)[0]); last = before;
    let r; try { r = judge(m[1], before, after); } catch (e) { r = { ok: false, err: e.message, src: m[1].trim() }; } out.push({ line, near: cut((before + after).trim().replace(/\s+/g, ' '), 44), ...r });
  });
  const bare = []; text.split('\n').forEach((l, i) => { if (!/^\s*\|/.test(l) || /^[\s|:-]+$/.test(l)) return; for (const c of l.split(/(?<!\\)\|/)) if (!/<!--\s*@/.test(c) && numbers(plain(c)).length) bare.push(`${i + 1}行「${cut(plain(c).trim(), 30)}」`); }); return { out, bare };
}

// ---- 測った時の音楽と、今の音楽 ----
const SONG = ['compose', 'tone', 'music'], hashNow = n => { const f = join(root, 'game/js', n + '.js'); return existsSync(f) ? createHash('sha256').update(readFileSync(f)).digest('hex') : null; };
function versions() {
  const now = Object.fromEntries(SONG.map(n => [n, hashNow(n)])), rows = [];
  for (const f of existsSync(RES) ? readdirSync(RES).filter(f => f.endsWith('.json')).sort() : []) {
    const j = json(f), old = {}, broken = []; let seen = 0; if (j.err) { rows.push({ f, bad: [j.err] }); continue; }
    (function go(v, path) { if (!v || typeof v !== 'object') return; for (const k in v) { if (/^(before|前|直す前)$/.test(k)) continue; /* わざと残した、直す前の版 */ const x = v[k], n = SONG.find(n => new RegExp(`^${n}(\\.js|\\d+|_?sha(256)?)?$`, 'i').test(k)); if (k === 'sha256' && x === null) broken.push(path.join('.') || '全体'); else if (n && typeof x === 'string' && /^[0-9a-f]{8,64}$/.test(x)) { seen++; if (!now[n] || !now[n].startsWith(x)) ((old[n] ||= {})[x.slice(0, 12)] ||= new Set()).add(path.filter(p => p !== 'sha256').join('.') || '全体'); } else go(x, [...path, k]); } })(j.v, []);
    rows.push({ f, seen, bad: [...Object.entries(old).flatMap(([n, o]) => Object.entries(o).map(([h, at]) => `${n}.js が別の版（測った時 ${h}、今 ${(now[n] || '無い').slice(0, 12)}）：${cut([...at].join('・'), 90)}`)), ...broken.map(b => `測っている間に書き換わった：${b}`)] });
  }
  return { now, rows };
}

if (find) {
  const [name, word = ''] = find, j = json(name), num = /^-?[\d.]+$/.test(word) ? numbers(word.replace('-', '−'))[0] : null, hits = []; if (j.err) { console.log(j.err); process.exit(1); }
  (function go(v, p) { if (v && typeof v === 'object') { for (const k in v) go(v[k], p + (Array.isArray(v) ? `[${k}]` : /^[^.[\]"\s*]+$/.test(k) ? (p && '.') + k : (p && '.') + `"${k}"`)); return; } for (const k of num && typeof v === 'number' ? [1, 100] : [1]) if (num ? typeof v === 'number' && Math.abs(v * k - num.v) <= .5 * 10 ** -num.d + 1e-9 : p.includes(word) || String(v) === word) { hits.push(`<!--@${name.replace(/\.json$/, '')}:${p}${k > 1 ? ' ×100' : ''}-->  ${cut(JSON.stringify(v), 60)}`); break; } })(j.v, '');
  console.log(hits.slice(0, 60).join('\n') || '見つからない'); if (hits.length > 60) console.log(`…ほか ${hits.length - 60} 個`); process.exit(0);
}

let bad = 0; const used = new Set(), docs = args.length ? args.map(a => isAbsolute(a) ? a : join(root, a)) : ['TRIAL.md', 'README.md', 'DESIGN.md'].map(f => join(root, f));
for (const f of docs) {
  const n = basename(f); if (!existsSync(f)) { if (args.length || n === 'TRIAL.md') { console.log(`■ ${n} … まだ無い`); bad++; } continue; } const { out, bare } = readDoc(f), ng = out.filter(r => !r.ok); bad += ng.length; for (const r of out) used.add(r.src.split(':')[0].trim().replace(/(\.json)?$/, '.json'));
  if (!out.length && n !== 'TRIAL.md' && !args.length) continue; console.log(`■ ${n} … 印 ${out.length}個：合う ${out.length - ng.length}、ずれ ${ng.length}${n === 'TRIAL.md' || args.length ? `。印のない表の数字 ${bare.length}マス${bare.length && !verbose ? '（-v で出す）' : ''}` : ''}`);
  for (const r of verbose ? out : ng) console.log(`  ${r.ok ? '合' : '否 ←'} ${r.line}行  ${r.err ? r.err : `書いてある ${r.wrote} ／ JSON ${r.want}${r.raw !== undefined && String(r.raw) !== r.want ? `（${r.raw}）` : ''}${r.note ? ' ' + r.note : ''}`}  ${r.src}  「${r.near}」`); if (verbose) for (const b of bare) console.log('  － 印なし ' + b);
}
const { now, rows } = versions(); console.log(`■ 測った時の音楽と、今の音楽（${SONG.map(n => `${n} ${now[n] ? now[n].slice(0, 12) : '無い'}`).join(' ／ ')}）`);
for (const r of rows) { if (r.bad.length) { bad++; console.log(`  否 ← ${r.f}${used.has(r.f) ? '（文書で使っている）' : ''}  測り直す`); for (const b of r.bad) console.log('        ' + b); } else if (r.seen) console.log(`  合 ${r.f}`); }
const none = rows.filter(r => !r.bad.length && !r.seen).map(r => r.f); if (none.length) console.log(`  － 版の記録がないので、確かめられない：${none.join('、')}`);
const one = join(root, 'game/ongakukai.html'); if (existsSync(one) && existsSync(join(root, 'game/index.html'))) { // 1枚版は、もとのファイルから作り直したものと1文字もちがわないはず
  let same = false, why = ''; try { const { bundle } = await import('./bundle.mjs'); same = bundle(f => readFileSync(join(root, 'game', f))).html === readFileSync(one, 'utf8'); } catch (e) { why = '（' + e.message + '）'; } if (!same) bad++; console.log(`■ 1枚版 game/ongakukai.html … ${same ? '今の game/js/ と同じ' : `古い${why}。node measure/bundle.mjs で作り直す`}`);
}
console.log(bad ? `\nずれ・問題 ${bad}件` : '\n全部合っている'); process.exitCode = bad ? 1 : 0;
