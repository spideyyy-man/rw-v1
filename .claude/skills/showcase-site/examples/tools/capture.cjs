// Frame-stepped scroll capture: a smooth 60 fps MP4 of a scroll page, made one frame at a time.
// Real-time screen recording of a scroll site drops frames and catches the wheel's jitter;
// this sets the scroll position for each frame on an eased path, lets the page settle,
// screenshots it, and encodes the frames with ffmpeg. Every frame is a real render of the page.
//
//   node capture.cjs --url http://localhost:4800/ --out walk.mp4
//        [--width 1920 --height 1080 --dpr 1] [--mobile]          (--mobile = 390x844 @3x, touch, portrait)
//        [--from 0 --to 0.25]   fraction of the page's scroll range (or --from-px / --to-px)
//        [--seconds 8 --fps 60 --settle 3]                        settle = animation frames waited per step
//        [--hold-start 0.8 --hold-end 1.2]                        seconds of still frames at each end
//        [--reduced] [--wait 1500] [--keep-frames]
//
// Honesty: this shows what the page renders at each position, at an even pace. It is NOT a
// performance claim. Pair it with a real-device recording before you say "it runs smoothly".
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'D:/RW/v2/node_modules/playwright-core');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const A = process.argv;
const has = k => A.includes('--' + k);
const arg = (k, d) => (has(k) ? A[A.indexOf('--' + k) + 1] : d);
const url = arg('url'), out = path.resolve(arg('out', 'capture.mp4'));
const mobile = has('mobile');
const W = +arg('width', mobile ? 390 : 1920), H = +arg('height', mobile ? 844 : 1080);
const dpr = +arg('dpr', mobile ? 3 : 1);
const fps = +arg('fps', 60), seconds = +arg('seconds', 8), settle = +arg('settle', 3);
const holdA = Math.round(+arg('hold-start', 0.8) * fps), holdB = Math.round(+arg('hold-end', 1.2) * fps);
if (!url) { console.error('need --url'); process.exit(1); }

// Ease in and out, so the capture starts and stops like a hand, not a machine.
const ease = t => 0.5 - Math.cos(Math.PI * t) / 2;

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'capture-'));
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--hide-scrollbars'] });
  const ctx = await browser.newContext({
    viewport: { width: W, height: H }, deviceScaleFactor: dpr,
    isMobile: mobile, hasTouch: mobile,
    reducedMotion: has('reduced') ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(+arg('wait', 1500));

  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const y0 = has('from-px') ? +arg('from-px') : Math.round(max * +arg('from', 0));
  const y1 = has('to-px') ? +arg('to-px') : Math.round(max * +arg('to', 1));
  const steps = Math.round(seconds * fps);

  let n = 0;
  const shot = async () => {
    const f = path.join(dir, `f${String(n++).padStart(5, '0')}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 92 });
    return f;
  };
  const settleFrames = () => page.evaluate(async k => {
    for (let i = 0; i < k; i++) await new Promise(r => requestAnimationFrame(r));
    // A scrubbed <video> must finish seeking, or the frame shows the previous picture.
    const vids = [...document.querySelectorAll('video')].filter(v => v.seeking);
    await Promise.race([
      Promise.all(vids.map(v => new Promise(r => v.addEventListener('seeked', r, { once: true })))),
      new Promise(r => setTimeout(r, 250)),
    ]);
  }, settle);

  await page.evaluate(y => scrollTo(0, y), y0);
  await settleFrames();
  const first = await shot();
  for (let i = 1; i < holdA; i++) fs.copyFileSync(first, path.join(dir, `f${String(n++).padStart(5, '0')}.jpg`));

  const t0 = Date.now();
  let last;
  for (let i = 1; i <= steps; i++) {
    const y = Math.round(y0 + (y1 - y0) * ease(i / steps));
    await page.evaluate(v => scrollTo(0, v), y);
    await settleFrames();
    last = await shot();
  }
  for (let i = 0; i < holdB; i++) fs.copyFileSync(last, path.join(dir, `f${String(n++).padStart(5, '0')}.jpg`));
  await browser.close();

  // H.264, yuv420p (plays everywhere, including WhatsApp and PowerPoint), faststart for the web.
  // Even dimensions are required by yuv420p, hence the scale filter.
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, 'f%05d.jpg'),
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  if (!has('keep-frames')) fs.rmSync(dir, { recursive: true, force: true });
  console.log(JSON.stringify({ out, frames: n, fps, scroll: [y0, y1], size: `${W}x${H}@${dpr}x`,
    renderSeconds: Math.round((Date.now() - t0) / 1000), framesDir: has('keep-frames') ? dir : undefined }));
})();
