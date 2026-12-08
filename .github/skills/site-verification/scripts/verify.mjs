import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { transform } from '../../site-download/scripts/download.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const run = process.argv[2];
if (!run || process.argv.length !== 3 || !/^[\w.-]+$/.test(run) || run === '.' || run === '..') {
  console.error('Gebruik: npm run site:verify -- <run-id>');
  process.exit(1);
}

try {
  const dir = path.join(repo, '.site-sync', 'runs', run);
  const manifest = JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8'));
  if (manifest.run !== run) throw new Error('Run-id komt niet overeen met het manifest.');
  const problems = [];
  let checked = 0;
  for (const record of manifest.files) {
    if (record.status === 'skipped') continue;
    if (record.status !== 'downloaded') {
      problems.push(`${record.url}: ${record.status}`);
      continue;
    }
    const file = path.join(dir, 'site', ...record.path.split('/'));
    if (!existsSync(file)) {
      problems.push(`${record.path}: bestand ontbreekt`);
      continue;
    }
    if (!['html', 'css', 'js'].includes(record.type)) continue;
    if (record.type === 'js' && new URL(record.url).origin !== 'https://www.skills4-it.nl') continue;
    const text = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(file));
    transform(text, record.type, pathToFileURL(file).href, value => {
      if (!value || /^(#|https?:|data:|mailto:|tel:|javascript:)/i.test(value)) return value;
      try {
        const target = new URL(value, pathToFileURL(file));
        if (target.protocol !== 'file:') return value;
        target.search = '';
        target.hash = '';
        checked++;
        if (!existsSync(fileURLToPath(target))) problems.push(`${record.path}: ontbreekt ${value}`);
      } catch (error) {
        problems.push(`${record.path}: ongeldige verwijzing ${value}: ${error.message}`);
      }
      return value;
    });
  }
  for (const issue of problems) console.error(issue);
  console.log(`Gecontroleerde lokale verwijzingen: ${checked}; fouten: ${problems.length}; uitgesloten documenten: ${manifest.files.filter(f => f.status === 'skipped').length}; externe verwijzingen: ${manifest.external?.length ?? 'niet geregistreerd'}.`);
  console.log('Dynamische JavaScript-URL’s, fragmenten en browsergedrag vereisen aanvullende controle.');
  if (problems.length || manifest.failures.length) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
