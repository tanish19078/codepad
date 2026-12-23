/**
 * TestSQL App Controller — Fast, Delegated, Cache-First MySQL 8.0 Workbench
 */
(function () {
  const S = window.TestSQLStorage;
  const $ = id => document.getElementById(id);
  const SRC_LABEL = { ETE: 'ETE Set 1', DBSTA: 'DBSTA Lab', ST2: 'ST2' };

  const app = {
    bank: null,
    topics: [],
    topicMap: new Map(),
    questions: [],
    qMap: new Map(),
    filtered: [],
    queue: [],
    cur: null,
    view: 'dashboard',
    filters: { topic: 'all', type: 'all', source: 'all', status: 'all', search: '' },
    collapsed: S.getCollapsedTopics(),
    editor: null,
    running: false,
    runCache: new Map(),
    timerSec: S.getTimerSeconds(),
    timerPaused: false,
    toastId: 0,
    headCollapsed: false,
  };

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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

  /* -------------------- Cached Markdown & TSV Renderers -------------------- */

  function renderMd(md) {
    const blocks = [];
    const src = String(md || '').replace(/\r/g, '').replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const body = /sql/i.test(lang) && window.highlightSql ? window.highlightSql(code.trimEnd()) : esc(code.trimEnd());
      blocks.push(`<pre><code>${body}</code></pre>`);
      return `\n@@CB_${blocks.length - 1}@@\n`;
    });

    const inl = t => esc(t)
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, a, u) => `<img src="${u.replace(/"/g, '')}" alt="${a || 'Diagram'}" loading="lazy" decoding="async" />`)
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
      const cls = cmpLines ? (cmpLines[idx] === ln ? 'ok' : 'bad') : '';
      const tag = idx === 0 && lines.length > 1 ? 'th' : 'td';
      return `<tr class="${cls}">${ln.split('\t').map(c => `<${tag}>${esc(c)}</${tag}>`).join('')}</tr>`;
    }).join('')}</tbody></table>`;
  }

  /* -------------------- Progress & Stats -------------------- */

  function updateStats() {
    const c = S.getCounts(app.questions);
    const total = app.questions.length;
    const codingTotal = app.bank?.meta?.codingCount || 0;
    const mcqTotal = app.bank?.meta?.mcqCount || 0;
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

    // Human contextual greeting & CTA
    const lastQ = app.qMap.get(S.getLastQuestionId());
    if (c.solved > 0 || lastQ) {
      $('heroSubtext').textContent = c.solved
        ? `You've solved ${c.solved} of ${total} (${pct}%). Pick up right where you left off or jump into any topic.`
        : `Welcome back — continue practicing with real MySQL 8.0 and instant browser saves.`;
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
    app.filtered = app.questions.filter(item => {
      if (topic !== 'all' && item.topicId !== topic) return false;
      if (type !== 'all' && item.type !== type) return false;
      if (source !== 'all' && item.source !== source) return false;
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
    const shown = app.filtered.length;
    $('filterResultSummary').textContent = shown === app.questions.length
      ? `${shown} questions across ${app.topics.length} DBMS topics`
      : `Showing ${shown} of ${app.questions.length} matching questions`;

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

  /* -------------------- Workbench & Navigation -------------------- */

  const sectionLabel = () => {
    const t = app.topicMap.get(app.filters.topic);
    return t ? `T-${String(t.order).padStart(2, '0')}` : 'Sec-A';
  };

  function setView(name) {
    app.view = name;
    const isDash = name === 'dashboard';
    $('dashboardView').classList.toggle('hidden', !isDash);
    $('workbenchView').classList.toggle('hidden', isDash);
    $('navDashboardBtn').classList.toggle('active', isDash);
    $('navWorkbenchBtn').classList.toggle('active', !isDash);
    if (isDash) {
      renderDashboard();
      if (location.hash !== '#dashboard') history.replaceState(null, '', '#dashboard');
    } else if (!app.cur && app.questions.length) {
      const target = app.qMap.get(S.getLastQuestionId()) || app.questions[0];
      openQuestion(target.id, app.filtered.length ? app.filtered : app.questions, sectionLabel());
    }
  }

  function renderSidebar() {
    const curId = app.cur?.id;
    $('sidebarList').innerHTML = app.queue.map((q, i) => {
      const st = S.getStatus(q.id);
      const cls = ['side-btn', st === 'solved' ? 'solved' : st === 'attempted' ? 'attempted' : '', q.id === curId ? 'active' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-qid="${esc(q.id)}" title="${esc(q.title)}">${i + 1}</button>`;
    }).join('');
    $('sidebarList').querySelector('.active')?.scrollIntoView({ block: 'nearest' });
  }

  function openQuestion(id, queue, secLbl) {
    const q = app.qMap.get(id);
    if (!q) return;
    S.flush();

    if (queue?.length) app.queue = queue;
    else if (!app.queue.some(x => x.id === id)) app.queue = app.questions;
    if (secLbl) $('sidebarSectionLabel').textContent = secLbl;

    app.cur = q;
    S.setLastQuestionId(q.id);
    if (app.view !== 'workbench') setView('workbench');
    history.replaceState(null, '', `#q=${encodeURIComponent(q.id)}`);

    const topic = app.topicMap.get(q.topicId);
    $('qTypeBadge').textContent = q.type === 'Coding' ? 'CODING' : 'MCQ';
    $('qSourceBadge').textContent = SRC_LABEL[q.source] || q.source;
    $('qTopicBadge').textContent = topic ? topic.shortTitle : q.topicId;
    $('qTitle').textContent = q.title;
    $('qSubTopic').textContent = q.subTopic ? `Focus: ${q.subTopic}` : '';
    $('qStatusBadge').classList.toggle('hidden', S.getStatus(q.id) !== 'solved');

    if (!q._html) q._html = renderMd(q.statementMarkdown);
    $('qStatement').innerHTML = q._html;
    $('questionScroll').scrollTop = 0;

    $('hintDetails').open = false;
    $('solutionDetails').open = false;

    if (q.type === 'Coding') {
      $('hintDetails').classList.toggle('hidden', !q.hint);
      if (q.hint) $('qHintBody').innerHTML = renderMd(q.hint);
      $('solutionDetails').classList.toggle('hidden', !q.solution);
      if (q.solution) $('qSolutionCode').innerHTML = window.highlightSql(q.solution);
      renderCoding(q);
    } else {
      $('hintDetails').classList.add('hidden');
      $('solutionDetails').classList.add('hidden');
      renderMcq(q);
    }

    const idx = app.queue.findIndex(x => x.id === q.id);
    $('navCounterText').textContent = `${idx + 1} / ${app.queue.length}`;
    $('prevQuestionBtn').disabled = idx <= 0;
    $('nextQuestionBtn').disabled = idx < 0 || idx >= app.queue.length - 1;

    renderSidebar();
    updateStats();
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

  /* -------------------- Coding Workbench -------------------- */

  function renderCoding(q) {
    $('codingPane').classList.remove('hidden');
    $('mcqPane').classList.add('hidden');
    const nCases = (q.cases || []).length;
    $('evalModeChip').textContent = `${nCases} Case${nCases === 1 ? '' : 's'}`;

    const head = (q.headCode || '').trim();
    const tableCount = app.editor.setSchema(head);
    if (head) {
      $('editorHeadBox').classList.remove('hidden');
      $('editorHeadCode').innerHTML = window.highlightSql(head);
      const lines = head.split('\n').length;
      $('headSummaryLabel').textContent = `Pre-loaded Schema${tableCount ? ` · ${tableCount} table${tableCount > 1 ? 's' : ''}` : ''} · ${lines} lines`;
      setHeadCollapsed(false);
    } else {
      $('editorHeadBox').classList.add('hidden');
    }

    app.editor.setValue(S.getDraft(q.id));

    $('consoleExpectedPanel').innerHTML = (q.cases || []).map((c, i) => `
      <div class="case-card">
        <div class="case-top"><span>Case ${i + 1}: ${esc(c.label || 'Sample Case')}</span></div>
        <div style="padding:9px">${c.check ? `<pre class="sol-pre" style="margin-bottom:8px">${window.highlightSql(c.check)}</pre>` : ''}${renderTsv(c.expected)}</div>
      </div>`).join('') || '<div class="empty-msg">No expected output listed.</div>';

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

  function setHeadCollapsed(c) {
    app.headCollapsed = c;
    $('editorHeadBox').classList.toggle('collapsed', c);
    $('headFoldArrow').innerHTML = c ? '&#9656;' : '&#9662;';
    $('toggleHeadBtn').textContent = c ? 'Show Schema' : 'Hide Schema';
  }

  function showConsole(tab) {
    $('consoleDrawer').classList.remove('hidden');
    $('consoleToggleArrow').innerHTML = '&#9660;';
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

    // Instant client-side cache hit (e.g. clicking Submit right after Run on single-case queries -> 0ms!)
    const singleCase = (q.cases || []).length <= 1;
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
      const r = await fetch(isSubmit ? '/api/sql/submit' : '/api/sql/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: q.id, code, headCode: q.headCode || '' }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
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
      ? 'MySQL 8.0 · instant (cached)'
      : `MySQL 8.0${res.timeMs ? ` · ${res.timeMs} ms` : ''}`;

    const shouldSolve = ok && (isSubmit || (q.cases || []).length <= 1);
    S.markStatus(q.id, shouldSolve ? 'solved' : 'attempted', { verdict: res.verdict, passedCount: res.passedCount, totalCount: res.totalCount });
    $('qStatusBadge').classList.toggle('hidden', S.getStatus(q.id) !== 'solved');
    renderSidebar();
    updateStats();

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
          <div><h5>Your Output</h5>${renderTsv(c.actual, c.passed ? undefined : c.expected)}</div>
          <div><h5>Expected Output</h5>${renderTsv(c.expected)}</div>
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
      const r = await fetch('/api/sql/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ custom: true, headCode: app.cur?.headCode || '', code: sql }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Execution failed');
      $('customSqlOutput').innerHTML = (d.stderr ? `<div class="banner err">${esc(d.stderr)}</div>` : '')
        + (d.stdout ? renderTsv(d.stdout) : (!d.stderr ? '<div class="banner ok">Executed cleanly (0 rows returned).</div>' : ''));
    } catch (e) {
      $('customSqlOutput').innerHTML = `<div class="banner err">${esc(e.message)}</div>`;
    } finally {
      $('runCustomSqlBtn').disabled = false;
    }
  }

  /* -------------------- MCQ Workbench -------------------- */

  function renderMcq(q) {
    $('codingPane').classList.add('hidden');
    $('mcqPane').classList.remove('hidden');
    const sel = S.getMcqChoice(q.id), sub = S.isMcqSubmitted(q.id);

    $('mcqOptionsList').innerHTML = (q.options || []).map(o => {
      const isSel = sel === o.label;
      const cls = ['mcq-opt', isSel ? 'selected' : '', sub && o.label === q.answer ? 'correct' : '', sub && isSel && o.label !== q.answer ? 'wrong' : ''].filter(Boolean).join(' ');
      return `<div class="${cls}" role="radio" tabindex="0" aria-checked="${isSel}" data-opt="${esc(o.label)}">
        <span class="mcq-rad" aria-hidden="true"></span>
        <div class="mcq-opt-txt"><b>${esc(o.label)}.</b>${renderMd(o.markdown).replace(/^<p>|<\/p>$/g, '')}</div>
      </div>`;
    }).join('');

    const fb = $('mcqFeedbackBox');
    if (sub && sel) {
      const ok = sel === q.answer;
      fb.className = 'mcq-fb ' + (ok ? 'correct' : 'wrong');
      $('mcqVerdictBadge').textContent = ok ? '✓ Spot on!' : '✗ Not quite';
      $('mcqCorrectLabel').textContent = `· Correct answer: ${q.answer}`;
      $('mcqNextBtn').classList.toggle('hidden', !ok || !hasNext());
      $('mcqExplanationBody').innerHTML = renderMd(q.explanation || '');
      $('mcqSavedNote').textContent = ok ? 'Marked solved in browser storage.' : 'Review the explanation or try again.';
    } else {
      fb.className = 'mcq-fb hidden';
      $('mcqSavedNote').textContent = sel ? `Option ${sel} selected — click submit to check.` : 'Pick an option and submit to check instantly.';
    }
  }

  /* -------------------- Events & Init -------------------- */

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

    $('headerTopicSelect').onchange = e => {
      app.filters.topic = e.target.value;
      S.setActiveTopic(app.filters.topic);
      applyFilters();
      if (app.view === 'dashboard') renderDashboard();
      else if (app.filtered.length) openQuestion((app.filtered.find(q => S.getStatus(q.id) !== 'solved') || app.filtered[0]).id, app.filtered, sectionLabel());
    };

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
        applyTheme(S.getTheme());
        app.view === 'dashboard' ? renderDashboard() : openQuestion(app.cur.id, app.queue);
        toast('Backup restored');
      } catch (err) { toast('Import failed: ' + err.message); }
      e.target.value = '';
    };
    $('resetAllProgressBtn').onclick = () => {
      $('settingsDropdown').classList.add('hidden');
      if (!confirm('Reset all local SQL drafts, MCQ answers, and solved status?')) return;
      S.resetAll(); app.runCache.clear(); app.timerSec = 0; $('sessionTimer').textContent = '00:00:00';
      app.view === 'dashboard' ? renderDashboard() : openQuestion(app.cur.id, app.queue);
      toast('Local progress cleared');
    };

    // Dashboard controls + single delegated listener for all 192 rows
    $('continuePracticeBtn').onclick = () => {
      const t = app.qMap.get(S.getLastQuestionId()) || app.questions.find(q => S.getStatus(q.id) !== 'solved') || app.questions[0];
      if (t) openQuestion(t.id, app.filtered.length ? app.filtered : app.questions, sectionLabel());
    };
    $('randomUnsolvedBtn').onclick = () => {
      const pool = app.filtered.filter(q => S.getStatus(q.id) !== 'solved');
      const src = pool.length ? pool : app.filtered;
      if (src.length) openQuestion(src[(Math.random() * src.length) | 0].id, app.filtered, sectionLabel());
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

    // Workbench delegated listeners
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
    $('consoleResultsPanel').onclick = e => {
      if (e.target.closest('[data-next]')) stepQuestion(1);
    };

    $('copySolutionBtn').onclick = () => {
      if (!app.cur?.solution) return;
      navigator.clipboard.writeText(app.cur.solution).catch(() => {});
      toast('Model SQL copied');
    };
    $('loadSolutionBtn').onclick = () => {
      if (!app.cur?.solution) return;
      app.editor.setValue(app.cur.solution);
      S.saveDraft(app.cur.id, app.cur.solution);
      toast('Loaded into editor');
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
      S.setMcqSubmitted(app.cur.id, false);
      renderMcq(app.cur);
    };
    $('mcqOptionsList').onclick = e => pickOpt(e.target);
    $('mcqOptionsList').onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pickOpt(e.target); } };
    $('clearMcqBtn').onclick = () => {
      if (!app.cur) return;
      S.clearMcq(app.cur.id); renderMcq(app.cur); renderSidebar(); updateStats();
    };
    $('submitMcqBtn').onclick = () => {
      const q = app.cur;
      if (!q || q.type !== 'MCQ') return;
      const ch = S.getMcqChoice(q.id);
      if (!ch) return toast('Select an option first');
      const ok = ch === q.answer;
      S.setMcqSubmitted(q.id, true);
      S.markStatus(q.id, ok ? 'solved' : 'attempted', { verdict: ok ? 'CORRECT' : 'WRONG', ch });
      if (ok) { $('qStatusBadge').classList.remove('hidden'); toast('Correct — saved locally'); }
      renderMcq(q); renderSidebar(); updateStats();
    };

    // Lightbox & Split Gutter
    $('lightboxCloseBtn').onclick = () => $('imageLightbox').classList.add('hidden');
    $('imageLightbox').onclick = e => { if (e.target === $('imageLightbox')) $('imageLightbox').classList.add('hidden'); };

    let drag = false;
    $('splitGutter').onmousedown = e => { e.preventDefault(); drag = true; $('splitGutter').classList.add('dragging'); document.body.style.cursor = 'col-resize'; };
    window.addEventListener('mousemove', e => {
      if (!drag) return;
      const r = $('workbenchView').getBoundingClientRect(), sw = $('questionSidebar').getBoundingClientRect().width;
      $('questionPane').style.width = `${Math.max(280, Math.min(r.width - sw - 340, e.clientX - r.left - sw))}px`;
    });
    window.addEventListener('mouseup', () => { if (drag) { drag = false; $('splitGutter').classList.remove('dragging'); document.body.style.cursor = ''; } });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('imageLightbox').classList.contains('hidden')) return $('imageLightbox').classList.add('hidden');
      if (app.view === 'workbench' && e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault(); stepQuestion(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
  }

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    $('themeToggleBtn').textContent = t === 'dark' ? 'Light Theme' : 'Dark Theme';
  }

  function hydrateBank(bank, initialRender) {
    app.bank = bank;
    app.topics = bank.topics || [];
    app.topicMap = new Map(app.topics.map(t => [t.id, t]));
    app.questions = (bank.questions || []).map(q => {
      const t = app.topicMap.get(q.topicId);
      q._hay = `${q.title} ${q.subTopic || ''} ${t?.title || ''} ${q.statementMarkdown}`.toLowerCase();
      return q;
    });
    app.qMap = new Map(app.questions.map(q => [q.id, q]));
    app.queue = app.questions;

    const sel = $('headerTopicSelect');
    sel.innerHTML = `<option value="all">All DBMS Topics (${app.questions.length})</option>`
      + app.topics.map(t => `<option value="${t.id}">${String(t.order).padStart(2, '0')}. ${esc(t.title)} (${t.total})</option>`).join('');

    const savedTopic = S.getActiveTopic();
    app.filters.topic = savedTopic === 'all' || app.topicMap.has(savedTopic) ? savedTopic : 'all';
    sel.value = app.filters.topic;
    applyFilters();
    updateStats();

    if (initialRender) {
      const m = location.hash.match(/^#q=(.+)$/);
      if (m && app.qMap.has(decodeURIComponent(m[1]))) {
        return openQuestion(decodeURIComponent(m[1]), app.filtered.length ? app.filtered : app.questions, sectionLabel());
      }
      setView('dashboard');
    } else if (app.view === 'dashboard') {
      renderDashboard();
    }
  }

  async function init() {
    applyTheme(S.getTheme());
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

    // Sub-5ms stale-while-revalidate boot from localStorage cache
    const cached = S.getCachedBank();
    if (cached?.questions?.length) hydrateBank(cached, true);

    const fresh = await fetch('data/questions.json').then(r => r.ok ? r.json() : fetch('/api/questions').then(r2 => r2.json()));
    S.setCachedBank(fresh);
    if (!cached || cached.meta?.generatedAt !== fresh.meta?.generatedAt) {
      hydrateBank(fresh, !cached);
    }
  }

  init().catch(err => {
    console.error('[TestSQL]', err);
    $('topicsContainer').innerHTML = `<div class="banner err">Failed to load TestSQL: ${esc(err.message)}</div>`;
  });
})();
