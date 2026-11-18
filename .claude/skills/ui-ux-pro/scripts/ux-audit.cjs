#!/usr/bin/env node
// ux-audit · fast automated UX / accessibility / performance pass for static marketing sites.
// It catches the mechanical problems so your eyes can go to the judgement ones. It is NOT a
// WCAG conformance claim: screen-reader, cognitive and content checks still need a human.
//
// Usage:
//   node ux-audit.cjs <url> [<url> ...] [--out dir] [--throttle] [--json]
//     --out dir     write screenshots + report.json there (default ./ux-audit-out)
//     --throttle    lab conditions of a cheap Android on 4G: 4x CPU slowdown, 150ms RTT, 1.6 Mbps down
//     --json        print JSON instead of the text report
//     --budget-kb N WARN when the phone load (everything fetched by load + 1.5s) is over N KB
// Exit code: 1 if any FAIL, else 0.
'use strict';
const fs = require('fs'), path = require('path');
const { launch } = require('./pw.cjs');

const args = process.argv.slice(2);
const flag = f => { const i = args.indexOf(f); if (i < 0) return false; args.splice(i, 1); return true; };
const opt = f => { const i = args.indexOf(f); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const THROTTLE = flag('--throttle'), JSON_OUT = flag('--json');
const BUDGET_KB = +(opt('--budget-kb') || 0);
const OUT = path.resolve(opt('--out') || 'ux-audit-out');
const URLS = args;
if (!URLS.length) { console.log('Usage: node ux-audit.cjs <url> [...] [--out dir] [--throttle] [--json]'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [{ name: 'phone', width: 360, height: 740, touch: true }, { name: 'laptop', width: 1366, height: 768, touch: false }];

// ---------- checks that run inside the page ----------
function inPage(vpName) {
  const out = [];
  const add = (level, id, msg, examples = []) => out.push({ level, id, msg, examples: examples.slice(0, 6).map(e => String(e).replace(/\s+/g, ' ').slice(0, 140)) });
  const vis = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const sel = el => { if (el.id) return '#' + el.id; let s = el.tagName.toLowerCase(); if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.'); const t = (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30); return t ? `${s} "${t}"` : s; };
  const name = el => (el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(' ').map(id => document.getElementById(id)?.textContent || '').join(' ') || el.textContent || el.getAttribute('title') || el.querySelector('img[alt]')?.alt || el.value || '').trim();

  // Document
  const lang = document.documentElement.getAttribute('lang');
  if (!lang) add('FAIL', 'lang', '<html> has no lang attribute (3.1.1)');
  if (!document.title.trim()) add('FAIL', 'title', 'Page has no <title> (2.4.2)');
  const vp = document.querySelector('meta[name=viewport]')?.content || '';
  if (!vp) add('FAIL', 'viewport', 'No viewport meta: phones will render a zoomed-out desktop page');
  if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(vp)) add('FAIL', 'zoom-blocked', 'Viewport blocks pinch zoom (1.4.4)', [vp]);
  if (!document.querySelector('meta[name=description]')) add('WARN', 'meta-description', 'No meta description: search and WhatsApp previews will guess');
  if (!document.querySelector('meta[property="og:image"]')) add('INFO', 'og-image', 'No og:image: shared links on WhatsApp show no picture');

  // Script runs: Tamil / Devanagari / Arabic text not inside a matching lang
  const scripts = { ta: /[஀-௿]/, hi: /[ऀ-ॿ]/, ar: /[؀-ۿ]/ };
  const wrongLang = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode; const txt = t.textContent.trim(); if (!txt) continue;
    const p = t.parentElement; if (!p || p.closest('script,style,noscript')) continue;
    for (const [code, re] of Object.entries(scripts)) {
      if (re.test(txt)) { const l = (p.closest('[lang]')?.getAttribute('lang') || '').toLowerCase(); if (!l.startsWith(code) && !(code === 'hi' && /^(mr|ne|sa)/.test(l))) wrongLang.push(`${txt.slice(0, 24)} (lang=${l || 'none'}, want ${code})`); }
    }
  }
  if (wrongLang.length) add('FAIL', 'lang-parts', `${wrongLang.length} text runs in another script without a matching lang (3.1.2): screen readers read them with the wrong voice`, wrongLang);

  // Structure
  const h1s = [...document.querySelectorAll('h1')].filter(vis);
  if (h1s.length !== 1) add(h1s.length ? 'WARN' : 'FAIL', 'h1', `${h1s.length} visible h1 elements (want exactly one)`, h1s.map(sel));
  let prev = 0; const skips = [];
  for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) { if (!vis(h)) continue; const l = +h.tagName[1]; if (prev && l > prev + 1) skips.push(`h${prev} → ${sel(h)}`); prev = l; }
  if (skips.length) add('WARN', 'heading-skip', 'Heading levels skip (1.3.1)', skips);
  if (!document.querySelector('main, [role=main]')) add('FAIL', 'main', 'No <main> landmark');
  const navs = [...document.querySelectorAll('nav, [role=navigation]')];
  if (navs.length > 1 && navs.some(n => !n.getAttribute('aria-label') && !n.getAttribute('aria-labelledby'))) add('WARN', 'nav-label', 'Several <nav> elements but not all are labelled', navs.map(sel));
  const mainEl = document.querySelector('main, [role=main]');
  const skip = [...document.querySelectorAll('a[href^="#"]')].slice(0, 3).find(a => { const t = a.hash.length > 1 && document.getElementById(decodeURIComponent(a.hash.slice(1))); return (t && mainEl && (t === mainEl || mainEl.contains(t) || t.contains(mainEl))) || /skip/i.test(a.className + ' ' + a.textContent); });
  if (!skip) add('WARN', 'skip-link', 'No skip link among the first links (2.4.1)');

  // Images
  const imgs = [...document.images];
  const noAlt = imgs.filter(i => !i.hasAttribute('alt'));
  if (noAlt.length) add('FAIL', 'img-alt', `${noAlt.length} images without alt (1.1.1). Decorative images need alt=""`, noAlt.map(i => i.currentSrc || i.src));
  const noDims = imgs.filter(i => !(i.getAttribute('width') && i.getAttribute('height')) && !getComputedStyle(i).aspectRatio.includes('/') && vis(i));
  if (noDims.length) add('WARN', 'img-dims', `${noDims.length} visible images without width/height: layout shift risk (CLS)`, noDims.map(i => (i.currentSrc || i.src).split('/').pop()));
  const lazyTop = imgs.filter(i => i.loading === 'lazy' && i.getBoundingClientRect().top < innerHeight && vis(i));
  if (lazyTop.length) add('WARN', 'lazy-above-fold', 'Images in the first screen use loading=lazy: delays LCP', lazyTop.map(i => (i.currentSrc || i.src).split('/').pop()));

  // Links and buttons
  const ctrls = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [tabindex]:not([tabindex="-1"])')].filter(vis);
  const unnamed = ctrls.filter(c => ['A', 'BUTTON'].includes(c.tagName) && !name(c));
  if (unnamed.length) add('FAIL', 'name', `${unnamed.length} links/buttons with no accessible name (4.1.2)`, unnamed.map(sel));
  const vague = [...document.querySelectorAll('a[href]')].filter(a => vis(a) && /^(click here|here|read more|more|learn more|know more|details|link)$/i.test(name(a)));
  if (vague.length) add('WARN', 'vague-link', 'Link text that says nothing out of context (2.4.4)', vague.map(sel));
  const tel = [...document.querySelectorAll('a[href^="tel:"]')].filter(a => !/^tel:\+\d{6,15}$/.test(a.getAttribute('href').replace(/[\s-]/g, '')));
  if (tel.length) add('WARN', 'tel-format', 'tel: links should be +<country code><number>', tel.map(a => a.getAttribute('href')));
  const wa = [...document.querySelectorAll('a[href*="wa.me"], a[href*="api.whatsapp.com"]')].filter(a => !/^https:\/\/(wa\.me\/(\d{8,15})?|api\.whatsapp\.com\/send\?phone=\d{8,15})(\?text=|&text=|$)/.test(a.getAttribute('href')));
  if (wa.length) add('WARN', 'wa-format', 'WhatsApp links should be https://wa.me/<digits only>?text=<encoded>', wa.map(a => a.getAttribute('href')));

  // Target size (2.5.8 AA = 24px, our floor 44-48px on touch). Inline links in sentences are exempt.
  const small = [], under44 = [];
  for (const c of ctrls) {
    let r = c.getBoundingClientRect();
    // a radio/checkbox inside (or tied to) a label: the label is the real target
    if ((c.type === 'radio' || c.type === 'checkbox') && c.labels && c.labels.length) { const lr = c.labels[0].getBoundingClientRect(); if (lr.width * lr.height > r.width * r.height) r = lr; }
    const inline = c.tagName === 'A' && getComputedStyle(c).display === 'inline' && c.parentElement && /P|LI|TD|SPAN|DD/.test(c.parentElement.tagName);
    if (inline) continue;
    if (r.width <= 2 || r.height <= 2) continue;   // visually hidden until focused (skip links): checked in the focus pass
    if (r.width < 24 || r.height < 24) small.push(`${sel(c)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    else if (vpName === 'phone' && (r.width < 44 || r.height < 44)) under44.push(`${sel(c)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  if (small.length) add('FAIL', 'target-24', `${small.length} targets under 24x24 CSS px (2.5.8), unless spaced 24px apart`, small);
  if (under44.length) add('WARN', 'target-44', `${under44.length} touch targets under 44x44 on phone`, under44);

  // Forms
  const fields = [...document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea')].filter(vis);
  const unlabelled = fields.filter(f => !(f.labels && f.labels.length) && !f.getAttribute('aria-label') && !f.getAttribute('aria-labelledby'));
  if (unlabelled.length) add('FAIL', 'label', `${unlabelled.length} form fields without a label (1.3.1, 3.3.2)`, unlabelled.map(f => sel(f) + (f.placeholder ? ` placeholder="${f.placeholder}"` : '')));
  const acWant = f => { const n = (f.name + ' ' + f.id + ' ' + (f.labels?.[0]?.textContent || '')).toLowerCase(); if (f.type === 'email' || /e-?mail/.test(n)) return 'email'; if (f.type === 'tel' || /phone|mobile|whatsapp/.test(n)) return 'tel'; if (/\bname\b|your name|parent/.test(n) && f.type === 'text') return 'name'; return null; };
  const noAc = fields.filter(f => acWant(f) && !(f.getAttribute('autocomplete') || '').includes(acWant(f).slice(0, 3)));
  if (noAc.length) add('WARN', 'autocomplete', 'Personal-data fields without a matching autocomplete token (1.3.5)', noAc.map(f => `${sel(f)} want ${acWant(f)}*`));
  if (vpName === 'phone') {
    const tiny = fields.filter(f => parseFloat(getComputedStyle(f).fontSize) < 16 && !['radio', 'checkbox', 'range'].includes(f.type));
    if (tiny.length) add('WARN', 'input-zoom', 'Inputs under 16px font: iOS zooms the page on focus', tiny.map(sel));
  }

  // Contrast of visible text against the nearest opaque background (skips text over images)
  const parse = c => { const m = c.match(/[\d.]+/g); if (!m) return null; return { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] }; };
  const lum = ({ r, g, b }) => { const f = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fails = [], unknown = new Set(); let checked = 0;
  const textEls = [...document.querySelectorAll('body *')].filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && vis(el) && !el.closest('script,style,svg,[aria-hidden=true]'));
  for (const el of textEls.slice(0, 800)) {
    let bg = null, n = el, overImage = false;
    while (n && n.nodeType === 1) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== 'none' || ['IMG', 'VIDEO', 'PICTURE', 'CANVAS'].some(t => n.querySelector(':scope > ' + t.toLowerCase()) && n !== el)) { overImage = s.backgroundImage !== 'none'; }
      const c = parse(s.backgroundColor); if (c && c.a >= 0.99) { bg = c; break; }
      if (overImage) break;
      n = n.parentElement;
    }
    if (overImage) { unknown.add(sel(el)); continue; }
    bg = bg || { r: 255, g: 255, b: 255, a: 1 };
    const s = getComputedStyle(el); const fg0 = parse(s.color); if (!fg0) continue;
    const op = parseFloat(s.opacity); const a = fg0.a * (isNaN(op) ? 1 : op);
    const fg = { r: fg0.r * a + bg.r * (1 - a), g: fg0.g * a + bg.g * (1 - a), b: fg0.b * a + bg.b * (1 - a) };
    const [L1, L2] = [lum(fg), lum(bg)].sort((x, y) => y - x); const ratio = (L1 + 0.05) / (L2 + 0.05);
    const px = parseFloat(s.fontSize), bold = +s.fontWeight >= 700; const large = px >= 24 || (bold && px >= 18.66);
    checked++;
    if (ratio < (large ? 3 : 4.5)) fails.push(`${sel(el)} ${ratio.toFixed(2)}:1 (${Math.round(px)}px${bold ? ' bold' : ''})`);
  }
  if (fails.length) add('FAIL', 'contrast', `${fails.length} of ${checked} text elements under AA contrast (1.4.3)`, fails);
  if (unknown.size) add('INFO', 'contrast-on-image', `${unknown.size} text elements sit on a background image: measure them on the rendered pixels`, [...unknown]);

  // Text sizes
  const tinyText = textEls.filter(el => parseFloat(getComputedStyle(el).fontSize) < 14 && !el.closest('sup,sub'));
  if (tinyText.length) add('WARN', 'small-text', `${tinyText.length} text elements under 14px`, tinyText.map(sel));

  return out;
}

// Text spacing (1.4.12): apply the WCAG override and look for clipped boxes
const TEXT_SPACING = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
function clipped() {
  const r = [];
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el); if (s.display === 'none') continue;
    if ((s.overflow === 'hidden' || s.overflowY === 'hidden' || s.overflowX === 'hidden' || s.textOverflow === 'ellipsis') && el.textContent.trim() && !el.matches('.sr-only, .visually-hidden, [class*=sr-only]') && el.clientWidth > 2 && el.clientHeight > 2) {
      if (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) r.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + [...el.classList].join('.')) + ` "${el.textContent.trim().slice(0, 25)}"`);
    }
  }
  return r;
}

