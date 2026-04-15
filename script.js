 // ---------- DOM ELEMENTS ----------
  const previousTextElement = document.getElementById('previous-operand');
  const currentTextElement = document.getElementById('current-operand');
  const numberButtons = document.querySelectorAll('.number');
  const operatorButtons = document.querySelectorAll('.operator');
  const equalsButton = document.getElementById('equals');
  const clearButton = document.getElementById('all-clear');
  const backspaceButton = document.getElementById('backspace');

  // ---------- STATE ----------
  let currentInput = '0';
  let previousInput = '';
  let currentOperator = null;
  let shouldResetScreen = false;
  let equationHistory = '';

  // helper: button animation (pulse)
  function addButtonAnimation(btnElement) {
    if (!btnElement) return;
    btnElement.classList.add('btn-pulse');
    setTimeout(() => btnElement.classList.remove('btn-pulse'), 120);
  }

  // update display (syncs UI)
  function updateScreen() {
    previousTextElement.textContent = equationHistory;
    
    if (currentOperator !== null && !shouldResetScreen) {
      // show expression while typing second number
      currentTextElement.textContent = previousInput + " " + currentOperator + " " + currentInput;
    } else if (currentOperator !== null && shouldResetScreen && previousInput !== '') {
      // typical after operator pressed, awaiting next number
      currentTextElement.textContent = previousInput + " " + currentOperator;
    } else {
      // no operator active
      currentTextElement.textContent = currentInput;
    }
    
    // extra nuance: if we just calculated, show only currentInput (already done)
    if (currentOperator === null && equationHistory !== '') {
      // after '=', we show result but history stays above
      currentTextElement.textContent = currentInput;
    }
    
    // highlight active operator
    operatorButtons.forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.operator === currentOperator) {
        btn.classList.add('active');
      }
    });
  }
  
  // refined update with full coverage
  function refreshDisplay() {
    previousTextElement.textContent = equationHistory;
    if (currentOperator === null) {
      currentTextElement.textContent = currentInput;
    } else {
      if (shouldResetScreen) {
        currentTextElement.textContent = previousInput + " " + currentOperator;
      } else {
        currentTextElement.textContent = previousInput + " " + currentOperator + " " + currentInput;
      }
    }
    operatorButtons.forEach(btn => {
      if (btn.dataset.operator === currentOperator) btn.classList.add('active');
      else btn.classList.remove('active');
    });
  }
  
  // add number / decimal
  function addNumber(numberStr) {
    if (numberStr === '.' && currentInput.includes('.')) return;
    
    if (currentInput === '0' || shouldResetScreen === true) {
      currentInput = numberStr;
      shouldResetScreen = false;
    } else {
      currentInput = currentInput + numberStr;
    }
    refreshDisplay();
  }
  
  // choose operator
  function chooseOperator(operator) {
    if (currentOperator !== null && !shouldResetScreen) {
      calculateResult();
    }
    if (currentInput === 'Error') {
      clearCalculator();
    }
    previousInput = currentInput;
    currentOperator = operator;
    shouldResetScreen = true;
    equationHistory = '';   // clear previous history on new operation start
    refreshDisplay();
  }
  
  // error animation trigger
  function triggerErrorAnimation() {
    const displayDiv = document.querySelector('.display');
    if (displayDiv) {
      displayDiv.classList.add('error-shake');
      setTimeout(() => displayDiv.classList.remove('error-shake'), 500);
    }
  }
  
  // core calculate
  function calculateResult() {
    if (currentOperator === null || shouldResetScreen === true) return;
    
    let num1 = parseFloat(previousInput);
    let num2 = parseFloat(currentInput);
    
    // division by zero guard
    if (currentOperator === '/' && num2 === 0) {
      currentInput = "Error";
      equationHistory = previousInput + " ÷ 0 = Error";
      currentOperator = null;
      previousInput = '';
      shouldResetScreen = true;
      refreshDisplay();
      triggerErrorAnimation();
      setTimeout(() => {
        if (currentInput === "Error") clearCalculator();
      }, 1200);
      return;
    }
    
    let result;
    switch (currentOperator) {
      case '+': result = num1 + num2; break;
      case '-': result = num1 - num2; break;
      case '*': result = num1 * num2; break;
      case '/': result = num1 / num2; break;
      default: return;
    }
    
    // Build history line
    let opSymbol = currentOperator;
    if (opSymbol === '*') opSymbol = '×';
    if (opSymbol === '/') opSymbol = '÷';
    equationHistory = previousInput + " " + opSymbol + " " + currentInput + " =";
    
    // round to avoid floating noise
    result = Math.round(result * 100000000) / 100000000;
    currentInput = result.toString();
    currentOperator = null;
    previousInput = '';
    shouldResetScreen = true;
    refreshDisplay();
  }
  
  // full reset
  function clearCalculator() {
    currentInput = '0';
    previousInput = '';
    currentOperator = null;
    shouldResetScreen = false;
    equationHistory = '';
    refreshDisplay();
  }
  
  // backspace logic
  function deleteLastCharacter() {
    if (currentInput === 'Error') {
      clearCalculator();
      return;
    }
    if (shouldResetScreen === true && currentOperator !== null) {
      // cancel operator and go back to previous number
      currentOperator = null;
      currentInput = previousInput;
      previousInput = '';
      shouldResetScreen = false;
      equationHistory = '';
      refreshDisplay();
      return;
    }
    // normal deletion
    if (currentInput.length > 1) {
      currentInput = currentInput.slice(0, -1);
      if (currentInput === '') currentInput = '0';
    } else {
      currentInput = '0';
    }
    refreshDisplay();
  }
  
  // ---------- ATTACH EVENT LISTENERS ----------
  numberButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addButtonAnimation(btn);
      addNumber(btn.textContent);
    });
  });
  
  operatorButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addButtonAnimation(btn);
      chooseOperator(btn.dataset.operator);
    });
  });
  
  equalsButton.addEventListener('click', () => {
    addButtonAnimation(equalsButton);
    calculateResult();
  });
  
  clearButton.addEventListener('click', () => {
    addButtonAnimation(clearButton);
    clearCalculator();
  });
  
  backspaceButton.addEventListener('click', () => {
    addButtonAnimation(backspaceButton);
    deleteLastCharacter();
  });
  
  // ----- KEYBOARD SUPPORT (full) -----
  document.addEventListener('keydown', (event) => {
    const key = event.key;
    // numbers & decimal
    if ((key >= '0' && key <= '9') || key === '.') {
      event.preventDefault();
      const anyNumBtn = document.querySelector('.number');
      if (anyNumBtn) addButtonAnimation(anyNumBtn);
      addNumber(key);
    }
    if (key === '=' || key === 'Enter') {
      event.preventDefault();
      addButtonAnimation(equalsButton);
      calculateResult();
    }
    if (key === 'Backspace') {
      event.preventDefault();
      addButtonAnimation(backspaceButton);
      deleteLastCharacter();
    }
    if (key === 'Escape') {
      event.preventDefault();
      addButtonAnimation(clearButton);
      clearCalculator();
    }
    if (key === '+') {
      event.preventDefault();
      const opBtn = Array.from(operatorButtons).find(btn => btn.dataset.operator === '+');
      if (opBtn) addButtonAnimation(opBtn);
      chooseOperator('+');
    }
    if (key === '-') {
      event.preventDefault();
      const opBtn = Array.from(operatorButtons).find(btn => btn.dataset.operator === '-');
      if (opBtn) addButtonAnimation(opBtn);
      chooseOperator('-');
    }
    if (key === '*') {
      event.preventDefault();
      const opBtn = Array.from(operatorButtons).find(btn => btn.dataset.operator === '*');
      if (opBtn) addButtonAnimation(opBtn);
      chooseOperator('*');
    }
    if (key === '/') {
      event.preventDefault();
      const opBtn = Array.from(operatorButtons).find(btn => btn.dataset.operator === '/');
      if (opBtn) addButtonAnimation(opBtn);
      chooseOperator('/');
    }
  });

  clearCalculator();