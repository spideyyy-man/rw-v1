// case.js: the "how it was made" layer. Loaded ONLY when the page was opened with
// ?case=1 (see the 8-line loader in each page's <head>). Real visitors never load it.
// It adds numbered pins beside annotated elements, a note in a popover for each,
// and a panel with numbers MEASURED in this browser right now (not claimed).
// Notes live in case-notes.json, keyed by CSS selector, so the site's own markup stays clean.

const here = location.pathname.replace(/index\.html$/, '');
const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./case.css', import.meta.url);
document.head.append(css);

const data = await (await fetch(new URL('./case-notes.json', import.meta.url))).json();
const notes = data.notes
  .filter(n => n.page === '*' || n.page === here)
  .map(n => ({ ...n, el: document.querySelector(n.selector) }))
  .filter(n => n.el);

const layer = document.createElement('div');
layer.className = 'case-layer';
document.body.append(layer);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

notes.forEach((n, i) => {
  const id = `case-note-${i + 1}`;
  n.el.classList.add('case-target');
  const pin = document.createElement('button');
  pin.type = 'button';
  pin.className = 'case-pin';
  pin.textContent = i + 1;
  pin.setAttribute('popovertarget', id);
  pin.setAttribute('aria-label', `Case note ${i + 1}: ${n.title}`);
  const pop = document.createElement('div');
  pop.id = id;
  pop.popover = 'auto';
  pop.className = 'case-note';
  pop.setAttribute('role', 'note');
  pop.innerHTML = `<p class="case-kind">${esc(n.kind)}</p><h2>${esc(n.title)}</h2><p>${esc(n.body)}</p>`;
  pop.addEventListener('toggle', e => {
    if (e.newState !== 'open') return;
    const r = pin.getBoundingClientRect();
    const w = Math.min(320, innerWidth - 24);
    pop.style.width = w + 'px';
    pop.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px';
    pop.style.top = Math.min(r.bottom + 8, innerHeight - pop.offsetHeight - 12) + 'px';
  });
  layer.append(pin, pop);
  n.pin = pin;
});

function place() {
  for (const n of notes) {
    const r = n.el.getBoundingClientRect();
    const fixed = getComputedStyle(n.el).position === 'fixed';
    n.pin.style.position = fixed ? 'fixed' : 'absolute';
    n.pin.style.left = Math.max(4, r.left - 14) + (fixed ? 0 : scrollX) + 'px';
    n.pin.style.top = Math.max(4, r.top - 14) + (fixed ? 0 : scrollY) + 'px';
  }
}
place();
addEventListener('resize', place);
new ResizeObserver(place).observe(document.body);

// Live numbers. Honest labels: this browser, this load, this connection.
const m = { lcp: null, cls: 0 };
try {
  new PerformanceObserver(l => { const e = l.getEntries().at(-1); if (e) m.lcp = e.startTime; })
    .observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) m.cls += e.value; })
    .observe({ type: 'layout-shift', buffered: true });
} catch (_) { /* browsers without these entry types just show "n/a" */ }

const panel = document.createElement('aside');
panel.className = 'case-panel';
panel.setAttribute('aria-label', 'Case study');
document.body.append(panel);

function kb(bytes) { return Math.round(bytes / 1024) + ' KB'; }
function render() {
  const res = performance.getEntriesByType('resource')
    .filter(r => !r.name.includes('/case/'));               // do not count the case layer itself
  const nav = performance.getEntriesByType('navigation')[0];
  const total = res.reduce((s, r) => s + (r.transferSize || 0), 0) + (nav ? nav.transferSize || 0 : 0);
  const js = res.filter(r => r.initiatorType === 'script' || /\.m?js(\?|$)/.test(r.name))
    .reduce((s, r) => s + (r.transferSize || 0), 0);
  // A collapsible <details>, so the panel never hides the page or a pin for long.
  const open = panel.querySelector('details') ? panel.querySelector('details').open : true;
  panel.innerHTML = `
    <details ${open ? 'open' : ''}>
      <summary class="case-title">${esc(data.title)}</summary>
      <dl>
        <div><dt>Largest paint</dt><dd data-m="lcp">${m.lcp == null ? 'n/a' : Math.round(m.lcp) + ' ms'}</dd></div>
        <div><dt>Layout shift</dt><dd data-m="cls">${m.cls.toFixed(3)}</dd></div>
        <div><dt>Page weight</dt><dd data-m="weight">${kb(total)}</dd></div>
        <div><dt>Script</dt><dd data-m="js">${kb(js)}</dd></div>
      </dl>
      <p class="case-small">Measured now, in this browser. ${notes.length} notes on this page.</p>
      <p class="case-small">${esc(data.credit)}</p>
    </details>
    <a class="case-exit" href="?case=0">Exit case study</a>`;
}
render();
addEventListener('load', () => setTimeout(render, 300));
setTimeout(render, 1500);

window.__case = { notes: notes.length, metrics: m };
