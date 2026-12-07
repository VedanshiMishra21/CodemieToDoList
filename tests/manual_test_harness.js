// Manual test harness for CodeMie TaskFlow (ENH-1, ENH-2)
// Testing-only: does not modify app source.
//
// Usage:
//   node tests/manual_test_harness.js

const fs = require('fs');
const path = require('path');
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

function loadApp({ storageSeed = {}, confirmAnswer = true } = {}) {
  const html = fs.readFileSync(INDEX, 'utf8');

  const vc = new VirtualConsole();
  vc.on('error', () => {});
  vc.on('warn', () => {});
  vc.on('jsdomError', () => {});

  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: 'usable',
    url: 'http://localhost/',
    virtualConsole: vc
  });

  const storage = makeStorage(storageSeed);
  Object.defineProperty(dom.window, 'localStorage', { value: storage, configurable: true });
  dom.window.confirm = () => confirmAnswer;

  const js = fs.readFileSync(SCRIPT, 'utf8');
  dom.window.eval(js);

  return { dom, storage };
}

function input(el, value) {
  el.value = value;
  el.dispatchEvent(new el.ownerDocument.defaultView.Event('input', { bubbles: true }));
}

function click(el) {
  el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent('click', { bubbles: true }));
}

function getText(dom, selector) {
  const el = dom.window.document.querySelector(selector);
  return el ? el.textContent.trim() : null;
}

function listItems(dom) {
  return [...dom.window.document.querySelectorAll('#task-list li .task-text')].map((n) => n.textContent.trim());
}

function isDisabled(dom, selector) {
  const el = dom.window.document.querySelector(selector);
  return !!(el && el.disabled);
}

function assertEq(name, actual, expected) {
  const ok = actual === expected;
  return { ok, name, actual, expected };
}

function assert(name, condition, details = {}) {
  return { ok: !!condition, name, ...details };
}

function run() {
  const results = [];

  // Smoke: empty dataset
  {
    const { dom } = loadApp({ storageSeed: {} });
    results.push(assertEq('Empty counts total', getText(dom, '#count-total'), '0'));
    results.push(assertEq('Empty counts active', getText(dom, '#count-active'), '0'));
    results.push(assertEq('Empty counts completed', getText(dom, '#count-completed'), '0'));
    results.push(assert('Clear completed disabled on empty', isDisabled(dom, '#clear-completed')));
    results.push(assertEq('Empty state (All)', getText(dom, '#empty-state'), 'No tasks yet'));
  }

  // Seed dataset A
  const datasetA = JSON.stringify([
    { id: '1', text: 'Buy milk', completed: false },
    { id: '2', text: 'Read Book', completed: true },
    { id: '3', text: 'email John', completed: false },
    { id: '4', text: 'Plan trip', completed: true },
    { id: '5', text: 'Refactor code', completed: false }
  ]);

  {
    const { dom } = loadApp({ storageSeed: { 'taskflow.tasks': datasetA } });

    results.push(assertEq('DatasetA total', getText(dom, '#count-total'), '5'));
    results.push(assertEq('DatasetA active', getText(dom, '#count-active'), '3'));
    results.push(assertEq('DatasetA completed', getText(dom, '#count-completed'), '2'));
    results.push(assert('Clear completed enabled when completed>0', !isDisabled(dom, '#clear-completed')));

    // Search case-insensitive
    input(dom.window.document.querySelector('#search-input'), 'READ');
    results.push(assert('Search READ returns Read Book', listItems(dom).includes('Read Book'), { visible: listItems(dom) }));

    // Filter + search intersection: Active + plan -> no matches -> No matching tasks
    click(dom.window.document.querySelector('[data-filter="active"]'));
    input(dom.window.document.querySelector('#search-input'), 'plan');
    results.push(assertEq('Active+search plan empty msg', getText(dom, '#empty-state'), 'No matching tasks'));

    // Counts independent of search
    results.push(assertEq('Counts unchanged by search total', getText(dom, '#count-total'), '5'));
    results.push(assertEq('Counts unchanged by search active', getText(dom, '#count-active'), '3'));
    results.push(assertEq('Counts unchanged by search completed', getText(dom, '#count-completed'), '2'));
  }

  // Clear completed confirm OK removes completed globally
  {
    const { dom } = loadApp({ storageSeed: { 'taskflow.tasks': datasetA }, confirmAnswer: true });
    click(dom.window.document.querySelector('#clear-completed'));
    results.push(assertEq('After clear: total=3', getText(dom, '#count-total'), '3'));
    results.push(assertEq('After clear: completed=0', getText(dom, '#count-completed'), '0'));
    results.push(assert('After clear: button disabled', isDisabled(dom, '#clear-completed')));
  }

  // Clear completed cancel keeps dataset
  {
    const { dom } = loadApp({ storageSeed: { 'taskflow.tasks': datasetA }, confirmAnswer: false });
    click(dom.window.document.querySelector('#clear-completed'));
    results.push(assertEq('Cancel clear keeps total=5', getText(dom, '#count-total'), '5'));
    results.push(assertEq('Cancel clear keeps completed=2', getText(dom, '#count-completed'), '2'));
  }

  const pass = results.filter((r) => r.ok).length;
  const fail = results.filter((r) => !r.ok).length;

  console.log('Manual harness results');
  console.log('PASS', pass, 'FAIL', fail);
  results.filter((r) => !r.ok).forEach((r) => console.log('FAIL:', r));
  return { results, pass, fail };
}

if (require.main === module) {
  process.exitCode = run().fail ? 1 : 0;
}
