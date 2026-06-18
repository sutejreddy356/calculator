const display = document.querySelector("#display");
const displayPanel = document.querySelector(".display");
const buttons = document.querySelectorAll(".btn");

let expression = "";
let shouldResetDisplay = false;

const operators = ["+", "-", "*", "/"];

// Convert programming operators into friendlier symbols for the screen.
function formatForDisplay(value) {
  return value
    .replaceAll("*", "×")
    .replaceAll("/", "÷")
    .replaceAll("-", "−");
}

function updateDisplay(value = expression) {
  display.textContent = value ? formatForDisplay(value) : "0";
}

function animateDisplay(type) {
  if (!displayPanel) {
    return;
  }

  displayPanel.classList.remove("is-result", "is-error");

  // Restart the animation when the same action happens twice in a row.
  window.setTimeout(() => {
    displayPanel.classList.add(type);
  }, 10);
}

function isOperator(value) {
  return operators.includes(value);
}

function endsWithOperator(value) {
  return isOperator(value.slice(-1));
}

function clearCalculator() {
  expression = "";
  shouldResetDisplay = false;
  updateDisplay();
}

function addValue(value) {
  if (shouldResetDisplay && !isOperator(value)) {
    expression = "";
    shouldResetDisplay = false;
  }

  if (isOperator(value)) {
    addOperator(value);
    return;
  }

  expression += value;
  updateDisplay();
}

function addOperator(operator) {
  shouldResetDisplay = false;

  // Allow a leading minus sign for negative numbers.
  if (!expression) {
    if (operator === "-") {
      expression = "-";
      updateDisplay();
    }
    return;
  }

  if (expression === "-") {
    return;
  }

  // Replace the previous operator instead of creating invalid sequences.
  if (endsWithOperator(expression)) {
    expression = expression.slice(0, -1) + operator;
  } else {
    expression += operator;
  }

  updateDisplay();
}

function calculateResult() {
  if (!expression || expression === "-" || endsWithOperator(expression)) {
    showError();
    return;
  }

  try {
    const result = solveExpression(expression);

    if (!Number.isFinite(result)) {
      showError();
      return;
    }

    expression = Number.isInteger(result) ? String(result) : String(Number(result.toFixed(8)));
    shouldResetDisplay = true;
    updateDisplay();
    animateDisplay("is-result");
  } catch {
    showError();
  }
}

function solveExpression(value) {
  const numbers = value.split(/[+\-*/]/).map(Number);
  const signs = value.match(/[+\-*/]/g) || [];

  // A leading minus sign belongs to the first number instead of acting as an operator.
  if (value.startsWith("-")) {
    numbers.splice(0, 2, -numbers[1]);
    signs.shift();
  }

  // Multiplication and division are handled first.
  for (let index = 0; index < signs.length; index += 1) {
    if (signs[index] === "*" || signs[index] === "/") {
      const left = numbers[index];
      const right = numbers[index + 1];
      const result = signs[index] === "*" ? left * right : left / right;

      numbers.splice(index, 2, result);
      signs.splice(index, 1);
      index -= 1;
    }
  }

  // Addition and subtraction are handled after higher-priority operators.
  return signs.reduce((total, sign, index) => {
    return sign === "+" ? total + numbers[index + 1] : total - numbers[index + 1];
  }, numbers[0]);
}

function showError() {
  display.textContent = "Error";
  expression = "";
  shouldResetDisplay = true;
  animateDisplay("is-error");
}

function flashButton(button) {
  if (!button) {
    return;
  }

  button.classList.add("is-active");
  window.setTimeout(() => button.classList.remove("is-active"), 420);
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    const action = button.dataset.action;

    flashButton(button);

    if (action === "clear") {
      clearCalculator();
    } else if (action === "calculate") {
      calculateResult();
    } else if (value) {
      addValue(value);
    }
  });
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    addValue(key);
  } else if (["+", "-", "*", "/"].includes(key)) {
    addValue(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculateResult();
  } else if (key === "Backspace" || key.toLowerCase() === "c" || key === "Escape") {
    clearCalculator();
  } else {
    return;
  }

  const matchingButton = document.querySelector(`[data-value="${CSS.escape(key)}"]`);
  if (matchingButton) {
    flashButton(matchingButton);
  }

  if (key === "Enter" || key === "=") {
    flashButton(document.querySelector('[data-action="calculate"]'));
  }
});
