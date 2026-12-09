# DFA Simulator Web GUI — VTU Problem 1(e)

Responsive, production-ready web frontend for the **Five-State DFA Simulator** recognizing:

$$L = \{ w \mid N_a(w) \bmod 5 \neq 0,\; w \in (a + b)^* \}$$

Built with pure HTML5, CSS3, and vanilla ES6 JavaScript using an explicit transition table (no LEX, no FLEX, no regex shortcuts, and zero external runtime dependencies).

---

## Features

- **Manual 5-State Transition Table:** Exact parity with `src/dfa.c` (`q0`–`q4`, `q0` non-final, `q1`–`q4` accepting).
- **Interactive Animated Diagram:** Circular 5-state SVG diagram with single circle for `q0`, incoming `Start` arrow, double circles for `q1`–`q4`, clockwise `'a'` cycle, and `'b'` self-loops.
- **Step-by-Step Trace & Tape:** Highlights each character read, active transition edge, active table row/cell, final state, and `ACCEPTED` / `REJECTED` verdict.
- **Responsive Mobile & Desktop UI:** Adaptive layout for `1920px`, `1366px`, `768px`, `390px`, and `360px` viewports with collapsible mobile navigation and Light/Dark theme toggle.
- **Built-in 21-Case Verification Suite:** Validates empty string, valid accepted/rejected strings, and invalid symbols.

---

## Local Build & Verification

From inside `dfa_web_gui/`:

```bash
npm run build
npm test
```

- `npm run build` copies `index.html`, `styles.css`, `app.js`, and `favicon.svg` into `dist/` and checks syntax.
- `npm test` verifies there are no local file/localhost references in `dist/` and executes all 21 suite tests plus all 13 Phase 5 interactive cases.

---

## Deploying to Vercel (From GitHub)

1. Push the repository to GitHub (keeping `dfa_web_gui` as the frontend folder).
2. Sign in to [Vercel](https://vercel.com/) with your GitHub account.
3. Click **Add New... → Project** and import your GitHub repository.
4. Set **Root Directory** to `dfa_web_gui`.
5. Keep the settings (also preconfigured in `vercel.json`):
   - **Framework Preset:** `Other`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
6. Click **Deploy**.
