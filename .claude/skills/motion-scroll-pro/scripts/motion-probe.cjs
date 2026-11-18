#!/usr/bin/env node
// motion-probe: scroll a page (or one tall scene) in steps, photograph every
// step, measure how much of the screen changed between steps, capture long
// animation frames during a wheel flick, and write a contact sheet.
//
//   node motion-probe.cjs --url http://127.0.0.1:4810/ [options]
//
//   --scene "<css>"     step through this element's sticky travel (default: whole page)
//   --from 0 --to 1     progress range to cover (default 0..1)
//   --steps 12          positions to photograph
//   --out <dir>         where shots, sheet.png and report.json go (default ./motion-probe)
//   --width 1366 --height 768     viewport (phone: 360 x 740)
//   --cpu 4             CPU throttle for the flick test (4 mid phone, 6 cheap phone)
//   --reduced           emulate prefers-reduced-motion: reduce
//   --settle 150        ms to wait after each scroll (scrub media needs time to seek/decode)
//   --flick 30          wheel notches in the flick test (0 to skip)
//
// What the numbers mean:
//   change   share of the screen (0..1) that differs from the previous step.
//            ~0 on a step inside a scene = DEAD SCROLL (the hand moved, nothing did).
//            >0.6 = a cut. Fine if authored, a bug if not.
//   motion share = how much of the viewport changes at any point in the run.
//   LoAF     long animation frames (>50ms) during the flick, Chromium only.
const fs = require('fs');
const path = require('path');
const { launch, frames, throttle } = require('./pw.cjs');

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : (a[i + 1] && !a[i + 1].startsWith('--') ? a[i + 1] : true); };
const url = opt('url'); if (!url) { console.error('need --url'); process.exit(2); }
const scene = opt('scene', null), steps = +opt('steps', 12), from = +opt('from', 0), to = +opt('to', 1);
const out = path.resolve(opt('out', 'motion-probe')), W = +opt('width', 1366), H = +opt('height', 768);
const cpu = +opt('cpu', 4), reduced = !!opt('reduced', false), settle = +opt('settle', 150), flick = +opt('flick', 30);
fs.mkdirSync(out, { recursive: true });

const DIFF_THRESHOLD = 16;      // per-channel luminance delta (0..255) that counts as "changed"

