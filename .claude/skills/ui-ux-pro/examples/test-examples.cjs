#!/usr/bin/env node
// Behaviour tests for the three example pages, in real Chrome via playwright-core.
// Run:  node test-examples.cjs            (writes shots/ and prints PASS/FAIL per check)
// Needs: playwright-core (see ../scripts/pw.cjs for how it is found) and Chrome.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { launch } = require('../scripts/pw.cjs');
const ROOT = __dirname, SHOTS = path.join(ROOT, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

// Tiny static server (the pages use sessionStorage and fetch, which want http:, not file:)
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});

let pass = 0, fail = 0;
const results = [];
function check(name, ok, detail = '') {
  ok ? pass++ : fail++;
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  · ' + detail : ''}`);
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = `http://127.0.0.1:${server.address().port}/`;
  const browser = await launch();
  const errors = [];
  const newPage = async (w, h, extra = {}) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 900 }, extra));
    // Never hit the real WhatsApp: answer wa.me with a stub page so the popup URL can be read.
    await ctx.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>wa stub</title>' }));
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    return p;
  };

  // ---------------- chrome.html ----------------
  {
    const p = await newPage(360, 740);
    await p.goto(BASE + 'chrome.html');
    await p.screenshot({ path: path.join(SHOTS, 'chrome-360.png') });
    const btn = p.locator('.menu-btn');
    await btn.click();
    check('menu: button sets aria-expanded=true and shows menu', (await btn.getAttribute('aria-expanded')) === 'true' && await p.locator('#menu').isVisible());
    await p.screenshot({ path: path.join(SHOTS, 'chrome-360-menu.png') });
    await p.keyboard.press('Escape');
    const focusedIsBtn = await p.evaluate(() => document.activeElement.classList.contains('menu-btn'));
    check('menu: Escape closes and returns focus to the button', (await btn.getAttribute('aria-expanded')) === 'false' && focusedIsBtn);

    // action bar sizes
    const bar = await p.$$eval('.actions a', as => as.map(a => { const r = a.getBoundingClientRect(); return { t: a.textContent.trim(), w: r.width, h: r.height }; }));
    check('action bar: 4 labelled actions, each >= 48px tall and >= 44px wide', bar.length === 4 && bar.every(b => b.h >= 48 && b.w >= 44 && b.t), bar.map(b => `${b.t} ${Math.round(b.w)}x${Math.round(b.h)}`).join(', '));
    const hrefs = await p.$$eval('a[href^="tel:"], a[href*="wa.me/"]', as => as.map(a => a.getAttribute('href')));
    check('links: tel: uses +countrycode, wa.me uses digits only', hrefs.every(h => /^tel:\+\d{8,15}$/.test(h) || /^https:\/\/wa\.me\/\d{8,15}(\?text=[^ ]*)?$/.test(h)), hrefs.length + ' links');

    // header partial persistence (blur first: a header holding focus must never hide, by design)
    await p.evaluate(() => document.activeElement.blur());
    await p.mouse.move(180, 400);
    for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 200); await p.waitForTimeout(60); }
    await p.waitForTimeout(400);
    const hidden = await p.$eval('#hdr', h => h.getBoundingClientRect().bottom <= 1);
    await p.mouse.wheel(0, -60); await p.waitForTimeout(450);
    const back = await p.$eval('#hdr', h => h.getBoundingClientRect().top >= -1);
    check('header: hides on scroll down, returns on a small scroll up', hidden && back);

    // Focus Not Obscured (2.4.11): tab through everything, measure overlap with header + bar
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(100);
    await p.focus('body');
    const n = await p.$$eval('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])', els => els.filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').length);
    let fully = 0, partly = 0; const bad = [];
    for (let i = 0; i < n + 2; i++) {
      await p.keyboard.press('Tab'); await p.waitForTimeout(120);
      const r = await p.evaluate(() => {
        // Sample a 5x5 grid inside the focused element; a point counts as hidden when the
        // topmost element there belongs to the sticky header or action bar (z-order aware).
        const el = document.activeElement; if (!el || el === document.body) return null;
        if (el.closest('#hdr, .actions')) return { self: true };
        const a = el.getBoundingClientRect(); let hid = 0, tot = 0;
        for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
          const x = a.left + a.width * (i + .5) / 5, y = a.top + a.height * (j + .5) / 5; tot++;
          if (y < 0 || y > innerHeight || x < 0 || x > innerWidth) { hid++; continue; }
          const top = document.elementFromPoint(x, y);
          if (top && !el.contains(top) && top.closest('#hdr, .actions')) hid++;
        }
        return { label: (el.textContent || el.id || el.tagName).trim().slice(0, 30), frac: hid / tot };
      });
      if (!r || r.self) continue;
      if (r.frac >= 0.999) { fully++; bad.push(r.label); } else if (r.frac > 0) partly++;
    }
    check('focus not obscured: no focused item fully hidden by sticky header or bar', fully === 0, `fully hidden ${fully}${bad.length ? ' (' + bad.join(', ') + ')' : ''}, partly ${partly}`);

    // keyboard covers bar: bar hides while a text field is focused
    await p.focus('#q');
    check('action bar: hidden while a text field has focus', !(await p.locator('.actions').isVisible()));
    await p.screenshot({ path: path.join(SHOTS, 'chrome-360-typing.png') });
    await p.close();

    const d = await newPage(1366, 768);
    await d.goto(BASE + 'chrome.html');
    check('desktop: nav links visible, menu button and action bar hidden', await d.locator('.nav').isVisible() && !(await d.locator('.menu-btn').isVisible()) && !(await d.locator('.actions').isVisible()));
    await d.screenshot({ path: path.join(SHOTS, 'chrome-1366.png') });
    await d.close();

    const n320 = await newPage(320, 640);
    await n320.goto(BASE + 'chrome.html');
    const ov = await n320.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check('reflow: no horizontal scroll at 320px (1.4.10)', ov <= 0, `overflow ${ov}px`);
    await n320.close();

    const rm = await newPage(360, 740, { reducedMotion: 'reduce' });
    await rm.goto(BASE + 'chrome.html');
    const dur = await rm.$eval('#hdr', h => parseFloat(getComputedStyle(h).transitionDuration) * 1000);
    check('reduced motion: header transition collapses to ~1ms', dur <= 1, dur + 'ms');
    await rm.close();
  }

  // ---------------- enquiry-form.html ----------------
  {
    const p = await newPage(360, 740);
    await p.goto(BASE + 'enquiry-form.html');
    await p.evaluate(() => sessionStorage.clear());
    await p.screenshot({ path: path.join(SHOTS, 'form-360.png'), fullPage: true });
    const attrs = await p.evaluate(() => ({
      name: document.getElementById('name').autocomplete, phone: document.getElementById('phone').autocomplete,
      phoneType: document.getElementById('phone').type, dobIm: document.getElementById('dob-d').inputMode,
      dobAc: document.getElementById('dob-d').getAttribute('autocomplete'),
      minFont: Math.min(...[...document.querySelectorAll('input:not([type=radio]), select')].map(i => parseFloat(getComputedStyle(i).fontSize))),
      minH: Math.min(...[...document.querySelectorAll('input:not([type=radio]), select, button, .radio')].filter(e => e.offsetParent).map(i => i.getBoundingClientRect().height)),
    }));
    check('fields: autocomplete name / tel-national, type=tel, numeric date boxes not bday', attrs.name === 'name' && attrs.phone === 'tel-national' && attrs.phoneType === 'tel' && attrs.dobIm === 'numeric' && attrs.dobAc === 'off');
    check('fields: font-size >= 16px (no iOS focus zoom) and controls >= 48px tall', attrs.minFont >= 16 && attrs.minH >= 48, `min font ${attrs.minFont}px, min height ${Math.round(attrs.minH)}px`);

    await p.click('#send');
    const s1 = await p.evaluate(() => ({
      shown: !document.getElementById('summary').hidden, focused: document.activeElement.id,
      title: document.title, items: [...document.querySelectorAll('#summary-list a')].map(a => a.textContent),
      inv: [...document.querySelectorAll('[aria-invalid=true]')].map(e => e.id)
    }));
    check('submit empty: error summary shown and focused, title starts "Error:"', s1.shown && s1.focused === 'summary' && s1.title.startsWith('Error:'));
    check('submit empty: only required fields flagged (name, phone), optional date left alone', s1.items.length === 2 && s1.inv.join() === 'name,phone', s1.items.join(' | '));
    await p.screenshot({ path: path.join(SHOTS, 'form-360-errors.png') });
    await p.click('#summary-list a >> nth=1');
    check('summary link moves focus into the field', (await p.evaluate(() => document.activeElement.id)) === 'phone');
    const desc = await p.getAttribute('#phone', 'aria-describedby');
    check('field error is programmatically tied to the input (aria-describedby)', desc.includes('phone-err') && (await p.textContent('#phone-err')).length > 5);

    await p.fill('#phone', '12345'); await p.press('#phone', 'Tab');
    const e1 = await p.textContent('#phone-err');
    await p.fill('#phone', '+91 98765-43210');
    const cleared = await p.evaluate(() => document.getElementById('phone-err').hidden && !document.getElementById('phone').hasAttribute('aria-invalid'));
    check('inline: wrong number flagged on blur, error clears while typing the fix', /10-digit/.test(e1) && cleared, e1);
    for (const v of ['098765 43210', '9876543210', '919876543210']) {
      await p.fill('#phone', v); await p.press('#phone', 'Tab');
    }
    check('phone: accepts +91 / 0 / spaces / dashes (Postel)', await p.evaluate(() => document.getElementById('phone-err').hidden));

    await p.fill('#dob-d', '31'); await p.fill('#dob-m', '2'); await p.fill('#dob-y', '2020'); await p.press('#dob-y', 'Tab');
    const d1 = await p.textContent('#dob-err');
    await p.fill('#dob-d', '14'); await p.fill('#dob-m', '6'); await p.fill('#dob-y', String(new Date().getFullYear() + 1)); await p.press('#dob-y', 'Tab');
    const d2 = await p.textContent('#dob-err');
    check('date: impossible and future dates get specific messages', /real date/.test(d1) && /past/.test(d2), `${d1} | ${d2}`);
    await p.fill('#dob-y', '2021'); await p.press('#dob-y', 'Tab');

    await p.fill('#name', 'Test Parent');
    await p.reload();
    check('draft: typed values survive a reload (sessionStorage, this tab only)', (await p.inputValue('#name')) === 'Test Parent' && (await p.inputValue('#dob-y')) === '2021');

    await p.selectOption('#cls', 'UKG');
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('#send')]);
    await pop.waitForLoadState('domcontentloaded'); const url = pop.url(); await pop.close();
    const text = decodeURIComponent((url.split('?text=')[1] || '').replace(/\+/g, ' '));
    const done = await p.evaluate(() => ({ shown: !document.getElementById('done').hidden, focused: document.activeElement.id, href: document.getElementById('done-link').href }));
    check('valid submit: opens wa.me with encoded, readable message', /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(url) && /Name: Test Parent/.test(text) && /Mobile: 98765 43210/.test(text) && /14 June 2021/.test(text) && /Class: UKG/.test(text), JSON.stringify(text));
    check('valid submit: confirmation shown and focused, with fallback link', done.shown && done.focused === 'done' && done.href.includes('wa.me/919876543210'));
    await p.screenshot({ path: path.join(SHOTS, 'form-360-done.png') });

    // Tamil reply + redundant entry from the class finder
    await p.goto(BASE + 'enquiry-form.html?dob=2020-03-09');
    check('redundant entry: ?dob= from the class finder pre-fills the date', (await p.inputValue('#dob-d')) === '9' && (await p.inputValue('#dob-m')) === '3' && (await p.inputValue('#dob-y')) === '2020');
    await p.fill('#name', 'பெற்றோர்'); await p.fill('#phone', '9876543210'); await p.check('[name=lang][value=ta]');
    const [pop2] = await Promise.all([p.waitForEvent('popup'), p.click('#send')]);
    await pop2.waitForLoadState('domcontentloaded');
    const t2 = decodeURIComponent(pop2.url().split('?text=')[1] || ''); await pop2.close();
    check('Tamil reply: message is written in Tamil', /வணக்கம்/.test(t2) && /மார்ச்/.test(t2));

    // Endpoint mode: failure keeps data and offers a call; success confirms
    await p.goto(BASE + 'enquiry-form.html');
    await p.evaluate(() => { sessionStorage.clear(); document.getElementById('enq').dataset.endpoint = '/api/enquiry'; });
    let status = 500; const errBefore = errors.length;
    await p.route('**/api/enquiry', r => r.fulfill({ status, contentType: 'application/json', body: '{}' }));
    await p.fill('#name', 'A Parent'); await p.fill('#phone', '9876543210');
    await p.click('#send'); await p.waitForTimeout(200);
    const f1 = await p.evaluate(() => ({ summary: !document.getElementById('summary').hidden, kept: document.getElementById('name').value, busy: document.getElementById('send').getAttribute('aria-busy') }));
    check('POST failure: says so, keeps typed data, offers a call, button not stuck busy', f1.summary && f1.kept === 'A Parent' && f1.busy === null && /call the office/i.test(await p.textContent('#summary')));
    status = 200;
    await p.click('#send'); await p.waitForTimeout(200);
    check('POST success: confirmation shown and focused', await p.evaluate(() => !document.getElementById('done').hidden && document.activeElement.id === 'done'));
    // the deliberate 500 logs one console error; drop only that one
    for (let i = errors.length - 1; i >= errBefore; i--) if (/status of 500/.test(errors[i])) errors.splice(i, 1);
    await p.close();
  }

  // ---------------- type-and-colour.html ----------------
  {
    const p = await newPage(390, 844);
    await p.goto(BASE + 'type-and-colour.html');
    await p.waitForTimeout(300);
    const pairs = await p.evaluate(() => window.PAIR_RESULTS);
    check('colour: every declared token pair meets WCAG AA', pairs.every(x => x.ok), pairs.map(x => `${x.pair} ${x.ratio}`).join('; '));
    const ty = await p.evaluate(() => {
      const g = s => getComputedStyle(document.querySelector(s));
      const ta = document.querySelector('#spec-ta p:nth-of-type(4)'), en = document.querySelector('#spec-en p:nth-of-type(4)');
      const lh = el => parseFloat(getComputedStyle(el).lineHeight) / parseFloat(getComputedStyle(el).fontSize);
      return { lhTa: lh(ta), lhEn: lh(en), ttTa: g('#spec-ta .eyebrow').textTransform, lsTa: g('#spec-ta .eyebrow').letterSpacing,
               ttEn: g('#spec-en .eyebrow').textTransform, smallTa: parseFloat(g('#spec-ta .k').fontSize), fontTa: g('#spec-ta').fontFamily };
    });
    check('Tamil: line-height >= 1.7, no capitals, no tracking, small text >= 15px', ty.lhTa >= 1.7 && ty.ttTa === 'none' && (ty.lsTa === 'normal' || parseFloat(ty.lsTa) === 0) && ty.smallTa >= 15 && ty.ttEn === 'uppercase', `lh ta ${ty.lhTa.toFixed(2)} / en ${ty.lhEn.toFixed(2)}, small ta ${ty.smallTa}px`);
    // Which font really rendered the Tamil (CDP)?
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument');
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#spec-ta p:nth-of-type(4)' });
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    check('Tamil: a real Tamil font rendered the glyphs (no tofu)', fonts.some(f => /tamil|nirmala|latha|hind|noto/i.test(f.familyName)), fonts.map(f => `${f.familyName}×${f.glyphCount}`).join(', '));
    await p.screenshot({ path: path.join(SHOTS, 'type-390.png'), fullPage: true });
    await p.close();

    const q = await newPage(320, 640);
    await q.goto(BASE + 'type-and-colour.html');
    const b = await q.$$eval('.btnrow .btn', bs => bs.map(x => ({ t: x.textContent, over: x.scrollWidth - x.clientWidth, h: x.getBoundingClientRect().height })));
    check('buttons: Tamil and English labels wrap, never overflow, at 320px', b.every(x => x.over <= 0 && x.h >= 48), b.map(x => `${x.t.slice(0, 12)} h${Math.round(x.h)}`).join(', '));
    const ov = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check('reflow: type page has no horizontal scroll at 320px', ov <= 0, `overflow ${ov}px`);
    await q.screenshot({ path: path.join(SHOTS, 'type-320.png'), fullPage: true });
    await q.close();
  }

  check('no console errors or page errors on any example', errors.length === 0, errors.slice(0, 3).join(' | '));
  await browser.close(); server.close();
  fs.writeFileSync(path.join(SHOTS, 'results.json'), JSON.stringify({ when: new Date().toISOString(), pass, fail, results }, null, 2));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
})().catch(e => { console.error(e); server.close(); process.exit(2); });
