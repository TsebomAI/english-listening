/* ============================================================
   Аудиоурок по расшифровке (MobLand — How Harry Sniffs Out A Rat)
   - общий плеер: play/pause, перемотка, скорость
   - воспроизведение отдельной фразы (1–3 раза или зациклить)
   - подсветка и автопрокрутка текущей фразы
   ============================================================ */

(function () {
  'use strict';

  const audio = document.getElementById('audio');
  const btnPlayMain = document.getElementById('btnPlayMain');
  const iconMain = document.getElementById('iconMain');
  const timeCurrent = document.getElementById('timeCurrent');
  const timeTotal = document.getElementById('timeTotal');
  const seekBar = document.getElementById('seekBar');
  const seekFill = document.getElementById('seekFill');
  const seekThumb = document.getElementById('seekThumb');
  const phraseList = document.getElementById('phraseList');
  const phrasesCount = document.getElementById('phrasesCount');

  const ICON_PLAY = '<path d="M8 5v14l11-7z"/>';
  const ICON_PAUSE = '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>';

  let playbackRate = 1;      // скорость, выбранная пользователем
  let repeatCount = 1;       // 1..3 или 'loop'
  let fragment = null;       // текущая играющая фраза { index, start, end, repeatsLeft }

  // Трек заканчивается вместе с последней фразой расшифровки
  const lastPhrase = PHRASES[PHRASES.length - 1];
  const TRACK_END = lastPhrase ? lastPhrase.end + 0.15 : Infinity;

  // Цвета говорящих назначаются по порядку появления (до 8 вариантов)
  const speakerColors = {};
  function speakerColorClass(name) {
    if (!speakerColors[name]) {
      speakerColors[name] = 'sc-' + Object.keys(speakerColors).length;
    }
    return speakerColors[name];
  }

  /* ---------- Утилиты ---------- */

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  function fmtClock(sec) {
    // формат таймкода в расшифровке: 0:16.7
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(1).replace('.', ',');
    return m + ':' + (s.length === 3 ? '0' + s : s);
  }

  /* ---------- Список фраз ---------- */

  function renderPhrases() {
    const frag = document.createDocumentFragment();

    PHRASES.forEach((p, i) => {
      const li = document.createElement('li');
      li.className = 'phrase';
      li.id = 'phrase-' + i;
      li.innerHTML =
        '<span class="phrase__num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<button class="phrase__play" title="Прослушать только этот фрагмент" aria-label="Прослушать фразу ' + (i + 1) + '">' +
          '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
        '</button>' +
        '<div class="phrase__body">' +
          '<div class="phrase__meta">' +
            '<span class="phrase__speaker phrase__speaker--' + speakerColorClass(p.speaker) + '">' + p.speaker + '</span>' +
            '<span class="phrase__time">' + fmtClock(p.start) + ' → ' + fmtClock(p.end) + '</span>' +
          '</div>' +
          '<div class="phrase__text">' + escapeHtml(p.text) + '</div>' +
        '</div>';

      li.querySelector('.phrase__play').addEventListener('click', () => playFragment(i));
      frag.appendChild(li);
    });

    phraseList.appendChild(frag);
    phrasesCount.textContent = PHRASES.length + ' фраз';
  }

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------- Подсветка фраз ---------- */

  let highlighted = -1;

  function highlight(index) {
    if (highlighted === index) return;
    if (highlighted >= 0) {
      const prev = document.getElementById('phrase-' + highlighted);
      if (prev) prev.classList.remove('is-playing');
    }
    highlighted = index;
    if (index >= 0) {
      const el = document.getElementById('phrase-' + index);
      if (el) {
        el.classList.add('is-playing');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  function indexOfTime(t) {
    // бинарный поиск фразы, содержащей момент t
    let lo = 0, hi = PHRASES.length - 1, res = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const p = PHRASES[mid];
      if (t >= p.start && t < p.end) return mid;
      if (p.start > t) hi = mid - 1;
      else lo = mid + 1;
    }
    return res;
  }

  /* ---------- Плеер ---------- */

  function updatePlayIcon() {
    iconMain.innerHTML = audio.paused ? ICON_PLAY : ICON_PAUSE;
  }

  // Длительность в рамках урока: до конца последней фразы
  function effectiveDuration() {
    const d = audio.duration || 0;
    return d ? Math.min(d, TRACK_END) : 0;
  }

  function updateProgress() {
    const d = effectiveDuration();
    const pct = d ? Math.min(100, (audio.currentTime / d) * 100) : 0;
    seekFill.style.width = pct + '%';
    seekThumb.style.left = pct + '%';
    timeCurrent.textContent = fmtTime(audio.currentTime);
    timeTotal.textContent = d ? fmtTime(d) : '–:––';
  }

  function togglePlay() {
    stopFragment();
    if (audio.paused) {
      // если трек уже доигран до конца урока — начинаем заново
      if (audio.currentTime >= TRACK_END - 0.05) audio.currentTime = 0;
      audio.play();
    } else {
      audio.pause();
    }
  }

  btnPlayMain.addEventListener('click', togglePlay);

  audio.addEventListener('play', updatePlayIcon);
  audio.addEventListener('pause', updatePlayIcon);
  audio.addEventListener('timeupdate', onTimeUpdate);
  audio.addEventListener('loadedmetadata', updateProgress);

  function onTimeUpdate() {
    updateProgress();

    // режим фразы: остановить в конце фрагмента
    if (fragment && audio.currentTime >= fragment.end) {
      if (repeatCount === 'loop') {
        audio.currentTime = fragment.start;
      } else {
        fragment.repeatsLeft--;
        if (fragment.repeatsLeft > 0) {
          audio.currentTime = fragment.start;
        } else {
          stopFragment();
          audio.pause();
          highlight(-1);
          return;
        }
      }
    }

    // подсветка текущей фразы при общем воспроизведении
    if (!fragment) {
      // конец урока — вместе с последней фразой
      if (audio.currentTime >= TRACK_END) {
        audio.pause();
        audio.currentTime = TRACK_END;
        updateProgress();
        return;
      }
      highlight(indexOfTime(audio.currentTime));
    }
  }

  // перемотка кликом по полосе
  function seekFromEvent(e) {
    const rect = seekBar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const d = effectiveDuration();
    if (d) {
      audio.currentTime = Math.min(ratio * d, TRACK_END);
      updateProgress();
    }
  }
  seekBar.addEventListener('pointerdown', (e) => {
    seekBar.setPointerCapture(e.pointerId);
    seekFromEvent(e);
    const move = (ev) => seekFromEvent(ev);
    seekBar.addEventListener('pointermove', move);
    seekBar.addEventListener('pointerup', () =>
      seekBar.removeEventListener('pointermove', move), { once: true });
  });

  /* ---------- Отдельная фраза ---------- */

  function playFragment(index) {
    const p = PHRASES[index];
    const next = PHRASES[index + 1];

    // если эта же фраза уже играет — ставим на паузу/снимаем выделение
    if (fragment && fragment.index === index && !audio.paused) {
      stopFragment();
      audio.pause();
      highlight(-1);
      return;
    }

    // небольшой «хвост», чтобы конец фразы не обрывался,
    // но не заходим на следующую фразу
    let effEnd = p.end + 0.35;
    if (next && next.start - 0.02 < effEnd) effEnd = Math.max(p.end, next.start - 0.02);
    effEnd = Math.min(effEnd, TRACK_END);

    stopFragment();
    fragment = {
      index,
      start: p.start,
      end: effEnd,
      repeatsLeft: repeatCount === 'loop' ? Infinity : repeatCount,
    };

    audio.playbackRate = playbackRate;
    audio.currentTime = p.start;
    audio.play();
    highlight(index);
    updatePlayIcon();
  }

  function stopFragment() {
    fragment = null;
  }

  /* ---------- Скорость ---------- */

  document.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      playbackRate = parseFloat(btn.dataset.speed);
      audio.playbackRate = playbackRate;
    });
  });

  /* ---------- Повтор ---------- */

  document.querySelectorAll('.repeat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.repeat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const v = btn.dataset.repeat;
      repeatCount = v === 'loop' ? 'loop' : parseInt(v, 10);
      // если фраза уже играет — перезапустить с новым числом повторов
      if (fragment) {
        fragment.repeatsLeft = repeatCount === 'loop' ? Infinity : repeatCount;
      }
    });
  });

  /* ---------- Клавиатура ---------- */

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, button')) {
      if (e.code === 'Space' && e.target.matches('button')) return; // у кнопки свой клик
    }
    switch (e.code) {
      case 'Space':
        e.preventDefault();
        togglePlay();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        audio.currentTime = Math.max(0, audio.currentTime - 5);
        break;
      case 'ArrowRight':
        e.preventDefault();
        audio.currentTime = Math.min(effectiveDuration() || 0, audio.currentTime + 5);
        break;
    }
  });

  /* ---------- Старт ---------- */

  renderPhrases();
  updateProgress();
})();