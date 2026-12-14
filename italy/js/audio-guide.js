// ═══════════════════════════════════════════════════════════════════════════
// 🎧 AUDIO GUIDE CONTROLLER (Web Speech API 내장 TTS + 백그라운드 미니 플레이어)
// ═══════════════════════════════════════════════════════════════════════════

const AudioGuideController = (() => {
  const synth = (typeof window !== 'undefined' && 'speechSynthesis' in window) ? window.speechSynthesis : null;
  let voices = [];
  let utteranceToken = 0;

  const state = {
    activePlace: null,
    status: 'idle', // 'idle' | 'playing' | 'paused'
    paraIndex: 0,
    chunkIndex: 0,
    chunks: [],
    rate: (() => {
      try {
        const saved = parseFloat(localStorage.getItem('it_audio_rate'));
        return [0.9, 1.0, 1.2, 1.5].includes(saved) ? saved : 1.0;
      } catch (e) {
        return 1.0;
      }
    })()
  };

  function loadVoices() {
    if (!synth) return;
    try {
      voices = synth.getVoices() || [];
    } catch (e) {
      voices = [];
    }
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

  // Chrome 등 브라우저의 15초 내장 TTS 끊김 방지를 위해 문단을 문장 단위로 안전하게 분할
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

  function getGuide(placeName) {
    if (typeof AUDIO_GUIDES === 'undefined' || !placeName) return null;
    return AUDIO_GUIDES[placeName] || null;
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
    try {
      synth.speak(utter);
    } catch (e) {
      state.status = 'paused';
      syncUI();
    }
  }

  function advanceChunk() {
    const guide = getGuide(state.activePlace);
    if (!guide) {
      stop();
      return;
    }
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

  function finishPlayback() {
    cancelSpeech();
    const finishedName = state.activePlace;
    state.status = 'idle';
    state.paraIndex = 0;
    state.chunkIndex = 0;
    state.chunks = [];
    syncUI();
    if (finishedName) {
      Toast?.show?.(`🎧 ${finishedName} 오디오 가이드 재생 완료`);
    }
  }

  function play(placeName, startParaIdx = 0) {
    const guide = getGuide(placeName);
    if (!guide) {
      Toast?.show?.('⚠️ 오디오 가이드 원고가 없습니다.');
      return;
    }
    if (!synth) {
      Toast?.show?.('⚠️ 이 브라우저는 내장 음성 안내(TTS)를 지원하지 않습니다.');
      return;
    }

    const clampedIdx = Math.max(0, Math.min(startParaIdx, guide.paragraphs.length - 1));
    cancelSpeech();
    state.activePlace = placeName;
    state.status = 'playing';
    state.paraIndex = clampedIdx;
    state.chunkIndex = 0;
    state.chunks = splitParagraphToChunks(guide.paragraphs[clampedIdx]);
    speakCurrentChunk();
  }

  function pause() {
    if (state.status !== 'playing') return;
    cancelSpeech();
    state.status = 'paused';
    syncUI();
  }

  function resume() {
    if (!state.activePlace) return;
    if (state.status === 'playing') return;
    if (!synth) {
      Toast?.show?.('⚠️ 이 브라우저는 내장 음성 안내(TTS)를 지원하지 않습니다.');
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
        play(target, 0);
      }
      return;
    }

    play(target, 0);
  }

  function stop() {
    cancelSpeech();
    state.activePlace = null;
    state.status = 'idle';
    state.paraIndex = 0;
    state.chunkIndex = 0;
    state.chunks = [];
    syncUI();
  }

  function setRate(newRate) {
    const parsed = parseFloat(newRate);
    if (![0.9, 1.0, 1.2, 1.5].includes(parsed)) return;
    state.rate = parsed;
    try { localStorage.setItem('it_audio_rate', String(parsed)); } catch (e) {}

    if (state.status === 'playing') {
      cancelSpeech();
      speakCurrentChunk();
    } else {
      syncUI();
    }
  }

  function syncUI() {
    updateChecklistCardsUI();
    updateMiniPlayerUI();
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

      card.classList.toggle('audio-active', isPlaying);

      const playBtn = card.querySelector('.checklist-play-btn');
      if (playBtn) {
        if (isPlaying) {
          playBtn.innerHTML = '⏸ 일시정지';
          playBtn.classList.add('playing');
        } else if (isPaused) {
          playBtn.innerHTML = '▶ 이어 듣기';
          playBtn.classList.remove('playing');
        } else {
          playBtn.innerHTML = '▶ 오디오 재생';
          playBtn.classList.remove('playing');
        }
      }

      const stopBtn = card.querySelector('.checklist-stop-btn');
      if (stopBtn) {
        stopBtn.disabled = !isActive;
      }

      const progressEl = card.querySelector('.checklist-audio-progress');
      if (progressEl) {
        const total = guide.paragraphs.length;
        const current = isActive ? (state.paraIndex + 1) : 0;
        progressEl.textContent = isActive ? `${current} / ${total} 문단` : `총 ${total}문단`;
      }

      card.querySelectorAll('.checklist-rate-btn').forEach(btn => {
        btn.classList.toggle('active', parseFloat(btn.dataset.rate) === state.rate);
      });

      const paras = card.querySelectorAll('.audio-para');
      paras.forEach((pEl, idx) => {
        const activePara = isActive && idx === state.paraIndex;
        pEl.classList.toggle('active', activePara);
        if (activePara && card.classList.contains('expanded') && AppState?.tab === 'checklist') {
          pEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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

    const titleEl = document.getElementById('audioMiniTitle');
    const subEl = document.getElementById('audioMiniSub');
    const toggleBtn = document.getElementById('audioMiniToggle');

    if (titleEl) titleEl.textContent = guide.displayTitle || state.activePlace;
    if (subEl) {
      const statusText = state.status === 'playing' ? '재생 중' : '일시정지';
      subEl.textContent = `${statusText} · ${state.paraIndex + 1} / ${guide.paragraphs.length} 문단 (${state.rate}x)`;
    }
    if (toggleBtn) {
      toggleBtn.textContent = state.status === 'playing' ? '⏸' : '▶';
      toggleBtn.setAttribute('aria-label', state.status === 'playing' ? '일시정지' : '재생');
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

  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => {
      if (synth) {
        try { synth.cancel(); } catch (e) {}
      }
    });
  }

  return {
    play,
    pause,
    resume,
    togglePlayPause,
    stop,
    setRate,
    syncUI,
    openActiveInChecklist,
    getState
  };
})();
