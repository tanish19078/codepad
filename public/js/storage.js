/**
 * Zero-login localStorage persistence for TestSQL:
 *  - Debounced writes for SQL drafts (zero typing jank) + instant flush on navigation/unload
 *  - Stale-while-revalidate local bank cache for sub-5ms repeat boot
 *  - JSON export/import and reset
 */
(function () {
  const KEY = 'testsql-v1';
  const BANK_KEY = 'testsql-bank-v3';

  const blank = () => ({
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
  });

  function hydrate(raw) {
    return {
      ...blank(),
      ...raw,
      drafts: { ...(raw?.drafts || {}) },
      mcqChoices: { ...(raw?.mcqChoices || {}) },
      mcqSubmitted: { ...(raw?.mcqSubmitted || {}) },
      status: { ...(raw?.status || {}) },
      lastVerdicts: { ...(raw?.lastVerdicts || {}) },
      collapsedTopics: Array.isArray(raw?.collapsedTopics) ? raw.collapsedTopics : [],
    };
  }

  let state = blank();
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) state = hydrate(JSON.parse(saved));
  } catch { /* ignore */ }

  let saveTimer = null;
  function persistNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ }
  }
  function persistSoon() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(persistNow, 250);
  }
  window.addEventListener('beforeunload', () => { if (saveTimer) persistNow(); });

  window.TestSQLStorage = {
    getDraft: id => state.drafts[id] || '',
    saveDraft(id, code) {
      if (!id) return;
      if (code) state.drafts[id] = code;
      else delete state.drafts[id];
      persistSoon();
    },
    clearDraft(id) { delete state.drafts[id]; persistNow(); },
    flush: persistNow,

    getMcqChoice: id => state.mcqChoices[id] || null,
    setMcqChoice(id, val) {
      if (!id) return;
      if (val) state.mcqChoices[id] = val; else delete state.mcqChoices[id];
      persistNow();
    },
    isMcqSubmitted: id => Boolean(state.mcqSubmitted[id]),
    setMcqSubmitted(id, flag) {
      if (flag) state.mcqSubmitted[id] = true; else delete state.mcqSubmitted[id];
      persistNow();
    },
    clearMcq(id) {
      delete state.mcqChoices[id];
      delete state.mcqSubmitted[id];
      if (state.status[id] === 'attempted') delete state.status[id];
      persistNow();
    },

    getStatus: id => state.status[id] || 'pending',
    markStatus(id, next, info) {
      if (!id) return;
      if (!(state.status[id] === 'solved' && next === 'attempted')) state.status[id] = next;
      if (info) state.lastVerdicts[id] = { ...info, updatedAt: Date.now() };
      persistNow();
    },
    getLastVerdict: id => state.lastVerdicts[id] || null,

    getCounts(questions) {
      let solved = 0, attempted = 0, codingSolved = 0, mcqSolved = 0;
      for (const q of questions || []) {
        const st = state.status[q.id];
        if (st === 'solved') {
          solved++; attempted++;
          if (q.type === 'Coding') codingSolved++; else mcqSolved++;
        } else if (st === 'attempted' || state.drafts[q.id] || state.mcqChoices[q.id]) {
          attempted++;
        }
      }
      return { solved, attempted, codingSolved, mcqSolved };
    },

    getTheme: () => (state.theme === 'dark' ? 'dark' : 'light'),
    setTheme(t) { state.theme = t === 'dark' ? 'dark' : 'light'; persistNow(); },
    getLastQuestionId: () => state.lastQuestionId,
    setLastQuestionId(id) { state.lastQuestionId = id; persistNow(); },
    getActiveTopic: () => state.activeTopic || 'all',
    setActiveTopic(id) { state.activeTopic = id || 'all'; persistNow(); },
    getCollapsedTopics: () => new Set(state.collapsedTopics),
    setCollapsedTopics(set) { state.collapsedTopics = Array.from(set); persistNow(); },
    getTimerSeconds: () => Number(state.timerSeconds) || 0,
    setTimerSeconds(s) { state.timerSeconds = Math.max(0, s | 0); persistNow(); },

    getCachedBank() {
      try {
        const raw = localStorage.getItem(BANK_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch { return null; }
    },
    setCachedBank(bank) {
      try { localStorage.setItem(BANK_KEY, JSON.stringify(bank)); } catch { /* ignore */ }
    },

    exportJson: () => JSON.stringify({ app: 'TestSQL', exportedAt: new Date().toISOString(), data: state }, null, 2),
    importJson(raw) {
      const parsed = JSON.parse(raw);
      const data = parsed?.data || parsed;
      if (!data || typeof data !== 'object') throw new Error('Invalid backup file');
      state = hydrate(data);
      persistNow();
    },
    resetAll() {
      const keepTheme = state.theme;
      state = { ...blank(), theme: keepTheme };
      persistNow();
    },
  };
})();
