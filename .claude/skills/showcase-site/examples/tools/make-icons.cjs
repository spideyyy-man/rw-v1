// Make the full favicon set from one SVG mark, with Chrome (playwright-core) and ffmpeg.
//   node make-icons.cjs <mark.svg> <out-dir> [--bg "#faf9f5"]
// Writes: favicon.ico (32), apple-touch-icon.png (180, solid background, no transparency:
// iOS fills transparent corners with black), icon-192.png, icon-512.png.
// Env: PLAYWRIGHT_CORE (path to playwright-core), CHROME_PATH (chrome.exe).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'D:/RW/v2/node_modules/playwright-core');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  const [svgPath, outDir] = process.argv.slice(2);
  const bgArg = process.argv.indexOf('--bg');
  const bg = bgArg > -1 ? process.argv[bgArg + 1] : '#faf9f5';
  if (!svgPath || !outDir) { console.error('usage: node make-icons.cjs <mark.svg> <out-dir> [--bg #hex]'); process.exit(1); }
  fs.mkdirSync(outDir, { recursive: true });
  const svg = fs.readFileSync(svgPath, 'utf8');
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage();
  // colorScheme light so the SVG's dark-mode style does not leak into the PNGs.
  await page.emulateMedia({ colorScheme: 'light' });
  const render = async (size, file, { pad = 0, background = 'transparent' } = {}) => {
    await page.setViewportSize({ width: size, height: size });
    const inner = size - pad * 2;
    await page.setContent(`<html><body style="margin:0;background:${background}">
      <div style="width:${size}px;height:${size}px;display:grid;place-items:center">
      <div style="width:${inner}px;height:${inner}px">${svg.replace('<svg', '<svg width="100%" height="100%"')}</div></div></body></html>`);
    await page.screenshot({ path: file, omitBackground: background === 'transparent' });
  };
  const out = f => path.join(outDir, f);
  await render(32, out('icon-32.png'));
  await render(180, out('apple-touch-icon.png'), { pad: 18, background: bg });
  await render(192, out('icon-192.png'));
  await render(512, out('icon-512.png'));
  await browser.close();
  // ICO from the 32px PNG (ffmpeg has an ICO muxer).
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', out('icon-32.png'), out('favicon.ico')]);
  fs.unlinkSync(out('icon-32.png'));
  for (const f of ['favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'])
    console.log(f.padEnd(22), fs.statSync(out(f)).size, 'bytes');
})();
