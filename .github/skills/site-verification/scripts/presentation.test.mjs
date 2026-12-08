import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const script = path.join('.github', 'skills', 'site-merge', 'scripts', 'presentation.mjs');

test('nieuwe syncpagina’s en goedgekeurde CSS-updates zijn herhaalbaar zonder verlies van bronklassen', async () => {
  await mkdir(path.join(root, '.site-sync'), { recursive: true });
  const temporary = await mkdtemp(path.join(root, '.site-sync', 'presentation-test-'));
  try {
    await mkdir(path.join(temporary, path.dirname(script)), { recursive: true });
    await mkdir(path.join(temporary, 'lab-files', 'css'), { recursive: true });
    await writeFile(path.join(temporary, script), await readFile(path.join(root, script)));
    const bundlePath = path.join(temporary, 'lab-files', 'css', 'styles.css');
    await writeFile(bundlePath, await readFile(path.join(root, 'lab-files', 'css', 'styles.css')));
    const html = '<!doctype html><html lang="nl"><head><title>Fixture</title><link rel="stylesheet" href="./shared.css"><style>:root{--fixture-root:1}.lab-card{display:grid}</style></head><body style="margin:3px"><main class="lab-card">Test</main></body></html>';
    await writeFile(path.join(temporary, 'fixture.html'), html);
    await writeFile(path.join(temporary, 'shared.css'), '.source-fixture{color:red}');
    const prepare = (...args) => execFileSync(process.execPath, [path.join(temporary, script), ...args], { encoding: 'utf8', stdio: 'pipe' });
    prepare();
    const normalized = await readFile(path.join(temporary, 'fixture.html'), 'utf8');
    assert.ok(normalized.includes('href="./lab-files/images/favicon.png"'));
    assert.ok(normalized.includes('class="lab-card"'));
    assert.ok(!normalized.includes('<style>') && !normalized.includes(' style='));
    assert.ok((await readFile(bundlePath, 'utf8')).includes(':scope{--fixture-root:1}'));
    prepare('--check');

    await writeFile(path.join(temporary, 'approved.css'), '.source-fixture{color:rebeccapurple;background:url("./images/test.png")}');
    prepare('--source-css', 'shared.css=approved.css');
    const updated = await readFile(bundlePath, 'utf8');
    assert.ok(!updated.includes('.source-fixture{color:red}'));
    assert.equal(updated.match(/\.source-fixture\{color:rebeccapurple/g).length, 2, 'bronrecord en gebruikte paginascope zijn bijgewerkt');
    assert.ok(updated.includes('url("../../images/test.png")'), 'URL is relatief aan het logische bronpad, niet het stagingpad');
    prepare('--check');
    assert.equal(await readFile(bundlePath, 'utf8'), updated);

    await writeFile(path.join(temporary, 'new-page.html'), html);
    assert.throws(() => prepare('--check'), /presentatiebestanden zijn niet bijgewerkt/);
    assert.equal(await readFile(path.join(temporary, 'new-page.html'), 'utf8'), html, '--check schrijft niet');
    assert.equal(await readFile(bundlePath, 'utf8'), updated);
    prepare();
    prepare('--check');
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});
