// Both radio prototypes use the same grille and frequency scale.
(() => {
  const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Shanghai', timeStyle:'medium'});
  const display = document.getElementById('clock');
  let timer;
  function tick() { display.textContent = 'FUZHOU  /  ' + clock.format(new Date()); }
  function syncClock() {
    clearInterval(timer);
    tick();
    if (!document.hidden) timer = setInterval(tick, 1000);
  }
  document.addEventListener('visibilitychange', syncClock);
  syncClock();

  // Round dashes repeat the original three concentric circles at 11.6-unit intervals.
  // End each row inside the last gap so that the edge holes stay whole.
  const rows = [];
  for (let r = -21; r <= 21; r++) {
    const y = 10.05 * r;
    const offset = r % 2 / 2;
    const reach = Math.sqrt(214 ** 2 - y ** 2) / 11.6;
    const start = Math.ceil(-reach - offset);
    const end = Math.floor(reach - offset);
    rows.push('M' + (220 + 11.6 * (start + offset)) + ' ' + (220 + y) + 'h' + ((end - start) * 11.6 + 1));
  }
  const holes = document.getElementById('holes');
  holes.setAttribute('d', rows.join(''));

  // One path for each tick weight. Keep the original SVG coordinate system for dragging.
  const ticks = document.getElementById('ticks');
  const scale = document.getElementById('scale');
  for (const [step, height, width, color] of [[10,32,1.7,'#fffce6'], [5,24,.92,'#fffce6'], [1,14,.92,'#c2c1ae']]) {
    let d = '';
    for (let i = 0; i <= 100; i += step) {
      if (step === 10 || i % (step === 5 ? 10 : 5)) d += 'M' + (4 * i) + ' 0v' + height;
    }
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', d);
    line.setAttribute('stroke', color);
    line.setAttribute('stroke-width', width);
    ticks.append(line);
  }
  for (let i = 0; i <= 100; i += 20) {
    const label = document.createElement('small');
    label.textContent = 88 + i / 5;
    label.style.left = i + '%';
    scale.append(label);
  }
})();