async function focusPass(page, max = 60) {
  // Tab through; record focus with no visible change, and focus hidden by fixed/sticky layers
  await page.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur?.(); });
  const noRing = [], hidden = []; const seen = new Set();
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab'); await page.waitForTimeout(60);
    const r = await page.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const key = el.outerHTML.slice(0, 120);
      const s = getComputedStyle(el);
      const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
      const a = el.getBoundingClientRect(); let hid = 0, tot = 0;
      const layer = n => { for (let x = n; x && x.nodeType === 1; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === 'fixed' || p === 'sticky') return x; } return null; };
      const own = layer(el);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = a.left + a.width * (i + .5) / 4, y = a.top + a.height * (j + .5) / 4; tot++;
        if (y < 0 || y > innerHeight || x < 0 || x > innerWidth) { hid++; continue; }
        const t = document.elementFromPoint(x, y); if (t && !el.contains(t) && !t.contains(el)) { const L = layer(t); if (L && L !== own) hid++; }
      }
      const label = (el.textContent || el.getAttribute('aria-label') || el.id || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 30);
      return { key, ring, frac: tot ? hid / tot : 0, label, w: a.width };
    });
    if (!r) continue; if (seen.has(r.key)) break; seen.add(r.key);
    if (!r.ring && r.w > 0) noRing.push(r.label);
    if (r.frac >= 0.999) hidden.push(r.label);
  }
  return { noRing, hidden, count: seen.size };
}

