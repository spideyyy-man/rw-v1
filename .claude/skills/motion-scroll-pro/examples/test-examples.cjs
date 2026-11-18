#!/usr/bin/env node
// Runs every example page in real Chrome and checks the motion numerically.
//   node test-examples.cjs            (writes examples/TEST-RESULTS.json)
const path = require('path');
const fs = require('fs');
const { launch, serve, frames, scrollToP, throttle } = require('../scripts/pw.cjs');

const PORT = 4811, BASE = `http://127.0.0.1:${PORT}/`;
const results = [];
let current = '';
function check(name, ok, detail) {
  results.push({ group: current, name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${current}] ${name}${detail !== undefined ? '  ' + JSON.stringify(detail) : ''}`);
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const server = await serve(__dirname, PORT);
  const browser = await launch();
  const chromeVersion = browser.version();
  const VIEW = { width: 1280, height: 800 };
  try {
    const page = await browser.newPage({ viewport: VIEW });

    /* ---------------- scroll-timelines.html ---------------- */
    for (const mode of ['native', 'fallback']) {
      current = `scroll-timelines/${mode}`;
      await page.goto(BASE + 'scroll-timelines.html' + (mode === 'fallback' ? '?fallback=1' : ''));
      await frames(page);
      // reveal (run first: the IO fallback reveals once and stays revealed)
      await page.evaluate(() => { const c = document.getElementById('c1'); scrollTo(0, c.offsetTop - innerHeight + 5); });
      await frames(page, 3); await sleep(mode === 'fallback' ? 50 : 0);
      const opEnter = +(await page.evaluate(() => getComputedStyle(document.getElementById('c1')).opacity));
      await page.evaluate(() => { const c = document.getElementById('c1'); scrollTo(0, c.offsetTop - 100); });
      await frames(page, 3); await sleep(mode === 'fallback' ? 400 : 0);
      const opIn = +(await page.evaluate(() => getComputedStyle(document.getElementById('c1')).opacity));
      check('reveal: hidden while entering, fully visible once in', opEnter < 0.2 && opIn > 0.99, { opEnter, opIn });
      const scale = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.progress')).transform).a);
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const got = [];
      for (const f of [0, 0.5, 1]) {
        await page.evaluate((y) => scrollTo(0, y), Math.round(f * max)); await frames(page, 3);
        got.push(+(await scale()).toFixed(3));
      }
      check('progress bar scaleX tracks scroll at 0 / 0.5 / 1', near(got[0], 0, .02) && near(got[1], .5, .02) && near(got[2], 1, .02), got);
      // focus inside a reveal is never hidden
      await page.evaluate(() => scrollTo(0, 0)); await frames(page);
      await page.focus('#c2 a'); await frames(page, 3);
      const opFocus = +(await page.evaluate(() => getComputedStyle(document.getElementById('c2')).opacity));
      check('a focused link inside a reveal is fully visible', opFocus === 1, opFocus);
      // scroll-triggered badge: plays on a clock, reverses when it leaves
      await page.evaluate(() => scrollTo(0, 0)); await frames(page); await sleep(700);
      const b0 = +(await page.evaluate(() => getComputedStyle(document.getElementById('badge')).opacity));
      await page.evaluate(() => document.getElementById('badge').scrollIntoView({ block: 'center' }));
      await frames(page); await sleep(250);
      const bMid = +(await page.evaluate(() => getComputedStyle(document.getElementById('badge')).opacity));
      await sleep(800);
      const b1 = +(await page.evaluate(() => getComputedStyle(document.getElementById('badge')).opacity));
      await page.evaluate(() => scrollTo(0, 0)); await frames(page); await sleep(900);
      const bBack = +(await page.evaluate(() => getComputedStyle(document.getElementById('badge')).opacity));
      check('scroll-triggered badge: hidden before, plays on a clock once triggered, reverses after leaving', b0 < .05 && b1 > .99 && bBack < .05, { before: b0, at250ms: bMid, after: b1, afterLeaving: bBack });
      const trig = await page.evaluate(() => document.documentElement.classList.contains('no-trigger'));
      check(mode === 'native' ? 'native timeline-trigger path used' : 'IntersectionObserver fallback used', mode === 'native' ? !trig : trig);
    }
    current = 'scroll-timelines/calm';
    await page.goto(BASE + 'scroll-timelines.html?calm=1'); await frames(page);
    await page.evaluate(() => document.getElementById('c1').scrollIntoView({ block: 'end' })); await frames(page, 3);
    const calmState = await page.evaluate(() => ({ anims: document.getAnimations().length,
      op: getComputedStyle(document.getElementById('c1')).opacity, bar: getComputedStyle(document.querySelector('.progress')).display }));
    check('Calm: no running animations, content fully visible, decorative bar removed', calmState.anims === 0 && calmState.op === '1' && calmState.bar === 'none', calmState);

    /* ---------------- sticky-scene.html ---------------- */
    const ps = [0, 0.1, 0.25, 0.4, 0.49, 0.51, 0.7, 0.9, 1];
    const sample = async () => page.evaluate(() => {
      const s = document.getElementById('scene');
      const lines = [...s.querySelectorAll('.line')].map((l) => +(+getComputedStyle(l).opacity).toFixed(3));
      return { p: +(+getComputedStyle(s).getPropertyValue('--p')).toFixed(3), lines,
        cut: +getComputedStyle(s.querySelector('.tone'), '::after').opacity,
        nearY: parseFloat((getComputedStyle(s.querySelector('.near')).translate.split(' ')[1]) || '0'), midY: parseFloat((getComputedStyle(s.querySelector('.mid')).translate.split(' ')[1]) || '0') };
    });
    const runs = {};
    for (const mode of ['native', 'fallback']) {
      current = `sticky-scene/${mode}`;
      await page.goto(BASE + 'sticky-scene.html' + (mode === 'fallback' ? '?fallback=1' : '')); await frames(page);
      runs[mode] = [];
      for (const p of ps) { await scrollToP(page, '#scene', p); runs[mode].push(await sample()); }
      const pErr = Math.max(...runs[mode].map((r, i) => Math.abs(r.p - ps[i])));
      check('--p equals sticky-travel progress at 9 positions', pErr < 0.01, { maxError: +pErr.toFixed(4) });
      const cut = runs[mode].map((r) => r.cut);
      check('hard cut: tone switches between p .49 and .51, no blend', cut[4] === 0 && cut[5] === 1, cut);
      const l = runs[mode];
      check('kinetic lines arrive in their windows', l[0].lines[0] === 0 && l[2].lines[0] === 1 && l[2].lines[1] === 0 && l[6].lines[2] > 0 && l[6].lines[2] < 1 && l[8].lines.every((v) => v === 1), l.map((r) => r.lines));
      check('layers move at different rates (near travels further than mid)', l[8].nearY < l[8].midY && l[8].midY < l[0].midY && l[0].nearY === 0, { p0: [l[0].midY, l[0].nearY], p1: [l[8].midY, l[8].nearY] });
      // Reverse: scroll back up and get the identical state.
      await scrollToP(page, '#scene', 0.25);
      const back = await sample();
      check('scrolling back reproduces the same state (reversible)', JSON.stringify(back) === JSON.stringify(runs[mode][2]), back);
    }
    current = 'sticky-scene/native-vs-fallback';
    const diff = Math.max(...runs.native.map((r, i) => Math.max(...r.lines.map((v, j) => Math.abs(v - runs.fallback[i].lines[j])))));
    check('CSS-timeline producer and JS producer agree', diff < 0.02, { maxLineOpacityDiff: +diff.toFixed(4) });
    current = 'sticky-scene/calm';
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(BASE + 'sticky-scene.html'); await frames(page);
    const calmScene = await page.evaluate(() => {
      const s = document.getElementById('scene');
      return { calm: document.documentElement.classList.contains('calm'), pos: getComputedStyle(s.querySelector('.stage')).position,
        lines: [...s.querySelectorAll('.line')].map((l) => getComputedStyle(l).opacity), anims: document.getAnimations().length,
        height: Math.round(s.getBoundingClientRect().height / innerHeight * 100) / 100 };
    });
    check('OS reduced motion turns Calm on: unpinned, all lines visible, no animations, short section',
      calmScene.calm && calmScene.pos === 'relative' && calmScene.lines.every((v) => v === '1') && calmScene.anims === 0 && calmScene.height <= 1.05, calmScene);
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    /* ---------------- minimal-scene.html (the SKILL.md snippet) ---------------- */
    for (const q of ['', '?fallback=1', '?calm=1']) {
      current = 'minimal-scene' + (q || '/native');
      await page.goto(BASE + 'minimal-scene.html' + q); await frames(page);
      const st = [];
      for (const p of [0, 0.3, 1]) {
        if (q !== '?calm=1') await scrollToP(page, '[data-scene]', p);
        st.push(await page.evaluate(() => ({ near: getComputedStyle(document.querySelector('.near')).translate,
          lines: [...document.querySelectorAll('.line')].map((l) => +(+getComputedStyle(l).opacity).toFixed(2)) })));
      }
      if (q === '?calm=1') check('Calm: near layer at rest, both lines visible', st[0].near === 'none' && st[0].lines.every((v) => v === 1), st[0]);
      else check('snippet works: lines arrive in order, near layer moves (0 -> -20vh)', st[0].lines.join() === '0,0' && st[1].lines.join() === '1,0' && st[2].lines.join() === '1,1' && st[0].near === '0px' && st[2].near.endsWith('-160px'), st);
    }

    /* ---------------- scrub-sequence.html ---------------- */
    current = 'scrub-sequence';
    let seqRequests = 0; const order = [];
    page.on('request', (r) => { if (r.url().includes('/seq/')) { seqRequests++; order.push('seq'); } });
    page.on('requestfinished', (r) => { if (r.url().includes('poster.webp')) order.push('poster-done'); });
    await page.goto(BASE + 'scrub-sequence.html'); await frames(page); await sleep(300);
    check('poster (LCP) finishes before the first sequence frame is requested', order.indexOf('poster-done') >= 0 && order.indexOf('poster-done') < order.indexOf('seq'), order.slice(0, 3));
    await scrollToP(page, '#walk', 0);
    await page.waitForFunction(() => window.__seq && window.__seq.loaded === 48, null, { timeout: 15000 });
    const idx = [];
    for (const p of [0, 0.25, 0.5, 0.75, 1, 0.25]) { await scrollToP(page, '#walk', p); idx.push(await page.evaluate(() => window.__seq.drawn())); }
    check('drawn frame = round(p * 47), and reverses', JSON.stringify(idx) === JSON.stringify([0, 12, 24, 35, 47, 12]), idx);
    const live = await page.evaluate(() => document.getElementById('walk').classList.contains('live'));
    check('poster swapped for canvas only after a real frame was drawn', live);
    // flick under 6x CPU throttle: count long animation frames
    await page.goto(BASE + 'scrub-sequence.html?perf=1'); await frames(page);
    await scrollToP(page, '#walk', 0);
    await page.waitForFunction(() => window.__seq && window.__seq.loaded === 48, null, { timeout: 15000 });
    const cdp = await throttle(page, 6);
    await page.evaluate(() => (window.__loaf = []));
    await page.mouse.move(640, 400);
    for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 120); await sleep(16); }
    await sleep(500);
    const loaf = await page.evaluate(() => window.__loaf);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    check('6x CPU throttle, 30-notch wheel flick: no long animation frame over 100ms', loaf.every((e) => e.duration < 100), { count: loaf.length, worst: Math.max(0, ...loaf.map((e) => e.duration)) });
    seqRequests = 0;
    await page.goto(BASE + 'scrub-sequence.html?calm=1'); await frames(page);
    await scrollToP(page, '#walk', 0.5); await sleep(300);
    check('Calm: no sequence frames fetched at all, poster shown', seqRequests === 0 && !(await page.evaluate(() => document.getElementById('walk').classList.contains('live'))), { seqRequests });

    /* ---------------- scrub-video.html: dense vs sparse GOP ---------------- */
    const seekStats = {};
    for (const src of ['dense', 'sparse']) {
      current = `scrub-video/${src}`;
      const vp = await browser.newPage({ viewport: VIEW });
      await vp.goto(BASE + `scrub-video.html?src=${src}`);
      await scrollToP(vp, '#walk', 0);
      await vp.waitForFunction(() => { const v = document.querySelector('video'); return v.readyState >= 2; }, null, { timeout: 15000 });
      const vc = await throttle(vp, 4);
      await vp.evaluate(() => { window.__vid.seekMs.length = 0; });
      const targets = [];
      for (let i = 1; i <= 20; i++) {
        const p = (i * 7 % 20) / 20;           // jumpy order, like a real flick
        await scrollToP(vp, '#walk', p); targets.push(p);
        await vp.waitForFunction(() => !document.querySelector('video').seeking, null, { timeout: 5000 });
      }
      await scrollToP(vp, '#walk', 0.63); targets.push(0.63);
      await vp.waitForFunction(() => !document.querySelector('video').seeking, null, { timeout: 5000 });
      await sleep(200);
      const st = await vp.evaluate(() => {
        const v = document.querySelector('video'); const a = window.__vid.seekMs.slice().sort((x, y) => x - y);
        return { n: a.length, median: Math.round(a[a.length >> 1]), p90: Math.round(a[Math.floor(a.length * .9)]), t: v.currentTime, d: v.duration };
      });
      await vc.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      seekStats[src] = st;
      const want = targets[targets.length - 1] * (st.d - 0.05);
      check('final currentTime matches the scroll position', near(st.t, want, 0.05), { t: st.t, want });
      check('seek latency recorded (4x CPU)', st.n > 0, st);
      await vp.close();
    }
    current = 'scrub-video/compare';
    check('dense GOP seeks faster than sparse GOP (median)', seekStats.dense.median < seekStats.sparse.median, seekStats);

    /* ---------------- micro.html ---------------- */
    current = 'micro';
    await page.goto(BASE + 'micro.html'); await frames(page);
    await sleep(800);
    const delays = await page.evaluate(() => [...document.querySelectorAll('#list li')].map((li) => getComputedStyle(li).animationDelay));
    check('stagger 45ms per item, capped at 6 steps (270ms)', JSON.stringify(delays) === JSON.stringify(['0s', '0.045s', '0.09s', '0.135s', '0.18s', '0.225s', '0.27s', '0.27s']), delays);
    const sw = await page.evaluate(() => getComputedStyle(document.getElementById('sw'), '::after').transitionTimingFunction);
    check('switch thumb uses the spring linear() easing', sw.startsWith('linear('), sw.slice(0, 40));
    // Timing samples are taken inside the page so test-runner latency cannot skew them.
    await page.click('#open'); await page.click('#close'); await sleep(400);   // real clicks work
    const { dMid, dEnd } = await page.evaluate(() => new Promise((r) => {
      const d = document.getElementById('dlg'); d.showModal();
      setTimeout(() => { const dMid = +getComputedStyle(d).opacity;
        setTimeout(() => r({ dMid, dEnd: +getComputedStyle(d).opacity }), 400); }, 60);
    }));
    check('dialog enters from @starting-style (mid-transition at 60ms, opaque by 460ms)', dMid > 0 && dMid < 1 && dEnd === 1, { dMid, dEnd });
    const closing = await page.evaluate(() => new Promise((r) => {
      const d = document.getElementById('dlg'); d.close();
      setTimeout(() => r({ open: d.open, display: getComputedStyle(d).display, op: +getComputedStyle(d).opacity }), 40);
    }));
    check('dialog stays displayed while it fades out (allow-discrete)', !closing.open && closing.display !== 'none' && closing.op < 1, closing);
    const hOf = () => page.evaluate(() => Math.round(document.getElementById('faq').getBoundingClientRect().height));
    const h0 = await hOf();
    await page.click('summary'); await sleep(90);
    const h1 = await hOf(); await sleep(500);
    const h2 = await hOf();
    check('details opens with a height transition to auto (interpolate-size)', h0 < h1 && h1 < h2, { closed: h0, at90ms: h1, at590ms: h2 });
    await page.click('#sw'); await frames(page);
    const after = await page.evaluate(() => ({ calm: document.documentElement.classList.contains('calm'), stored: localStorage.getItem('motion-pref'),
      anim: getComputedStyle(document.querySelector('#list li')).animationName, status: document.getElementById('status').textContent }));
    check('site Calm switch: class on <html>, remembered, list swaps travel for a fade, status announced', after.calm && after.stored === 'calm' && after.anim === 'item-fade' && after.status === 'Calm mode on', after);
    await page.reload(); await frames(page);
    check('Calm survives reload', await page.evaluate(() => document.documentElement.classList.contains('calm')));
    await page.evaluate(() => localStorage.removeItem('motion-pref'));

    /* ---------------- vt/: cross-document View Transitions ---------------- */
    for (const mode of ['full', 'calm']) {
      current = `view-transitions/${mode}`;
      const ctx = await browser.newContext({ viewport: VIEW, reducedMotion: mode === 'calm' ? 'reduce' : 'no-preference' });
      const vp = await ctx.newPage();
      await vp.goto(BASE + 'vt/index.html');
      await vp.evaluate(() => sessionStorage.removeItem('vt-log'));
      await vp.click('[data-item="2"] a');
      await vp.waitForURL(/detail\.html\?item=2/); await sleep(600);
      await vp.click('#back');
      await vp.waitForURL(/index\.html/); await sleep(600);
      await vp.goBack(); await vp.waitForURL(/detail/); await sleep(600);
      const log = await vp.evaluate(() => JSON.parse(sessionStorage.getItem('vt-log') || '[]'));
      const [toDetail, toIndex, traverse] = log;
      if (mode === 'full') {
        check('index -> detail: transition ran, type forwards, hero morph group exists',
          toDetail && toDetail.vt && toDetail.types.includes('forwards') && toDetail.pseudo.includes('::view-transition-group(hero)'), toDetail);
        check('detail -> index (link): type backwards, morph back into the grid',
          toIndex && toIndex.vt && toIndex.types.includes('backwards') && toIndex.pseudo.includes('::view-transition-group(hero)'), toIndex);
        check('browser Back (traverse) also transitions', traverse && traverse.vt, traverse);
      } else {
        check('Calm: transitions still happen but only as a root crossfade (no types, no hero, no slide)',
          toDetail && toDetail.vt && toDetail.calm && toDetail.types.length === 0 && !toDetail.pseudo.some((p) => /hero|content/.test(p)), toDetail);
      }
      await ctx.close();
    }
  } catch (e) {
    check('runner error', false, String(e && e.stack || e));
  } finally {
    await browser.close();
    server.kill();
    const pass = results.filter((r) => r.ok).length;
    console.log(`\n${pass}/${results.length} checks passed`);
    fs.writeFileSync(path.join(__dirname, 'TEST-RESULTS.json'), JSON.stringify({
      date: new Date().toISOString(), chrome: chromeVersion, results }, null, 1));
    process.exit(pass === results.length ? 0 : 1);
  }
})();
