/**
 * Testpad-style MySQL 8.0 SQL Editor:
 *  - Live SQL syntax highlighting (keywords, types, functions, strings, numbers, comments, @vars)
 *  - Synced line-number gutter starting at 1
 *  - Word/pause-grouped Undo & Redo stack (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z)
 *  - Tab / Shift+Tab indentation & auto-indent on Enter
 *  - Dynamic schema-aware SQL autocomplete popup (keywords + parsed tables & columns)
 */
(function () {
  const SQL_KEYWORDS = new Set([
    'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
    'CREATE', 'ALTER', 'DROP', 'TRUNCATE', 'TABLE', 'VIEW', 'INDEX', 'DATABASE', 'USER',
    'PROCEDURE', 'FUNCTION', 'TRIGGER', 'RETURNS', 'RETURN', 'BEGIN', 'END', 'DECLARE',
    'DELIMITER', 'CALL', 'DETERMINISTIC', 'READS', 'SQL', 'DATA', 'MODIFIES', 'NO',
    'JOIN', 'INNER', 'LEFT', 'RIGHT', 'OUTER', 'CROSS', 'NATURAL', 'ON', 'USING', 'AS',
    'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'DISTINCT',
    'UNION', 'ALL', 'INTERSECT', 'EXCEPT', 'EXISTS', 'IN', 'NOT', 'AND', 'OR', 'XOR',
    'BETWEEN', 'LIKE', 'RLIKE', 'REGEXP', 'IS', 'NULL', 'TRUE', 'FALSE', 'ANY', 'SOME',
    'CASE', 'WHEN', 'THEN', 'ELSE', 'ELSEIF', 'IF', 'ENDIF', 'WHILE', 'DO', 'LOOP',
    'LEAVE', 'ITERATE', 'REPEAT', 'UNTIL', 'FOR', 'EACH', 'ROW', 'BEFORE', 'AFTER',
    'NEW', 'OLD', 'CURSOR', 'OPEN', 'FETCH', 'CLOSE', 'HANDLER', 'CONTINUE', 'EXIT',
    'FOUND', 'SQLEXCEPTION', 'SQLWARNING', 'SQLSTATE', 'SIGNAL', 'RESIGNAL',
    'GET', 'DIAGNOSTICS', 'CONDITION', 'MESSAGE_TEXT', 'RETURNED_SQLSTATE',
    'PRIMARY', 'FOREIGN', 'KEY', 'REFERENCES', 'UNIQUE', 'CHECK', 'DEFAULT',
    'AUTO_INCREMENT', 'CONSTRAINT', 'ADD', 'COLUMN', 'MODIFY', 'CHANGE', 'RENAME', 'TO',
    'WITH', 'OPTION', 'CASCADED', 'LOCAL', 'CASCADE', 'RESTRICT',
    'GRANT', 'REVOKE', 'PRIVILEGES', 'IDENTIFIED', 'SHOW', 'DESCRIBE', 'EXPLAIN',
    'START', 'TRANSACTION', 'COMMIT', 'ROLLBACK', 'SAVEPOINT', 'RELEASE',
    'OUT', 'INOUT', 'DUPLICATE', 'IGNORE', 'REPLACE', 'IFNULL', 'OVER', 'PARTITION',
  ]);

  const SQL_TYPES = new Set([
    'INT', 'INTEGER', 'TINYINT', 'SMALLINT', 'MEDIUMINT', 'BIGINT',
    'DECIMAL', 'NUMERIC', 'FLOAT', 'DOUBLE', 'REAL', 'BIT', 'BOOL', 'BOOLEAN',
    'CHAR', 'VARCHAR', 'TEXT', 'TINYTEXT', 'MEDIUMTEXT', 'LONGTEXT', 'ENUM',
    'DATE', 'DATETIME', 'TIMESTAMP', 'TIME', 'YEAR', 'BLOB', 'JSON',
  ]);

  const SQL_FUNCTIONS = new Set([
    'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'FLOOR', 'CEIL', 'CEILING', 'ABS', 'MOD', 'POWER',
    'CONCAT', 'CONCAT_WS', 'SUBSTRING', 'SUBSTR', 'LEFT', 'RIGHT', 'LENGTH', 'CHAR_LENGTH',
    'UPPER', 'LOWER', 'UCASE', 'LCASE', 'TRIM', 'LTRIM', 'RTRIM', 'REPLACE', 'INSTR', 'LOCATE',
    'COALESCE', 'IFNULL', 'NULLIF', 'IF', 'CAST', 'CONVERT',
    'NOW', 'CURDATE', 'CURRENT_DATE', 'CURTIME', 'DATEDIFF', 'DATE_ADD', 'DATE_SUB', 'DATE_FORMAT',
    'YEAR', 'MONTH', 'DAY', 'DAYNAME', 'MONTHNAME', 'TIMESTAMPDIFF',
    'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG', 'LEAD', 'GROUP_CONCAT', 'DATABASE', 'USER', 'VERSION',
  ]);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /**
   * Lightweight, single-pass MySQL tokenizer producing syntax-highlighted HTML.
   */
  function highlightSql(src) {
    const text = String(src || '');
    const tokenRe =
      /(--[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|''|[^'\\])*'|"(?:\\.|""|[^"\\])*"|`[^`]*`|@[a-zA-Z_][a-zA-Z0-9_]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

    let out = '';
    let last = 0;
    let m;

    while ((m = tokenRe.exec(text)) !== null) {
      if (m.index > last) {
        out += escapeHtml(text.slice(last, m.index));
      }
      const tok = m[0];
      const esc = escapeHtml(tok);

      if (tok.startsWith('--') || tok.startsWith('#') || tok.startsWith('/*')) {
        out += `<span class="sql-cmt">${esc}</span>`;
      } else if (tok.startsWith("'") || tok.startsWith('"')) {
        out += `<span class="sql-str">${esc}</span>`;
      } else if (tok.startsWith('@')) {
        out += `<span class="sql-var">${esc}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="sql-num">${esc}</span>`;
      } else if (tok.startsWith('`')) {
        out += esc;
      } else {
        const up = tok.toUpperCase();
        if (SQL_TYPES.has(up)) {
          out += `<span class="sql-type">${esc}</span>`;
        } else if (SQL_KEYWORDS.has(up)) {
          out += `<span class="sql-kw">${esc}</span>`;
        } else if (SQL_FUNCTIONS.has(up)) {
          out += `<span class="sql-fn">${esc}</span>`;
        } else {
          out += esc;
        }
      }
      last = tokenRe.lastIndex;
    }

    if (last < text.length) {
      out += escapeHtml(text.slice(last));
    }
    return out + '\n';
  }

  /**
   * Parse table names and column names out of CREATE TABLE setup SQL for autocomplete.
   */
  function extractSchemaSymbols(headCode) {
    const tables = new Set();
    const columns = new Set();
    const src = String(headCode || '');

    const tableRe = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?([A-Za-z_][A-Za-z0-9_]*)`?\s*\(([\s\S]*?)\)\s*;/gi;
    let m;
    while ((m = tableRe.exec(src)) !== null) {
      tables.add(m[1]);
      const body = m[2];
      const lines = body.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        if (/^(PRIMARY|FOREIGN|UNIQUE|KEY|CONSTRAINT|CHECK|INDEX)\b/i.test(trimmed)) continue;
        const colMatch = trimmed.match(/^`?([A-Za-z_][A-Za-z0-9_]*)`?\s+[A-Za-z]+/);
        if (colMatch) columns.add(colMatch[1]);
      }
    }

    const routineRe = /DROP\s+(?:PROCEDURE|FUNCTION|TRIGGER|VIEW)\s+IF\s+EXISTS\s+`?([A-Za-z_][A-Za-z0-9_]*)`?/gi;
    while ((m = routineRe.exec(src)) !== null) {
      tables.add(m[1]);
    }

    return {
      tables: Array.from(tables),
      columns: Array.from(columns),
    };
  }

  const BASE_COMPLETIONS = [
    ...Array.from(SQL_KEYWORDS).map(w => ({ label: w, kind: 'keyword' })),
    ...Array.from(SQL_FUNCTIONS).map(w => ({ label: w, kind: 'function' })),
    ...Array.from(SQL_TYPES).map(w => ({ label: w, kind: 'type' })),
  ];

  class TestSQLEditor {
    constructor(hostEl, options = {}) {
      this.host = hostEl;
      this.onChange = options.onChange || (() => {});
      this.onRun = options.onRun || (() => {});
      this.onSubmit = options.onSubmit || (() => {});
      this.schemaCompletions = [];

      // Custom word/pause-grouped undo/redo stack
      this.undoStack = [{ val: '', start: 0, end: 0 }];
      this.undoIndex = 0;
      this.lastSnapTime = 0;

      // Autocomplete state
      this.acItems = [];
      this.acSelected = 0;
      this.acOpen = false;
      this.acPrefixStart = 0;

      this._buildDom();
      this._bindEvents();
      this._render();
    }

    _buildDom() {
      this.host.innerHTML = '';

      this.wrap = document.createElement('div');
      this.wrap.className = 'sqled-wrap';

      this.gutter = document.createElement('div');
      this.gutter.className = 'sqled-gutter';
      this.gutter.setAttribute('aria-hidden', 'true');

      this.stage = document.createElement('div');
      this.stage.className = 'sqled-stage';

      this.pre = document.createElement('pre');
      this.pre.className = 'sqled-highlight';
      this.pre.setAttribute('aria-hidden', 'true');

      this.textarea = document.createElement('textarea');
      this.textarea.className = 'sqled-textarea';
      this.textarea.spellcheck = false;
      this.textarea.autocapitalize = 'off';
      this.textarea.autocomplete = 'off';
      this.textarea.placeholder = '-- Write your MySQL 8.0 query or stored program here...\n-- Tip: Ctrl+Space for autocomplete, Ctrl+Enter to run, Ctrl+Shift+Enter to submit';

      this.acPopup = document.createElement('div');
      this.acPopup.className = 'sqled-ac hidden';

      this.stage.appendChild(this.pre);
      this.stage.appendChild(this.textarea);
      this.stage.appendChild(this.acPopup);

      this.wrap.appendChild(this.gutter);
      this.wrap.appendChild(this.stage);
      this.host.appendChild(this.wrap);
    }

    _bindEvents() {
      this.textarea.addEventListener('input', () => {
        this._pushHistory(false);
        this._render();
        this._updateAutocomplete(false);
        this.onChange(this.textarea.value);
      });

      this.textarea.addEventListener('scroll', () => {
        this.pre.scrollTop = this.textarea.scrollTop;
        this.pre.scrollLeft = this.textarea.scrollLeft;
        this.gutter.scrollTop = this.textarea.scrollTop;
        if (this.acOpen) this._closeAutocomplete();
      });

      this.textarea.addEventListener('keydown', e => this._handleKeyDown(e));
      this.textarea.addEventListener('blur', () => {
        setTimeout(() => this._closeAutocomplete(), 130);
      });
      this.textarea.addEventListener('click', () => {
        if (this.acOpen) this._closeAutocomplete();
      });
    }

    _handleKeyDown(e) {
      // Ctrl+Shift+Enter -> Submit
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Enter') {
        e.preventDefault();
        this._closeAutocomplete();
        this.onSubmit();
        return;
      }

      // Ctrl+Enter -> Run
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key === 'Enter') {
        e.preventDefault();
        this._closeAutocomplete();
        this.onRun();
        return;
      }

      // Ctrl+Space -> explicit autocomplete
      if ((e.ctrlKey || e.metaKey) && e.code === 'Space') {
        e.preventDefault();
        this._updateAutocomplete(true);
        return;
      }

      // Autocomplete navigation
      if (this.acOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.acSelected = (this.acSelected + 1) % this.acItems.length;
          this._renderAcPopup();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.acSelected = (this.acSelected - 1 + this.acItems.length) % this.acItems.length;
          this._renderAcPopup();
          return;
        }
        if (e.key === 'Tab' || e.key === 'Enter') {
          e.preventDefault();
          this._acceptAutocomplete(this.acItems[this.acSelected]);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          this._closeAutocomplete();
          return;
        }
      }

      // Undo / Redo
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey) {
          e.preventDefault();
          this.undo();
          return;
        }
        if (k === 'y' || (k === 'z' && e.shiftKey)) {
          e.preventDefault();
          this.redo();
          return;
        }
      }

      // Tab / Shift+Tab indentation
      if (e.key === 'Tab') {
        e.preventDefault();
        this._indentSelection(e.shiftKey);
        return;
      }

      // Auto-indent on Enter
      if (e.key === 'Enter') {
        const val = this.textarea.value;
        const pos = this.textarea.selectionStart;
        const lineStart = val.lastIndexOf('\n', pos - 1) + 1;
        const currentLine = val.slice(lineStart, pos);
        const indent = (currentLine.match(/^(\s*)/) || ['', ''])[1];
        const extra = /\bBEGIN\s*$/i.test(currentLine.trim()) ? '  ' : '';
        if (indent || extra) {
          e.preventDefault();
          this._insertText('\n' + indent + extra);
        }
      }
    }

    _insertText(str) {
      const el = this.textarea;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      el.value = el.value.slice(0, start) + str + el.value.slice(end);
      const nextPos = start + str.length;
      el.selectionStart = el.selectionEnd = nextPos;
      this._pushHistory(true);
      this._render();
      this.onChange(el.value);
    }

    _indentSelection(outdent) {
      const el = this.textarea;
      const val = el.value;
      const start = el.selectionStart;
      const end = el.selectionEnd;

      if (start === end && !outdent) {
        this._insertText('  ');
        return;
      }

      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const lineEndIdx = val.indexOf('\n', end);
      const blockEnd = lineEndIdx === -1 ? val.length : lineEndIdx;
      const block = val.slice(lineStart, blockEnd);
      const lines = block.split('\n');

      const transformed = lines.map(line => {
        if (outdent) {
          if (line.startsWith('  ')) return line.slice(2);
          if (line.startsWith('\t') || line.startsWith(' ')) return line.slice(1);
          return line;
        }
        return '  ' + line;
      });

      const nextBlock = transformed.join('\n');
      el.value = val.slice(0, lineStart) + nextBlock + val.slice(blockEnd);
      el.selectionStart = lineStart;
      el.selectionEnd = lineStart + nextBlock.length;
      this._pushHistory(true);
      this._render();
      this.onChange(el.value);
    }

    _pushHistory(force) {
      const now = Date.now();
      const val = this.textarea.value;
      const snap = { val, start: this.textarea.selectionStart, end: this.textarea.selectionEnd };
      const cur = this.undoStack[this.undoIndex];
      if (cur && cur.val === val) return;

      // Discard redo tail
      if (this.undoIndex < this.undoStack.length - 1) {
        this.undoStack = this.undoStack.slice(0, this.undoIndex + 1);
      }

      const wordBreak = /[\s;(),]$/.test(val.slice(0, snap.start));
      if (!force && cur && now - this.lastSnapTime < 650 && !wordBreak && Math.abs(val.length - cur.val.length) <= 2) {
        this.undoStack[this.undoIndex] = snap;
      } else {
        this.undoStack.push(snap);
        if (this.undoStack.length > 150) {
          this.undoStack.shift();
        }
        this.undoIndex = this.undoStack.length - 1;
      }
      this.lastSnapTime = now;
    }

    undo() {
      if (this.undoIndex <= 0) return;
      this.undoIndex--;
      const snap = this.undoStack[this.undoIndex];
      this.textarea.value = snap.val;
      this.textarea.selectionStart = snap.start;
      this.textarea.selectionEnd = snap.end;
      this._render();
      this.onChange(snap.val);
    }

    redo() {
      if (this.undoIndex >= this.undoStack.length - 1) return;
      this.undoIndex++;
      const snap = this.undoStack[this.undoIndex];
      this.textarea.value = snap.val;
      this.textarea.selectionStart = snap.start;
      this.textarea.selectionEnd = snap.end;
      this._render();
      this.onChange(snap.val);
    }

    setSchema(headCode) {
      const { tables, columns } = extractSchemaSymbols(headCode);
      const list = [];
      for (const t of tables) list.push({ label: t, kind: 'table' });
      for (const c of columns) list.push({ label: c, kind: 'column' });
      this.schemaCompletions = list;
    }

    setValue(val) {
      const text = String(val || '');
      this.textarea.value = text;
      this.undoStack = [{ val: text, start: text.length, end: text.length }];
      this.undoIndex = 0;
      this._closeAutocomplete();
      this._render();
    }

    getValue() {
      return this.textarea.value;
    }

    focus() {
      this.textarea.focus();
    }

    _render() {
      const val = this.textarea.value;
      this.pre.innerHTML = highlightSql(val);
      const lineCount = Math.max(1, val.split('\n').length);
      let nums = '';
      for (let i = 1; i <= lineCount; i++) {
        nums += i + '\n';
      }
      this.gutter.textContent = nums;
    }

    _updateAutocomplete(explicit) {
      const el = this.textarea;
      const pos = el.selectionStart;
      if (pos !== el.selectionEnd) {
        this._closeAutocomplete();
        return;
      }

      const before = el.value.slice(0, pos);
      const wordMatch = before.match(/([A-Za-z_][A-Za-z0-9_]*)$/);
      if (!wordMatch) {
        if (!explicit) {
          this._closeAutocomplete();
          return;
        }
      }
      const prefix = wordMatch ? wordMatch[1] : '';
      if (!explicit && prefix.length < 2) {
        this._closeAutocomplete();
        return;
      }

      const lowerPrefix = prefix.toLowerCase();
      // Gather local identifiers from user's own SQL too
      const localIds = new Set();
      const idMatches = el.value.match(/\b[A-Za-z_][A-Za-z0-9_]{2,}\b/g) || [];
      for (const id of idMatches) {
        if (id.toLowerCase() !== lowerPrefix && !SQL_KEYWORDS.has(id.toUpperCase())) {
          localIds.add(id);
        }
      }

      const pool = [
        ...this.schemaCompletions,
        ...Array.from(localIds).map(l => ({ label: l, kind: 'local' })),
        ...BASE_COMPLETIONS,
      ];

      const seen = new Set();
      const matches = [];
      for (const item of pool) {
        const low = item.label.toLowerCase();
        if (seen.has(low)) continue;
        if (prefix && low === lowerPrefix) continue;
        if (!prefix || low.startsWith(lowerPrefix)) {
          seen.add(low);
          matches.push(item);
        }
      }

      if (!matches.length) {
        this._closeAutocomplete();
        return;
      }

      // Prioritize tables/columns first, then startsWith keywords
      const kindRank = { table: 1, column: 2, local: 3, keyword: 4, function: 5, type: 6 };
      matches.sort((a, b) => (kindRank[a.kind] || 9) - (kindRank[b.kind] || 9) || a.label.localeCompare(b.label));

      this.acItems = matches.slice(0, 10);
      this.acSelected = 0;
      this.acPrefixStart = pos - prefix.length;
      this.acOpen = true;
      this._positionAcPopup(pos);
      this._renderAcPopup();
    }

    _positionAcPopup(pos) {
      const before = this.textarea.value.slice(0, pos);
      const lines = before.split('\n');
      const row = lines.length - 1;
      const col = lines[lines.length - 1].length;
      const lineHeight = 20.15;
      const charWidth = 7.8;

      const top = Math.max(26, 12 + (row + 1) * lineHeight - this.textarea.scrollTop);
      const left = Math.max(12, Math.min(this.stage.clientWidth - 230, 14 + col * charWidth - this.textarea.scrollLeft));

      this.acPopup.style.top = `${Math.min(top, Math.max(26, this.stage.clientHeight - 190))}px`;
      this.acPopup.style.left = `${left}px`;
      this.acPopup.classList.remove('hidden');
    }

    _renderAcPopup() {
      this.acPopup.innerHTML = '';
      this.acItems.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'sqled-ac-item' + (idx === this.acSelected ? ' active' : '');
        row.innerHTML = `<span>${escapeHtml(item.label)}</span><span class="sqled-ac-kind">${item.kind}</span>`;
        row.addEventListener('mousedown', e => {
          e.preventDefault();
          this._acceptAutocomplete(item);
        });
        this.acPopup.appendChild(row);
      });
    }

    _acceptAutocomplete(item) {
      if (!item) return;
      const el = this.textarea;
      const end = el.selectionStart;
      el.value = el.value.slice(0, this.acPrefixStart) + item.label + el.value.slice(end);
      const nextPos = this.acPrefixStart + item.label.length;
      el.selectionStart = el.selectionEnd = nextPos;
      this._closeAutocomplete();
      this._pushHistory(true);
      this._render();
      this.onChange(el.value);
      el.focus();
    }

    _closeAutocomplete() {
      this.acOpen = false;
      this.acPopup.classList.add('hidden');
    }
  }

  window.highlightSql = highlightSql;
  window.TestSQLEditor = TestSQLEditor;
})();
