// The season catalogue and the last opened episode are shared by all three pages.
const Fiction = (() => {
  const base = new URL('../content/novel/', document.currentScript.src);
  const key = 'rl_novel_s1';
  const url = id => new URL('#s1/' + id, base).href;
  const get = async file => {
    const response = await fetch(new URL(file, base));
    if (!response.ok) throw Error(file);
    return response;
  };
  const catalogue = get('data.json').then(r => r.json());

  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }
  function resume(link, stories) {
    const sync = () => {
      const last = stories.find(s => s.id === load(key));
      link.href = url((last || stories[0]).id);
      link.textContent = last ? '续读 ' + last.id + ' · ' + last.title + ' →' : '从《调研》读起 →';
      link.hidden = false;
    };
    sync();
    window.addEventListener('pageshow', sync);
    window.addEventListener('storage', sync);
  }
  return { catalogue, get, url, resume, load, save, remember: id => save(key, id) };
})();
