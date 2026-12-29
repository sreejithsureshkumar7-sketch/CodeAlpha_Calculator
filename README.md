# CodeAlpha_Calculator

**Task 2 — Calculator** for the CodeAlpha Frontend Development Internship.

- **Intern:** Sreejith S
- **Student ID:** CA/DF1/554222
- **Domain:** Frontend Development
- **Batch:** 15 December 2026 – 15 January 2027

## What it does

- All four arithmetic operations: addition, subtraction, multiplication, division
- Real-time result preview while typing, plus a history line showing the last calculation
- Clear (C), backspace, percent, decimal point, brackets and a ± sign toggle
- Correct operator precedence: `2 + 3 × 4 = 14`, and brackets work: `(2 + 3) × 4 = 20`
- Full keyboard support: digits and operators, `Enter` for equals, `Backspace` to delete, `Esc` to clear
- Friendly error handling: dividing by zero shows "Can't divide by 0" and invalid input shows a clear message instead of `NaN` or a crash
- Responsive layout; every key is a large touch target on mobile

## How it works

Expressions are evaluated by a small hand-written parser (tokenizer + recursive descent) in `script.js`. There is **no `eval()` and no `Function()`**, so nothing typed into the calculator can run as code. Percent is a postfix operator: `50% = 0.5`.

## Tech used

Plain HTML, CSS and JavaScript — no frameworks, no build step. Works offline too — the web fonts simply fall back to Georgia/system fonts.

## How to run

Open `index.html` in any browser.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Display and keypad layout |
| `style.css` | Calculator body, keys, responsive rules |
| `script.js` | Expression parser, display logic, keyboard support |

## Design

Warm Editorial style: cream `#FAF6ED` ground, sand `#EDE3D0` surfaces, deep forest green `#1C3A2E` primary, terracotta `#C96F4A` accent (darkened `#A84E2B` for small text and filled buttons, for WCAG AA contrast), ink `#22201C` text. Fraunces serif display headings with an italic terracotta accent, Inter for body text — both from Google Fonts, with Georgia/system fallbacks so the page still looks right offline. Flat design: 1px borders, pill buttons, no gradients or glow.

## What I learned

How operator precedence really works by writing a parser instead of relying on `eval()`; cleaning up floating-point results (`0.1 + 0.2` shows `0.3`); and designing input rules so invalid expressions are hard to type in the first place.
