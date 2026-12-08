import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const labs = ['lab-0', 'lab-1', 'lab-2', 'lab-3', 'lab-4', 'lab-5', 'lab-6', 'lab-7', 'lab-aw', 'lab-mcp', 'lab-sf', 'lab-eigenwerk'];
const miniLabs = [
  { id: 'mini-1', file: '01 - Mini-lab Custom Agent.html', total: 7 },
  { id: 'mini-2', file: '02 - Mini-lab Azure DevOps MCP.html', total: 7 },
  { id: 'mini-3', file: '03 - Mini-lab Persistent Memory.html', total: 6 },
  { id: 'mini-4', file: '04 - Mini-lab Self-correcting Agent.html', total: 6 },
  { id: 'mini-5', file: '05 - Mini-lab Agentic Software Factory.html', total: 6 },
  { id: 'mini-6', file: '06 - Mini-lab Break Your Agent.html', total: 6 },
  { id: 'mini-7', file: '07 - Mini-lab Spec-Driven Development.html', total: 8 },
];
const script = await readFile(path.join(root, 'lab-files', 'js', 'app.js'), 'utf8');
const presentationScript = await readFile(path.join(root, 'lab-files', 'js', 'presentation.js'), 'utf8');
const htmlFiles = (await readdir(root)).filter(file => file.endsWith('.html')).sort();

