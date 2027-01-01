(() => {
  'use strict';
  const get = id => document.getElementById(id);
  document.querySelectorAll('.short').forEach(clip => {
    const video = clip.querySelector('video');
    const loop = clip.querySelector('input');
    loop.checked = video.loop;
    loop.addEventListener('change', () => { video.loop = loop.checked; });
    loop.closest('label').hidden = false;
    const syncAudio = () => window.PRTSAudio?.setMediaActive(!video.paused && !video.ended && !video.error);
    for (const event of ['play', 'pause', 'ended', 'error']) video.addEventListener(event, syncAudio);
  });

  async function load(collection) {
    const response = await fetch('../' + collection + '/data.json');
    if (!response.ok) throw new Error(collection);
    return response.json();
  }
  function element(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  }
  function entry(href, title, detail) {
    const link = document.createElement('a');
    link.href = href;
    const arrow = element('span', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(element('b', title), element('small', detail), arrow);
    return link;
  }

  Fiction.catalogue.then(({stories}) => {
    const picks = {'01':'雨天表白', '02':'饭桌冷场', '07':'群内立法', '09':'八百米的路'};
    for (const story of stories) {
      if (picks[story.id]) {
        get('novels').append(entry(Fiction.url(story.id), story.id + '　' + story.title, picks[story.id]));
      }
    }
    Fiction.resume(get('resume'), stories);
  }).catch(() => { get('novels').textContent = '选读暂时无法载入，请从全集进入。'; });

  // Only editorial picks from the public catalogue. Browser-only bookmarks never enter this view.
  load('bookmarks').then(({categories}) => {
    const tools = categories.flatMap(group => group.items).filter(item => item.kit && /^https?:\/\//i.test(item.url));
    for (const [key, name] of [['research','田野与文献'], ['writing','整理与写作'], ['making','代码与发布']]) {
      const items = tools.filter(tool => tool.kit.group === key);
      if (!items.length) continue;
      const group = document.createElement('section');
      group.append(element('h3', name));
      for (const item of items) {
        const link = entry(item.url, item.name, item.kit.note);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        group.append(link);
      }
      get('toolGroups').append(group);
    }
  }).catch(() => { get('toolGroups').textContent = '暂时无法读取工具选录，请稍后重试。'; });
})();
