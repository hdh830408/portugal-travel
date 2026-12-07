const AIService = {
  DEFAULT_MODEL: 'google/gemini-2.0-flash-lite-preview-02-05:free',
  SAFE_MODELS: [
    'google/gemini-2.0-flash-exp:free',
    'google/gemini-2.0-pro-exp-02-05:free',
    'google/gemini-2.0-flash-lite-preview-02-05:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'qwen/qwen-2.5-72b-instruct:free',
    'microsoft/phi-3-mini-128k-instruct:free',
    'openrouter/free'
  ],

  init: function() {
    let model = localStorage.getItem('it_model') || 'gemini-1.5-flash';
    let provider = localStorage.getItem('it_ai_provider') || 'google';

    if (provider === 'openrouter' && !this.SAFE_MODELS.includes(model)) {
      model = this.DEFAULT_MODEL;
      localStorage.setItem('it_model', model);
    }

    if (typeof AppState !== 'undefined') {
      AppState.ai.model = model;
      AppState.ai.provider = provider;
    }
  },

  getKey: function() {
    return localStorage.getItem('it_api_key') || '';
  },

  setKey: function(key) {
    if (key && key.trim()) {
      localStorage.setItem('it_api_key', key.trim());
    }
  },

  setModel: function(modelId) {
    localStorage.setItem('it_model', modelId);
    if (typeof AppState !== 'undefined') {
      AppState.ai.model = modelId;
    }
  },

  generateSystemPrompt: function() {
    if (typeof APP_DATA === 'undefined') return '';

    const dayContext = APP_DATA.foodByDay.map(d =>
      d.dayNum + '(' + d.title + '): ' +
      d.categories.map(c => c.places.slice(0, 5).map(p => p.name + '(★' + p.rating + ')').join(',')).join(' | ')
    ).join('\n');

    const itinContext = APP_DATA.itinerary.map(d =>
      d.dayLabel + ' ' + d.title + ': ' + d.schedule.slice(0, 6).map(s => `${s.time} ${s.activity}`).join(', ')
    ).join('\n');

    const aiCtx = (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.aiContext)
      ? APP_CONFIG.aiContext
      : '이탈리아 여행 일정';

    return `당신은 이탈리아 여행 전문 AI 어시스턴트입니다. ${aiCtx}을 도와줍니다.\n\n[장소/맛집 DB]\n${dayContext}\n\n[일정]\n${itinContext}\n\n규칙: 반드시 자연스러운 한국어로만 답변하세요. 이모지를 적절히 사용하세요. 답변에 언급되는 모든 장소와 식당 이름은 반드시 [장소명] 형식으로 대괄호로 감싸서 작성하세요. 절대 '링크'라는 단어를 생성하지 마세요. 3-5문장으로 간결하게 답변하세요.`;
  },

  fetchResponse: async function(userMessage, signal, onChunk) {
    const provider = AppState.ai.provider || 'google';
    if (provider === 'google') {
      return this.fetchGeminiResponse(userMessage, signal, onChunk);
    }

    const apiKey = this.getKey();
    if (!apiKey) {
      throw new Error('OpenRouter API 키가 입력되지 않았습니다. ⚙️ 설정에서 키를 등록해주세요.');
    }

    const model = AppState.ai.model || this.DEFAULT_MODEL;
    const systemPrompt = this.generateSystemPrompt();

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey.trim(),
        'HTTP-Referer': 'https://italy-travel.app',
        'X-Title': 'Italy Travel 2027'
      },
      body: JSON.stringify({
        model: model,
        max_tokens: 1000,
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userMessage }],
        stream: true
      }),
      signal: signal
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      let errorMsg = data?.error?.message || 'API Error ' + response.status;
      if (response.status === 401) errorMsg = 'API 키 오류. 설정에서 새 키를 입력해주세요.';
      if (response.status === 429) errorMsg = '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.';
      throw new Error(errorMsg);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6).trim();
          if (dataStr === '[DONE]') return fullText;
          try {
            const data = JSON.parse(dataStr);
            const content = data.choices[0]?.delta?.content || '';
            if (content) {
              fullText += content;
              if (onChunk) onChunk(content);
            }
          } catch (e) { console.warn('Stream parse error', e); }
        }
      }
    }
    return fullText || 'AI로부터 응답을 받지 못했어요. (빈 응답)';
  },

  fetchGeminiResponse: async function(userMessage, signal, onChunk) {
    const apiKey = localStorage.getItem('it_gemini_key');
    if (!apiKey) throw new Error('Google Gemini API 키가 입력되지 않았습니다. ⚙️ 설정에서 키를 등록해주세요.');

    let model = AppState.ai.model || 'gemini-1.5-flash';
    if (model.includes('/')) model = 'gemini-1.5-flash';

    const systemPrompt = this.generateSystemPrompt();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?key=${apiKey}&alt=sse`;

    const body = {
      contents: [{ role: 'user', parts: [{ text: systemPrompt + '\n\n사용자 질문: ' + userMessage }] }]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: signal
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      let errorMsg = data?.error?.message || 'API Error ' + response.status;
      if (response.status === 429 || errorMsg.includes('Quota exceeded') || errorMsg.includes('limit: 0')) {
        errorMsg = '이 AI 모델의 무료 제공량이 초과되었거나 지원하지 않는 계정입니다. ⚙️ 설정에서 [Gemini 1.5 Flash] 등 다른 무료 모델로 변경해주세요!';
      }
      throw new Error('Gemini API 오류: ' + errorMsg);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6).trim();
          if (!dataStr || dataStr === '[DONE]') continue;
          try {
            const data = JSON.parse(dataStr);
            const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (content) {
              fullText += content;
              if (onChunk) onChunk(content);
            }
          } catch (e) { console.warn('Stream parse error', e); }
        }
      }
    }
    return fullText || 'AI로부터 응답을 받지 못했어요.';
  }
};
