// Shared archive navigation, motion preference and return-to-top control.
(() => {
  'use strict';
  const root = document.documentElement;
  const base = new URL('../', document.currentScript.src);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'rl_motion';
  const readMode = () => {
    try { return localStorage.getItem(key) === 'off' ? 'off' : 'on'; }
    catch { return 'on'; }
  };
  let preference = readMode();
  const topNav = document.getElementById('topNav') || createNavigation();

  function createNavigation() {
    const route = location.pathname.split('/content/')[1]?.split('/')[0];
    const sections = [
      ['01', '关于我', 'resume'],
      ['02', '作品展馆', 'works', 'film', 'forest-hour', 'indigo'],
      ['03', '研究所', 'lab', 'meal'],
      ['04', '创作档案', 'studio', 'worlds', 'novel', 'bookmarks', 'music', 'blog']
    ];
    function navLinks(mobile) {
      const cls = mobile ? 'prts-drawer__item' : 'prts-nav__link';
      return sections.map(([code, label, ...routes]) => {
        const selected = routes.includes(route) ? ' aria-current="page"' : '';
        const href = new URL('content/' + routes[0] + '/', base);
        const text = '<small>' + code + '</small>' + label;
        return '<a class="' + cls + '" href="' + href + '"' + selected + '>' +
          (mobile ? '<span>' + text + '</span><span aria-hidden="true">↗</span>' : text) + '</a>';
      }).join('');
    }

    const nav = document.createElement('header');
    nav.className = 'prts-nav';
    nav.id = 'topNav';
    nav.innerHTML =
      '<a class="prts-nav__brand" href="' + base + '" aria-label="返回档案首页">' +
        '<img src="' + base + 'favicon.svg" alt="" width="27" height="27">' +
        '<span>JOKE LIN <span class="prts-nav__brand-sub">FIELD ARCHIVE</span></span>' +
      '</a>' +
      '<nav class="prts-nav__links" aria-label="档案导航">' + navLinks(false) + '</nav>' +
      '<div class="prts-nav__right">' +
        '<button class="prts-motion-btn" type="button" data-motion-toggle>FX: ON</button>' +
        '<button class="prts-nav__menu-btn" id="prtsMenuBtn" type="button" aria-haspopup="dialog" aria-controls="prtsDrawer" aria-expanded="false">目录</button>' +
      '</div>';
    document.body.prepend(nav);

    const drawer = document.createElement('dialog');
    drawer.className = 'prts-drawer';
    drawer.id = 'prtsDrawer';
    drawer.setAttribute('aria-label', '档案目录');
    drawer.innerHTML =
      '<div class="prts-drawer__head"><span>JOKE LIN　/　01—04</span><button type="button" id="prtsDrawerClose" autofocus>关闭 ×</button></div>' +
      '<nav aria-label="移动端导航">' +
        '<a class="prts-drawer__item" href="' + base + '"><span><small>00</small>档案首页</span><span aria-hidden="true">↗</span></a>' +
        navLinks(true) +
      '</nav>';
    document.body.append(drawer);

    const menu = document.getElementById('prtsMenuBtn');
    menu.onclick = () => {
      drawer.classList.toggle('keep-gutter', innerWidth > root.clientWidth);
      drawer.showModal();
      menu.setAttribute('aria-expanded', 'true');
    };
    drawer.addEventListener('close', () => menu.setAttribute('aria-expanded', 'false'));
    drawer.addEventListener('click', event => {
      if (event.target === drawer || event.target.closest('a,button')) drawer.close();
    });
    matchMedia('(min-width:901px)').addEventListener('change', event => {
      if (event.matches && drawer.open) drawer.close();
    });
    return nav;
  }

  function applyMotion() {
    const off = preference === 'off' || reduced.matches;
    root.classList.toggle('motion-off', off);
    root.classList.toggle('motion-enabled', !off);
    if (off) window.revealAllAnims?.();
    document.querySelectorAll('[data-motion-toggle]').forEach(btn => {
      btn.hidden = false;
      btn.disabled = reduced.matches;
      btn.title = reduced.matches ? '系统已启用减少动态效果' : '切换动态效果';
      btn.setAttribute('aria-pressed', String(!off));
      btn.textContent = off ? 'FX: OFF' : 'FX: ON';
    });
    document.dispatchEvent(new CustomEvent('archive:motion', {detail: {off}}));
  }
  function setMode(mode) {
    preference = mode === 'off' ? 'off' : 'on';
    try { localStorage.setItem(key, preference); } catch {}
    applyMotion();
  }
  // A second selection can interrupt a cut before its animations have settled.
  // Only the latest run owns the class, so a cancelled run cannot end its successor.
  const cues = new WeakMap();
  function play(element, name) {
    if (!root.classList.contains('motion-enabled') || !element.getAnimations || element.classList.contains(name)) return;
    const cue = {};
    cues.set(element, cue);
    element.classList.add(name);
    requestAnimationFrame(() => {
      if (cues.get(element) !== cue) return;
      const tracks = element.getAnimations({subtree: true});
      const cuts = tracks.filter(track => track.animationName && track.effect.getTiming().iterations !== Infinity);
      Promise.allSettled(cuts.map(track => track.finished)).then(() => {
        if (cues.get(element) !== cue) return;
        cues.delete(element);
        element.classList.remove(name);
      });
    });
  }
  window.PRTSMotion = {
    play,
    isOff: () => root.classList.contains('motion-off'),
    set: setMode,
    toggle: () => setMode(preference === 'off' ? 'on' : 'off')
  };
  document.querySelectorAll('[data-motion-toggle]').forEach(btn => {
    btn.addEventListener('click', window.PRTSMotion.toggle);
  });
  reduced.addEventListener('change', applyMotion);
  window.addEventListener('pageshow', event => {
    if (event.persisted) { preference = readMode(); applyMotion(); }
    // First land on the requested fragment. Only subsequent anchor clicks should glide.
    requestAnimationFrame(() => root.classList.add('loaded'));
  });
  applyMotion();

  // The print and its title travel together. All other links use a short wipe.
  const isHome = url => url.pathname.replace(/index\.html$/, '') === base.pathname;
  const isFeature = url => !url.hash && ['film', 'forest-hour', 'works'].some(route =>
    url.pathname.replace(/index\.html$/, '') === base.pathname + 'content/' + route + '/');
  function crossPage(event) {
    const transition = event.viewTransition;
    if (!transition) return;
    if (reduced.matches || preference === 'off' || readMode() === 'off' || document.querySelector('#access[open]')) {
      transition.skipTransition();
      return;
    }
    const leaving = event.type === 'pageswap';
    const passage = leaving ? event.activation : window.navigation?.activation;
    if (passage?.from?.url && passage.entry?.url) {
      const from = new URL(passage.from.url);
      const to = new URL(passage.entry.url);
      const forward = isHome(from) && isFeature(to);
      if (!leaving && (isHome(to) || passage.from.index > passage.entry.index)) {
        root.classList.add('return-cut');
        transition.finished.then(() => root.classList.remove('return-cut'));
      }
      if (forward || (isFeature(from) && isHome(to))) {
        const plate = document.querySelector(isHome(leaving ? from : to) ? '#selected:not([hidden]) .art' : '[data-feature]');
        const rect = plate?.getBoundingClientRect();
        if (rect && rect.bottom > 0 && rect.top < innerHeight) {
          plate.style.viewTransitionName = 'feature-plate';
          transition.finished.then(() => plate.style.removeProperty('view-transition-name'));
        }
      }
    }
    function stop(event) { if (event.detail.off) transition.skipTransition(); }
    document.addEventListener('archive:motion', stop);
    transition.finished.then(() => document.removeEventListener('archive:motion', stop));
  }
  window.addEventListener('pageswap', crossPage);
  window.addEventListener('pagereveal', crossPage);

  const toTop = document.createElement('button');
  toTop.className = 'scroll-top';
  toTop.id = 'scrollTopBtn';
  toTop.type = 'button';
  toTop.title = '返回顶部';
  toTop.setAttribute('aria-label', '返回顶部');
  toTop.textContent = '↑';
  document.body.append(toTop);
  toTop.onclick = () => window.scrollTo({top: 0, behavior: window.PRTSMotion.isOff() ? 'instant' : 'smooth'});
  let pending = false;
  let zone;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const next = scrollY > 320 ? 2 : scrollY > 24 ? 1 : 0;
      if (zone === next) return;
      zone = next;
      topNav.classList.toggle('scrolled', zone > 0);
      toTop.classList.toggle('show', zone === 2);
    });
  }
  window.addEventListener('scroll', refresh, {passive: true});
  refresh();
})();
