/* ================================================================
   全局音频控制台 — assets/bgm.js
   - 首页与子页面共享同一状态（localStorage: rl_prts_audio）
   - 默认播放随站托管的音乐，受限时等待用户交互，加载失败时使用内置合成曲
   - 外部曲目留空时不发请求（避免 404），填入 GitHub Releases / R2 直链即启用
   - 已移除全局 Space 键劫持，不影响阅读翻页
   ================================================================ */
;(function () {
  'use strict';

  /*
   * 如何接入原曲音频：
   * 将音频上传至 GitHub Releases 或 Cloudflare R2 后，把直链填入对应曲目的 file 字段即可。
   */
  var BGM_LIST = [
    {
      title: 'Life of Riley',
      artist: 'Kevin MacLeod',
      file: new URL('audio/life-of-riley.mp3', document.currentScript.src).href,
      tag: '本站',
      loop: true
    },
    {
      title: '林间晴光',
      artist: '电钢琴与轻弦',
      type: 'synth',
      tag: '内置'
    },
    {
      title: 'Ashes',
      artist: 'Stellar',
      file: '', // 例：'https://github.com/JokesLin/JokesLin.github.io/releases/download/media-v1/ashes.mp3'
      tag: '待接入'
    },
    {
      title: 'Closer',
      artist: 'The Chainsmokers',
      file: '',
      tag: '待接入'
    },
    {
      title: 'Contact',
      artist: 'Lulleaux & Giang Pham',
      file: '',
      tag: '待接入'
    },
    {
      title: 'My Personal Song',
      artist: 'Original Archive',
      file: '',
      tag: '待接入'
    },
    {
      title: 'Relax',
      artist: 'Junona Boys',
      file: '',
      tag: '待接入'
    }
  ];

  var LS_KEY = 'rl_prts_audio';
  var POS_KEY = 'rl_prts_audio_bottom';
  var listeners = [];

  function loadState() {
    try {
      var parsed = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function isPlayable(track) {
    return !!(track && (track.type === 'synth' || (track.file && track.file.trim())));
  }

  var saved = loadState();
  var currentIdx = typeof saved.idx === 'number' && saved.idx >= 0 && saved.idx < BGM_LIST.length ? Math.floor(saved.idx) : 0;
  if (!isPlayable(BGM_LIST[currentIdx])) currentIdx = 0;
  // A temporary fallback must not become the saved track on a volume change.
  var preferredIdx = currentIdx;

  var defaultVolume = 0.26;
  var volume = Number.isFinite(saved.vol) ? Math.max(0, Math.min(1, saved.vol)) : defaultVolume;
  var enabled = saved.enabled !== false;
  var mediaActive = false;
  var leaving = false;
  var requestId = 0;
  var notice = '';
  var playing = false;

  /* --- HTML5 Audio for external URLs --- */
  var htmlAudio = new Audio();
  htmlAudio.preload = 'none';
  htmlAudio.volume = volume;
  var loadedFile = '';
  var loadTimer = null;
  var synthIdx = BGM_LIST.findIndex(function (track) { return track.type === 'synth'; });
  var cursorKey = 'jl_riley_position';

  function restorePosition() {
    if (loadedFile !== BGM_LIST[0].file) return;
    try {
      var seconds = Number(sessionStorage.getItem(cursorKey));
      if (Number.isFinite(seconds) && seconds >= 0) htmlAudio.currentTime = seconds;
    } catch (e) {}
  }

  // 《林间晴光》 — 8 eight-beat phrases, 70 BPM. Notes are MIDI pitches.
  // The short melody has room to breathe; each string chord dies away before the next.
  function createScore(ctx, destination) {
    var beat = 60 / 70;
    var length = 8 * beat;
    var lines = [
      // warm strings    piano voicing      [beat, pitch] of the upper line
      [[50,57,66], [62,69,76], [[1.5,71],[2,74],[3.5,69],[5,66],[6.5,64]]],
      [[55,62,71], [59,66,69], [[1,62],[2.5,66],[4,71],[5.5,69]]],
      [[54,62,69], [62,66,73], [[0.5,64],[2,66],[4.5,69],[5,71],[6,74]]],
      [[57,64,71], [61,69,76], [[1.5,73],[3,69],[4,66],[5.5,64]]],
      [[55,62,69], [59,66,71], [[1,62],[2.5,69],[3,71],[5,74],[6.5,76]]],
      [[54,62,69], [61,66,74], [[1.5,74],[3,69],[4.5,66],[5,64],[6,62]]],
      [[52,59,67], [62,67,71], [[1,64],[2,67],[3.5,71],[5.5,69]]],
      [[57,64,69], [61,66,71], [[1.5,66],[2,64],[3.5,61],[5,62]]]
    ];
    function timbre(partials) {
      return ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials));
    }
    var felt = timbre([0,1,0.13,0.063,0.013]);
    var tine = timbre([0,1,0.42,0.16,0.065,0.023]);
    var silk = timbre([0,1,0.24,0.09,0.03]);
    var room = ctx.createGain();
    room.connect(destination);
    // Two short, filtered reflections. No reverb samples, noise loop or feedback.
    var filter = ctx.createBiquadFilter();
    filter.frequency.value = 1650;
    filter.Q.value = 0.5;
    room.connect(filter);
    [0.107, 0.251].forEach(function (seconds, i) {
      var delay = ctx.createDelay(0.3);
      delay.delayTime.value = seconds;
      var level = ctx.createGain();
      level.gain.value = i ? 0.074 : 0.12;
      filter.connect(delay);
      delay.connect(level);
      level.connect(destination);
    });

    function note(when, midi, level, pan, strings) {
      var now = ctx.currentTime;
      var late = Math.max(0, now - when);
      var duration = strings ? 5.9 : 3.65;
      if (late > duration - 0.35) return;
      var start = Math.max(now, when);
      var osc = ctx.createOscillator();
      osc.setPeriodicWave(strings ? silk : felt);
      osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      if (strings) {
        osc.detune.setValueAtTime(pan * 9 - 3, start);
        osc.detune.setTargetAtTime(pan * 9, start, 0.38);
      }
      var amp = ctx.createGain();
      var env = amp.gain;
      // Re-enter a sustained note gently if the user has just followed a link.
      var attack = strings ? 0.74 : 0.009;
      var peak = start + Math.min(attack, (duration - late) * 0.28);
      var gain = level * Math.exp(-late * (strings ? 0.46 : 1.35));
      env.setValueAtTime(0, start);
      env.linearRampToValueAtTime(gain, peak);
      env.exponentialRampToValueAtTime(gain * (strings ? 0.45 : 0.15), peak + (when + duration - peak) * 0.36);
      env.exponentialRampToValueAtTime(0.00001, when + duration);
      osc.connect(amp);
      // A brief, slightly inharmonic strike gives the piano a softer bell attack.
      // Never repeat the strike when resuming a note partway through.
      if (!strings && late < 0.02) {
        var bell = ctx.createOscillator();
        bell.setPeriodicWave(tine);
        bell.frequency.value = osc.frequency.value * 2.007;
        var strike = ctx.createGain();
        strike.gain.setValueAtTime(midi > 71 ? 0.32 : 0.48, start);
        strike.gain.exponentialRampToValueAtTime(0.0001, start + 0.88);
        bell.connect(strike);
        strike.connect(amp);
        bell.start(start);
        bell.stop(start + 0.89);
      }
      if (ctx.createStereoPanner) {
        var side = ctx.createStereoPanner();
        side.pan.value = pan;
        amp.connect(side);
        side.connect(room);
      } else amp.connect(room);
      osc.start(start);
      osc.stop(when + duration + 0.02);
    }

    function phrase(index, start) {
      var line = lines[index % lines.length];
      line[0].forEach(function (pitch, i) {
        note(start + i * 0.075, pitch, [0.068,0.05,0.038][i], [-0.14,0.27,-0.37][i], true);
      });
      // Alternate the broken chords on the second pass.
      var second = index % 16 >= 8;
      var pattern = second ? [0,2,1,0] : [0,1,2,1];
      [0,0.72,2.95,5.9].forEach(function (offset, j) {
        note(start + offset * beat, line[1][pattern[j]], [0.13,0.077,0.055,0.047][j], -0.32 + j * 0.15, false);
      });
      line[2].forEach(function (key, j) {
        // Leave a little more space in the answer to each phrase.
        if (second && j === 1) return;
        var strength = [0.125,0.091,0.111,0.096,0.076][j];
        note(start + key[0] * beat, key[1], strength * (key[1] > 71 ? 0.78 : 1), 0.2, false);
      });
    }
    return { phrase: phrase, length: length, cycle: 16 * length };
  }

  // Only report playback once the browser actually starts its audio clock.
  var synth = (function () {
    var ctx, master, score, next, origin;
    var timer, fadeTimer;
    var requested = false;
    var cursorKey = 'jl_sunlight_position';

    function schedule() {
      clearTimeout(timer);
      if (!requested || !ctx || ctx.state !== 'running') return;
      var now = ctx.currentTime;
      if (!score) {
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        score = createScore(ctx, master);
        var cursor = 0;
        try { cursor = Number(sessionStorage.getItem(cursorKey)); } catch (e) {}
        if (!Number.isFinite(cursor) || cursor < 0) cursor = 0;
        origin = now + 0.035 - cursor % score.cycle;
        next = Math.floor((now + 0.035 - origin) / score.length);
      }
      // Schedule by audio time. A late background timer must not replay a backlog.
      next = Math.max(next, Math.floor((now - origin) / score.length));
      while (origin + next * score.length < now + 1.5) {
        score.phrase(next, origin + next * score.length);
        next++;
      }
      timer = setTimeout(schedule, Math.max(300, (origin + next * score.length - now - 1.1) * 1000));
    }

    function setVol(v, smoothing) {
      if (!master || !ctx) return;
      var now = ctx.currentTime;
      var gain = master.gain;
      var current = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(current, now);
      gain.setTargetAtTime(v * 1.2, now, smoothing || 0.055);
    }

    function sync(notify) {
      if (!ctx) return;
      if (!requested) {
        if (!fadeTimer && ctx.state === 'running') ctx.suspend().catch(function () {});
        return;
      }
      var running = ctx.state === 'running';
      if (running) {
        schedule();
        if (!playing) setVol(volume, 0.36);
      } else clearTimeout(timer);
      if (playing !== running) {
        playing = running;
        if (notify !== false) emit();
      }
    }

    function start(gesture) {
      requested = true;
      clearTimeout(fadeTimer);
      fadeTimer = null;
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        if (!ctx || ctx.state === 'closed') {
          ctx = new AudioCtx();
          ctx.onstatechange = sync;
        }
        if (ctx.state !== 'running' && gesture) {
          ctx.resume().then(sync, sync);
        }
        sync(false); // reconcile() publishes the initial state.
        return true;
      } catch (e) { return false; }
    }

    function stop() {
      requested = false;
      clearTimeout(timer);
      if (!ctx || ctx.state !== 'running' || fadeTimer) return;
      setVol(0, 0.022);
      fadeTimer = setTimeout(function () {
        fadeTimer = null;
        if (ctx && !requested && ctx.state === 'running') ctx.suspend().catch(function () {});
      }, 160);
    }

    function leave() {
      requested = false;
      clearTimeout(timer);
      clearTimeout(fadeTimer);
      fadeTimer = null;
      if (!ctx) return;
      if (score) {
        var offset = Math.max(0, ctx.currentTime - origin) % score.cycle;
        try { sessionStorage.setItem(cursorKey, String(offset)); } catch (e) {}
      }
      ctx.onstatechange = null;
      if (ctx.state !== 'closed') ctx.close().catch(function () {});
      ctx = master = score = null;
    }

    return { start: start, stop: stop, setVol: setVol, leave: leave };
  })();

  function saveState() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ idx: preferredIdx, vol: volume, enabled: enabled }));
    } catch (e) {}
  }

  function state() {
    return {
      playing: playing, idx: currentIdx, volume: volume, track: BGM_LIST[currentIdx],
      enabled: enabled, waiting: canPlay() && !playing && !loadTimer && !notice, mediaActive: mediaActive
    };
  }

  function emit() {
    var snapshot = state();
    listeners.forEach(function (fn) {
      try { fn(snapshot); } catch (e) {}
    });
    updateUI();
  }

  function playableIndices() {
    var res = [];
    BGM_LIST.forEach(function (t, i) { if (isPlayable(t)) res.push(i); });
    return res;
  }

  function canPlay() {
    return enabled && volume > 0 && !mediaActive && !document.hidden && !leaving;
  }

  function stopAll() {
    requestId++;
    clearTimeout(loadTimer);
    loadTimer = null;
    synth.stop();
    htmlAudio.pause();
    playing = false;
  }

  function fallback() {
    if (currentIdx === synthIdx || !canPlay()) return;
    stopAll();
    loadedFile = '';
    htmlAudio.removeAttribute('src');
    htmlAudio.load();
    currentIdx = synthIdx;
    notice = '';
    reconcile(true);
  }

  // Losing the foreground or playing a film is temporary. It must never overwrite
  // the listener's explicit preference, even before the first permitted gesture.
  function reconcile(resume) {
    if (!canPlay()) {
      stopAll();
    } else if (currentIdx === synthIdx) {
      if (!synth.start(resume)) notice = '此浏览器暂不支持音频合成';
    } else if (resume && !playing && !loadTimer) {
      var token = ++requestId;
      var track = BGM_LIST[currentIdx];
      if (loadedFile !== track.file) {
        loadedFile = track.file;
        htmlAudio.loop = !!track.loop;
        htmlAudio.src = loadedFile;
        restorePosition();
      }
      loadTimer = setTimeout(fallback, 12000);
      Promise.resolve(htmlAudio.play()).then(function () {
        if (token !== requestId || !canPlay()) return;
        clearTimeout(loadTimer);
        loadTimer = null;
        playing = true;
        emit();
      }).catch(function (error) {
        if (token !== requestId) return;
        if (error.name !== 'NotAllowedError') return fallback();
        clearTimeout(loadTimer);
        loadTimer = null;
        emit();
      });
    }
    emit();
  }

  function playIndex(index) {
    if (!Number.isInteger(index) || !isPlayable(BGM_LIST[index])) return false;
    if (index !== currentIdx) stopAll();
    currentIdx = index;
    preferredIdx = index;
    enabled = true;
    notice = '';
    if (!volume) volume = defaultVolume;
    htmlAudio.volume = volume;
    saveState();
    reconcile(true);
    return !notice;
  }

  function pause() {
    enabled = false;
    notice = '';
    saveState();
    reconcile(false);
  }

  function toggle() {
    if (playing || loadTimer) pause();
    else playIndex(preferredIdx);
  }

  function stepTrack(delta) {
    var list = playableIndices();
    if (!list.length) return;
    var pos = list.indexOf(currentIdx);
    playIndex(list[pos === -1 ? 0 : (pos + delta + list.length) % list.length]);
  }

  function setVolume(v) {
    if (!Number.isFinite(v)) return;
    volume = Math.max(0, Math.min(1, v));
    htmlAudio.volume = volume;
    saveState();
    if (playing && currentIdx === synthIdx && volume > 0) {
      synth.setVol(volume);
      emit();
    } else reconcile(true);
  }

  function setMediaActive(active) {
    if (mediaActive === active) return;
    mediaActive = active;
    reconcile(!active);
  }

  function refreshPreferences() {
    var next = loadState();
    if (typeof next.enabled === 'boolean') enabled = next.enabled;
    if (Number.isFinite(next.vol)) volume = Math.max(0, Math.min(1, next.vol));
    htmlAudio.volume = volume;
    if (playing && currentIdx === synthIdx) synth.setVol(volume);
    reconcile(true);
  }

  var uiRefs = null;

  function updateUI() {
    if (!uiRefs) return;
    var track = BGM_LIST[currentIdx];
    var active = playing || !!loadTimer;
    uiRefs.title.textContent = track.title;
    uiRefs.artist.textContent = notice || (mediaActive ? '其他媒体播放中' :
      !enabled ? '已暂停 · 自动播放已关闭' :
      !volume ? '已静音' :
      loadTimer ? '正在加载音源…' :
      playing ? track.artist + ' · 播放中' :
      document.hidden ? '后台已暂停' : '点按页面或播放键开始');
    uiRefs.auto.checked = enabled;
    uiRefs.vol.value = String(Math.round(volume * 100));
    uiRefs.volLabel.textContent = uiRefs.vol.value + '%';
    uiRefs.toggle.disabled = mediaActive;
    uiRefs.peek.title = track.title + ' · ' + uiRefs.artist.textContent;
    uiRefs.toggle.textContent = active ? '❚❚' : '▶';
    uiRefs.toggle.setAttribute('aria-label', active ? '暂停' : '播放');
    uiRefs.player.classList.toggle('paused', !playing);
    uiRefs.player.classList.toggle('playing', playing);
    uiRefs.list.querySelectorAll('.bgm-track').forEach(function (btn) {
      btn.disabled = mediaActive;
      btn.classList.toggle('active', Number(btn.dataset.idx) === currentIdx);
    });
    document.querySelectorAll('[data-ambient]').forEach(function (btn) {
      btn.disabled = mediaActive;
      var selected = active && currentIdx === 0;
      btn.setAttribute('aria-pressed', String(selected));
      btn.textContent = selected ? '暂停氛围音' : '播放氛围音';
    });
  }

  function build() {
    if (document.getElementById('bgmRoot')) return;

    var root = document.createElement('div');
    root.id = 'bgmRoot';
    root.innerHTML =
      '<div class="bgm-player paused" id="bgmPlayer">' +
        '<button class="bgm-peek" id="bgmPeek" type="button" title="音频控制台" aria-label="展开或收起音频控制台" aria-expanded="false">' +
          '<div class="bgm-peek-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
        '</button>' +
        '<div class="bgm-panel" id="bgmPanel" aria-label="背景音频控制台">' +
          '<div class="bgm-panel__inner">' +
            '<div class="bgm-panel__header">' +
              '<div>' +
                '<div class="bgm-panel__kicker">ARCHIVE / AUDIO LINK</div>' +
                '<div class="bgm-panel__title" id="bgmTitle">—</div>' +
                '<div class="bgm-panel__artist" id="bgmArtist" role="status">STANDBY</div>' +
              '</div>' +
              '<button class="bgm-panel__close" id="bgmClose" type="button" title="收起" aria-label="收起音频控制台">×</button>' +
            '</div>' +
            '<div class="bgm-panel__controls">' +
              '<button class="bgm-btn" id="bgmPrev" type="button" title="上一首" aria-label="上一首">⏮</button>' +
              '<button class="bgm-btn bgm-btn--play" id="bgmToggle" type="button" title="播放/暂停" aria-label="播放">▶</button>' +
              '<button class="bgm-btn" id="bgmNext" type="button" title="下一首" aria-label="下一首">⏭</button>' +
            '</div>' +
            '<div class="bgm-panel__volume">' +
              '<span>VOL</span>' +
              '<input type="range" class="bgm-volume" id="bgmVolume" min="0" max="100" value="' + Math.round(volume * 100) + '" aria-label="音量">' +
              '<span id="bgmVolVal" style="min-width:30px;text-align:right">' + Math.round(volume * 100) + '%</span>' +
            '</div>' +
            '<label class="bgm-auto"><input type="checkbox" id="bgmAuto">进入网站时自动播放</label>' +
            '<div class="bgm-panel__list" id="bgmList"></div>' +
            '<div class="bgm-credit"><a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400054" target="_blank" rel="noopener noreferrer">Life of Riley · Kevin MacLeod</a><br>' +
              '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · 转码为 112 kbps MP3</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    uiRefs = {
      player: document.getElementById('bgmPlayer'),
      panel: document.getElementById('bgmPanel'),
      peek: document.getElementById('bgmPeek'),
      close: document.getElementById('bgmClose'),
      toggle: document.getElementById('bgmToggle'),
      prev: document.getElementById('bgmPrev'),
      next: document.getElementById('bgmNext'),
      vol: document.getElementById('bgmVolume'),
      volLabel: document.getElementById('bgmVolVal'),
      auto: document.getElementById('bgmAuto'),
      list: document.getElementById('bgmList'),
      title: document.getElementById('bgmTitle'),
      artist: document.getElementById('bgmArtist')
    };

    var ready = playableIndices();
    uiRefs.prev.hidden = uiRefs.next.hidden = ready.length < 2;
    ready.forEach(function (i, position) {
      var track = BGM_LIST[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bgm-track';
      btn.setAttribute('data-idx', String(i));
      var tagText = track.tag || '外链';
      btn.innerHTML =
        '<span class="bgm-track__idx">' + String(position + 1).padStart(2, '0') + '</span>' +
        '<span class="bgm-track__name">' + track.title + '</span>' +
        '<span class="bgm-track__tag">' + tagText + '</span>';
      btn.addEventListener('click', function () {
        if ((playing || loadTimer) && i === currentIdx) pause();
        else playIndex(i);
      });
      uiRefs.list.appendChild(btn);
    });
    document.querySelectorAll('[data-ambient]').forEach(function (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        if ((playing || loadTimer) && currentIdx === 0) pause();
        else playIndex(0);
      });
    });

    function fitPanel() {
      if (!uiRefs.player.classList.contains('expanded')) return;
      var button = uiRefs.peek.getBoundingClientRect();
      var below = window.innerHeight - button.bottom;
      uiRefs.player.classList.toggle('panel-below', below > button.top);
      uiRefs.panel.style.maxHeight = Math.min(460, Math.max(below, button.top) - 22) + 'px';
    }
    window.addEventListener('resize', fitPanel);

    function setExpanded(open) {
      uiRefs.player.classList.toggle('expanded', open);
      uiRefs.peek.setAttribute('aria-expanded', String(open));
      if (open) fitPanel();
    }

    var movedDuringDrag = false;
    var drag = { active: false, pointerId: null, startY: 0, startBottom: 20 };

    function getBottom() {
      return parseInt(getComputedStyle(uiRefs.player).bottom, 10) || 20;
    }

    uiRefs.peek.style.touchAction = 'none';
    uiRefs.peek.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag.active = true;
      drag.pointerId = e.pointerId;
      movedDuringDrag = false;
      drag.startY = e.clientY;
      drag.startBottom = getBottom();
      uiRefs.player.classList.add('dragging');
      if (uiRefs.peek.setPointerCapture) {
        try { uiRefs.peek.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });
    uiRefs.peek.addEventListener('pointermove', function (e) {
      if (!drag.active || e.pointerId !== drag.pointerId) return;
      var dy = drag.startY - e.clientY;
      if (Math.abs(dy) > 4) movedDuringDrag = true;
      var next = Math.max(12, Math.min(window.innerHeight - 80, drag.startBottom + dy));
      uiRefs.player.style.setProperty('--player-position', next + 'px');
      fitPanel();
    });
    function finishDrag(e) {
      if (!drag.active || (e && drag.pointerId !== null && e.pointerId !== drag.pointerId)) return;
      drag.active = false;
      drag.pointerId = null;
      uiRefs.player.classList.remove('dragging');
      if (movedDuringDrag) {
        try { localStorage.setItem(POS_KEY, String(getBottom())); } catch (err) {}
      }
    }
    uiRefs.peek.addEventListener('pointerup', finishDrag);
    uiRefs.peek.addEventListener('pointercancel', finishDrag);

    uiRefs.peek.addEventListener('click', function () {
      if (movedDuringDrag) { movedDuringDrag = false; return; }
      setExpanded(!uiRefs.player.classList.contains('expanded'));
    });
    uiRefs.close.addEventListener('click', function () { setExpanded(false); });
    uiRefs.toggle.addEventListener('click', toggle);
    uiRefs.prev.addEventListener('click', function () { stepTrack(-1); });
    uiRefs.next.addEventListener('click', function () { stepTrack(1); });
    uiRefs.vol.addEventListener('input', function () { setVolume(Number(this.value) / 100); });

    document.addEventListener('click', function (e) {
      if (uiRefs.player.classList.contains('expanded') && !uiRefs.player.contains(e.target)) {
        setExpanded(false);
      }
    });

    try {
      var savedBottom = parseInt(localStorage.getItem(POS_KEY), 10);
      if (isFinite(savedBottom) && savedBottom >= 12 && savedBottom < window.innerHeight - 80) {
        uiRefs.player.style.setProperty('--player-position', savedBottom + 'px');
      }
    } catch (e) {}

    htmlAudio.addEventListener('ended', function () {
      if (currentIdx !== synthIdx && canPlay()) stepTrack(1);
    });
    htmlAudio.addEventListener('error', fallback);

    uiRefs.auto.addEventListener('change', function () {
      if (this.checked) playIndex(preferredIdx);
      else pause();
    });
    document.addEventListener('click', function (event) {
      if (!event.isTrusted || playing || !canPlay() || notice) return;
      if (event.target.closest('.bgm-panel,[data-ambient],audio,video,[data-time],#play,a[href*="bilibili.com/"]')) return;
      reconcile(true);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) reconcile(false);
      else refreshPreferences();
    });
    window.addEventListener('storage', function (event) {
      if (event.key === LS_KEY) refreshPreferences();
    });
    window.addEventListener('pagehide', function () {
      leaving = true;
      if (loadedFile === BGM_LIST[0].file && htmlAudio.readyState > 0) {
        try { sessionStorage.setItem(cursorKey, String(htmlAudio.currentTime)); } catch (e) {}
      }
      stopAll();
      synth.leave();
    });
    window.addEventListener('pageshow', function (event) {
      if (!event.persisted) return;
      leaving = false;
      restorePosition();
      refreshPreferences();
    });
    reconcile(true);
  }

  window.PRTSAudio = {
    toggle: toggle,
    play: function () { return playIndex(preferredIdx); },
    playAmbient: function () { return playIndex(0); },
    pause: pause,
    isPlaying: function () { return playing; },
    getState: state,
    setMediaActive: setMediaActive,
    onStateChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
