(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const slider = get('tape');
  const seek = document.querySelector('.seek');
  const stops = [...document.querySelectorAll('.stops button')];
  const film = 'https://www.bilibili.com/video/BV1brSLzPEFV/';
  const format = seconds => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');

  // One column per second, sampled from the middle of each second of the release.
  function position() {
    const time = slider.valueAsNumber;
    const label = format(time);
    get('clock').value = label;
    slider.setAttribute('aria-valuetext', Math.floor(time / 60) + ' 分 ' + time % 60 + ' 秒');
    slider.parentNode.style.setProperty('--playhead', time / Number(slider.max) * 100 + '%');
    seek.href = film + '?t=' + time;
    seek.dataset.time = slider.value;
    stops.forEach(button => button.setAttribute('aria-pressed', String(button.value === slider.value)));
  }

  const start = new URL(location.href).searchParams.get('t');
  if (start && /^\d{1,3}$/.test(start) && Number(start) <= Number(slider.max)) slider.value = start;
  slider.addEventListener('input', position);
  stops.forEach(button => button.addEventListener('click', () => {
    slider.value = button.value;
    position();
  }));
  position();
  document.querySelector('.spectrum').hidden = false;

  // Print the plates themselves, without links back to a local preview server.
  const plates = [...document.querySelectorAll('.plates a')];
  window.addEventListener('beforeprint', () => {
    for (const link of plates) link.removeAttribute('href');
  });
  window.addEventListener('afterprint', () => {
    for (const link of plates) link.href = link.querySelector('img').src;
  });
  const print = get('printNotes');
  print.hidden = typeof window.print !== 'function';
  print.addEventListener('click', async () => {
    print.disabled = true;
    try {
      const pictures = document.querySelectorAll('#notes img');
      await Promise.allSettled(Array.from(pictures, image => {
        image.loading = 'eager';
        return image.decode?.();
      }));
      window.print();
    } finally {
      print.disabled = false;
    }
  });

  const viewer = get('viewer');
  if (!viewer.showModal) return;
  const stage = get('stage');
  const original = get('original');
  function show(title, item, text, href) {
    const photo = item instanceof HTMLImageElement;
    viewer.classList.toggle('image-mode', photo);
    get('viewerTitle').textContent = title;
    get('detail').textContent = text;
    original.href = href;
    original.textContent = photo ? '原图 ↗' : 'B 站打开 ↗';
    stage.replaceChildren(item);
    viewer.showModal();
  }
  function intercept(selector, open) {
    document.querySelectorAll(selector).forEach(link => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        open(link);
      });
    });
  }
  intercept('[data-time]', link => {
    const time = Number(link.dataset.time);
    slider.value = time;
    position();
    window.PRTSAudio?.setMediaActive(true);
    const player = document.createElement('iframe');
    player.title = '书峰青黛记 · 哔哩哔哩播放器';
    player.allow = 'autoplay; fullscreen; picture-in-picture';
    player.src = 'https://player.bilibili.com/player.html?bvid=BV1brSLzPEFV&page=1&autoplay=1&muted=0&danmaku=0&t=' + time;
    show('书峰青黛记', player, '起点 ' + format(time) + '　/　剪辑　山有木兮木有松', link.href);
  });
  intercept('.plates a', link => {
    const image = new Image();
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    show(link.parentNode.querySelector('b').textContent, image, '书峰乡 · 现场照片', link.href);
  });
  viewer.addEventListener('close', () => {
    const wasFilm = stage.querySelector('iframe');
    stage.replaceChildren();
    if (wasFilm) window.PRTSAudio?.setMediaActive(false);
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
  window.addEventListener('pagehide', () => { if (viewer.open) viewer.close(); });
})();
