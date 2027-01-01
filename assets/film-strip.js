// Shared director's files. Reserve the full strip before its thumbnails arrive.
function initFilmStrip(base, shots) {
  const get = id => document.getElementById(id);
  const strip = get('frames');
  const still = get('still');
  const thumbs = [];
  const reveal = () => window.PRTSMotion?.play(still, 'cut-in');

  shots.forEach(([id, time, name, description], index) => {
    const frame = 'f' + id;
    const full = base + frame + '.jpg';
    const button = document.createElement('button');
    const img = new Image(320, 180);
    img.alt = name;
    img.decoding = 'async';
    thumbs.push(() => {
      // Frame zero already appears on the monitor. Reuse its original.
      if (index) {
        img.sizes = '(max-width: 800px) 26vw, min(11.5vw, 153px)';
        img.srcset = base + 'thumbs/' + frame + '.webp 320w, ' + full + ' 1024w';
      }
      img.src = full;
    });
    button.append(img, time.slice(0, 5));
    button.onclick = () => {
      for (const item of strip.children) item.setAttribute('aria-pressed', String(item === button));
      const animate = index || document.activeElement === button;
      // Replacing the handler also cancels a pending cue on rapid changes.
      still.onload = null;
      if (still.getAttribute('src') !== full) still.src = full;
      if (animate) {
        if (still.complete) reveal();
        else still.onload = reveal;
      }
      still.alt = name;
      get('time').textContent = 'CUT 0' + (index + 1) + '　/　' + time;
      get('shotName').textContent = name;
      get('shotCopy').textContent = description;
    };
    strip.append(button);
  });
  strip.firstElementChild.click();

  function loadStrip() { thumbs.splice(0).forEach(load => load()); }
  if (typeof IntersectionObserver !== 'function') return loadStrip();
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    loadStrip();
  }, {rootMargin: '420px 0px'});
  observer.observe(strip);
  window.addEventListener('beforeprint', loadStrip, {once: true});
}
