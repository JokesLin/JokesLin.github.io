(() => {
  'use strict';
  const stage = document.getElementById('stage');
  const links = [...document.querySelectorAll('#works a')];
  const covers = links.map(link => document.getElementById(link.getAttribute('aria-controls')));
  const access = document.getElementById('access');
  const arrival = document.getElementById('arrival');
  const screening = document.getElementById('screening');
  const tourLink = document.querySelector('.visit-link');
  const program = [...screening.querySelectorAll('.program button')];
  const films = program.map(choice => document.getElementById(choice.getAttribute('aria-controls')));
  function chooseFilm(index, play) {
    const film = films[index];
    films.forEach((item, i) => {
      if (i !== index) item.pause();
      item.hidden = i !== index;
      program[i].setAttribute('aria-pressed', String(i === index));
    });
    if (!film.poster) film.poster = film.dataset.poster;
    document.getElementById('openFilm').href = film.src;
    // Native controls remain available when automatic playback is restricted.
    if (play) film.play().catch(() => {});
  }
  function openTour(play) {
    if (!screening.showModal) return location.assign(tourLink.href);
    screening.showModal();
    window.PRTSAudio?.setMediaActive(true);
    chooseFilm(0, play);
  }
  program.forEach((choice, i) => choice.addEventListener('click', () => chooseFilm(i, true)));
  tourLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    openTour(true);
  });
  screening.addEventListener('close', () => {
    for (const film of films) {
      film.pause();
      if (film.currentSrc) film.load();
    }
    window.PRTSAudio?.setMediaActive(false);
    if (location.hash === '#tour') history.replaceState(history.state, '', location.pathname + location.search);
    tourLink.focus({preventScroll: true});
  });
  window.addEventListener('pagehide', () => films.forEach(film => film.pause()));
  const motion = () => !window.PRTSMotion.isOff();
  let active = covers.findIndex(cover => !cover.hidden);
  let hoverTimer;
  let outgoing;
  const tabs = document.querySelector('.tabs');
  let stops;
  function markIndex() {
    tabs.style.setProperty('--rail-x', stops[active].x);
    tabs.style.setProperty('--rail-width', stops[active].width);
  }
  // Reserve the floating player's footprint only on shorter mobile screens.
  function fitIndex() {
    tabs.classList.toggle('reserve-player', tabs.getBoundingClientRect().bottom + scrollY > innerHeight - 60);
    const row = tabs.getBoundingClientRect();
    stops = links.map(link => {
      const tab = link.getBoundingClientRect();
      return {
        x: (tab.left - row.left + tab.width * .1) / (tab.width * .8) * 100 + '%',
        width: tab.width * .8 / row.width * 100 + '%'
      };
    });
    markIndex();
  }
  window.addEventListener('resize', fitIndex);
  if ('ResizeObserver' in window) new ResizeObserver(fitIndex).observe(stage);
  fitIndex();
  function enterCover() {
    window.PRTSMotion.play(covers[active], 'enter');
  }

  let poseFrame;
  function tilt(x = 0, y = 0) {
    cancelAnimationFrame(poseFrame);
    const plate = covers[active].querySelector('.plate:not(.returning)');
    plate.style.setProperty('--yaw', x.toFixed(2) + 'deg');
    plate.style.setProperty('--pitch', y.toFixed(2) + 'deg');
  }

  // Only the print leaves the stack. Never duplicate a link, heading, or focus target.
  function fileAway(previous, next) {
    const print = previous.querySelector('.plate');
    if (!print.getAnimations || !print.querySelector('img').naturalWidth) return;
    const sheet = print.cloneNode(true);
    sheet.classList.add('returning');
    sheet.setAttribute('aria-hidden', 'true');
    sheet.inert = true;
    sheet.querySelector('.dial')?.remove();
    const clear = event => {
      if (event.target !== sheet) return;
      sheet.remove();
      if (outgoing === sheet) outgoing = null;
    };
    sheet.addEventListener('animationend', clear);
    sheet.addEventListener('animationcancel', clear);
    next.querySelector('.art').prepend(sheet);
    outgoing = sheet;
  }

  function select(index) {
    clearTimeout(hoverTimer);
    const next = (index + covers.length) % covers.length;
    if (next === active) return;
    const previous = covers[active];
    const moveFocus = previous.contains(document.activeElement);
    outgoing?.remove();
    outgoing = null;
    if (motion()) {
      stage.classList.toggle('reverse', index < active);
      fileAway(previous, covers[next]);
    }
    tilt();
    covers[active].classList.remove('enter');
    covers[active].hidden = true;
    links[active].removeAttribute('aria-current');
    active = next;
    links[active].setAttribute('aria-current', 'true');
    covers[active].hidden = false;
    markIndex();
    enterCover();
    if (moveFocus) covers[active].querySelector('.open-file').focus({preventScroll: true});
  }

  // Mouse and keyboard preview on hover/focus. Touch previews on the first tap.
  links.forEach((link, i) => {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') hoverTimer = setTimeout(() => select(i), 120);
    });
    link.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) select(i);
    });
    link.addEventListener('click', event => {
      if (i === active || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(i);
    });
  });

  document.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (access.open || arrival.open || screening.open || event.altKey || event.ctrlKey || event.metaKey || scrollY > stage.offsetHeight ||
        event.target.closest?.('.bgm-player, input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    select(active + (event.key === 'ArrowRight' ? 1 : -1));
    if (links.includes(event.target)) links[active].focus({preventScroll: true});
  });

  let touch;
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.target.closest('.art')) {
      touch = {x: event.clientX, y: event.clientY};
    }
  });
  stage.addEventListener('pointercancel', () => { touch = null; });
  stage.addEventListener('pointerup', event => {
    if (!touch) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) <= Math.max(40, Math.abs(dy) * 1.3)) return;
    select(active + (dx < 0 ? 1 : -1));
    // A swipe may also emit a synthetic click on the newly exposed cover.
    const block = e => e.preventDefault();
    stage.addEventListener('click', block, {once: true, capture: true});
    setTimeout(() => stage.removeEventListener('click', block, true), 280);
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motion()) return;
    const art = event.target.closest('.art');
    if (!art) return;
    cancelAnimationFrame(poseFrame);
    poseFrame = requestAnimationFrame(() => {
      const rect = art.getBoundingClientRect();
      if (rect.width && rect.height) {
        tilt(((event.clientX - rect.left) / rect.width - .5) * 6, (.5 - (event.clientY - rect.top) / rect.height) * 5);
      }
    });
  });
  stage.querySelectorAll('.art').forEach(art => art.addEventListener('pointerleave', () => tilt()));
  document.addEventListener('archive:motion', event => {
    if (!event.detail.off) return;
    outgoing?.remove();
    outgoing = null;
    tilt();
    covers[active].classList.remove('enter');
    if (access.open) access.close();
  });

  function openGate(done) {
    access.showModal();
    const message = document.getElementById('authMessage');
    function phase(step, text) {
      access.dataset.phase = step;
      message.textContent = text;
    }
    const timers = [
      setTimeout(() => phase('identity', '身份信息确认 · JOKE LIN'), 410),
      setTimeout(() => phase('granted', '欢迎访问个人档案'), 870),
      setTimeout(() => access.close(), 1420)
    ];
    access.querySelector('button').onclick = () => access.close();
    access.onclose = () => {
      timers.forEach(clearTimeout);
      done();
    };
  }

  function boot() {
    try {
      if (sessionStorage.getItem('jl_access')) return;
    } catch { return; }
    if (!arrival.showModal || location.hash) return;

    function markAccessSeen() {
      try { sessionStorage.setItem('jl_access', '1'); } catch {}
    }

    // Load the same station as the standalone page while the gate is playing.
    // Keep the homepage URL, scroll position and history intact.
    const frame = document.createElement('iframe');
    frame.title = '林间电台 · 你是谁？';
    frame.id = 'arrivalRadio';
    frame.hidden = true;
    let ready = false;
    let gateDone = !motion();
    function start() {
      if (!arrival.open || !ready || !gateDone) return;
      frame.focus({preventScroll: true});
      frame.dispatchEvent(new Event('radio:start'));
    }
    function finish() {
      if (!arrival.open) return;
      arrival.close();
    }
    const fallback = setTimeout(finish, 8000);
    frame.addEventListener('radio:ready', () => {
      clearTimeout(fallback);
      ready = true;
      markAccessSeen();
      arrival.querySelector('form').hidden = true;
      frame.hidden = false;
      start();
    }, {once: true});
    arrival.querySelector('form')?.addEventListener('submit', markAccessSeen, {once: true});
    frame.addEventListener('radio:done', () => { markAccessSeen(); finish(); }, {once: true});
    frame.addEventListener('radio:tour', () => {
      markAccessSeen();
      finish();
      openTour(true);
    }, {once: true});
    frame.addEventListener('load', () => { if (!ready) finish(); }, {once: true});
    arrival.addEventListener('close', () => {
      clearTimeout(fallback);
      frame.remove();
      window.removeEventListener('pagehide', finish);
      if (access.open) access.close();
      if (motion()) enterCover();
    }, {once: true});
    window.addEventListener('pagehide', finish);
    arrival.classList.toggle('keep-gutter', innerWidth > document.documentElement.clientWidth);
    arrival.showModal();
    if (!gateDone) openGate(() => { gateDone = true; start(); });
    frame.src = 'preview-relation.html?entry=1&v=tour1';
    arrival.append(frame);
  }
  boot();
  function checkTourLink() {
    if (location.hash !== '#tour' || screening.open) return;
    if (access.open) access.close();
    if (arrival.open) arrival.close();
    openTour(false);
  }
  checkTourLink();
  window.addEventListener('hashchange', checkTourLink);
  if (!arrival.open && !location.hash) enterCover();

  const clock = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Shanghai', timeStyle: 'medium'});
  const display = document.getElementById('fuzhouClock');
  function tick() { display.textContent = 'UTC+8　' + clock.format(new Date()); }
  let clockTimer;
  function syncClock() {
    clearInterval(clockTimer);
    if (document.hidden) return;
    tick();
    clockTimer = setInterval(tick, 1000);
  }
  document.addEventListener('visibilitychange', syncClock);
  syncClock();
})();