async function auditUrl(browser, url) {
  const report = { url, viewports: {} };
  for (const v of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, hasTouch: v.touch, isMobile: v.touch, deviceScaleFactor: v.touch ? 2 : 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    // Count bytes with CDP network events: Resource Timing hides cross-origin sizes (and, in
    // testing, omitted Google Fonts files entirely), so it under-reports fonts.
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    const types = new Map(), bytes = { total: 0, Font: 0, Script: 0, Image: 0, Stylesheet: 0, Document: 0, Fetch: 0, Media: 0, Other: 0 }, counts = { all: 0, Font: 0 };
    cdp.on('Network.responseReceived', e => types.set(e.requestId, e.type));
    cdp.on('Network.loadingFinished', e => { const t = types.get(e.requestId) || 'Other'; const k = t in bytes ? t : (t === 'XHR' ? 'Fetch' : 'Other'); bytes[k] += e.encodedDataLength; bytes.total += e.encodedDataLength; counts.all++; if (t === 'Font') counts.Font++; });
    if (THROTTLE && v.touch) {
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    }
    await page.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0; window.__lcpEl = '';
      new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__lcp = e.startTime; window.__lcpEl = e.element ? (e.element.tagName + (e.element.id ? '#' + e.element.id : '') + ' ' + (e.url || '').split('/').pop()) : ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    const t0 = Date.now();
    let resp;
    try { resp = await page.goto(url, { waitUntil: 'load', timeout: 60000 }); } catch (e) { report.viewports[v.name] = { error: e.message }; await ctx.close(); continue; }
    await page.waitForTimeout(THROTTLE ? 4000 : 1500);
    const findings = await page.evaluate(inPage, v.name);
    const perf = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), lcpEl: window.__lcpEl, cls: +window.__cls.toFixed(3) }));
    const K = b => Math.round(b / 1024);
    Object.assign(perf, { kb: K(bytes.total), requests: counts.all, fontKb: K(bytes.Font), fontFiles: counts.Font, scriptKb: K(bytes.Script), imgKb: K(bytes.Image), cssKb: K(bytes.Stylesheet), dataKb: K(bytes.Fetch), mediaKb: K(bytes.Media) });
    if (perf.lcp > 4000) findings.push({ level: 'FAIL', id: 'lcp', msg: `LCP ${perf.lcp}ms (poor > 4000ms)${THROTTLE ? '' : ' unthrottled'}`, examples: [perf.lcpEl] });
    else if (perf.lcp > 2500) findings.push({ level: 'WARN', id: 'lcp', msg: `LCP ${perf.lcp}ms (good <= 2500ms)`, examples: [perf.lcpEl] });
    if (perf.cls > 0.25) findings.push({ level: 'FAIL', id: 'cls', msg: `CLS ${perf.cls} during load (poor > 0.25)` });
    else if (perf.cls > 0.1) findings.push({ level: 'WARN', id: 'cls', msg: `CLS ${perf.cls} during load (good <= 0.1)` });
    if (v.touch && BUDGET_KB && perf.kb > BUDGET_KB) findings.push({ level: 'WARN', id: 'budget', msg: `${perf.kb} KB loaded on phone, over the ${BUDGET_KB} KB budget` });
    if (v.touch && perf.fontKb > 120) findings.push({ level: 'WARN', id: 'font-weight', msg: `${perf.fontKb} KB of fonts on first load` });

    // Reflow at 320 (1.4.10) on the phone pass
    if (v.touch) {
      await page.setViewportSize({ width: 320, height: 640 }); await page.waitForTimeout(300);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (ov > 1) findings.push({ level: 'FAIL', id: 'reflow', msg: `Horizontal scroll at 320px wide: ${ov}px too wide (1.4.10)` });
      await page.setViewportSize({ width: v.width, height: v.height }); await page.waitForTimeout(200);
    }
    // Focus visibility + Focus Not Obscured
    const f = await focusPass(page);
    if (f.noRing.length) findings.push({ level: 'WARN', id: 'focus-visible', msg: `${f.noRing.length} of ${f.count} focus stops show no outline or shadow: check they change some other way (2.4.7)`, examples: f.noRing.slice(0, 6) });
    if (f.hidden.length) findings.push({ level: 'FAIL', id: 'focus-obscured', msg: `${f.hidden.length} focus stops fully hidden behind sticky/fixed layers (2.4.11)`, examples: f.hidden.slice(0, 6) });
    // Text spacing
    await page.addStyleTag({ content: TEXT_SPACING }); await page.waitForTimeout(150);
    const cl = await page.evaluate(clipped);
    if (cl.length) findings.push({ level: 'WARN', id: 'text-spacing', msg: `${cl.length} boxes clip text with WCAG text spacing applied (1.4.12)`, examples: cl.slice(0, 6) });
    if (errors.length) findings.push({ level: 'FAIL', id: 'console', msg: `${errors.length} console/page errors`, examples: errors.slice(0, 6) });

    const slug = url.replace(/^https?:\/\//, '').replace(/[^\w]+/g, '_').slice(0, 60);
    const shot = path.join(OUT, `${slug}-${v.name}.png`);
    await page.reload({ waitUntil: 'load' }).catch(() => {}); await page.waitForTimeout(500);
    await page.screenshot({ path: shot });
    report.viewports[v.name] = { status: resp && resp.status(), ms: Date.now() - t0, perf, findings, shot };
    await ctx.close();
  }
  // Reduced motion: anything still animating forever?
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } });
  const p = await ctx.newPage();
  try {
    await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(800);
    const loops = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity).map(a => (a.effect.target && (a.effect.target.id || a.effect.target.className || a.effect.target.tagName)) + ''));
    const autoplay = await p.evaluate(() => [...document.querySelectorAll('video')].filter(v => !v.paused).map(v => v.currentSrc.split('/').pop()));
    report.reducedMotion = { loops, autoplay };
  } catch (e) { report.reducedMotion = { error: e.message }; }
  await ctx.close();
  return report;
}

