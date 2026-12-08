import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const labs = ['lab-0', 'lab-1', 'lab-2', 'lab-3', 'lab-4', 'lab-5', 'lab-6', 'lab-7', 'lab-aw', 'lab-mcp', 'lab-sf'];
const script = await readFile(path.join(root, 'lab-files', 'js', 'app.js'), 'utf8');

async function openLab(lab, saved = null) {
  const html = await readFile(path.join(root, `${lab}.html`), 'utf8');
  const dom = new JSDOM(html, { url: `http://localhost/${lab}.html`, runScripts: 'outside-only' });
  const { window } = dom;
  assert.ok(window.document.querySelector('script[src="./lab-files/js/app.js"]'), `${lab}: lokaal script ontbreekt`);
  if (saved !== null) window.localStorage.setItem('gh600-lab-v1', saved);
  window.document.documentElement.classList.add('gate');
  window.setTimeout = callback => { callback(); return 0; };
  window.eval(script);
  return dom;
}

for (const lab of labs) {
  test(`${lab}: alle stappen aanvinken, herladen en weer wissen`, async () => {
    let dom = await openLab(lab);
    try {
      let document = dom.window.document;
      const steps = [...document.querySelectorAll('.step[data-step]')];
      assert.ok(steps.length > 0);
      for (const step of steps) assert.equal(step.querySelectorAll(':scope > input.check').length, 1);
      const button = document.querySelector('.complete-all-button');
      assert.ok(button, `${lab}: knop ontbreekt`);
      button.click();
      for (const step of steps) {
        assert.equal(step.querySelector(':scope > input.check').checked, true);
        assert.ok(step.classList.contains('is-done'));
      }
      if (/^lab-[0-7]$/.test(lab)) assert.ok(document.querySelector(`[data-nav="${lab}"]`).classList.contains('done'));
      const saved = dom.window.localStorage.getItem('gh600-lab-v1');
      assert.ok(saved);
      dom.window.close();
      dom = await openLab(lab, saved);
      document = dom.window.document;
      for (const step of document.querySelectorAll('.step[data-step]')) {
        assert.equal(step.querySelector(':scope > input.check').checked, true);
        assert.ok(step.classList.contains('is-done'));
      }
      document.querySelector('.complete-all-button').click();
      for (const step of document.querySelectorAll('.step[data-step]')) {
        assert.equal(step.querySelector(':scope > input.check').checked, false);
        assert.equal(step.classList.contains('is-done'), false);
      }
      if (/^lab-[0-7]$/.test(lab)) assert.equal(document.querySelector(`[data-nav="${lab}"]`).classList.contains('done'), false);
      assert.equal(Object.keys(JSON.parse(dom.window.localStorage.getItem('gh600-lab-v1'))).filter(key => key.startsWith(`${lab}:`)).length, 0);
    } finally {
      dom.window.close();
    }
  });
}

test('lab 4: bewijs invullen en status doorlopen', async () => {
  const dom = await openLab('lab-4');
  try {
    const document = dom.window.document;
    const evidence = document.querySelector('.evaluation-table .evidence-input');
    assert.ok(evidence);
    evidence.value = 'testbewijs';
    assert.equal(evidence.value, 'testbewijs');
    const cell = document.querySelector('.evaluation-table .status-cell');
    assert.ok(cell);
    for (const [status, text] of [['pass', '✓'], ['fail', '✗'], ['', '—']]) {
      cell.click();
      assert.equal(cell.dataset.status, status);
      assert.equal(cell.textContent, text);
    }
    document.querySelector('.complete-all-button').click();
    assert.equal(cell.dataset.status, 'pass');
    document.querySelector('.complete-all-button').click();
    assert.equal(cell.dataset.status, '');
  } finally {
    dom.window.close();
  }
});

test('een afzonderlijke stap bijwerken bewaart de voortgang en menustatus', async () => {
  const dom = await openLab('lab-3', JSON.stringify({ 'lab-2:1': 123 }));
  try {
    const document = dom.window.document;
    document.querySelector('.complete-all-button').click();
    const step = document.querySelector('.step[data-step="1"]');
    step.querySelector('input.check').click();
    assert.equal(step.classList.contains('is-done'), false);
    assert.equal(document.querySelector('[data-nav="lab-3"]').classList.contains('done'), false);
    assert.equal(JSON.parse(dom.window.localStorage.getItem('gh600-lab-v1'))['lab-3:1'], undefined);
    document.querySelector('.complete-all-button').click();
    assert.equal(JSON.parse(dom.window.localStorage.getItem('gh600-lab-v1'))['lab-2:1'], 123);
  } finally {
    dom.window.close();
  }
});

test('lokaal menu verwijst naar beide naslagpagina’s', async () => {
  const dom = await openLab('lab-3');
  try {
    for (const [id, file] of [['naslag-frontend', 'github-copilot-customization.html'], ['naslag-backend', 'github-copilot-customization-backend.html']]) {
      const link = dom.window.document.querySelector(`[data-nav="${id}"] a`);
      assert.ok(link);
      assert.equal(new URL(link.href).pathname, `/${file}`);
      await readFile(path.join(root, file));
    }
  } finally {
    dom.window.close();
  }
});

test('lokale toegang activeert geen gegevensformulier', async () => {
  const dom = await openLab('lab-3');
  try {
    assert.equal(dom.window.document.querySelector('.gate-overlay'), null);
    assert.equal(dom.window.document.documentElement.classList.contains('gate'), false);
  } finally {
    dom.window.close();
  }
});
