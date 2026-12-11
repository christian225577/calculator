// ---- State ----
let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;

// ---- DOM ----
const currentEl = document.getElementById('current');
const historyEl = document.getElementById('history');
const displayEl = document.querySelector('.display');

// ---- Helpers ----
function updateDisplay() {
  currentEl.textContent = currentInput;
  historyEl.textContent =
    previousInput && operator
      ? `${previousInput} ${prettyOp(operator)}`
      : '';
}

function prettyOp(op) {
  return { '/': '÷', '*': '×', '-': '−', '+': '+' }[op] || op;
}

function showError(msg) {
  displayEl.classList.add('error');
  currentEl.textContent = msg;
  // reset state
  currentInput = '0';
  previousInput = '';
  operator = null;
  shouldResetDisplay = true;
}

function clearError() {
  displayEl.classList.remove('error');
}

// ---- Core Functions ----
function appendNumber(num) {
  clearError();

  if (shouldResetDisplay) {
    currentInput = num === '.' ? '0.' : num;
    shouldResetDisplay = false;
    updateDisplay();
    return;
  }

  // Prevent multiple decimals
  if (num === '.' && currentInput.includes('.')) return;

  // Replace leading zero (unless typing a decimal)
  if (currentInput === '0' && num !== '.') {
    currentInput = num;
  } else {
    currentInput += num;
  }

  updateDisplay();
}

function chooseOperator(op) {
  clearError();

  // If user just pressed equals, start fresh from result
  if (shouldResetDisplay) {
    shouldResetDisplay = false;
  }

  // If there's a pending operation, calculate it first (chaining)
  if (previousInput && operator && !shouldResetDisplay) {
    calculate(true);
  }

  previousInput = currentInput;
  operator = op;
  shouldResetDisplay = true;
  updateDisplay();
}

function calculate(isChaining = false) {
  clearError();

  if (!previousInput || !operator) return;

  const a = parseFloat(previousInput);
  const b = parseFloat(currentInput);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) {
        showError('Cannot divide by 0');
        return;
      }
      result = a / b;
      break;
    default: return;
  }

  // Guard against invalid results
  if (!isFinite(result)) {
    showError('Error');
    return;
  }

  // Round floating point noise (e.g., 0.1 + 0.2)
  result = Math.round(result * 1e10) / 1e10;

  currentInput = String(result);
  previousInput = '';
  operator = null;

  if (!isChaining) {
    shouldResetDisplay = true;
    historyEl.textContent = '';
  }

  updateDisplay();
}

function clearDisplay() {
  clearError();
  currentInput = '0';
  previousInput = '';
  operator = null;
  shouldResetDisplay = false;
  updateDisplay();
}

function deleteNumber() {
  clearError();

  if (shouldResetDisplay) {
    // Treat delete after result as clearing
    clearDisplay();
    return;
  }

  if (currentInput.length <= 1) {
    currentInput = '0';
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay();
}

function handlePercentage() {
  clearError();

  const value = parseFloat(currentInput);
  if (isNaN(value)) return;

  // If a pending operation exists, take % of the previous operand
  let result;
  if (previousInput && operator) {
    result = (parseFloat(previousInput) * value) / 100;
  } else {
    result = value / 100;
  }

  result = Math.round(result * 1e10) / 1e10;
  currentInput = String(result);
  shouldResetDisplay = false;
  updateDisplay();
}

// ---- Event Wiring ----
document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.dataset.num !== undefined) {
    appendNumber(btn.dataset.num);
  } else if (btn.dataset.op) {
    chooseOperator(btn.dataset.op);
  } else if (btn.dataset.action) {
    switch (btn.dataset.action) {
      case 'clear': clearDisplay(); break;
      case 'delete': deleteNumber(); break;
      case 'percent': handlePercentage(); break;
      case 'equals': calculate(); break;
    }
  }
});

// ---- Keyboard Support (bonus) ----
window.addEventListener('keydown', (e) => {
  const key = e.key;
  if (/^[0-9]$/.test(key)) appendNumber(key);
  else if (key === '.') appendNumber('.');
  else if (['+', '-', '*', '/'].includes(key)) chooseOperator(key);
  else if (key === 'Enter' || key === '=') { e.preventDefault(); calculate(); }
  else if (key === 'Backspace') deleteNumber();
  else if (key === 'Escape') clearDisplay();
  else if (key === '%') handlePercentage();
});

// ---- Init ----
updateDisplay();
  