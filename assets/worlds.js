(() => {
  const get = id => document.getElementById(id);
  const list = get('episodesList'), people = get('people');
  Fiction.catalogue.then(({stories, cast}) => {
    Fiction.resume(get('resume'), stories);
    list.replaceChildren();
    const clearLink = document.createElement('button');
    clearLink.textContent = '显示全部';
    clearLink.onclick = () => filter(null);
    const nodes = stories.map(story => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = Fiction.url(story.id);
      for (const [tag, value] of [['small',story.id],['strong',story.title],['span',story.summary]]) {
        const el = document.createElement(tag);
        el.textContent = value;
        link.append(el);
      }
      item.append(link);
      list.append(item);
      return item;
    });
    let selected;
    function filter(person) {
      selected = person;
      nodes.forEach((node,i) => node.hidden = !!person && !person.episodes.includes(stories[i].id));
      get('count').textContent = (person ? person.name + '　/　' + person.episodes.length : stories.length) + ' 篇';
      if (person) get('count').append('　',clearLink);
      get('selection').textContent = person ? person.name + '　/　' + person.bio : '';
      get('clear').disabled = !person;
      cast.forEach((p,i) => people.children[i].setAttribute('aria-pressed', p === person));
      if (person) {
        const jump = document.createElement('a');
        jump.href = '#episodes';
        jump.textContent = '查看相关 ' + person.episodes.length + ' 篇 ↓';
        get('selection').append(jump);
      }
    }
    cast.forEach(person => {
      const button = document.createElement('button');
      button.textContent = person.name;
      button.onclick = () => filter(selected === person ? null : person);
      people.append(button);
    });
    get('clear').onclick = () => filter(null);
    filter(null);
  }).catch(() => { list.textContent = '目录未能载入，请刷新重试。'; });
})();