(async () => {
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => {
    window.__loaf = [];
    try {
      new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__loaf.push({
        t: Math.round(e.startTime), d: Math.round(e.duration), block: Math.round(e.blockingDuration),
        scripts: (e.scripts || []).map((s) => `${s.invoker} ${Math.round(s.duration)}ms ${s.sourceURL.split('/').pop()}`) })))
        .observe({ type: 'long-animation-frame', buffered: true });
    } catch (e) { /* not Chromium */ }
  });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  const positions = [];
  for (let i = 0; i < steps; i++) positions.push(from + (to - from) * (steps === 1 ? 0 : i / (steps - 1)));

  const yFor = (p) => page.evaluate(([sel, p]) => {
    if (!sel) return Math.round(p * (document.documentElement.scrollHeight - innerHeight));
    const el = document.querySelector(sel);
    if (!el) throw new Error('scene not found: ' + sel);
    const top = el.getBoundingClientRect().top + scrollY;
    return Math.round(top + p * Math.max(0, el.offsetHeight - innerHeight));
  }, [scene, p]);

  const shots = [];
  for (const [i, p] of positions.entries()) {
    const y = await yFor(p);
    await page.evaluate((y) => scrollTo(0, y), y);
    await frames(page, 3);
    await page.waitForTimeout(settle);
    // wait for any <video> still seeking (scrub media)
    await page.waitForFunction(() => [...document.querySelectorAll('video')].every((v) => !v.seeking), null, { timeout: 3000 }).catch(() => {});
    const file = path.join(out, `step-${String(i).padStart(2, '0')}.png`);
    await page.screenshot({ path: file });
    shots.push({ i, p: +p.toFixed(3), y, file });
  }

  // Compare consecutive shots in a scratch page (canvas), no image libraries needed.
  const cmp = await ctx.newPage();
  await cmp.setContent('<canvas id=c></canvas>');
  const datas = shots.map((s) => 'data:image/png;base64,' + fs.readFileSync(s.file).toString('base64'));
  const analysis = await cmp.evaluate(async ([datas, T]) => {
    const load = (src) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = src; });
    const w = 192, h = 108, c = document.getElementById('c'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    const lum = [];
    for (const d of datas) {
      g.drawImage(await load(d), 0, 0, w, h);
      const px = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) L[i] = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];
      lum.push(L);
    }
    const union = new Uint8Array(w * h), change = [0];
    for (let k = 1; k < lum.length; k++) {
      let n = 0;
      for (let i = 0; i < w * h; i++) if (Math.abs(lum[k][i] - lum[k - 1][i]) > T) { n++; union[i] = 1; }
      change.push(+(n / (w * h)).toFixed(4));
    }
    return { change, motionShare: +(union.reduce((s, v) => s + v, 0) / (w * h)).toFixed(3) };
  }, [datas, DIFF_THRESHOLD]);

  // Contact sheet.
  const cols = 4, tw = 340, th = Math.round(tw * H / W);
  await cmp.setViewportSize({ width: cols * (tw + 8) + 8, height: Math.ceil(shots.length / cols) * (th + 30) + 8 });
  await cmp.setContent(`<body style="margin:0;padding:4px;background:#222;font:12px system-ui;color:#eee;display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:8px">` +
    shots.map((s, k) => `<figure style="margin:0"><img src="${datas[k]}" style="width:${tw}px;height:${th}px;display:block"><figcaption>#${s.i} p=${s.p} y=${s.y} change=${analysis.change[k]}${k && analysis.change[k] < 0.005 ? ' DEAD' : ''}${analysis.change[k] > 0.6 ? ' CUT' : ''}</figcaption></figure>`).join('') + '</body>');
  await cmp.screenshot({ path: path.join(out, 'sheet.png'), fullPage: true });

  // Flick test under CPU throttle.
  let flickReport = null;
  if (flick > 0) {
    await page.bringToFront();
    await page.evaluate((y) => scrollTo(0, y), await yFor(from));
    await frames(page, 3); await page.waitForTimeout(300);
    const cdp = await throttle(page, cpu);
    await page.evaluate(() => (window.__loaf = []));
    await page.mouse.move(W / 2, H / 2);
    const t0 = Date.now();
    for (let i = 0; i < flick; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(16); }
    await page.waitForTimeout(600);
    const loaf = await page.evaluate(() => window.__loaf);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    flickReport = { cpu, notches: flick, ms: Date.now() - t0, longFrames: loaf.length,
      worstMs: Math.max(0, ...loaf.map((e) => e.d)), totalBlockingMs: loaf.reduce((s, e) => s + e.block, 0),
      worst: loaf.sort((x, y) => y.d - x.d).slice(0, 3) };
  }

  const travel = scene ? await page.evaluate((sel) => { const el = document.querySelector(sel); return el.offsetHeight - innerHeight; }, scene) : null;
  const dead = travel !== null && travel <= 0 ? [] : shots.filter((s, k) => k > 0 && analysis.change[k] < 0.005).map((s) => s.p);
  const cuts = shots.filter((s, k) => analysis.change[k] > 0.6).map((s) => s.p);
  if (travel !== null && travel <= 0) console.log('note: the scene has no sticky travel here (static layout, e.g. Calm); every step is the same position by design.');
  const report = { url, scene, sceneTravelPx: travel, viewport: `${W}x${H}`, reduced, steps: shots.map((s, k) => ({ p: s.p, y: s.y, change: analysis.change[k] })),
    motionShare: analysis.motionShare, deadAt: dead, cutsAt: cuts, flick: flickReport };
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify({ motionShare: report.motionShare, deadAt: dead, cutsAt: cuts,
    change: analysis.change, flick: flickReport && { longFrames: flickReport.longFrames, worstMs: flickReport.worstMs, totalBlockingMs: flickReport.totalBlockingMs } }, null, 0));
  console.log('sheet:', path.join(out, 'sheet.png'));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
