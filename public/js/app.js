/**
 * TestSQL — Main Application Controller
 * Renders the Topic-Wise DBMS Dashboard & 3-Column Testpad Workbench,
 * executes live MySQL 8.0 queries via /api/sql/run & /api/sql/submit,
 * grades MCQs with instant Why & How explanations, and persists everything in localStorage.
 */
(function () {
  const Storage = window.TestSQLStorage;
  const $ = id => document.getElementById(id);

  const app = {
    bank: null,
    topics: [],
    questions: [],
    filteredQuestions: [],
    workbenchQueue: [],
    currentQuestion: null,
    view: 'dashboard', // 'dashboard' | 'workbench'
    filters: {
      topic: 'all',
      type: 'all',
      source: 'all',
      status: 'all',
      search: '',
    },
    collapsedTopics: Storage.getCollapsedTopics(),
    editor: null,
    running: false,
    timerSec: Storage.getTimerSeconds(),
    timerPaused: false,
    timerHandle: null,
    toastHandle: null,
    headCollapsed: false,
    consoleTab: 'results',
  };

  /* -------------------- Utilities -------------------- */

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    return `${h}:${m}:${sec}`;
  }

  function showToast(msg) {
    const el = $('toastEl');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(app.toastHandle);
    app.toastHandle = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  /**
   * Safe Markdown renderer supporting fenced code, Markdown tables, headings,
   * lists, images (diagrams), bold/italic, and inline code.
   */
  function renderMarkdown(md) {
    const src = String(md || '').replace(/\r/g, '');
    const codeBlocks = [];
    const withPlaceholders = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      const body = /sql/i.test(lang) && window.highlightSql ? window.highlightSql(code.trimEnd()) : esc(code.trimEnd());
      codeBlocks.push(`<pre><code>${body}</code></pre>`);
      return `\n@@CODEBLOCK_${idx}@@\n`;
    });

    const formatInline = text => {
      let s = esc(text);
      // Images: ![alt](url)
      s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
        const safeUrl = url.replace(/"/g, '');
        return `<img src="${safeUrl}" alt="${alt || 'DBMS diagram'}" loading="lazy" />`;
      });
      // Inline code
      s = s.replace(/`([^`]+)`/g, (_, code) => `<code>${code}</code>`);
      // Bold
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      // Italic
      s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
      return s;
    };

    const lines = withPlaceholders.split('\n');
    let html = '';
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Code block placeholder
      const cbMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
      if (cbMatch) {
        html += codeBlocks[Number(cbMatch[1])];
        i++;
        continue;
      }

      // Heading
      const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const lvl = Math.min(4, Math.max(3, hMatch[1].length));
        html += `<h${lvl}>${formatInline(hMatch[2])}</h${lvl}>`;
        i++;
        continue;
      }

      // Markdown table
      if (
        trimmed.includes('|') &&
        i + 1 < lines.length &&
        /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
      ) {
        const splitRow = r =>
          r
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map(c => c.trim());

        const headers = splitRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().includes('|') && !lines[i].trim().startsWith('@@CODEBLOCK')) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        html += '<table><thead><tr>';
        for (const h of headers) html += `<th>${formatInline(h)}</th>`;
        html += '</tr></thead><tbody>';
        for (const r of rows) {
          html += '<tr>';
          for (let c = 0; c < headers.length; c++) {
            html += `<td>${formatInline(r[c] || '')}</td>`;
          }
          html += '</tr>';
        }
        html += '</tbody></table>';
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(trimmed)) {
        html += '<ul>';
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          html += `<li>${formatInline(lines[i].trim().replace(/^[-*+]\s+/, ''))}</li>`;
          i++;
        }
        html += '</ul>';
        continue;
      }

      // Ordered list
      if (/^\d+[.)]\s+/.test(trimmed)) {
        html += '<ol>';
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          html += `<li>${formatInline(lines[i].trim().replace(/^\d+[.)]\s+/, ''))}</li>`;
          i++;
        }
        html += '</ol>';
        continue;
      }

      // Paragraph (accumulate contiguous plain lines)
      const para = [trimmed];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4}\s+|[-*+]\s+|\d+[.)]\s+|@@CODEBLOCK_)/.test(lines[i].trim()) &&
        !(
          lines[i].includes('|') &&
          i + 1 < lines.length &&
          /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
        )
      ) {
        para.push(lines[i].trim());
        i++;
      }
      html += `<p>${formatInline(para.join(' '))}</p>`;
    }

    return html;
  }

  /**
   * Render tab-separated MySQL CLI output into clean HTML table(s) with optional line diff.
   */
  function renderTsvOutput(outputText, compareText) {
    const clean = String(outputText || '').replace(/\r/g, '').trim();
    if (!clean) {
      return '<div class="tp-console-placeholder">(empty output)</div>';
    }

    const lines = clean.split('\n');
    const cmpLines = compareText !== undefined
      ? String(compareText || '').replace(/\r/g, '').trim().split('\n')
      : null;

    // Detect if output looks tabular (contains tabs or single-column header + rows)
    const hasTabs = lines.some(l => l.includes('\t'));
    if (!hasTabs && lines.length === 1) {
      const mismatch = cmpLines && cmpLines[0] !== lines[0];
      return `<table class="tp-res-table"><tbody><tr class="${mismatch ? 'diff-bad' : ''}"><td>${esc(lines[0])}</td></tr></tbody></table>`;
    }

    // Group into result-set blocks whenever column count changes, or render one table
    let html = '<table class="tp-res-table"><tbody>';
    lines.forEach((line, idx) => {
      const cells = line.split('\t');
      const isHeader = idx === 0;
      let rowCls = '';
      if (cmpLines) {
        rowCls = cmpLines[idx] === line ? 'diff-ok' : 'diff-bad';
      }
      const tag = isHeader ? 'th' : 'td';
      html += `<tr class="${rowCls}">${cells.map(c => `<${tag}>${esc(c)}</${tag}>`).join('')}</tr>`;
    });
    html += '</tbody></table>';
    return html;
  }

  /* -------------------- Theme & Timer -------------------- */

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('themeToggleBtn').textContent = theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme';
  }

  function startTimer() {
    $('sessionTimer').textContent = formatTime(app.timerSec);
    if (app.timerHandle) clearInterval(app.timerHandle);
    app.timerHandle = setInterval(() => {
      if (app.timerPaused || document.hidden) return;
      app.timerSec++;
      $('sessionTimer').textContent = formatTime(app.timerSec);
      if (app.timerSec % 10 === 0) {
        Storage.setTimerSeconds(app.timerSec);
      }
    }, 1000);
  }

  /* -------------------- Progress & Stats -------------------- */

  function updateGlobalProgress() {
    const counts = Storage.getCounts(app.questions);
    const total = app.questions.length;
    const codingTotal = app.bank?.meta?.codingCount || 0;
    const mcqTotal = app.bank?.meta?.mcqCount || 0;
    const pct = total ? Math.round((counts.solved / total) * 100) : 0;

    $('headerSolvedCount').textContent = counts.solved;
    $('headerTotalCount').textContent = total;
    $('headerAttemptedCount').textContent = counts.attempted;

    $('statTotal').textContent = total;
    $('statBreakdown').textContent = `${codingTotal} Coding · ${mcqTotal} MCQ`;
    $('statSolved').textContent = `${counts.solved} / ${total}`;
    $('statSolvedBar').style.width = `${pct}%`;
    $('statCodingSolved').textContent = counts.codingSolved;
    $('statCodingTotal').textContent = `of ${codingTotal} MySQL coding`;
    $('statMcqSolved').textContent = counts.mcqSolved;
    $('statMcqTotal').textContent = `of ${mcqTotal} theory MCQs`;
  }

  /* -------------------- Filtering & Dashboard -------------------- */

  function computeFiltered() {
    const f = app.filters;
    const qLower = f.search.trim().toLowerCase();

    app.filteredQuestions = app.questions.filter(q => {
      if (f.topic !== 'all' && q.topicId !== f.topic) return false;
      if (f.type !== 'all' && q.type !== f.type) return false;
      if (f.source !== 'all' && q.source !== f.source) return false;

      const st = Storage.getStatus(q.id);
      if (f.status === 'solved' && st !== 'solved') return false;
      if (f.status === 'pending' && st === 'solved') return false;

      if (qLower) {
        const hay = `${q.title} ${q.shortTitle} ${q.subTopic} ${q.topicTitle} ${q.statementMarkdown}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }

  function renderDashboard() {
    computeFiltered();
    updateGlobalProgress();

    const container = $('topicsContainer');
    const summaryEl = $('filterResultSummary');

    const shown = app.filteredQuestions.length;
    const total = app.questions.length;
    summaryEl.textContent =
      shown === total
        ? `Showing all ${total} DBMS questions grouped across ${app.topics.length} syllabus topics.`
        : `Showing ${shown} of ${total} matching questions.`;

    if (!shown) {
      container.innerHTML =
        '<div class="loading-box">No questions match the selected filters. Try clearing your search or switching filters.</div>';
      return;
    }

    const byTopic = new Map();
    for (const q of app.filteredQuestions) {
      if (!byTopic.has(q.topicId)) byTopic.set(q.topicId, []);
      byTopic.get(q.topicId).push(q);
    }

    container.innerHTML = '';

    for (const topic of app.topics) {
      const list = byTopic.get(topic.id);
      if (!list || !list.length) continue;

      const solvedInList = list.filter(q => Storage.getStatus(q.id) === 'solved').length;
      const codingInList = list.filter(q => q.type === 'Coding').length;
      const mcqInList = list.filter(q => q.type === 'MCQ').length;
      const pct = Math.round((solvedInList / list.length) * 100);
      const isCollapsed = app.collapsedTopics.has(topic.id) && !app.filters.search.trim();

      const section = document.createElement('article');
      section.className = 'topic-section' + (isCollapsed ? ' collapsed' : '');
      section.dataset.topicId = topic.id;

      const header = document.createElement('div');
      header.className = 'topic-header';
      header.innerHTML = `
        <div class="topic-header-left">
          <span class="topic-chevron">&#9662;</span>
          <span class="topic-num-pill">${String(topic.order).padStart(2, '0')}</span>
          <div class="topic-title-wrap">
            <h3>${esc(topic.title)}</h3>
            <p>${esc(topic.description)}</p>
          </div>
        </div>
        <div class="topic-header-right">
          <div class="topic-counts">
            ${codingInList ? `<span class="count-pill">${codingInList} Coding</span>` : ''}
            ${mcqInList ? `<span class="count-pill">${mcqInList} MCQ</span>` : ''}
          </div>
          <div class="topic-prog-wrap">
            <div class="topic-prog-bar"><div class="topic-prog-fill" style="width:${pct}%"></div></div>
            <span class="topic-prog-text">${solvedInList}/${list.length}</span>
          </div>
          <button type="button" class="tp-btn-mini accent topic-practice-btn">Practice</button>
        </div>
      `;

      header.addEventListener('click', e => {
        if (e.target.closest('.topic-practice-btn')) {
          e.stopPropagation();
          const firstPending = list.find(q => Storage.getStatus(q.id) !== 'solved') || list[0];
          openQuestion(firstPending.id, list, topic.shortTitle);
          return;
        }
        if (app.collapsedTopics.has(topic.id)) {
          app.collapsedTopics.delete(topic.id);
          section.classList.remove('collapsed');
        } else {
          app.collapsedTopics.add(topic.id);
          section.classList.add('collapsed');
        }
        Storage.setCollapsedTopics(app.collapsedTopics);
      });

      const body = document.createElement('div');
      body.className = 'topic-body';

      const table = document.createElement('table');
      table.className = 'tp-table';
      table.innerHTML = `
        <thead>
          <tr>
            <th style="width:54px">Sr.</th>
            <th>Question</th>
            <th style="width:100px">Source</th>
            <th style="width:84px">Type</th>
            <th style="width:100px">Status</th>
            <th style="width:132px; text-align:right">Action</th>
          </tr>
        </thead>
      `;

      const tbody = document.createElement('tbody');
      for (const q of list) {
        const st = Storage.getStatus(q.id);
        const stLabel = st === 'solved' ? 'Solved' : st === 'attempted' ? 'Attempted' : 'Pending';
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${q.sr}</td>
          <td>
            <span class="q-row-title">${esc(q.title)}</span>
            ${q.subTopic ? `<span class="q-row-sub">${esc(q.subTopic)}</span>` : ''}
          </td>
          <td><span class="pill-source">${esc(q.sourceLabel || q.source)}</span></td>
          <td><span class="pill-type ${q.type === 'Coding' ? 'coding' : 'mcq'}">${esc(q.type)}</span></td>
          <td><span class="pill-status ${st}">${stLabel}</span></td>
          <td style="text-align:right">
            <button type="button" class="tp-solve-btn">${st === 'solved' ? 'Review' : 'Solve Question'}</button>
          </td>
        `;

        const launch = () => openQuestion(q.id, app.filteredQuestions, getQueueSectionLabel());
        tr.querySelector('.q-row-title').addEventListener('click', launch);
        tr.querySelector('.tp-solve-btn').addEventListener('click', launch);
        tbody.appendChild(tr);
      }

      table.appendChild(tbody);
      body.appendChild(table);
      section.appendChild(header);
      section.appendChild(body);
      container.appendChild(section);
    }
  }

  function getQueueSectionLabel() {
    if (app.filters.topic !== 'all') {
      const t = app.topics.find(x => x.id === app.filters.topic);
      return t ? `T-${String(t.order).padStart(2, '0')}` : 'Sec-A';
    }
    return 'Sec-A';
  }

  /* -------------------- View Switching -------------------- */

  function setView(viewName) {
    app.view = viewName;
    if (viewName === 'dashboard') {
      $('dashboardView').classList.remove('hidden');
      $('workbenchView').classList.add('hidden');
      $('navDashboardBtn').classList.add('active');
      $('navWorkbenchBtn').classList.remove('active');
      renderDashboard();
      if (window.location.hash !== '#dashboard') {
        history.replaceState(null, '', '#dashboard');
      }
    } else {
      $('dashboardView').classList.add('hidden');
      $('workbenchView').classList.remove('hidden');
      $('navDashboardBtn').classList.remove('active');
      $('navWorkbenchBtn').classList.add('active');
      if (!app.currentQuestion && app.questions.length) {
        const lastId = Storage.getLastQuestionId();
        const fallback = app.questions.find(q => q.id === lastId) || app.questions[0];
        openQuestion(fallback.id, app.filteredQuestions.length ? app.filteredQuestions : app.questions, getQueueSectionLabel());
      }
    }
  }

  /* -------------------- Workbench Rendering -------------------- */

  function renderSidebar() {
    const listEl = $('sidebarList');
    listEl.innerHTML = '';

    app.workbenchQueue.forEach((q, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const st = Storage.getStatus(q.id);
      btn.className = 'tp-side-item';
      if (st === 'solved') btn.classList.add('solved');
      else if (st === 'attempted') btn.classList.add('attempted');
      if (app.currentQuestion && app.currentQuestion.id === q.id) btn.classList.add('active');
      btn.textContent = String(idx + 1);
      btn.title = `${q.title} (${q.type})`;
      btn.addEventListener('click', () => openQuestion(q.id, app.workbenchQueue));
      listEl.appendChild(btn);
    });

    const activeBtn = listEl.querySelector('.tp-side-item.active');
    if (activeBtn) {
      activeBtn.scrollIntoView({ block: 'nearest' });
    }
  }

  function openQuestion(questionId, queue, sectionLabel) {
    const q = app.questions.find(x => x.id === questionId);
    if (!q) return;

    if (Array.isArray(queue) && queue.length) {
      app.workbenchQueue = queue;
    } else if (!app.workbenchQueue.some(x => x.id === q.id)) {
      app.workbenchQueue = app.questions;
    }

    if (sectionLabel) {
      $('sidebarSectionLabel').textContent = sectionLabel;
    }

    app.currentQuestion = q;
    Storage.setLastQuestionId(q.id);
    if (app.view !== 'workbench') {
      setView('workbench');
    }
    history.replaceState(null, '', `#q=${encodeURIComponent(q.id)}`);

    // Badges & Header
    $('qTypeBadge').textContent = q.type === 'Coding' ? 'CODING' : 'MCQ';
    $('qSourceBadge').textContent = q.sourceLabel || q.source;
    $('qTopicBadge').textContent = q.topicTitle || q.topicId;
    $('qTitle').textContent = q.title;
    $('qSubTopic').textContent = q.subTopic ? `Topic Focus: ${q.subTopic}` : '';

    const st = Storage.getStatus(q.id);
    const statusBadge = $('qStatusBadge');
    if (st === 'solved') {
      statusBadge.textContent = 'Solved';
      statusBadge.classList.remove('hidden');
    } else {
      statusBadge.classList.add('hidden');
    }

    // Statement Markdown
    $('qStatement').innerHTML = renderMarkdown(q.statementMarkdown);
    $('questionScroll').scrollTop = 0;

    // Bind image lightbox click handlers
    $('qStatement').querySelectorAll('img').forEach(img => {
      img.addEventListener('click', () => {
        $('lightboxImg').src = img.src;
        $('imageLightbox').classList.remove('hidden');
      });
    });

    // Hint & Solution panels (only for Coding)
    const hintBox = $('hintDetails');
    const solBox = $('solutionDetails');
    hintBox.open = false;
    solBox.open = false;

    if (q.type === 'Coding') {
      if (q.hint) {
        $('qHintBody').innerHTML = renderMarkdown(q.hint);
        hintBox.classList.remove('hidden');
      } else {
        hintBox.classList.add('hidden');
      }
      if (q.solution) {
        $('qSolutionCode').innerHTML = window.highlightSql ? window.highlightSql(q.solution) : esc(q.solution);
        solBox.classList.remove('hidden');
      } else {
        solBox.classList.add('hidden');
      }

      renderCodingPane(q);
    } else {
      hintBox.classList.add('hidden');
      solBox.classList.add('hidden');
      renderMcqPane(q);
    }

    // Prev / Next state
    const idx = app.workbenchQueue.findIndex(x => x.id === q.id);
    $('navCounterText').textContent = `${idx + 1} / ${app.workbenchQueue.length}`;
    $('prevQuestionBtn').disabled = idx <= 0;
    $('nextQuestionBtn').disabled = idx < 0 || idx >= app.workbenchQueue.length - 1;

    renderSidebar();
    updateGlobalProgress();
  }

  /* -------------------- Coding Pane -------------------- */

  function renderCodingPane(q) {
    $('codingPane').classList.remove('hidden');
    $('mcqPane').classList.add('hidden');

    // Mode chip
    const modeChip = $('evalModeChip');
    if (q.norun || q.evalMode === 'dcl') {
      modeChip.textContent = 'DCL Verifier';
      modeChip.classList.add('dcl');
    } else {
      modeChip.textContent = `MySQL 8.0 · ${(q.cases || []).length} Case${(q.cases || []).length === 1 ? '' : 's'}`;
      modeChip.classList.remove('dcl');
    }

    // Pre-loaded Schema Head
    const headBox = $('editorHeadBox');
    const headCode = (q.headCode || '').trim();
    if (headCode) {
      headBox.classList.remove('hidden');
      $('editorHeadCode').innerHTML = window.highlightSql ? window.highlightSql(headCode) : esc(headCode);
      setHeadCollapsed(false);
    } else {
      headBox.classList.add('hidden');
    }

    // Load saved draft into SQL editor
    app.editor.setSchema(headCode);
    app.editor.setValue(Storage.getDraft(q.id));

    // Populate Sample Expected panel inside console
    renderExpectedPanel(q);

    // Reset results view (or show last verdict summary if any)
    const prevVerdict = Storage.getLastVerdict(q.id);
    $('consoleRuntime').textContent = '';
    const vChip = $('consoleVerdict');
    if (prevVerdict) {
      vChip.textContent = prevVerdict.verdict;
      vChip.className = 'tp-verdict-chip ' + (prevVerdict.verdict === 'ACCEPTED' ? 'accepted' : 'wrong');
      vChip.classList.remove('hidden');
    } else {
      vChip.classList.add('hidden');
    }
    $('consoleResultsPanel').innerHTML =
      '<div class="tp-console-placeholder">Click <strong>run code</strong> to test Sample Case 1, or <strong>submit</strong> to grade all test cases against live MySQL 8.0.</div>';
    $('customSqlOutput').innerHTML = '';
    $('customModeCheckbox').checked = false;
  }

  function renderExpectedPanel(q) {
    const el = $('consoleExpectedPanel');
    if (q.norun || q.evalMode === 'dcl') {
      const list = (q.dclChecks || []).map(c => `<li><code>${esc(c.expectText || c.label)}</code></li>`).join('');
      el.innerHTML = `<div class="tp-console-placeholder"><strong>Required DCL Clauses:</strong><ul>${list}</ul></div>`;
      return;
    }

    const cases = q.cases || [];
    if (!cases.length) {
      el.innerHTML = '<div class="tp-console-placeholder">No predefined sample output.</div>';
      return;
    }

    el.innerHTML = cases
      .map((c, idx) => {
        return `
          <div class="tp-case-card">
            <div class="tp-case-head">
              <span>Case ${idx + 1}: ${esc(c.label || 'Test Case')}</span>
            </div>
            <div style="padding:10px">
              ${c.check ? `<div style="margin-bottom:8px"><small style="color:var(--text-muted)">Verification Query:</small><pre class="tp-sol-pre" style="margin-top:4px">${window.highlightSql ? window.highlightSql(c.check) : esc(c.check)}</pre></div>` : ''}
              ${renderTsvOutput(c.expected)}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function setHeadCollapsed(collapsed) {
    app.headCollapsed = collapsed;
    $('editorHeadBox').classList.toggle('collapsed', collapsed);
    $('headFoldBtn').innerHTML = collapsed ? '&#9656;' : '&#9662;';
    $('toggleHeadBtn').textContent = collapsed ? 'Show Schema' : 'Hide Schema';
  }

  function openConsole(tabName) {
    $('consoleDrawer').classList.remove('hidden');
    $('consoleToggleArrow').innerHTML = '&#9660;';
    if (tabName) switchConsoleTab(tabName);
  }

  function closeConsole() {
    $('consoleDrawer').classList.add('hidden');
    $('consoleToggleArrow').innerHTML = '&#9650;';
  }

  function switchConsoleTab(tabName) {
    app.consoleTab = tabName;
    document.querySelectorAll('.tp-console-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.ctab === tabName);
    });
    $('consoleResultsPanel').classList.toggle('hidden', tabName !== 'results');
    $('consoleExpectedPanel').classList.toggle('hidden', tabName !== 'expected');
    $('consoleCustomPanel').classList.toggle('hidden', tabName !== 'custom');
  }

  async function runOrSubmitCoding(isSubmit) {
    const q = app.currentQuestion;
    if (!q || q.type !== 'Coding' || app.running) return;

    // If custom query mode is checked on Run (not Submit), run custom query panel
    if (!isSubmit && $('customModeCheckbox').checked) {
      openConsole('custom');
      const customCode = $('customSqlInput').value.trim() || app.editor.getValue().trim();
      if (!$('customSqlInput').value.trim() && customCode) {
        $('customSqlInput').value = customCode;
      }
      await runCustomScratchpad();
      return;
    }

    const code = app.editor.getValue();
    if (!code.trim()) {
      openConsole('results');
      $('consoleResultsPanel').innerHTML = '<div class="tp-error-box">Write your SQL statement in the editor first.</div>';
      return;
    }

    app.running = true;
    $('runCodeBtn').disabled = true;
    $('submitCodeBtn').disabled = true;
    openConsole('results');

    const vChip = $('consoleVerdict');
    vChip.textContent = isSubmit ? 'GRADING…' : 'RUNNING…';
    vChip.className = 'tp-verdict-chip running';
    vChip.classList.remove('hidden');
    $('consoleRuntime').textContent = 'Executing on MySQL 8.0…';
    $('consoleResultsPanel').innerHTML =
      '<div class="tp-console-placeholder">Running your SQL against MySQL 8.0…</div>';

    try {
      const endpoint = isSubmit ? '/api/sql/submit' : '/api/sql/run';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: q.id,
          code,
          headCode: q.headCode || '',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Server error (${resp.status})`);
      }

      renderJudgeResult(q, data, isSubmit);
    } catch (err) {
      vChip.textContent = 'ERROR';
      vChip.className = 'tp-verdict-chip error';
      $('consoleRuntime').textContent = '';
      $('consoleResultsPanel').innerHTML = `<div class="tp-error-box">${esc(err.message)}</div>`;
    } finally {
      app.running = false;
      $('runCodeBtn').disabled = false;
      $('submitCodeBtn').disabled = false;
    }
  }

  function renderJudgeResult(q, res, isSubmit) {
    const vChip = $('consoleVerdict');
    const verdict = res.verdict || 'ERROR';
    const isOk = verdict === 'ACCEPTED';

    vChip.textContent = isOk
      ? `ACCEPTED (${res.passedCount}/${res.totalCount})`
      : `${verdict.replace(/_/g, ' ')} (${res.passedCount || 0}/${res.totalCount || 0})`;
    vChip.className = 'tp-verdict-chip ' + (isOk ? 'accepted' : verdict === 'SQL_ERROR' ? 'error' : 'wrong');

    const engineLabel = res.engine ? res.engine.replace('mysql-8.0-paiza', 'MySQL 8.0') : 'MySQL 8.0';
    $('consoleRuntime').textContent = `${engineLabel}${res.timeMs ? ` · ${res.timeMs} ms` : ''}`;

    // Update browser localStorage status
    if (isSubmit || q.norun || q.evalMode === 'dcl') {
      Storage.markStatus(q.id, isOk ? 'solved' : 'attempted', {
        verdict,
        passedCount: res.passedCount,
        totalCount: res.totalCount,
      });
    } else if (isOk && (q.cases || []).length <= 1) {
      // Single-case question passing Run also counts as solved cleanly
      Storage.markStatus(q.id, 'solved', {
        verdict,
        passedCount: res.passedCount,
        totalCount: res.totalCount,
      });
    } else {
      Storage.markStatus(q.id, 'attempted', {
        verdict,
        passedCount: res.passedCount,
        totalCount: res.totalCount,
      });
    }

    if (Storage.getStatus(q.id) === 'solved') {
      $('qStatusBadge').textContent = 'Solved';
      $('qStatusBadge').classList.remove('hidden');
    }
    renderSidebar();
    updateGlobalProgress();

    // Build Console HTML
    let html = '';

    if (res.stderr) {
      html += `<div class="tp-error-box">${esc(res.stderr)}</div>`;
    }

    if (res.dclMode) {
      html += `<div class="${isOk ? 'tp-info-box' : 'tp-error-box'}">${esc(res.stdout)}</div>`;
      html += (res.cases || [])
        .map(c => `
          <div class="tp-case-card">
            <div class="tp-case-head ${c.passed ? 'pass' : 'fail'}">
              <span>${c.passed ? '✓' : '✗'} ${esc(c.label)}</span>
              <span>${c.passed ? 'Matched' : 'Missing'}</span>
            </div>
            <div style="padding:8px 11px;font-size:12px;color:var(--text-secondary)">
              Expected clause: <code>${esc(c.expected)}</code>
            </div>
          </div>
        `)
        .join('');
    } else {
      html += (res.cases || [])
        .map(c => `
          <div class="tp-case-card">
            <div class="tp-case-head ${c.passed ? 'pass' : 'fail'}">
              <span>${c.passed ? '✓' : '✗'} Case ${c.index}: ${esc(c.label)}</span>
              <span>${c.passed ? 'Passed' : 'Mismatch'}</span>
            </div>
            <div class="tp-case-grid">
              <div class="tp-case-col">
                <h5>Your Output</h5>
                ${renderTsvOutput(c.actual, c.passed ? undefined : c.expected)}
              </div>
              <div class="tp-case-col">
                <h5>Expected Output</h5>
                ${renderTsvOutput(c.expected)}
              </div>
            </div>
          </div>
        `)
        .join('');
    }

    $('consoleResultsPanel').innerHTML = html || '<div class="tp-console-placeholder">Execution completed.</div>';
    if (isOk) showToast('Accepted! Progress saved in browser.');
  }

  async function runCustomScratchpad() {
    const q = app.currentQuestion;
    const sql = $('customSqlInput').value.trim();
    if (!sql) {
      $('customSqlOutput').innerHTML = '<div class="tp-error-box">Enter a SQL query above to run against the schema.</div>';
      return;
    }

    $('runCustomSqlBtn').disabled = true;
    $('customSqlOutput').innerHTML = '<div class="tp-console-placeholder">Executing custom query on MySQL 8.0…</div>';
    try {
      const resp = await fetch('/api/sql/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          custom: true,
          headCode: q?.headCode || '',
          code: sql,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Custom SQL execution failed');
      let out = '';
      if (data.stderr) out += `<div class="tp-error-box">${esc(data.stderr)}</div>`;
      if (data.stdout) out += renderTsvOutput(data.stdout);
      if (!out) out = '<div class="tp-info-box">Query executed successfully (0 rows returned).</div>';
      $('customSqlOutput').innerHTML = out;
    } catch (err) {
      $('customSqlOutput').innerHTML = `<div class="tp-error-box">${esc(err.message)}</div>`;
    } finally {
      $('runCustomSqlBtn').disabled = false;
    }
  }

  /* -------------------- MCQ Pane -------------------- */

  function renderMcqPane(q) {
    $('codingPane').classList.add('hidden');
    $('mcqPane').classList.remove('hidden');

    $('mcqInfoText').textContent = q.infoText || 'Choose any one';

    const selected = Storage.getMcqChoice(q.id);
    const submitted = Storage.isMcqSubmitted(q.id);
    const listEl = $('mcqOptionsList');
    listEl.innerHTML = '';

    (q.options || []).forEach(opt => {
      const row = document.createElement('div');
      row.className = 'tp-mcq-opt';
      row.setAttribute('role', 'radio');
      row.setAttribute('tabindex', '0');

      const isSel = selected === opt.label;
      row.setAttribute('aria-checked', String(isSel));
      if (isSel) row.classList.add('selected');

      if (submitted) {
        if (opt.label === q.answer) row.classList.add('correct');
        else if (isSel && opt.label !== q.answer) row.classList.add('wrong');
      }

      row.innerHTML = `
        <span class="tp-mcq-radio" aria-hidden="true"></span>
        <div class="tp-mcq-opt-body">
          <span class="tp-mcq-opt-label">${esc(opt.label)}.</span>
          <span>${renderMarkdown(opt.markdown).replace(/^<p>|<\/p>$/g, '')}</span>
        </div>
      `;

      const choose = () => {
        Storage.setMcqChoice(q.id, opt.label);
        Storage.setMcqSubmitted(q.id, false);
        renderMcqPane(q);
      };
      row.addEventListener('click', choose);
      row.addEventListener('keydown', e => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          choose();
        }
      });

      listEl.appendChild(row);
    });

    const feedback = $('mcqFeedbackBox');
    if (submitted && selected) {
      const isRight = selected === q.answer;
      feedback.className = 'tp-mcq-feedback ' + (isRight ? 'correct' : 'wrong');
      $('mcqVerdictBadge').textContent = isRight ? '✓ Correct Answer' : '✗ Incorrect';
      $('mcqCorrectLabel').textContent = `Correct Option: ${q.answer}`;
      $('mcqExplanationBody').innerHTML = renderMarkdown(q.explanation || 'Verified answer.');
      feedback.classList.remove('hidden');
      $('mcqSavedNote').textContent = isRight ? 'Marked as solved in browser storage.' : 'Try again or review the explanation above.';
    } else {
      feedback.classList.add('hidden');
      $('mcqSavedNote').textContent = selected
        ? `Option ${selected} selected — click submit to verify.`
        : 'Select an option and click submit to check instantly.';
    }
  }

  function submitMcq() {
    const q = app.currentQuestion;
    if (!q || q.type !== 'MCQ') return;
    const choice = Storage.getMcqChoice(q.id);
    if (!choice) {
      showToast('Select an option first.');
      return;
    }

    const isRight = choice === q.answer;
    Storage.setMcqSubmitted(q.id, true);
    Storage.markStatus(q.id, isRight ? 'solved' : 'attempted', {
      verdict: isRight ? 'CORRECT' : 'WRONG',
      choice,
    });

    if (isRight) {
      $('qStatusBadge').textContent = 'Solved';
      $('qStatusBadge').classList.remove('hidden');
      showToast('Correct! Saved to browser storage.');
    }
    renderMcqPane(q);
    renderSidebar();
    updateGlobalProgress();
  }

  /* -------------------- Split Gutter Dragging -------------------- */

  function initSplitGutter() {
    const gutter = $('splitGutter');
    const leftPane = $('questionPane');
    const wb = $('workbenchView');
    let dragging = false;

    gutter.addEventListener('mousedown', e => {
      e.preventDefault();
      dragging = true;
      gutter.classList.add('dragging');
      document.body.style.cursor = 'col-resize';
    });

    window.addEventListener('mousemove', e => {
      if (!dragging) return;
      const rect = wb.getBoundingClientRect();
      const sidebarW = $('questionSidebar').getBoundingClientRect().width;
      const minW = 280;
      const maxW = rect.width - sidebarW - 340;
      const nextW = Math.max(minW, Math.min(maxW, e.clientX - rect.left - sidebarW));
      leftPane.style.width = `${nextW}px`;
    });

    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      gutter.classList.remove('dragging');
      document.body.style.cursor = '';
    });
  }

  /* -------------------- Event Binding -------------------- */

  function bindEvents() {
    // Header Navigation
    $('brandHomeBtn').addEventListener('click', () => setView('dashboard'));
    $('headerHomeBtn').addEventListener('click', () => setView('dashboard'));
    $('navDashboardBtn').addEventListener('click', () => setView('dashboard'));
    $('navWorkbenchBtn').addEventListener('click', () => setView('workbench'));

    // Timer controls
    $('timerToggleBtn').addEventListener('click', () => {
      app.timerPaused = !app.timerPaused;
      $('timerToggleBtn').classList.toggle('paused', app.timerPaused);
      showToast(app.timerPaused ? 'Session timer paused' : 'Session timer resumed');
    });
    $('timerResetBtn').addEventListener('click', () => {
      app.timerSec = 0;
      Storage.setTimerSeconds(0);
      $('sessionTimer').textContent = formatTime(0);
      showToast('Session timer reset');
    });

    // Header Topic Selector
    $('headerTopicSelect').addEventListener('change', e => {
      app.filters.topic = e.target.value;
      Storage.setActiveTopic(app.filters.topic);
      computeFiltered();
      if (app.view === 'dashboard') {
        renderDashboard();
      } else if (app.filteredQuestions.length) {
        const first = app.filteredQuestions.find(q => Storage.getStatus(q.id) !== 'solved') || app.filteredQuestions[0];
        openQuestion(first.id, app.filteredQuestions, getQueueSectionLabel());
      }
    });

    // Settings Dropdown
    $('settingsMenuBtn').addEventListener('click', e => {
      e.stopPropagation();
      const dd = $('settingsDropdown');
      const open = dd.classList.toggle('hidden');
      $('settingsMenuBtn').setAttribute('aria-expanded', String(!open));
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('.tp-menu-wrap')) {
        $('settingsDropdown').classList.add('hidden');
        $('settingsMenuBtn').setAttribute('aria-expanded', 'false');
      }
    });

    $('themeToggleBtn').addEventListener('click', () => {
      const next = Storage.getTheme() === 'dark' ? 'light' : 'dark';
      Storage.setTheme(next);
      applyTheme(next);
      $('settingsDropdown').classList.add('hidden');
    });

    $('exportProgressBtn').addEventListener('click', () => {
      const blob = new Blob([Storage.exportJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `testsql-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      $('settingsDropdown').classList.add('hidden');
      showToast('Progress exported as JSON');
    });

    $('importProgressBtn').addEventListener('click', () => {
      $('importFileInput').click();
      $('settingsDropdown').classList.add('hidden');
    });

    $('importFileInput').addEventListener('change', async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        Storage.importJson(text);
        app.collapsedTopics = Storage.getCollapsedTopics();
        applyTheme(Storage.getTheme());
        updateGlobalProgress();
        if (app.view === 'dashboard') renderDashboard();
        else if (app.currentQuestion) openQuestion(app.currentQuestion.id, app.workbenchQueue);
        showToast('Progress imported successfully');
      } catch (err) {
        showToast('Import failed: ' + err.message);
      }
      e.target.value = '';
    });

    $('resetAllProgressBtn').addEventListener('click', () => {
      $('settingsDropdown').classList.add('hidden');
      if (!window.confirm('Reset all local SQL drafts, MCQ choices, and solved progress?')) return;
      Storage.resetAll();
      app.timerSec = 0;
      $('sessionTimer').textContent = formatTime(0);
      updateGlobalProgress();
      if (app.view === 'dashboard') renderDashboard();
      else if (app.currentQuestion) openQuestion(app.currentQuestion.id, app.workbenchQueue);
      showToast('All local progress cleared');
    });

    // Dashboard buttons & filters
    $('continuePracticeBtn').addEventListener('click', () => {
      const lastId = Storage.getLastQuestionId();
      const target =
        app.questions.find(q => q.id === lastId) ||
        app.questions.find(q => Storage.getStatus(q.id) !== 'solved') ||
        app.questions[0];
      if (target) openQuestion(target.id, app.filteredQuestions.length ? app.filteredQuestions : app.questions, getQueueSectionLabel());
    });

    $('randomUnsolvedBtn').addEventListener('click', () => {
      const pool = app.filteredQuestions.filter(q => Storage.getStatus(q.id) !== 'solved');
      const source = pool.length ? pool : app.filteredQuestions;
      if (!source.length) return;
      const pick = source[Math.floor(Math.random() * source.length)];
      openQuestion(pick.id, app.filteredQuestions, getQueueSectionLabel());
    });

    $('searchInput').addEventListener('input', e => {
      app.filters.search = e.target.value;
      renderDashboard();
    });

    document.querySelectorAll('.filter-group').forEach(group => {
      const key = group.dataset.filterGroup;
      group.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          group.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          app.filters[key] = chip.dataset.value;
          renderDashboard();
        });
      });
    });

    $('expandAllTopicsBtn').addEventListener('click', () => {
      app.collapsedTopics.clear();
      Storage.setCollapsedTopics(app.collapsedTopics);
      renderDashboard();
    });

    $('collapseAllTopicsBtn').addEventListener('click', () => {
      app.topics.forEach(t => app.collapsedTopics.add(t.id));
      Storage.setCollapsedTopics(app.collapsedTopics);
      renderDashboard();
    });

    // Workbench Sidebar & Navigation
    $('sidebarToggleBtn').addEventListener('click', () => {
      const collapsed = $('questionSidebar').classList.toggle('collapsed');
      $('sidebarToggleGlyph').innerHTML = collapsed ? '&rsaquo;' : '&lsaquo;';
    });

    $('prevQuestionBtn').addEventListener('click', () => navigateStep(-1));
    $('nextQuestionBtn').addEventListener('click', () => navigateStep(1));

    // Hint/Solution buttons
    $('copySolutionBtn').addEventListener('click', async () => {
      if (!app.currentQuestion?.solution) return;
      await navigator.clipboard.writeText(app.currentQuestion.solution).catch(() => {});
      showToast('Model SQL copied');
    });

    $('loadSolutionBtn').addEventListener('click', () => {
      if (!app.currentQuestion?.solution) return;
      app.editor.setValue(app.currentQuestion.solution);
      Storage.saveDraft(app.currentQuestion.id, app.currentQuestion.solution);
      showToast('Model SQL loaded into editor');
    });

    // Editor toolbar
    $('toggleHeadBtn').addEventListener('click', () => setHeadCollapsed(!app.headCollapsed));
    $('headFoldBtn').addEventListener('click', () => setHeadCollapsed(!app.headCollapsed));
    $('copyHeadBtn').addEventListener('click', async () => {
      if (!app.currentQuestion?.headCode) return;
      await navigator.clipboard.writeText(app.currentQuestion.headCode).catch(() => {});
      showToast('Setup schema SQL copied');
    });
    $('fullscreenEditorBtn').addEventListener('click', () => {
      $('workbenchView').classList.toggle('focus-editor');
    });

    // Console & Coding actions
    $('consoleToggleBtn').addEventListener('click', () => {
      const hidden = $('consoleDrawer').classList.contains('hidden');
      if (hidden) openConsole();
      else closeConsole();
    });
    $('consoleCloseBtn').addEventListener('click', closeConsole);

    document.querySelectorAll('.tp-console-tab').forEach(btn => {
      btn.addEventListener('click', () => switchConsoleTab(btn.dataset.ctab));
    });

    $('customModeCheckbox').addEventListener('change', e => {
      if (e.target.checked) openConsole('custom');
    });

    $('runCustomSqlBtn').addEventListener('click', runCustomScratchpad);
    $('runCodeBtn').addEventListener('click', () => runOrSubmitCoding(false));
    $('submitCodeBtn').addEventListener('click', () => runOrSubmitCoding(true));

    $('resetCodeBtn').addEventListener('click', () => {
      if (!app.currentQuestion) return;
      if (app.editor.getValue().trim() && !window.confirm('Clear your SQL draft for this question?')) return;
      app.editor.setValue('');
      Storage.clearDraft(app.currentQuestion.id);
      showToast('Editor cleared');
    });

    // MCQ actions
    $('clearMcqBtn').addEventListener('click', () => {
      if (!app.currentQuestion) return;
      Storage.clearMcq(app.currentQuestion.id);
      renderMcqPane(app.currentQuestion);
      renderSidebar();
      updateGlobalProgress();
    });
    $('submitMcqBtn').addEventListener('click', submitMcq);

    // Lightbox close
    $('lightboxCloseBtn').addEventListener('click', () => $('imageLightbox').classList.add('hidden'));
    $('imageLightbox').addEventListener('click', e => {
      if (e.target === $('imageLightbox')) $('imageLightbox').classList.add('hidden');
    });

    // Global keyboard shortcuts
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('imageLightbox').classList.contains('hidden')) {
        $('imageLightbox').classList.add('hidden');
        return;
      }
      if (app.view === 'workbench' && e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateStep(-1);
      } else if (app.view === 'workbench' && e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        navigateStep(1);
      }
    });
  }

  function navigateStep(delta) {
    if (!app.currentQuestion || !app.workbenchQueue.length) return;
    const idx = app.workbenchQueue.findIndex(x => x.id === app.currentQuestion.id);
    const next = idx + delta;
    if (next >= 0 && next < app.workbenchQueue.length) {
      openQuestion(app.workbenchQueue[next].id, app.workbenchQueue);
    }
  }

  /* -------------------- Bootstrap -------------------- */

  async function init() {
    applyTheme(Storage.getTheme());
    startTimer();
    initSplitGutter();

    app.editor = new window.TestSQLEditor($('editorMainHost'), {
      onChange: val => {
        if (app.currentQuestion && app.currentQuestion.type === 'Coding') {
          Storage.saveDraft(app.currentQuestion.id, val);
        }
      },
      onRun: () => runOrSubmitCoding(false),
      onSubmit: () => runOrSubmitCoding(true),
    });

    bindEvents();

    // Load question bank (static JSON first for instant Vercel CDN speed, fallback to /api/questions)
    let bank = null;
    try {
      const r = await fetch('data/questions.json');
      if (r.ok) bank = await r.json();
    } catch {
      // fallback below
    }
    if (!bank) {
      const r2 = await fetch('/api/questions');
      if (!r2.ok) throw new Error('Unable to load DBMS question bank');
      bank = await r2.json();
    }

    app.bank = bank;
    app.topics = bank.topics || [];
    app.questions = bank.questions || [];
    app.workbenchQueue = app.questions;

    $('bankMetaLabel').textContent = `${app.topics.length} Topics · ${bank.meta.codingCount} Coding · ${bank.meta.mcqCount} MCQs`;

    // Populate Header Topic Selector
    const sel = $('headerTopicSelect');
    sel.innerHTML = `<option value="all">All DBMS Topics (${app.questions.length})</option>`;
    for (const t of app.topics) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${String(t.order).padStart(2, '0')}. ${t.title} (${t.total})`;
      sel.appendChild(opt);
    }

    const savedTopic = Storage.getActiveTopic();
    if (savedTopic && (savedTopic === 'all' || app.topics.some(t => t.id === savedTopic))) {
      app.filters.topic = savedTopic;
      sel.value = savedTopic;
    }

    computeFiltered();
    updateGlobalProgress();

    // Deep-link via URL hash (#q=ete-pq1)
    const hashMatch = window.location.hash.match(/^#q=(.+)$/);
    if (hashMatch) {
      const targetId = decodeURIComponent(hashMatch[1]);
      if (app.questions.some(q => q.id === targetId)) {
        openQuestion(targetId, app.filteredQuestions.length ? app.filteredQuestions : app.questions, getQueueSectionLabel());
        return;
      }
    }

    setView('dashboard');
  }

  init().catch(err => {
    console.error('[TestSQL] init failed:', err);
    $('topicsContainer').innerHTML = `<div class="tp-error-box">Failed to initialize TestSQL: ${esc(err.message)}</div>`;
  });
})();