test('vier stijlen wisselen en worden na herladen op een andere pagina hersteld', async () => {
  const html = await readFile(path.join(root, 'index.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'http://localhost/index.html', runScripts: 'outside-only' });
  try {
    const { document, localStorage } = dom.window;
    assert.equal(document.querySelector('style'), null);
    assert.ok(document.querySelector('link[rel="stylesheet"][href="./lab-files/css/themes.css"]'));
    assert.ok(document.querySelectorAll('.labs .lab-card .when').length > 0);
    assert.equal(document.querySelector('.kaart, .kaarten, .wanneer, .intro, .kicker'), null);
    dom.window.eval(presentationScript);
    const select = document.querySelector('#site-style');
    for (const style of ['brown', 'blue', 'forest', 'aubergine']) {
      select.value = style;
      select.dispatchEvent(new dom.window.Event('change'));
      assert.equal(document.documentElement.dataset.siteStyle, style);
      assert.equal(localStorage.getItem('gh600-site-style-v1'), style);
    }
    const other = new JSDOM(await readFile(path.join(root, miniLabs[0].file), 'utf8'), {
      url: 'http://localhost/mini.html', runScripts: 'outside-only',
    });
    try {
      other.window.localStorage.setItem('gh600-site-style-v1', localStorage.getItem('gh600-site-style-v1'));
      other.window.eval(presentationScript);
      assert.equal(other.window.document.documentElement.dataset.siteStyle, 'aubergine');
      assert.equal(other.window.document.querySelector('#site-style').value, 'aubergine');
    } finally { other.window.close(); }
  } finally {
    dom.window.close();
  }
});

async function openLab(lab, saved = null, filename = `${lab}.html`, checklist = null) {
  const html = await readFile(path.join(root, filename), 'utf8');
  const url = new URL(filename, 'http://localhost/').href;
  const dom = new JSDOM(html, { url, runScripts: 'outside-only' });
  const { window } = dom;
  assert.ok(window.document.querySelector('script[src="./lab-files/js/app.js"]'), `${lab}: lokaal script ontbreekt`);
  if (saved !== null) window.localStorage.setItem('gh600-lab-v1', saved);
  if (checklist !== null) window.localStorage.setItem('gh600-checklists-v1', checklist);
  window.document.documentElement.classList.add('gate');
  window.setTimeout = callback => { callback(); return 0; };
  window.eval(script);
  window.eval(presentationScript);
  return dom;
}

for (const { id, file, total } of miniLabs) {
  test(`${id}: stappen, menuvoortgang en alles-knop`, async () => {
    let dom = await openLab(id, null, file);
    try {
      let document = dom.window.document;
      const steps = [...document.querySelectorAll('.step[data-step]')];
      const requiredSteps = steps.filter(step => !step.dataset.step.startsWith('v'));
      assert.equal(requiredSteps.length, total);
      const optionalSteps = ['mini-5', 'mini-7'].includes(id) ? 1 : 0;
      assert.equal(steps.length, total + optionalSteps);

      const home = document.querySelector('.labnav a.home');
      assert.ok(home);
      assert.equal(new URL(home.href).pathname, '/index.html');
      assert.ok(document.querySelector('link[rel="stylesheet"][href="./lab-files/css/styles.css"]'));

      const menuItem = document.querySelector(`[data-nav="${id}"]`);
      assert.ok(menuItem);
      const button = document.querySelector('.complete-all-button');
      assert.ok(button);
      assert.equal(button.compareDocumentPosition(document.querySelector('.pager')) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING, dom.window.Node.DOCUMENT_POSITION_FOLLOWING);

      const firstCheckbox = requiredSteps[0].querySelector(':scope > input.check');
      assert.ok(firstCheckbox);
      firstCheckbox.click();
      assert.equal(firstCheckbox.checked, true);
      assert.ok(JSON.parse(dom.window.localStorage.getItem('gh600-lab-v1'))[`${id}:1`]);
      assert.equal(menuItem.classList.contains('done'), false);

      button.click();
      for (const step of steps) assert.equal(step.querySelector(':scope > input.check').checked, true);
      assert.equal(menuItem.classList.contains('done'), true);
      assert.match(menuItem.getAttribute('aria-label'), /voltooid/);
      const saved = dom.window.localStorage.getItem('gh600-lab-v1');
      const savedChecklist = dom.window.localStorage.getItem('gh600-checklists-v1');
      dom.window.close();

      dom = await openLab(id, saved, file, savedChecklist);
      document = dom.window.document;
      assert.equal(document.querySelector(`[data-nav="${id}"]`).classList.contains('done'), true);
      document.querySelector('.complete-all-button').click();
      for (const step of document.querySelectorAll('.step[data-step]')) {
        assert.equal(step.querySelector(':scope > input.check').checked, false);
      }
      assert.equal(document.querySelector(`[data-nav="${id}"]`).classList.contains('done'), false);
      const stored = JSON.parse(dom.window.localStorage.getItem('gh600-lab-v1'));
      assert.equal(Object.keys(stored).filter(key => key.startsWith(`${id}:`)).length, 0);
    } finally {
      dom.window.close();
    }
  });
}

test('mini-labstatus blijft zichtbaar in de andere mini-menu’s', async () => {
  const saved = JSON.stringify(Object.fromEntries(
    Array.from({ length: 6 }, (_, index) => [`mini-3:${index + 1}`, Date.now()]),
  ));
  const dom = await openLab('mini-2', saved, '02 - Mini-lab Azure DevOps MCP.html');
  try {
    const document = dom.window.document;
    assert.equal(document.querySelectorAll('.labnav a[data-nav]').length, 7);
    const completed = document.querySelector('.labnav [data-nav="mini-3"]');
    assert.ok(completed.classList.contains('done'));
    assert.match(completed.getAttribute('aria-label'), /voltooid/);
  } finally {
    dom.window.close();
  }
});

test('zijmenu toont de afzonderlijke mini-labtaken en hun afvinkstatus', async () => {
  const miniDom = await openLab('mini-1', JSON.stringify({
    'mini-1:1': 123,
    'mini-1:2': 456,
  }), '01 - Mini-lab Custom Agent.html');
  const savedProgress = miniDom.window.localStorage.getItem('gh600-lab-v1');
  const savedTitles = miniDom.window.localStorage.getItem('gh600-mini-task-titles-v1');
  miniDom.window.close();

  const indexHtml = await readFile(path.join(root, 'index.html'), 'utf8');
  const dom = new JSDOM(indexHtml, { url: 'http://localhost/index.html', runScripts: 'outside-only' });
  try {
    dom.window.localStorage.setItem('gh600-lab-v1', savedProgress);
    dom.window.localStorage.setItem('gh600-mini-task-titles-v1', savedTitles);
    dom.window.eval(script);

    const miniMenu = dom.window.document.querySelector('[data-nav="mini-1"]');
    const taskItems = [...miniMenu.querySelectorAll('[data-mini-task-key]')];
    assert.equal(taskItems.length, 7);
    assert.equal(taskItems[0].querySelector('a').textContent, '✓Vooraf');
    assert.equal(taskItems[0].classList.contains('done'), true);
    assert.equal(taskItems[1].querySelector('a').textContent, '✓Maak het agentbestand');
    assert.equal(taskItems[1].classList.contains('done'), true);
    assert.equal(taskItems[2].querySelector('a').textContent, '□Selecteer de Researcher-agent');
    assert.equal(miniMenu.querySelector('summary').textContent, '2/7 taken afgevinkt');
  } finally {
    dom.window.close();
  }
});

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
      const savedChecklist = dom.window.localStorage.getItem('gh600-checklists-v1');
      assert.ok(saved);
      dom.window.close();
      dom = await openLab(lab, saved, `${lab}.html`, savedChecklist);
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

test('alle pagina’s hebben favicon, externe CSS en een stijlkeuze', async () => {
  for (const filename of htmlFiles) {
    const html = await readFile(path.join(root, filename), 'utf8');
    const dom = new JSDOM(html, { url: 'http://localhost/page.html', runScripts: 'outside-only' });
    try {
      const { document } = dom.window;
      assert.equal(document.querySelectorAll('style,[style]').length, 0, filename);
      const icons = document.querySelectorAll('link[rel="icon"]');
      assert.equal(icons.length, 1, filename);
      assert.equal(icons[0].getAttribute('href'), './lab-files/images/favicon.png', filename);
      assert.equal(icons[0].type, 'image/png');
      assert.deepEqual([...document.querySelectorAll('link[rel="stylesheet"]')].map(link => link.getAttribute('href')), [
        './lab-files/css/fonts.css', './lab-files/css/styles.css', './lab-files/css/themes.css',
      ], filename);
      dom.window.eval(presentationScript);
      assert.equal(document.querySelectorAll('#site-style option').length, 4, filename);
      assert.equal(document.documentElement.dataset.siteStyle, 'brown', filename);
    } finally { dom.window.close(); }
  }
  assert.deepEqual((await readdir(path.join(root, 'lab-files', 'css'))).filter(file => file.endsWith('.css')).sort(),
    ['fonts.css', 'styles.css', 'themes.css']);
});

test('de decoratieve checklistvakjes zijn bedienbaar en persistent; de alles-knop neemt ze mee', async () => {
  const filename = miniLabs[0].file;
  let dom = await openLab('mini-1', null, filename);
  try {
    let document = dom.window.document;
    const labels = [...document.querySelectorAll('ul.ok > li label')];
    assert.ok(labels.length > 0);
    labels[0].click();
    assert.equal(labels[0].querySelector('input').checked, true);
    const saved = dom.window.localStorage.getItem('gh600-checklists-v1');
    assert.ok(saved);
    dom.window.close();
    dom = await openLab('mini-1', null, filename, saved);
    document = dom.window.document;
    assert.equal(document.querySelector('input.checklist-check').checked, true);
    const button = document.querySelector('.complete-all-button');
    for (const expected of [true, false]) {
      button.click();
      for (const box of document.querySelectorAll('input[type="checkbox"]')) assert.equal(box.checked, expected);
    }
    const first = document.querySelector('.step[data-step="1"] input.check');
    first.click();
    assert.equal(document.querySelector('.toc a[href="#vooraf"]').classList.contains('site-task-done'), true);
  } finally { dom.window.close(); }
});

test('labgids bewaart alle vinkjes en houdt notities bij alles aanvinken en wissen', async () => {
  const html = await readFile(path.join(root, 'gh600-lab-guide.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'http://localhost/gh600-lab-guide.html', runScripts: 'outside-only' });
  try {
    const { document } = dom.window;
    const inline = document.querySelector('script:not([src])').textContent;
    dom.window.eval(inline);
    dom.window.eval(presentationScript);
    const notes = document.querySelector('#notes');
    notes.value = 'Mijn bewijs';
    notes.dispatchEvent(new dom.window.Event('input'));
    const button = document.querySelector('.complete-all-button');
    assert.ok(button);
    for (const expected of [true, false]) {
      button.click();
      const saved = JSON.parse(dom.window.localStorage.getItem('gh600-guide-v1'));
      assert.ok(Object.values(saved.done).every(value => value === expected));
      assert.equal(Object.keys(saved.done).length, 11);
      assert.equal(document.querySelector('#done').checked, expected);
      assert.equal(document.querySelector('#notes').value, 'Mijn bewijs');
      const restored = new JSDOM(html, { url: 'http://localhost/gh600-lab-guide.html', runScripts: 'outside-only' });
      try {
        restored.window.localStorage.setItem('gh600-guide-v1', JSON.stringify(saved));
        restored.window.eval(inline);
        restored.window.eval(presentationScript);
        assert.equal(restored.window.document.querySelector('.complete-all-button').textContent,
          expected ? 'Alle vinkjes wissen' : 'Alles aanvinken');
        assert.equal(restored.window.document.querySelector('#notes').value, 'Mijn bewijs');
      } finally { restored.window.close(); }
    }
  } finally { dom.window.close(); }
});

test('presentatie opnieuw voorbereiden vereist geen wijzigingen', () => {
  execFileSync(process.execPath, [
    path.join(root, '.github', 'skills', 'site-merge', 'scripts', 'presentation.mjs'), '--check',
  ], { cwd: root, encoding: 'utf8' });
});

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
