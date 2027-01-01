/* ================================================================
   PRTS 单次滚动揭示引擎 — assets/scroll-anim.js
   尊重 prefers-reduced-motion 与手动 html.motion-off 开关
   ================================================================ */
;(function () {
  'use strict';

  var ANIM_CLASSES = [
    'fade-in-up', 'fade-in-left', 'fade-in-right',
    'scale-in', 'blur-in', 'rotate-in', 'flip-in'
  ];
  var SELECTOR = ANIM_CLASSES.map(function (c) {
    return '.' + c + ':not(.visible)';
  }).join(', ') + ', [data-reveal]:not(.visible), .page-header:not(.visible)';

  function isMotionReduced() {
    if (document.documentElement.classList.contains('motion-off')) return true;
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function revealAllNow(elements) {
    elements.forEach(function (el) { el.classList.add('visible'); });
  }

  var observer = null;

  // Keep the final state in the markup. Only the first intersection gets a cue.
  function present(el) {
    if (el.classList.contains('visible')) return;
    el.classList.add('visible');
    if (isMotionReduced()) return;
    window.PRTSMotion?.play(el, 'presenting');
  }

  function observe(elements) {
    if (!elements.length) return;
    if (isMotionReduced() || typeof window.IntersectionObserver !== 'function') {
      revealAllNow(elements);
      return;
    }

    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var delay = parseInt(el.getAttribute('data-delay'), 10) || 0;
          if (delay > 0) {
            setTimeout(function () { present(el); }, delay);
          } else {
            present(el);
          }
          observer.unobserve(el);
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -24px 0px' });
    }

    // Finish the initial layout reads before applying any entrance classes.
    var inView = new Set();
    elements.forEach(function (el) {
      if (!el.matches('[data-reveal], .page-header')) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < innerHeight - 24) inView.add(el);
    });
    var groupMap = new Map();
    elements.forEach(function (el) {
      var group = el.closest('section, .rl-panel, .main-content') || el.parentElement;
      if (!groupMap.has(group)) groupMap.set(group, []);
      groupMap.get(group).push(el);
    });
    groupMap.forEach(function (items) {
      items.forEach(function (el, i) {
        if (el.matches('[data-reveal], .page-header')) {
          if (inView.has(el)) present(el);
          else observer.observe(el);
          return;
        }
        if (!el.getAttribute('data-delay')) {
          el.setAttribute('data-delay', String(Math.min(i * 45, 225)));
        }
        observer.observe(el);
      });
    });
  }

  window.initScrollAnims = function () {
    var els = document.querySelectorAll(SELECTOR);
    if (els.length) observe(els);
  };

  window.revealAllAnims = function () {
    if (observer) observer.disconnect();
    document.querySelectorAll('.presenting').forEach(el => el.classList.remove('presenting'));
    revealAllNow(document.querySelectorAll(SELECTOR));
  };

  if (location.hash && document.readyState !== 'complete') {
    window.addEventListener('pageshow', window.initScrollAnims, {once: true});
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initScrollAnims);
  } else {
    window.initScrollAnims();
  }
})();
