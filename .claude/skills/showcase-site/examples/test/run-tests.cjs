// Runs every copy-ready pattern in ../site in real Chrome and prints PASS/FAIL.
//   node run-tests.cjs            (env PLAYWRIGHT_CORE, CHROME_PATH optional)
// Writes results.json beside this file.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'D:/RW/v2/node_modules/playwright-core');
const { serve } = require('../tools/serve.cjs');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 4917, B = `http://127.0.0.1:${PORT}`;

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  · ' + detail : ''}`); };

(async () => {
  const server = await serve(path.join(__dirname, '../site'), PORT);
  const browser = await chromium.launch({ executablePath: CHROME });
  const version = browser.version();
  const desk = { viewport: { width: 1366, height: 768 } };

  // ---------- 404 ----------
  {
    const p = await browser.newPage(desk);
    const r = await p.goto(B + '/nowhere/deep/path');
    check('404: real 404 status at any depth', r.status() === 404, `status ${r.status()}`);
    check('404: styled page, not the host default', await p.locator('h1').innerText() === 'This page is not here.');
    check('404: offers the top tasks', await p.locator('main a').count() >= 4);
    check('404: noindex', await p.locator('meta[name=robots][content=noindex]').count() === 1);
    await p.goto(B + '/admision');
    const s = await p.locator('#suggest').isVisible() && await p.locator('#suggest-link').innerText();
    check('404: suggests nearest page for a typo (/admision)', s === 'Admissions', `suggested "${s}"`);
    await p.close();
  }

  // ---------- head: share card, icons, manifest ----------
  {
    const p = await browser.newPage(desk);
    await p.goto(B + '/');
    const og = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"]')].map(m => [m.getAttribute('property') || m.name, m.content])));
    const need = ['og:title', 'og:type', 'og:image', 'og:url'];
    check('share: the four required Open Graph properties', need.every(k => og[k]), need.filter(k => !og[k]).join(',') || 'all present');
    check('share: og:image is an absolute https URL', /^https:\/\//.test(og['og:image']));
    check('share: og:image width/height/alt + twitter large card', og['og:image:width'] === '1200' && og['og:image:height'] === '630' && og['og:image:alt'] && og['twitter:card'] === 'summary_large_image');
    const card = fs.statSync(path.join(__dirname, '../site/img/share-card.jpg')).size;
    const dims = await p.evaluate(async () => { const i = new Image(); i.src = '/img/share-card.jpg'; await i.decode(); return [i.naturalWidth, i.naturalHeight]; });
    check('share: card file is 1200x630 and under 300 KB', dims[0] === 1200 && dims[1] === 630 && card < 300 * 1024, `${dims.join('x')} ${Math.round(card / 1024)} KB`);
    const icons = await p.evaluate(() => [...document.querySelectorAll('link[rel~=icon],link[rel=apple-touch-icon],link[rel=manifest]')].map(l => l.href));
    const st = [];
    for (const u of icons) st.push((await p.request.get(u)).status());
    check('icons: every icon link and the manifest resolve', st.length === 4 && st.every(s => s === 200), st.join(','));
    const man = await (await p.request.get(B + '/manifest.webmanifest')).json();
    const ms = [];
    for (const i of man.icons) ms.push((await p.request.get(B + i.src)).status());
    const ld = await p.evaluate(() => { try { return JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent); } catch (e) { return null; } });
    check('structured data: JSON-LD parses and is a School with address and phone', ld && ld['@type'] === 'School' && ld.address && ld.telephone);
    check('icons: manifest icons resolve', ms.every(s => s === 200), ms.join(','));
    await p.close();
  }

  // ---------- first paint: LCP is the hero, fetched first, not lazy ----------
  {
    const p = await browser.newPage(desk);
    await p.goto(B + '/', { waitUntil: 'load' });
    // LCP can report the heading first and the image later: collect for a moment, keep the last.
    const lcp = await p.evaluate(() => new Promise(r => { let e; new PerformanceObserver(l => { e = l.getEntries().at(-1); }).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => r({ t: Math.round(e.startTime), tag: e.element && e.element.tagName, fp: e.element && e.element.getAttribute('fetchpriority'), lazy: e.element && e.element.loading }), 800); }));
    check('first paint: LCP element is the hero <img> with fetchpriority=high, not lazy', lcp.tag === 'IMG' && lcp.fp === 'high' && lcp.lazy !== 'lazy', `LCP ${lcp.t} ms (local)`);
    const cls = await p.evaluate(() => new Promise(r => { let s = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) s += e.value; }).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => r(s), 300); }));
    check('first paint: no layout shift (img has width/height)', cls < 0.01, `CLS ${cls.toFixed(3)}`);
    await p.close();
  }

  // ---------- focus: visible, never under the sticky header (WCAG 2.4.7, 2.4.11) ----------
  async function focusWalk(p) {
    const hidden = [];
    // "Covered" = whatever is painted on top at the element's centre is not the element itself
    // (or it is off-screen). This is what a sighted keyboard user actually sees.
    const probe = () => p.evaluate(() => {
      const el = document.activeElement, r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const top = cy >= 0 && cy <= innerHeight ? document.elementFromPoint(cx, cy) : null;
      const covered = !top || !(top === el || el.contains(top));
      return { txt: (el.textContent || '').trim().slice(0, 30), covered, outline: getComputedStyle(el).outlineWidth };
    });
    const seen = [];
    const isBody = () => p.evaluate(() => document.activeElement === document.body);
    for (const k of [...Array(24).fill('Tab'), ...Array(24).fill('Shift+Tab')]) {
      await p.keyboard.press(k);
      if (await isBody()) continue;               // focus wrapped out to the browser UI
      const s = await probe(); seen.push(s); if (s.covered) hidden.push(s.txt);
    }
    return { hidden, seen };
  }
  // The real failure: a link already sitting UNDER the sticky header receives focus. The browser
  // thinks it is "in view" and does not scroll, unless scroll-padding tells it the header is there.
  async function underHeader(p) {
    return p.evaluate(async () => {
      const links = [...document.querySelectorAll('#many .cols a')];
      const target = links[4], prev = links[3];
      const hb = document.querySelector('.site-header').getBoundingClientRect().bottom;
      scrollTo(0, scrollY + target.getBoundingClientRect().top - (hb - 30)); // park it behind the header
      prev.focus({ preventScroll: true });
      await new Promise(r => requestAnimationFrame(r));
      return true;
    }).then(async () => {
      await p.keyboard.press('Tab');
      await p.waitForTimeout(100);
      return p.evaluate(() => {
        const el = document.activeElement, r = el.getBoundingClientRect();
        const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { txt: el.textContent, covered: !(t === el || el.contains(t)) };
      });
    });
  }
  async function fragment(p) {
    await p.evaluate(() => { location.hash = ''; scrollTo(0, 0); });
    await p.evaluate(() => { location.hash = '#many'; });
    await p.waitForTimeout(150);
    return p.evaluate(() => {
      const h = document.querySelector('#many h2').getBoundingClientRect();
      const hb = document.querySelector('.site-header').getBoundingClientRect().bottom;
      return { clear: h.top >= hb, gap: Math.round(h.top - hb) };
    });
  }
  {
    const p = await browser.newPage(desk);
    await p.goto(B + '/');
    const a = await focusWalk(p);
    check('focus: Tab/Shift+Tab through the page, every stop visible', a.hidden.length === 0, a.hidden.join(' | ') || `${a.seen.length} stops checked`);
    check('focus: keyboard focus ring is 3px', a.seen.every(s => s.outline === '3px'));
    const u = await underHeader(p);
    check('focus: link parked under the sticky header is scrolled clear when focused', !u.covered, `"${u.txt}" covered=${u.covered}`);
    const f = await fragment(p);
    check('focus: #fragment jump lands below the sticky header', f.clear, `gap ${f.gap}px`);
    // Control: the same two checks without scroll-padding fail, proving the rule does the work.
    await p.goto(B + '/');
    await p.addStyleTag({ content: 'html{scroll-padding:0 !important}' });
    const u2 = await underHeader(p), f2 = await fragment(p);
    check('focus (control): without scroll-padding both failures reproduce', u2.covered && !f2.clear, `under-header covered=${u2.covered}, fragment gap ${f2.gap}px`);
    // Mouse click on a button gives no ring.
    await p.goto(B + '/');
    await p.click('.sound-toggle');
    const ow = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    check('focus: mouse click shows no ring (focus-visible only)', ow === 'none', ow);
    await p.close();
  }

  // ---------- cursor + hover gating ----------
  {
    const p = await browser.newPage(desk);
    await p.goto(B + '/');
    const c = await p.evaluate(() => ({
      link: getComputedStyle(document.querySelector('nav a')).cursor,
      btn: getComputedStyle(document.querySelector('.sound-toggle')).cursor,
      dis: getComputedStyle(document.querySelector('button:disabled')).cursor,
      hover: matchMedia('(hover: hover) and (pointer: fine)').matches,
    }));
    check('cursor: links and buttons pointer, disabled not-allowed', c.link === 'pointer' && c.btn === 'pointer' && c.dis === 'not-allowed', JSON.stringify({ link: c.link, btn: c.btn, dis: c.dis }));
    check('hover: desktop matches (hover:hover) and (pointer:fine)', c.hover);
    await p.close();
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const m = await ctx.newPage();
    await m.goto(B + '/');
    check('hover: phone does not match, so no sticky tap-hover', !(await m.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)));
    await ctx.close();
  }

  // ---------- sound off by default, nothing downloaded until asked ----------
  {
    const p = await browser.newPage(desk);
    const reqs = [];
    p.on('request', r => reqs.push(r.url()));
    await p.goto(B + '/', { waitUntil: 'networkidle' });
    check('sound: audio file NOT requested on load', !reqs.some(u => u.endsWith('.mp3')));
    check('sound: button starts aria-pressed=false', await p.getAttribute('.sound-toggle', 'aria-pressed') === 'false');
    await p.click('.sound-toggle');
    await p.waitForTimeout(400);
    check('sound: first press requests audio and sets aria-pressed=true', reqs.some(u => u.endsWith('.mp3')) && await p.getAttribute('.sound-toggle', 'aria-pressed') === 'true');
    await p.click('.sound-toggle');
    check('sound: second press turns it off', await p.getAttribute('.sound-toggle', 'aria-pressed') === 'false' && await p.evaluate(() => document.querySelector('.sound-toggle').textContent) === 'Sound off');
    await p.close();
  }

  // ---------- print ----------
  {
    const p = await browser.newPage(desk);
    await p.goto(B + '/');
    await p.emulateMedia({ media: 'print' });
    const pr = await p.evaluate(() => ({
      nav: getComputedStyle(document.querySelector('.site-header nav')).display,
      qa: getComputedStyle(document.querySelector('.quick-actions')).display,
      only: getComputedStyle(document.querySelector('.print-only')).display,
      after: getComputedStyle(document.querySelector('a[href^="tel:"]'), '::after').content,
    }));
    check('print: nav and quick actions hidden, print-only note shown', pr.nav === 'none' && pr.qa === 'none' && pr.only === 'block');
    check('print: phone link prints its number', /tel:/.test(pr.after), pr.after);
    const pdf = await p.pdf({ format: 'A4' });
    check('print: page renders to PDF', pdf.length > 1000, `${Math.round(pdf.length / 1024)} KB`);
    await p.close();
  }

  // ---------- view transitions: on normally, off for reduced motion ----------
  for (const rm of ['no-preference', 'reduce']) {
    const ctx = await browser.newContext({ ...desk, reducedMotion: rm });
    const p = await ctx.newPage();
    await p.goto(B + '/');
    await Promise.all([p.waitForURL('**/next.html'), p.click('.hero .btn.primary')]);
    await p.waitForTimeout(400);
    const vt = await p.evaluate(() => window.__vt);
    check(`view transition: ${rm === 'reduce' ? 'skipped under reduced motion' : 'runs on same-origin navigation'}`, rm === 'reduce' ? vt === false : vt === true, `pagereveal.viewTransition=${vt}`);
    await ctx.close();
  }

  // ---------- speculation rules ----------
  {
    // Chrome refuses to prerender while DevTools/automation is attached
    // (status "PrerenderingDisabledByDevTools"), so we read Chrome's own preload log over CDP:
    // the rule must fire on hover and the page must be prefetched. Confirm real activation by hand
    // in normal Chrome: DevTools > Application > Speculative loads.
    const ctx = await browser.newContext(desk);
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Preload.enable');
    const pre = [], fetches = [];
    cdp.on('Preload.prerenderStatusUpdated', e => pre.push(e));
    cdp.on('Preload.prefetchStatusUpdated', e => fetches.push(e));
    await p.goto(B + '/', { waitUntil: 'networkidle' });
    check('speculation rules: supported by this Chrome', await p.evaluate(() => HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')));
    const before = pre.length;
    await p.hover('.hero .btn.primary');
    await p.waitForTimeout(1500);
    const tried = pre.slice(before).filter(e => e.key.url.endsWith('/next.html'));
    const ready = fetches.some(e => e.key.url.endsWith('/next.html') && e.status === 'Ready');
    check('speculation rules: hovering a link triggers a prerender attempt + prefetch', tried.length > 0 && ready,
      `prerender: ${tried.map(e => e.prerenderStatus || e.status).join(',')}; prefetch ready: ${ready}`);
    await ctx.close();
  }

  // ---------- case-study layer ----------
  {
    const ctx = await browser.newContext(desk);
    const p = await ctx.newPage();
    const reqs = [];
    p.on('request', r => reqs.push(r.url()));
    await p.goto(B + '/', { waitUntil: 'networkidle' });
    check('case: normal visit downloads nothing from /case/', !reqs.some(u => u.includes('/case/')));
    check('case: normal visit has no pins', await p.locator('.case-pin').count() === 0);
    await p.goto(B + '/?case=1', { waitUntil: 'networkidle' });
    await p.waitForSelector('.case-pin');
    const n = await p.locator('.case-pin').count();
    check('case: ?case=1 adds one pin per note for this page', n === 4, `${n} pins`);
    const labels = await p.$$eval('.case-pin', ps => ps.every(x => /^Case note \d+: ./.test(x.getAttribute('aria-label'))));
    check('case: every pin has an accessible name', labels);
    await p.click('.case-pin >> nth=0');
    check('case: pin opens its note (popover)', await p.evaluate(() => document.querySelector('#case-note-1').matches(':popover-open')));
    await p.keyboard.press('Escape');
    check('case: Escape closes the note', !(await p.evaluate(() => document.querySelector('#case-note-1').matches(':popover-open'))));
    await p.waitForTimeout(1700);
    const lcp = await p.locator('[data-m=lcp]').innerText();
    const weight = await p.locator('[data-m=weight]').innerText();
    check('case: panel shows measured numbers', /\d+ ms/.test(lcp) && /\d+ KB/.test(weight), `LCP ${lcp}, weight ${weight}`);
    await p.click('.case-panel summary');
    const blocked = await p.$$eval('.case-pin', ps => ps.filter(x => {
      const r = x.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return false;      // off-screen pins are reached by scrolling
      const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return t !== x;
    }).map(x => x.textContent));
    check('case: with the panel collapsed, no on-screen pin is covered', blocked.length === 0, blocked.length ? 'covered: ' + blocked.join(',') : '');
    check('case: canonical still points at the clean URL', await p.getAttribute('link[rel=canonical]', 'href') === 'https://example-school.test/');
    await p.goto(B + '/next.html', { waitUntil: 'networkidle' });
    await p.waitForSelector('.case-pin');
    check('case: stays on across pages in this tab', await p.locator('.case-pin').count() === 2);
    await p.click('.case-exit');
    await p.waitForLoadState('networkidle');
    check('case: Exit turns it off', await p.locator('.case-pin').count() === 0 && !(await p.evaluate(() => sessionStorage.getItem('case'))));
    await p.screenshot({ path: path.join(__dirname, 'case-off.png') });
    await p.goto(B + '/?case=1', { waitUntil: 'networkidle' });
    await p.waitForTimeout(1700);
    await p.click('.case-pin >> nth=0');
    await p.screenshot({ path: path.join(__dirname, 'case-on.png') });
    await ctx.close();
  }

  {
    // If the /case/ folder is deleted before launch, case links must fail silently.
    const p = await browser.newPage(desk);
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.route('**/case/**', r => r.fulfill({ status: 404, body: 'gone' }));
    await p.goto(B + '/?case=1', { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    check('case: with /case/ removed, ?case=1 fails silently (no page error)', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  await browser.close();
  server.close();
  const pass = results.filter(r => r.ok).length;
  console.log(`\n${pass}/${results.length} passed · Chrome ${version} · ${new Date().toISOString()}`);
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify({ chrome: version, date: new Date().toISOString(), pass, total: results.length, results }, null, 2));
  process.exit(pass === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
