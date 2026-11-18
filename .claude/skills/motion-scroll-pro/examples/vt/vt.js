/* Cross-document View Transition wiring. CLASSIC script in <head>, after
 * motion-kit.js: `pagereveal` fires before the first render, so a deferred or
 * module script registers too late and misses it.
 *
 * - Names the ONE element that morphs (the clicked thumbnail <-> the detail
 *   hero) only for the navigation that needs it. A name on every card would
 *   make the browser snapshot every card and the names must be unique anyway.
 * - Adds a direction type (forwards/backwards) so CSS can slide the right way.
 * - Records what happened in sessionStorage for tests (`vt-log`).            */
(function () {
  function item(u) { var m = /[?&]item=(\d+)/.exec(u || ''); return m ? m[1] : null; }
  function isDetail(u) { return /detail\.html/.test(u || ''); }
  function log(o) {
    try {
      var a = JSON.parse(sessionStorage.getItem('vt-log') || '[]'); a.push(o);
      sessionStorage.setItem('vt-log', JSON.stringify(a));
    } catch (e) {}
  }
  function nameThumb(id, vt) {
    var t = document.querySelector('[data-item="' + id + '"] .thumb');
    if (!t) return;
    t.style.viewTransitionName = 'hero';
    vt.finished.finally(function () { t.style.viewTransitionName = ''; });
  }

  // Old page, just before it is swapped out.
  addEventListener('pageswap', function (e) {
    if (!e.viewTransition) return;
    if (window.MK && MK.calm) return;
    var to = e.activation && e.activation.entry && e.activation.entry.url;
    if (isDetail(to) && !isDetail(location.href)) nameThumb(item(to), e.viewTransition);
  });

  // New page, before its first render.
  addEventListener('pagereveal', function (e) {
    var rec = { page: location.pathname.split('/').pop(), vt: !!e.viewTransition, types: [], calm: !!(window.MK && MK.calm) };
    if (!e.viewTransition) { log(rec); return; }
    var act = window.navigation && navigation.activation;
    var from = act && act.from && act.from.url, to = act && act.entry && act.entry.url;
    if (!rec.calm) {
      var type = isDetail(to) && !isDetail(from) ? 'forwards' : isDetail(from) && !isDetail(to) ? 'backwards' : null;
      if (type) e.viewTransition.types.add(type);
      if (isDetail(from) && !isDetail(to)) nameThumb(item(from), e.viewTransition);   // morph back into the grid
    }
    rec.types = Array.from(e.viewTransition.types || []);
    e.viewTransition.ready.then(function () {
      rec.pseudo = document.getAnimations().map(function (a) { return a.effect && a.effect.pseudoElement; })
        .filter(Boolean).filter(function (v, i, s) { return s.indexOf(v) === i; });
      log(rec);
    }, function () { rec.skipped = true; log(rec); });
  });
})();
