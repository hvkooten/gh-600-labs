import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const state = path.join(repo, '.site-sync');
const prefix = '/online-leeromgeving/gh-600-lab/';

export function workspacePath(address) {
  const url = new URL(address);
  if (url.origin !== 'https://www.skills4-it.nl') return null;
  let name;
  if (url.pathname.startsWith(prefix)) {
    name = decodeURIComponent(url.pathname.slice(prefix.length));
    if (!name || name.endsWith('/')) name += 'index.html';
  }
  else if (/^\/online-leeromgeving\/github-copilot\/github-copilot-customization(?:-backend)?\.html$/.test(url.pathname)) {
    name = path.posix.basename(url.pathname);
  } else return null;
  if (name === 'lab.js') return 'lab-files/js/app.js';
  if (name === 'lab.css') return 'lab-files/css/styles.css';
  if (name === 'img/microsoft-skip-setup.png') return 'lab-files/images/microsoft-skip-setup.png';
  if (name === 'img/outlook-uitnodiging-skills4-it.png') return 'lab-files/images/outlook-invitation.png';
  if (name.split('/').some(part => !part || part === '.' || part === '..' || /[\\:]/.test(part))) return null;
  return name;
}

export function classify(upstream, local, baseline) {
  if (!baseline) return local === null ? 'nieuw-bovenstrooms' : 'onbekende-basis';
  const upstreamChanged = upstream !== baseline.upstream;
  const localChanged = local !== baseline.local;
  if (upstreamChanged && localChanged) return 'beide-gewijzigd';
  if (upstreamChanged) return 'bovenstrooms-gewijzigd';
  if (localChanged) return 'lokaal-gewijzigd';
  return 'ongewijzigd';
}

async function hashFile(file) {
  try { return createHash('sha256').update(await readFile(file)).digest('hex'); }
  catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const accept = args[0] === '--accept';
  const run = accept ? args[1] : args[0];
  if (!run || args.length !== (accept ? 2 : 1) || !/^[\w.-]+$/.test(run) || run === '.' || run === '..') {
    throw new Error('Gebruik: npm run site:compare -- <run-id> of npm run site:compare -- --accept <run-id>');
  }
  const runDir = path.join(state, 'runs', run);
  const manifest = JSON.parse(await readFile(path.join(runDir, 'manifest.json'), 'utf8'));
  if (manifest.run !== run) throw new Error('Run-id komt niet overeen met het manifest.');
  if (manifest.failures.length) throw new Error('Download bevat fouten; herstel die voordat je vergelijkt of de basis vastlegt.');
  let baseline = null;
  try { baseline = JSON.parse(await readFile(path.join(state, 'baseline.json'), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const files = [];
  const seen = new Set();
  for (const record of manifest.files) {
    const target = workspacePath(record.url);
    if (!target || record.status !== 'downloaded') continue;
    if (seen.has(target)) throw new Error(`Meerdere bron-URL's voor ${target}; handmatige beoordeling vereist.`);
    seen.add(target);
    const local = await hashFile(path.join(repo, ...target.split('/')));
    const previous = baseline?.files?.[target];
    files.push({ url: record.url, upstream: record.sha256, local, target,
      candidate: `runs/${run}/site/${record.path}`,
      status: classify(record.sha256, local, previous) });
  }
  const missing = Object.entries(baseline?.files || {}).filter(([target]) => !seen.has(target))
    .map(([target, previous]) => ({ url: previous.url, target, status: 'niet-meer-ontdekt' }));
  const localOnly = (await readdir(repo, { withFileTypes: true }))
    .filter(entry => entry.isFile() && /\.html$/i.test(entry.name) && !seen.has(entry.name))
    .map(entry => ({ target: entry.name, status: 'alleen-lokaal' }));
  const report = { run, basis: baseline?.run || null, files, missing, localOnly };
  await writeFile(path.join(runDir, 'comparison.json'), JSON.stringify(report, null, 2) + '\n');
  await writeFile(path.join(state, 'local-changes.json'), JSON.stringify(report, null, 2) + '\n');
  if (accept) {
    if (files.some(item => item.local === null) || missing.length) {
      throw new Error('Basis niet vastgelegd: er ontbreken lokale bestanden of eerder ontdekte bronnen.');
    }
    const tests = spawnSync(process.execPath, [
      '--test',
      '.github/skills/site-download/scripts/download.test.mjs',
      '.github/skills/site-verification/scripts/local-behavior.test.mjs',
    ], { cwd: repo, stdio: 'inherit' });
    if (tests.error) throw new Error(`Basis niet vastgelegd: tests konden niet starten: ${tests.error.message}`);
    if (tests.status !== 0) throw new Error('Basis niet vastgelegd: regressietests zijn mislukt.');
    const accepted = Object.fromEntries(files.map(item => [item.target, { url: item.url, upstream: item.upstream, local: item.local }]));
    await writeFile(path.join(state, 'baseline.json'), JSON.stringify({ run, files: accepted }, null, 2) + '\n');
    console.log(`Basis vastgelegd voor ${run}; eerdere basis vervangen.`);
  }
  console.log(`Vergelijking: ${path.join(runDir, 'comparison.json')}`);
  console.log(`Lokaal overzicht: ${path.join(state, 'local-changes.json')}`);
  console.log(`Bestanden: ${files.length}; alleen lokaal: ${localOnly.length}; niet meer ontdekt: ${missing.length}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
