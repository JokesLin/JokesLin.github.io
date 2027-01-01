(() => {
  const get = id => document.getElementById(id);
  const base = '../../assets/forest-hour/';

  const shots = [
    ['02', '00:02.1', '三方联名黑卡', '纯黑曜石底场之上，官方《明日方舟》字标、福建农林大学校徽真迹与 P3R 标志同列，先用 1936—2026 的克制底纹定住全片秩序。'],
    ['04', '00:04.8', '六拍机械时钟', '在 2.39:1 电影遮幅与 PRTS 瑞士网格里，右侧机械表盘按六记重拍离散跳格。指针咬住 00:00:00 的瞬间，遮幅弹开直冲主旋律。'],
    ['06', '00:06.4', '五切平面坠落', '电光蓝与纸白切开双点透视峡谷，罗德岛城楼顺着中轴直坠，下方隐现金山校区东大门线稿，拉开五切卡点平面袭的第一拍。'],
    ['11', '00:11.6', '黑曜岩激光篆刻', '抛弃低模程序化 3D，改为 4K 湿黑曜岩棚拍底板，通过四点透视把官方校徽与「福建农林大学」真迹蚀刻进拉丝钛金属机身。'],
    ['13', '00:13.5', '蓝白律动校徽', '红黑 WAKE!! 字爆之后，源石切面晶核与官方福农校徽落入同心蓝白环，随四拍 Funk 贝斯精准缩放轻摆。'],
    ['17', '00:17.1', '暗夜绿月春晖桥', '从逸夫图书馆的明朗日光切入观音湖影时间：压暗午夜天幕与环境底绿，让更绿的满月和冷月轮廓下的春晖桥清楚浮现。'],
    ['21', '00:21.1', '明德楼 P3R 蒙版', '以真实明德楼航拍做 P3R 画风重绘后扫覆电光蓝白蒙版，屋顶校名依然清晰可辨；随即左侧 SECTOR 竖栏化作百叶向右推开下一幕。'],
    ['29', '00:29.8', '19:36 水下终版', '观音湖水下焦散与浮叶光斑铺满右半幅，左侧竖向播放器停在建校年份彩蛋 ▶ 19:36，完成三方联名最终落版。']
  ];

  function select(group, index) {
    [...get(group).children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  }

  initFilmStrip(base, shots);

  const scenes = [
    [
      'b_mingde',
      'f21',
      '左侧为明德楼 4K 航拍实拍，右侧先经 P3R 画风重绘清掉车辆与杂噪，再过电光蓝白赛璐璐蒙版，既守住高反差平面质感，又一眼认出福农主楼。'
    ],
    [
      'b_relic',
      'f11',
      '左侧为素面湿黑曜岩棚拍底板；右侧按机身斜面的四点透视把 300-DPI 校徽与「福建农林大学」真迹蚀刻并叠加法线微倒角，让笔画随冷青光带自然反光。'
    ],
    [
      'b_hall',
      'f22',
      '左侧为红顶大礼堂实拍；右侧统一 P3R 暖金斜阳画风并清除院内电动车，同时让上一镜的蓝色 SECTOR 竖栏向右滑开，把金色阳光直接带进画面。'
    ]
  ];

  [...get('scenes').children].forEach((button, i) => {
    button.onclick = () => {
      const [beforeId, afterId, copy] = scenes[i];
      select('scenes', i);
      get('before').src = base + beforeId + '.jpg';
      get('after').src = base + afterId + '.jpg';
      get('choice').textContent = copy;
    };
  });
  get('scenes').firstElementChild.click();

  get('wipe').oninput = e => e.target.parentElement.style.setProperty('--split', e.target.value + '%');

  const play = get('play'), close = get('closeFilm');
  play.onclick = () => {
    window.PRTSAudio?.setMediaActive(true);
    const player = document.createElement('iframe');
    player.title = '林间影时 · 哔哩哔哩播放器';
    player.allow = 'autoplay; fullscreen; picture-in-picture';
    player.src = 'https://player.bilibili.com/player.html?bvid=BV11k2LzQEc4&page=1&autoplay=1&danmaku=0';
    play.hidden = true;
    close.hidden = false;
    play.after(player);
    player.focus({preventScroll: true});
    close.onclick = () => {
      player.remove();
      window.PRTSAudio?.setMediaActive(false);
      close.hidden = true;
      play.hidden = false;
      play.focus({preventScroll: true});
    };
  };
})();
