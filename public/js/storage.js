/**
 * Zero-login browser localStorage persistence for TestSQL.
 * Stores per-question SQL drafts, MCQ selections, solved/attempted status,
 * theme, collapsed topic state, session timer, and JSON export/import.
 */
(function () {
  const STORAGE_KEY = 'testsql-v1';

  function defaultState() {
    return {
      version: 1,
      theme: 'light',
      lastQuestionId: null,
      activeTopic: 'all',
      collapsedTopics: [],
      timerSeconds: 0,
      drafts: {},
      mcqChoices: {},
      mcqSubmitted: {},
      status: {},
      lastVerdicts: {},
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        drafts: { ...(parsed.drafts || {}) },
        mcqChoices: { ...(parsed.mcqChoices || {}) },
        mcqSubmitted: { ...(parsed.mcqSubmitted || {}) },
        status: { ...(parsed.status || {}) },
        lastVerdicts: { ...(parsed.lastVerdicts || {}) },
        collapsedTopics: Array.isArray(parsed.collapsedTopics) ? parsed.collapsedTopics : [],
      };
    } catch {
      return defaultState();
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('[TestSQLStorage] unable to persist state:', err.message);
    }
  }

  const api = {
    getState() {
      return state;
    },

    getDraft(questionId) {
      return state.drafts[questionId] || '';
    },

    saveDraft(questionId, code) {
      if (!questionId) return;
      if (!code) {
        delete state.drafts[questionId];
      } else {
        state.drafts[questionId] = code;
      }
      persist();
    },

    clearDraft(questionId) {
      delete state.drafts[questionId];
      persist();
    },

    getMcqChoice(questionId) {
      return state.mcqChoices[questionId] || null;
    },

    setMcqChoice(questionId, optionLabel) {
      if (!questionId) return;
      if (!optionLabel) {
        delete state.mcqChoices[questionId];
      } else {
        state.mcqChoices[questionId] = optionLabel;
      }
      persist();
    },

    isMcqSubmitted(questionId) {
      return Boolean(state.mcqSubmitted[questionId]);
    },

    setMcqSubmitted(questionId, submitted) {
      if (!questionId) return;
      if (submitted) state.mcqSubmitted[questionId] = true;
      else delete state.mcqSubmitted[questionId];
      persist();
    },

    clearMcq(questionId) {
      delete state.mcqChoices[questionId];
      delete state.mcqSubmitted[questionId];
      if (state.status[questionId] === 'attempted') {
        delete state.status[questionId];
      }
      persist();
    },

    getStatus(questionId) {
      return state.status[questionId] || 'pending';
    },

    markStatus(questionId, newStatus, verdictInfo) {
      if (!questionId) return;
      // Preserve 'solved' once achieved unless explicitly cleared
      if (state.status[questionId] === 'solved' && newStatus === 'attempted') {
        // still update lastVerdicts for reference
      } else {
        state.status[questionId] = newStatus;
      }
      if (verdictInfo) {
        state.lastVerdicts[questionId] = {
          ...verdictInfo,
          updatedAt: new Date().toISOString(),
        };
      }
      persist();
    },

    getLastVerdict(questionId) {
      return state.lastVerdicts[questionId] || null;
    },

    getCounts(questions) {
      let solved = 0;
      let attempted = 0;
      let codingSolved = 0;
      let mcqSolved = 0;
      for (const q of questions || []) {
        const st = state.status[q.id];
        if (st === 'solved') {
          solved++;
          attempted++;
          if (q.type === 'Coding') codingSolved++;
          else mcqSolved++;
        } else if (st === 'attempted' || state.drafts[q.id] || state.mcqChoices[q.id]) {
          attempted++;
        }
      }
      return { solved, attempted, codingSolved, mcqSolved };
    },

    getTheme() {
      return state.theme === 'dark' ? 'dark' : 'light';
    },

    setTheme(theme) {
      state.theme = theme === 'dark' ? 'dark' : 'light';
      persist();
    },

    getLastQuestionId() {
      return state.lastQuestionId;
    },

    setLastQuestionId(id) {
      state.lastQuestionId = id;
      persist();
    },

    getActiveTopic() {
      return state.activeTopic || 'all';
    },

    setActiveTopic(topicId) {
      state.activeTopic = topicId || 'all';
      persist();
    },

    getCollapsedTopics() {
      return new Set(state.collapsedTopics || []);
    },

    setCollapsedTopics(setOrArr) {
      state.collapsedTopics = Array.from(setOrArr);
      persist();
    },

    getTimerSeconds() {
      return Number(state.timerSeconds) || 0;
    },

    setTimerSeconds(sec) {
      state.timerSeconds = Math.max(0, Math.floor(Number(sec) || 0));
      persist();
    },

    exportJson() {
      return JSON.stringify(
        {
          app: 'TestSQL',
          exportedAt: new Date().toISOString(),
          data: state,
        },
        null,
        2
      );
    },

    importJson(rawText) {
      const parsed = JSON.parse(rawText);
      const payload = parsed && parsed.data ? parsed.data : parsed;
      if (!payload || typeof payload !== 'object') {
        throw new Error('Invalid TestSQL backup file');
      }
      state = {
        ...defaultState(),
        ...payload,
        drafts: { ...(payload.drafts || {}) },
        mcqChoices: { ...(payload.mcqChoices || {}) },
        mcqSubmitted: { ...(payload.mcqSubmitted || {}) },
        status: { ...(payload.status || {}) },
        lastVerdicts: { ...(payload.lastVerdicts || {}) },
        collapsedTopics: Array.isArray(payload.collapsedTopics) ? payload.collapsedTopics : [],
      };
      persist();
      return state;
    },

    resetAll() {
      const keepTheme = state.theme;
      state = { ...defaultState(), theme: keepTheme };
      persist();
      return state;
    },
  };

  window.TestSQLStorage = api;
})();
