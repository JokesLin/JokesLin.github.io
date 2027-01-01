(() => {
  const get = id => document.getElementById(id);
  const paper = get('paper'), toc = get('toc');
  const prefsKey = 'rl_novel_prefs';
  const saved = Fiction.load(prefsKey);
  const themes = [...document.querySelectorAll('.reader-tools [data-theme]')];
  let size = Number(saved?.fontSize) || 18;
  let theme = themes.some(b => b.dataset.theme === saved?.theme) ? saved.theme : 'light';
  let current = -1, request = 0, timer;
  function apply() {
    size = Math.min(26, Math.max(14, size));
    paper.style.fontSize = size + 'px';
    paper.dataset.theme = theme;
    get('larger').disabled = size >= 26;
    get('smaller').disabled = size <= 14;
    themes.forEach(b => b.setAttribute('aria-pressed', b.dataset.theme === theme));
    Fiction.save(prefsKey, {fontSize:size, theme});
  }
  get('smaller').onclick = () => { size -= 2; apply(); };
  get('larger').onclick = () => { size += 2; apply(); };
  themes.forEach(b => b.onclick = () => { theme = b.dataset.theme; apply(); });
  apply();

  get('share').onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      const status = get('status');
      status.textContent = '已复制本篇链接';
      status.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => status.classList.remove('show'), 1600);
    } catch { window.prompt('复制本篇链接', location.href); }
  };
  function expand(open) {
    toc.hidden = !open;
    get('contents').textContent = open ? '收起 ↑' : '目录 ↓';
    get('contents').setAttribute('aria-expanded', open);
  }
  get('contents').onclick = () => expand(toc.hidden);
  toc.onclick = event => { if (event.target.closest('a')) expand(false); };

  // Only support the manuscript's headings, quotes, scene breaks and emphasis.
  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function typeset(story, text, total) {
    const body = document.createDocumentFragment();
    body.append(element('small', '第一季　 /　 第 ' + story.id + ' 篇　·　共 ' + total + ' 篇'), element('h1', story.title));
    let quote;
    for (let line of text.split(/\r?\n/)) {
      line = line.trim();
      if (!line || line.startsWith('# ')) continue;
      if (line === '---') { body.append(document.createElement('hr')); quote = null; continue; }
      const p = document.createElement('p');
      if (line.startsWith('>')) {
        if (!quote) { quote = document.createElement('blockquote'); body.append(quote); }
        quote.append(p);
        line = line.slice(1).trim();
        const speaker = line.match(/^(?:[\u4e00-\u9fff]{1,4}：|【群公告】)/);
        if (speaker) { p.append(element('b', speaker[0])); line = line.slice(speaker[0].length).trim(); }
      } else {
        quote = null;
        body.append(p);
      }
      line.split('**').forEach((part, i) => p.append(i % 2 ? element('strong', part) : part));
    }
    paper.replaceChildren(body);
  }

  Fiction.catalogue.then(({stories,title}) => {
    stories.forEach(s => {
      const a = element('a', s.id + '　' + s.title);
      a.href = Fiction.url(s.id);
      toc.append(a);
    });
    async function route() {
      const id = location.hash.match(/^#s1\/(\d\d)$/)?.[1];
      const index = stories.findIndex(s => s.id === id);
      if (index < 0) {
        location.replace(new URL('../worlds/#episodes', location.href));
        return;
      }
      const token = ++request;
      const story = stories[index];
      current = index;
      document.title = story.title + ' · ' + title + ' · Joke Lin';
      expand(false);
      [...toc.children].forEach((a,i) => {
        if (i === index) a.setAttribute('aria-current','page');
        else a.removeAttribute('aria-current');
      });
      const prev = stories[index-1], next = stories[index+1];
      get('prev').href = prev ? Fiction.url(prev.id) : '../worlds/#episodes';
      get('prev').textContent = prev ? '← 上一篇 · ' + prev.title : '← 第一季目录';
      get('next').href = next ? Fiction.url(next.id) : '../worlds/';
      get('next').textContent = next ? '下一篇 · ' + next.title + ' →' : '全季完 · 回到今天不喝 →';
      get('next').parentElement.hidden = false;
      paper.textContent = '正在翻开《' + story.title + '》…';
      window.scrollTo(0,0);
      try {
        const text = await (await Fiction.get(story.file)).text();
        if (token !== request) return;
        typeset(story, text, stories.length);
        Fiction.remember(id);
        paper.focus({preventScroll:true});
      } catch {
        if (token === request) paper.textContent = '本篇未能载入，请刷新重试。';
      }
    }
    window.addEventListener('hashchange', route);
    document.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || document.querySelector('dialog[open]')) return;
      if (e.target.closest('.bgm-player, input, select, textarea')) return;
      if (e.key === 'Escape') expand(false);
      const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (delta && stories[current+delta]) location.href = Fiction.url(stories[current+delta].id);
    });
    route();
  }).catch(() => { paper.textContent = '目录未能载入，请刷新重试。'; });
})();
