// E2E-like functional tests for CodeMie TaskFlow using JSDOM.
// These tests drive the real DOM + app script without modifying app source.
//
// Run:
//   node tests/taskflow_e2e_jsdom.test.js

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const INDEX = path.join(ROOT, 'index.html');
const SCRIPT = path.join(ROOT, 'script.js');

function makeStorage(initial = {}) {
  const store = { ...initial };
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
    clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
    _dump: () => ({ ...store })
  };
}

function createDom({ storageSeed = {}, confirmAnswer = true } = {}) {
  const html = fs.readFileSync(INDEX, 'utf8');
  const vc = new VirtualConsole();
  vc.on('jsdomError', () => {});
  vc.on('error', () => {});
  vc.on('warn', () => {});

  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: 'usable',
    url: 'http://localhost/',
    virtualConsole: vc
  });

  const storage = makeStorage(storageSeed);
  Object.defineProperty(dom.window, 'localStorage', { value: storage, configurable: true });
  dom.window.confirm = () => confirmAnswer;

  dom.window.eval(fs.readFileSync(SCRIPT, 'utf8'));
  return { dom, storage };
}

function qs(dom, sel) {
  const el = dom.window.document.querySelector(sel);
  assert(el, `Missing element ${sel}`);
  return el;
}

function qsa(dom, sel) {
  return [...dom.window.document.querySelectorAll(sel)];
}

function text(dom, sel) {
  return qs(dom, sel).textContent.trim();
}

function setInput(dom, sel, value) {
  const el = qs(dom, sel);
  el.value = value;
  el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
}

function click(dom, sel) {
  qs(dom, sel).dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
}

function submitForm(dom, sel) {
  qs(dom, sel).dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
}

function listTexts(dom) {
  return qsa(dom, '#task-list li .task-text').map((n) => n.textContent.trim());
}

function emptyText(dom) {
  const el = qs(dom, '#empty-state');
  return el.hidden ? '' : el.textContent.trim();
}

function isDisabled(dom, sel) {
  return qs(dom, sel).disabled === true;
}

const datasetA = JSON.stringify([
  { id: '1', text: 'Buy milk', completed: false },
  { id: '2', text: 'Read Book', completed: true },
  { id: '3', text: 'email John', completed: false },
  { id: '4', text: 'Plan trip', completed: true },
  { id: '5', text: 'Refactor code', completed: false }
]);

function runTest(name, fn) {
  try {
    fn();
    console.log(`PASS ${name}`);
    return { name, status: 'PASS' };
  } catch (e) {
    console.log(`FAIL ${name}`);
    console.log(String(e.stack || e));
    return { name, status: 'FAIL', error: String(e.stack || e) };
  }
}

const results = [];

// CTF3-TC-001
results.push(runTest('CTF3-TC-001 Empty dataset counts + clear disabled + empty msg', () => {
  const { dom } = createDom();
  assert.strictEqual(text(dom, '#count-total'), '0');
  assert.strictEqual(text(dom, '#count-active'), '0');
  assert.strictEqual(text(dom, '#count-completed'), '0');
  assert.strictEqual(isDisabled(dom, '#clear-completed'), true);
  assert.strictEqual(emptyText(dom), 'No tasks yet');
}));

// CTF3-TC-002 + TC-003 (add + toggle)
results.push(runTest('CTF3-TC-002/003 Add tasks updates counts; toggle updates counts', () => {
  const { dom } = createDom();
  setInput(dom, '#task-input', 'Task A');
  submitForm(dom, '#task-form');
  setInput(dom, '#task-input', 'Task B');
  submitForm(dom, '#task-form');
  assert.strictEqual(text(dom, '#count-total'), '2');
  assert.strictEqual(text(dom, '#count-active'), '2');
  assert.strictEqual(text(dom, '#count-completed'), '0');
  // toggle first task
  const firstToggle = qsa(dom, '#task-list li input[data-role="toggle"]')[0];
  firstToggle.checked = true;
  firstToggle.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.strictEqual(text(dom, '#count-total'), '2');
  assert.strictEqual(text(dom, '#count-active'), '1');
  assert.strictEqual(text(dom, '#count-completed'), '1');
  assert.strictEqual(isDisabled(dom, '#clear-completed'), false);
}));

