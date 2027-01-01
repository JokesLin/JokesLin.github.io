(() => {
  const get = id => document.getElementById(id);
  const base = '../../assets/film/';
  const shots = [
    [10,'种子苏醒','先让光圈找到种子。金色只占画面很小的一块，让视线有一个可以追随的起点。'],
    [22,'校园缩到掌心','镜头升高，一座校园摊开在眼前。沙盘保留建筑之间的高差，让下一次推进有地方可去。'],
    [31,'穿过玻璃','温室的支架把光线切成几段。顺着明亮的那条路看过去，桥的轮廓已经出现。'],
    [49,'纸上起桥','笔记本中缝向上拱起。桥洞露出另一座真实的桥，纸面和湖面的空间在这里接上。'],
    [58,'走到观音湖','现在让观众看清这座桥。水面接住上一镜的纸张，校园从模型恢复到人的尺度。'],
    [73,'还差一分钟','07:59。镜头把宏大的招募任务突然缩小成一个早八问题，小白车还有座吗？'],
    [85,'补给已送达','餐箱、单据和一顿拼好饭。把午餐当作物资交接来拍，越是一本正经，笑点越成立。'],
    [118,'光落在片名上','最后把界面留在身后。片头光圈里的那一点暖色，到这里已经铺满了树林。']
  ];
  function select(group, index) {
    [...get(group).children].forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
  }
  initFilmStrip(base, shots.map(([sec, name, description]) => {
    const time = '0' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + '.50';
    return [sec, time, name, description];
  }));

  const scenes = [
    ['s12_bridge',49,'分镜先画了一道绿色桥拱。成片把拱门折进笔记本，桥洞里提前露出实景，让纸桥能接到观音湖。'],
    ['s18_bus',73,'初稿用满屏提示制造紧张。成片把信息压到翻页钟和座位数上，07:59 和 2/6 就够讲完一个小故事。'],
    ['s20_bento',85,'初稿直接写出“理智回满”。成片把笑点交给一张送餐单，观众先看到补给箱，再认出熟悉的午饭。']
  ];
  [...get('scenes').children].forEach((button,i) => {
    button.onclick = () => {
      const [board,sec,copy] = scenes[i];
      select('scenes',i);
      get('before').src = base + board + '.jpg';
      get('after').src = base + 'f' + sec + '.jpg';
      get('choice').textContent = copy;
    };
  });
  get('scenes').firstElementChild.click();
  get('wipe').oninput = e => e.target.parentElement.style.setProperty('--split',e.target.value + '%');
  const play = get('play'), close = get('closeFilm');
  play.onclick = () => {
    window.PRTSAudio?.setMediaActive(true);
    const player = document.createElement('iframe');
    player.title = '循光入林 · 哔哩哔哩播放器';
    player.allow = 'autoplay; fullscreen; picture-in-picture';
    player.src = 'https://player.bilibili.com/player.html?bvid=BV1piSjz4EuV&page=1&autoplay=1&danmaku=0';
    play.hidden = true;
    close.hidden = false;
    play.after(player);
    player.focus({preventScroll:true});
    close.onclick = () => {
      player.remove();
      window.PRTSAudio?.setMediaActive(false);
      close.hidden = true;
      play.hidden = false;
      play.focus({preventScroll:true});
    };
  };
})();
