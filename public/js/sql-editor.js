/**
 * Fast Testpad-style MySQL 8.0 Editor:
 *  - rAF-coalesced syntax highlighting & dirty-checked line gutter
 *  - Word/pause-grouped Undo/Redo, Tab/Shift+Tab indent, Enter auto-indent
 *  - Schema-aware autocomplete (tables, columns, locals, MySQL keywords/functions/types)
 */
(function () {
  const KW = new Set('SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE ALTER DROP TRUNCATE TABLE VIEW INDEX DATABASE USER PROCEDURE FUNCTION TRIGGER RETURNS RETURN BEGIN END DECLARE DELIMITER CALL DETERMINISTIC READS SQL DATA MODIFIES NO JOIN INNER LEFT RIGHT OUTER CROSS NATURAL ON USING AS GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET DISTINCT UNION ALL INTERSECT EXCEPT EXISTS IN NOT AND OR XOR BETWEEN LIKE RLIKE REGEXP IS NULL TRUE FALSE ANY SOME CASE WHEN THEN ELSE ELSEIF IF WHILE DO LOOP LEAVE ITERATE REPEAT UNTIL FOR EACH ROW BEFORE AFTER NEW OLD CURSOR OPEN FETCH CLOSE HANDLER CONTINUE EXIT FOUND SQLEXCEPTION SQLWARNING SQLSTATE SIGNAL RESIGNAL GET DIAGNOSTICS CONDITION MESSAGE_TEXT RETURNED_SQLSTATE PRIMARY FOREIGN KEY REFERENCES UNIQUE CHECK DEFAULT AUTO_INCREMENT CONSTRAINT ADD COLUMN MODIFY CHANGE RENAME TO WITH OPTION CASCADED LOCAL CASCADE RESTRICT GRANT REVOKE PRIVILEGES IDENTIFIED SHOW DESCRIBE EXPLAIN START TRANSACTION COMMIT ROLLBACK SAVEPOINT RELEASE OUT INOUT DUPLICATE IGNORE REPLACE OVER PARTITION'.split(' '));
  const TY = new Set('INT INTEGER TINYINT SMALLINT MEDIUMINT BIGINT DECIMAL NUMERIC FLOAT DOUBLE REAL BIT BOOL BOOLEAN CHAR VARCHAR TEXT TINYTEXT MEDIUMTEXT LONGTEXT ENUM DATE DATETIME TIMESTAMP TIME YEAR BLOB JSON'.split(' '));
  const FN = new Set('COUNT SUM AVG MIN MAX ROUND FLOOR CEIL CEILING ABS MOD POWER CONCAT CONCAT_WS SUBSTRING SUBSTR LEFT RIGHT LENGTH CHAR_LENGTH UPPER LOWER UCASE LCASE TRIM LTRIM RTRIM REPLACE INSTR LOCATE COALESCE IFNULL NULLIF IF CAST CONVERT NOW CURDATE CURRENT_DATE CURTIME DATEDIFF DATE_ADD DATE_SUB DATE_FORMAT YEAR MONTH DAY DAYNAME MONTHNAME TIMESTAMPDIFF ROW_NUMBER RANK DENSE_RANK LAG LEAD GROUP_CONCAT DATABASE USER VERSION'.split(' '));

  const BASE_AC = [
    ...Array.from(KW, l => ({ l, k: 'keyword' })),
    ...Array.from(FN, l => ({ l, k: 'function' })),
    ...Array.from(TY, l => ({ l, k: 'type' })),
  ];
  const KIND_RANK = { table: 1, column: 2, local: 3, keyword: 4, function: 5, type: 6 };
  const TOK_RE = /(--[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|''|[^'\\])*'|"(?:\\.|""|[^"\\])*"|`[^`]*`|@[A-Za-z_]\w*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function highlightSql(src) {
    const text = String(src || '');
    let out = '', last = 0, m;
    TOK_RE.lastIndex = 0;
    while ((m = TOK_RE.exec(text)) !== null) {
      if (m.index > last) out += esc(text.slice(last, m.index));
      const t = m[0], e = esc(t), c0 = t[0];
      if (c0 === '-' || c0 === '#' || (c0 === '/' && t[1] === '*')) out += `<span class="sc">${e}</span>`;
      else if (c0 === "'" || c0 === '"') out += `<span class="ss">${e}</span>`;
      else if (c0 === '@') out += `<span class="sv">${e}</span>`;
      else if (c0 >= '0' && c0 <= '9') out += `<span class="sn">${e}</span>`;
      else if (c0 === '`') out += e;
      else {
        const up = t.toUpperCase();
        out += TY.has(up) ? `<span class="st">${e}</span>`
          : KW.has(up) ? `<span class="sk">${e}</span>`
          : FN.has(up) ? `<span class="sf">${e}</span>` : e;
      }
      last = TOK_RE.lastIndex;
    }
    return (last < text.length ? out + esc(text.slice(last)) : out) + '\n';
  }

  function extractSchema(sql) {
    const tables = new Set(), cols = new Set(), s = String(sql || '');
    for (const m of s.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?([A-Za-z_]\w*)`?\s*\(([\s\S]*?)\)\s*;/gi)) {
      tables.add(m[1]);
      for (const ln of m[2].split('\n')) {
        const tr = ln.trim();
        if (!tr || /^(PRIMARY|FOREIGN|UNIQUE|KEY|CONSTRAINT|CHECK|INDEX)\b/i.test(tr)) continue;
        const cm = tr.match(/^`?([A-Za-z_]\w*)`?\s+[A-Za-z]+/);
        if (cm) cols.add(cm[1]);
      }
    }
    for (const m of s.matchAll(/DROP\s+(?:PROCEDURE|FUNCTION|TRIGGER|VIEW)\s+IF\s+EXISTS\s+`?([A-Za-z_]\w*)`?/gi)) tables.add(m[1]);
    return {
      list: [...Array.from(tables, l => ({ l, k: 'table' })), ...Array.from(cols, l => ({ l, k: 'column' }))],
      tableCount: tables.size,
    };
  }

  class TestSQLEditor {
    constructor(host, opts = {}) {
      this.onChange = opts.onChange || (() => {});
      this.onRun = opts.onRun || (() => {});
      this.onSubmit = opts.onSubmit || (() => {});
      this.schemaAc = [];
      this.stack = [{ v: '', s: 0, e: 0 }];
      this.idx = 0;
      this.lastSnap = 0;
      this.lastLines = 0;
      this.rafId = 0;
      this.acTimer = 0;
      this.stageW = 0;
      this.stageH = 0;
      this.ac = { open: false, items: [], sel: 0, start: 0 };

      host.innerHTML = `<div class="sqled"><div class="sqled-gut" aria-hidden="true"></div><div class="sqled-stage"><pre class="sqled-hi" aria-hidden="true"></pre><textarea class="sqled-ta" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="-- Write your MySQL 8.0 query or stored program here...\n-- Ctrl+Space autocomplete · Ctrl+Enter run · Ctrl+Shift+Enter submit"></textarea><div class="sqled-ac hidden"></div></div></div>`;
      this.gut = host.querySelector('.sqled-gut');
      this.stage = host.querySelector('.sqled-stage');
      this.pre = host.querySelector('.sqled-hi');
      this.ta = host.querySelector('.sqled-ta');
      this.pop = host.querySelector('.sqled-ac');

      if (typeof ResizeObserver === 'function') {
        this._ro = new ResizeObserver(entries => {
          const r = entries[0]?.contentRect;
          if (r) { this.stageW = r.width; this.stageH = r.height; }
        });
        this._ro.observe(this.stage);
      }

      this.ta.addEventListener('input', () => {
        this._snap(false);
        this._scheduleRender();
        this._scheduleAc();
        this.onChange(this.ta.value);
      });
      this.ta.addEventListener('scroll', () => {
        this.pre.scrollTop = this.gut.scrollTop = this.ta.scrollTop;
        this.pre.scrollLeft = this.ta.scrollLeft;
        if (this.ac.open) this._closeAc();
      }, { passive: true });
      this.ta.addEventListener('keydown', e => this._onKey(e));
      this.ta.addEventListener('blur', () => setTimeout(() => this._closeAc(), 120));
      this.ta.addEventListener('click', () => { if (this.ac.open) this._closeAc(); });
      this.pop.addEventListener('mousedown', e => {
        const row = e.target.closest('.ac-row');
        if (row) { e.preventDefault(); this._acceptAc(this.ac.items[Number(row.dataset.i)]); }
      });
      this._render();
    }

    _onKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === 'Enter') { e.preventDefault(); this._closeAc(); (e.shiftKey ? this.onSubmit : this.onRun)(); return; }
      if (mod && e.code === 'Space') { e.preventDefault(); this._updateAc(true); return; }

      if (this.ac.open) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          this.ac.sel = (this.ac.sel + (e.key === 'ArrowDown' ? 1 : -1) + this.ac.items.length) % this.ac.items.length;
          return this._renderAc();
        }
        if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); return this._acceptAc(this.ac.items[this.ac.sel]); }
        if (e.key === 'Escape') { e.preventDefault(); return this._closeAc(); }
      }

      if (mod && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey) { e.preventDefault(); return this._stepHistory(-1); }
        if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); return this._stepHistory(1); }
      }
      if (e.key === 'Tab') { e.preventDefault(); return this._indent(e.shiftKey); }
      if (e.key === 'Enter') {
        const v = this.ta.value, p = this.ta.selectionStart;
        const ln = v.slice(v.lastIndexOf('\n', p - 1) + 1, p);
        const ind = (ln.match(/^\s*/) || [''])[0] + (/\bBEGIN\s*$/i.test(ln.trim()) ? '  ' : '');
        if (ind) { e.preventDefault(); this._insert('\n' + ind); }
      }
    }

    _insert(str) {
      const el = this.ta, s = el.selectionStart, end = el.selectionEnd;
      el.value = el.value.slice(0, s) + str + el.value.slice(end);
      el.selectionStart = el.selectionEnd = s + str.length;
      this._snap(true); this._scheduleRender(); this.onChange(el.value);
    }

    _indent(outdent) {
      const el = this.ta, v = el.value, s = el.selectionStart, end = el.selectionEnd;
      if (s === end && !outdent) return this._insert('  ');
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const le = v.indexOf('\n', end);
      const be = le === -1 ? v.length : le;
      const next = v.slice(ls, be).split('\n').map(l => outdent ? l.replace(/^(?: {1,2}|\t)/, '') : '  ' + l).join('\n');
      el.value = v.slice(0, ls) + next + v.slice(be);
      el.selectionStart = ls; el.selectionEnd = ls + next.length;
      this._snap(true); this._scheduleRender(); this.onChange(el.value);
    }

    _snap(force) {
      const now = Date.now(), v = this.ta.value, cur = this.stack[this.idx];
      if (cur?.v === v) return;
      const item = { v, s: this.ta.selectionStart, e: this.ta.selectionEnd };
      if (this.idx < this.stack.length - 1) this.stack.length = this.idx + 1;
      const brk = /[\s;(),]$/.test(v.slice(0, item.s));
      if (!force && cur && now - this.lastSnap < 650 && !brk && Math.abs(v.length - cur.v.length) <= 2) {
        this.stack[this.idx] = item;
      } else {
        this.stack.push(item);
        if (this.stack.length > 120) this.stack.shift();
        this.idx = this.stack.length - 1;
      }
      this.lastSnap = now;
    }

    _stepHistory(delta) {
      const next = this.idx + delta;
      if (next < 0 || next >= this.stack.length) return;
      this.idx = next;
      const snap = this.stack[next];
      this.ta.value = snap.v;
      this.ta.selectionStart = snap.s;
      this.ta.selectionEnd = snap.e;
      this._scheduleRender();
      this.onChange(snap.v);
    }

    setSchema(headCode) {
      const parsed = extractSchema(headCode);
      this.schemaAc = parsed.list;
      return parsed.tableCount;
    }

    setValue(val) {
      const v = String(val || '');
      this.ta.value = v;
      this.stack = [{ v, s: v.length, e: v.length }];
      this.idx = 0;
      this._closeAc();
      this._scheduleRender();
    }

    getValue() { return this.ta.value; }
    focus() { this.ta.focus(); }

    _scheduleRender() {
      if (this.rafId) return;
      this.rafId = requestAnimationFrame(() => { this.rafId = 0; this._render(); });
    }

    _render() {
      const v = this.ta.value;
      this.pre.innerHTML = highlightSql(v);
      let lines = 1;
      for (let i = 0; i < v.length; i++) if (v.charCodeAt(i) === 10) lines++;
      if (lines !== this.lastLines) {
        this.lastLines = lines;
        let out = '';
        for (let i = 1; i <= lines; i++) out += i + '\n';
        this.gut.textContent = out;
      }
    }

    _scheduleAc() {
      clearTimeout(this.acTimer);
      this.acTimer = setTimeout(() => { this.acTimer = 0; this._updateAc(false); }, 45);
    }

    _updateAc(explicit) {
      clearTimeout(this.acTimer);
      this.acTimer = 0;
      const el = this.ta, p = el.selectionStart;
      if (p !== el.selectionEnd) return this._closeAc();
      const wm = el.value.slice(0, p).match(/([A-Za-z_]\w*)$/);
      const prefix = wm ? wm[1] : '';
      if (!explicit && prefix.length < 2) return this._closeAc();

      const low = prefix.toLowerCase(), seen = new Set(), items = [];
      const locals = (el.value.match(/\b[A-Za-z_]\w{2,}\b/g) || [])
        .filter(w => w.toLowerCase() !== low && !KW.has(w.toUpperCase()))
        .map(l => ({ l, k: 'local' }));

      for (const it of [...this.schemaAc, ...locals, ...BASE_AC]) {
        const il = it.l.toLowerCase();
        if (seen.has(il) || (prefix && il === low)) continue;
        if (!prefix || il.startsWith(low)) { seen.add(il); items.push(it); }
      }
      if (!items.length) return this._closeAc();

      items.sort((a, b) => (KIND_RANK[a.k] - KIND_RANK[b.k]) || a.l.localeCompare(b.l));
      this.ac = { open: true, items: items.slice(0, 9), sel: 0, start: p - prefix.length };

      const before = el.value.slice(0, p).split('\n');
      const sw = this.stageW || this.stage.clientWidth || 420;
      const sh = this.stageH || this.stage.clientHeight || 260;
      const top = Math.max(24, 12 + before.length * 20.15 - el.scrollTop);
      const left = Math.max(10, Math.min(sw - 220, 14 + before[before.length - 1].length * 7.8 - el.scrollLeft));
      this.pop.style.top = `${Math.min(top, Math.max(24, sh - 185))}px`;
      this.pop.style.left = `${left}px`;
      this._renderAc();
      this.pop.classList.remove('hidden');
    }

    _renderAc() {
      this.pop.innerHTML = this.ac.items
        .map((it, i) => `<div class="ac-row${i === this.ac.sel ? ' active' : ''}" data-i="${i}"><span>${esc(it.l)}</span><small>${it.k}</small></div>`)
        .join('');
    }

    _acceptAc(it) {
      if (!it) return;
      const el = this.ta, end = el.selectionStart;
      el.value = el.value.slice(0, this.ac.start) + it.l + el.value.slice(end);
      el.selectionStart = el.selectionEnd = this.ac.start + it.l.length;
      this._closeAc(); this._snap(true); this._scheduleRender(); this.onChange(el.value); el.focus();
    }

    _closeAc() { clearTimeout(this.acTimer); this.acTimer = 0; this.ac.open = false; this.pop.classList.add('hidden'); }
  }

  window.highlightSql = highlightSql;
  window.TestSQLEditor = TestSQLEditor;
})();
