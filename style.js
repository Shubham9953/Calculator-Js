(function() {
  const expEl = document.getElementById('exp');
  const resEl = document.getElementById('res');
  const keys = document.querySelector('.keys');

  let expression = '';
  let resultShown = false;

  function updateDisplay() {
    expEl.textContent = expression || '\u00A0';
  }

  function setResult(val) {
    resEl.textContent = val;
  }

  function formatResult(val) {
    if (!isFinite(val)) return 'Error';
    const rounded = Math.round((val + Number.EPSILON) * 1e12) / 1e12;
    return rounded.toString();
  }

  function clearAll() {
    expression = '';
    resultShown = false;
    setResult('0');
    updateDisplay();
  }

  function deleteOne() {
    if (resultShown) { clearAll(); return; }
    expression = expression.slice(0, -1);
    updateDisplay();
  }

  function appendNumber(n) {
    if (resultShown) { expression = ''; resultShown = false; }
    expression += n;
    updateDisplay();
  }

  function appendOperator(op) {
    if (!expression) return;
    const lc = expression.slice(-1);
    if ('+-*/'.includes(lc)) {
      expression = expression.slice(0, -1) + op;
    } else {
      expression += op;
    }
    resultShown = false;
    updateDisplay();
  }

  function addDot() {
    if (resultShown) { expression = ''; resultShown = false; }
    const seg = getCurrentNumberSegment();
    if (seg.includes('.')) return;
    if (!seg) expression += '0';
    expression += '.';
    updateDisplay();
  }

  function getCurrentNumberSegment() {
    const m = expression.match(/([\d.]+)(?!.*[\d.])/);
    return m ? m[0] : '';
  }

  function toggleSign() {
    if (!expression) return;
    const idx = lastNumberStartIndex();
    if (idx === -1) return;
    const before = expression.slice(0, idx);
    const seg = expression.slice(idx);
    if (seg.startsWith('-')) {
      expression = before + seg.slice(1);
    } else {
      if (!before || '+-*/'.includes(before.slice(-1))) {
        expression = before + '-' + seg;
      } else {
        expression = before + '(-' + seg + ')';
      }
    }
    updateDisplay();
  }

  function lastNumberStartIndex() {
    if (!expression) return -1;
    let i = expression.length - 1;
    while (i >= 0 && /[0-9.]/.test(expression[i])) i--;
    return i + 1 < expression.length ? i + 1 : -1;
  }

  function applyPercent() {
    if (!expression) return;
    const idx = lastNumberStartIndex();
    if (idx === -1) return;
    const before = expression.slice(0, idx);
    const seg = expression.slice(idx);
    const num = parseFloat(seg);
    if (isNaN(num)) return;
    const percentVal = num / 100;
    expression = before + String(percentVal);
    updateDisplay();
  }

  function sanitize(exp) {
    return exp.replace(/[×]/g, '*')
              .replace(/[÷]/g, '/')
              .replace(/[^0-9+\-*/().\s]/g, '');
  }

  function evaluateExpression(exp) {
    const safe = sanitize(exp);
    if (!safe) return NaN;
    try {
      const val = Function('"use strict"; return (' + safe + ')')();
      return typeof val === 'number' && isFinite(val) ? val : NaN;
    } catch (_) { return NaN; }
  }

  function compute() {
    if (!expression) return;
    const val = evaluateExpression(expression);
    if (isNaN(val)) { setResult('Error'); }
    else {
      setResult(formatResult(val));
      expression = String(val);
      resultShown = true;
      updateDisplay();
    }
  }

  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button.key');
    if (!btn) return;
    const { num, op, action } = btn.dataset;
    if (num !== undefined) return appendNumber(num);
    if (op) return appendOperator(op);
    if (action === 'dot') return addDot();
    if (action === 'eq') return compute();
    if (action === 'clear') return clearAll();
    if (action === 'del') return deleteOne();
    if (action === 'percent') return applyPercent();
    if (action === 'sign') return toggleSign();
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (/^[0-9]$/.test(k)) { appendNumber(k); return e.preventDefault(); }
    if (k === '.') { addDot(); return e.preventDefault(); }
    if (k === '+' || k === '-' || k === '*' || k === '/') { appendOperator(k); return e.preventDefault(); }
    if (k === 'Enter' || k === '=') { compute(); return e.preventDefault(); }
    if (k === 'Backspace') { deleteOne(); return e.preventDefault(); }
    if (k === 'Escape') { clearAll(); return e.preventDefault(); }
    if (k === '%') { applyPercent(); return e.preventDefault(); }
  });

  clearAll();
})();