(async () => {
  const browser = await launch();
  const all = [];
  for (const u of URLS) all.push(await auditUrl(browser, u));
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(all, null, 2));
  let fails = 0;
  if (JSON_OUT) { console.log(JSON.stringify(all, null, 2)); }
  for (const r of all) {
    for (const [vn, v] of Object.entries(r.viewports)) {
      if (v.error) { fails++; if (!JSON_OUT) console.log(`\n## ${r.url} · ${vn}\nERROR ${v.error}`); continue; }
      const f = v.findings.filter(x => x.level === 'FAIL').length; fails += f;
      if (JSON_OUT) continue;
      console.log(`\n## ${r.url} · ${vn} (${VIEWPORTS.find(x => x.name === vn).width}px)`);
      console.log(`perf: LCP ${v.perf.lcp}ms [${v.perf.lcpEl}] · CLS ${v.perf.cls} · ${v.perf.kb} KB in ${v.perf.requests} requests (fonts ${v.perf.fontKb} KB in ${v.perf.fontFiles} files, CSS ${v.perf.cssKb} KB, JS ${v.perf.scriptKb} KB, JSON/fetch ${v.perf.dataKb} KB, images ${v.perf.imgKb} KB, media ${v.perf.mediaKb} KB)${THROTTLE && vn === 'phone' ? ' · throttled 4G + 4x CPU' : ''}`);
      const order = { FAIL: 0, WARN: 1, INFO: 2 };
      for (const x of v.findings.sort((a, b) => order[a.level] - order[b.level])) {
        console.log(`${x.level.padEnd(4)}  [${x.id}] ${x.msg}`);
        for (const e of x.examples || []) if (e) console.log(`        · ${e}`);
      }
      if (!v.findings.length) console.log('no findings');
      console.log(`shot: ${v.shot}`);
    }
    if (!JSON_OUT && r.reducedMotion) console.log(`reduced motion: ${r.reducedMotion.error ? 'ERROR ' + r.reducedMotion.error : `${r.reducedMotion.loops.length} infinite animations still running${r.reducedMotion.loops.length ? ' (' + r.reducedMotion.loops.slice(0, 4).join(', ') + ')' : ''}, ${r.reducedMotion.autoplay.length} videos playing`}`);
    if (r.reducedMotion && (r.reducedMotion.loops?.length || r.reducedMotion.autoplay?.length)) fails++;
  }
  if (!JSON_OUT) console.log(`\n${fails} FAIL item(s). Report: ${path.join(OUT, 'report.json')}\nAutomated checks catch only part of the problem (GDS's 2017 test: the best tool found about 40% of planted barriers).
Do the manual list in references/qa-checklist.md.`);
  process.exitCode = fails ? 1 : 0;
})().catch(e => { console.error(e); process.exit(2); });
