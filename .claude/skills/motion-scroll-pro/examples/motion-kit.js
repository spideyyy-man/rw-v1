/* motion-kit.js: small, dependency-free motion helpers for static sites.
 *
 * Load it as a CLASSIC script in <head> (not module/defer/async). Two things
 * must happen before first paint: the Calm class goes on <html> so the page
 * never flashes motion it then removes, and a `pagereveal` listener can be
 * registered for cross-document View Transitions.
 *
 *   <script src="motion-kit.js"></script>
 *
 * What it gives you (window.MK):
 *   MK.calm            boolean, current Calm state (OS reduced-motion OR site setting)
 *   MK.setCalm(v)      true | false | null (null = follow the OS again); persists
 *   MK.native          true when CSS scroll-driven animations are used
 *   MK.onProgress(el, fn)   fn(p) with 0..1 across el's sticky travel, rAF-batched
 *   MK.sequence(canvas, urls, el)   scrub an image sequence with el's progress
 *   MK.scrubVideo(video, el)        scrub a <video> with el's progress
 *
 * Markup contracts:
 *   [data-scene]   a tall section with a position:sticky child. Gets --p (0..1).
 *                  Native: CSS animates --p on a view timeline (see scene.css).
 *                  Fallback: this file writes --p inline.
 *   [data-reveal]  gets .is-in when 15% visible (fallback for view() reveals).
 *
 * Test hooks: ?calm=1 / ?calm=0 force Calm; ?fallback=1 forces the JS path;
 * ?perf=1 records long animation frames into window.__loaf.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var qs = new URLSearchParams(location.search);
  var KEY = 'motion-pref';
  var mq = matchMedia('(prefers-reduced-motion: reduce)');

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function computeCalm() {
    var f = qs.get('calm');
    if (f === '1') return true;
    if (f === '0') return false;
    var s = stored();
    if (s === 'calm') return true;
    if (s === 'full') return false;
    return mq.matches;
  }
  function applyCalm() {
    var c = computeCalm();
    MK.calm = c;
    root.classList.toggle('calm', c);
    document.dispatchEvent(new CustomEvent('mk:calm', { detail: c }));
  }

  var native = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()') &&
    qs.get('fallback') !== '1';
  if (!native) root.classList.add('mk-js-scroll');

  var MK = window.MK = {
    calm: false,
    native: native,
    setCalm: function (v) {
      try {
        if (v === null) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, v ? 'calm' : 'full');
      } catch (e) { /* private mode: setting lasts for this page only */ }
      applyCalm();
    },
  };
  applyCalm();
  mq.addEventListener('change', applyCalm);

  /* ---------- long animation frames (Chromium only), ?perf=1 ---------- */
  if (qs.get('perf') === '1' && 'PerformanceObserver' in window &&
      (PerformanceObserver.supportedEntryTypes || []).indexOf('long-animation-frame') >= 0) {
    window.__loaf = [];
    new PerformanceObserver(function (list) {
      list.getEntries().forEach(function (e) {
        window.__loaf.push({ start: Math.round(e.startTime), duration: Math.round(e.duration),
          blocking: Math.round(e.blockingDuration),
          scripts: (e.scripts || []).map(function (s) { return s.invoker + ' ' + Math.round(s.duration) + 'ms'; }) });
      });
    }).observe({ type: 'long-animation-frame', buffered: true });
  }

  /* ---------- progress: one rAF loop, only for scenes on screen ---------- */
  var subs = new Map();   // el -> { fns: [], last: -1, onScreen: false }
  var dirty = true, ticking = false;

  function progressOf(el) {
    var r = el.getBoundingClientRect();
    var travel = r.height - innerHeight;
    if (travel <= 0) return r.top <= 0 ? 1 : 0;
    var p = -r.top / travel;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }
  function frame() {
    ticking = false;
    if (!dirty) return;
    dirty = false;
    subs.forEach(function (s, el) {
      if (!s.onScreen && s.last >= 0) return;          // off screen: leave it parked
      var p = progressOf(el);
      if (Math.abs(p - s.last) < 0.0005) return;       // nothing visible would change
      s.last = p;
      s.fns.forEach(function (fn) { fn(p); });
    });
  }
  function kick() { dirty = true; if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { var s = subs.get(e.target); if (s) s.onScreen = e.isIntersecting; });
    kick();
  }, { rootMargin: '25% 0px' }) : null;

  MK.onProgress = function (el, fn) {
    var s = subs.get(el);
    if (!s) { s = { fns: [], last: -1, onScreen: true }; subs.set(el, s); if (io) io.observe(el); }
    s.fns.push(fn);
    s.last = -1;
    kick();
  };
  MK.progressOf = progressOf;

  /* ---------- image sequence scrubber ----------
   * Loads frames coarse-to-fine (every 8th, then 4th, 2nd, all) so a usable
   * version exists early; draws the nearest LOADED frame, never a blank.
   * Only draws when the frame index changes.                                 */
  MK.sequence = function (canvas, urls, el, opts) {
    opts = opts || {};
    var n = urls.length, imgs = new Array(n), drawn = -1, want = 0;
    var ctx = canvas.getContext('2d', { alpha: false });
    var api = { loaded: 0, drawn: function () { return drawn; } };

    function size() {
      var dpr = Math.min(devicePixelRatio || 1, opts.maxDpr || 2);
      var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; drawn = -1; }
    }
    function nearest(i) {
      for (var d = 0; d < n; d++) {
        if (i - d >= 0 && imgs[i - d]) return i - d;
        if (i + d < n && imgs[i + d]) return i + d;
      }
      return -1;
    }
    function draw() {
      var i = nearest(want);
      if (i < 0 || i === drawn) return;
      var img = imgs[i], cw = canvas.width, ch = canvas.height;
      var s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);   // object-fit: cover
      var w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      drawn = i;
    }
    // coarse-to-fine order
    var order = [], seen = {};
    [8, 4, 2, 1].forEach(function (step) {
      for (var i = 0; i < n; i += step) if (!seen[i]) { seen[i] = 1; order.push(i); }
    });
    if (!seen[n - 1]) order.splice(1, 0, n - 1);
    var next = 0, active = 0, LIMIT = opts.concurrency || 4;
    function pump() {
      while (active < LIMIT && next < order.length) {
        (function (i) {
          active++;
          var img = new Image();
          img.src = urls[i];
          img.decode().then(function () { imgs[i] = img; api.loaded++; draw(); })
            .catch(function () { /* a missing frame is skipped; nearest() covers it */ })
            .then(function () { active--; pump(); });
        })(order[next++]);
      }
    }
    size();
    addEventListener('resize', function () { size(); draw(); });
    pump();
    MK.onProgress(el, function (p) {
      var map = opts.map || function (x) { return x; };
      want = Math.round(map(p) * (n - 1));
      draw();
    });
    return api;
  };

  /* ---------- video scrubber ----------
   * Never queues a seek while one is in flight (a flick would otherwise pile
   * seeks up and freeze the picture). The latest wish wins when `seeked` fires.
   * Needs a dense-GOP encode and a server that answers Range requests, or set
   * opts.blob to fetch the whole file first.                                */
  MK.scrubVideo = function (video, el, opts) {
    opts = opts || {};
    var seeking = false, pending = null, dead = opts.deadband || 1 / 60;
    var api = { seeks: 0, seekMs: [] , t0: 0 };
    video.muted = true; video.playsInline = true; video.preload = 'auto';
    video.addEventListener('seeked', function () {
      seeking = false;
      api.seekMs.push(performance.now() - api.t0);
      if (pending !== null) { var t = pending; pending = null; go(t); }
    });
    function go(t) {
      if (Math.abs(t - video.currentTime) < dead) return;
      seeking = true; api.seeks++; api.t0 = performance.now();
      video.currentTime = t;
    }
    function target(p) {
      if (!video.duration) return;
      var map = opts.map || function (x) { return x; };
      var t = map(p) * (video.duration - 0.05);
      if (seeking) pending = t; else go(t);
    }
    var src = video.getAttribute('data-src');
    if (src && opts.blob) {
      fetch(src).then(function (r) { return r.blob(); })
        .then(function (b) { video.src = URL.createObjectURL(b); });
    } else if (src) video.src = src;
    video.addEventListener('loadedmetadata', function () {
      MK.onProgress(el, target);
    });
    return api;
  };

  /* ---------- reveal fallback for browsers without view() timelines ---------- */
  function reveals() {
    if (native || !('IntersectionObserver' in window)) return;
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('[data-reveal]').forEach(function (n) { ro.observe(n); });
  }
  function scenes() {
    if (native) return;
    document.querySelectorAll('[data-scene]').forEach(function (el) {
      MK.onProgress(el, function (p) { el.style.setProperty('--p', p.toFixed(4)); });
    });
  }
  function ready() { reveals(); scenes(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
