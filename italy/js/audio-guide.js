// ═══════════════════════════════════════════════════════════════════════════
// 🎧 AUDIO GUIDE CONTROLLER (MP3 <audio> + Media Session API 백그라운드/잠금화면 제어)
// ═══════════════════════════════════════════════════════════════════════════

const AudioGuideController = (() => {
  const synth = (typeof window !== 'undefined' && 'speechSynthesis' in window) ? window.speechSynthesis : null;
  const audio = (typeof Audio !== 'undefined') ? new Audio() : null;
  if (audio) {
    audio.preload = 'metadata';
  }

  const STORAGE_RATE_KEY = 'it_audio_rate';
  const STORAGE_PROGRESS_KEY = 'it_audio_progress_v1';
  const VALID_RATES = [0.9, 1.0, 1.2, 1.5];

  let voices = [];
  let utteranceToken = 0;
  let pendingSeekTime = null;
  let lastSavedTick = 0;
  let lastScrolledKey = '';
  let lastMediaPosSync = 0;

  function loadSavedRate() {
    try {
      const saved = parseFloat(localStorage.getItem(STORAGE_RATE_KEY));
      return VALID_RATES.includes(saved) ? saved : 1.0;
    } catch (e) {
      return 1.0;
    }
  }

  function loadProgressMap() {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function getSavedProgress(placeName) {
    if (!placeName) return null;
    const map = loadProgressMap();
    const entry = map[placeName];
    if (!entry || typeof entry.time !== 'number' || isNaN(entry.time)) return null;
    return entry;
  }

  function saveProgress(placeName, time, paraIndex) {
    if (!placeName) return;
    try {
      const map = loadProgressMap();
      map[placeName] = {
        time: Math.max(0, Math.round(time * 100) / 100),
        paraIndex: Math.max(0, paraIndex || 0)
      };
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function clearProgress(placeName) {
    if (!placeName) return;
    try {
      const map = loadProgressMap();
      if (placeName in map) {
        delete map[placeName];
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(map));
      }
    } catch (e) {}
  }

  const state = {
    activePlace: null,
    mode: 'audio', // 'audio' | 'tts'
    status: 'idle', // 'idle' | 'playing' | 'paused'
    paraIndex: 0,
    chunkIndex: 0,
    chunks: [],
    currentTime: 0,
    duration: 0,
    rate: loadSavedRate()
  };

  function getGuide(placeName) {
    if (typeof AUDIO_GUIDES === 'undefined' || !placeName) return null;
    return AUDIO_GUIDES[placeName] || null;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function resolveAudioUrl(audioSrc) {
    if (!audioSrc) return '';
    try {
      return new URL(audioSrc, window.location.href).href;
    } catch (e) {
      return audioSrc;
    }
  }

  function findParaIndexForTime(guide, sec) {
    if (!guide || !Array.isArray(guide.paraTimes) || !guide.paraTimes.length) return 0;
    const times = guide.paraTimes;
    let idx = 0;
    for (let i = 0; i < times.length; i++) {
      if (times[i] <= sec + 0.25) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }

  // ── Media Session API (잠금화면 · 백그라운드 컨트롤) ──
  function updateMediaSessionMetadata(placeName, guide) {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (typeof MediaMetadata === 'undefined') return;
    try {
      const artworkUrl = resolveAudioUrl('icons/icon-192x192.png');
      navigator.mediaSession.metadata = new MediaMetadata({
        title: guide.displayTitle || guide.title || placeName,
        artist: '이탈리아 오디오 가이드 · 밀라노',
        album: guide.subtitle || 'Italy 2027',
        artwork: artworkUrl ? [{ src: artworkUrl, sizes: '192x192', type: 'image/png' }] : []
      });
    } catch (e) {}
  }

  function updateMediaSessionState() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState =
        state.status === 'playing' ? 'playing' :
        state.status === 'paused' ? 'paused' : 'none';
    } catch (e) {}

    if (typeof navigator.mediaSession.setPositionState === 'function' && state.mode === 'audio') {
      const dur = state.duration > 0 ? state.duration : (getGuide(state.activePlace)?.duration || 0);
      if (dur > 0) {
        const pos = Math.max(0, Math.min(state.currentTime || 0, dur));
        try {
          navigator.mediaSession.setPositionState({
            duration: dur,
            playbackRate: state.rate || 1.0,
            position: pos
          });
        } catch (e) {}
      }
    }
  }

  function registerMediaSessionHandlers() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const safeSet = (action, handler) => {
      try { ms.setActionHandler(action, handler); } catch (e) {}
    };
    safeSet('play', () => resume());
    safeSet('pause', () => pause());
    safeSet('stop', () => stop());
    safeSet('seekbackward', (details) => seekBy(-(details?.seekOffset || 15)));
    safeSet('seekforward', (details) => seekBy(details?.seekOffset || 15));
    safeSet('seekto', (details) => {
      if (typeof details?.seekTime === 'number') {
        seekTo(details.seekTime);
      }
    });
  }

  registerMediaSessionHandlers();

  // ── HTML5 <audio> 이벤트 바인딩 ──
  if (audio) {
    audio.addEventListener('loadedmetadata', () => {
      const guide = getGuide(state.activePlace);
      state.duration = isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : (guide?.duration || 0);
      audio.defaultPlaybackRate = state.rate;
      audio.playbackRate = state.rate;

      if (pendingSeekTime !== null) {
        const clamped = Math.max(0, Math.min(pendingSeekTime, Math.max(0, state.duration - 0.1)));
        try { audio.currentTime = clamped; } catch (e) {}
        state.currentTime = clamped;
        pendingSeekTime = null;
      }
      if (guide) {
        state.paraIndex = findParaIndexForTime(guide, state.currentTime);
      }
      updateMediaSessionState();
      syncUI();
    });

    audio.addEventListener('play', () => {
      audio.playbackRate = state.rate;
      if (state.mode === 'audio' && state.activePlace) {
        state.status = 'playing';
        updateMediaSessionState();
        syncUI();
      }
    });

    audio.addEventListener('pause', () => {
      if (state.mode === 'audio' && state.activePlace && !audio.ended && state.status === 'playing') {
        state.currentTime = audio.currentTime || state.currentTime;
        const guide = getGuide(state.activePlace);
        if (guide) {
          state.paraIndex = findParaIndexForTime(guide, state.currentTime);
        }
        saveProgress(state.activePlace, state.currentTime, state.paraIndex);
        state.status = 'paused';
        updateMediaSessionState();
        syncUI();
      }
    });

    audio.addEventListener('timeupdate', () => {
      if (state.mode !== 'audio' || !state.activePlace) return;
      const guide = getGuide(state.activePlace);
      if (!guide) return;

      state.currentTime = audio.currentTime || 0;
      if (isFinite(audio.duration) && audio.duration > 0) {
        state.duration = audio.duration;
      } else if (!state.duration && guide.duration) {
        state.duration = guide.duration;
      }

      state.paraIndex = findParaIndexForTime(guide, state.currentTime);

      const now = Date.now();
      if (now - lastSavedTick > 2000 && state.status === 'playing') {
        lastSavedTick = now;
        saveProgress(state.activePlace, state.currentTime, state.paraIndex);
      }
      if (now - lastMediaPosSync > 4000) {
        lastMediaPosSync = now;
        updateMediaSessionState();
      }

      updateProgressDisplaysOnly();
      syncParagraphHighlightAndScroll();
    });

    audio.addEventListener('ended', () => {
      if (state.mode !== 'audio') return;
      finishPlayback();
    });

    audio.addEventListener('error', () => {
      if (state.mode !== 'audio' || !state.activePlace) return;
      state.status = 'paused';
      updateMediaSessionState();
      syncUI();
      Toast?.show?.('⚠️ 오디오 파일을 불러오지 못했습니다.');
    });
  }

  // ── Fallback Web Speech API helpers (audioSrc가 없는 항목용) ──
  function loadVoices() {
    if (!synth) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }

  if (synth) {
    loadVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
    } else if ('onvoiceschanged' in synth) {
      synth.onvoiceschanged = loadVoices;
    }
  }

  function getKoreanVoice() {
    if (!voices.length) loadVoices();
    return (
      voices.find(v => v.lang && v.lang.toLowerCase() === 'ko-kr') ||
      voices.find(v => v.lang && v.lang.toLowerCase().startsWith('ko')) ||
      null
    );
  }

  function splitParagraphToChunks(text) {
    const clean = String(text || '').trim();
    if (!clean) return [];
    const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
    const result = [];
    for (const sentence of sentences) {
      if (sentence.length <= 140) {
        result.push(sentence);
      } else {
        const subParts = sentence.split(/,\s*/).filter(Boolean);
        let buf = '';
        for (const part of subParts) {
          if ((buf + ', ' + part).length > 140 && buf) {
            result.push(buf);
            buf = part;
          } else {
            buf = buf ? `${buf}, ${part}` : part;
          }
        }
        if (buf) result.push(buf);
      }
    }
    return result.length > 0 ? result : [clean];
  }

  function cancelSpeech() {
    utteranceToken += 1;
    if (synth) {
      try { synth.cancel(); } catch (e) {}
    }
  }

  function speakCurrentChunk() {
    if (!synth) {
      Toast?.show?.('⚠️ 이 브라우저는 내장 음성 안내(TTS)를 지원하지 않습니다.');
      stop();
      return;
    }
    const guide = getGuide(state.activePlace);
    if (!guide || !Array.isArray(guide.paragraphs) || state.paraIndex >= guide.paragraphs.length) {
      finishPlayback();
      return;
    }
    if (!state.chunks.length || state.chunkIndex >= state.chunks.length) {
      state.chunks = splitParagraphToChunks(guide.paragraphs[state.paraIndex]);
      state.chunkIndex = 0;
    }
    const chunkText = state.chunks[state.chunkIndex];
    if (!chunkText) {
      advanceChunk();
      return;
    }
    const myToken = ++utteranceToken;
    const utter = new SpeechSynthesisUtterance(chunkText);
    utter.lang = 'ko-KR';
    utter.rate = state.rate;
    const koVoice = getKoreanVoice();
    if (koVoice) utter.voice = koVoice;

    utter.onend = () => {
      if (myToken !== utteranceToken || state.status !== 'playing') return;
      advanceChunk();
    };
    utter.onerror = (ev) => {
      if (myToken !== utteranceToken || state.status !== 'playing') return;
      if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
      state.status = 'paused';
      syncUI();
      Toast?.show?.('⚠️ 음성 재생 중 오류가 발생했습니다.');
    };

    syncUI();
    try { synth.speak(utter); } catch (e) { state.status = 'paused'; syncUI(); }
  }

  function advanceChunk() {
    const guide = getGuide(state.activePlace);
    if (!guide) { stop(); return; }
    state.chunkIndex += 1;
    if (state.chunkIndex >= state.chunks.length) {
      state.paraIndex += 1;
      state.chunkIndex = 0;
      state.chunks = [];
    }
    if (state.paraIndex >= guide.paragraphs.length) {
      finishPlayback();
      return;
    }
    speakCurrentChunk();
  }

  function stopAudioElement() {
    pendingSeekTime = null;
    if (audio) {
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch (e) {}
    }
  }

  // ── Public Playback Controls ──
  function playAudioAtTime(placeName, guide, targetTime) {
    if (!audio) {
      Toast?.show?.('⚠️ 이 브라우저는 오디오 재생을 지원하지 않습니다.');
      return;
    }
    cancelSpeech();

    const fullUrl = resolveAudioUrl(guide.audioSrc);
    const sameSrc = (state.activePlace === placeName && state.mode === 'audio' && audio.src === fullUrl);

    state.activePlace = placeName;
    state.mode = 'audio';
    state.status = 'playing';
    state.duration = (sameSrc && isFinite(audio.duration) && audio.duration > 0)
      ? audio.duration
      : (guide.duration || 0);
    const maxSec = state.duration > 0 ? Math.max(0, state.duration - 0.1) : Math.max(0, targetTime);
    const clampedTime = Math.max(0, Math.min(targetTime || 0, maxSec));
    state.currentTime = clampedTime;
    state.paraIndex = findParaIndexForTime(guide, clampedTime);
    lastScrolledKey = '';

    updateMediaSessionMetadata(placeName, guide);

    if (sameSrc && audio.readyState >= 1) {
      pendingSeekTime = null;
      try { audio.currentTime = clampedTime; } catch (e) {}
    } else {
      pendingSeekTime = clampedTime;
      audio.src = guide.audioSrc;
    }

    audio.defaultPlaybackRate = state.rate;
    audio.playbackRate = state.rate;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        if (err && err.name === 'AbortError') return;
        state.status = 'paused';
        updateMediaSessionState();
        syncUI();
        Toast?.show?.('⚠️ 재생을 시작하려면 재생 버튼을 한 번 더 눌러 주세요.');
      });
    }

    saveProgress(placeName, clampedTime, state.paraIndex);
    updateMediaSessionState();
    syncUI();
  }

  function play(placeName, startParaIdx = 0) {
    const guide = getGuide(placeName);
    if (!guide) {
      Toast?.show?.('⚠️ 오디오 가이드 원고가 없습니다.');
      return;
    }
    const clampedIdx = Math.max(0, Math.min(startParaIdx, guide.paragraphs.length - 1));

    if (guide.audioSrc && audio) {
      const startSec = (Array.isArray(guide.paraTimes) && typeof guide.paraTimes[clampedIdx] === 'number')
        ? guide.paraTimes[clampedIdx]
        : 0;
      playAudioAtTime(placeName, guide, startSec);
      return;
    }

    // Fallback TTS
    stopAudioElement();
    if (!synth) {
      Toast?.show?.('⚠️ 이 브라우저는 음성 안내(TTS)를 지원하지 않습니다.');
      return;
    }
    cancelSpeech();
    state.activePlace = placeName;
    state.mode = 'tts';
    state.status = 'playing';
    state.paraIndex = clampedIdx;
    state.chunkIndex = 0;
    state.chunks = splitParagraphToChunks(guide.paragraphs[clampedIdx]);
    speakCurrentChunk();
  }

  function pause() {
    if (state.status !== 'playing') return;

    if (state.mode === 'audio' && audio) {
      state.status = 'paused';
      try { audio.pause(); } catch (e) {}
      state.currentTime = audio.currentTime || state.currentTime;
      const guide = getGuide(state.activePlace);
      if (guide) {
        state.paraIndex = findParaIndexForTime(guide, state.currentTime);
      }
      saveProgress(state.activePlace, state.currentTime, state.paraIndex);
      updateMediaSessionState();
      syncUI();
      return;
    }

    cancelSpeech();
    state.status = 'paused';
    syncUI();
  }

  function resume() {
    if (!state.activePlace) return;
    if (state.status === 'playing') return;

    const guide = getGuide(state.activePlace);
    if (state.mode === 'audio' && guide?.audioSrc && audio) {
      const fullUrl = resolveAudioUrl(guide.audioSrc);
      if (!audio.src || audio.src !== fullUrl) {
        playAudioAtTime(state.activePlace, guide, state.currentTime || 0);
        return;
      }
      state.status = 'playing';
      audio.defaultPlaybackRate = state.rate;
      audio.playbackRate = state.rate;
      updateMediaSessionMetadata(state.activePlace, guide);
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          if (err && err.name === 'AbortError') return;
          state.status = 'paused';
          updateMediaSessionState();
          syncUI();
        });
      }
      updateMediaSessionState();
      syncUI();
      return;
    }

    if (!synth) {
      Toast?.show?.('⚠️ 이 브라우저는 음성 안내(TTS)를 지원하지 않습니다.');
      return;
    }
    state.status = 'playing';
    speakCurrentChunk();
  }

  function togglePlayPause(placeName) {
    const target = placeName || state.activePlace;
    if (!target) return;

    if (state.activePlace === target) {
      if (state.status === 'playing') {
        pause();
      } else if (state.status === 'paused') {
        resume();
      } else {
        const guide = getGuide(target);
        const saved = getSavedProgress(target);
        if (guide?.audioSrc && saved && saved.time > 1) {
          playAudioAtTime(target, guide, saved.time);
        } else {
          play(target, 0);
        }
      }
      return;
    }

    const guide = getGuide(target);
    const saved = getSavedProgress(target);
    if (guide?.audioSrc && saved && saved.time > 1) {
      playAudioAtTime(target, guide, saved.time);
    } else {
      play(target, 0);
    }
  }

  function seekTo(sec, targetPlace) {
    const placeName = targetPlace || state.activePlace;
    const guide = getGuide(placeName);
    if (!guide || !guide.audioSrc || !audio) return;

    const dur = (state.activePlace === placeName && state.duration > 0)
      ? state.duration
      : (guide.duration || 0);
    const clamped = Math.max(0, Math.min(parseFloat(sec) || 0, Math.max(0, dur - 0.1)));

    if (state.activePlace !== placeName || state.mode !== 'audio' || !audio.src) {
      playAudioAtTime(placeName, guide, clamped);
      return;
    }

    if (audio.readyState >= 1) {
      pendingSeekTime = null;
      try { audio.currentTime = clamped; } catch (e) {}
    } else {
      pendingSeekTime = clamped;
    }
    state.currentTime = clamped;
    state.paraIndex = findParaIndexForTime(guide, clamped);
    lastScrolledKey = '';
    saveProgress(placeName, clamped, state.paraIndex);
    updateMediaSessionState();
    syncUI();
  }

  function seekBy(deltaSec, targetPlace) {
    const placeName = targetPlace || state.activePlace;
    if (!placeName) return;
    const guide = getGuide(placeName);
    if (!guide || !guide.audioSrc) return;

    const baseTime = (state.activePlace === placeName)
      ? (audio && state.mode === 'audio' && isFinite(audio.currentTime) ? audio.currentTime : state.currentTime)
      : (getSavedProgress(placeName)?.time || 0);
    seekTo(baseTime + deltaSec, placeName);
  }

  function finishPlayback() {
    const finishedName = state.activePlace;
    cancelSpeech();
    stopAudioElement();
    if (finishedName) clearProgress(finishedName);

    state.activePlace = null;
    state.status = 'idle';
    state.paraIndex = 0;
    state.chunkIndex = 0;
    state.chunks = [];
    state.currentTime = 0;
    state.duration = 0;
    lastScrolledKey = '';
    updateMediaSessionState();
    syncUI();

    if (finishedName) {
      Toast?.show?.(`🎧 ${finishedName} 오디오 가이드 재생 완료`);
    }
  }

  function stop(targetPlace) {
    const clearedName = targetPlace || state.activePlace;
    if (clearedName) clearProgress(clearedName);

    if (targetPlace && state.activePlace !== targetPlace) {
      syncUI();
      return;
    }

    cancelSpeech();
    stopAudioElement();
    state.activePlace = null;
    state.status = 'idle';
    state.paraIndex = 0;
    state.chunkIndex = 0;
    state.chunks = [];
    state.currentTime = 0;
    state.duration = 0;
    lastScrolledKey = '';
    updateMediaSessionState();
    syncUI();
  }

  function setRate(newRate) {
    const parsed = parseFloat(newRate);
    if (!VALID_RATES.includes(parsed)) return;
    state.rate = parsed;
    try { localStorage.setItem(STORAGE_RATE_KEY, String(parsed)); } catch (e) {}

    if (state.mode === 'audio' && audio) {
      audio.defaultPlaybackRate = parsed;
      audio.playbackRate = parsed;
      updateMediaSessionState();
      syncUI();
      return;
    }

    if (state.status === 'playing') {
      cancelSpeech();
      speakCurrentChunk();
    } else {
      syncUI();
    }
  }

  // ── UI 동기화 ──
  function syncUI() {
    updateChecklistCardsUI();
    updateMiniPlayerUI();
  }

  function updateProgressDisplaysOnly() {
    const activeName = state.activePlace;
    if (!activeName) return;
    const guide = getGuide(activeName);
    if (!guide) return;

    const dur = state.duration > 0 ? state.duration : (guide.duration || 0);
    const cur = Math.min(state.currentTime || 0, dur || state.currentTime || 0);
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

    document.querySelectorAll('.checklist-card[data-place]').forEach(card => {
      if (card.dataset.place !== activeName) return;
      const progressEl = card.querySelector('.checklist-audio-progress');
      if (progressEl) {
        progressEl.textContent = `${formatTime(cur)} / ${formatTime(dur)} · ${state.paraIndex + 1}/${guide.paragraphs.length} 문단`;
      }
      const seekEl = card.querySelector('.checklist-audio-seek');
      if (seekEl && document.activeElement !== seekEl) {
        seekEl.max = dur > 0 ? String(Math.ceil(dur)) : '100';
        seekEl.value = String(Math.floor(cur));
        seekEl.style.setProperty('--seek-pct', `${pct.toFixed(1)}%`);
      }
    });

    const miniSub = document.getElementById('audioMiniSub');
    if (miniSub && state.status !== 'idle') {
      const statusText = state.status === 'playing' ? '재생 중' : '일시정지';
      miniSub.textContent = `${statusText} · ${formatTime(cur)} / ${formatTime(dur)} (${state.rate}x)`;
    }
    const miniFill = document.getElementById('audioMiniProgressFill');
    if (miniFill) {
      miniFill.style.width = `${pct.toFixed(1)}%`;
    }
  }

  function syncParagraphHighlightAndScroll() {
    const activeName = state.activePlace;
    if (!activeName) return;
    document.querySelectorAll('.checklist-card[data-place]').forEach(card => {
      if (card.dataset.place !== activeName) return;
      const paras = card.querySelectorAll('.audio-para');
      paras.forEach((pEl, idx) => {
        const activePara = state.status !== 'idle' && idx === state.paraIndex;
        pEl.classList.toggle('active', activePara);
        if (activePara && card.classList.contains('expanded') && AppState?.tab === 'checklist') {
          const scrollKey = `${activeName}:${idx}`;
          if (lastScrolledKey !== scrollKey) {
            lastScrolledKey = scrollKey;
            pEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }
      });
    });
  }

  function updateChecklistCardsUI() {
    const cards = document.querySelectorAll('.checklist-card[data-place]');
    cards.forEach(card => {
      const placeName = card.dataset.place;
      const guide = getGuide(placeName);
      if (!guide) return;

      const isActive = state.activePlace === placeName && state.status !== 'idle';
      const isPlaying = isActive && state.status === 'playing';
      const isPaused = isActive && state.status === 'paused';
      const saved = !isActive ? getSavedProgress(placeName) : null;
      const hasSavedResume = Boolean(saved && saved.time > 1 && guide.audioSrc);

      const dur = isActive
        ? (state.duration > 0 ? state.duration : (guide.duration || 0))
        : (guide.duration || 0);
      const cur = isActive
        ? Math.min(state.currentTime || 0, dur || state.currentTime || 0)
        : (hasSavedResume ? Math.min(saved.time, dur || saved.time) : 0);
      const activeParaIdx = isActive ? state.paraIndex : (hasSavedResume ? (saved.paraIndex || findParaIndexForTime(guide, cur)) : -1);
      const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

      card.classList.toggle('audio-active', isPlaying);

      const playBtn = card.querySelector('.checklist-play-btn');
      if (playBtn) {
        if (isPlaying) {
          playBtn.innerHTML = '⏸ 일시정지';
          playBtn.classList.add('playing');
        } else if (isPaused || hasSavedResume) {
          playBtn.innerHTML = `▶ 이어 듣기 (${formatTime(cur)})`;
          playBtn.classList.remove('playing');
        } else {
          playBtn.innerHTML = '▶ 오디오 재생';
          playBtn.classList.remove('playing');
        }
      }

      const stopBtn = card.querySelector('.checklist-stop-btn');
      if (stopBtn) {
        stopBtn.disabled = !(isActive || hasSavedResume);
      }

      card.querySelectorAll('.checklist-skip-btn').forEach(btn => {
        btn.disabled = !guide.audioSrc;
      });

      const progressEl = card.querySelector('.checklist-audio-progress');
      if (progressEl) {
        const total = guide.paragraphs.length;
        if (guide.audioSrc) {
          if (isActive || hasSavedResume) {
            progressEl.textContent = `${formatTime(cur)} / ${formatTime(dur)} · ${activeParaIdx + 1}/${total} 문단`;
          } else {
            progressEl.textContent = `00:00 / ${formatTime(dur)} · 총 ${total}문단`;
          }
        } else {
          const current = isActive ? (state.paraIndex + 1) : 0;
          progressEl.textContent = isActive ? `${current} / ${total} 문단` : `총 ${total}문단`;
        }
      }

      const seekEl = card.querySelector('.checklist-audio-seek');
      if (seekEl && document.activeElement !== seekEl) {
        seekEl.max = dur > 0 ? String(Math.ceil(dur)) : '100';
        seekEl.value = String(Math.floor(cur));
        seekEl.style.setProperty('--seek-pct', `${pct.toFixed(1)}%`);
      }

      card.querySelectorAll('.checklist-rate-btn').forEach(btn => {
        btn.classList.toggle('active', parseFloat(btn.dataset.rate) === state.rate);
      });

      const paras = card.querySelectorAll('.audio-para');
      paras.forEach((pEl, idx) => {
        const activePara = (isActive || hasSavedResume) && idx === activeParaIdx;
        pEl.classList.toggle('active', activePara);
        if (isActive && activePara && card.classList.contains('expanded') && AppState?.tab === 'checklist') {
          const scrollKey = `${placeName}:${idx}`;
          if (lastScrolledKey !== scrollKey) {
            lastScrolledKey = scrollKey;
            pEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }
      });
    });
  }

  function updateMiniPlayerUI() {
    const bar = document.getElementById('audioMiniPlayer');
    if (!bar) return;

    const guide = getGuide(state.activePlace);
    const shouldShow = Boolean(guide && (state.status === 'playing' || state.status === 'paused'));
    bar.classList.toggle('visible', shouldShow);
    if (!shouldShow) return;

    const dur = state.duration > 0 ? state.duration : (guide.duration || 0);
    const cur = Math.min(state.currentTime || 0, dur || state.currentTime || 0);
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

    const titleEl = document.getElementById('audioMiniTitle');
    const subEl = document.getElementById('audioMiniSub');
    const toggleBtn = document.getElementById('audioMiniToggle');
    const fillEl = document.getElementById('audioMiniProgressFill');

    if (titleEl) titleEl.textContent = guide.displayTitle || state.activePlace;
    if (subEl) {
      const statusText = state.status === 'playing' ? '재생 중' : '일시정지';
      if (state.mode === 'audio') {
        subEl.textContent = `${statusText} · ${formatTime(cur)} / ${formatTime(dur)} (${state.rate}x)`;
      } else {
        subEl.textContent = `${statusText} · ${state.paraIndex + 1} / ${guide.paragraphs.length} 문단 (${state.rate}x)`;
      }
    }
    if (toggleBtn) {
      toggleBtn.textContent = state.status === 'playing' ? '⏸' : '▶';
      toggleBtn.setAttribute('aria-label', state.status === 'playing' ? '일시정지' : '재생');
    }
    if (fillEl) {
      fillEl.style.width = `${pct.toFixed(1)}%`;
    }
  }

  function openActiveInChecklist() {
    if (!state.activePlace) return;
    if (typeof UI !== 'undefined' && typeof UI.openChecklistGuideByName === 'function') {
      UI.openChecklistGuideByName(state.activePlace);
    }
  }

  function getState() {
    return { ...state };
  }

  // 백그라운드/화면 OFF 시에도 <audio> 재생은 중단하지 않고, 진행 위치만 저장
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (state.mode === 'audio' && state.activePlace && audio) {
          saveProgress(state.activePlace, audio.currentTime || state.currentTime, state.paraIndex);
        }
      } else {
        if (state.mode === 'audio' && state.activePlace && audio) {
          state.status = audio.paused ? 'paused' : 'playing';
          state.currentTime = audio.currentTime || state.currentTime;
          updateMediaSessionState();
        }
        syncUI();
      }
    });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => {
      if (state.mode === 'audio' && state.activePlace && audio) {
        saveProgress(state.activePlace, audio.currentTime || state.currentTime, state.paraIndex);
      } else if (state.mode === 'tts' && synth) {
        try { synth.cancel(); } catch (e) {}
      }
    });
  }

  return {
    play,
    pause,
    resume,
    togglePlayPause,
    seekTo,
    seekBy,
    stop,
    setRate,
    syncUI,
    openActiveInChecklist,
    getState
  };
})();
