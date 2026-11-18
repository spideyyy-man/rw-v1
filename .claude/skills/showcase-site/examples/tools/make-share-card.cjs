// Render a 1200x630 social share card (og:image) from a real still + real text,
// and keep it under a byte budget (WhatsApp drops previews over ~300 KB).
//   node make-share-card.cjs --img <still.jpg|webp> --title "School name" --line "Town · LKG to Class X" \
//        --out share-card.jpg [--max 300] [--ink "#12182b"] [--paper "#faf9f5"] [--font "Fraunces"]
// Pick a still with NO child's face in it: the card travels to people the school never chose.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'D:/RW/v2/node_modules/playwright-core');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const img = arg('img'), out = arg('out', 'share-card.jpg');
const title = arg('title', 'Client name'), line = arg('line', '');
const maxKB = +arg('max', 300), ink = arg('ink', '#12182b'), paper = arg('paper', '#faf9f5');
const font = arg('font', 'Georgia');
if (!img) { console.error('need --img'); process.exit(1); }
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

(async () => {
  const b64 = fs.readFileSync(img).toString('base64');
  const mime = /\.webp$/i.test(img) ? 'image/webp' : /\.png$/i.test(img) ? 'image/png' : 'image/jpeg';
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  // Layout: picture on the left 62%, a solid text band on the right. Text never sits on the
  // picture, so it stays readable at the tiny size WhatsApp shows (about 300 px wide).
  await page.setContent(`<html><body style="margin:0">
    <div style="width:1200px;height:630px;display:grid;grid-template-columns:744px minmax(0,1fr);background:${paper}">
      <div style="background:url(data:${mime};base64,${b64}) center/cover"></div>
      <div style="padding:56px 48px;display:flex;flex-direction:column;justify-content:flex-end;gap:18px;color:${ink}">
        <div id="t" style="font:700 56px/1.05 ${font},serif;text-wrap:balance">${esc(title)}</div>
        <div style="font:500 26px/1.3 system-ui,sans-serif;opacity:.85">${esc(line)}</div>
      </div>
    </div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  // Shrink the title until its longest word fits the band (long names like "Matriculation").
  const size = await page.evaluate(() => {
    const t = document.getElementById('t');
    let s = 56;
    while (s > 30 && t.scrollWidth > t.clientWidth) { s -= 2; t.style.fontSize = s + 'px'; }
    return s;
  });
  if (size <= 30) console.warn('title still too long at 30px: shorten it');
  let q = 88, bytes;
  for (; q >= 50; q -= 6) {
    await page.screenshot({ path: out, type: 'jpeg', quality: q });
    bytes = fs.statSync(out).size;
    if (bytes <= maxKB * 1024) break;
  }
  await browser.close();
  const ok = bytes <= maxKB * 1024;
  console.log(`${path.resolve(out)}  1200x630  quality ${q}  ${Math.round(bytes / 1024)} KB  ${ok ? 'OK' : 'OVER BUDGET'}`);
  process.exit(ok ? 0 : 2);
})();
