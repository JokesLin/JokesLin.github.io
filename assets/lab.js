(async () => {
  const get = id => document.getElementById(id);
  const film = get('labFilmVideo');
  const play = get('play');
  const journalTitle = document.title;
  const pad = n => String(n).padStart(2,'0');
  const duration = seconds => pad(Math.floor(seconds / 60)) + ':' +
    String(seconds % 60).replace(/^(\d)(?=\.|$)/,'0$1');
  const filmHash = id => id === 'arrival' ? '#film' : '#film/' + id;
  let current = 0;
  let papers = [];

  function cover(visible) {
    play.hidden = !visible;
    film.controls = !visible;
  }
  function start() {
    cover(false);
    film.play().catch(error => {
      if (error.name === 'AbortError') return;
      syncFilmAudio();
      if (error.name === 'NotAllowedError') cover(true);
      else get('filmError').hidden = false;
    });
  }
  play.addEventListener('click', () => {
    start();
    film.focus({preventScroll:true});
  });
  film.addEventListener('playing', () => {
    cover(false);
    get('filmError').hidden = true;
  });
  film.addEventListener('error', () => {
    cover(false);
    get('filmError').hidden = false;
  });
  cover(film.paused && !film.currentTime && !film.error);

  // 连播时，浏览器先触发 pause 再触发 ended。两集之间保持背景音乐静音。
  function canAdvance() {
    return get('autoplay').checked && current + 1 < papers.length;
  }
  function syncFilmAudio() {
    window.PRTSAudio?.setMediaActive(!film.error && (film.ended ? canAdvance() : !film.paused));
  }
  for (const event of ['play','pause','error']) film.addEventListener(event, syncFilmAudio);
  window.addEventListener('pageshow', syncFilmAudio);
  syncFilmAudio();

  // 期刊数据不可用时，保留播放器和六个影片直链。
  const response = await fetch('./data.json');
  if (!response.ok) throw Error('journal');
  papers = await response.json();
  const number = i => String(i+1).padStart(3,'0');
  const total = papers.reduce((sum,paper) => sum + paper.film.seconds, 0);
  get('seriesTime').textContent = pad(papers.length) + '　/　' + duration(total);

  const episodes = papers.map(({id,film}, i) => {
    const a = document.createElement('a');
    a.href = filmHash(id);
    const img = new Image(160,90);
    img.src = 'stills/' + id + '.jpg';
    img.alt = '';
    const label = document.createElement('span');
    const code = document.createElement('small');
    code.textContent = 'EP.' + pad(i+1) + '　/　' + duration(film.seconds);
    label.append(code,film.title);
    a.append(img,label);
    a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      watch(i);
    });
    return a;
  });
  get('episodes').replaceChildren(...episodes);
  get('stepper').hidden = get('autoplayLabel').hidden = false;
  const links = papers.map((paper,i) => {
    const a = document.createElement('a');
    a.href = '#' + paper.id;
    const label = document.createElement('small');
    label.textContent = 'AP–' + number(i) + '　/　' + paper.dept;
    a.append(label,paper.title);
    get('contents').append(a);
    return a;
  });

  function select(index) {
    const paper = papers[index], next = papers[(index + 1) % papers.length];
    const {id,film:episode} = paper;
    current = index;
    for (const items of [links,episodes]) {
      items.forEach((a,i) => {
        if (i === index) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    }
    // 同一集在报告和播放器之间切换时，保留进度和字幕选择。
    if (film.error || film.getAttribute('src') !== id + '.mp4') {
      film.pause();
      film.poster = id + '.jpg';
      film.querySelector('track').src = id + '.vtt';
      // 只更新 src。显式调用 load() 会让部分浏览器忽略 preload="none"。
      film.querySelector('a').href = id + '.mp4';
      film.src = id + '.mp4';
      cover(true);
      get('filmError').hidden = true;
    }
    get('filmCode').textContent = 'EP.' + pad(index+1) + '　/　' + duration(episode.seconds);
    get('labFilmTitle').textContent = episode.title;
    get('filmTeaser').textContent = episode.teaser;
    play.setAttribute('aria-label','播放《' + episode.title + '》，' + episode.seconds + ' 秒');
    get('filmFile').href = id + '.mp4';
    get('filmPaperLink').href = '#' + id;
    get('prevFilm').disabled = index === 0;
    get('nextFilm').disabled = index === papers.length - 1;
    get('paperFilmLink').href = filmHash(id);
    get('paperFilmLink').textContent = '观看短片《' + episode.title + '》 ↑';
    get('paperFilmLink').hidden = false;
    get('headline').textContent = paper.title;
    get('serial').textContent = 'AP–2026–' + number(index) + '　/　' + paper.dept;
    for (const field of ['abstract','method','observation','conclusion']) get(field).textContent = paper[field];
    get('note').textContent = '1　' + paper.note;
    get('next').href = '#' + next.id;
    get('next').textContent = '下一篇　' + next.title + ' →';
    get('caption').textContent = '图 1　' + paper.caption + '（模拟）';
    const max = Math.max(...paper.series.map(row=>row[1]));
    get('bars').replaceChildren(...paper.series.map(([label,n]) => {
      const row = document.createElement('div');
      const bar = document.createElement('i');
      bar.style.width = (100*n/max) + '%';
      const value = document.createElement('b');
      value.textContent = n + ' ' + paper.unit;
      row.append(label,bar,value);
      return row;
    }));
  }

  function showPlayer() {
    get('film').scrollIntoView({behavior:'instant'});
  }
  // 手选在点击事件内开始播放。连播不抢焦点，也不逐集堆积历史记录。
  function watch(index, continuous = false) {
    const {id,film:episode} = papers[index];
    const hash = filmHash(id);
    if (location.hash !== hash) {
      if (continuous) history.replaceState(null,'',hash);
      else history.pushState(null,'',hash);
    }
    select(index);
    document.title = episode.title + ' · 非正常现象研究所';
    if (!continuous) showPlayer();
    start();
  }
  get('prevFilm').onclick = () => watch(current - 1);
  get('nextFilm').onclick = () => watch(current + 1);
  film.addEventListener('ended', () => {
    if (canAdvance()) watch(current + 1,true);
    else syncFilmAudio();
  });

  function showReport() {
    film.pause();
    get('report').scrollIntoView({behavior:'instant'});
    get('headline').focus({preventScroll:true});
    window.PRTSMotion?.play(get('bars'),'cut-in');
  }
  function navigate() {
    const hash = location.hash;
    const onFilm = hash === '#film' || hash.startsWith('#film/');
    const id = hash.replace(/^#(film\/)?/,'');
    const index = papers.findIndex(item => item.id === id);
    if (hash === '#papers' || hash === '#report') {
      select(current);
      document.title = journalTitle;
      film.pause();
      if (hash === '#report') showReport();
      else get('papers').scrollIntoView({behavior:'instant'});
      return;
    }
    select(Math.max(0,index));
    const paper = papers[current];
    const title = onFilm ? paper.film.title : paper.title;
    document.title = onFilm || index >= 0 ? title + ' · 非正常现象研究所' : journalTitle;
    if (onFilm) showPlayer();
    else if (index >= 0) showReport();
  }
  // 同一锚点再次被点击时浏览器不会触发 hashchange。
  function revisit(e) {
    if (e.target.closest('a')?.hash === location.hash) navigate();
  }
  get('contents').addEventListener('click', revisit);
  get('filmPaperLink').addEventListener('click', revisit);
  get('paperFilmLink').addEventListener('click', revisit);
  get('print').onclick = () => window.print();
  window.addEventListener('hashchange',navigate);
  navigate();
})().catch(() => {
  document.getElementById('filmPaperLink').hidden = true;
  document.getElementById('headline').textContent = '期刊加载失败，请刷新重试。';
});
