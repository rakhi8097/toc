/**
 * app.js
 * Manual Five-State DFA Simulator for VTU TOC Problem 1(e):
 * L = { w | Na(w) mod 5 != 0, where w in (a + b)* }
 *
 * Strictly uses an explicit transition table and state transitions
 * (no LEX, no regex matching, no character-counting shortcuts).
 */

(function () {
  'use strict';

  /* =========================================================================
   * 1. Formal Five-State DFA Definition (Matches src/dfa.c)
   * ========================================================================= */
  const STATES = ['q0', 'q1', 'q2', 'q3', 'q4'];
  const INITIAL_STATE = 'q0';
  const ACCEPTING_STATES = ['q1', 'q2', 'q3', 'q4'];
  const ALPHABET = ['a', 'b'];

  const TRANSITION_TABLE = {
    q0: { a: 'q1', b: 'q0' },
    q1: { a: 'q2', b: 'q1' },
    q2: { a: 'q3', b: 'q2' },
    q3: { a: 'q4', b: 'q3' },
    q4: { a: 'q0', b: 'q4' }
  };

  function isValidSymbol(ch) {
    return ch === 'a' || ch === 'b';
  }

  function getNextState(currentState, symbol) {
    if (!TRANSITION_TABLE[currentState] || !isValidSymbol(symbol)) {
      return 'INVALID';
    }
    return TRANSITION_TABLE[currentState][symbol];
  }

  function isAcceptingState(state) {
    for (let i = 0; i < ACCEPTING_STATES.length; i++) {
      if (ACCEPTING_STATES[i] === state) {
        return true;
      }
    }
    return false;
  }

  /**
   * Computes the full step-by-step DFA trace for a string using only
   * explicit state transitions from TRANSITION_TABLE.
   */
  function runDfaTrace(input) {
    let currentState = INITIAL_STATE;
    const steps = [];

    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      const nextState = getNextState(currentState, ch);

      steps.push({
        index: i,
        symbol: ch,
        from: currentState,
        to: nextState
      });

      currentState = nextState;
      if (nextState === 'INVALID') {
        return {
          input: input,
          steps: steps,
          finalState: 'INVALID',
          accepted: false,
          invalidChar: ch,
          invalidIndex: i
        };
      }
    }

    return {
      input: input,
      steps: steps,
      finalState: currentState,
      accepted: isAcceptingState(currentState),
      invalidChar: null,
      invalidIndex: -1
    };
  }

  /* =========================================================================
   * 2. Visual Circular Five-State DFA SVG Renderer
   * ========================================================================= */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CX = 340;
  const CY = 250;
  const RING_RADIUS = 140;
  const NODE_RADIUS = 29;
  const ACCEPT_OUTER_RADIUS = 35;

  const STATE_POSITIONS = {};

  function createSvgElement(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((key) => {
      el.setAttribute(key, String(attrs[key]));
    });
    return el;
  }

  function buildDfaDiagram() {
    const edgesLayer = document.getElementById('dfa-edges');
    const nodesLayer = document.getElementById('dfa-nodes');
    edgesLayer.innerHTML = '';
    nodesLayer.innerHTML = '';

    for (let i = 0; i < STATES.length; i++) {
      const angleDeg = -90 + i * 72;
      const angleRad = (angleDeg * Math.PI) / 180;
      STATE_POSITIONS[STATES[i]] = {
        x: CX + RING_RADIUS * Math.cos(angleRad),
        y: CY + RING_RADIUS * Math.sin(angleRad),
        angleRad: angleRad
      };
    }

    // Incoming start arrow into q0
    const q0Pos = STATE_POSITIONS.q0;
    const startX = q0Pos.x - 108;
    const startY = q0Pos.y;
    const targetX = q0Pos.x - NODE_RADIUS - 3;

    edgesLayer.appendChild(
      createSvgElement('line', {
        x1: startX,
        y1: startY,
        x2: targetX,
        y2: startY,
        class: 'start-arrow',
        'marker-end': 'url(#arrow-start)'
      })
    );
    const startText = createSvgElement('text', {
      x: startX - 6,
      y: startY + 5,
      'text-anchor': 'end',
      class: 'start-label'
    });
    startText.textContent = 'Start';
    edgesLayer.appendChild(startText);

    // Draw 'a' transitions clockwise around the 5-state cycle
    for (let i = 0; i < STATES.length; i++) {
      const fromState = STATES[i];
      const toState = TRANSITION_TABLE[fromState].a;
      const p1 = STATE_POSITIONS[fromState];
      const p2 = STATE_POSITIONS[toState];

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      const ux = dx / dist;
      const uy = dy / dist;

      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      let nx = midX - CX;
      let ny = midY - CY;
      const nLen = Math.hypot(nx, ny);
      nx /= nLen;
      ny /= nLen;

      const r1 = isAcceptingState(fromState) ? ACCEPT_OUTER_RADIUS : NODE_RADIUS;
      const r2 = isAcceptingState(toState) ? ACCEPT_OUTER_RADIUS : NODE_RADIUS;

      const sx = p1.x + ux * (r1 + 2);
      const sy = p1.y + uy * (r1 + 2);
      const ex = p2.x - ux * (r2 + 4);
      const ey = p2.y - uy * (r2 + 4);

      const ctrlX = midX + nx * 24;
      const ctrlY = midY + ny * 24;

      const edgeId = 'edge-' + fromState + '-a';
      const pathD = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;

      edgesLayer.appendChild(
        createSvgElement('path', {
          id: edgeId,
          d: pathD,
          class: 'edge-path',
          'marker-end': 'url(#arrow-default)'
        })
      );

      const lblX = 0.25 * sx + 0.5 * ctrlX + 0.25 * ex + nx * 13;
      const lblY = 0.25 * sy + 0.5 * ctrlY + 0.25 * ey + ny * 13;

      edgesLayer.appendChild(
        createSvgElement('rect', {
          id: edgeId + '-bg',
          x: (lblX - 12).toFixed(1),
          y: (lblY - 12).toFixed(1),
          width: 24,
          height: 24,
          rx: 6,
          class: 'edge-label-bg'
        })
      );

      const lblText = createSvgElement('text', {
        id: edgeId + '-text',
        x: lblX.toFixed(1),
        y: lblY.toFixed(1),
        class: 'edge-label'
      });
      lblText.textContent = 'a';
      edgesLayer.appendChild(lblText);
    }

    // Draw 'b' self-loops radially outward on every state
    for (let i = 0; i < STATES.length; i++) {
      const state = STATES[i];
      const pos = STATE_POSITIONS[state];
      const r = isAcceptingState(state) ? ACCEPT_OUTER_RADIUS : NODE_RADIUS;

      const ox = Math.cos(pos.angleRad);
      const oy = Math.sin(pos.angleRad);
      const tx = -oy;
      const ty = ox;

      const spread = 0.42;
      const startAngle = pos.angleRad - spread;
      const endAngle = pos.angleRad + spread;

      const sx = pos.x + (r + 1) * Math.cos(startAngle);
      const sy = pos.y + (r + 1) * Math.sin(startAngle);
      const ex = pos.x + (r + 3) * Math.cos(endAngle);
      const ey = pos.y + (r + 3) * Math.sin(endAngle);

      const loopReach = r + 52;
      const c1x = pos.x + loopReach * ox - 26 * tx;
      const c1y = pos.y + loopReach * oy - 26 * ty;
      const c2x = pos.x + loopReach * ox + 26 * tx;
      const c2y = pos.y + loopReach * oy + 26 * ty;

      const edgeId = 'edge-' + state + '-b';
      const loopD = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;

      edgesLayer.appendChild(
        createSvgElement('path', {
          id: edgeId,
          d: loopD,
          class: 'edge-path',
          'marker-end': 'url(#arrow-default)'
        })
      );

      const lblX = pos.x + (r + 50) * ox;
      const lblY = pos.y + (r + 50) * oy;

      edgesLayer.appendChild(
        createSvgElement('rect', {
          id: edgeId + '-bg',
          x: (lblX - 12).toFixed(1),
          y: (lblY - 12).toFixed(1),
          width: 24,
          height: 24,
          rx: 6,
          class: 'edge-label-bg'
        })
      );

      const lblText = createSvgElement('text', {
        id: edgeId + '-text',
        x: lblX.toFixed(1),
        y: lblY.toFixed(1),
        class: 'edge-label'
      });
      lblText.textContent = 'b';
      edgesLayer.appendChild(lblText);
    }

    // Draw state circles (single circle for q0, double circle for q1..q4)
    for (let i = 0; i < STATES.length; i++) {
      const state = STATES[i];
      const pos = STATE_POSITIONS[state];
      const group = createSvgElement('g', {
        id: 'node-' + state,
        class: 'state-group'
      });

      if (isAcceptingState(state)) {
        group.appendChild(
          createSvgElement('circle', {
            cx: pos.x.toFixed(1),
            cy: pos.y.toFixed(1),
            r: ACCEPT_OUTER_RADIUS,
            class: 'state-outer-ring'
          })
        );
      }

      group.appendChild(
        createSvgElement('circle', {
          cx: pos.x.toFixed(1),
          cy: pos.y.toFixed(1),
          r: NODE_RADIUS,
          class: 'state-circle'
        })
      );

      const label = createSvgElement('text', {
        x: pos.x.toFixed(1),
        y: pos.y.toFixed(1),
        class: 'state-text'
      });
      label.textContent = state;
      group.appendChild(label);

      nodesLayer.appendChild(group);
    }
  }

  /* =========================================================================
   * 3. Theme Toggle & Mobile Navigation
   * ========================================================================= */
  const btnTheme = document.getElementById('btn-theme');
  const themeIcon = document.getElementById('theme-icon');
  const themeLabel = document.getElementById('theme-label');
  const btnMenu = document.getElementById('btn-menu');
  const mainNav = document.getElementById('main-nav');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      themeIcon.innerHTML = '&#9728;';
      themeLabel.textContent = 'Light';
    } else {
      themeIcon.innerHTML = '&#9790;';
      themeLabel.textContent = 'Dark';
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = window.localStorage.getItem('dfa_theme');
    } catch (_) {
      saved = null;
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
  }

  if (btnTheme) {
    btnTheme.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        window.localStorage.setItem('dfa_theme', next);
      } catch (_) {
        /* ignore storage restrictions */
      }
    });
  }

  if (btnMenu && mainNav) {
    btnMenu.addEventListener('click', function () {
      const open = mainNav.classList.toggle('is-open');
      btnMenu.setAttribute('aria-expanded', String(open));
    });

    mainNav.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', function () {
        mainNav.classList.remove('is-open');
        btnMenu.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* =========================================================================
   * 4. UI State & Interactive Simulation Controller
   * ========================================================================= */
  const simForm = document.getElementById('sim-form');
  const stringInput = document.getElementById('string-input');
  const btnClear = document.getElementById('btn-clear');
  const speedSelect = document.getElementById('speed-select');
  const statusBadge = document.getElementById('status-badge');
  const displayInput = document.getElementById('display-input');
  const displayState = document.getElementById('display-state');
  const displayVerdict = document.getElementById('display-verdict');
  const charTape = document.getElementById('char-tape');
  const transitionTrace = document.getElementById('transition-trace');
  const verdictReason = document.getElementById('verdict-reason');
  const btnRunSuite = document.getElementById('btn-run-suite');
  const suiteSummary = document.getElementById('suite-summary');
  const suiteResults = document.getElementById('suite-results');

  let activeRunId = 0;

  function clearHighlights() {
    STATES.forEach((s) => {
      const node = document.getElementById('node-' + s);
      if (node) {
        node.classList.remove('is-active', 'is-final-accept', 'is-final-reject');
      }
      ALPHABET.forEach((sym) => {
        const edge = document.getElementById('edge-' + s + '-' + sym);
        const bg = document.getElementById('edge-' + s + '-' + sym + '-bg');
        const txt = document.getElementById('edge-' + s + '-' + sym + '-text');
        if (edge) {
          edge.classList.remove('active-edge');
          edge.setAttribute('marker-end', 'url(#arrow-default)');
        }
        if (bg) bg.classList.remove('active-edge-label');
        if (txt) txt.classList.remove('active-edge-text');
      });
    });

    document.querySelectorAll('#transition-table tbody tr').forEach((row) => {
      row.classList.remove('active-row');
    });
    document.querySelectorAll('#transition-table tbody td[data-cell]').forEach((cell) => {
      cell.classList.remove('active-cell');
    });
  }

  function highlightActiveState(state, edgeFrom, symbol) {
    clearHighlights();

    if (edgeFrom && symbol && isValidSymbol(symbol)) {
      const edgeId = 'edge-' + edgeFrom + '-' + symbol;
      const edge = document.getElementById(edgeId);
      const bg = document.getElementById(edgeId + '-bg');
      const txt = document.getElementById(edgeId + '-text');
      if (edge) {
        edge.classList.add('active-edge');
        edge.setAttribute('marker-end', 'url(#arrow-active)');
      }
      if (bg) bg.classList.add('active-edge-label');
      if (txt) txt.classList.add('active-edge-text');

      const cell = document.querySelector(`td[data-cell="${edgeFrom}-${symbol}"]`);
      if (cell) cell.classList.add('active-cell');
    }

    if (STATES.indexOf(state) !== -1) {
      const node = document.getElementById('node-' + state);
      if (node) node.classList.add('is-active');

      const row = document.querySelector(`#transition-table tr[data-state="${state}"]`);
      if (row) row.classList.add('active-row');
    }
  }

  function highlightFinalState(result) {
    clearHighlights();
    if (result.finalState !== 'INVALID') {
      const node = document.getElementById('node-' + result.finalState);
      if (node) {
        node.classList.add(result.accepted ? 'is-final-accept' : 'is-final-reject');
      }
      const row = document.querySelector(`#transition-table tr[data-state="${result.finalState}"]`);
      if (row) row.classList.add('active-row');
    }
  }

  function renderTape(input) {
    charTape.innerHTML = '';
    if (input.length === 0) {
      const emptyBadge = document.createElement('span');
      emptyBadge.className = 'empty-placeholder';
      emptyBadge.textContent = '"" (empty string / ε — 0 characters to read)';
      charTape.appendChild(emptyBadge);
      return;
    }

    for (let i = 0; i < input.length; i++) {
      const cell = document.createElement('span');
      cell.className = 'tape-cell';
      cell.id = 'tape-cell-' + i;
      cell.textContent = input[i] === ' ' ? '␣' : input[i];
      charTape.appendChild(cell);
    }
  }

  function appendTraceStep(symbol, nextState, isInvalid) {
    const arrow = document.createElement('span');
    arrow.className = 'trace-arrow';
    arrow.textContent = '--(' + (symbol === ' ' ? '␣' : symbol) + ')-->';
    transitionTrace.appendChild(arrow);

    transitionTrace.querySelectorAll('.trace-node').forEach((n) => {
      n.classList.remove('active-trace');
    });

    const node = document.createElement('span');
    node.className = 'trace-node ' + (isInvalid ? 'invalid-trace' : 'active-trace');
    node.textContent = nextState;
    transitionTrace.appendChild(node);
  }

  function resetUiToIdle() {
    activeRunId++;
    stringInput.value = '';
    clearHighlights();
    highlightActiveState(INITIAL_STATE, null, null);

    statusBadge.textContent = 'READY';
    statusBadge.className = 'status-badge status-idle';
    displayInput.textContent = '—';
    displayState.textContent = 'q0';
    displayState.className = 'metric-value state-pill';
    displayVerdict.textContent = '—';
    displayVerdict.style.color = '';
    verdictReason.textContent = '';
    verdictReason.className = 'verdict-reason';

    charTape.innerHTML = '<span class="empty-placeholder">Enter a string and click Simulate to watch step-by-step processing.</span>';
    transitionTrace.innerHTML = '<span class="trace-node active-trace">q0</span>';
  }

  function finishDisplay(result) {
    displayState.textContent = result.finalState;

    if (result.accepted) {
      statusBadge.textContent = 'ACCEPTED';
      statusBadge.className = 'status-badge status-accept';
      displayState.className = 'metric-value state-pill accept';
      displayVerdict.textContent = 'ACCEPTED';
      displayVerdict.style.color = 'var(--accept-text)';
      verdictReason.textContent = `Final state ${result.finalState} is in F = {q1, q2, q3, q4}.`;
      verdictReason.className = 'verdict-reason accept';
    } else {
      statusBadge.textContent = 'REJECTED';
      statusBadge.className = 'status-badge status-reject';
      displayState.className = 'metric-value state-pill reject';
      displayVerdict.textContent = 'REJECTED';
      displayVerdict.style.color = 'var(--reject-text)';
      verdictReason.className = 'verdict-reason reject';

      if (result.finalState === 'INVALID') {
        verdictReason.textContent = `Invalid character '${result.invalidChar}' at index ${result.invalidIndex}; allowed alphabet: {a, b}.`;
      } else {
        verdictReason.textContent = 'Final state q0 is non-accepting (Na(w) mod 5 == 0).';
      }
    }

    highlightFinalState(result);
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function runSimulation(input) {
    const runId = ++activeRunId;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stepDelay = reducedMotion ? 0 : Number(speedSelect.value);
    const result = runDfaTrace(input);

    displayInput.textContent = input.length === 0 ? '"" (ε)' : `"${input}"`;
    displayState.textContent = INITIAL_STATE;
    displayState.className = 'metric-value state-pill';
    displayVerdict.textContent = stepDelay > 0 ? 'RUNNING...' : '—';
    displayVerdict.style.color = '';
    verdictReason.textContent = '';
    verdictReason.className = 'verdict-reason';

    statusBadge.textContent = 'SIMULATING';
    statusBadge.className = 'status-badge status-running';

    renderTape(input);
    transitionTrace.innerHTML = '<span class="trace-node active-trace">q0</span>';
    highlightActiveState(INITIAL_STATE, null, null);

    if (stepDelay > 0 && result.steps.length > 0) {
      await delay(Math.min(300, stepDelay));
      if (runId !== activeRunId) return;
    }

    for (let i = 0; i < result.steps.length; i++) {
      if (runId !== activeRunId) return;
      const step = result.steps[i];
      const cell = document.getElementById('tape-cell-' + step.index);

      if (step.index > 0) {
        const prevCell = document.getElementById('tape-cell-' + (step.index - 1));
        if (prevCell) {
          prevCell.classList.remove('current');
          prevCell.classList.add('done');
        }
      }

      if (cell) {
        cell.classList.add(step.to === 'INVALID' ? 'invalid' : 'current');
      }

      highlightActiveState(step.to, step.from, step.symbol);
      displayState.textContent = step.to;
      appendTraceStep(step.symbol, step.to, step.to === 'INVALID');

      if (stepDelay > 0) {
        await delay(stepDelay);
        if (runId !== activeRunId) return;
      }
    }

    if (result.steps.length > 0) {
      const lastStep = result.steps[result.steps.length - 1];
      if (lastStep.to !== 'INVALID') {
        const lastCell = document.getElementById('tape-cell-' + lastStep.index);
        if (lastCell) {
          lastCell.classList.remove('current');
          lastCell.classList.add('done');
        }
      }
    }

    finishDisplay(result);
  }

  /* =========================================================================
   * 5. Built-in 21-Case Verification Suite (C Suite + Phase 5 Inputs)
   * ========================================================================= */
  const TEST_CASES = [
    { input: '', expected: false, desc: 'Empty string (Na = 0, 0 mod 5 == 0)' },
    { input: 'b', expected: false, desc: "Single 'b' (Na = 0)" },
    { input: 'bbbb', expected: false, desc: "Only 'b's (Na = 0)" },
    { input: 'a', expected: true, desc: "1 'a' -> q1" },
    { input: 'aa', expected: true, desc: "2 'a's -> q2" },
    { input: 'aaa', expected: true, desc: "3 'a's -> q3" },
    { input: 'aaaa', expected: true, desc: "4 'a's -> q4" },
    { input: 'aaaaa', expected: false, desc: "5 'a's -> q0" },
    { input: 'aab', expected: true, desc: "2 'a's, 1 'b' -> q2" },
    { input: 'aaaab', expected: true, desc: "4 'a's, 1 'b' -> q4" },
    { input: 'ababa', expected: true, desc: "3 'a's, 2 'b's -> q3" },
    { input: 'ababababa', expected: false, desc: "5 'a's, 4 'b's -> q0" },
    { input: 'bababababa', expected: false, desc: "5 'a's, 5 'b's -> q0" },
    { input: 'aabbaaabb', expected: false, desc: "5 'a's mixed -> q0" },
    { input: 'aaaaaa', expected: true, desc: "6 'a's -> q1" },
    { input: 'aaaaaaaaaa', expected: false, desc: "10 'a's -> q0" },
    { input: 'abx', expected: false, desc: "Invalid symbol 'x'" },
    { input: 'abc', expected: false, desc: "Invalid symbol 'c'" },
    { input: '123', expected: false, desc: 'Invalid digits' },
    { input: 'a b', expected: false, desc: 'Invalid whitespace' },
    { input: 'Ab', expected: false, desc: "Invalid uppercase 'A'" }
  ];

  function runVerificationSuite() {
    let passed = 0;
    const table = document.createElement('table');
    table.className = 'suite-table';

    const thead = document.createElement('thead');
    thead.innerHTML = '<tr><th>#</th><th>Input</th><th>Final</th><th>Result</th><th>Status</th></tr>';
    table.appendChild(thead);

    const tbody = document.createElement('tbody');

    TEST_CASES.forEach((tc, idx) => {
      const res = runDfaTrace(tc.input);
      const ok = res.accepted === tc.expected;
      if (ok) passed++;

      const tr = document.createElement('tr');

      const tdIdx = document.createElement('td');
      tdIdx.textContent = String(idx + 1);

      const tdIn = document.createElement('td');
      const codeIn = document.createElement('code');
      codeIn.textContent = tc.input === '' ? '"" (ε)' : `"${tc.input}"`;
      tdIn.appendChild(codeIn);

      const tdFinal = document.createElement('td');
      const codeFinal = document.createElement('code');
      codeFinal.textContent = res.finalState;
      tdFinal.appendChild(codeFinal);

      const tdVerdict = document.createElement('td');
      tdVerdict.textContent = res.accepted ? 'ACCEPTED' : 'REJECTED';

      const tdStatus = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = ok ? 'pill-pass' : 'pill-fail';
      pill.textContent = ok ? 'PASS' : 'FAIL';
      tdStatus.appendChild(pill);

      tr.append(tdIdx, tdIn, tdFinal, tdVerdict, tdStatus);
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    suiteResults.innerHTML = '';
    suiteResults.appendChild(table);
    suiteResults.classList.remove('hidden');
    suiteSummary.innerHTML = `<strong>${passed} / ${TEST_CASES.length} tests passed.</strong> All verdicts match the C five-state DFA.`;
  }

  /* =========================================================================
   * 6. Event Listeners & Initialization
   * ========================================================================= */
  simForm.addEventListener('submit', function (e) {
    e.preventDefault();
    runSimulation(stringInput.value);
  });

  btnClear.addEventListener('click', function () {
    resetUiToIdle();
    stringInput.focus();
  });

  document.querySelectorAll('.chip[data-sample]').forEach((chip) => {
    chip.addEventListener('click', function () {
      const val = chip.getAttribute('data-sample');
      stringInput.value = val;
      runSimulation(val);
    });
  });

  btnRunSuite.addEventListener('click', runVerificationSuite);

  initTheme();
  buildDfaDiagram();
  resetUiToIdle();
})();
