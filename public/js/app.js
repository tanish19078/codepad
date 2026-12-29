/**
 * TestSQL App Controller — Responsive Mobile + Desktop Workbench,
 * Guarded Split-API Client (no bulk dump), Server-Side MCQ Grading & Live MySQL 8.0.
 */
(function () {
  const S = window.TestSQLStorage;
  const $ = id => document.getElementById(id);
  const SRC_LABEL = { SYNTAX: 'Syntax Rev', 'SET1-6': 'Set 1–6', ST1: 'ST1', ST2: 'ST2' };
  const isMobile = () => window.matchMedia('(max-width: 820px)').matches;

  const app = {
    meta: null,
    topics: [],
    topicMap: new Map(),
    catalog: [],
    catMap: new Map(),
    sprintIds: [],
    sprintSet: new Set(),
    sprintList: [],
    syntaxIds: [],
    syntaxSet: new Set(),
    syntaxList: [],
    detailCache: new Map(),
    inflight: new Map(),
    revealCache: new Map(),
    mcqExplainCache: new Map(),
    preloadedImgs: new Set(),
    hoverTimer: 0,
    bankVersion: '',
    filtered: [],
    queue: [],
    queueKey: '',
    cur: null,
    view: 'dashboard',
    mtab: 'problem',
    filters: { topic: 'all', type: 'all', source: 'all', status: 'all', search: '' },
    collapsed: S.getCollapsedTopics(),
    editor: null,
    running: false,
    runCache: new Map(),
    sessionToken: '',
    timerSec: S.getTimerSeconds(),
    timerPaused: false,
    examMode: S.getExamMode(),
    toastId: 0,
    headCollapsed: false,
    loadSeq: 0,
  };

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const safeImgUrl = url => {
    const clean = String(url || '').trim();
    if (/^images\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|webp|svg)$/i.test(clean)) return clean;
    if (/^https:\/\/[^\s"'<>]+$/i.test(clean)) return clean;
    return '';
  };
  const preloadImgs = list => {
    for (const raw of list || []) {
      const url = safeImgUrl(raw);
      if (!url || app.preloadedImgs.has(url)) continue;
      app.preloadedImgs.add(url);
      const im = new Image();
      im.decoding = 'async';
      im.src = url;
    }
  };
  const fmtTime = sec => {
    const s = Math.max(0, sec | 0);
    return [s / 3600, (s % 3600) / 60, s % 60].map(v => String(v | 0).padStart(2, '0')).join(':');
  };
  const toast = msg => {
    const el = $('toastEl');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(app.toastId);
    app.toastId = setTimeout(() => el.classList.add('hidden'), 2200);
  };

  /* -------------------- Signed Guarded API Client -------------------- */

  async function ensureSession(force = false) {
    if (app.sessionToken && !force) return app.sessionToken;
    const r = await fetch('/api/session', { credentials: 'same-origin' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.token) throw new Error(d.error || 'Could not start session');
    app.sessionToken = d.token;
    return app.sessionToken;
  }

  async function apiFetch(url, opts = {}, retried = false) {
    await ensureSession(false);
    const headers = { 'X-TestSQL-Token': app.sessionToken, ...(opts.headers || {}) };
    const r = await fetch(url, { credentials: 'same-origin', ...opts, headers });
    if (r.status === 401 && !retried) {
      await ensureSession(true);
      return apiFetch(url, opts, true);
    }
    if (r.status === 429 && !retried) {
      const waitMs = Math.min(5000, Math.max(500, (Number(r.headers.get('Retry-After')) || 1) * 1000));
      await new Promise(resolve => setTimeout(resolve, waitMs));
      return apiFetch(url, opts, true);
    }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || `Request failed (${r.status})`);
    return data;
  }

  /* -------------------- Safe Markdown & TSV Renderers -------------------- */

  // Intrinsic PNG dimensions for all 24 ST2 diagrams — eliminates img-decode CLS on #qAssistStack
  const IMG_DIMS = {
    'images/st2/q085_Customer_Order_Total_Procedure_img1.png': [802, 477],
    'images/st2/q087_Stored_Procedure_img1.png': [825, 482],
    'images/st2/q088_Stored_Procedure_2_img1.png': [815, 487],
    'images/st2/q096_storedprogram1_img1.png': [752, 227],
    'images/st2/q099_Trigger_6_img1.png': [820, 612],
    'images/st2/q100_Trigger_5_img1.png': [822, 647],
    'images/st2/q101_Trigger_2_img1.png': [805, 322],
    'images/st2/q111_2_NF_ques7_img1.png': [885, 313],
    'images/st2/q112_2NF_que6_img1.png': [741, 244],
    'images/st2/q112_2NF_que6_img2.png': [734, 130],
    'images/st2/q113_2NF_que5_img1.png': [721, 284],
    'images/st2/q113_2NF_que5_img2.png': [729, 126],
    'images/st2/q114_2NF_que4_img1.png': [735, 463],
    'images/st2/q115_2NF_que3_img1.png': [761, 250],
    'images/st2/q115_2NF_que3_img2.png': [762, 138],
    'images/st2/q116_2NF_que2_img1.png': [749, 265],
    'images/st2/q116_2NF_que2_img2.png': [743, 136],
    'images/st2/q117_3NF_que1_img1.png': [745, 269],
    'images/st2/q117_3NF_que1_img2.png': [837, 151],
    'images/st2/q118_3NF_que2_img1.png': [1100, 531],
    'images/st2/q119_3NF_que3_img1.png': [1024, 482],
    'images/st2/q120_3NF_que4_img1.png': [1024, 485],
    'images/st2/q121_3NF_que5_img1.png': [1100, 531],
    'images/st2/q122_3NF_que6_img1.png': [1100, 531],
  };

  function renderMd(md) {
    const blocks = [];
    const src = String(md || '').replace(/\r/g, '').replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const body = /sql/i.test(lang) && window.highlightSql ? window.highlightSql(code.trimEnd()) : esc(code.trimEnd());
      blocks.push(`<pre><code>${body}</code></pre>`);
      return `\n@@CB_${blocks.length - 1}@@\n`;
    });

    const inl = t => esc(t)
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, a, u) => {
        const srcUrl = safeImgUrl(u);
        if (!srcUrl) return '';
        const dim = IMG_DIMS[srcUrl];
        const sz = dim ? ` width="${dim[0]}" height="${dim[1]}"` : '';
        return `<img src="${srcUrl}"${sz} alt="${a || 'Diagram'}" fetchpriority="high" decoding="async" />`;
      })
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');

    const lines = src.split('\n');
    let out = '', i = 0;
    const isTblSep = s => /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(s);

    while (i < lines.length) {
      const tr = lines[i].trim();
      if (!tr) { i++; continue; }
      const cb = tr.match(/^@@CB_(\d+)@@$/);
      if (cb) { out += blocks[+cb[1]]; i++; continue; }
      const hm = tr.match(/^(#{1,4})\s+(.+)$/);
      if (hm) { const l = Math.min(4, Math.max(3, hm[1].length)); out += `<h${l}>${inl(hm[2])}</h${l}>`; i++; continue; }

      if (tr.includes('|') && i + 1 < lines.length && isTblSep(lines[i + 1].trim())) {
        const split = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        const hdr = split(lines[i]);
        i += 2;
        out += `<table><thead><tr>${hdr.map(h => `<th>${inl(h)}</th>`).join('')}</tr></thead><tbody>`;
        while (i < lines.length && lines[i].includes('|') && !lines[i].trim().startsWith('@@CB_')) {
          const r = split(lines[i++]);
          out += `<tr>${hdr.map((_, c) => `<td>${inl(r[c] || '')}</td>`).join('')}</tr>`;
        }
        out += '</tbody></table>';
        continue;
      }

      if (/^[-*+]\s+/.test(tr)) {
        out += '<ul>';
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) out += `<li>${inl(lines[i++].trim().replace(/^[-*+]\s+/, ''))}</li>`;
        out += '</ul>';
        continue;
      }
      if (/^\d+[.)]\s+/.test(tr)) {
        out += '<ol>';
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) out += `<li>${inl(lines[i++].trim().replace(/^\d+[.)]\s+/, ''))}</li>`;
        out += '</ol>';
        continue;
      }

      const p = [tr]; i++;
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s+|[-*+]\s+|\d+[.)]\s+|@@CB_)/.test(lines[i].trim())
        && !(lines[i].includes('|') && i + 1 < lines.length && isTblSep(lines[i + 1].trim()))) {
        p.push(lines[i++].trim());
      }
      out += `<p>${inl(p.join(' '))}</p>`;
    }
    return out;
  }

  function renderTsv(text, cmp) {
    const clean = String(text || '').replace(/\r/g, '').trim();
    if (!clean) return '<div class="empty-msg">(empty output)</div>';
    const lines = clean.split('\n');
    const cmpLines = cmp !== undefined ? String(cmp || '').replace(/\r/g, '').trim().split('\n') : null;
    return `<table class="res-tbl"><tbody>${lines.map((ln, idx) => {
      const cmpLn = cmpLines ? cmpLines[idx] : undefined;
      const cls = cmpLines ? (cmpLn === ln ? 'ok' : 'bad') : '';
      const tag = idx === 0 && lines.length > 1 ? 'th' : 'td';
      const cols = ln.split('\t');
      const cmpCols = cmpLn !== undefined ? cmpLn.split('\t') : null;
      return `<tr class="${cls}">${cols.map((c, ci) => {
        const cellBad = cls === 'bad' && (!cmpCols || cmpCols[ci] !== c);
        return `<${tag}${cellBad ? ' class="cell-bad"' : ''}>${esc(c)}</${tag}>`;
      }).join('')}</tr>`;
    }).join('')}</tbody></table>`;
  }

  /* -------------------- Progress & Stats -------------------- */

  function updateStats() {
    const c = S.getCounts(app.catalog);
    const total = app.catalog.length;
    const codingTotal = app.meta?.codingCount || 0;
    const mcqTotal = app.meta?.mcqCount || 0;
    const pct = total ? Math.round((c.solved / total) * 100) : 0;

    $('headerSolvedCount').textContent = c.solved;
    $('headerTotalCount').textContent = total;
    $('statTotal').textContent = total;
    $('statBreakdown').textContent = `${codingTotal} Coding · ${mcqTotal} MCQs`;
    $('statSolved').textContent = `${c.solved} / ${total}`;
    $('statSolvedBar').style.width = `${pct}%`;
    $('statCodingSolved').textContent = c.codingSolved;
    $('statCodingTotal').textContent = `of ${codingTotal} live MySQL`;
    $('statMcqSolved').textContent = c.mcqSolved;
    $('statMcqTotal').textContent = `of ${mcqTotal} theory MCQs`;

    const sprintTotal = app.sprintList.length;
    if (sprintTotal) {
      const sprintSolved = app.sprintList.reduce((n, q) => n + (S.getStatus(q.id) === 'solved' ? 1 : 0), 0);
      const sprintPct = Math.round((sprintSolved / sprintTotal) * 100);
      $('sprintProgressText').textContent = `${sprintSolved} / ${sprintTotal} solved`;
      $('sprintProgressBar').style.width = `${sprintPct}%`;
      $('startSprintBtn').textContent = sprintSolved === sprintTotal
        ? 'Review Sprint'
        : sprintSolved > 0 ? 'Resume Sprint' : 'Start Sprint';
      $('viewSprintListBtn').textContent = `View ${sprintTotal} Qs`;
    }

    const syntaxTotal = app.syntaxList.length;
    if (syntaxTotal) {
      const syntaxSolved = app.syntaxList.reduce((n, q) => n + (S.getStatus(q.id) === 'solved' ? 1 : 0), 0);
      const syntaxPct = Math.round((syntaxSolved / syntaxTotal) * 100);
      $('syntaxProgressText').textContent = `${syntaxSolved} / ${syntaxTotal} solved`;
      $('syntaxProgressBar').style.width = `${syntaxPct}%`;
      $('startSyntaxBtn').textContent = syntaxSolved === syntaxTotal
        ? 'Review Syntax Rev'
        : syntaxSolved > 0 ? 'Resume Syntax Rev' : 'Start Syntax Rev';
      $('viewSyntaxListBtn').textContent = `View ${syntaxTotal} Qs`;
    }

    const lastQ = app.catMap.get(S.getLastQuestionId());
    if (c.solved > 0 || lastQ) {
      $('heroSubtext').textContent = c.solved
        ? `You've solved ${c.solved} of ${total} (${pct}%). Pick up where you left off or jump into any topic.`
        : 'Welcome back — continue practicing with live MySQL 8.0 and instant browser saves.';
      $('continuePracticeBtn').textContent = lastQ ? `Continue · ${lastQ.title.split(':')[0]}` : 'Continue Practice';
    } else {
      $('heroSubtext').textContent = 'Pick a topic below and write real MySQL 8.0 — every draft and verdict saves right in your browser.';
      $('continuePracticeBtn').textContent = 'Start Practicing';
    }
  }

  /* -------------------- Fast Delegated Dashboard -------------------- */

  function applyFilters() {
    const { topic, type, source, status, search } = app.filters;
    const q = search.trim().toLowerCase();
    app.filtered = app.catalog.filter(item => {
      if (topic !== 'all' && item.topicId !== topic) return false;
      if (type !== 'all' && item.type !== type) return false;
      if (source === 'SPRINT') {
        if (!app.sprintSet.has(item.id)) return false;
      } else if (source === 'SYNTAX') {
        if (!app.syntaxSet.has(item.id)) return false;
      } else if (source !== 'all' && item.source !== source) {
        return false;
      }
      const st = S.getStatus(item.id);
      if (status === 'solved' && st !== 'solved') return false;
      if (status === 'pending' && st === 'solved') return false;
      if (q && !item._hay.includes(q)) return false;
      return true;
    });
  }

  function renderTopicTable(list) {
    return `<table class="tp-table"><thead><tr>
      <th style="width:48px">#</th><th>Question</th><th style="width:94px">Set</th>
      <th style="width:76px">Type</th><th style="width:92px">Status</th><th style="width:118px;text-align:right">Action</th>
    </tr></thead><tbody>${list.map(q => {
      const st = S.getStatus(q.id);
      const stLbl = st === 'solved' ? 'Solved' : st === 'attempted' ? 'In Progress' : 'Pending';
      return `<tr>
        <td>${q.sr}</td>
        <td><span class="row-title" data-open="${esc(q.id)}">${esc(q.title)}</span>${q.subTopic ? `<span class="row-sub">${esc(q.subTopic)}</span>` : ''}</td>
        <td><span class="ptag src">${esc(SRC_LABEL[q.source] || q.source)}</span></td>
        <td><span class="ptag ${q.type === 'Coding' ? 'coding' : 'mcq'}">${q.type}</span></td>
        <td><span class="ptag ${st}">${stLbl}</span></td>
        <td style="text-align:right"><button type="button" class="solve-btn" data-open="${esc(q.id)}">${st === 'solved' ? 'Review' : 'Solve'}</button></td>
      </tr>`;
    }).join('')}</tbody></table>`;
  }

  function renderDashboard() {
    applyFilters();
    updateStats();

    const wrap = $('topicsContainer');
    wrap.removeAttribute('aria-busy');
    const shown = app.filtered.length;
    $('filterResultSummary').textContent = shown === app.catalog.length
      ? `${shown} questions across ${app.topics.length} DBMS topics`
      : `Showing ${shown} of ${app.catalog.length} matching questions`;

    if (!shown) {
      wrap.innerHTML = '<div class="empty-msg">No matching questions — try clearing your search or switching filters.</div>';
      return;
    }

    const byTopic = new Map();
    for (const q of app.filtered) {
      let arr = byTopic.get(q.topicId);
      if (!arr) { arr = []; byTopic.set(q.topicId, arr); }
      arr.push(q);
    }
    app._byTopic = byTopic;

    const searching = Boolean(app.filters.search.trim());
    wrap.innerHTML = app.topics.map(t => {
      const list = byTopic.get(t.id);
      if (!list) return '';
      const solved = list.reduce((n, q) => n + (S.getStatus(q.id) === 'solved' ? 1 : 0), 0);
      const coding = list.reduce((n, q) => n + (q.type === 'Coding' ? 1 : 0), 0);
      const mcq = list.length - coding;
      const pct = Math.round((solved / list.length) * 100);
      const collapsed = app.collapsed.has(t.id) && !searching;
      return `<article class="topic-card${collapsed ? ' collapsed' : ''}" data-topic="${t.id}">
        <div class="topic-head" data-toggle="${t.id}">
          <div class="topic-l">
            <span class="topic-chev">&#9662;</span>
            <span class="topic-num">${String(t.order).padStart(2, '0')}</span>
            <div class="topic-meta"><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p></div>
          </div>
          <div class="topic-r">
            <div class="topic-tags">${coding ? `<span class="cnt-tag">${coding} SQL</span>` : ''}${mcq ? `<span class="cnt-tag">${mcq} MCQ</span>` : ''}</div>
            <div class="topic-prog"><b><i style="width:${pct}%"></i></b><span>${solved}/${list.length}</span></div>
            <button type="button" class="mini-btn accent" data-practice="${t.id}">Practice</button>
          </div>
        </div>
        <div class="topic-body" data-rendered="${collapsed ? '0' : '1'}">${collapsed ? '' : renderTopicTable(list)}</div>
      </article>`;
    }).join('');
  }

  /* -------------------- Workbench, Mobile Tabs & O(1) Sidebar -------------------- */

  const sectionLabel = () => {
    if (app.filters.source === 'SPRINT') return 'Sprint';
    if (app.filters.source === 'SYNTAX') return 'Syntax Rev';
    const t = app.topicMap.get(app.filters.topic);
    if (t) return `T-${String(t.order).padStart(2, '0')}`;
    if (app.filters.source === 'SET1-6') return 'Set 1-6';
    return 'Sec-A';
  };

  function setMobileTab(tab) {
    app.mtab = tab;
    $('workbenchView').dataset.mtab = tab;
    document.querySelectorAll('.mob-tab').forEach(b => b.classList.toggle('active', b.dataset.mtab === tab));
    if (tab === 'console') {
      $('consoleDrawer').classList.remove('hidden');
      $('mobConsoleDot').classList.add('hidden');
    }
  }

  function setView(name, pushHash = true) {
    app.view = name;
    const isDash = name === 'dashboard';
    $('dashboardView').classList.toggle('hidden', !isDash);
    $('workbenchView').classList.toggle('hidden', isDash);
    $('navDashboardBtn').classList.toggle('active', isDash);
    $('navWorkbenchBtn').classList.toggle('active', !isDash);
    if (isDash) {
      renderDashboard();
      if (pushHash && location.hash !== '#dashboard') history.pushState(null, '', '#dashboard');
    } else if (!app.cur && app.catalog.length) {
      const target = app.catMap.get(S.getLastQuestionId()) || app.catalog[0];
      openQuestion(target.id, app.filtered.length ? app.filtered : app.catalog, sectionLabel());
    }
  }

  function syncSidebar(forceRebuild = false) {
    const listEl = $('sidebarList');
    const curId = app.cur?.id;
    const nextKey = app.queue.map(q => q.id).join(',');

    if (forceRebuild || app.queueKey !== nextKey) {
      app.queueKey = nextKey;
      listEl.innerHTML = app.queue.map((q, i) => {
        const st = S.getStatus(q.id);
        const cls = ['side-btn', st === 'solved' ? 'solved' : st === 'attempted' ? 'attempted' : '', q.id === curId ? 'active' : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-qid="${esc(q.id)}" title="${esc(q.title)}">${i + 1}</button>`;
      }).join('');
    } else {
      // O(1)-style surgical class update without rebuilding 192 DOM nodes
      listEl.querySelector('.side-btn.active')?.classList.remove('active');
      if (curId) {
        const btn = listEl.querySelector(`.side-btn[data-qid="${CSS.escape(curId)}"]`);
        if (btn) {
          const st = S.getStatus(curId);
          btn.classList.toggle('solved', st === 'solved');
          btn.classList.toggle('attempted', st === 'attempted');
          btn.classList.add('active');
        }
      }
    }
    requestAnimationFrame(() => {
      listEl.querySelector('.side-btn.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }

  const QCACHE_KEY = 'testsql-qcache-v3';
  const QCACHE_MAX = 80;

  function hydrateDetailCache(ver) {
    app.bankVersion = String(ver || '');
    try {
      const raw = sessionStorage.getItem(QCACHE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== app.bankVersion || !parsed.items) return;
      for (const [id, detail] of Object.entries(parsed.items)) {
        if (detail && detail.id === id) app.detailCache.set(id, detail);
      }
    } catch { /* ignore storage errors */ }
  }

  function persistDetailCache() {
    if (!app.bankVersion) return;
    try {
      const items = {};
      const entries = [...app.detailCache.entries()].slice(-QCACHE_MAX);
      for (const [id, d] of entries) {
        const { _html, _headHtml, _hintHtml, ...plain } = d;
        items[id] = plain;
      }
      sessionStorage.setItem(QCACHE_KEY, JSON.stringify({ v: app.bankVersion, items }));
    } catch { /* quota/private mode */ }
  }

  function storeDetail(detail) {
    if (!detail?.id) return detail;
    if (!detail._html) detail._html = renderMd(detail.statementMarkdown);
    if (app.detailCache.has(detail.id)) app.detailCache.delete(detail.id);
    app.detailCache.set(detail.id, detail);
    if (detail.images?.length) preloadImgs(detail.images);
    return detail;
  }

  function fetchQuestionBatch(ids) {
    const need = [...new Set((ids || []).filter(id => id && !app.detailCache.has(id) && !app.inflight.has(id)))].slice(0, 4);
    if (!need.length) return Promise.resolve();
    const url = need.length === 1
      ? `/api/question?id=${encodeURIComponent(need[0])}`
      : `/api/question?ids=${need.map(encodeURIComponent).join(',')}`;
    const req = apiFetch(url).then(res => {
      if (need.length === 1) {
        storeDetail(res);
      } else {
        for (const item of Object.values(res.items || {})) storeDetail(item);
      }
      persistDetailCache();
    }).finally(() => {
      for (const id of need) app.inflight.delete(id);
    });
    for (const id of need) app.inflight.set(id, req);
    return req;
  }

  function prefetchIds(ids) {
    const list = (ids || []).filter(Boolean);
    for (const id of list) {
      const item = app.catMap.get(id);
      if (item?.imgs?.length) preloadImgs(item.imgs);
    }
    fetchQuestionBatch(list).catch(() => {});
  }

  function prefetchNeighbors(idx) {
    if (idx < 0 || !app.queue.length) return;
    const offsets = [1, 2, -1, 3];
    const candidates = [];
    for (const off of offsets) {
      const q = app.queue[idx + off];
      if (q && !app.detailCache.has(q.id) && !app.inflight.has(q.id)) candidates.push(q.id);
    }
    if (candidates.length) prefetchIds(candidates.slice(0, 4));
  }

  async function loadQuestionDetail(id, extraIds = []) {
    if (app.detailCache.has(id)) {
      const cached = app.detailCache.get(id);
      if (!cached._html) cached._html = renderMd(cached.statementMarkdown);
      return cached;
    }
    if (app.inflight.has(id)) {
      await app.inflight.get(id);
      if (app.detailCache.has(id)) {
        const cached = app.detailCache.get(id);
        if (!cached._html) cached._html = renderMd(cached.statementMarkdown);
        return cached;
      }
    }
    await fetchQuestionBatch([id, ...extraIds]);
    const detail = app.detailCache.get(id);
    if (!detail) throw new Error('Question not found');
    return detail;
  }

  async function openQuestion(id, queue, secLbl, pushHash = true) {
    const summary = app.catMap.get(id);
    if (!summary) return;
    S.flush();

    if (queue?.length) app.queue = queue;
    else if (!app.queue.some(x => x.id === id)) app.queue = app.catalog;
    if (secLbl) $('sidebarSectionLabel').textContent = secLbl;

    app.cur = summary;
    S.setLastQuestionId(id);
    if (app.view !== 'workbench') setView('workbench', false);
    if (pushHash && location.hash !== `#q=${encodeURIComponent(id)}`) {
      history.pushState(null, '', `#q=${encodeURIComponent(id)}`);
    }

    const topic = app.topicMap.get(summary.topicId);
    const isCoding = summary.type === 'Coding';
    $('qTypeBadge').textContent = isCoding ? 'CODING' : 'MCQ';
    $('qSourceBadge').textContent = SRC_LABEL[summary.source] || summary.source;
    $('qTopicBadge').textContent = topic ? topic.shortTitle : summary.topicId;
    $('qTitle').textContent = summary.title;
    $('qSubTopic').textContent = summary.subTopic ? `Focus: ${summary.subTopic}` : '';
    $('qStatusBadge').classList.toggle('hidden', S.getStatus(id) !== 'solved');

    // Update mobile tabs cleanly per question type
    $('mobWorkTabBtn').textContent = isCoding ? 'SQL Editor' : 'Answer';
    $('mobJumpWorkBtn').textContent = isCoding ? 'Write SQL →' : 'Answer →';
    $('mobConsoleTabBtn').classList.toggle('hidden', !isCoding);
    $('mobConsoleDot').classList.add('hidden');
    setMobileTab('problem');

    // Start downloading this question's diagrams in parallel BEFORE /api/question returns!
    if (summary.imgs?.length) preloadImgs(summary.imgs);
    // Warm up the next 2 questions' diagrams in queue for instant prev/next switching
    const idx = app.queue.findIndex(x => x.id === id);
    for (let off = 1; off <= 2; off++) {
      const nxt = app.queue[idx + off];
      if (nxt?.imgs?.length) preloadImgs(nxt.imgs);
    }

    $('navCounterText').textContent = `${idx + 1} / ${app.queue.length}`;
    $('prevQuestionBtn').disabled = idx <= 0;
    $('nextQuestionBtn').disabled = idx < 0 || idx >= app.queue.length - 1;
    syncSidebar();
    updateStats();

    // Instant cached detail or fast batched fetch (with immediate neighbors in 1 call!)
    const seq = ++app.loadSeq;
    const neighborIds = [1, 2, -1]
      .map(off => app.queue[idx + off]?.id)
      .filter(nid => nid && !app.detailCache.has(nid));

    if (!app.detailCache.has(id)) {
      $('qStatement').classList.add('is-loading');
      $('qStatement').innerHTML = '<div class="empty-msg">Loading question…</div>';
      $('qAssistStack').classList.add('hidden');
      if (isCoding) {
        $('codingPane').classList.remove('hidden');
        $('mcqPane').classList.add('hidden');
        $('editorHeadBox').classList.remove('hidden');
        setHeadCollapsed(true);
        $('headSummaryLabel').textContent = 'Pre-loaded Schema';
      } else {
        $('codingPane').classList.add('hidden');
        $('mcqPane').classList.remove('hidden');
      }
    }

    try {
      const q = await loadQuestionDetail(id, neighborIds);
      if (seq !== app.loadSeq) return;
      app.cur = q;
      // Silently keep next questions warm in background so Next/Prev stays 0ms
      prefetchNeighbors(idx);

      $('qStatement').classList.remove('is-loading');
      $('qStatement').innerHTML = q._html;
      $('qStatement').querySelectorAll('img').forEach(img => {
        if (img.complete && img.naturalWidth > 0) img.classList.add('loaded');
        else img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
      });
      $('questionScroll').scrollTop = 0;
      $('hintDetails').open = false;
      $('solutionDetails').open = false;

      if (q.type === 'Coding') {
        syncAssistVisibility(q);
        renderCoding(q);
      } else {
        $('qExamBadge').classList.toggle('hidden', !app.examMode);
        $('qAssistStack').classList.add('hidden');
        $('hintDetails').classList.add('hidden');
        $('solutionDetails').classList.add('hidden');
        renderMcq(q);
      }
    } catch (err) {
      if (seq !== app.loadSeq) return;
      $('qStatement').classList.remove('is-loading');
      $('qStatement').innerHTML = `<div class="banner err">${esc(err.message)}</div>`;
    }
  }

  function hasNext() {
    if (!app.cur) return false;
    const idx = app.queue.findIndex(x => x.id === app.cur.id);
    return idx >= 0 && idx < app.queue.length - 1;
  }

  function stepQuestion(delta) {
    if (!app.cur) return;
    const idx = app.queue.findIndex(x => x.id === app.cur.id);
    const target = app.queue[idx + delta];
    if (target) openQuestion(target.id, app.queue);
  }

  /* -------------------- Coding Workbench & On-Demand Reveal -------------------- */

  const isExamLocked = q => Boolean(app.examMode && q && S.getStatus(q.id) !== 'solved');
  const hasAttempted = q => Boolean(q && S.getStatus(q.id) !== 'pending');

  function syncAssistVisibility(q) {
    $('qExamBadge').classList.toggle('hidden', !app.examMode);
    if (!q || q.type !== 'Coding') return;
    const locked = isExamLocked(q);
    $('qAssistStack').classList.toggle('hidden', locked);
    $('hintDetails').classList.toggle('hidden', locked || !q.hint);
    if (!locked && q.hint) $('qHintBody').innerHTML = q._hintHtml || (q._hintHtml = renderMd(q.hint));
    $('solutionDetails').classList.toggle('hidden', locked);
    if (!locked) {
      const rev = app.revealCache.get(q.id);
      $('qSolutionCode').innerHTML = rev
        ? window.highlightSql(rev.solution)
        : (hasAttempted(q) ? 'Expand to load model MySQL solution…' : 'Try running your SQL first, or expand to reveal.');
    }
    const rev = app.revealCache.get(q.id);
    if (locked) {
      $('consoleExpectedPanel').innerHTML = '<div class="empty-msg">Expected output is hidden while <b>Exam Mode</b> is active (unlocks once solved).</div>';
    } else if (rev) {
      $('consoleExpectedPanel').innerHTML = renderRevealedCases(rev.cases);
    } else {
      $('consoleExpectedPanel').innerHTML = '<div class="empty-msg"><button type="button" class="mini-btn accent" data-reveal-exp="1">Reveal Expected Output</button></div>';
    }
  }

  function renderCoding(q) {
    $('codingPane').classList.remove('hidden');
    $('mcqPane').classList.add('hidden');
    const nCases = q.caseCount || 1;
    $('evalModeChip').textContent = `${nCases} Case${nCases === 1 ? '' : 's'}`;

    const head = (q.headCode || '').trim();
    const tableCount = app.editor.setSchema(head);
    if (head) {
      $('editorHeadBox').classList.remove('hidden');
      if (!q._headHtml) q._headHtml = window.highlightSql(head);
      $('editorHeadCode').innerHTML = q._headHtml;
      const lines = head.split('\n').length;
      $('headSummaryLabel').textContent = `Pre-loaded Schema${tableCount ? ` · ${tableCount} table${tableCount > 1 ? 's' : ''}` : ''} · ${lines} lines`;
      // Collapse schema by default on phones so the SQL editor gets full immediate height
      setHeadCollapsed(isMobile());
    } else {
      $('editorHeadBox').classList.add('hidden');
    }

    app.editor.setValue(S.getDraft(q.id));
    syncAssistVisibility(q);

    const prev = S.getLastVerdict(q.id);
    const v = $('consoleVerdict');
    if (prev) {
      v.textContent = prev.verdict;
      v.className = 'verdict ' + (prev.verdict === 'ACCEPTED' ? 'ok' : 'bad');
    } else {
      v.className = 'verdict hidden';
    }
    $('consoleRuntime').textContent = '';
    $('consoleResultsPanel').innerHTML = '<div class="empty-msg">Hit <b>run code</b> to test Sample Case 1, or <b>submit</b> to grade all cases on MySQL 8.0.</div>';
    $('customSqlOutput').innerHTML = '';
    $('customModeCheckbox').checked = false;
  }

  function renderRevealedCases(cases) {
    return (cases || []).map((c, i) => `
      <div class="case-card">
        <div class="case-top"><span>Case ${i + 1}: ${esc(c.label || 'Sample Case')}</span></div>
        <div style="padding:9px">${c.check ? `<pre class="sol-pre" style="margin-bottom:8px">${window.highlightSql(c.check)}</pre>` : ''}${renderTsv(c.expected)}</div>
      </div>`).join('') || '<div class="empty-msg">No expected output listed.</div>';
  }

  async function ensureReveal(questionId) {
    if (app.revealCache.has(questionId)) return app.revealCache.get(questionId);
    const data = await apiFetch('/api/question/reveal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId }),
    });
    app.revealCache.set(questionId, data);
    return data;
  }

  function setHeadCollapsed(c) {
    app.headCollapsed = c;
    $('editorHeadBox').classList.toggle('collapsed', c);
    $('headFoldArrow').innerHTML = c ? '&#9656;' : '&#9662;';
    $('toggleHeadBtn').textContent = c ? 'Show Schema' : 'Hide Schema';
  }

  function showConsole(tab) {
    $('consoleDrawer').classList.remove('hidden');
    $('consoleToggleArrow').innerHTML = '&#9660;';
    if (isMobile()) setMobileTab('console');
    if (tab) {
      document.querySelectorAll('.con-tab').forEach(b => b.classList.toggle('active', b.dataset.ctab === tab));
      $('consoleResultsPanel').classList.toggle('hidden', tab !== 'results');
      $('consoleExpectedPanel').classList.toggle('hidden', tab !== 'expected');
      $('consoleCustomPanel').classList.toggle('hidden', tab !== 'custom');
    }
  }

  async function runCoding(isSubmit) {
    const q = app.cur;
    if (!q || q.type !== 'Coding' || app.running) return;
    if (!isSubmit && $('customModeCheckbox').checked) {
      showConsole('custom');
      if (!$('customSqlInput').value.trim()) $('customSqlInput').value = app.editor.getValue().trim();
      return runScratchpad();
    }

    const code = app.editor.getValue();
    if (!code.trim()) {
      showConsole('results');
      $('consoleResultsPanel').innerHTML = '<div class="banner err">Write your SQL statement in the editor first.</div>';
      return;
    }

    const singleCase = (q.caseCount || 1) <= 1;
    const cacheKey = `${q.id}::${singleCase ? 'all' : (isSubmit ? 'all' : '1')}::${code.trim()}`;
    if (app.runCache.has(cacheKey)) {
      showConsole('results');
      return renderResult(q, { ...app.runCache.get(cacheKey), cached: true, timeMs: 0 }, isSubmit);
    }

    app.running = true;
    $('runCodeBtn').disabled = $('submitCodeBtn').disabled = true;
    showConsole('results');
    const v = $('consoleVerdict');
    v.textContent = isSubmit ? 'GRADING…' : 'RUNNING…';
    v.className = 'verdict run';
    $('consoleRuntime').textContent = 'Running on MySQL 8.0…';
    $('consoleResultsPanel').innerHTML = '<div class="empty-msg">Executing against live MySQL 8.0…</div>';

    try {
      const data = await apiFetch(isSubmit ? '/api/sql/submit' : '/api/sql/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: q.id, code }),
      });
      app.runCache.set(cacheKey, data);
      if (app.runCache.size > 80) app.runCache.delete(app.runCache.keys().next().value);
      renderResult(q, data, isSubmit);
    } catch (err) {
      v.textContent = 'ERROR';
      v.className = 'verdict bad';
      $('consoleRuntime').textContent = '';
      $('consoleResultsPanel').innerHTML = `<div class="banner err">${esc(err.message)}</div>`;
    } finally {
      app.running = false;
      $('runCodeBtn').disabled = $('submitCodeBtn').disabled = false;
    }
  }

  function renderResult(q, res, isSubmit) {
    const ok = res.verdict === 'ACCEPTED';
    const v = $('consoleVerdict');
    v.textContent = `${res.verdict.replace(/_/g, ' ')} (${res.passedCount || 0}/${res.totalCount || 0})`;
    v.className = 'verdict ' + (ok ? 'ok' : 'bad');
    $('consoleRuntime').textContent = res.cached
      ? 'MySQL 8.0 · instant'
      : `MySQL 8.0${res.timeMs ? ` · ${res.timeMs} ms` : ''}`;

    const shouldSolve = ok && (isSubmit || (q.caseCount || 1) <= 1);
    S.markStatus(q.id, shouldSolve ? 'solved' : 'attempted', { verdict: res.verdict, passedCount: res.passedCount, totalCount: res.totalCount });
    $('qStatusBadge').classList.toggle('hidden', S.getStatus(q.id) !== 'solved');
    $('mobConsoleDot').classList.toggle('ok', ok);
    syncAssistVisibility(q);
    syncSidebar();
    updateStats();

    const hideExpected = isExamLocked(q);
    let html = '';
    if (ok) {
      html += `<div class="banner ok"><span><b>Accepted!</b> All ${res.totalCount} test case${res.totalCount > 1 ? 's' : ''} matched.</span>${hasNext() ? '<button type="button" class="mini-btn accent" data-next="1">Next Question &rarr;</button>' : ''}</div>`;
      toast('Accepted — saved locally');
    }
    if (res.stderr) html += `<div class="banner err">${esc(res.stderr)}</div>`;

    html += (res.cases || []).map(c => `
      <div class="case-card">
        <div class="case-top ${c.passed ? 'pass' : 'fail'}">
          <span>${c.passed ? '✓' : '✗'} Case ${c.index}: ${esc(c.label)}</span>
          <span>${c.passed ? 'Passed' : 'Mismatch'}</span>
        </div>
        <div class="case-grid">
          <div><h5>Your Output</h5>${renderTsv(c.actual, (c.passed || hideExpected) ? undefined : c.expected)}</div>
          ${hideExpected ? '<div><h5>Expected Output</h5><div class="empty-msg">Hidden in Exam Mode until solved.</div></div>' : `<div><h5>Expected Output</h5>${renderTsv(c.expected)}</div>`}
        </div>
      </div>`).join('');
    $('consoleResultsPanel').innerHTML = html;
  }

  async function runScratchpad() {
    const sql = $('customSqlInput').value.trim();
    if (!sql) return ($('customSqlOutput').innerHTML = '<div class="banner err">Enter a query above first.</div>');
    $('runCustomSqlBtn').disabled = true;
    $('customSqlOutput').innerHTML = '<div class="empty-msg">Running on MySQL 8.0…</div>';
    try {
      const d = await apiFetch('/api/sql/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ custom: true, questionId: app.cur?.id, code: sql }),
      });
      $('customSqlOutput').innerHTML = (d.stderr ? `<div class="banner err">${esc(d.stderr)}</div>` : '')
        + (d.stdout ? renderTsv(d.stdout) : (!d.stderr ? '<div class="banner ok">Executed cleanly (0 rows returned).</div>' : ''));
    } catch (e) {
      $('customSqlOutput').innerHTML = `<div class="banner err">${esc(e.message)}</div>`;
    } finally {
      $('runCustomSqlBtn').disabled = false;
    }
  }

  /* -------------------- Server-Graded MCQ Workbench (Warm Lambda + Retry Cache) -------------------- */

  function renderMcq(q) {
    $('codingPane').classList.add('hidden');
    $('mcqPane').classList.remove('hidden');
    const sel = S.getMcqChoice(q.id);
    const res = S.getMcqResult(q.id);

    $('mcqOptionsList').innerHTML = (q.options || []).map(o => {
      const isSel = sel === o.label;
      const cls = [
        'mcq-opt',
        isSel ? 'selected' : '',
        res && res.answer && o.label === res.answer ? 'correct' : '',
        res && isSel && !res.correct ? 'wrong' : '',
      ].filter(Boolean).join(' ');
      return `<div class="${cls}" role="radio" tabindex="0" aria-checked="${isSel}" data-opt="${esc(o.label)}">
        <span class="mcq-rad" aria-hidden="true"></span>
        <div class="mcq-opt-txt"><b>${esc(o.label)}.</b>${renderMd(o.markdown).replace(/^<p>|<\/p>$/g, '')}</div>
      </div>`;
    }).join('');

    const fb = $('mcqFeedbackBox');
    if (res && sel) {
      fb.className = 'mcq-fb ' + (res.correct ? 'correct' : 'wrong');
      $('mcqVerdictBadge').textContent = res.correct ? '✓ Spot on!' : '✗ Not quite';
      $('mcqCorrectLabel').textContent = res.answer ? `· Correct answer: ${res.answer}` : '';
      $('mcqNextBtn').classList.toggle('hidden', !res.correct || !hasNext());
      $('mcqExplanationBody').innerHTML = renderMd(res.explanation || '');
      $('mcqSavedNote').textContent = res.correct ? 'Marked solved in browser storage.' : 'Review the explanation or try again.';
    } else {
      fb.className = 'mcq-fb hidden';
      $('mcqSavedNote').textContent = sel ? `Option ${sel} selected — click submit to check.` : 'Pick an option and submit to check.';
    }
  }

  function applyMcqVerdict(q, res, isFresh) {
    S.setMcqResult(q.id, res);
    S.markStatus(q.id, res.correct ? 'solved' : 'attempted', { verdict: res.correct ? 'CORRECT' : 'WRONG', choice: res.choice });
    if (app.cur?.id === q.id) {
      if (res.correct) {
        $('qStatusBadge').classList.remove('hidden');
        if (isFresh) toast('Correct — saved locally');
      }
      renderMcq(q);
    }
    syncSidebar();
    updateStats();
  }

  async function submitMcq() {
    const q = app.cur;
    if (!q || q.type !== 'MCQ') return;
    const choice = S.getMcqChoice(q.id);
    if (!choice) return toast('Select an option first');

    const cached = app.mcqExplainCache.get(q.id);
    if (cached) {
      return applyMcqVerdict(q, {
        id: q.id,
        choice,
        correct: choice === cached.answer,
        answer: cached.answer,
        explanation: cached.explanation,
      }, true);
    }

    const btn = $('submitMcqBtn');
    btn.disabled = true;
    btn.textContent = 'checking…';
    try {
      const res = await apiFetch('/api/question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: q.id, choice }),
      });
      app.mcqExplainCache.set(q.id, { answer: res.answer, explanation: res.explanation || '' });
      applyMcqVerdict(q, res, true);
    } catch (err) {
      toast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'submit';
    }
  }

  /* -------------------- Events & Init -------------------- */

  function syncTopicSelects(val) {
    $('headerTopicSelect').value = val;
    $('mobileTopicSelect').value = val;
  }

  function handleTopicChange(val) {
    app.filters.topic = val;
    syncTopicSelects(val);
    S.setActiveTopic(val);
    // Let the native <select> menu paint closed on the very next frame before DOM rebuild (prevents INP spike)
    requestAnimationFrame(() => {
      applyFilters();
      if (app.view === 'dashboard') renderDashboard();
      else if (app.filtered.length) {
        openQuestion((app.filtered.find(q => S.getStatus(q.id) !== 'solved') || app.filtered[0]).id, app.filtered, sectionLabel());
      }
    });
  }

  function bindAll() {
    const goDash = () => setView('dashboard');
    $('brandHomeBtn').onclick = $('headerHomeBtn').onclick = $('navDashboardBtn').onclick = goDash;
    $('navWorkbenchBtn').onclick = () => setView('workbench');

    $('timerToggleBtn').onclick = () => {
      app.timerPaused = !app.timerPaused;
      $('timerToggleBtn').classList.toggle('paused', app.timerPaused);
      toast(app.timerPaused ? 'Timer paused' : 'Timer resumed');
    };
    $('timerResetBtn').onclick = () => {
      app.timerSec = 0; S.setTimerSeconds(0); $('sessionTimer').textContent = '00:00:00';
      toast('Timer reset');
    };

    $('headerTopicSelect').onchange = e => handleTopicChange(e.target.value);
    $('mobileTopicSelect').onchange = e => handleTopicChange(e.target.value);

    // Settings menu
    $('settingsMenuBtn').onclick = e => {
      e.stopPropagation();
      const hidden = $('settingsDropdown').classList.toggle('hidden');
      $('settingsMenuBtn').setAttribute('aria-expanded', String(!hidden));
    };
    document.addEventListener('click', e => {
      if (!e.target.closest('.tp-menu-wrap')) {
        $('settingsDropdown').classList.add('hidden');
        $('settingsMenuBtn').setAttribute('aria-expanded', 'false');
      }
    });

    $('themeToggleBtn').onclick = () => {
      const next = S.getTheme() === 'dark' ? 'light' : 'dark';
      S.setTheme(next); applyTheme(next);
      $('settingsDropdown').classList.add('hidden');
    };
    $('examModeToggleBtn').onclick = () => {
      app.examMode = !app.examMode;
      S.setExamMode(app.examMode);
      applyExamMode();
      $('settingsDropdown').classList.add('hidden');
      if (app.cur?.type === 'Coding') syncAssistVisibility(app.cur);
      else $('qExamBadge').classList.toggle('hidden', !app.examMode);
      toast(app.examMode ? 'Exam Mode ON — hints & solutions hidden until solved' : 'Exam Mode OFF — Practice Mode');
    };
    $('exportProgressBtn').onclick = () => {
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(new Blob([S.exportJson()], { type: 'application/json' })),
        download: `testsql-backup-${new Date().toISOString().slice(0, 10)}.json`,
      });
      a.click(); URL.revokeObjectURL(a.href);
      $('settingsDropdown').classList.add('hidden');
      toast('Backup downloaded');
    };
    $('importProgressBtn').onclick = () => { $('importFileInput').click(); $('settingsDropdown').classList.add('hidden'); };
    $('importFileInput').onchange = async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        S.importJson(await f.text());
        app.collapsed = S.getCollapsedTopics();
        app.examMode = S.getExamMode();
        applyTheme(S.getTheme());
        applyExamMode();
        app.view === 'dashboard' ? renderDashboard() : openQuestion(app.cur.id, app.queue, undefined, false);
        toast('Backup restored');
      } catch (err) { toast('Import failed: ' + err.message); }
      e.target.value = '';
    };
    $('resetAllProgressBtn').onclick = () => {
      $('settingsDropdown').classList.add('hidden');
      if (!confirm('Reset all local SQL drafts, MCQ answers, and solved status?')) return;
      S.resetAll(); app.runCache.clear(); app.timerSec = 0; $('sessionTimer').textContent = '00:00:00';
      app.view === 'dashboard' ? renderDashboard() : openQuestion(app.cur.id, app.queue, undefined, false);
      toast('Local progress cleared');
    };

    // Dashboard controls + single delegated listener
    $('continuePracticeBtn').onclick = () => {
      const t = app.catMap.get(S.getLastQuestionId()) || app.catalog.find(q => S.getStatus(q.id) !== 'solved') || app.catalog[0];
      if (t) openQuestion(t.id, app.filtered.length ? app.filtered : app.catalog, sectionLabel());
    };
    $('randomUnsolvedBtn').onclick = () => {
      const pool = app.filtered.filter(q => S.getStatus(q.id) !== 'solved');
      const src = pool.length ? pool : app.filtered;
      if (src.length) openQuestion(src[(Math.random() * src.length) | 0].id, app.filtered, sectionLabel());
    };

    // Pre-warm question JSON + diagram images on hover/touch so opening any row is 0ms instant
    const scheduleWarm = (id, immediate = false) => {
      if (!id || app.detailCache.has(id) || app.inflight.has(id)) return;
      const item = app.catMap.get(id);
      if (item?.imgs?.length) preloadImgs(item.imgs);
      clearTimeout(app.hoverTimer);
      if (immediate) return prefetchIds([id]);
      app.hoverTimer = setTimeout(() => prefetchIds([id]), 45);
    };

    const nextSprintTarget = () => app.sprintList.find(q => S.getStatus(q.id) !== 'solved') || app.sprintList[0];
    $('startSprintBtn').addEventListener('pointerenter', () => {
      const target = nextSprintTarget();
      if (target) scheduleWarm(target.id, false);
    });
    $('startSprintBtn').addEventListener('touchstart', () => {
      const target = nextSprintTarget();
      if (target) scheduleWarm(target.id, true);
    }, { passive: true });
    $('startSprintBtn').onclick = () => {
      const target = nextSprintTarget();
      if (target) openQuestion(target.id, app.sprintList, 'Sprint');
    };
    $('viewSprintListBtn').onclick = () => {
      app.filters.topic = 'all';
      app.filters.type = 'all';
      app.filters.source = 'SPRINT';
      app.filters.status = 'all';
      app.filters.search = '';
      $('searchInput').value = '';
      syncTopicSelects('all');
      document.querySelectorAll('.chip-grp').forEach(grp => {
        const val = app.filters[grp.dataset.filter];
        grp.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.val === val));
      });
      app.collapsed.clear();
      S.setCollapsedTopics(app.collapsed);
      renderDashboard();
      $('filterResultSummary').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const nextSyntaxTarget = () => app.syntaxList.find(q => S.getStatus(q.id) !== 'solved') || app.syntaxList[0];
    $('startSyntaxBtn').addEventListener('pointerenter', () => {
      const target = nextSyntaxTarget();
      if (target) scheduleWarm(target.id, false);
    });
    $('startSyntaxBtn').addEventListener('touchstart', () => {
      const target = nextSyntaxTarget();
      if (target) scheduleWarm(target.id, true);
    }, { passive: true });
    $('startSyntaxBtn').onclick = () => {
      const target = nextSyntaxTarget();
      if (target) openQuestion(target.id, app.syntaxList, 'Syntax Rev');
    };
    $('viewSyntaxListBtn').onclick = () => {
      app.filters.topic = 'all';
      app.filters.type = 'all';
      app.filters.source = 'SYNTAX';
      app.filters.status = 'all';
      app.filters.search = '';
      $('searchInput').value = '';
      syncTopicSelects('all');
      document.querySelectorAll('.chip-grp').forEach(grp => {
        const val = app.filters[grp.dataset.filter];
        grp.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.val === val));
      });
      app.collapsed.clear();
      S.setCollapsedTopics(app.collapsed);
      renderDashboard();
      $('filterResultSummary').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    let searchT = 0;
    $('searchInput').oninput = e => {
      app.filters.search = e.target.value;
      clearTimeout(searchT);
      searchT = setTimeout(renderDashboard, 80);
    };

    document.querySelectorAll('.chip-grp').forEach(grp => {
      grp.onclick = e => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        grp.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        app.filters[grp.dataset.filter] = chip.dataset.val;
        renderDashboard();
      };
    });

    $('expandAllTopicsBtn').onclick = () => { app.collapsed.clear(); S.setCollapsedTopics(app.collapsed); renderDashboard(); };
    $('collapseAllTopicsBtn').onclick = () => { app.topics.forEach(t => app.collapsed.add(t.id)); S.setCollapsedTopics(app.collapsed); renderDashboard(); };

    const warmFromTarget = (target, immediate = false) => {
      const openEl = target.closest?.('[data-open]');
      if (openEl) return scheduleWarm(openEl.dataset.open, immediate);
      const pracEl = target.closest?.('[data-practice]');
      if (pracEl) {
        const list = app._byTopic?.get(pracEl.dataset.practice) || [];
        const first = list.find(q => S.getStatus(q.id) !== 'solved') || list[0];
        if (first) scheduleWarm(first.id, immediate);
      }
    };
    $('topicsContainer').addEventListener('pointerenter', e => warmFromTarget(e.target, false), true);
    $('topicsContainer').addEventListener('touchstart', e => warmFromTarget(e.target, true), { passive: true });

    $('topicsContainer').onclick = e => {
      const openBtn = e.target.closest('[data-open]');
      if (openBtn) return openQuestion(openBtn.dataset.open, app.filtered, sectionLabel());

      const prac = e.target.closest('[data-practice]');
      if (prac) {
        const list = app._byTopic?.get(prac.dataset.practice) || [];
        if (list.length) {
          const first = list.find(q => S.getStatus(q.id) !== 'solved') || list[0];
          openQuestion(first.id, list, app.topicMap.get(prac.dataset.practice)?.shortTitle);
        }
        return;
      }

      const head = e.target.closest('[data-toggle]');
      if (head) {
        const tid = head.dataset.toggle;
        const card = head.parentElement;
        const body = card.querySelector('.topic-body');
        if (app.collapsed.has(tid)) {
          app.collapsed.delete(tid);
          if (body.dataset.rendered !== '1') {
            body.innerHTML = renderTopicTable(app._byTopic?.get(tid) || []);
            body.dataset.rendered = '1';
          }
          card.classList.remove('collapsed');
        } else {
          app.collapsed.add(tid);
          card.classList.add('collapsed');
        }
        S.setCollapsedTopics(app.collapsed);
      }
    };

    // Mobile Workbench tabs & jump CTA
    $('mobileWbTabs').onclick = e => {
      const tab = e.target.closest('.mob-tab');
      if (tab) setMobileTab(tab.dataset.mtab);
    };
    $('mobJumpWorkBtn').onclick = () => setMobileTab('work');

    // Workbench delegated listeners + sidebar hover/touch prefetch
    $('sidebarList').addEventListener('pointerenter', e => {
      const btn = e.target.closest?.('[data-qid]');
      if (btn) scheduleWarm(btn.dataset.qid, false);
    }, true);
    $('sidebarList').addEventListener('touchstart', e => {
      const btn = e.target.closest?.('[data-qid]');
      if (btn) scheduleWarm(btn.dataset.qid, true);
    }, { passive: true });
    $('sidebarList').onclick = e => {
      const btn = e.target.closest('[data-qid]');
      if (btn) openQuestion(btn.dataset.qid, app.queue);
    };
    $('sidebarToggleBtn').onclick = () => {
      const c = $('questionSidebar').classList.toggle('collapsed');
      $('sidebarToggleGlyph').innerHTML = c ? '&rsaquo;' : '&lsaquo;';
    };
    $('prevQuestionBtn').onclick = () => stepQuestion(-1);
    $('nextQuestionBtn').onclick = () => stepQuestion(1);
    $('mcqNextBtn').onclick = () => stepQuestion(1);

    $('qStatement').onclick = e => {
      if (e.target.tagName === 'IMG') {
        $('lightboxImg').src = e.target.src;
        $('imageLightbox').classList.remove('hidden');
      }
    };
    $('qStatement').addEventListener('copy', e => {
      if (!window.getSelection()?.anchorNode?.parentElement?.closest('pre, code')) e.preventDefault();
    });

    $('consoleResultsPanel').onclick = e => {
      if (e.target.closest('[data-next]')) stepQuestion(1);
    };

    const revealSolutionNow = async () => {
      if (!app.cur || app.cur.type !== 'Coding') return;
      $('qSolutionCode').textContent = 'Loading model solution…';
      try {
        const rev = await ensureReveal(app.cur.id);
        $('qSolutionCode').innerHTML = window.highlightSql(rev.solution);
        if (!isExamLocked(app.cur)) $('consoleExpectedPanel').innerHTML = renderRevealedCases(rev.cases);
      } catch (err) {
        $('qSolutionCode').textContent = err.message;
      }
    };

    const revealExpectedNow = async () => {
      if (!app.cur || app.cur.type !== 'Coding') return;
      $('consoleExpectedPanel').innerHTML = '<div class="empty-msg">Loading expected output…</div>';
      try {
        const rev = await ensureReveal(app.cur.id);
        $('consoleExpectedPanel').innerHTML = renderRevealedCases(rev.cases);
        $('qSolutionCode').innerHTML = window.highlightSql(rev.solution);
      } catch (err) {
        $('consoleExpectedPanel').innerHTML = `<div class="banner err">${esc(err.message)}</div>`;
      }
    };

    // Lazy server reveal with attempt-nudge guard in Practice Mode & hard lock in Exam Mode
    $('solutionDetails').addEventListener('toggle', () => {
      if (!$('solutionDetails').open || !app.cur || app.cur.type !== 'Coding') return;
      if (isExamLocked(app.cur)) { $('solutionDetails').open = false; return; }
      if (app.revealCache.has(app.cur.id)) return;
      if (!hasAttempted(app.cur)) {
        $('qSolutionCode').innerHTML = '<div class="reveal-guard"><span>No SQL attempt yet — try running a query first, or reveal anyway.</span><button type="button" class="mini-btn accent" data-force-sol="1">Reveal anyway</button></div>';
        return;
      }
      revealSolutionNow();
    });

    $('qSolutionCode').onclick = e => {
      if (e.target.closest('[data-force-sol]')) revealSolutionNow();
    };

    $('consoleExpectedPanel').onclick = e => {
      if (!app.cur || isExamLocked(app.cur)) return;
      if (e.target.closest('[data-force-exp]')) return revealExpectedNow();
      if (!e.target.closest('[data-reveal-exp]')) return;
      if (!hasAttempted(app.cur) && !app.revealCache.has(app.cur.id)) {
        $('consoleExpectedPanel').innerHTML = '<div class="empty-msg"><div class="reveal-guard"><span>Try running your SQL first before peeking at expected rows.</span><button type="button" class="mini-btn accent" data-force-exp="1">Reveal anyway</button></div></div>';
        return;
      }
      revealExpectedNow();
    };

    $('copySolutionBtn').onclick = async () => {
      if (!app.cur || isExamLocked(app.cur)) return;
      try {
        const rev = await ensureReveal(app.cur.id);
        navigator.clipboard.writeText(rev.solution).catch(() => {});
        toast('Model SQL copied');
      } catch (err) { toast(err.message); }
    };
    $('loadSolutionBtn').onclick = async () => {
      if (!app.cur || isExamLocked(app.cur)) return;
      try {
        const rev = await ensureReveal(app.cur.id);
        app.editor.setValue(rev.solution);
        S.saveDraft(app.cur.id, rev.solution);
        if (isMobile()) setMobileTab('work');
        toast('Loaded into editor');
      } catch (err) { toast(err.message); }
    };

    $('toggleHeadBtn').onclick = $('headFoldBtn').onclick = () => setHeadCollapsed(!app.headCollapsed);
    $('copyHeadBtn').onclick = () => {
      if (!app.cur?.headCode) return;
      navigator.clipboard.writeText(app.cur.headCode).catch(() => {});
      toast('Schema copied');
    };
    $('fullscreenEditorBtn').onclick = () => $('workbenchView').classList.toggle('focus-editor');

    $('consoleToggleBtn').onclick = () => {
      const hidden = $('consoleDrawer').classList.contains('hidden');
      if (hidden) showConsole();
      else { $('consoleDrawer').classList.add('hidden'); $('consoleToggleArrow').innerHTML = '&#9650;'; }
    };
    $('consoleCloseBtn').onclick = () => { $('consoleDrawer').classList.add('hidden'); $('consoleToggleArrow').innerHTML = '&#9650;'; };
    document.querySelector('.con-tabs').onclick = e => {
      const t = e.target.closest('.con-tab');
      if (t) showConsole(t.dataset.ctab);
    };
    $('customModeCheckbox').onchange = e => { if (e.target.checked) showConsole('custom'); };
    $('runCustomSqlBtn').onclick = runScratchpad;
    $('runCodeBtn').onclick = () => runCoding(false);
    $('submitCodeBtn').onclick = () => runCoding(true);
    $('resetCodeBtn').onclick = () => {
      if (!app.cur || (app.editor.getValue().trim() && !confirm('Clear your SQL draft for this question?'))) return;
      app.editor.setValue(''); S.clearDraft(app.cur.id); toast('Draft cleared');
    };

    // Delegated MCQ radio clicks & keyboard
    const pickOpt = el => {
      const opt = el?.closest('[data-opt]');
      if (!opt || !app.cur) return;
      S.setMcqChoice(app.cur.id, opt.dataset.opt);
      S.setMcqResult(app.cur.id, null);
      renderMcq(app.cur);
    };
    $('mcqOptionsList').onclick = e => pickOpt(e.target);
    $('mcqOptionsList').onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pickOpt(e.target); } };
    $('clearMcqBtn').onclick = () => {
      if (!app.cur) return;
      S.clearMcq(app.cur.id); renderMcq(app.cur); syncSidebar(); updateStats();
    };
    $('submitMcqBtn').onclick = submitMcq;

    // Lightbox & Split Gutter
    const closeLightbox = () => {
      $('imageLightbox').classList.add('hidden');
      $('lightboxImg').removeAttribute('src');
    };
    $('lightboxCloseBtn').onclick = closeLightbox;
    $('imageLightbox').onclick = e => { if (e.target === $('imageLightbox')) closeLightbox(); };

    let drag = false;
    $('splitGutter').onmousedown = e => { e.preventDefault(); drag = true; $('splitGutter').classList.add('dragging'); document.body.style.cursor = 'col-resize'; };
    window.addEventListener('mousemove', e => {
      if (!drag) return;
      const r = $('workbenchView').getBoundingClientRect(), sw = $('questionSidebar').getBoundingClientRect().width;
      $('questionPane').style.width = `${Math.max(260, Math.min(r.width - sw - 320, e.clientX - r.left - sw))}px`;
    });
    window.addEventListener('mouseup', () => { if (drag) { drag = false; $('splitGutter').classList.remove('dragging'); document.body.style.cursor = ''; } });

    // Browser Back/Forward hash navigation (handles reopen to same #q= and unknown IDs cleanly)
    const parseHashQuestionId = () => {
      const m = location.hash.match(/^#q=(.+)$/);
      if (!m) return null;
      try { return decodeURIComponent(m[1]); } catch { return '__invalid__'; }
    };
    window.addEventListener('hashchange', () => {
      const id = parseHashQuestionId();
      if (id !== null) {
        if (!app.catMap.has(id)) {
          toast('Question not found');
          history.replaceState(null, '', '#dashboard');
          return setView('dashboard', false);
        }
        if (app.view !== 'workbench' || app.cur?.id !== id) {
          openQuestion(id, app.queue, undefined, false);
        }
        return;
      }
      if (app.view !== 'dashboard') setView('dashboard', false);
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('imageLightbox').classList.contains('hidden')) return closeLightbox();
      if (app.view === 'workbench' && e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault(); stepQuestion(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
  }

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    $('themeToggleBtn').textContent = t === 'dark' ? 'Light Theme' : 'Dark Theme';
  }

  function applyExamMode() {
    $('examModeToggleBtn').textContent = app.examMode ? 'Exam Mode: On' : 'Exam Mode: Off';
    $('qExamBadge').classList.toggle('hidden', !app.examMode);
  }

  async function init() {
    applyTheme(S.getTheme());
    applyExamMode();
    $('sessionTimer').textContent = fmtTime(app.timerSec);
    setInterval(() => {
      if (app.timerPaused || document.hidden) return;
      $('sessionTimer').textContent = fmtTime(++app.timerSec);
      if (app.timerSec % 10 === 0) S.setTimerSeconds(app.timerSec);
    }, 1000);

    app.editor = new window.TestSQLEditor($('editorMainHost'), {
      onChange: v => { if (app.cur?.type === 'Coding') S.saveDraft(app.cur.id, v); },
      onRun: () => runCoding(false),
      onSubmit: () => runCoding(true),
    });
    bindAll();

    // Load tiny ~18KB catalog via guarded session API (no bulk prose/answers/solutions)
    const bank = await apiFetch('/api/bank');
    app.meta = bank.meta || {};
    hydrateDetailCache(app.meta.generatedAt);
    app.topics = bank.topics || [];
    app.topicMap = new Map(app.topics.map(t => [t.id, t]));
    app.catalog = (bank.catalog || []).map(q => {
      const t = app.topicMap.get(q.topicId);
      q._hay = `${q.title} ${q.subTopic || ''} ${t?.title || ''} ${q.source} ${SRC_LABEL[q.source] || ''} ${q.type}`.toLowerCase();
      return q;
    });
    app.catMap = new Map(app.catalog.map(q => [q.id, q]));
    app.sprintIds = Array.isArray(app.meta.sprintIds) ? app.meta.sprintIds : [];
    app.sprintSet = new Set(app.sprintIds);
    app.sprintList = app.sprintIds.map(id => app.catMap.get(id)).filter(Boolean);
    app.syntaxIds = Array.isArray(app.meta.syntaxIds) ? app.meta.syntaxIds : [];
    app.syntaxSet = new Set(app.syntaxIds);
    app.syntaxList = app.syntaxIds.map(id => app.catMap.get(id)).filter(Boolean);
    app.queue = app.catalog;

    const optsHtml = `<option value="all">All DBMS Topics (${app.catalog.length})</option>`
      + app.topics.map(t => `<option value="${t.id}">${String(t.order).padStart(2, '0')}. ${esc(t.title)} (${t.total})</option>`).join('');
    $('headerTopicSelect').innerHTML = optsHtml;
    $('mobileTopicSelect').innerHTML = optsHtml;

    const savedTopic = S.getActiveTopic();
    app.filters.topic = savedTopic === 'all' || app.topicMap.has(savedTopic) ? savedTopic : 'all';
    syncTopicSelects(app.filters.topic);
    applyFilters();
    updateStats();

    const m = location.hash.match(/^#q=(.+)$/);
    if (m) {
      let id = '';
      try { id = decodeURIComponent(m[1]); } catch { id = ''; }
      if (app.catMap.has(id)) {
        return openQuestion(id, app.filtered.length ? app.filtered : app.catalog, sectionLabel(), false);
      }
      toast('Question not found');
      history.replaceState(null, '', '#dashboard');
    }
    setView('dashboard', false);
  }

  init().catch(err => {
    console.error('[TestSQL]', err);
    $('topicsContainer').innerHTML = `<div class="banner err">Failed to load TestSQL: ${esc(err.message)}</div>`;
  });
})();