// CTF3-TC-005/006 counts independent of filter/search
results.push(runTest('CTF3-TC-005/006 Counts independent of filter and search', () => {
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': datasetA } });
  assert.strictEqual(text(dom, '#count-total'), '5');
  click(dom, '[data-filter="completed"]');
  assert.strictEqual(text(dom, '#count-total'), '5');
  setInput(dom, '#search-input', 'milk');
  assert.strictEqual(text(dom, '#count-total'), '5');
  assert.strictEqual(text(dom, '#count-active'), '3');
  assert.strictEqual(text(dom, '#count-completed'), '2');
}));

// CTF3-TC-008 cancel confirmation
results.push(runTest('CTF3-TC-008 Clear completed cancel keeps dataset', () => {
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': datasetA }, confirmAnswer: false });
  click(dom, '#clear-completed');
  assert.strictEqual(text(dom, '#count-total'), '5');
  assert.strictEqual(text(dom, '#count-completed'), '2');
}));

// CTF3-TC-009 confirm clears
results.push(runTest('CTF3-TC-009 Clear completed confirm removes completed globally', () => {
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': datasetA }, confirmAnswer: true });
  click(dom, '#clear-completed');
  assert.strictEqual(text(dom, '#count-total'), '3');
  assert.strictEqual(text(dom, '#count-active'), '3');
  assert.strictEqual(text(dom, '#count-completed'), '0');
  assert.strictEqual(isDisabled(dom, '#clear-completed'), true);
}));

// CTF3-TC-010 clear while completed filter
results.push(runTest('CTF3-TC-010 Clear while Completed filter => empty message', () => {
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': datasetA }, confirmAnswer: true });
  click(dom, '[data-filter="completed"]');
  click(dom, '#clear-completed');
  assert.strictEqual(emptyText(dom), 'No completed tasks');
  assert.strictEqual(text(dom, '#count-completed'), '0');
}));

// CTF2-TC-002 case-insensitive
results.push(runTest('CTF2-TC-002 Case-insensitive search', () => {
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': datasetA } });
  setInput(dom, '#search-input', 'READ');
  assert(listTexts(dom).includes('Read Book'));
  setInput(dom, '#search-input', 'BoOk');
  assert(listTexts(dom).includes('Read Book'));
}));

// CTF2-TC-004 whitespace-only treated as empty
results.push(runTest('CTF2-TC-004 Whitespace-only search treated as empty', () => {
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': datasetA } });
  setInput(dom, '#search-input', '   ');
  // should behave like empty search: list should be unfiltered by search
  assert.strictEqual(listTexts(dom).length, 5);
  assert.strictEqual(emptyText(dom), '');
}));

// CTF2-TC-005 no matches message
results.push(runTest('CTF2-TC-005 No matching tasks message when query non-empty', () => {
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': datasetA } });
  setInput(dom, '#search-input', 'zzzz');
  assert.strictEqual(listTexts(dom).length, 0);
  assert.strictEqual(emptyText(dom), 'No matching tasks');
}));

// CTF2-TC-008 search + active filter intersection
results.push(runTest('CTF2-TC-008 Search+Active filter intersection shows no matches', () => {
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': datasetA } });
  click(dom, '[data-filter="active"]');
  setInput(dom, '#search-input', 'plan');
  assert.strictEqual(listTexts(dom).length, 0);
  assert.strictEqual(emptyText(dom), 'No matching tasks');
}));

// PERS-TC-002 invalid localStorage items ignored
results.push(runTest('PERS-TC-002 Invalid stored items are ignored (no crash)', () => {
  const seed = JSON.stringify([
    { id: '1', text: 'Ok', completed: false },
    { id: 2, text: 'BadIdType', completed: false },
    { id: '3', text: 'MissingCompleted' }
  ]);
  const { dom } = createDom({ storageSeed: { 'taskflow.tasks': seed } });
  assert.strictEqual(text(dom, '#count-total'), '1');
  assert(listTexts(dom).includes('Ok'));
}));

// REG-TC-005 max length boundary add
results.push(runTest('REG-TC-005 Add rejects >200 chars and shows error', () => {
  const { dom } = createDom();
  const s201 = 'a'.repeat(201);
  setInput(dom, '#task-input', s201);
  submitForm(dom, '#task-form');
  assert.strictEqual(text(dom, '#count-total'), '0');
  assert.strictEqual(text(dom, '#task-error'), 'Task must be 200 characters or fewer.');
}));

const summary = {
  pass: results.filter((r) => r.status === 'PASS').length,
  fail: results.filter((r) => r.status === 'FAIL').length,
};

console.log('\nSummary', summary);
process.exitCode = summary.fail ? 1 : 0;
