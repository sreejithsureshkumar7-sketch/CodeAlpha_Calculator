"use strict";

/* CodeAlpha Task 2 — Calculator
   Expressions are evaluated by a small hand-written parser
   (tokenizer + recursive descent). No eval(), no Function(). */

function CalcError(message) {
  this.name = "CalcError";
  this.message = message;
}
CalcError.prototype = Object.create(Error.prototype);

/* ---------- Tokenizer ---------- */
function tokenize(input) {
  var tokens = [];
  var i = 0;
  while (i < input.length) {
    var ch = input[i];
    if (ch === " " || ch === "\t") { i++; continue; }
    if ((ch >= "0" && ch <= "9") || ch === ".") {
      var start = i;
      var dots = 0;
      while (i < input.length && ((input[i] >= "0" && input[i] <= "9") || input[i] === ".")) {
        if (input[i] === ".") dots++;
        i++;
      }
      var text = input.slice(start, i);
      if (dots > 1 || text === ".") throw new CalcError("Invalid number");
      tokens.push({ type: "number", value: parseFloat(text) });
      continue;
    }
    if ("+-*/%()".indexOf(ch) !== -1) {
      tokens.push({ type: ch });
      i++;
      continue;
    }
    throw new CalcError("Invalid character: " + ch);
  }
  return tokens;
}

/* ---------- Parser ----------
   Grammar (lowest to highest precedence):
     expression := term (('+' | '-') term)*
     term       := factor (('*' | '/') factor)*
     factor     := ('+' | '-') factor | postfix
     postfix    := primary ('%')*
     primary    := number | '(' expression ')'
   Percent is a postfix operator: 50% = 0.5, so 200 + 10% = 200.1. */
function evaluateExpression(input) {
  if (typeof input !== "string" || input.trim() === "") {
    throw new CalcError("Nothing to calculate");
  }
  var tokens = tokenize(input);
  var pos = 0;

  function peek() { return tokens[pos]; }
  function consume(type) {
    if (peek() && peek().type === type) { pos++; return true; }
    return false;
  }
  function expect(type) {
    if (!consume(type)) throw new CalcError("Invalid expression");
  }

  function parseExpression() {
    var value = parseTerm();
    while (peek() && (peek().type === "+" || peek().type === "-")) {
      var op = tokens[pos++].type;
      var rhs = parseTerm();
      value = op === "+" ? value + rhs : value - rhs;
    }
    return value;
  }

  function parseTerm() {
    var value = parseFactor();
    while (peek() && (peek().type === "*" || peek().type === "/")) {
      var op = tokens[pos++].type;
      var rhs = parseFactor();
      if (op === "*") {
        value = value * rhs;
      } else {
        if (rhs === 0) throw new CalcError("Can't divide by 0");
        value = value / rhs;
      }
    }
    return value;
  }

  function parseFactor() {
    if (consume("+")) return parseFactor();
    if (consume("-")) return -parseFactor();
    return parsePostfix();
  }

  function parsePostfix() {
    var value = parsePrimary();
    while (consume("%")) value = value / 100;
    return value;
  }

  function parsePrimary() {
    var token = peek();
    if (!token) throw new CalcError("Invalid expression");
    if (token.type === "number") { pos++; return token.value; }
    if (consume("(")) {
      var value = parseExpression();
      expect(")");
      return value;
    }
    throw new CalcError("Invalid expression");
  }

  var result = parseExpression();
  if (pos !== tokens.length) throw new CalcError("Invalid expression");
  if (!isFinite(result)) throw new CalcError("Result is too large");
  return result;
}

/* Round away floating-point noise (0.1 + 0.2) and trim trailing zeros. */
function formatResult(value) {
  if (Object.is(value, -0)) value = 0;
  var rounded = Number(value.toPrecision(12));
  if (Math.abs(rounded) >= 1e15 || (rounded !== 0 && Math.abs(rounded) < 1e-9)) {
    return rounded.toExponential(6).replace(/\.?0+e/, "e");
  }
  return String(rounded);
}

/* Pretty symbols for the display; the stored expression stays ASCII. */
function prettify(expr) {
  return expr.replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    evaluateExpression: evaluateExpression,
    formatResult: formatResult,
    CalcError: CalcError
  };
}

