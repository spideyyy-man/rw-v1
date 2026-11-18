// Resolve playwright-core and a Chrome binary without installing anything new.
// Order: $PW_CORE, then require('playwright-core') from cwd, then known project copies.
// Chrome: $CHROME_PATH, then the usual Windows / macOS / Linux locations, then Playwright's channel.
'use strict';
const fs = require('fs');
const path = require('path');

function loadPlaywright() {
  const tries = [process.env.PW_CORE, path.join(process.cwd(), 'node_modules/playwright-core'), 'playwright-core',
    'D:/RW/v2/node_modules/playwright-core'].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch {} }
  throw new Error('playwright-core not found. Set PW_CORE=<path to node_modules/playwright-core> or run `npm i playwright-core` in the project.');
}
function chromePath() {
  const c = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  return c.find(p => { try { return fs.existsSync(p); } catch { return false; } });
}
async function launch(opts = {}) {
  const { chromium } = loadPlaywright();
  const exe = chromePath();
  return chromium.launch(Object.assign(exe ? { executablePath: exe } : { channel: 'chrome' }, opts));
}
module.exports = { loadPlaywright, chromePath, launch };
