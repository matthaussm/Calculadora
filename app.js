'use strict';

const display    = document.getElementById('display');
const expression = document.getElementById('expression');

let current  = '0';
let previous = '';
let operator = null;
let justCalc = false;

function updateDisplay(value) {
  display.textContent = value;
  display.className = 'result';
  if (value.length > 12) display.classList.add('xsmall');
  else if (value.length > 9) display.classList.add('small');
}

function appendDigit(digit) {
  if (justCalc) {
    current  = digit;
    previous = '';
    operator = null;
    justCalc = false;
    expression.textContent = '';
    updateDisplay(current);
    return;
  }

  if (digit === '.' && current.includes('.')) return;
  if (current === '0' && digit !== '.') {
    current = digit;
  } else {
    if (current.length >= 15) return;
    current += digit;
  }
  updateDisplay(current);
}

function setOperator(op) {
  if (operator && !justCalc) calculate(true);
  previous = current;
  operator = op;
  justCalc = false;
  current  = '0';

  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  expression.textContent = `${previous} ${symbols[op]}`;
}

function calculate(chaining = false) {
  if (!operator || previous === '') return;

  const a = parseFloat(previous);
  const b = parseFloat(current);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) { showError(); return; }
      result = a / b;
      break;
  }

  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  if (!chaining) {
    expression.textContent = `${previous} ${symbols[operator]} ${current} =`;
  }

  const formatted = parseFloat(result.toPrecision(12)).toString();
  current  = formatted;
  previous = '';
  operator = null;
  justCalc = !chaining;
  updateDisplay(formatted);
}

function clear() {
  current  = '0';
  previous = '';
  operator = null;
  justCalc = false;
  expression.textContent = '';
  updateDisplay('0');
}

function backspace() {
  if (justCalc) { clear(); return; }
  current = current.length > 1 ? current.slice(0, -1) : '0';
  updateDisplay(current);
}

function toggleSign() {
  if (current === '0') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  updateDisplay(current);
}

function showError() {
  display.textContent = 'Erro';
  expression.textContent = 'Divisão por zero';
  current  = '0';
  previous = '';
  operator = null;
  justCalc = false;
}

/* Click handler */
document.querySelector('.buttons').addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const { value, action } = btn.dataset;

  if (action === 'clear')          clear();
  else if (action === 'backspace') backspace();
  else if (action === 'equals')    calculate();
  else if (action === 'sign')      toggleSign();
  else if (value !== undefined) {
    if (['+', '-', '*', '/'].includes(value)) setOperator(value);
    else appendDigit(value);
  }
});

/* Keyboard support */
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') appendDigit(e.key);
  else if (e.key === '.')            appendDigit('.');
  else if (['+', '-', '*', '/'].includes(e.key)) setOperator(e.key);
  else if (e.key === 'Enter' || e.key === '=')   calculate();
  else if (e.key === 'Backspace')    backspace();
  else if (e.key === 'Escape')       clear();
});