/* ---------- UI ---------- */
if (typeof document !== "undefined") {
  var historyEl = document.getElementById("history");
  var expressionEl = document.getElementById("expression");
  var previewEl = document.getElementById("preview");

  var expression = "";
  var justEvaluated = false;
  var showingError = false;

  function render() {
    expressionEl.textContent = expression === "" ? "0" : prettify(expression);
    expressionEl.classList.toggle("is-error", showingError);
    if (showingError || expression === "" || justEvaluated) {
      previewEl.textContent = "";
      return;
    }
    try {
      var value = evaluateExpression(expression);
      /* Only preview when the expression does something (has an operator) */
      previewEl.textContent = /[+\-*/%]/.test(expression.slice(1))
        ? "= " + formatResult(value)
        : "";
    } catch (err) {
      previewEl.textContent = "";
    }
  }

  function resetIfError() {
    if (showingError) {
      expression = "";
      showingError = false;
      historyEl.innerHTML = "&nbsp;";
    }
  }

  function appendValue(value) {
    resetIfError();
    var isDigit = value >= "0" && value <= "9";
    if (justEvaluated && (isDigit || value === "." || value === "(")) {
      expression = ""; /* start fresh after = */
    }
    justEvaluated = false;

    var last = expression.slice(-1);
    var lastIsOperator = "+-*/".indexOf(last) !== -1;

    if (value === ".") {
      /* One decimal point per number */
      var currentNumber = expression.split(/[+\-*/()%]/).pop();
      if (currentNumber.indexOf(".") !== -1) return;
      if (expression === "" || lastIsOperator || last === "(") expression += "0";
    }
    if ("+-*/".indexOf(value) !== -1) {
      if (expression === "") {
        if (value !== "-") return; /* only a leading minus makes sense */
      } else if (lastIsOperator) {
        if (value === "-" && (last === "*" || last === "/")) {
          /* allow 5*-3 */
        } else {
          expression = expression.slice(0, -1); /* replace previous operator */
        }
      } else if (last === "(" && value !== "-") {
        return;
      }
    }
    if (value === "%" && (expression === "" || lastIsOperator || last === "(")) return;
    if (value === ")" ) {
      var open = (expression.match(/\(/g) || []).length;
      var closed = (expression.match(/\)/g) || []).length;
      if (closed >= open || lastIsOperator || last === "(" || expression === "") return;
    }
    if (isDigit && (last === ")" || last === "%")) expression += "*"; /* 2(3) style */
    if (value === "(" && expression !== "" && !lastIsOperator && last !== "(") {
      expression += "*";
    }
    if (expression.length >= 60) return;
    expression += value;
    render();
  }

  function clearAll() {
    expression = "";
    justEvaluated = false;
    showingError = false;
    historyEl.innerHTML = "&nbsp;";
    render();
  }

  function backspace() {
    resetIfError();
    justEvaluated = false;
    expression = expression.slice(0, -1);
    render();
  }

  function negate() {
    resetIfError();
    if (expression === "") { expression = "-"; render(); return; }
    try {
      var value = evaluateExpression(expression);
      historyEl.textContent = "−(" + prettify(expression) + ")";
      expression = formatResult(-value);
      justEvaluated = true;
      render();
    } catch (err) {
      /* Incomplete expression: toggle a leading minus */
      expression = expression.charAt(0) === "-" ? expression.slice(1) : "-" + expression;
      render();
    }
  }

  function equals() {
    if (expression === "" || showingError) return;
    try {
      var value = evaluateExpression(expression);
      historyEl.textContent = prettify(expression) + " =";
      expression = formatResult(value);
      justEvaluated = true;
      render();
    } catch (err) {
      historyEl.textContent = prettify(expression);
      expression = err.message || "Invalid expression";
      showingError = true;
      justEvaluated = false;
      render();
    }
  }

  document.querySelectorAll(".key").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var action = btn.getAttribute("data-action");
      var value = btn.getAttribute("data-value");
      if (action === "clear") clearAll();
      else if (action === "backspace") backspace();
      else if (action === "negate") negate();
      else if (action === "equals") equals();
      else if (value) appendValue(value);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    var key = event.key;
    var handled = true;
    if ((key >= "0" && key <= "9") || "+-*/%.()".indexOf(key) !== -1) appendValue(key);
    else if (key === "Enter" || key === "=") equals();
    else if (key === "Backspace") backspace();
    else if (key === "Escape" || key === "Delete") clearAll();
    else handled = false;
    if (handled) {
      event.preventDefault();
      flashKey(key);
    }
  });

  function flashKey(key) {
    var selector = null;
    if (key === "Enter" || key === "=") selector = '[data-action="equals"]';
    else if (key === "Backspace") selector = '[data-action="backspace"]';
    else if (key === "Escape" || key === "Delete") selector = '[data-action="clear"]';
    else selector = '[data-value="' + key + '"]';
    var btn = document.querySelector(selector);
    if (!btn) return;
    btn.classList.add("is-pressed");
    setTimeout(function () { btn.classList.remove("is-pressed"); }, 120);
  }

  render();
}
