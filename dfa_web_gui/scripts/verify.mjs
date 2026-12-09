import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

// 1. Verify production assets in dist/ have no local paths or localhost references
const requiredFiles = ['index.html', 'styles.css', 'app.js', 'favicon.svg'];
for (const file of requiredFiles) {
  const fullPath = path.join(distDir, file);
  if (!fs.existsSync(fullPath)) {
    console.error(`FAIL: Missing ${file} in dist/. Run "npm run build" first.`);
    process.exit(1);
  }
  const content = fs.readFileSync(fullPath, 'utf8');
  if (/C:\\|file:\/\/|localhost|127\.0\.0\.1/i.test(content)) {
    console.error(`FAIL: Local path or localhost reference found in dist/${file}`);
    process.exit(1);
  }
}

// 2. Run app.js in a minimal DOM mock and verify all test cases
const elements = {};
const makeEl = (tag) => ({
  tag,
  attrs: {},
  children: [],
  style: {},
  classList: {
    _s: new Set(),
    add(...a) { a.forEach((x) => this._s.add(x)); },
    remove(...a) { a.forEach((x) => this._s.delete(x)); },
    toggle(x) { if (this._s.has(x)) { this._s.delete(x); return false; } this._s.add(x); return true; },
    contains(x) { return this._s.has(x); }
  },
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'id') elements[v] = this; },
  getAttribute(k) { return this.attrs[k] ?? null; },
  appendChild(c) { this.children.push(c); return c; },
  append(...items) { items.forEach((c) => this.children.push(c)); },
  addEventListener(ev, fn) { this._on = this._on || {}; this._on[ev] = fn; },
  querySelectorAll() { return []; },
  querySelector() { return null; },
  focus() {},
  set innerHTML(v) { this._html = v; if (v === '') this.children = []; },
  get innerHTML() { return this._html || ''; }
});

global.window = {
  localStorage: { getItem: () => null, setItem: () => {} },
  matchMedia: () => ({ matches: false })
};
global.document = {
  documentElement: makeEl('html'),
  getElementById(id) { if (!elements[id]) elements[id] = makeEl('div'); return elements[id]; },
  createElementNS(_ns, tag) { return makeEl(tag); },
  createElement(tag) { return makeEl(tag); },
  querySelectorAll() { return []; },
  querySelector() { return null; }
};

elements['speed-select'] = Object.assign(makeEl('select'), { value: '0' });
elements['string-input'] = Object.assign(makeEl('input'), { value: '' });

const appCode = fs.readFileSync(path.join(distDir, 'app.js'), 'utf8');
new Function(appCode)();

// Trigger built-in 21-case verification suite
elements['btn-run-suite']._on.click();
const suiteText = elements['suite-summary'].innerHTML.replace(/<[^>]+>/g, '');
console.log('Built-in Suite:', suiteText);
if (!suiteText.includes('21 / 21 tests passed')) {
  console.error('FAIL: Not all built-in suite tests passed.');
  process.exit(1);
}

// Verify Phase 5 interactive simulation inputs explicitly
const phase5Cases = [
  { input: 'a', expected: 'ACCEPTED', state: 'q1' },
  { input: 'aa', expected: 'ACCEPTED', state: 'q2' },
  { input: 'aaa', expected: 'ACCEPTED', state: 'q3' },
  { input: 'aaaa', expected: 'ACCEPTED', state: 'q4' },
  { input: 'aaaaa', expected: 'REJECTED', state: 'q0' },
  { input: 'aab', expected: 'ACCEPTED', state: 'q2' },
  { input: 'aaaab', expected: 'ACCEPTED', state: 'q4' },
  { input: 'aaaaaa', expected: 'ACCEPTED', state: 'q1' },
  { input: 'bbbb', expected: 'REJECTED', state: 'q0' },
  { input: 'ababababa', expected: 'REJECTED', state: 'q0' },
  { input: 'abx', expected: 'REJECTED', state: 'INVALID' },
  { input: '123', expected: 'REJECTED', state: 'INVALID' },
  { input: '', expected: 'REJECTED', state: 'q0' }
];

for (const tc of phase5Cases) {
  elements['string-input'].value = tc.input;
  await elements['sim-form']._on.submit({ preventDefault() {} });
  const actualVerdict = elements['display-verdict'].textContent;
  const actualState = elements['display-state'].textContent;
  if (actualVerdict !== tc.expected || actualState !== tc.state) {
    console.error(`FAIL on "${tc.input}": got ${actualVerdict} (${actualState}), expected ${tc.expected} (${tc.state})`);
    process.exit(1);
  }
}

console.log(`Phase 5 Interactive Verification: ${phase5Cases.length} / ${phase5Cases.length} passed.`);
