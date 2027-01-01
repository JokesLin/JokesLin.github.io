(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('setup'), output = get('result');
  const builtIn = [
    ['小食堂','茶叶蛋和豆浆',5,4,1,'清淡','堂食'],
    ['粥铺','皮蛋瘦肉粥',9,18,2,'清淡','外卖'],
    ['沙县小吃','拌面配扁肉',12,9,3,'清淡','堂食'],
    ['煲仔铺','黄焖鸡米饭',19,25,4,'清淡','外卖'],
    ['小食堂','番茄炒蛋盖饭',10,7,3,'清淡','堂食'],
    ['饺子馆','白菜猪肉水饺',16,22,3,'清淡','外卖'],
    ['街角面馆','牛肉汤面加蛋',21,12,4,'清淡','堂食'],
    ['大碗饭','双拼烧腊饭',25,26,5,'清淡','外卖'],
    ['手抓饼摊','香辣鸡蛋饼',7,6,2,'香辣','堂食'],
    ['巷口粉店','酸辣粉',12,20,3,'香辣','外卖'],
    ['川菜馆','麻婆豆腐盖饭',14,10,3,'香辣','堂食'],
    ['小食堂','香辣鸡腿饭',13,8,4,'香辣','堂食'],
    ['辣味食堂','辣椒炒肉饭',18,24,4,'香辣','外卖'],
    ['夜宵档','麻辣香锅配饭',26,35,5,'香辣','外卖'],
    ['街角面馆','红油抄手',15,16,2,'香辣','外卖'],
    ['大碗饭','辣子鸡双人份',31,22,5,'香辣','堂食']
  ].map(([place,name,price,wait,size,taste,mode]) => ({place,name,price,wait,size,taste,mode}));
  const storageKey = 'jl_meals_v1';
  let custom = [], history = [];
  function valid(m) {
    return m && ['place','name','taste','mode'].every(k=>typeof m[k] === 'string') &&
      ['price','wait','size'].every(k=>Number.isFinite(m[k]) && m[k]>0);
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved?.custom)) custom = saved.custom.filter(valid);
    if (Array.isArray(saved?.history)) history = saved.history.filter(m=>valid(m) && Number.isFinite(m.when)).slice(0,30);
  } catch { get('storage').textContent = '无法读取本地记录，当前使用临时菜单。'; }
  function save() {
    try {
      localStorage.setItem(storageKey,JSON.stringify({custom,history}));
      get('storage').textContent = '';
    } catch { get('storage').textContent = '浏览器未允许保存，本次改动仅在此页有效。'; }
  }
  const date = n => new Date(n).toLocaleString('zh-CN',{hour12:false});
  function list(id, items, empty) {
    const node = get(id);
    node.replaceChildren();
    if (!items.length) node.textContent = empty;
    items.forEach((m,i) => {
      const row = document.createElement('li');
      const info = document.createElement('div'), sub = document.createElement('small');
      sub.textContent = (m.when ? date(m.when) + ' · ' : '') + m.mode + ' · ' + m.taste + ' · ' + m.wait + ' 分钟 · 份量 ' + m.size;
      info.append(m.place + ' · ' + m.name + '　¥' + m.price,sub);
      row.append(info);
      if (id === 'custom') {
        const remove = document.createElement('button');
        remove.className = 'rl-btn';
        remove.textContent = '删除';
        remove.setAttribute('aria-label','删除' + m.place + m.name);
        remove.onclick = () => {
          custom.splice(i,1);
          get('notice').textContent = '已移除这道餐食。';
          refresh();
        };
        row.append(remove);
      }
      node.append(row);
    });
  }
  function showHistory() {
    list('history',history,'还没有接受的餐食。');
    get('clear').hidden = !history.length;
  }
  function refresh() {
    save();
    list('custom',custom,'还没有添加餐食。');
    showHistory();
    reset();
  }
  get('addMeal').onsubmit = e => {
    e.preventDefault();
    const item = Object.fromEntries(new FormData(e.target));
    for (const key of ['name','place']) item[key] = item[key].trim();
    for (const key of ['price','size','wait']) item[key] = Number(item[key]);
    if (!item.place || !item.name) { get('notice').textContent = '请输入餐厅和菜名。'; return; }
    if (custom.some(m=>m.name === item.name && m.place === item.place && m.mode === item.mode)) {
      get('notice').textContent = '此店已有同名、同方式的餐食。要改价格请先删除原条目。';
      return;
    }
    custom.unshift(item);
    e.target.reset();
    get('notice').textContent = '已加入候选菜单。';
    refresh();
  };
  get('clear').onclick = () => {
    if (!confirm('清空本机所有摄食记录？自选菜单会保留。')) return;
    history = [];
    refresh();
  };

  let pending = [], current = null, timer;
  const levels = ['只想垫一口','有一点饿','想吃顿正餐','饿得很认真','能吃下一头牛'];
  function reset() {
    clearTimeout(timer);
    current = null;
    pending = [];
    output.classList.remove('working','ready');
    get('ticket').textContent = 'AP　/　FOOD LAB';
    get('stamp').textContent = '待采样';
    get('outcome').hidden = true;
    get('dish').textContent = '今天，吃什么？';
    get('reason').textContent = '填好条件生成报告，也可以把常吃的店和菜加入下方菜单。';
    const n = form.elements.hunger.value;
    get('level').textContent = n + ' / 5　' + levels[n-1];
    const mode = form.elements.mode;
    mode.disabled = form.elements.indoors.checked;
    if (mode.disabled) mode.value = '外卖';
  }
  form.oninput = reset;
  function assess(m,p) {
    const ratio = m.price / p.budget;
    const comfort = 100 - 18 * Math.abs(m.size - p.hunger);
    const fit = Math.round(100 - 40*ratio);
    const speed = 100 - 40*m.wait / p.time;
    const score = Math.round(p.tight ? .25*comfort + .6*fit + .15*speed : .55*comfort + .2*fit + .25*speed);
    const risk = ratio >= .9 ? '高' : ratio >= .65 ? '中等' : '低';
    const metrics = [['预算符合度',fit+'%'],['饥饿缓解度',comfort+'%'],['精神慰藉度',score+'%'],['月底生存风险',risk]];
    return {meal:m,score,metrics,balance:Number((p.budget-m.price).toFixed(1)),tight:p.tight};
  }
  function shortlist(p) {
    const words = p.avoid.trim().split(/[\s、,，;；]+/).filter(Boolean).map(w=>w.toLowerCase());
    const recent = history.slice(0,3).map(m=>m.name);
    const filters = [
      [m=>m.price <= p.budget,'预算内没有餐食。可添加更便宜的选择或提高预算。'],
      [m=>m.wait <= p.time,'预算内的餐食都需要等更久。试着放宽等候时间。'],
      [m=>!p.taste || m.taste === p.taste,'符合价格和时间的餐食没有这种口味。试试“都可以”。'],
      [m=>!p.mode || m.mode === p.mode,'当前用餐方式没有匹配项。可调整出门意愿、用餐方式或新增餐食。'],
      [m=>!words.some(w=>(m.place+' '+m.name).toLowerCase().includes(w)),'排除词挡住了所有候选。删去一两个词再试。'],
      [m=>!p.recent || !recent.includes(m.name),'剩下的菜最近都吃过。可以取消排除最近三道菜。']
    ];
    let pool = custom.concat(builtIn);
    for (const [test,reason] of filters) {
      pool = pool.filter(test);
      if (!pool.length) return reason;
    }
    pending = pool.map(m=>assess(m,p)).sort((a,b)=>b.score-a.score || a.meal.price-b.meal.price);
    return '';
  }
  function display(retry) {
    let index = 0;
    if (retry) {
      let roll = Math.random() * pending.reduce((n,c)=>n+c.score,0);
      while (index < pending.length-1 && (roll -= pending[index].score) > 0) index++;
    }
    current = pending.splice(index,1)[0];
    const {meal:m,metrics,balance,tight} = current;
    pending = pending.filter(c => c.meal.name !== m.name);
    output.classList.add('ready');
    get('ticket').textContent = 'AP　/　' + String(Date.now()).slice(-6);
    get('stamp').textContent = '趣味报告';
    get('dish').textContent = m.name;
    get('reason').textContent = m.place + ' · ' + m.mode + ' · ' + m.taste + ' · ¥' + m.price + ' · 约 ' + m.wait +
      ' 分钟。' + (tight ? '月底优先保住钱包，' : '按当前预算，') + '还剩 ' + balance + ' 元。建议结束漫长的菜单巡逻。';
    get('metrics').replaceChildren(...metrics.map(([label,v]) => {
      const row = document.createElement('div'), title = document.createElement('dt'), value = document.createElement('dd');
      title.textContent = label;
      value.textContent = v;
      row.append(title,value);
      return row;
    }));
    get('accept').disabled = false;
    get('retry').disabled = !pending.length;
    get('status').textContent = pending.length ? '还有 ' + pending.length + ' 个备选，本轮复议不重复。' : '本轮没有其他菜了。调整条件可以重新开始。';
    get('outcome').hidden = false;
    window.PRTSMotion.play(get('metrics'),'cut-in');
  }
  form.onsubmit = e => {
    e.preventDefault();
    reset();
    const prefs = Object.fromEntries(new FormData(form));
    if (prefs.indoors) prefs.mode = '外卖';
    const error = shortlist(prefs);
    output.focus({preventScroll:true});
    if (innerWidth <= 800) output.scrollIntoView({block:'start'});
    if (error) {
      get('dish').textContent = '暂时无解';
      get('stamp').textContent = '0 个候选';
      get('reason').textContent = error;
      return;
    }
    const steps = ['采集受试者状态','建立候选菜单','审查经济能力','排除近期重复','计算主观幸福指数'];
    output.classList.add('working');
    get('reason').textContent = '';
    function step() {
      if (!steps.length || window.PRTSMotion.isOff()) {
        output.classList.remove('working');
        display(false);
        return;
      }
      get('dish').textContent = steps.shift();
      timer = setTimeout(step,180);
    }
    step();
  };
  get('retry').onclick = () => { if (pending.length) display(true); };
  get('accept').onclick = () => {
    if (!current || get('accept').disabled) return;
    history.unshift({...current.meal,when:Date.now()});
    history = history.slice(0,30);
    save();
    showHistory();
    get('accept').disabled = true;
    get('status').textContent = '已接受，记入本次摄食记录。' + (pending.length ? '' : ' 本轮备选已用完。');
  };
  get('poster').onclick = () => {
    if (!current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    function line(text,y,size,bold=false) {
      ctx.font = (bold ? '700 ' : '400 ') + size + 'px Arial, "PingFang SC", sans-serif';
      ctx.fillText(text,100,y,880);
    }
    ctx.fillStyle = '#ffab60';
    ctx.fillRect(0,0,1080,1350);
    ctx.fillStyle = '#fff9ed';
    ctx.fillRect(52,52,976,1246);
    ctx.fillStyle = '#301c12';
    line('非正常现象研究所　／　今日摄食决策报告',158,38,true);
    line(get('ticket').textContent,245,32);
    line(current.meal.name,448,104,true);
    line(current.meal.mode + '　·　¥' + current.meal.price + '　·　约 ' + current.meal.wait + ' 分钟',552,44);
    current.metrics.forEach(([key,v],i) => {
      ctx.fillRect(100,640+i*110,880,2);
      line(key,712+i*110,39);
      ctx.textAlign = 'right';
      ctx.fillText(v,980,712+i*110);
      ctx.textAlign = 'left';
    });
    line('建议受试者停止浏览菜单，尽快进食。',1170,42,true);
    line('FOOD LAB　/　虚构实验 · 趣味评分仅供娱乐',1240,30);
    const a = document.createElement('a');
    a.download = '今日摄食报告.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };
  list('defaults',builtIn,'');
  list('custom',custom,'还没有添加餐食。');
  showHistory();
  reset();
})();
