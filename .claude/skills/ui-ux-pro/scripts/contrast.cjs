#!/usr/bin/env node
// WCAG 2.x contrast ratio for colour pairs. No dependencies.
// Usage:
//   node contrast.cjs "#14181F" "#FBF8F2"            -> one pair
//   node contrast.cjs --pairs pairs.json              -> [{ "fg": "#..", "bg": "#..", "use": "body" | "large" | "ui" }]
//   node contrast.cjs --css tokens.css --pair ink:canvas --pair action-ink:action
//      (reads `--color-<name>: #hex` custom properties from a CSS file; resolves one level of var())
// Thresholds (WCAG 2.2 AA): body text 4.5, large text (>=24px, or >=18.66px bold) 3, UI parts and focus 3 (1.4.11).
// Semi-transparent foregrounds are composited over the background first.
'use strict';
const fs = require('fs');

function parse(c) {
  c = String(c).trim();
  let m = c.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map(x => x + x).join('');
    const n = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r: n[0], g: n[1], b: n[2], a };
  }
  m = c.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  if (m) {
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  throw new Error('Unsupported colour: ' + c + ' (use #hex or rgb())');
}
function over(fg, bg) { // composite fg (may be translucent) over opaque bg
  const a = fg.a;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}
function lum({ r, g, b }) {
  const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(fgStr, bgStr) {
  const bg = parse(bgStr); const fg = over(parse(fgStr), bg);
  const [L1, L2] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (L1 + 0.05) / (L2 + 0.05);
}
const NEED = { body: 4.5, large: 3, ui: 3 };
module.exports = { ratio, parse, NEED };

if (require.main === module) {
  const args = process.argv.slice(2);
  let pairs = [];
  const take = f => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : null; };
  const pairsFile = take('--pairs');
  const cssFile = take('--css');
  if (pairsFile) pairs = JSON.parse(fs.readFileSync(pairsFile, 'utf8'));
  if (cssFile) {
    const css = fs.readFileSync(cssFile, 'utf8');
    const vars = {};
    for (const m of css.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
    const resolve = v => { let s = v, n = 0; while (/^var\(/.test(s) && n++ < 5) s = vars[s.match(/var\(--([\w-]+)/)[1]]; return s; };
    let i;
    while ((i = args.indexOf('--pair')) >= 0) {
      const [spec] = args.splice(i, 2).slice(1);
      const [f, b, use = 'body'] = spec.split(':');
      const fv = resolve(vars['color-' + f] || vars[f]); const bv = resolve(vars['color-' + b] || vars[b]);
      if (!fv || !bv) { console.error('Unknown token in pair ' + spec); process.exitCode = 2; continue; }
      pairs.push({ fg: fv, bg: bv, use, name: `${f} on ${b}` });
    }
  }
  if (!pairs.length && args.length >= 2) pairs.push({ fg: args[0], bg: args[1], use: args[2] || 'body' });
  if (!pairs.length) { console.log('Usage: node contrast.cjs <fg> <bg> [body|large|ui]  |  --pairs file.json  |  --css tokens.css --pair ink:canvas[:use]'); process.exit(1); }
  let fail = 0;
  for (const p of pairs) {
    const r = ratio(p.fg, p.bg); const need = NEED[p.use || 'body'];
    const ok = r >= need; if (!ok) fail++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.toFixed(2)}:1  need ${need}  ${p.name || ''} (${p.fg} on ${p.bg}, ${p.use || 'body'})`);
  }
  process.exitCode = fail ? 1 : 0;
}
