// Shared helpers for the motion tests: find playwright-core and Chrome, run a
// static server, scroll precisely, wait for frames. No other dependencies.
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

function loadPW() {
  const tries = [process.env.PLAYWRIGHT_CORE, 'playwright-core', 'playwright',
    path.join(process.cwd(), 'node_modules/playwright-core'), 'D:/RW/v2/node_modules/playwright-core'].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch (e) { /* next */ } }
  throw new Error('playwright-core not found. `npm i playwright-core` in the project, or set PLAYWRIGHT_CORE=<path>.');
}

function chromePath() {
  const tries = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
  return tries.find((p) => fs.existsSync(p));
}

async function launch(opts = {}) {
  const { chromium } = loadPW();
  return chromium.launch({ executablePath: chromePath(), ...opts });
}

function serve(root, port) {
  const child = spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), '--root', root, '--port', String(port)],
    { stdio: ['ignore', 'pipe', 'inherit'] });
  return new Promise((resolve) => child.stdout.once('data', () => resolve(child)));
}

// Two animation frames: style, layout and paint for the new scroll position have happened.
const frames = (page, n = 2) => page.evaluate((n) => new Promise((r) => {
  let i = 0; (function f() { if (++i > n) r(); else requestAnimationFrame(f); })();
}), n);

// Scroll so that `sel` (a tall sticky scene) is at progress p of its sticky travel.
async function scrollToP(page, sel, p) {
  await page.evaluate(([sel, p]) => {
    const el = document.querySelector(sel);
    const top = el.getBoundingClientRect().top + scrollY;
    const travel = el.offsetHeight - innerHeight;
    scrollTo(0, Math.round(top + p * travel));
  }, [sel, p]);
  await frames(page, 3);
}

// CPU throttling through CDP. rate 4 ~ a mid-range Android phone, 6 ~ a cheap one.
async function throttle(page, rate) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  return cdp;
}

module.exports = { loadPW, chromePath, launch, serve, frames, scrollToP, throttle };
